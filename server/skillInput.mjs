import { cleanLearningName, learningNameKey } from "../lib/learningNames.js";

export function parseSkill(body, isUpdate = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "נתוני הסקיל אינם תקינים" };
  }
  if (Object.keys(body).some((key) => key !== "name" && key !== "category")) {
    return { error: "נשלחו שדות שאינם מותרים לעריכה" };
  }

  const values = {};
  if (!isUpdate || Object.hasOwn(body, "name")) {
    const name = cleanLearningName(body.name, 80);
    if (!name) return { error: "שם הסקיל חייב להכיל בין 1 ל־80 תווים" };
    values.name = name;
    values.nameKey = learningNameKey(name);
  }
  if (Object.hasOwn(body, "category")) {
    const category = cleanLearningName(body.category, 50);
    if (!category) return { error: "שם הקטגוריה חייב להכיל בין 1 ל־50 תווים" };
    values.category = category;
  }
  if (Object.keys(values).length === 0) return { error: "לא נשלחו שדות לעדכון" };
  return { values };
}
