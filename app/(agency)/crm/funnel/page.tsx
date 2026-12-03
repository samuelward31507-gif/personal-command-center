"use client";

// Funnel: dials to clients, with the rate between each step and the one step to fix next.
import { useEffect, useMemo, useState } from "react";
import "./funnel.css";
import WebsitePanel from "./website-panel";
import FlowFunnel from "./flow-funnel";
import { Big, Bars, CountBars, Empty, Funnel, Legend, Line, Pie, SERIES, StackedBars, Tile } from "./charts";
import { collectedByMonth, lastMonths, lostReasons, monthLabel, newDealsByMonth, pipelineByStage, sourceMix, type DashDeal, type DashRevenue } from "@/lib/numbers-dashboard";
import { offersFrom } from "@/lib/workspace";
import { useWorkspace } from "../../use-workspace";

type Step = { key: string; label: string; n: number; rate: number | null; rateLabel: string };
type Data = { days: number; counts: { noShow: number; cash: number; held: number }; unmarked: number; steps: Step[]; leak: string };

type WorkRow = { label: string; dials: number; convos: number; meetings: number };

export default function FunnelPage() {
  const [days, setDays] = useState(30);
  const [d, setD] = useState<Data | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    setErr("");
    fetch(`/api/funnel?days=${days}`, { cache: "no-store" }).then(r => r.ok ? r.json() : Promise.reject(new Error("Couldn't load the funnel."))).then(setD).catch(e => setErr(e.message));
  }, [days]);
  // The brief's four rates and the channel table, from the same scoreboard Today uses.
  type Board = { month: { meetingsBooked: number; meetingsHeld: number; proposalsSent: number; won: number }; rates: { showRate: number | null };
    sources?: { rows: { channel: string; label: string; deals: number; meetings: number; won: number; wonMonthly: number; meetingRate: number | null; closeRate: number | null }[] };
    working?: { trades: WorkRow[]; cities: WorkRow[] } };
  const [b, setB] = useState<Board | null>(null);
  useEffect(() => { const n = new Date(); fetch(`/api/scoreboard?today=${n.toLocaleDateString("en-CA")}&tz=${n.getTimezoneOffset()}`, { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(setB).catch(() => {}); }, []);
  const pc = (a: number, z: number) => (z ? Math.round((a / z) * 100) : null);
  // Revenue dashboard (Attio reports): deals, money records and the yearly goal, all read-only.
  const wsp = useWorkspace();
  const offers = useMemo(() => offersFrom(wsp), [wsp]);
  type Fin = { revenue: DashRevenue[]; summary: { contractedMrr: number; openPipelineMrr: number; weightedMrr: number; openDeals: number; paidRevenue: number; expected: number; overdue: number } };
  const [deals, setDeals] = useState<DashDeal[] | null>(null);
  const [fin, setFin] = useState<Fin | null>(null);
  const [goal, setGoal] = useState<number | null>(null);
  useEffect(() => {
    fetch("/api/deals", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => setDeals(Array.isArray(j?.deals) ? j.deals : [])).catch(() => setDeals([]));
    fetch("/api/finance", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => j && setFin(j)).catch(() => {});
    fetch("/api/money-plan", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => setGoal(j?.forecast?.perMonthNeeded > 0 ? Number(j.forecast.perMonthNeeded) : null)).catch(() => {});
  }, []);
  const today = new Date().toLocaleDateString("en-CA");
  const months = lastMonths(today, 6), mLabels = months.map(monthLabel);
  const usd = (n: number) => "$" + Math.round(n || 0).toLocaleString("en-US");
  return <div className="u-page fn-page" role="region" aria-label="Funnel">
    <div className="u-head">
      <div><h1 className="u-title">Analytics</h1><p className="pb-subt">Every channel, from first touch to paid</p></div>
      <div className="u-head-actions"><div className="u-seg" role="group" aria-label="Range">{[7, 30, 90].map(n => <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)}>{n} days</button>)}</div></div>
    </div>
    {err && <p className="u-flash is-bad" role="alert">{err}</p>}
    {d && <section className="th-card fn-card"><div className="fn-h"><h2>Calls funnel</h2><span>{d.steps[0]?.n ?? 0} dials, last {days} days</span></div>
      {d.leak && <p className="fn-leak">{d.leak}</p>}
      {d.steps[0]?.n ? <FlowFunnel steps={d.steps.map(s => ({ label: s.label, n: s.n }))} /> : <p className="u-note">No calls logged in this range yet.</p>}
    </section>}
    {b?.sources && b.sources.rows.length > 0 && <section className="u-block">
      <div className="u-h2-row"><h2 className="u-h2">By channel</h2><span className="u-note">Meetings per deal started is the number to compare</span></div>
      <div className="u-tablewrap"><table className="u-table"><thead><tr><th>Channel</th><th className="is-num">Deals</th><th className="is-num">Meetings</th><th className="is-num">Meeting rate</th><th className="is-num">Won</th><th className="is-num">Close rate</th><th className="is-num">Won /mo</th></tr></thead>
        <tbody>{b.sources.rows.map(r => <tr key={r.channel}><td className="is-strong">{r.label}</td><td className="is-num">{r.deals}</td><td className="is-num">{r.meetings}</td><td className="is-num">{r.meetingRate == null ? "–" : `${r.meetingRate}%`}</td><td className="is-num">{r.won}</td><td className="is-num">{r.closeRate == null ? "–" : `${r.closeRate}%`}</td><td className="is-num">{r.wonMonthly ? "$" + Math.round(r.wonMonthly).toLocaleString("en-US") : "–"}</td></tr>)}</tbody>
        <tfoot><tr><td className="is-strong">All</td><td className="is-num">{b.sources.rows.reduce((a, r) => a + r.deals, 0)}</td><td className="is-num">{b.sources.rows.reduce((a, r) => a + r.meetings, 0)}</td><td /><td className="is-num">{b.sources.rows.reduce((a, r) => a + r.won, 0)}</td><td /><td className="is-num">${Math.round(b.sources.rows.reduce((a, r) => a + r.wonMonthly, 0)).toLocaleString("en-US")}</td></tr></tfoot></table></div>
    </section>}
    {d && <>
      <div className="fn-facts">
        <div><span>No-shows</span><b>{d.counts.noShow}</b></div>
        <div><span>Cash collected</span><b>${d.counts.cash.toLocaleString()}</b></div>
        <div><span>Meetings not marked yet</span><b>{d.unmarked}</b></div>
      </div>
      {d.unmarked > 0 && <p className="u-note">Mark each past meeting as Showed or No-show from the card that pops up after it, so the show rate is real.</p>}
    </>}
    <WebsitePanel days={days} />
  </div>;
}
