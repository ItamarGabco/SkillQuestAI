"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import SkillForm from "@/components/SkillForm";
import { createRestSkillAction, deleteRestSkillAction, updateRestSkillAction } from "@/actions/skillRest";

export default function SkillManager({ skills }) {
  const router = useRouter();
  const pending = useRef(false);
  const [formVersion, setFormVersion] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function perform(action, success, onSuccess) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await action();
      if (result.error) {
        setError(result.error);
        return;
      }
      onSuccess?.();
      setMessage(success);
      router.refresh();
    } catch {
      setError("הפעולה נכשלה. אפשר לנסות שוב.");
    } finally {
      setBusy(false);
      pending.current = false;
    }
  }

  function remove(skill) {
    if (window.confirm("למחוק את " + skill.name + "?")) {
      void perform(() => deleteRestSkillAction(skill.id), "הסקיל נמחק");
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-zinc-900 p-5">
        <SkillForm key={formVersion} busy={busy} onSave={(input) => perform(
          () => createRestSkillAction(input),
          "הסקיל נוסף",
          () => setFormVersion((version) => version + 1),
        )} />
      </div>
      {error && <p role="alert" className="text-red-200">{error}</p>}
      {message && <p role="status" className="text-emerald-200">{message}</p>}
      <section className="space-y-3">
        <h2 className="text-xl font-bold">המיומנויות שלי ({skills.length})</h2>
        {skills.length === 0 && <p className="rounded-xl bg-zinc-900 p-5 text-zinc-300">עדיין אין מיומנויות ברשימה.</p>}
        {skills.map((skill) => (
          <article key={skill.id} className="rounded-2xl border border-white/10 bg-zinc-900 p-5">
            {editingId === skill.id ? (
              <SkillForm initialSkill={skill} busy={busy} onCancel={() => setEditingId(null)}
                onSave={(input) => perform(() => updateRestSkillAction({ id: skill.id, ...input }), "הסקיל עודכן", () => setEditingId(null))} />
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">{skill.name}</h3>
                  <p className="text-sm text-zinc-300">{skill.category} · {skill.xp} XP</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" disabled={busy} onClick={() => setEditingId(skill.id)} className="rounded-xl bg-zinc-800 px-4 py-2">עריכה</button>
                  <button type="button" disabled={busy} onClick={() => remove(skill)} className="rounded-xl border border-red-500/30 px-4 py-2 text-red-200">מחיקה</button>
                </div>
              </div>
            )}
          </article>
        ))}
      </section>
      <p className="text-sm text-zinc-400">בסקיל שכבר תורגל אפשר לערוך את התחום. השם וההיסטוריה נשמרים.</p>
    </div>
  );
}
