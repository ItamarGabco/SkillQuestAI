import "./globals.css";

export const metadata = {
  title: { default: "SkillQuestAI | מסע הלמידה שלך", template: "%s | SkillQuestAI" },
  description: "בחר תחום שמעניין אותך, תרגל עם שאלונים מותאמים ובנה אוסף של מיומנויות.",
  icons: { icon: "/skillquest-icon.svg" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="he" dir="rtl" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
