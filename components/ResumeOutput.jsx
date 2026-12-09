"use client";

import { useRef, useState } from "react";

export default function ResumeOutput({ content, kind }) {
  const [message, setMessage] = useState("");
  const preview = useRef(null);

  async function copy(formatted) {
    setMessage("");
    try {
      if (formatted) {
        const item = new ClipboardItem({
          "text/html": new Blob([content.html], { type: "text/html" }),
          "text/plain": new Blob([content.text], { type: "text/plain" }),
        });
        await navigator.clipboard.write([item]);
      } else {
        await navigator.clipboard.writeText(content.text);
      }
      setMessage(formatted ? "התוכן המעוצב הועתק" : "הטקסט הועתק");
    } catch {
      setMessage(formatted ? "הדפדפן לא אפשר העתקה מעוצבת. אפשר להעתיק טקסט רגיל." : "אפשר לסמן ולהעתיק את התוכן מהתצוגה.");
    }
  }

  function print() {
    const sheet = preview.current.cloneNode(true);
    sheet.className = "resume-print-sheet";
    document.body.querySelector(":scope > .resume-print-sheet")?.remove();
    document.body.appendChild(sheet);
    window.addEventListener("afterprint", () => sheet.remove(), { once: true });
    window.print();
  }

  return (
    <>
      <div
        ref={preview}
        data-resume-kind={kind}
        className="select-text rounded-xl bg-white p-5 text-slate-900"
        dangerouslySetInnerHTML={{ __html: content.html }}
      />
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => copy(false)} className="primary-button">העתק טקסט</button>
        <button type="button" onClick={() => copy(true)} className="rounded-xl border border-white/20 px-3 py-2">העתק מעוצב</button>
        <button type="button" onClick={print} className="rounded-xl border border-white/20 px-3 py-2">הדפס / שמור PDF</button>
      </div>
      <p role="status" className="mt-2 text-sm text-orange-200">{message}</p>
    </>
  );
}
