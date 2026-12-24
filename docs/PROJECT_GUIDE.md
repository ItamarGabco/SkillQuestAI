# מדריך לפרויקט

קרא את ה־README לצד המדריך כדי לראות את תרשים המערכת, טבלת הנתיבים ומשתני הסביבה. הנתיבים המופיעים כאן יחסיים לשורש המאגר.

## מפת קוד

| מקום | אחריות |
| --- | --- |
| `app/layout.js`, `app/globals.css` | הגדרת שפה וכיווניות, מטא־דאטה, כפתורים וסגנון הדפסה |
| `app/login/page.jsx`, `app/register/page.jsx` | כניסה והרשמה עם ממשק המשותף לשני המצבים |
| `app/(dashboard)/layout.jsx`, `loading.jsx`, `error.jsx` | בדיקת חשבון, מעטפת, טעינה ושגיאות באזורים פרטיים |
| `app/(dashboard)/page.js` | סקירת XP, פעילות אחרונה והמשך תרגול |
| `app/(dashboard)/play/page.jsx` | קריאת פרמטרי ניתוב, טעינת סקילס ותחומים ומסירת נתוני התחלה למשחק |
| `app/(dashboard)/journey/page.jsx` | סיכום, הישגים והצעד הבא |
| `app/(dashboard)/assistant/page.jsx` | מסך המנטור וטעינת ההיסטוריה הכללית |
| `app/(dashboard)/skills/page.jsx`, `skills/[id]/page.jsx`, `skills/manage/page.jsx` | אוסף הסקילס, בחירת קושי ופעולות ניהול |
| `app/(dashboard)/resume/page.jsx`, `admin/page.jsx` | סינון מיומנויות לייצוא ובקרת גישה למסך מנהל |
| `components/AppShell.jsx`, `MainNavigation.jsx`, `LogoutButton.jsx` | מעטפת, ניווט ויציאה |
| `components/AuthSwitcher.jsx`, `LoginForm.jsx`, `RegisterForm.jsx` | טפסים, בחירת מצב ומשוב |
| `components/SkillCategoryGrid.jsx`, `SkillCategoryPicker.jsx` | הצגת הקטגוריות וריכוז מצב הבחירה |
| `components/play/PersonalDomains.jsx`, `RecentSkills.jsx`, `RecommendedSkills.jsx` | שמירת תחומים, תרגולים אחרונים והמלצות |
| `components/play/QuestPlayer.jsx`, `QuestQuestion.jsx`, `useQuest.js`, `components/QuestNavigation.jsx` | מעטפת המשחק, הצגת שאלה ומשוב, מצב ושליחת בקשות ויציאה |
| `components/MiniChat.jsx`, `components/journey/JourneyHistory.jsx` | שיחה כללית או סביב שאלה, גרף והיסטוריה |
| `components/SkillProgressCard.jsx`, `SkillForm.jsx`, `SkillManager.jsx` | כרטיס התקדמות, טופס משותף ליצירה ועריכה וניהול CRUD |
| `components/ResumeSelectionContext.jsx`, `ResumeSkillExporter.jsx`, `ResumeAiDraft.jsx`, `ResumeOutput.jsx` | בחירה משותפת, תצוגה, עריכה, Clipboard והדפסה |
| `actions/auth.js`, `actions/skillRest.js`, `actions/domains.js` | אימות, פעולות REST ופעולות על תחומי משתמש |
| `actions/ai.js`, `actions/quiz.js`, `actions/quest.js` | המלצות, יצירת קבוצות שאלות, שמירת תשובות וסיום |
| `actions/assistant.js`, `actions/resume.js` | מנטור וקורות חיים, עם בדיקת שייכות לנתוני המשתמש |
| `lib/auth.js`, `session.js`, `validation.js`, `db.js`, `expressApi.js` | סיסמאות, עוגייה ו־JWT, ולידציה, חיבור למסד ותקשורת בין השרתים |
| `lib/skillCategories.js`, `learningNames.js`, `skillProgress.js`, `learningData.js` | עולמות, נרמול שמות, פתיחת רמות ותקציר הצגה |
| `lib/startQuest.js`, `questRules.js`, `adaptiveQuiz.js` | פתיחת ניסיון, כללי בדיקה והקשר למידה אדפטיבי |
| `lib/ai.js`, `runAI.js` | הגדרת Gemini, תקציב, נעילות ו־timeout |
| `lib/quizAgent.js`, `skillRecommendationAgent.js`, `studyAssistantAgent.js`, `resumeDraftAgent.js` | System prompts וסכמות פלט לארבע פעולות AI |
| `lib/assistantSessions.js`, `mentorContext.js`, `resumeExport.js` | אחסון שיחה, בחירת ראיות למנטור והפקת תוצר מקצועי |
| `models/User.js`, `Skill.js`, `QuestAttempt.js`, `PersonalDomain.js`, `MentorChat.js`, `AiRequest.js` | סכמות, קשרים וייחודיות |
| `server/index.mjs`, `auth.mjs`, `admin.mjs`, `skills.mjs`, `skillInput.mjs`, `promoteAdmin.mjs` | אתחול Express, Middleware, נתיבי מנהל וסקילס, ולידציה וקידום חשבון |
| `next.config.mjs`, `eslint.config.mjs`, `postcss.config.mjs`, `jsconfig.json` | הגדרות Next.js, בדיקת קוד, עיבוד Tailwind וכינויי יבוא |
| `tests/quest.test.js`, `tests/skills-resume.test.js` | בדיקות כללים עסקיים, סינון ראיות וולידציה |

