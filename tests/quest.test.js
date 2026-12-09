import test from "node:test";
import assert from "node:assert/strict";
import { canCompleteQuest, checkQuestAnswer, publicQuestion, QUESTIONS_PER_QUIZ } from "../lib/questRules.js";
import { getSkillProgress } from "../lib/skillProgress.js";
import { distributeCorrectOptions, isRepeatedQuestion, summarizeConcepts } from "../lib/adaptiveQuiz.js";

const question = {
  _id: "q-1",
  question: "Which answer is correct?",
  concept: "testing",
  options: ["A", "B", "C", "D"],
  correctIndex: 2,
  explanation: "C is correct.",
};

test("the public question contains neither the correct answer nor its explanation", () => {
  assert.deepEqual(publicQuestion(question), {
    id: "q-1",
    question: question.question,
    concept: question.concept,
    options: question.options,
  });
});

test("validates sequence, ownership of the question within the attempt and answer values", () => {
  const attempt = { status: "in_progress", questions: [question, { ...question, _id: "q-2" }], answers: [] };
  assert.ok(checkQuestAnswer(attempt, "missing", 2).error);
  assert.ok(checkQuestAnswer(attempt, "q-2", 2).error);
  assert.ok(checkQuestAnswer(attempt, "q-1", 4).error);
  assert.equal(checkQuestAnswer(attempt, "q-1", 2).correct, true);
  assert.equal(checkQuestAnswer(attempt, "q-1", 0).correct, false);
});

test("a retry returns the original saved choice", () => {
  const attempt = {
    status: "completed",
    questions: [question],
    answers: [{ questionId: "q-1", choice: 1, correct: false }],
  };
  const result = checkQuestAnswer(attempt, "q-1", 2);
  assert.equal(result.alreadySaved, true);
  assert.equal(result.choice, 1);
  assert.equal(result.correct, false);
});

test("completion requires 10 matching server-verified answers", () => {
  const questions = Array.from({ length: QUESTIONS_PER_QUIZ }, (_, index) => ({ _id: "q-" + index }));
  const answers = questions.map((item) => ({ questionId: item._id }));
  const full = { verified: true, questions, answers, totalAnswers: 10 };
  assert.equal(canCompleteQuest(full), true);
  assert.equal(canCompleteQuest({ ...full, verified: false }), false);
  assert.equal(canCompleteQuest({ ...full, answers: answers.slice(0, 9) }), false);
  assert.equal(canCompleteQuest({ ...full, answers: [...answers].reverse() }), false);
});

test("unlock requires both five full quizzes and a perfect score", () => {
  const result = { difficulty: "beginner", status: "completed", totalAnswers: 10, correctAnswers: 9 };
  const four = Array(4).fill(result);
  const perfect = { ...result, correctAnswers: 10 };
  assert.equal(getSkillProgress({}, [...four, result]).difficulties.intermediate.unlocked, false);
  assert.equal(getSkillProgress({}, [...four.slice(0, 3), perfect]).difficulties.intermediate.unlocked, false);
  assert.equal(getSkillProgress({}, [...four, perfect]).difficulties.intermediate.unlocked, true);
  assert.equal(getSkillProgress({}, [...four, { ...perfect, totalAnswers: 9 }]).difficulties.intermediate.unlocked, false);
});

test("adapts to repeated missed concepts and rejects near duplicate prompts", () => {
  const result = summarizeConcepts([
    { concept: "JavaScript", correct: true },
    { concept: "Javascript ", correct: false },
    { concept: "HTML", correct: true },
  ]);
  assert.deepEqual(result[0], { concept: "JavaScript", correct: 1, missed: 1 });
  assert.ok(isRepeatedQuestion("איך אפשר להגדיר ערך ברירת מחדל בפונקציה?", "איך אפשר להגדיר ערך ברירת מחדל בפונקציה?!"));
  assert.equal(isRepeatedQuestion("מה עושה מערך?", "באיזה מצב מתאים להשתמש בפונקציה?"), false);
});

test("a batch uses distinct correct positions without changing the correct answer", () => {
  const input = Array(4).fill(question);
  const batch = distributeCorrectOptions(input, () => 0);
  assert.equal(new Set(batch.map((item) => item.correctIndex)).size, 4);
  for (const item of batch) assert.equal(item.options[item.correctIndex], "C");
  assert.equal(question.options[question.correctIndex], "C");
});
