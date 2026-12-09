"use client";

export default function DashboardError({ reset }) {
  return (
    <section className="mx-auto max-w-xl rounded-2xl bg-zinc-900 p-6">
      <h1 className="text-2xl font-bold">העמוד לא נטען</h1>
      <p className="mt-2 text-zinc-300">אפשר לנסות לטעון את העמוד מחדש.</p>
      <button type="button" className="primary-button mt-4" onClick={reset}>נסה שוב</button>
    </section>
  );
}
