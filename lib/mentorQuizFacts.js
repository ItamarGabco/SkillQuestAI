import { summarizeConcepts } from "./adaptiveQuiz.js";

const difficultyLabels = { beginner: "מתחילים", intermediate: "בינוני", advanced: "מתקדמים" };

function completionTime(attempt) {
  const time = attempt.completedAt ? new Date(attempt.completedAt).getTime() : NaN;
  return Number.isFinite(time) ? time : null;
}

// Protect the factual answer even if upstream ordering changes. Sort completed attempts by actual time.
export function buildRecentQuizFacts(attempts) {
  return [...attempts].sort((left, right) => (completionTime(right) ?? 0) - (completionTime(left) ?? 0))
    .slice(0, 8).map((attempt, index) => ({
    name: attempt.skillName,
    difficulty: attempt.difficulty,
    correctOutOf10: attempt.correctAnswers,
    completedAt: completionTime(attempt) === null ? null : new Date(completionTime(attempt)).toISOString(),
    recentOrder: index + 1,
    missedConcepts: summarizeConcepts(attempt.answers ?? [])
      .filter((item) => item.missed > 0)
      .slice(0, 3)
      .map(({ concept, missed }) => ({ concept, missed })),
  }));
}

// Exact score/history questions are database facts, not a best-effort model prediction.
// Other learning questions continue through the AI mentor.
export function answerRecentQuizFactQuestion(message, facts) {
  const text = typeof message === "string" ? message.trim().toLowerCase() : "";
  const score = /ציו(?:ן|נ(?:ים|י))|תוצא(?:ה|ות|ת)|\bscores?\b|\bresults?\b/i.test(text);
  const recent = /אחרו(?:ן|נה|נים|נות)|מהחדש לישן|חדש ביותר|\blatest\b|\blast\b|\brecent\b|\bnewest\b/i.test(text);
  const ask = /מה (?:היה|הייתה|הוא|הציון|הציונים|התוצאה|התוצאות)|מהו|מהם|(?:איזה|איזו) ציון|הצג|תציג|תן לי|\bwhat\b|\bshow\b|\blist\b/i.test(text);
  if (!score || !recent || !ask) return null;

  const quizzes = Array.isArray(facts) ? facts : [];
  if (!quizzes.length) return "עדיין לא הושלם שאלון מאומת, ולכן אין ציון אחרון שאפשר להציג.";
  const latest = quizzes[0];
  const describe = (quiz) => `${quiz.correctOutOf10}/10 במיומנות „${quiz.name}” (רמת ${difficultyLabels[quiz.difficulty] ?? quiz.difficulty})`;
  const chronological = /(?:שני|שלושת|שלושה|חמישה|כל)\s+(?:ציוני|הציונים|תוצאות|השאלונים)|מהחדש לישן|לפי הסדר|\b(?:two|three|five|list|newest to oldest)\b/i.test(text);

  if (chronological) {
    const explicit = text.match(/([2-8])\s+(?:ציונ|שאלונ|תוצא|scores?|quizzes|results?)/i);
    const wanted = explicit ? Number(explicit[1]) :
      /שלושת|שלושה|\bthree\b/i.test(text) ? 3 :
      /חמישה|\bfive\b/i.test(text) ? 5 :
      /כל\s+(?:ציוני|הציונים|תוצאות|השאלונים)/i.test(text) ? 8 : 2;
    return "ציוני השאלונים המאומתים האחרונים, מהחדש לישן:\n" +
      quizzes.slice(0, wanted).map((quiz, index) =>
        `${index + 1}. ${index === 0 ? "האחרון: " : ""}${describe(quiz)}`).join("\n");
  }

  let output = `הציון האחרון שלך הוא ${describe(latest)}.`;
  const recentForSkill = quizzes.filter((quiz) =>
    quiz.name === latest.name && quiz.difficulty === latest.difficulty);
  const best = Math.max(...recentForSkill.map((quiz) => quiz.correctOutOf10));
  if (best > latest.correctOutOf10) {
    output += ` הציון הגבוה ביותר באותה מיומנות ורמה מבין ${recentForSkill.length} התוצאות האחרונות הזמינות הוא ${best}/10 — זה אינו הציון האחרון.`;
  }
  if (/לחזק|לשפר|טעויו|חולש|מומלץ|כדאי|\bimprove\b|\bpractice\b/i.test(text)) {
    const gaps = latest.missedConcepts ?? [];
    output += gaps.length
      ? ` בשאלון האחרון כדאי לחזק: ${gaps.map(({ concept, missed }) => `${concept} (${missed} טעויות)`).join(", ")}.`
      : " לא נמצאו טעויות בשאלון האחרון; אפשר להמשיך לתרגל ברמה הזמינה.";
  }
  return output;
}
