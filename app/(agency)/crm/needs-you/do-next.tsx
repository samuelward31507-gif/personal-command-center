"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import "./do-next.css";

type Task = { id: string; title: string; description: string | null; status: string; priority: string; dueAt: string | null; contactId: string | null; dealId: string | null; contactName: string };

/** Everything the automations lined up for you today, with the message already written. Open, copy, send, done. */
export function DoNext() {
  const [tasks, setTasks] = useState<Task[] | null>(null), [open, setOpen] = useState<string | null>(null), [copied, setCopied] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const load = () => fetch("/api/tasks", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => {
    const end = new Date(); end.setHours(23, 59, 59, 999);
    const list = ((j?.tasks ?? []) as Task[]).filter(t => (t.status === "todo" || t.status === "in_progress") && (!t.dueAt || Date.parse(t.dueAt) <= end.getTime())
      // Callbacks and redials live in Call mode's queue.
      && !/^(Call back|Redial)/i.test(t.title));
    setTasks(list);
  }).catch(() => setTasks([]));
  useEffect(() => { void load(); }, []);
  const patch = async (t: Task, body: Record<string, unknown>) => {
    setTasks(ts => (ts ?? []).filter(x => x.id !== t.id));
    await fetch("/api/tasks", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: t.id, ...body }) }).catch(() => {});
  };
  const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return d.toISOString(); };
  const draftOf = (d: string | null) => { if (!d) return ""; const k = d.search(/Drafted answer[^\n]*:\n\n|Quick text you can send:\n|Drafted for you[^\n]*\n\n|send this text[^\n]*:\n\n/i); return k < 0 ? d : d.slice(k).replace(/^[^\n]*\n\n?/, ""); };
  if (tasks === null) return null;
  return <section className="dn" aria-label="Do next">
    <div className="dn-h"><h2>Task queue</h2><span>{tasks.length} ready</span>{tasks.length > 0 && <button type="button" className="u-btn" aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>{expanded ? "Hide tasks" : "Review tasks"}</button>}{tasks.length === 0 && <Link className="dn-go" href="/crm/call">Start calling</Link>}</div>
    {expanded && tasks.map(t => <div key={t.id} className={"dn-row is-" + t.priority + (open === t.id ? " is-open" : "")}>
      <button type="button" className="dn-main" aria-expanded={open === t.id} onClick={() => setOpen(o => (o === t.id ? null : t.id))}>
        <i aria-hidden="true" /><b>{t.contactName || t.title}</b>{t.contactName && <span>{t.title}</span>}<em>{t.description ? "Draft ready" : ""}</em>
      </button>
      {open === t.id && <div className="dn-body">
        {t.description && <pre>{t.description}</pre>}
        <div className="dn-acts">
          {t.description && <button type="button" className="u-btn" onClick={() => { void navigator.clipboard.writeText(draftOf(t.description)); setCopied(t.id); setTimeout(() => setCopied(null), 1500); }}>{copied === t.id ? "Copied" : "Copy message"}</button>}
          {t.contactId && <Link className="u-btn u-btn-bare" href={`/crm?contact=${t.contactId}`}>Open contact</Link>}
          {t.dealId && <Link className="u-btn u-btn-bare" href={`/crm/deals/${t.dealId}`}>Open deal</Link>}
          <span style={{ flex: 1 }} />
          <button type="button" className="u-btn u-btn-bare" onClick={() => void patch(t, { dueAt: tomorrow() })}>Tomorrow</button>
          <button type="button" className="u-btn u-btn-dark" onClick={() => void patch(t, { status: "done" })}>Done</button>
        </div>
      </div>}
    </div>)}

  </section>;
}
