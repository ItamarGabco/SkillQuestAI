export function questionKey(text) {
  return text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function isRepeatedQuestion(left, right) {
  const first = questionKey(left);
  const second = questionKey(right);
  if (first === second) return true;

  const firstWords = new Set(first.split(" "));
  const secondWords = new Set(second.split(" "));
  const common = [...firstWords].filter((word) => secondWords.has(word)).length;
  return common >= 5 && common / new Set([...firstWords, ...secondWords]).size >= 0.8;
}

export function summarizeConcepts(answers) {
  const concepts = new Map();
  for (const { concept, correct } of answers) {
    if (typeof concept !== "string" || !concept.trim()) continue;
    const key = questionKey(concept);
    if (!key) continue;
    const entry = concepts.get(key) ?? { concept: concept.slice(0, 100), correct: 0, missed: 0 };
    entry[correct ? "correct" : "missed"] += 1;
    concepts.set(key, entry);
  }
  return [...concepts.values()].sort((a, b) => b.missed - a.missed || b.correct - a.correct);
}

export function distributeCorrectOptions(questions, random = Math.random) {
  const positions = [0, 1, 2, 3];
  for (let index = positions.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [positions[index], positions[swap]] = [positions[swap], positions[index]];
  }

  return questions.map((question, index) => {
    const options = [...question.options];
    const correctIndex = positions[index];
    [options[correctIndex], options[question.correctIndex]] = [
      options[question.correctIndex], options[correctIndex],
    ];
    return { ...question, options, correctIndex };
  });
}
