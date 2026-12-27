"use client";

// Today: "Mockups due". Every referred or website lead whose mockup is still owed (Booked or In progress),
// overdue first, then soonest due. Hidden until migration 0117 is applied and there is something due.
// ?demo=1 shows the labelled demo leads.
import { I } from "../../ui/icon-set";
import { useEffect, useState } from "react";
import Link from "next/link";
import { dueLabel, isOverdue, mockupsDue, stageLabel } from "@/lib/mockups";
import { demoData } from "@/lib/referrals-demo";

type Lead = { id: string; name: string; company: string; stage: string; mockup_due_at: string | null; partner_name: string | null };

export function MockupsDue() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [demo, setDemo] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const isDemo = new URLSearchParams(window.location.search).get("demo") === "1";
    setDemo(isDemo);
    if (isDemo) { setLeads(demoData().leads); return; }
    fetch("/api/mockups", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(d => setLeads(d?.ready ? d.leads : [])).catch(() => setLeads([]));
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);
  const due = mockupsDue(leads ?? [], now);
  if (!leads || !due.length) return null;
  const late = due.filter(l => isOverdue(l, now)).length;
  const q = demo ? "?demo=1" : "";
  return <section className="desk-panel mk-due" aria-label="Mockups due">
    <header><h2>Mockups due</h2><span>{due.length}</span>{late > 0 && <em className="mk-due-late">{late} overdue</em>}<Link aria-label="Open mockup pipeline" href={"/crm/referrals/mockups" + q}><I n="link" /></Link></header>
    {demo && <p className="mk-due-demo">Demo data</p>}
    {due.slice(0, 5).map(l => { const over = isOverdue(l, now); return <Link key={l.id} className="desk-alert" href={`/crm/referrals/mockups${q}${q ? "&" : "?"}lead=${l.id}`}>
      <i data-level={over ? "urgent" : "normal"} aria-label={over ? "Overdue" : "Due"} />
      <div><strong>{l.company || l.name}</strong><small>{stageLabel(l.stage)}{l.partner_name ? ` · via ${l.partner_name}` : " · Website lead"}</small></div>
      <span className={"mk-due-when" + (over ? " is-late" : "")}>{dueLabel(l.mockup_due_at, now)}</span>
    </Link>; })}
    {due.length > 5 && <Link className="desk-more mk-due-more" href={"/crm/referrals/mockups" + q}>View all {due.length}</Link>}
  </section>;
}
