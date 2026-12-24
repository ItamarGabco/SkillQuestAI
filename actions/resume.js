"use server";

import mongoose from "mongoose";
import { z } from "zod";
import { getSessionUserId } from "@/lib/session";
import { resumeDraftAgent } from "@/lib/resumeDraftAgent";
import { runAI, withAiLock } from "@/lib/runAI";
import Skill from "@/models/Skill";
import QuestAttempt from "@/models/QuestAttempt";
import { getResumeKnowledgeLevel, orderResumeDraft } from "@/lib/resumeExport";

const draftInput = z.object({
  skillIds: z.array(z.string().refine(mongoose.isObjectIdOrHexString)).min(1).max(20),
  targetRole: z.string().trim().max(80).default(""),
});

export async function createResumeDraftAction(input) {
  const userId = await getSessionUserId();
  if (!userId) return { error: "יש להתחבר כדי ליצור ניסוח לקורות חיים" };

  const parsed = draftInput.safeParse(input);
  if (!parsed.success) return { error: "יש לבחור עד 20 סקילס ולהזין משרה באורך של עד 80 תווים" };
  const { skillIds, targetRole } = parsed.data;
  const ids = [...new Set(skillIds)];
  try {
    return await withAiLock(userId, "resume:" + [...ids].sort().join(",") + ":" + targetRole, async () => {
      const skills = await Skill.find({ userId, _id: { $in: ids } }).select("name category").lean();
      if (skills.length !== ids.length) return { error: "חלק מהמיומנויות שנבחרו אינן זמינות" };

      const attempts = await QuestAttempt.find({
        userId,
        skillName: { $in: skills.map((skill) => skill.name) },
        status: "completed",
        totalAnswers: 10,
        verified: true,
      }).select("skillName difficulty status totalAnswers correctAnswers verified").lean();

      const verifiedSkills = skills.map((skill) => ({
        name: skill.name,
        category: skill.category,
        knowledgeLevel: getResumeKnowledgeLevel(attempts.filter((attempt) => attempt.skillName === skill.name)),
      })).filter((skill) => skill.knowledgeLevel);
      if (verifiedSkills.length !== skills.length) {
        return { error: "יש לבחור מיומנויות שנבדקו בשאלונים מאומתים" };
      }

      const { output, error } = await runAI(resumeDraftAgent, userId, JSON.stringify({
        targetRole,
        skills: verifiedSkills.map((skill, index) => ({ ...skill, index })),
      }));
      if (error) return { error };
      return orderResumeDraft(verifiedSkills, output);
    });
  } catch {
    return { error: "לא הצלחנו ליצור ניסוח כרגע. אפשר לנסות שוב." };
  }
}
