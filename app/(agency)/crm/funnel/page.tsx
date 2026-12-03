"use client";

// Funnel: dials to clients, with the rate between each step and the one step to fix next.
import { useEffect, useMemo, useState } from "react";
import "./funnel.css";
import WebsitePanel from "./website-panel";
import AttioAnalytics from "./attio-analytics";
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
  // Dec 3: Attio-style Analytics (attio-analytics.tsx). The older view below stays in the file, unrendered, until this one has settled.
  if (typeof window !== "undefined" || true) return <AttioAnalytics days={days} onDays={setDays} />;
  return <div className="u-page fn-page" role="region" aria-label="Funnel">
    <div className="u-head">
      <h1 className="u-title">Numbers<span className="u-dim">Meetings and closes by channel. Close rate = won ÷ proposals sent. Meeting to won = won ÷ meetings held.</span></h1>
      <div className="u-head-actions"><div className="u-seg" role="group" aria-label="Range">{[7, 30, 90].map(n => <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)}>{n} days</button>)}</div></div>
    </div>
    {err && <p className="u-flash is-bad" role="alert">{err}</p>}
    {b && <div className="u-figs">
      <div className="u-fig"><span className="u-fig-k">Meetings booked</span><div className="u-fig-v">{b.month.meetingsBooked}</div><div className="u-fig-sub">this month</div></div>
      <div className="u-fig"><span className="u-fig-k">Show rate</span><div className="u-fig-v">{b.rates.showRate == null ? "–" : `${b.rates.showRate}%`}</div><div className="u-fig-sub">{b.month.meetingsHeld} held</div></div>
      <div className="u-fig"><span className="u-fig-k">Close rate</span><div className="u-fig-v">{pc(b.month.won, b.month.proposalsSent) == null ? "–" : `${pc(b.month.won, b.month.proposalsSent)}%`}</div><div className="u-fig-sub">won ÷ proposals sent, {b.month.won} of {b.month.proposalsSent}</div></div>
      <div className="u-fig"><span className="u-fig-k">Meeting to won</span><div className="u-fig-v">{pc(b.month.won, b.month.meetingsHeld) == null ? "–" : `${pc(b.month.won, b.month.meetingsHeld)}%`}</div><div className="u-fig-sub">won ÷ meetings held, {b.month.won} of {b.month.meetingsHeld}</div></div>
    </div>}
    <div className="nd-grid">
      <Tile title="Monthly revenue" source="Clients">{fin ? <Big value={usd(fin.summary.contractedMrr)} label="signed and live, a month" /> : <Empty>Loading…</Empty>}</Tile>
      <Tile title="Open pipeline" source="Deals">{fin ? <Big value={usd(fin.summary.openPipelineMrr) + "/mo"} label={`${fin.summary.openDeals} open deals · ${usd(fin.summary.weightedMrr)}/mo weighted by stage`} /> : <Empty>Loading…</Empty>}</Tile>
      <Tile title="Collected this month" source="Money">{fin ? <Big value={usd(fin.summary.paidRevenue)} label={fin.summary.expected ? `${usd(fin.summary.expected)} still to collect${fin.summary.overdue ? `, ${usd(fin.summary.overdue)} overdue` : ""}` : "nothing waiting to be paid"} /> : <Empty>Loading…</Empty>}</Tile>
      {d && <Tile title={`Cold call funnel, last ${days} days`} source="Calls" span={3}>
        <p className="fn-leak">{d.leak}</p>
        {d.steps[0]?.n ? <Funnel steps={d.steps.map(s => ({ label: s.label, n: s.n }))} /> : <Empty>No calls logged in this range yet.</Empty>}
      </Tile>}
      {(() => { const p = deals ? pipelineByStage(deals, offers.tier1.serviceType, offers.tier2.serviceType) : null; const other = p?.other.some(v => v > 0);
        return <Tile title="Open pipeline by stage" source="Deals">{!p ? <Empty>Loading…</Empty> : !p.stages.length ? <Empty>No open deals.</Empty> : <>
          <Legend items={[{ name: offers.tier1.label, color: SERIES[0] }, { name: offers.tier2.label, color: SERIES[3] }, ...(other ? [{ name: "Other", color: SERIES[9] }] : [])]} />
          <StackedBars cats={p.labels} series={[{ name: offers.tier1.label, color: SERIES[0], values: p.tier1 }, { name: offers.tier2.label, color: SERIES[3], values: p.tier2 }, ...(other ? [{ name: "Other", color: SERIES[9], values: p.other }] : [])]} /></>}</Tile>; })()}
      <Tile title="Collected per month" source="Money">{!fin ? <Empty>Loading…</Empty> : <>
        <Legend items={[{ name: "Paid", color: SERIES[0] }, ...(goal ? [{ name: "Monthly pace for your goal", color: "var(--k-green)" }] : [])]} />
        <Bars cats={mLabels} values={collectedByMonth(fin.revenue, months)} goal={goal} /></>}</Tile>
      {(() => { const mix = deals ? sourceMix(deals) : null;
        return <Tile title="Where deals came from" source="Deals">{!mix ? <Empty>Loading…</Empty> : !mix.length ? <Empty>No deals yet.</Empty> : <div className="nd-pie-row">
          <Pie items={mix} /><Legend items={mix.map((m, i) => ({ name: `${m.name} · ${m.value}`, color: SERIES[i % SERIES.length] }))} /></div>}</Tile>; })()}
      <Tile title="New deals per month" source="Deals" span={2}>{!deals ? <Empty>Loading…</Empty> : <Line cats={mLabels} values={newDealsByMonth(deals, months)} />}</Tile>
      {(() => { const why = deals ? lostReasons(deals) : null;
        return <Tile title="Why deals were lost" source="Deals">{!why ? <Empty>Loading…</Empty> : !why.length ? <Empty>No lost deals with a reason yet.</Empty> : <CountBars items={why} />}</Tile>; })()}
    </div>
    {b?.sources && b.sources.rows.length > 0 && <section className="u-block">
      <div className="u-h2-row"><h2 className="u-h2">By channel</h2><span className="u-note">Meetings per deal started is the number to compare</span></div>
      <div className="u-tablewrap"><table className="u-table"><thead><tr><th>Channel</th><th className="is-num">Deals</th><th className="is-num">Meetings</th><th className="is-num">Meeting rate</th><th className="is-num">Won</th><th className="is-num">Close rate</th><th className="is-num">Won /mo</th></tr></thead>
        <tbody>{b.sources.rows.map(r => <tr key={r.channel}><td className="is-strong">{r.label}</td><td className="is-num">{r.deals}</td><td className="is-num">{r.meetings}</td><td className="is-num">{r.meetingRate == null ? "–" : `${r.meetingRate}%`}</td><td className="is-num">{r.won}</td><td className="is-num">{r.closeRate == null ? "–" : `${r.closeRate}%`}</td><td className="is-num">{r.wonMonthly ? "$" + Math.round(r.wonMonthly).toLocaleString("en-US") : "–"}</td></tr>)}</tbody>
        <tfoot><tr><td className="is-strong">All</td><td className="is-num">{b.sources.rows.reduce((a, r) => a + r.deals, 0)}</td><td className="is-num">{b.sources.rows.reduce((a, r) => a + r.meetings, 0)}</td><td /><td className="is-num">{b.sources.rows.reduce((a, r) => a + r.won, 0)}</td><td /><td className="is-num">${Math.round(b.sources.rows.reduce((a, r) => a + r.wonMonthly, 0)).toLocaleString("en-US")}</td></tr></tfoot></table></div>
    </section>}
    {b?.working && b.working.trades.length > 0 && <section className="u-block">
      <div className="u-h2-row"><h2 className="u-h2">What&apos;s working on calls</h2><span className="u-note">Last 30 days. Meetings per 100 dials is the number to compare; it needs 20+ dials to mean anything.</span></div>
      <div className="u-split u-split-even">{(["trades", "cities"] as const).map(k => { const rows = b.working![k]; const top = Math.max(1, ...rows.map(r => r.dials >= 20 ? r.meetings / r.dials * 100 : 0));
        return <div key={k} className="u-tablewrap"><table className="u-table nd-work">
          <thead><tr><th>{k === "trades" ? "Trade" : "City"}</th><th className="is-num">Dials</th><th className="is-num">Meetings</th><th className="is-num" title="Meetings per 100 dials">Per 100 dials</th></tr></thead>
          <tbody>{rows.map(r => { const per = r.dials >= 20 ? r.meetings / r.dials * 100 : null;
            return <tr key={r.label}><td className="is-strong">{r.label}</td><td className="is-num">{r.dials}</td><td className="is-num">{r.meetings}</td>
              <td className="is-num">{per == null ? <span className="u-quiet">—</span> : <span className="nd-per"><b>{per.toFixed(1)}</b><span className="nd-per-t"><i style={{ width: `${(per / top) * 100}%` }} /></span></span>}</td></tr>; })}</tbody>
        </table></div>; })}</div>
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
