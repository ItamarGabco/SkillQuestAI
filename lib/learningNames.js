export function cleanLearningName(value, maxLength) {
  if (typeof value !== "string" || value.length > maxLength * 4) return "";
  const name = value.normalize("NFKC").trim().replace(/\s+/g, " ");
  return name.length <= maxLength ? name : "";
}

export function learningNameKey(name) {
  return name.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
}

export function skillNameFilter(name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+");
  return {
    $or: [
      { nameKey: learningNameKey(name) },
      { name: new RegExp("^\\s*" + escaped + "\\s*$", "i") },
    ],
  };
}

