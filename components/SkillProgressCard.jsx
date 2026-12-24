import Link from "next/link";
import { QUIZZES_TO_UNLOCK } from "@/lib/skillProgress";

export default function SkillProgressCard({ skill }) {
  const { level, xp, correctAnswers, difficulties } = skill.progress;
  const best = Math.max(...Object.values(difficulties).map((item) => item.best ?? -1));
  const locked = !difficulties.intermediate.unlocked
    ? { name: "בינוניים", previous: difficulties.beginner }
    : !difficulties.advanced.unlocked
      ? { name: "מתקדמים", previous: difficulties.intermediate }
      : null;

  return (
    <Link href={"/skills/" + skill.id} className="group block rounded-2xl border border-white/10 bg-zinc-900 p-5 hover:border-orange-400/50">
      <article>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold text-orange-200">{skill.category}</p>
            <h2 className="text-2xl font-bold break-words">{skill.name}</h2>
          </div>
          <span className="rounded-lg bg-orange-950 px-3 py-1 font-semibold text-orange-200">רמת משחק {level}</span>
        </div>
        <p className="mt-3 text-zinc-300">{skill.knowledge ?? "הידע עדיין בתהליך הערכה"}</p>
        <dl className="mt-4 grid grid-cols-3 gap-2">
          {[
            ["XP", xp],
            ["תשובות נכונות", correctAnswers],
            ["תוצאת שיא", best < 0 ? "טרם נמדד" : best + "/10"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-zinc-800 p-3">
              <dt className="text-xs text-zinc-300">{label}</dt>
              <dd className="mt-1 font-bold"><bdi>{value}</bdi></dd>
            </div>
          ))}
        </dl>
        {locked ? (
          <div className="mt-4">
            <p className="text-sm font-semibold">בדרך לרמת {locked.name}</p>
            <progress aria-label={"שאלונים לרמת " + locked.name} className="mt-2 h-2 w-full accent-orange-400"
              value={Math.min(locked.previous.completed, QUIZZES_TO_UNLOCK)} max={QUIZZES_TO_UNLOCK} />
            <p className="text-xs text-zinc-300">
              {Math.min(locked.previous.completed, QUIZZES_TO_UNLOCK)} מתוך {QUIZZES_TO_UNLOCK} שאלונים · {locked.previous.best === 10 ? "הושגה תוצאה 10/10" : "נדרשת תוצאה 10/10"}
            </p>
          </div>
        ) : <p className="mt-4 text-sm text-emerald-200">כל רמות הקושי פתוחות</p>}
        <p className="mt-4 text-sm font-bold text-orange-200 group-hover:underline group-focus-visible:underline">לבחירת רמה והמשך תרגול ←</p>
      </article>
    </Link>
  );
}
