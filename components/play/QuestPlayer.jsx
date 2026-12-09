import { useRouter } from "next/navigation";
import QuestNavigation from "@/components/QuestNavigation";
import { DIFFICULTIES, QUESTIONS_PER_QUIZ } from "@/lib/questRules";
import QuestQuestion from "./QuestQuestion";
import useQuest from "./useQuest";

export default function QuestPlayer({ skill, onSkill, onCategory }) {
  const quiz = useQuest(skill);
  const router = useRouter();

  function leave(go) {
    if (quiz.busy) return;
    if (quiz.question && !quiz.finished &&
        !window.confirm("השאלון עדיין לא הושלם. לצאת ממנו?")) return;
    go();
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-orange-400/25 bg-zinc-900">
      <header className="bg-gradient-to-l from-orange-950/80 to-zinc-900 px-5 py-6 sm:px-8">
        <p className="font-semibold text-orange-300">{skill.category} · {DIFFICULTIES[skill.difficulty]}</p>
        <h2 className="mt-1 text-3xl font-bold">{skill.name}</h2>
      </header>
      <div className="p-5 sm:p-8">
        {quiz.finished ? (
          <div className="rounded-2xl border border-orange-400/30 bg-orange-500/10 p-6 text-center">
            <p className="text-4xl" aria-hidden="true">🏆</p>
            <h3 className="mt-3 text-2xl font-bold">האתגר הושלם!</h3>
            <p className="mt-3 text-zinc-200">{quiz.progress.correctAnswers}/{QUESTIONS_PER_QUIZ} נכונות · {quiz.progress.xpEarned} XP</p>
            <button type="button" onClick={quiz.start} disabled={quiz.busy} className="primary-button mt-5">
              תרגל שוב את הסקיל
            </button>
          </div>
        ) : quiz.question ? (
          <QuestQuestion key={quiz.question.id} quiz={quiz} skill={skill} />
        ) : (
          <div>
            <p className="max-w-prose text-zinc-300">{skill.shortDescription}</p>
            <p className="mt-2 text-zinc-400">10 שאלות, משוב מיידי והסבר אחרי כל תשובה.</p>
            <button type="button" onClick={quiz.start} disabled={quiz.busy} className="primary-button mt-5">
              {quiz.busy ? "מכינים את האתגר…" : "התחל את האתגר"}
            </button>
          </div>
        )}
        {quiz.error && <p role="alert" className="mt-4 rounded-xl bg-red-950/40 p-3 text-red-200">{quiz.error}</p>}
        <QuestNavigation
          onDifficulty={() => leave(() => router.push("/skills/" + quiz.skillId))}
          onSkill={() => leave(onSkill)}
          onCategory={() => leave(onCategory)}
          canChooseDifficulty={Boolean(quiz.skillId)}
          disabled={quiz.busy}
        />
      </div>
    </section>
  );
}
