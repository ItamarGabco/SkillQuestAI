import test from "node:test";
import assert from "node:assert/strict";
import { cleanLearningName, learningNameKey, skillNameFilter } from "../lib/learningNames.js";
import { buildDraftExport, getResumeKnowledgeLevel, orderResumeDraft } from "../lib/resumeExport.js";
import { parseSkill } from "../server/skillInput.mjs";
import { validateRegistration } from "../lib/validation.js";

test("normalizes names, legacy spelling and regex punctuation", () => {
  assert.equal(cleanLearningName("  HTML   CSS  ", 80), "HTML CSS");
  assert.equal(learningNameKey(" ＨＴＭＬ CSS "), "html css");
  const [{ nameKey }, { name }] = skillNameFilter("Node.js").$or;
  assert.equal(nameKey, "node.js");
  assert.ok(name.test("node.js"));
  assert.equal(name.test("NodeXjs"), false);
});

test("accepts CRUD changes only to editable skill fields", () => {
  assert.ok(parseSkill({ name: "Photography", xp: 100 }).error);
  assert.ok(parseSkill({ category: " " }, true).error);
  assert.deepEqual(parseSkill({ name: " צילום ", category: "אמנות" }).values, {
    name: "צילום", nameKey: "צילום", category: "אמנות",
  });
});

test("legacy or incomplete attempts do not create resume credentials", () => {
  const full = { status: "completed", totalAnswers: 10, correctAnswers: 10, difficulty: "beginner" };
  assert.equal(getResumeKnowledgeLevel([full]), null);
  assert.equal(getResumeKnowledgeLevel([{ ...full, verified: true, totalAnswers: 9 }]), null);
  assert.equal(getResumeKnowledgeLevel([{ ...full, verified: true }]), "היכרות בסיסית");
  assert.equal(getResumeKnowledgeLevel(Array(5).fill({ ...full, verified: true })), "ידע בסיסי מבוסס");
});

test("AI draft can reorder assessed skills but cannot invent one", () => {
  const result = orderResumeDraft([
    { name: "HTML/CSS", knowledgeLevel: "היכרות בסיסית" },
    { name: "JavaScript", knowledgeLevel: "ידע טוב" },
  ], { order: [1, 3, 1], phrasing: "direct" });
  assert.deepEqual(result.bullets, ["JavaScript — ידע טוב", "HTML/CSS — היכרות בסיסית"]);
});

test("exported editable text is escaped in the formatted HTML", () => {
  const result = buildDraftExport("<script>", "<img>\n  JavaScript ");
  assert.match(result.html, /&lt;script&gt;/);
  assert.match(result.html, /&lt;img&gt;/);
  assert.doesNotMatch(result.html, /<script>|<img>/);
  assert.match(result.text, /JavaScript/);
});

test("register rejects overly long credentials and malformed email", () => {
  const password = "ש".repeat(40);
  const errors = validateRegistration({ name: "Test", email: "broken", password, confirmPassword: password });
  assert.ok(errors.email);
  assert.ok(errors.password);
});
