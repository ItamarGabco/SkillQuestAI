import { z } from "zod";

export function validateRegistration({ name, email, password, confirmPassword }) {
  const errors = {};
  if (!name || name.length > 60) errors.name = "יש להזין שם באורך של עד 60 תווים";
  if (!z.email().max(254).safeParse(email).success) errors.email = "יש להזין כתובת אימייל תקינה";

  if (password.length < 6) {
    errors.password = "הסיסמה צריכה להכיל לפחות 6 תווים";
  } else if (Buffer.byteLength(password, "utf8") > 72) {
    errors.password = "הסיסמה ארוכה מדי. בחר סיסמה קצרה יותר";
  }
  if (password !== confirmPassword) errors.confirmPassword = "הסיסמאות אינן תואמות";
  return errors;
}
