import MiniChat from "@/components/MiniChat";
import { QUESTIONS_PER_QUIZ } from "@/lib/questRules";

export default function QuestQuestion({ quiz, skill }) {
  const { question, number, feedback, selected, progress, busy } = quiz;

  return (
    <div>
      <div className="flex justify-between gap-3 font-semibold">
        <span>שאלה {number} מתוך {QUESTIONS_PER_QUIZ}</span>
        <span className="text-amber-300">{progress.xpEarned} XP</span>
      </div>
      <progress aria-label="תשובות שנשמרו" className="mt-3 block h-2 w-full accent-orange-400" value={number - Number(!feedback)} max={QUESTIONS_PER_QUIZ} />
      <p className="mt-5 text-sm text-orange-300">{question.concept}</p>
      <h3 className="mt-1 text-xl font-bold">{question.question}</h3>
      <div className="mt-4 grid gap-2" role="group" aria-label="אפשרויות תשובה">
        {question.options.map((option, index) => {
          const correct = feedback && index === feedback.correctIndex;
          const wrong = feedback && index === feedback.choice && !feedback.correct;
          const active = index === selected;
          return (
            <button
              key={index}
              type="button"
              dir="auto"
              aria-pressed={active}
              disabled={busy || Boolean(feedback)}
              onClick={() => quiz.setSelected(index)}
              className={`rounded-xl border p-3 text-start ${correct ? "border-emerald-400 bg-emerald-500/15" :
                wrong ? "border-red-400 bg-red-500/15" :
                active ? "border-orange-300 bg-orange-500/15" : "border-white/15 bg-zinc-800 hover:bg-zinc-700"}`}
            >
              {option}{correct ? " ✓" : wrong ? " ✗" : ""}
            </button>
          );
        })}
      </div>

      {feedback ? (
        <div className="mt-5 rounded-xl bg-zinc-800/80 p-4">
          <div aria-live="polite">
            <p className={feedback.correct ? "font-bold text-emerald-300" : "font-bold text-red-200"}>
              {feedback.correct ? "תשובה נכונה!" : "לא הפעם"}
            </p>
            <p className="mt-2 text-zinc-200">{feedback.explanation}</p>
          </div>
          <MiniChat skillName={skill.name} concept={question.concept} question={question.question} />
          <button type="button" className="primary-button mt-4 w-full" disabled={busy} onClick={quiz.next}>
            {busy ? "טוען…" : number === QUESTIONS_PER_QUIZ ? "לסיכום האתגר" : "לשאלה הבאה"}
          </button>
        </div>
      ) : (
        <button type="button" className="primary-button mt-4 w-full" disabled={busy || selected === null} onClick={quiz.check}>
          {busy ? "שומרים את התשובה…" : "בדוק תשובה"}
        </button>
      )}
    </div>
  );
}
