import mongoose from "mongoose";
import { summarizeConcepts } from "./adaptiveQuiz";
import { opensNextLevel } from "./skillProgress";
import { buildRecentQuizFacts } from "./mentorQuizFacts";
import Skill from "@/models/Skill";
import QuestAttempt from "@/models/QuestAttempt";
import PersonalDomain from "@/models/PersonalDomain";

export async function getMentorContext(userId) {
  const [skills, attempts, domains] = await Promise.all([
    Skill.find({ userId }).sort({ lastPracticedAt: -1 }).limit(8)
      .select("name category xp").lean(),
    QuestAttempt.find({ userId, verified: true, status: "completed", totalAnswers: 10 })
      .sort({ completedAt: -1, _id: -1 }).limit(12).select("skillName difficulty correctAnswers answers completedAt").lean(),
    PersonalDomain.find({ userId }).sort({ updatedAt: -1 }).limit(8).select("name").lean(),
  ]);
  const levelCounts = await QuestAttempt.aggregate([
    { $match: {
      userId: new mongoose.Types.ObjectId(userId),
      skillName: { $in: skills.map((skill) => skill.name) },
      status: "completed",
      totalAnswers: 10,
    } },
    { $group: {
      _id: { skill: "$skillName", difficulty: "$difficulty" },
      count: { $sum: 1 },
      best: { $max: "$correctAnswers" },
    } },
  ]);

  const recentVerifiedQuizzes = buildRecentQuizFacts(attempts);

  return {
    latestVerifiedQuiz: recentVerifiedQuizzes[0] ?? null,
    recentVerifiedQuizzesOrder: "newest_first",
    personalDomains: domains.map((domain) => domain.name),
    recentSkills: skills.map((skill) => ({
      name: skill.name,
      category: skill.category,
      gameLevel: Math.floor(skill.xp / 100) + 1,
      quizProgress: levelCounts.filter((item) => item._id.skill === skill.name).map((item) => ({
        difficulty: item._id.difficulty,
        completed: item.count,
        best: item.best,
        opensNextLevel: opensNextLevel(item._id.difficulty, item.count, item.best),
      })),
    })),
    recentVerifiedQuizzes,
    recentConceptsBySkill: [...new Set(attempts.map((attempt) => attempt.skillName))]
      .slice(0, 5).map((name) => ({
        name,
        concepts: summarizeConcepts(attempts.filter((attempt) => attempt.skillName === name)
          .flatMap((attempt) => attempt.answers)).slice(0, 4),
      })),
  };
}
