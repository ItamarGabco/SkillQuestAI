import mongoose from "mongoose";
import { z } from "zod";
import { cleanLearningName, learningNameKey, skillNameFilter } from "./learningNames";
import { DIFFICULTIES } from "./questRules";
import { getSkillProgress } from "./skillProgress";
import QuestAttempt from "@/models/QuestAttempt";
import Skill from "@/models/Skill";

const launchInput = z.object({
  requestId: z.uuid(),
  skillId: z.string().length(24).optional(),
  skillName: z.string().max(320),
  category: z.string().max(200),
  difficulty: z.enum(Object.keys(DIFFICULTIES)),
});

function launchResult(attempt) {
  return { attemptId: String(attempt._id), skillId: String(attempt.skillId) };
}

export async function createQuestAttempt(userId, input) {
  const parsed = launchInput.safeParse(input);
  if (!parsed.success) return { error: "בחירת השאלון אינה תקינה" };

  const { skillId, skillName, category, difficulty, requestId } = parsed.data;
  const name = cleanLearningName(skillName, 80);
  const world = cleanLearningName(category, 50);
  if (!name || !world || (skillId && !mongoose.isObjectIdOrHexString(skillId))) {
    return { error: "יש לבחור סקיל ותחום תקינים" };
  }

  await Promise.all([QuestAttempt.init(), Skill.init()]);
  const request = { userId, requestId };
  try {
    return await mongoose.connection.transaction(async (session) => {
      const previous = await QuestAttempt.findOne(request).session(session);
      if (previous) {
        if (learningNameKey(previous.skillName) !== learningNameKey(name) ||
            previous.category !== world || previous.difficulty !== difficulty ||
            (skillId && String(previous.skillId) !== skillId)) {
          return { error: "הבקשה שייכת לשאלון אחר" };
        }
        return launchResult(previous);
      }

      const skill = await Skill.findOne({
        userId,
        ...(skillId ? { _id: skillId } : skillNameFilter(name)),
      }).session(session);
      if (skillId && (!skill || learningNameKey(skill.name) !== learningNameKey(name))) return { error: "הסקיל אינו זמין" };
      if (skill && learningNameKey(skill.category || "כללי") !== learningNameKey(world)) {
        return { error: "הסקיל כבר שייך לתחום אחר. אפשר לבחור אותו מתוך הסקילס שלי." };
      }

      if (difficulty !== "beginner") {
        const attempts = skill ? await QuestAttempt.find({
          userId, skillName: skill.name, status: "completed", totalAnswers: 10,
        }).select("difficulty status correctAnswers totalAnswers").session(session).lean() : [];
        if (!skill || !getSkillProgress(skill, attempts).difficulties[difficulty].unlocked) {
          return { error: "רמת הקושי עדיין נעולה" };
        }
      }

      const record = skill ?? new Skill({ userId, name, nameKey: learningNameKey(name), category: world });
      record.lastPracticedAt = new Date();
      record.firstPracticedAt ??= record.lastPracticedAt;
      record.totalQuests += 1;
      await record.save({ session });

      const attempt = new QuestAttempt({
        ...request,
        skillId: record._id,
        skillName: record.name,
        category: world,
        difficulty,
        verified: true,
      });
      await attempt.save({ session });
      return launchResult(attempt);
    });
  } catch (error) {
    if (error.code === 11000) {
      const previous = await QuestAttempt.findOne(request);
      if (previous && learningNameKey(previous.skillName) === learningNameKey(name) &&
          previous.category === world && previous.difficulty === difficulty &&
          (!skillId || String(previous.skillId) === skillId)) return launchResult(previous);
    }
    throw error;
  }
}

