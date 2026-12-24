import { useRef, useState } from "react";
import { startQuestAttemptAction, recordQuestAnswerAction, completeQuestAttemptAction } from "@/actions/quest";
import { generateQuizBatchAction } from "@/actions/quiz";
import { QUESTIONS_PER_QUIZ } from "@/lib/questRules";

export default function useQuest(skill) {
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [progress, setProgress] = useState({ xpEarned: 0, correctAnswers: 0 });
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [skillId, setSkillId] = useState(skill.id);
  const attempt = useRef(null);
  const requestId = useRef(null);
  const inFlight = useRef(false);

  async function perform(work) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      await work();
    } catch {
      setError("החיבור לשרת נותק. אפשר לנסות שוב.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  function start() {
    return perform(async () => {
      if (finished) {
        requestId.current = null;
        attempt.current = null;
        setFinished(false);
        setProgress({ xpEarned: 0, correctAnswers: 0 });
        setQuestions([]);
        setIndex(0);
        setFeedback(null);
        setSelected(null);
      }
      requestId.current ??= crypto.randomUUID();
      if (!attempt.current) {
        const result = await startQuestAttemptAction({
          requestId: requestId.current,
          skillId: skill.id,
          skillName: skill.name,
          category: skill.category,
          difficulty: skill.difficulty,
        });
        if (result.error) {
          setError(result.error);
          return;
        }
        attempt.current = result;
        setSkillId(result.skillId);
      }
      const result = await generateQuizBatchAction(attempt.current.attemptId, 0);
      if (result.error) setError(result.error);
      else setQuestions(result.questions);
    });
  }

  function check() {
    if (selected === null || feedback || !questions[index]) return;
    return perform(async () => {
      const result = await recordQuestAnswerAction({
        attemptId: attempt.current.attemptId,
        questionId: questions[index].id,
        choice: selected,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      setSelected(result.choice);
      setFeedback(result);
      setProgress(result);
    });
  }

  function next() {
    if (!feedback) return;
    return perform(async () => {
      const nextIndex = index + 1;
      if (nextIndex === QUESTIONS_PER_QUIZ) {
        const result = await completeQuestAttemptAction(attempt.current.attemptId);
        if (result.error) setError(result.error);
        else {
          setProgress(result);
          setFinished(true);
        }
        return;
      }
      if (!questions[nextIndex]) {
        const result = await generateQuizBatchAction(attempt.current.attemptId, nextIndex);
        if (result.error) {
          setError(result.error);
          return;
        }
        setQuestions([...questions, ...result.questions]);
      }
      setIndex(nextIndex);
      setFeedback(null);
      setSelected(null);
    });
  }

  return {
    question: questions[index],
    number: index + 1,
    skillId,
    progress, selected, setSelected, feedback, finished, busy, error, start, check, next,
  };
}
