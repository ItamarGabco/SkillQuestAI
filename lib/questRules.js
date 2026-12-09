export const QUESTIONS_PER_QUIZ = 10;
export const DIFFICULTIES = {
  beginner: "מתחילים",
  intermediate: "בינוניים",
  advanced: "מתקדמים",
};
export const BATCH_SIZES = { 0: 4, 4: 3, 7: 3 };
export const COMPLETION_XP = 10;

export function publicQuestion(question) {
  return {
    id: question._id.toString(),
    concept: question.concept,
    question: question.question,
    options: Array.from(question.options),
  };
}

export function checkQuestAnswer(attempt, questionId, choice) {
  if (!Number.isInteger(choice) || choice < 0 || choice > 3) {
    return { error: "יש לבחור אחת מארבע התשובות" };
  }
  const index = attempt.questions.findIndex(
    (question) => question._id.toString() === questionId,
  );
  if (index < 0) return { error: "השאלה אינה חלק מהשאלון" };

  const question = attempt.questions[index];
  const saved = attempt.answers[index];
  if (saved?.questionId?.toString() === questionId) {
    return { question, choice: saved.choice, correct: saved.correct, alreadySaved: true };
  }
  if (attempt.status !== "in_progress" || index !== attempt.answers.length) {
    return { error: "יש לענות על השאלות לפי הסדר" };
  }

  return { question, choice, correct: choice === question.correctIndex, alreadySaved: false };
}

export function canCompleteQuest(attempt) {
  return attempt.verified === true &&
    attempt.totalAnswers === QUESTIONS_PER_QUIZ &&
    attempt.questions.length === QUESTIONS_PER_QUIZ &&
    attempt.answers.length === QUESTIONS_PER_QUIZ &&
    attempt.answers.every((answer, index) =>
      answer.questionId?.toString() === attempt.questions[index]._id.toString()
    );
}

