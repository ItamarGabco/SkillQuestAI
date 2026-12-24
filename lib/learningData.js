import connectDB from "@/lib/db";
import QuestAttempt from "@/models/QuestAttempt";
import Skill from "@/models/Skill";
import User from "@/models/User";
import { getSkillProgress } from "./skillProgress";
import { getResumeKnowledgeLevel } from "./resumeExport";

export async function getLearningData(userId) {
  await connectDB();
  const [user, skills, attempts] = await Promise.all([
    User.findById(userId).select("name").lean(),
    Skill.find({ userId }).sort({ lastPracticedAt: -1, createdAt: -1 })
      .select("name category xp correctAnswers totalAnswers lastPracticedAt").lean(),
    QuestAttempt.find({ userId, status: "completed", totalAnswers: 10 })
      .sort({ completedAt: -1 })
      .select("skillName difficulty status totalAnswers correctAnswers completedAt verified").lean(),
  ]);

  const attemptsBySkill = new Map();
  for (const attempt of attempts) {
    const group = attemptsBySkill.get(attempt.skillName) ?? [];
    group.push(attempt);
    attemptsBySkill.set(attempt.skillName, group);
  }

  const skillsWithProgress = skills.map((skill) => {
    const history = attemptsBySkill.get(skill.name) ?? [];
    const progress = getSkillProgress(skill, history);
    return {
      ...skill,
      id: String(skill._id),
      progress,
      knowledge: getResumeKnowledgeLevel(history),
    };
  });

  return {
    name: user?.name,
    xp: skills.reduce((sum, skill) => sum + (skill.xp ?? 0), 0),
    skills: skillsWithProgress,
    attempts,
  };
}
