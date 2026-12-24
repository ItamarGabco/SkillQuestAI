"use server";

import { z } from "zod";
import connectDB from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import { studyAssistantAgent } from "@/lib/studyAssistantAgent";
import { getMentorContext } from "@/lib/mentorContext";
import { answerRecentQuizFactQuestion } from "@/lib/mentorQuizFacts";
import { runAI, withAiLock } from "@/lib/runAI";
import {
  assistantScope, clearAssistantSession, readAssistantMessages, saveAssistantTurn,
} from "@/lib/assistantSessions";

const messageInput = z.object({
  message: z.string().trim().min(1).max(1000),
  skillName: z.string().trim().max(80).optional(),
  concept: z.string().trim().max(100).optional(),
  question: z.string().trim().max(300).optional(),
  requestId: z.uuid(),
});

export async function loadStudyAssistantAction(skillName) {
  const userId = await getSessionUserId();
  if (!userId) return { error: "יש להתחבר כדי לראות את השיחה" };
  try {
    await connectDB();
    return { messages: await readAssistantMessages(assistantScope(userId, skillName)) };
  } catch {
    return { error: "טעינת השיחה נכשלה" };
  }
}

export async function askStudyAssistantAction(input) {
  const userId = await getSessionUserId();
  if (!userId) return { error: "יש להתחבר כדי להשתמש במנטור" };

  const parsed = messageInput.safeParse(input);
  if (!parsed.success) return { error: "יש להזין הודעה באורך של עד 1000 תווים" };
  const { message, skillName, concept, question, requestId } = parsed.data;
  const scope = assistantScope(userId, skillName);

  try {
    return await withAiLock(userId, "chat:" + scope.scope, async () => {
      const history = await readAssistantMessages(scope);
      if (history.some((item) => item.requestId === requestId)) return { messages: history };
      const learningContext = skillName ? undefined : await getMentorContext(userId);
      const factAnswer = learningContext && answerRecentQuizFactQuestion(message, learningContext.recentVerifiedQuizzes);
      if (factAnswer) {
        return { messages: await saveAssistantTurn(scope, message, factAnswer, requestId) };
      }
      const { output, error } = await runAI(studyAssistantAgent, userId, JSON.stringify({
        skill: skillName,
        concept,
        question,
        recentHistory: history.slice(-8).map(({ role, text }) => ({ role, text: text.slice(0, 800) })),
        learningContext,
        message,
      }));
      if (error) return { error };
      return { messages: await saveAssistantTurn(scope, message, output.answer, requestId) };
    });
  } catch {
    return { error: "לא הצלחנו להשלים את השיחה. אפשר לנסות שוב." };
  }
}

export async function resetStudyAssistantAction(skillName) {
  const userId = await getSessionUserId();
  if (!userId) return { error: "יש להתחבר" };

  const scope = assistantScope(userId, skillName);
  try {
    return await withAiLock(userId, "chat:" + scope.scope, async () => {
      await clearAssistantSession(scope);
      return { success: true };
    });
  } catch {
    return { error: "איפוס השיחה נכשל" };
  }
}
