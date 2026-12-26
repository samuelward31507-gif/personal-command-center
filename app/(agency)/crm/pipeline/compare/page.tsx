"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { summarize, websiteRows, contractorRows, WEBSITE_SPEC, CONTRACTOR_SPEC, type TrackSummary, type LeadLike, type DealLike } from "@/lib/track-compare";
import "../board.css";
import "./compare.css";

const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n || 0);
const pct = (n: number | null) => (n === null ? "—" : Math.round(n * 100) + "%");
type Col = { key: "website" | "contractor"; name: string; tone: string; href: string; noun: string; t: TrackSummary; wonLabel: string; valueLabel: string; ready: boolean };

function Column({ c }: { c: Col }) {
  const { t } = c;
  const max = Math.max(1, ...t.stages.map(s => s.count));
  return <section className="tc-col" aria-labelledby={"tc-" + c.key} style={{ ["--tc" as string]: c.tone }}>
    <header className="tc-col-h">
      <h2 id={"tc-" + c.key}><i aria-hidden="true" />{c.name}</h2>
      <Link className="u-btn u-btn-light" href={c.href}>Open board</Link>
    </header>
    {!c.ready ? <p className="u-note">Couldn&rsquo;t load this side. Open the board to check it.</p> : <>
    <div className="tc-figs">
      <div><span>Open</span><b className="u-num">{t.open}</b><small>{t.newThisMonth} added this month</small></div>
      <div><span>Need a nudge</span><b className={"u-num" + (t.stale ? " pb-warn" : "")}>{t.stale}</b><small>no move in 5+ days</small></div>
      <div><span>Win rate</span><b className="u-num">{pct(t.winRate)}</b><small>{t.won} {c.wonLabel.toLowerCase()}, {t.lost} lost</small></div>
      {c.key === "contractor"
        ? <div><span>Live monthly</span><b className="u-num">{money(t.liveMonthly)}</b><small>{t.live} active client{t.live === 1 ? "" : "s"}</small></div>
        : <div><span>Live sites</span><b className="u-num">{t.live}</b><small>{t.won - t.live} paid, not live yet</small></div>}
    </div>

    <h3 className="tc-sub">Where open {c.noun} sit</h3>
    {t.open === 0 ? <p className="u-note">No open {c.noun}.</p> :
      <ol className="tc-bars">{t.stages.map(s => <li key={s.id}>
        <span className="tc-bar-k">{s.label}</span>
        <span className="tc-bar"><i style={{ width: (s.count / max) * 100 + "%", opacity: s.count ? 1 : 0 }} /></span>
        <span className="tc-bar-v u-num">{s.count}</span>
      </li>)}</ol>}
    {t.parked > 0 && <p className="u-note tc-nurture">{t.parked} more in nurture.</p>}

    <h3 className="tc-sub">Money</h3>
    <dl className="tc-dl">
      <div><dt>Open, if it all closes</dt><dd className="u-num">{money(t.openValue)}</dd></div>
      <div><dt>{c.valueLabel}</dt><dd className="u-num">{money(t.wonValue)}</dd></div>
      <div><dt>Average per win</dt><dd className="u-num">{t.avgWon === null ? "—" : money(t.avgWon)}</dd></div>
      <div><dt>Median days to {c.key === "website" ? "paid" : "signed"}</dt><dd className="u-num">{t.medianDaysToClose === null ? "—" : t.medianDaysToClose + (t.medianDaysToClose === 1 ? " day" : " days")}</dd></div>
    </dl>

    <h3 className="tc-sub">Why they said no</h3>
    {t.lostReasons.length === 0 ? <p className="u-note">No lost reasons yet.</p> :
      <ul className="tc-reasons">{t.lostReasons.map(r => <li key={r.reason}><span>{r.reason}</span><b className="u-num">{r.count}</b></li>)}</ul>}
    </>}
  </section>;
}

export default function CompareTracksPage() {
  const [leads, setLeads] = useState<LeadLike[] | null>(null), [deals, setDeals] = useState<DealLike[] | null>(null), [loading, setLoading] = useState(true);
  useEffect(() => {
    let on = true;
    const get = (u: string, k: string) => fetch(u, { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(d => (d && Array.isArray(d[k]) ? d[k] : null)).catch(() => null);
    Promise.all([get("/api/mockups", "leads"), get("/api/deals", "deals")]).then(([l, d]) => { if (on) { setLeads(l); setDeals(d); } }).finally(() => { if (on) setLoading(false); });
    return () => { on = false; };
  }, []);
  const cols = useMemo<Col[]>(() => [
    { key: "website", name: "Websites", tone: "#266df0", href: "/crm/referrals/mockups", noun: "website leads", t: summarize(websiteRows(leads ?? []), WEBSITE_SPEC), wonLabel: "Paid", valueLabel: "Received, all time", ready: leads !== null },
    { key: "contractor", name: "Contractors", tone: "#f2752b", href: "/crm/pipeline", noun: "contractor deals", t: summarize(contractorRows(deals ?? []), CONTRACTOR_SPEC), wonLabel: "Won", valueLabel: "Setup agreed on wins", ready: deals !== null },
  ], [leads, deals]);
  const [w, c] = cols;

  return <div className="u-page pb-page tc-page" role="region" aria-label="Both tracks">
    <div className="u-head">
      <h1 className="u-title">Both tracks<span className="u-dim"> websites and contractors side by side</span></h1>
      <div className="u-head-actions"><Link className="u-btn u-btn-light" href="/crm/pipeline">Deals</Link><Link className="u-btn u-btn-light" href="/crm/referrals/mockups">Mockups</Link></div>
    </div>
    {loading ? <p className="u-note" role="status">Loading…</p> : <>
      <div className="u-figs">
        <div className="u-fig"><span className="u-fig-k">Open across both</span><div className="u-fig-v">{w.t.open + c.t.open}</div><div className="u-fig-sub">{w.t.open} website leads, {c.t.open} contractor deals</div></div>
        <div className="u-fig"><span className="u-fig-k">Website money received</span><div className="u-fig-v">{money(w.t.wonValue)}</div><div className="u-fig-sub">from {w.t.won} paid site{w.t.won === 1 ? "" : "s"}</div></div>
        <div className="u-fig"><span className="u-fig-k">Contractor monthly, live</span><div className="u-fig-v">{money(c.t.liveMonthly)}<small>/mo</small></div><div className="u-fig-sub">{c.t.live} active agreement{c.t.live === 1 ? "" : "s"}</div></div>
      </div>
      <div className="tc-grid">{cols.map(col => <Column key={col.key} c={col} />)}</div>
      <p className="u-note tc-foot">Websites come from the mockup pipeline; contractors from Deals. Website money is what was received. Contractor setup is what was agreed on won deals, not money received. Win rate counts only closed leads and deals.</p>
    </>}
  </div>;
}