## הזרימות

1. **הרשמה.** `RegisterForm` שולח `FormData` ל־`registerAction`. `validateRegistration` בודקת אורך, אימייל והתאמת סיסמאות. `createUserWithPassword` שומר גיבוב bcrypt. `createSession` חותמת JWT ושומרת עוגייה.
2. **התחברות.** `LoginForm` שולח אימייל וסיסמה. `loginAction` מחפש חשבון, משווה את הסיסמה לגיבוב ומעביר לבית לאחר יצירת העוגייה. יציאה מסירה אותה.
3. **בחירת תחום.** `SkillCategoryGrid` שולח את התחום ל־`SkillCategoryPicker`. עמוד המשחק טוען גם את התחומים האישיים של החשבון.
4. **שמירת תחום אישי.** `PersonalDomains` קורא ל־`saveDomainAction` או `removeDomainAction`. כל פעולה מסוננת לפי `userId`. נרמול שם והאינדקס הייחודי מונעים שם כפול.
5. **המלצות.** `getSkillRecommendationsAction` מעביר לסוכן את שם התחום ואת תוצאות התרגול הרלוונטיות. האפליקציה קושרת מראש את ההצעה לתחום הנבחר.
6. **יצירת שאלון.** `useQuest.start` יוצר מזהה בקשה. `createQuestAttempt` בודקת בעלות וקושי, שומרת ניסיון ומעדכנת את הסקיל בטרנזקציה. `generateQuizBatchAction` מוסיפה 4 שאלות בהתחלה ו־3 אחרי כל אחת משתי הקבוצות הראשונות.
7. **בדיקת תשובה.** `recordQuestAnswerAction` טוענת ניסיון לפי בעלות ומבקשת מ־`checkQuestAnswer` לבדוק סדר ובחירה. המשוב מגיע לממשק רק אחרי שמירה מוצלחת.
8. **התקדמות.** `saveProgress` שומרת את הניסיון ומוני הסקיל באותה טרנזקציה. שידור חוזר מחזיר את הבחירה השמורה. `completeQuestAttemptAction` בודקת 10 תשובות ומעניקה את בונוס הסיום פעם אחת.
9. **פתיחת רמה.** `getSkillProgress` מונה רק שאלונים מלאים ודורשת גם 5 שאלונים וגם 10/10 ברמה הקודמת. עמוד הסקיל מציג את התנאים ושרת המשחק בודק אותם שוב.
10. **ניהול סקילס.** `SkillManager` קורא לפעולות `skillRest`. `expressApi` מוסיפה Bearer token בשרת. Express מאמת JWT, טוען תפקיד ומסנן שאילתות לפי בעלות.
11. **המסע שלי.** `getLearningData` קוראת סקילס ותוצאות מלאות. העמוד משווה את שני הניסיונות האחרונים באותה רמת קושי שיש להם ראיה מאומתת ומציג מסלולים להמשך.
12. **מנטור.** `MiniChat` טוען, שולח או מאפס שיחה. `getMentorContext` מרכז תוצאות לפי המשתמש. עד שש החלפות נשמרות בקולקציה לשיחה המתאימה.
13. **קורות חיים.** `getResumeKnowledgeLevel` מסננת לפי ראיות מאומתות. Context משותף לשני אזורי הבחירה והטיוטה. הסוכן מדרג התאמה למשרה, ותוצאתו ממופה בחזרה למיומנויות שבחר המשתמש.
14. **מנהל.** עמוד Admin שולח בקשה ל־`/api/admin/overview`. ב־Express שני Middleware בודקים התחברות ותפקיד מהמסד. לקוח רגיל אינו מקבל תוצאות סקירה.
15. **פריסה.** Vercel מפעיל Next.js, Render מפעיל Express, ושניהם משתמשים באותו מסד ובאותו סוד חתימה. מפתח Gemini נדרש ל־Next.js. בדוק את שני השרתים בנפרד ואת המעבר ביניהם עם חשבון בדיקה.
