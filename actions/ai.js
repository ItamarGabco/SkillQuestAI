"use server";

import { getSessionUserId } from "@/lib/session";
import { skillRecommendationAgent } from "@/lib/skillRecommendationAgent";
import { cleanLearningName, learningNameKey } from "@/lib/learningNames";
import { runAI, withAiLock } from "@/lib/runAI";
import Skill from "@/models/Skill";

export async function getSkillRecommendationsAction(topic) {
  const userId = await getSessionUserId();
  if (!userId) return { error: "יש להתחבר כדי לקבל המלצות" };
  const domain = cleanLearningName(topic, 50);
  if (!domain) return { error: "יש להזין תחום באורך של עד 50 תווים" };

  try {
    const domainKey = learningNameKey(domain);
    return await withAiLock(userId, "recommendation:" + domainKey, async () => {
      const existing = await Skill.find({ userId })
        .sort({ lastPracticedAt: -1 }).limit(50)
        .select("name category xp correctAnswers totalAnswers").lean();
      const context = existing.filter((skill) => learningNameKey(skill.category || "כללי") === domainKey)
        .slice(0, 12).map((skill) => ({
          name: skill.name,
          proficiency: skill.totalAnswers ? Math.round(100 * skill.correctAnswers / skill.totalAnswers) : null,
        }));

      const { output, error } = await runAI(skillRecommendationAgent, userId, JSON.stringify({
        domain, existingSkillsInDomain: context,
      }));
      if (error) return { error };

      const byName = new Map(existing.map((skill) => [learningNameKey(skill.name), skill]));
      const seen = new Set();
      const skills = [];
      for (const recommendation of output.skills) {
        const name = cleanLearningName(recommendation.name, 80);
        if (!name) continue;
        const key = learningNameKey(name);
        if (seen.has(key)) continue;
        seen.add(key);
        const skill = byName.get(key);
        if (skill && learningNameKey(skill.category || "כללי") !== domainKey) continue;
        skills.push({
          name: skill?.name ?? name,
          id: skill ? String(skill._id) : undefined,
          shortDescription: recommendation.shortDescription.slice(0, 240),
          reason: recommendation.reason.slice(0, 240),
          difficulty: "beginner",
          isExisting: Boolean(skill),
          proficiency: context.find((item) => learningNameKey(item.name) === key)?.proficiency ?? null,
          level: skill ? Math.floor(skill.xp / 100) + 1 : null,
        });
      }
      return { skills };
    });
  } catch {
    return { error: "לא הצלחנו לטעון המלצות כרגע" };
  }
}
