import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/session";
import { getLearningData } from "@/lib/learningData";
import ResumeSkillExporter from "@/components/ResumeSkillExporter";
import { ResumeSelectionProvider } from "@/components/ResumeSelectionContext";

export const metadata = { title: "בניית קורות חיים" };

export default async function ResumePage() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const { skills } = await getLearningData(userId);
  const resumeSkills = skills.filter((skill) => skill.knowledge).map((skill) => ({
    id: skill.id, name: skill.name, category: skill.category || "כללי", knowledgeLevel: skill.knowledge,
  }));

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-8">
        <Link href="/skills" className="text-orange-200">חזרה לסקילס שלי</Link>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">מיומנויות לקורות החיים</h1>
        <p className="mt-3 max-w-prose text-zinc-300">בחר ידע שנבדק בשאלונים מאומתים והכן מקטע מקצועי להעתקה או להדפסה.</p>
      </header>
      {resumeSkills.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-zinc-900 p-6">
          <h2 className="text-xl font-bold">עדיין אין מיומנויות להצגה</h2>
          <p className="mt-2 text-zinc-300">ציון של 7/10 לפחות בשאלון מאומת יאפשר להציג היכרות בסיסית.</p>
          <Link href="/play" className="primary-button mt-4">התחל לתרגל</Link>
        </div>
      ) : (
        <ResumeSelectionProvider skills={resumeSkills}>
          <ResumeSkillExporter skills={resumeSkills} />
        </ResumeSelectionProvider>
      )}
    </div>
  );
}
