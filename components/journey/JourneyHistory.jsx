import Link from "next/link";
import { DIFFICULTIES } from "@/lib/questRules";

const dateFormat = new Intl.DateTimeFormat("he-IL", {
  dateStyle: "short",
  timeZone: "Asia/Jerusalem",
});

export default function JourneyHistory({ attempts, skillsByName }) {
  const measured = attempts.filter((attempt) => attempt.verified).slice(0, 8).reverse();
  return (
    <section className="rounded-2xl border border-white/10 bg-zinc-900 p-5">
      <h2 className="text-2xl font-bold">היסטוריית למידה</h2>
      {measured.length > 1 && (
        <figure className="mt-4 rounded-xl bg-zinc-950 p-4">
          <figcaption className="font-semibold">תוצאות השאלונים המאומתים האחרונים</figcaption>
          <ol className="mt-3 grid gap-2">
            {measured.map((attempt) => (
              <li key={String(attempt._id)} className="grid grid-cols-[minmax(5rem,1fr)_2fr_3rem] items-center gap-2 text-sm">
                <span className="break-words">{attempt.skillName}</span>
                <meter className="w-full accent-orange-400" aria-label={attempt.skillName + " · " + DIFFICULTIES[attempt.difficulty]} value={attempt.correctAnswers} min={0} max={10} />
                <span dir="ltr">{attempt.correctAnswers}/10</span>
              </li>
            ))}
          </ol>
        </figure>
      )}
      <ul className="mt-5 divide-y divide-white/10">
        {attempts.map((attempt) => {
          const skill = skillsByName.get(attempt.skillName);
          return (
            <li key={String(attempt._id)} className="flex flex-wrap justify-between gap-2 py-3">
              <div>
                {skill ? (
                  <Link href={"/skills/" + skill.id} className="font-bold text-orange-200">{attempt.skillName}</Link>
                ) : <span className="font-bold">{attempt.skillName}</span>}
                <p className="text-sm text-zinc-400">{DIFFICULTIES[attempt.difficulty]}{attempt.completedAt ? " · " + dateFormat.format(attempt.completedAt) : ""}</p>
              </div>
              <p><bdi>{attempt.correctAnswers}/10</bdi>{!attempt.verified && " · תוצאה היסטורית"}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
