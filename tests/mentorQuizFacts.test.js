import test from "node:test";
import assert from "node:assert/strict";
import { buildRecentQuizFacts, answerRecentQuizFactQuestion } from "../lib/mentorQuizFacts.js";

const recent = buildRecentQuizFacts([
  { skillName: "יסודות מדעי המחשב", difficulty: "beginner", correctAnswers: 7, completedAt: "2026-12-24T21:39:00Z", answers: [
    { concept: "משתנים", correct: false }, { concept: "משתנים", correct: false }, { concept: "משתנים", correct: false },
    { concept: "לולאות", correct: true },
  ] },
  { skillName: "יסודות מדעי המחשב", difficulty: "beginner", correctAnswers: 10, completedAt: "2026-12-24T20:29:00Z", answers: [] },
]);

test("latest verified quiz is distinct from the previous best", () => {
  assert.equal(recent[0].correctOutOf10, 7);
  assert.equal(recent[0].recentOrder, 1);
  assert.equal(recent[1].correctOutOf10, 10);
  assert.equal(recent[0].completedAt, "2026-12-24T21:39:00.000Z");
  const reply = answerRecentQuizFactQuestion("מה הציון האחרון שלי אחרי שסיימתי עוד שאלון, ומה כדאי לי לחזק לפי הטעויות האחרונות?", recent);
  assert.match(reply, /הציון האחרון שלך הוא 7\/10/);
  assert.match(reply, /10\/10 — זה אינו הציון האחרון/);
  assert.match(reply, /משתנים \(3 טעויות\)/);
});

test("chronological questions preserve newest-first order", () => {
  const reply = answerRecentQuizFactQuestion("הצג את שני ציוני השאלונים האחרונים לפי הסדר, מהחדש לישן", recent);
  assert.ok(reply.indexOf("7/10") < reply.indexOf("10/10"));
  assert.match(reply, /1\. האחרון: 7\/10/);
});

test("completion time controls ordering even when storage input arrives oldest first", () => {
  const unordered = buildRecentQuizFacts([
    { skillName: "same", difficulty: "beginner", correctAnswers: 10, completedAt: "2026-12-24T20:29:00Z" },
    { skillName: "same", difficulty: "beginner", correctAnswers: 7, completedAt: "2026-12-24T21:39:00Z" },
    { skillName: "same", difficulty: "beginner", correctAnswers: 9, completedAt: null },
  ]);
  assert.deepEqual(unordered.map((quiz) => quiz.correctOutOf10), [7, 10, 9]);
  assert.equal(unordered[2].completedAt, null);
});

test("ordinary AI mentor questions remain on the model path", () => {
  assert.equal(answerRecentQuizFactQuestion("תסביר לי מה זה משתנה", recent), null);
  assert.equal(answerRecentQuizFactQuestion("איך לשפר ידע בתכנות?", recent), null);
  assert.match(answerRecentQuizFactQuestion("מה הציון האחרון שלי?", []), /אין ציון אחרון/);
});
