"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { STAGE_PROBABILITY } from "@/lib/offers";
import { nameTint, paint } from "../motion";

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
  const rate = held && held.held >= 4 ? held.won / held.held : null;
  const need = Math.ceil(Math.max(0, goal - mrr) / Math.max(1, typical));
  const full = Math.max(goal, mrr, 1), slots = Math.max(1, Math.min(12, need));
  return <section className="pg-sec mo2" aria-label="Move-out goal">
    <h2 className="dx">{mrr >= goal ? "You can move out" : `${need} more ${need === 1 ? "client" : "clients"} and you can move out`}</h2>
    <p className="pg-say">{usd(goal)} a month is the number. You have {usd(mrr)}{open.length ? `, and your ${open.length} open ${open.length === 1 ? "deal is" : "deals are"} worth ${usd(max)} more` : ""}. {rate != null ? `You close ${Math.round(rate * 100)}% of held meetings, so plan on ${Math.ceil(need / Math.max(rate, 0.01))} more.` : need > 0 ? `If 1 in 4 meetings closes, that's ${need * 4} meetings.` : ""}</p>
    <div className="mo2-strip" role="img" aria-label={`${usd(mrr)} of ${usd(goal)} a month`}>
      {mrr > 0 && <div className="is-in" style={{ flexGrow: mrr / full }}><b className="dx">{usd(mrr)}</b></div>}
      {Array.from({ length: mrr >= goal ? 0 : slots }, (_, i) => { const d = coming[i]; return d ? <Link key={d.id} href={`/crm/deals/${d.id}`} style={{ flexGrow: (goal - mrr) / full / slots, ...paint(nameTint(d.company || d.title)) }}><b className="dx">{d.company || d.title.split(" — ")[0]}</b><span>{STAGE_LABEL[d.stage]}, {Math.round(p(d) * 100)}% likely</span></Link>
        : <div key={i} style={{ flexGrow: (goal - mrr) / full / slots }}><b className="dx">{usd(typical)}</b><span>Client {i + 1}</span></div>; })}
    </div>
    {likely > 0 && <p className="pg-note">Weighing each deal by its odds, {usd(likely)} a month is likely.</p>}
  </section>;
}
