import Link from "next/link";
import { redirect } from "next/navigation";

import { getSessionUserId } from "@/lib/session";
import { getLearningData } from "@/lib/learningData";
import RecentSkills from "@/components/play/RecentSkills";

export default async function HomePage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const { name, xp, skills, attempts } = await getLearningData(userId);
  const recent = skills.filter((skill) => skill.lastPracticedAt).slice(0, 3);
  const current = recent[0];
  const level = Math.floor(xp / 100) + 1;

  return (
    <div className="mx-auto max-w-5xl">
      <header className="rounded-3xl border border-orange-400/20 bg-gradient-to-bl from-orange-950/80 via-zinc-900 to-zinc-950 p-6 sm:p-10">
        <p className="font-semibold text-orange-300">{name ? "שלום, " + name : "שלום!"}</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-5xl">
          {current ? "מוכנים לאתגר הבא?" : "מסע הלמידה שלך מתחיל כאן"}
        </h1>
        <p className="mt-4 max-w-xl text-zinc-200">
          {current
            ? "כדאי להמשיך עם " + current.name + " ולחזק את הידע שכבר התחלת לבנות."
            : "בחר תחום שמסקרן אותך והתחל אתגר קצר של 10 שאלות עם משוב אישי."}
        </p>
        <Link href={current ? "/skills/" + current.id : "/play"} className="primary-button mt-6">
          {current ? "המשך לתרגול" : "מצא את האתגר הראשון שלי"}
        </Link>

        <div className="mt-7 max-w-md">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
            <span>רמת משחק {level}</span>
            <span className="text-amber-300">{xp} XP</span>
          </div>
          <progress className="mt-2 h-2 w-full accent-orange-400" aria-label="התקדמות לרמת המשחק הבאה" value={xp % 100} max={100} />
          <p className="mt-1 text-sm text-zinc-300">{100 - (xp % 100)} נקודות לרמת המשחק הבאה</p>
        </div>
      </header>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link href="/journey" className="rounded-2xl border border-white/10 bg-zinc-900 p-5 hover:border-orange-300/40">
          <h2 className="text-xl font-bold">🧭 המסע שלי</h2>
          <p className="mt-2 text-zinc-300">{attempts.length > 0 ? attempts.length + " שאלונים מלאים במסע שלך" : "ההיסטוריה שלך תופיע אחרי השאלון הראשון"}</p>
        </Link>
        <Link href="/skills" className="rounded-2xl border border-white/10 bg-zinc-900 p-5 hover:border-orange-300/40">
          <h2 className="text-xl font-bold">🏆 הסקילס שלי</h2>
          <p className="mt-2 text-zinc-300">{skills.length > 0 ? skills.length + " סקילס ברשימה שלך" : "בנה את אוסף הסקילס שלך בקצב שלך"}</p>
        </Link>
      </div>
      {recent.length > 0 && <div className="mt-8"><RecentSkills skills={recent} /></div>}
    </div>
  );
}
