import { QUESTIONS_PER_QUIZ } from "./questRules.js";

export const QUIZZES_TO_UNLOCK = 5;


export function opensNextLevel(difficulty, completed, best) {
  const hasNextLevel = difficulty === "beginner" || difficulty === "intermediate";
  return hasNextLevel && completed >= QUIZZES_TO_UNLOCK && best === QUESTIONS_PER_QUIZ;
}

export function getSkillProgress(skill, attempts) {
  const stats = {
    beginner: { completed: 0, best: null },
    intermediate: { completed: 0, best: null },
    advanced: { completed: 0, best: null },
  };

  for (const attempt of attempts) {
    if (
      attempt.status !== "completed" ||
      attempt.totalAnswers !== QUESTIONS_PER_QUIZ
    ) {
      continue;
    }

    const difficulty = stats[attempt.difficulty];

    if (!difficulty) {
      continue;
    }

    difficulty.completed += 1;

    if (difficulty.best === null || attempt.correctAnswers > difficulty.best) {
      difficulty.best = attempt.correctAnswers;
    }
  }

  const xp = skill.xp ?? 0;

  return {
    xp,
    level: Math.floor(xp / 100) + 1,
    correctAnswers: skill.correctAnswers ?? 0,

    difficulties: {
      beginner: {
        ...stats.beginner,
        unlocked: true,
      },
      intermediate: {
        ...stats.intermediate,
        unlocked: opensNextLevel("beginner", stats.beginner.completed, stats.beginner.best),
      },
      advanced: {
        ...stats.advanced,
        unlocked: opensNextLevel("intermediate", stats.intermediate.completed, stats.intermediate.best),
      },
    },
  };
}
