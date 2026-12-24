"use server";

import { redirect } from "next/navigation";

import {
  createUserWithPassword,
  AFTER_AUTH_REDIRECT,
  authenticateUser,
} from "@/lib/auth";
import { createSession, destroySession } from "@/lib/session";
import { validateRegistration } from "@/lib/validation";

function logAuthFailure(operation, error) {
  // Keep connection strings, tokens, and user input out of deployment logs.
  const kind = /^[A-Za-z][A-Za-z0-9]+$/.test(error?.name ?? "") ? error.name : "Error";
  const rawCode = String(error?.code ?? "");
  const code = /^[A-Z0-9_]{1,48}$/.test(rawCode) ? rawCode : undefined;
  console.error("SkillQuestAI authentication error", { operation, kind, code });
}

export async function registerAction(prevState, formData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();

  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  const values = {
    name,
    email,
  };

  const errors = validateRegistration({
    name,
    email,
    password,
    confirmPassword,
  });

  if (Object.keys(errors).length > 0) {
    return {
      errors,
      values,
    };
  }

  try {
    const user = await createUserWithPassword({
      name,
      email,
      password,
    });

    await createSession(user._id.toString());
  } catch (error) {
    const duplicate = error.code === 11000 || error.message === "Email already taken";
    if (!duplicate) logAuthFailure("register", error);

    return {
      errors: {
        form: duplicate ? "חשבון עם כתובת האימייל הזו כבר קיים" : "לא הצלחנו ליצור חשבון כרגע",
      },
      values,
    };
  }

  redirect(AFTER_AUTH_REDIRECT);
}

export async function loginAction(prevState, formData) {
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();

  const password = String(formData.get("password") || "");

  if (!email || email.length > 254 || !password || password.length > 1024) {
    return {
      error: "יש להזין אימייל וסיסמה",
    };
  }

  try {
    const user = await authenticateUser({
      email,
      password,
    });

    if (!user) {
      return {
        error: "האימייל או הסיסמה אינם נכונים",
      };
    }

    await createSession(user._id.toString());
  } catch (error) {
    logAuthFailure("login", error);
    return {
      error: "לא הצלחנו להתחבר כרגע",
    };
  }

  redirect(AFTER_AUTH_REDIRECT);
}

export async function logoutAction() {
  await destroySession();

  redirect("/login");
}
