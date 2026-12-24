import { useRef, useState } from "react";
import { removeDomainAction, saveDomainAction } from "@/actions/domains";

export default function PersonalDomains({ initialDomains, onSelect }) {
  const [domains, setDomains] = useState(initialDomains);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef(null);
  const pending = useRef(false);

  async function perform(action) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch {
      setError("לא הצלחנו לשמור את השינוי. אפשר לנסות שוב.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function clear() {
    setEditing(null);
    setName("");
  }

  function save(event) {
    event.preventDefault();
    if (!name.trim()) return;
    return perform(async () => {
      const result = await saveDomainAction({ id: editing, name });
      if (result.error) {
        setError(result.error);
        return;
      }
      const { domain } = result;
      setDomains((current) => editing
        ? current.map((item) => item.id === editing ? domain : item)
        : [...current, domain]);
      clear();
    });
  }

  function remove(domain) {
    if (!window.confirm("להסיר את התחום " + domain.name + "? הסקילס והיסטוריית הלמידה יישארו.")) return;
    return perform(async () => {
      const result = await removeDomainAction(domain.id);
      if (result.error) setError(result.error);
      else {
        setDomains((current) => current.filter((item) => item.id !== domain.id));
        if (editing === domain.id) clear();
      }
    });
  }

  return (
    <section className="mt-8 rounded-2xl border border-white/10 bg-zinc-900 p-5">
      <h2 className="text-2xl font-bold">התחומים שלי</h2>
      {domains.length > 0 ? (
        <ul className="mt-4 grid gap-2 md:grid-cols-2">
          {domains.map((domain) => (
            <li key={domain.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-zinc-800 p-3">
              <button type="button" onClick={() => onSelect(domain)} className="min-w-0 flex-1 break-words text-start font-bold text-orange-200">
                {domain.name}
              </button>
              <button type="button" disabled={busy} aria-label={"ערוך " + domain.name} onClick={() => {
                setEditing(domain.id);
                setName(domain.name);
                input.current?.focus();
              }}>ערוך</button>
              <button type="button" disabled={busy} aria-label={"הסר " + domain.name} onClick={() => remove(domain)} className="text-red-200">הסר</button>
            </li>
          ))}
        </ul>
      ) : <p className="mt-2 text-zinc-400">כאן יופיעו תחומים שתרצה לחזור אליהם.</p>}
      <form onSubmit={save} className="mt-4">
        <label htmlFor="personal-domain" className="mb-1 block text-sm">{editing ? "עריכת תחום" : "שם תחום חדש"}</label>
        <div className="flex flex-wrap gap-2">
          <input
            ref={input}
            id="personal-domain"
            className="min-w-36 flex-1 rounded-xl border border-white/20 bg-zinc-950 px-3 py-2"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="למשל, צילום"
            maxLength={50}
            required
            disabled={busy}
          />
          <button type="submit" disabled={busy} className="primary-button">{busy ? "שומר…" : "שמור תחום"}</button>
          {editing && <button type="button" disabled={busy} className="px-3" onClick={clear}>ביטול</button>}
        </div>
        {!editing && name.trim() && (
          <button type="button" disabled={busy} className="mt-3 text-sm font-semibold text-orange-200" onClick={() => onSelect({ name: name.trim() })}>
            קבל המלצות לתחום הזה
          </button>
        )}
      </form>
      {error && <p role="alert" className="mt-2 text-sm text-red-200">{error}</p>}
    </section>
  );
}
