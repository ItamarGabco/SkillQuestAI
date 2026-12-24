"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import connectDB from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import { cleanLearningName, learningNameKey } from "@/lib/learningNames";
import { skillCategories } from "@/lib/skillCategories";
import PersonalDomain from "@/models/PersonalDomain";

export async function saveDomainAction(input) {
  const userId = await getSessionUserId();
  if (!userId) return { error: "יש להתחבר כדי לשמור תחום" };
  const { id, name } = input ?? {};
  const cleanName = cleanLearningName(name, 50);
  if (!cleanName || (id && !mongoose.isObjectIdOrHexString(id))) {
    return { error: "יש להזין שם באורך של עד 50 תווים" };
  }

  const nameKey = learningNameKey(cleanName);
  if (skillCategories.some((category) => learningNameKey(category.name) === nameKey)) {
    return { error: "התחום כבר קיים ברשימת התחומים המובנים" };
  }

  try {
    await connectDB();
    await PersonalDomain.init();
    const values = { name: cleanName, nameKey };
    const domain = id
      ? await PersonalDomain.findOneAndUpdate({ _id: id, userId }, values, { returnDocument: 'after', runValidators: true })
      : await PersonalDomain.create({ userId, ...values });
    if (!domain) return { error: "התחום אינו זמין" };
    revalidatePath("/play");
    return { domain: { id: String(domain._id), name: domain.name } };
  } catch (error) {
    return { error: error.code === 11000 ? "כבר שמרת תחום בשם הזה" : "שמירת התחום נכשלה" };
  }
}

export async function removeDomainAction(id) {
  const userId = await getSessionUserId();
  if (!userId) return { error: "יש להתחבר כדי להסיר תחום" };
  if (!mongoose.isObjectIdOrHexString(id)) return { error: "מזהה תחום לא תקין" };

  try {
    await connectDB();
    const result = await PersonalDomain.deleteOne({ _id: id, userId });
    if (!result.deletedCount) return { error: "התחום אינו זמין" };
    revalidatePath("/play");
    return { success: true };
  } catch {
    return { error: "הסרת התחום נכשלה" };
  }
}
