"use client";

import { useState } from "react";
import { groupResumeSkills, buildResumeExport } from "@/lib/resumeExport";
import ResumeAiDraft from "@/components/ResumeAiDraft";
import ResumeOutput from "@/components/ResumeOutput";
import { useResumeSelection } from "@/components/ResumeSelectionContext";

export default function ResumeSkillExporter({ skills }) {
  const { selectedIds, toggleSkill, toggleCategory, selectAll, clearSelection } = useResumeSelection();
  const [format, setFormat] = useState("compact");
  const selectedSkills = skills.filter((skill) => selectedIds.includes(skill.id));
  const groups = groupResumeSkills(selectedSkills);
  const exportContent = buildResumeExport(groups, format);

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-zinc-900 p-5">
          <h2 className="text-xl font-bold">בחירת מיומנויות</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={selectAll} className="rounded-lg bg-zinc-800 px-3 py-2">בחר הכול</button>
            <button type="button" onClick={clearSelection} className="rounded-lg bg-zinc-800 px-3 py-2">נקה בחירה</button>
          </div>
          {groupResumeSkills(skills).map((group) => {
            const ids = group.skills.map((skill) => skill.id);
            const allSelected = ids.every((id) => selectedIds.includes(id));
            return (
              <fieldset key={group.category} className="mt-5 rounded-xl border border-white/15 p-3">
                <legend className="px-1 font-bold">{group.category}</legend>
                <button type="button" onClick={() => toggleCategory(ids)} className="text-sm font-semibold text-orange-200">
                  {allSelected ? "בטל בחירת תחום" : "בחר את כל התחום"}
                </button>
                {group.skills.map((skill) => (
                  <label key={skill.id} className="flex cursor-pointer items-center gap-3 border-t border-white/10 py-3 first:mt-2">
                    <input type="checkbox" checked={selectedIds.includes(skill.id)} onChange={() => toggleSkill(skill.id)} className="size-5 accent-orange-400" />
                    <span>
                      <span className="block font-semibold">{skill.name}</span>
                      <span className="block text-sm text-zinc-400">{skill.knowledgeLevel}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
            );
          })}
        </section>

        <section className="rounded-2xl border border-white/10 bg-zinc-900 p-5">
          <h2 className="text-xl font-bold">תצוגה מקדימה</h2>
          <div className="my-4 flex gap-2" role="group" aria-label="פורמט התצוגה">
            {[["compact", "תמציתי"], ["detailed", "מפורט"]].map(([id, label]) => (
              <button
                key={id} type="button" aria-pressed={format === id}
                onClick={() => setFormat(id)}
                className={`rounded-xl px-4 py-2 font-bold ${format === id ? "bg-orange-400 text-zinc-950" : "bg-zinc-800 text-zinc-200"}`}
              >
                {label}
              </button>
            ))}
          </div>
          {groups.length > 0 ? <ResumeOutput content={exportContent} kind="selection" /> : (
            <p className="rounded-xl bg-zinc-950 p-4 text-zinc-300">בחר מיומנויות כדי להכין את התצוגה.</p>
          )}
        </section>
      </div>
      <div className="mt-7">
        <ResumeAiDraft key={[...selectedIds].sort().join(",")} />
      </div>
    </>
  );
}
