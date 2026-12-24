import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/session";
import { loadStudyAssistantAction } from "@/actions/assistant";
import MiniChat from "@/components/MiniChat";

export const metadata = { title: "מנטור AI" };

export default async function AssistantPage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const result = await loadStudyAssistantAction();
  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-orange-400/25 bg-gradient-to-bl from-orange-950/40 to-zinc-900 p-5 sm:p-8">
      <h1 className="text-3xl font-bold sm:text-4xl">מנטור AI</h1>
      <p className="mt-3 text-zinc-200">קבל הסברים והמלצות להמשך לפי הסקילס שתרגלת ותוצאות השאלונים שלך.</p>
      {result.error && <p role="alert" className="mt-3 text-red-200">{result.error}</p>}
      <MiniChat initialMessages={result.messages} />
    </div>
  );
}
