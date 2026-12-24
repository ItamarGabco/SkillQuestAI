import test from "node:test";
import assert from "node:assert/strict";
import { opensNextLevel } from "../lib/skillProgress.js";

test("mentor reports no further level after advanced, even with perfect scores", () => {
  assert.equal(opensNextLevel("advanced", 5, 10), false);
  assert.equal(opensNextLevel("advanced", 12, 10), false);
});

test("mentor requires five completed quizzes and one perfect score before advancing", () => {
  for (const difficulty of ["beginner", "intermediate"]) {
    assert.equal(opensNextLevel(difficulty, 4, 10), false);
    assert.equal(opensNextLevel(difficulty, 5, 9), false);
    assert.equal(opensNextLevel(difficulty, 5, 10), true);
    assert.equal(opensNextLevel(difficulty, 6, 10), true);
  }
});
