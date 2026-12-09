import { createHash, randomUUID } from "node:crypto";
import { run } from "@openai/agents";
import { APIConnectionTimeoutError, APIUserAbortError } from "openai";

import connectDB from "./db";
import AiRequest from "@/models/AiRequest";

const TIMEOUT_MS = 22000;
const USER_LIMIT = 8;
const DAY_MS = 86400000;
const MINUTE_MS = 60000;

async function takeRequest(key, duration, limit) {
  const windowStart = Math.floor(Date.now() / duration) * duration;
  const id = key + ":" + windowStart;
  const update = {
    $inc: { count: 1 },
    $setOnInsert: { expiresAt: new Date(windowStart + duration) },
  };
  const result = await AiRequest.findByIdAndUpdate(id, update, { upsert: true, returnDocument: 'after' })
    .catch((error) => {
      if (error.code !== 11000) throw error;
      return AiRequest.findByIdAndUpdate(id, { $inc: { count: 1 } }, { returnDocument: 'after' });
    });
  return result.count <= limit;
}

// The same key can be held by only one request across server instances.
export async function withAiLock(userId, purpose, work) {
  await connectDB();
  const key = createHash("sha256").update(userId + ":" + purpose).digest("hex");
  const lease = "lock:" + key + ":" + randomUUID();
  const expiresAt = new Date(Date.now() + 60000);
  const lockId = "lock:" + key;
  try {
    await AiRequest.findOneAndUpdate(
      { _id: lockId, expiresAt: { $lte: new Date() } },
      { $set: { expiresAt, owner: lease } },
      { upsert: true },
    );
  } catch (error) {
    if (error.code === 11000) return { error: "הבקשה כבר בטיפול. אפשר לנסות שוב בעוד רגע." };
    throw error;
  }

  try {
    return await work();
  } finally {
    await AiRequest.deleteOne({ _id: lockId, owner: lease })
      .catch(() => console.warn("AI lock cleanup deferred to expiration"));
  }
}

export async function runAI(agent, userId, input) {
  if (typeof input !== "string" || input.length > 20000) {
    return { error: "הבקשה למודל ארוכה מדי" };
  }

  const configuredLimit = Number(process.env.AI_DAILY_LIMIT);
  const dailyLimit = Number.isSafeInteger(configuredLimit) && configuredLimit > 0
    ? Math.min(configuredLimit, 1000)
    : 60;

  let signal;
  try {
    await connectDB();
    if (!await takeRequest("user:" + userId, MINUTE_MS, USER_LIMIT) ||
        !await takeRequest("app", DAY_MS, dailyLimit)) {
      return { error: "מכסת ה־AI הזמנית נוצלה. אפשר לנסות שוב בהמשך." };
    }

    signal = AbortSignal.timeout(TIMEOUT_MS);
    const result = await run(agent, input, {
      maxTurns: 1,
      signal,
    });
    if (!result.finalOutput) return { error: "ה־AI לא החזיר תוצאה תקינה" };
    return { output: result.finalOutput };
  } catch (error) {
    if (error.status === 429) return { error: "מכסת ספק ה־AI נוצלה כרגע" };
    if (signal?.aborted || error instanceof APIConnectionTimeoutError || error instanceof APIUserAbortError ||
        error.name?.match(/Abort|Timeout/i)) {
      return { error: "תם זמן ההמתנה ל־AI. אפשר לנסות שוב." };
    }
    console.warn("AI request failed", { status: Number(error.status) || undefined });
    return { error: "ה־AI לא זמין כרגע. אפשר לנסות שוב." };
  }
}
