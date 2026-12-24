"use client";

import { useRef, useState } from "react";
import { createResumeDraftAction } from "@/actions/resume";
import { useResumeSelection } from "@/components/ResumeSelectionContext";
import { buildDraftExport } from "@/lib/resumeExport";
import ResumeOutput from "@/components/ResumeOutput";

export default function ResumeAiDraft() {
  const { selectedIds } = useResumeSelection();
  const [targetRole, setTargetRole] = useState("");
  const [summary, setSummary] = useState("");
  const [bullets, setBullets] = useState("");
  const [generated, setGenerated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);

  async function generate(event) {
    event.preventDefault();
    if (pending.current || !selectedIds.length) return;

    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await createResumeDraftAction({ skillIds: selectedIds, targetRole });
      if (result.error) setError(result.error);
      else {
        setSummary(result.summary);
        setBullets(result.bullets.join("\n"));
        setGenerated(true);
      }
    } catch {
      setError("החיבור לשרת נותק. אפשר לנסות שוב.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-orange-400/25 bg-zinc-900 p-5 sm:p-7">
      <h2 className="text-2xl font-bold">ניסוח מותאם למשרה עם AI</h2>
      <p className="mt-2 text-zinc-300">סדר את המיומנויות שנבחרו לפי המשרה וערוך את הניסוח לפני הייצוא.</p>
      <form className="mt-4" onSubmit={generate}>
        <label className="block" htmlFor="target-role">משרת יעד (רשות)</label>
        <input
          id="target-role" value={targetRole} onChange={(event) => setTargetRole(event.target.value)}
          maxLength={80} disabled={busy} placeholder="למשל, מפתח Frontend"
          className="mt-2 w-full rounded-xl border border-white/20 bg-zinc-950 px-3 py-2"
        />
        <button type="submit" disabled={busy || !selectedIds.length || selectedIds.length > 20} className="primary-button mt-4">
          {busy ? "מכינים ניסוח…" : "צור טיוטה"}
        </button>
        {selectedIds.length > 20 && <p className="mt-2 text-zinc-300">בחר עד 20 מיומנויות לטיוטת AI.</p>}
      </form>
      {error && <p role="alert" className="mt-3 text-red-200">{error}</p>}
      {generated && (
        <div className="mt-5 space-y-4">
          <label className="block">
            פסקת פתיחה
            <textarea value={summary} onChange={(event) => setSummary(event.target.value)} maxLength={400} rows={2} className="mt-2 w-full rounded-xl border border-white/20 bg-zinc-950 p-3" />
          </label>
          <label className="block">
            מיומנויות וידע (שורה לכל נקודה)
            <textarea value={bullets} onChange={(event) => setBullets(event.target.value)} maxLength={3200} rows={5} className="mt-2 w-full rounded-xl border border-white/20 bg-zinc-950 p-3" />
          </label>
          <ResumeOutput content={buildDraftExport(summary, bullets)} kind="draft" />
        </div>
      )}
    </section>
  );
}
