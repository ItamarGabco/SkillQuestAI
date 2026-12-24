import Link from "next/link";

export default function RecentSkills({ skills }) {
  return (
      <section className="mb-10">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">🔥 המשך ללמוד</h2>

          <Link
            href="/skills"
            className="text-sm font-semibold text-orange-400 hover:text-orange-300"
          >
            כל הסקילס שלי ←
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {skills.map((skill) => (
            <Link
              key={skill.id}
              href={`/skills/${skill.id}`}
              className="flex min-h-40 cursor-pointer flex-col rounded-2xl border border-white/10 bg-zinc-900 p-5 transition hover:border-orange-500/50 hover:bg-zinc-800"
            >
              <p className="text-sm text-orange-400">{skill.category}</p>

              <h3 className="mt-2 text-xl font-bold">{skill.name}</h3>

              <div className="mt-auto flex items-center justify-between pt-5">
                <span className="text-sm text-zinc-400">
                  ⚡ {skill.xp} XP
                </span>

                <span className="text-sm font-bold text-orange-400">
                  בחר רמה והמשך ←
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
  );
}
