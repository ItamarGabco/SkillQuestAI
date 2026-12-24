import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/session";
import { getLearningData } from "@/lib/learningData";
import { DIFFICULTIES } from "@/lib/questRules";
import { QUIZZES_TO_UNLOCK } from "@/lib/skillProgress";
import JourneyHistory from "@/components/journey/JourneyHistory";

export const metadata = { title: "המסע שלי" };

export default async function JourneyPage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const { skills, attempts, xp } = await getLearningData(userId);
  const learned = skills.filter((skill) => skill.knowledge);
  const unlocked = skills.reduce((total, { progress }) =>
    total + Number(progress.difficulties.intermediate.unlocked) + Number(progress.difficulties.advanced.unlocked), 0);
  const perfect = attempts.filter((attempt) => attempt.correctAnswers === 10).length;
  const recent = attempts.slice(0, 12);
  const skillsByName = new Map(skills.map((skill) => [skill.name, skill]));
  const improvements = [];
  const nextSteps = [];

  for (const skill of skills) {
    const results = attempts.filter((attempt) => attempt.skillName === skill.name && attempt.verified);
    const latest = results[0];
    const previous = results.slice(1).find((attempt) => attempt.difficulty === latest?.difficulty);
    if (previous && latest.correctAnswers > previous.correctAnswers) {
      improvements.push({ skill, latest, previous });
    }

    const next = ["intermediate", "advanced"].findIndex((key) => !skill.progress.difficulties[key].unlocked);
    if (next !== -1) {
      const key = next === 0 ? "beginner" : "intermediate";
      const current = skill.progress.difficulties[key];
      const remaining = Math.max(0, QUIZZES_TO_UNLOCK - current.completed);
      const needPerfect = current.best !== 10;
      nextSteps.push({ skill, key, remaining, needPerfect });
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <header className="rounded-3xl border border-orange-300/20 bg-gradient-to-bl from-orange-950/70 to-zinc-900 p-6 sm:p-8">
        <h1 className="text-4xl font-bold">🧭 המסע שלי</h1>
        <p className="mt-2 text-zinc-200">כל תרגול מוסיף צעד למסע שלך.</p>
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["XP שנצבר", xp], ["שאלונים מלאים", attempts.length],
            ["רמות קושי שנפתחו", unlocked], ["תוצאות 10/10", perfect],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-zinc-950/55 p-3">
              <dt className="text-sm text-zinc-300">{label}</dt>
              <dd className="mt-1 text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      </header>

      {!attempts.length && (
        <section className="rounded-2xl border border-dashed border-orange-300/30 p-5">
          <h2 className="text-xl font-bold">כאן יופיעו ההישגים הראשונים שלך</h2>
          <p className="mt-2 text-zinc-300">סיים שאלון מלא כדי לראות את ההיסטוריה ואת הדרך לרמת הקושי הבאה.</p>
          <Link href="/play" className="primary-button mt-4">בחר תחום לשחק בו</Link>
        </section>
      )}

      {learned.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-2xl font-bold">מיומנויות שרכשתי</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {learned.map((skill) => (
              <li key={skill.id} className="rounded-xl bg-zinc-900 p-4">
                <Link href={"/skills/" + skill.id} className="font-bold text-orange-200">{skill.name}</Link>
                <p className="mt-1 text-zinc-300">{skill.knowledge}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {recent.length > 0 && <JourneyHistory attempts={recent} skillsByName={skillsByName} />}

      {improvements.length > 0 && (
        <section className="rounded-2xl bg-emerald-950/30 p-5">
          <h2 className="text-2xl font-bold">איפה השתפרת</h2>
          <ul className="mt-3 space-y-2">
            {improvements.slice(0, 5).map(({ skill, latest, previous }) => (
              <li key={skill.id}>
                <Link href={"/skills/" + skill.id} className="font-bold text-emerald-200">{skill.name}</Link>
                {" · עלית מ־" + previous.correctAnswers + "/10 ל־" + latest.correctAnswers + "/10 באותה רמת קושי"}
              </li>
            ))}
          </ul>
        </section>
      )}

      {nextSteps.length > 0 && (
        <section className="rounded-2xl bg-zinc-900 p-5">
          <h2 className="text-2xl font-bold">הצעד הבא שלך</h2>
          <ul className="mt-3 space-y-3">
            {nextSteps.slice(0, 4).map(({ skill, key, remaining, needPerfect }) => (
              <li key={skill.id} className="border-t border-white/10 pt-3">
                <Link href={"/play?skillId=" + skill.id + "&difficulty=" + key} className="font-bold text-orange-200">{skill.name}</Link>
                <p className="text-sm text-zinc-300">
                  המשך ברמת {DIFFICULTIES[key]}.
                  {remaining > 0 && " נותרו " + remaining + " שאלונים."}
                  {needPerfect && " נדרשת תוצאה אחת של 10/10."}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
