# מילון מושגים מתוך הקוד

| מושג | הסבר ודוגמה |
| --- | --- |
| JavaScript Modules | קובץ עם קשרי יבוא וייצוא. `lib/questRules.js` מייצא את `publicQuestion`, ו־`actions/quiz.js` מייבא אותה. |
| `.js`, `.jsx`, `.mjs` | `.js` משמש גם ללוגיקה וגם לעמודים בסביבת Next. `.jsx` מסמן רכיבים עם תגיות React. `.mjs` מציין מודול ES במפורש בשרת Express. הגדרת `type: module` מאפשרת ESM גם בקובצי `.js` ב־Node. |
| `import` ו־`export` | פעולות שמאפשרות לשתף קוד בין קבצים. `lib/db.js` מייצא פונקציה כברירת מחדל. `lib/skillProgress.js` מייצא פונקציה וקבוע בשמם. |
| Promise, `async/await` | Promise מייצג תוצאה עתידית. `saveProgress` ב־`actions/quest.js` ממתינה לשמירת הניסיון ואז לעדכון הסקיל. שגיאה מנתבת ל־`catch`. |
| `Promise.all` | התחלת קריאות עצמאיות במקביל והמתנה לכולן. `getLearningData` קוראת חשבון, סקילס ותוצאות באותו זמן. |
| Array methods | `map` ממיר פריטים, `filter` שומר פריטים מתאימים, `reduce` צובר ערך ו־`some` מחפש התאמה אחת. ראה `getLearningData` ו־`getResumeKnowledgeLevel`. |
| Map ו־Set | Map מקשר מפתח לערך, למשל ניסיונות לפי שם סקיל ב־`getLearningData`. Set מונע כפילויות, למשל אינדקסים ב־`orderResumeDraft`. |
| Spread | `...values` מעתיק שדות לשאילתה או אובייקט. ראה יצירת טיוטה או שמירת תחום. |
| Optional chaining ו־`??` | `conversation?.messages` ניגש לשדה אם קיימת שיחה. `?? []` מספק ברירת מחדל כאשר אין ערך. ראה `readAssistantMessages`. |
| Template literals | ביטוי עם backticks מאפשר להכניס ערכים לתוך מחרוזת. `MainNavigation` משתמש בהם למחלקות ולנתיבים. |
| Props | ערכים שהורה שולח לרכיב. `QuestPlayer` מעביר ל־`QuestQuestion` את מצב השאלה ואת הסקיל. |
| `useState` | שומר נתון שמשפיע על הרינדור. `MiniChat` מעדכן את ההודעה, השיחה ומצב הטעינה. |
| `useEffect` | מריץ פעולה לאחר רינדור. `SkillCategoryPicker` בוחר תחום מ־URL ומבטל טיימר בניקוי. |
| `useRef` | שומר ערך בין רינדורים בלי לרנדר מחדש. `useQuest` שומר מזהה ניסיון ומונע לחיצות כפולות. |
| `useCallback` | מחזיר הפניה יציבה לפונקציה. `selectCategory` ב־`SkillCategoryPicker` משותפת לאירועים ול־Effect. |
| Context ו־Provider | משתפים מצב בין רכיבים. `ResumeSelectionProvider` מספק את רשימת הבחירות לייצוא ולטיוטה. |
| Custom Hook | פונקציה שמארגנת State ולוגיקה של React. `useQuest` מנהל את המעברים. `useResumeSelection` מחזיר את ערך ה־Context. |
| Server ו־Client Components | עמוד הסקיל קורא נתונים בשרת. `SkillCategoryPicker` רץ בדפדפן בעקבות `"use client"` ותומך בלחיצות ובמצב מקומי. |
| Server Actions | פונקציות `"use server"` שאפשר לקרוא דרך הממשק. `recordQuestAnswerAction` בודקת JWT ובעלות גם אם המשתמש מגיע אליה ממסך מורשה. |
| Express | שרת HTTP שמנתב בקשות ב־`server/index.mjs` ומחבר את ה־Routers של מיומנויות ומנהל. |
| Middleware, `req`, `res`, `next` | `requireAuth` קורא כותרת מהבקשה, עוצר עם `res.status(401)` או מצרף משתמש ל־`req` וממשיך עם `next()`. |
| REST ו־CRUD | Express ממפה יצירה, קריאה, עריכה ומחיקה לשיטות HTTP. דוגמה מלאה ב־`server/skills.mjs`. |
| קודי HTTP | `201` יצירה, `204` מחיקה, `400` קלט שגוי, `401` התחברות חסרה, `403` הרשאה חסרה, `404` משאב לא זמין, `409` התנגשות. |
| `fetch` ו־Headers | `expressApi` משתמשת ב־`method`, ב־`headers`, בגוף `body`, ב־`cache: "no-store"` וב־`signal` להגבלת זמן. |
| JSON | פורמט טקסט מובנה. `JSON.stringify` מקודדת בקשות ל־Express ובונה קלט מובחן לסוכנים. `response.json()` מפרשת תגובה. |
| JWT, Cookies ו־Bearer | `createSession` חותמת JWT ומגדירה HttpOnly cookie. Next קורא אותה בשרת ושולח ל־Express עם `Authorization: Bearer`. |
| bcrypt | `createUserWithPassword` יוצר גיבוב עם salt. `authenticateUser` משווה סיסמה לגיבוב. |
| MongoDB, Mongoose, Schema ו־Model | MongoDB שומר מסמכים. Mongoose מגדירה שדות, אינדקסים ושאילתות. `QuestAttempt` הוא מודל שמבוסס על סכמת ניסיון. |
| ObjectId | מזהה MongoDB. `QuestAttempt.skillId` מפנה ל־`Skill._id`. `isObjectIdOrHexString` מאמת מזהים מהלקוח. |
| Environment variables | `lib/ai.js` ו־`lib/db.js` קוראים הגדרות מהסביבה בצד השרת. `.env.example` מתעד רק שמות. |
| Zod ו־Structured Output | סכמה כמו `quizBatchSchema` מגדירה מספר אפשרויות, אינדקס תשובה ואורך שדות. הסוכן מחזיר JSON שנבדק מול הסכמה. |
| AI agent ו־System Prompt | `quizAgent` משלב מודל, הוראות קבועות וסכמת פלט. ערכי משתמש נשלחים כאובייקט נתונים, למשל תחום וקושי. |
| Rate limit ו־timeout | `runAI` צורך מכסה לפי משתמש ודקה ולפי אפליקציה ויום. `AbortSignal.timeout` עוצר את הקריאה אחרי זמן מוגדר. |
| מניעת כפל | `requestId` מזהה שידור חוזר של פתיחת ניסיון. בדיקה של `questionId` מחזירה בחירה שנשמרה. `withAiLock` עוצר עבודה מקבילה על אותה בקשה. |
| טרנזקציה ואינדקס | טרנזקציה מקשרת שמירה במסמך ניסיון ובמסמך סקיל. אינדקס ייחודי כגון `PersonalDomain(userId, nameKey)` מבטיח ייחודיות גם בבקשות מקבילות. |
| Git | ענף נפרד מאפשר לשמור שינויי פיתוח ולהשוותם ל־`main`. `git diff` מציג שינויים ו־`git log` מציג קומיטים. |
| Deployment | הפעלת Next על Vercel, Express על Render ומסד Atlas. ההגדרות של כל שירות נבדקות בנפרד מהקוד. |
