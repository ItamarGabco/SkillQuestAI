import { redirect } from "next/navigation";
import Link from "next/link";
import SkillCategoryGrid from "@/components/SkillCategoryGrid";
import SkillProgressCard from "@/components/SkillProgressCard";
import { getSessionUserId } from "@/lib/session";
import { getLearningData } from "@/lib/learningData";

export const metadata = { title: "הסקילס שלי" };

export default async function SkillsPage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");
  const { skills } = await getLearningData(userId);

  return (
    <div className="mx-auto max-w-5xl">
      <header className="rounded-3xl border border-orange-300/20 bg-gradient-to-bl from-orange-950/60 to-zinc-900 p-6 sm:p-8">
        <h1 className="text-4xl font-bold">🏆 הסקילס שלי</h1>
        <p className="mt-3 text-zinc-300">פתח סקיל כדי לראות את ההתקדמות ולבחור את האתגר הבא.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/play" className="primary-button">למד סקיל חדש</Link>
          <Link href="/resume" className="rounded-xl border border-white/20 px-4 py-3 text-orange-200">מיומנויות לקורות חיים</Link>
          <Link href="/skills/manage" className="rounded-xl border border-white/20 px-4 py-3">ניהול מיומנויות</Link>
        </div>
      </header>

      {skills.length ? (
        <section aria-label="הסקילס שלך" className="mt-7 grid gap-4 sm:grid-cols-2">
          {skills.map((skill) => <SkillProgressCard key={skill.id} skill={skill} />)}
        </section>
      ) : (
        <section className="mt-7">
          <p className="mb-5 rounded-xl border border-dashed border-orange-400/30 p-5 text-zinc-200">
            תרגול ראשון יוסיף סקיל לאוסף שלך. אפשר לבחור תחום כאן.
          </p>
          <SkillCategoryGrid />
        </section>
      )}
    </div>
  );
}
