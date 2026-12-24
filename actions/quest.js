"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import connectDB from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import { createQuestAttempt } from "@/lib/startQuest";
import { canCompleteQuest, checkQuestAnswer, COMPLETION_XP } from "@/lib/questRules";
import QuestAttempt from "@/models/QuestAttempt";
import Skill from "@/models/Skill";

export async function startQuestAttemptAction(input) {
  const userId = await getSessionUserId();
  if (!userId) return { error: "יש להתחבר כדי להתחיל שאלון" };

  try {
    await connectDB();
    return await createQuestAttempt(userId, input);
  } catch {
    return { error: "לא הצלחנו להתחיל את השאלון. אפשר לנסות שוב." };
  }
}

async function updateQuest(attemptId, update) {
  const userId = await getSessionUserId();
  if (!userId) return { error: "יש להתחבר" };
  if (!mongoose.isObjectIdOrHexString(attemptId)) return { error: "מזהה שאלון לא תקין" };

  try {
    const db = await connectDB();
    return await db.connection.transaction(async (session) => {
      const attempt = await QuestAttempt.findOne({ _id: attemptId, userId, verified: true })
        .select("+questions").session(session);
      if (!attempt) return { error: "השאלון אינו זמין" };
      return update(attempt, session);
    });
  } catch {
    return { error: "השמירה נכשלה. אפשר לנסות שוב." };
  }
}

async function saveProgress(attempt, counts, session) {
  await attempt.save({ session });

  const result = await Skill.updateOne(
    { _id: attempt.skillId, userId: attempt.userId },
    { $inc: counts, $set: { lastPracticedAt: new Date() } },
    { session },
  );
  if (result.matchedCount !== 1) throw new Error("Missing quest skill");
}

export async function recordQuestAnswerAction(input) {
  const { attemptId, questionId, choice } = input ?? {};
  return updateQuest(attemptId, async (attempt, session) => {
    const answer = checkQuestAnswer(attempt, questionId, choice);
    if (answer.error) return answer;

    if (!answer.alreadySaved) {
      const answerXp = answer.correct ? 10 : 2;
      attempt.answers.push({
        questionId: answer.question._id,
        question: answer.question.question,
        concept: answer.question.concept,
        choice: answer.choice,
        correct: answer.correct,
      });
      attempt.totalAnswers += 1;
      attempt.correctAnswers += Number(answer.correct);
      attempt.xpEarned += answerXp;

      await saveProgress(attempt, {
        totalAnswers: 1,
        correctAnswers: Number(answer.correct),
        xp: answerXp,
      }, session);
    }

    return {
      choice: answer.choice,
      correct: answer.correct,
      correctIndex: answer.question.correctIndex,
      explanation: answer.question.explanation,
      xpEarned: attempt.xpEarned,
      correctAnswers: attempt.correctAnswers,
    };
  });
}

export async function completeQuestAttemptAction(attemptId) {
  const result = await updateQuest(attemptId, async (attempt, session) => {
    if (!canCompleteQuest(attempt)) {
      return { error: "יש לשמור תשובות לכל 10 השאלות לפני הסיום" };
    }

    if (attempt.status !== "completed") {
      attempt.status = "completed";
      attempt.completedAt = new Date();
      attempt.scorePercent = attempt.correctAnswers * 10;
      attempt.xpEarned += COMPLETION_XP;
      await saveProgress(attempt, { xp: COMPLETION_XP, completedQuests: 1 }, session);
    }

    return {
      success: true,
      scorePercent: attempt.scorePercent,
      correctAnswers: attempt.correctAnswers,
      xpEarned: attempt.xpEarned,
    };
  });

  if (result.success) {
    for (const path of ["/", "/skills", "/journey", "/resume"]) revalidatePath(path);
  }
  return result;
}
