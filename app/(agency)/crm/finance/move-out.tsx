"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { STAGE_PROBABILITY } from "@/lib/offers";
import "./move-out.css";

type Deal = { id: string; title: string; company: string; stage: string; monthlyFee: number; probability?: number | null };
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const STAGE_LABEL: Record<string, string> = { interested: "interested", meeting_booked: "meeting booked", meeting_held: "demo held", proposal: "proposal sent", negotiation: "negotiating" };

/** Dec 3: the money page leads with the one question that matters: how far to the move-out number, and which deals get you there. */
export function MoveOut({ goal, mrr }: { goal: number; mrr: number }) {
  const [deals, setDeals] = useState<Deal[] | null>(null), [held, setHeld] = useState<{ held: number; won: number } | null>(null);
  useEffect(() => {
    fetch("/api/deals", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => setDeals(Array.isArray(j?.deals) ? j.deals : [])).catch(() => setDeals([]));
    fetch("/api/funnel?days=365", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => j?.counts && setHeld({ held: j.counts.showed ?? j.counts.held ?? 0, won: j.counts.won ?? 0 })).catch(() => {});
  }, []);
  const open = (deals ?? []).filter(d => STAGE_LABEL[d.stage]);
  const p = (d: Deal) => d.probability != null ? d.probability / 100 : (STAGE_PROBABILITY[d.stage as keyof typeof STAGE_PROBABILITY] ?? 0);
  const likely = open.reduce((a, d) => a + d.monthlyFee * p(d), 0), max = open.reduce((a, d) => a + d.monthlyFee, 0);
  const coming = [...open].sort((a, b) => p(b) * b.monthlyFee - p(a) * a.monthlyFee).slice(0, 5);
  // Ladder: typical deal size from open deals (or the top plan), how many clients to the goal.
  const typical = open.length ? Math.round(max / open.length) : 1497;
  const rungs = Math.max(1, Math.min(8, Math.ceil(Math.max(0, goal - mrr) / Math.max(1, typical)) + (mrr > 0 ? 1 : 0)));
  const rate = held && held.held >= 4 ? held.won / held.held : null;
  const need = Math.ceil(Math.max(0, goal - mrr) / Math.max(1, typical));
  return <div className="mo">
    <section className="mo-card">
      <div className="mo-ch"><b>Move-out goal</b><span>monthly recurring you need</span></div>
      <div className="mo-body">
        <div className="mo-big"><b>{usd(mrr)}</b><span>of {usd(goal)} a month</span></div>
        <div className="mo-bar"><u style={{ width: Math.min(100, ((mrr + likely) / goal) * 100) + "%" }} /><i style={{ width: Math.min(100, (mrr / goal) * 100) + "%" }} /></div>
        <div className="mo-leg"><span><i className="a" />Signed {usd(mrr)}</span><span><i className="b" />If your {open.length} open deals close: {usd(likely)} likely · {usd(max)} max</span></div>
        <div className="mo-ladder">{Array.from({ length: rungs }, (_, i) => { const at = Math.min(goal, (i + 1) * typical); const done = mrr >= at;
          return <div key={i} className={"mo-step" + (done ? " is-done" : "")}><i /><div><b>Client {i + 1}</b><span> · about {usd(typical)}/mo</span></div><em>{usd(at)}</em><small>{at >= goal ? "Moved out" : `${Math.round((at / goal) * 100)}% of goal`}</small></div>; })}</div>
        <p className="mo-note">{rate != null ? <>You close {Math.round(rate * 100)}% of held audits, so {need} more clients takes about <b>{Math.ceil(need / Math.max(rate, 0.01))} held audits</b>.</>
          : <>No close rate yet ({held?.held ?? 0} audits held, {held?.won ?? 0} won). If 1 in 4 audits closes, {need} clients takes <b>{need * 4} held audits</b>.</>}</p>
      </div>
    </section>
    <section className="mo-card">
      <div className="mo-ch"><b>Coming in</b><span>deals most likely to pay</span><Link href="/crm/pipeline">Deals</Link></div>
      {deals === null ? <p className="mo-empty">Loading…</p> : coming.length === 0 ? <p className="mo-empty">No open deals. Booked audits show up here.</p> :
        coming.map(d => <Link key={d.id} href={`/crm/deals/${d.id}`} className="mo-li"><div><b>{d.company || d.title.split(" — ")[0]}</b><span> · {STAGE_LABEL[d.stage]}</span></div>
          <span className={"mo-tag" + (p(d) >= 0.5 ? " hi" : "")}>{Math.round(p(d) * 100)}%</span><em>{usd(d.monthlyFee)}</em></Link>)}
    </section>
  </div>;
}
