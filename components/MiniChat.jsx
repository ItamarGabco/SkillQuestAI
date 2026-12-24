"use client";

import { useRef, useState } from "react";
import {
  askStudyAssistantAction, loadStudyAssistantAction, resetStudyAssistantAction,
} from "@/actions/assistant";

export default function MiniChat({ skillName, concept = "", question = "", initialMessages = [] }) {
  const [open, setOpen] = useState(!skillName);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(initialMessages);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const retry = useRef(null);

  async function perform(work) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await work();
    } catch {
      setError("החיבור לשיחה נותק. אפשר לנסות שוב.");
    } finally {
      setBusy(false);
      pending.current = false;
    }
  }

  function openChat() {
    setOpen(true);
    return perform(async () => {
      const result = await loadStudyAssistantAction(skillName);
      if (result.error) setError(result.error);
      else setMessages(result.messages);
    });
  }

  function send(event) {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;

    return perform(async () => {
      if (retry.current?.text !== text) retry.current = { text, id: crypto.randomUUID() };
      const result = await askStudyAssistantAction({
        message: text, skillName, concept, question, requestId: retry.current.id,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      setMessages(result.messages);
      setMessage("");
      retry.current = null;
    });
  }

  function reset() {
    if (!window.confirm("למחוק את ההיסטוריה של השיחה הזו?")) return;
    return perform(async () => {
      const result = await resetStudyAssistantAction(skillName);
      if (result.error) setError(result.error);
      else {
        setMessages([]);
        setMessage("");
        retry.current = null;
      }
    });
  }

  if (!open) {
    return <button type="button" onClick={openChat} className="mt-4 rounded-xl border border-orange-300/30 px-4 py-3 font-bold text-orange-200">💬 רוצה להבין יותר?</button>;
  }

  return (
    <section className="mt-4 rounded-xl border border-white/10 bg-zinc-950/70 p-4" aria-label={skillName ? "צ׳אט על השאלה" : "שיחה עם המנטור"}>
      {skillName && (
        <div className="flex justify-between gap-3">
          <h3 className="font-bold text-orange-200">{concept || skillName}</h3>
          <button type="button" disabled={busy} onClick={() => setOpen(false)}>סגור</button>
        </div>
      )}
      {messages.length > 0 ? (
        <ol className="mt-3 space-y-3" aria-live="polite">
          {messages.map((item) => (
            <li key={item.requestId + item.role} className={`rounded-xl p-3 ${item.role === "user" ? "bg-orange-950/70 sm:ms-8" : "bg-zinc-800 sm:me-8"}`}>
              <p className="text-xs font-bold text-orange-200">{item.role === "user" ? "אני" : "מנטור AI"}</p>
              <p className="mt-1 whitespace-pre-wrap break-words text-zinc-100">{item.text}</p>
            </li>
          ))}
        </ol>
      ) : !skillName && (
        <div className="flex flex-wrap gap-2">
          {["מה כדאי לי ללמוד היום?", "במה כדאי לי להשתפר?", "מה הסקיל הכי חזק שלי?"].map((prompt) => (
            <button key={prompt} type="button" disabled={busy} onClick={() => setMessage(prompt)} className="rounded-lg border border-white/15 px-3 py-2 text-sm text-orange-200">
              {prompt}
            </button>
          ))}
        </div>
      )}

      {busy && <p role="status" className="mt-3 text-sm text-zinc-300">מעדכנים את השיחה…</p>}
      {error && <p role="alert" className="mt-3 text-red-200">{error}</p>}
      <form onSubmit={send} className="mt-4 flex gap-2">
        <label className="sr-only" htmlFor="mentor-message">הודעה למנטור</label>
        <input id="mentor-message" value={message} onChange={(event) => setMessage(event.target.value)}
          maxLength={1000} disabled={busy} placeholder="מה תרצה ללמוד?"
          className="min-w-0 flex-1 rounded-xl border border-white/20 bg-zinc-900 px-3 py-2" />
        <button type="submit" disabled={busy || !message.trim()} className="primary-button">שלח</button>
      </form>
      {messages.length > 0 && (
        <button type="button" disabled={busy} onClick={reset} className="mt-3 text-sm text-zinc-300 hover:text-orange-200">
          התחל שיחה חדשה
        </button>
      )}
    </section>
  );
}
