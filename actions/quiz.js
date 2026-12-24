"use server";

import mongoose from "mongoose";

import { getSessionUserId } from "@/lib/session";
import { quizAgent } from "@/lib/quizAgent";
import { runAI, withAiLock } from "@/lib/runAI";
import { distributeCorrectOptions, isRepeatedQuestion, summarizeConcepts, questionKey } from "@/lib/adaptiveQuiz";
import { BATCH_SIZES, publicQuestion } from "@/lib/questRules";
import QuestAttempt from "@/models/QuestAttempt";

export async function generateQuizBatchAction(attemptId, offset) {
  const userId = await getSessionUserId();
  if (!userId) return { error: "יש להתחבר כדי לטעון שאלות" };

  const count = BATCH_SIZES[offset];
  if (!mongoose.isObjectIdOrHexString(attemptId) || !Number.isInteger(offset) || !count) {
    return { error: "בקשת השאלות אינה תקינה" };
  }

  const filter = { _id: attemptId, userId, verified: true, status: "in_progress" };
  try {
    return await withAiLock(userId, "quiz:" + attemptId + ":" + offset, async () => {
      const attempt = await QuestAttempt.findOne(filter).select("+questions").lean();
      if (!attempt || attempt.totalAnswers < offset) {
        return { error: "יש לסיים את השאלות הקודמות לפני טעינת האתגר הבא" };
      }
      const savedBatch = attempt.questions.slice(offset, offset + count);
      if (savedBatch.length === count) return { questions: savedBatch.map(publicQuestion) };
      if (attempt.questions.length !== offset) return { error: "סדר השאלות אינו תקין" };

      const history = await QuestAttempt.find({
        userId, skillName: attempt.skillName, status: "completed",
        verified: true, _id: { $ne: attempt._id },
      })
        .sort({ completedAt: -1 }).limit(5)
        .select("difficulty answers correctAnswers").lean();
      const sameLevel = history.filter((item) => item.difficulty === attempt.difficulty);
      const concepts = summarizeConcepts([
        ...attempt.answers,
        ...sameLevel.flatMap((item) => item.answers),
      ]).slice(0, 12);
      const pastQuestions = [...attempt.questions, ...history.flatMap((item) => item.answers)]
        .map((item) => item.question).slice(0, 35);

      const { error, output } = await runAI(quizAgent, userId, JSON.stringify({
        skill: attempt.skillName,
        domain: attempt.category,
        difficulty: attempt.difficulty,
        count,
        concepts,
        recentScores: sameLevel.map((item) => item.correctAnswers),
        avoidQuestions: pastQuestions.map((question) => question.slice(0, 250)),
      }));
      if (error) return { error };
      if (output.questions.length !== count) return { error: "נוצר מספר שאלות שגוי. אפשר לנסות שוב." };

      const questions = [];
      for (const question of output.questions) {
        if (new Set(question.options.map(questionKey)).size !== 4 ||
            [...pastQuestions, ...questions.map((item) => item.question)]
              .some((past) => isRepeatedQuestion(past, question.question))) {
          return { error: "נוצרו שאלות או אפשרויות חוזרות. אפשר לנסות שוב." };
        }
        questions.push({ ...question, _id: new mongoose.Types.ObjectId() });
      }

      const batch = distributeCorrectOptions(questions);
      const updated = await QuestAttempt.updateOne(
        { ...filter, questions: { $size: offset } },
        { $push: { questions: { $each: batch } } },
      );
      if (!updated.modifiedCount) return { error: "השאלון השתנה. אפשר לנסות שוב." };
      return { questions: batch.map(publicQuestion) };
    });
  } catch {
    return { error: "לא הצלחנו לטעון שאלות. אפשר לנסות שוב." };
  }
}
