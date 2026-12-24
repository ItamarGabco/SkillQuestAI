import { useState } from "react";

export default function SkillForm({ initialSkill, busy, onSave, onCancel }) {
  const [name, setName] = useState(initialSkill?.name ?? "");
  const [category, setCategory] = useState(initialSkill?.category ?? "כללי");

  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      onSave({ name, category });
    }}>
      {!initialSkill && <h2 className="text-xl font-bold">הוספת מיומנות</h2>}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="min-w-0">
          <span className="block text-sm font-semibold">שם המיומנות</span>
          <input value={name} onChange={(event) => setName(event.target.value)} required maxLength={80} disabled={busy}
            className="mt-1 w-full rounded-xl border border-white/15 bg-zinc-950 p-3" />
        </label>
        <label className="min-w-0">
          <span className="block text-sm font-semibold">תחום</span>
          <input value={category} onChange={(event) => setCategory(event.target.value)} required maxLength={50} disabled={busy}
            className="mt-1 w-full rounded-xl border border-white/15 bg-zinc-950 p-3" />
        </label>
      </div>
      <div className="mt-4 flex gap-3">
        <button type="submit" disabled={busy || !name.trim() || !category.trim()} className="primary-button">
          {busy ? "שומר…" : initialSkill ? "שמור שינויים" : "הוסף מיומנות"}
        </button>
        {onCancel && <button type="button" disabled={busy} onClick={onCancel} className="rounded-xl border border-white/15 px-4 py-2">ביטול</button>}
      </div>
    </form>
  );
}
