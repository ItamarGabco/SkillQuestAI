import { cleanLearningName, learningNameKey } from "./learningNames";
import MentorChat from "@/models/MentorChat";

export const MAX_CHAT_MESSAGES = 12;

export function assistantScope(userId, skillName) {
  const skill = cleanLearningName(skillName, 80);
  return { userId, scope: skill ? "skill:" + learningNameKey(skill) : "general" };
}

export async function readAssistantMessages(scope) {
  const conversation = await MentorChat.findOne(scope).select("messages").lean();
  return conversation?.messages?.slice(-MAX_CHAT_MESSAGES) ?? [];
}

export async function saveAssistantTurn(scope, message, answer, requestId) {
  const result = await MentorChat.findOneAndUpdate(
    scope,
    {
      $push: {
        messages: {
          $each: [
            { role: "user", text: message, requestId },
            { role: "assistant", text: answer, requestId },
          ],
          $slice: -MAX_CHAT_MESSAGES,
        },
      },
    },
    { upsert: true, returnDocument: 'after', runValidators: true },
  ).lean();
  return result.messages;
}

export function clearAssistantSession(scope) {
  return MentorChat.deleteOne(scope);
}
