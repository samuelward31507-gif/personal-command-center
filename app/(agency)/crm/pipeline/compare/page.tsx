"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { compareTracks, type CompareDeal, type TrackSummary } from "@/lib/track-compare";
import { TRACK_LABELS } from "@/lib/offers";
import "../board.css";
import "./compare.css";

const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n || 0);
const pct = (n: number | null) => (n === null ? "—" : Math.round(n * 100) + "%");
const TONE: Record<string, string> = { website: "#266df0", contractor: "#f2752b" };

function Column({ t }: { t: TrackSummary }) {
  const max = Math.max(1, ...t.stages.map(s => s.count));
  const name = TRACK_LABELS[t.track];
  return <section className="tc-col" aria-labelledby={"tc-" + t.track} style={{ ["--tc" as string]: TONE[t.track] }}>
    <header className="tc-col-h">
      <h2 id={"tc-" + t.track}><i aria-hidden="true" />{name}</h2>
      <Link className="u-btn u-btn-light" href={"/crm/pipeline?track=" + t.track}>Open board</Link>
    </header>

    <div className="tc-figs">
      <div><span>Open</span><b className="u-num">{t.open}</b><small>{t.newThisMonth} added this month</small></div>
      <div><span>Need a nudge</span><b className={"u-num" + (t.stale ? " pb-warn" : "")}>{t.stale}</b><small>quiet 5+ days</small></div>
      <div><span>Win rate</span><b className="u-num">{pct(t.winRate)}</b><small>{t.won} won, {t.lost} lost</small></div>
      <div><span>Live monthly</span><b className="u-num">{money(t.liveMrr)}</b><small>{t.live} active client{t.live === 1 ? "" : "s"}</small></div>
    </div>

    <h3 className="tc-sub">Where open deals sit</h3>
    {t.open === 0 ? <p className="u-note">No open {t.track === "website" ? "website leads" : "contractor deals"}.</p> :
      <ol className="tc-bars">{t.stages.map(s => <li key={s.stage}>
        <span className="tc-bar-k">{s.label}</span>
        <span className="tc-bar"><i style={{ width: (s.count / max) * 100 + "%", opacity: s.count ? 1 : 0 }} /></span>
        <span className="tc-bar-v u-num">{s.count}</span>
      </li>)}</ol>}
    {t.nurture > 0 && <p className="u-note tc-nurture">{t.nurture} more in nurture.</p>}

    <h3 className="tc-sub">Money</h3>
    <dl className="tc-dl">
      <div><dt>Open, if it all closes</dt><dd className="u-num">{money(t.openSetup)} setup · {money(t.openMonthly)}/mo</dd></div>
      <div><dt>Setup won, all time</dt><dd className="u-num">{money(t.setupWon)}</dd></div>
      <div><dt>Average setup per win</dt><dd className="u-num">{t.avgSetup === null ? "—" : money(t.avgSetup)}</dd></div>
      <div><dt>Median days to signed</dt><dd className="u-num">{t.medianDaysToSign === null ? "—" : t.medianDaysToSign + (t.medianDaysToSign === 1 ? " day" : " days")}</dd></div>
    </dl>

    <h3 className="tc-sub">Why they said no</h3>
    {t.lostReasons.length === 0 ? <p className="u-note">No lost reasons yet.</p> :
      <ul className="tc-reasons">{t.lostReasons.map(r => <li key={r.reason}><span>{r.reason}</span><b className="u-num">{r.count}</b></li>)}</ul>}
  </section>;
}

export default function CompareTracksPage() {
  const [deals, setDeals] = useState<CompareDeal[]>([]), [loading, setLoading] = useState(true), [error, setError] = useState("");
  useEffect(() => {
    let on = true;
    fetch("/api/deals", { cache: "no-store" }).then(async r => { if (!r.ok) throw new Error("Could not load deals. Make sure you're signed in."); return r.json(); })
      .then(d => { if (on) setDeals(Array.isArray(d.deals) ? d.deals : []); })
      .catch(e => { if (on) setError(e instanceof Error ? e.message : "Could not load deals."); })
      .finally(() => { if (on) setLoading(false); });
    return () => { on = false; };
  }, []);
  const data = useMemo(() => compareTracks(deals), [deals]);

  return <div className="u-page pb-page tc-page" role="region" aria-label="Both tracks">
    <div className="u-head">
      <h1 className="u-title">Both tracks<span className="u-dim"> websites and contractors side by side</span></h1>
      <div className="u-head-actions"><Link className="u-btn u-btn-light" href="/crm/pipeline">Back to deals</Link></div>
    </div>
    {error && <p className="u-flash is-bad" role="alert" style={{ marginBottom: 16 }}>{error}</p>}
    {loading ? <p className="u-note" role="status">Loading your deals…</p> : <>
      <div className="u-figs">
        <div className="u-fig"><span className="u-fig-k">Open across both</span><div className="u-fig-v">{data.total.open}</div><div className="u-fig-sub">{data.tracks.map(t => `${t.open} ${TRACK_LABELS[t.track].toLowerCase()}`).join(", ")}</div></div>
        <div className="u-fig"><span className="u-fig-k">Live monthly</span><div className="u-fig-v">{money(data.total.liveMrr)}<small>/mo</small></div><div className="u-fig-sub">from active clients on both tracks</div></div>
        <div className="u-fig"><span className="u-fig-k">Setup won</span><div className="u-fig-v">{money(data.total.setupWon)}</div><div className="u-fig-sub">{data.total.won} deal{data.total.won === 1 ? "" : "s"} won, all time</div></div>
      </div>
      <div className="tc-grid">{data.tracks.map(t => <Column key={t.track} t={t} />)}</div>
      <p className="u-note tc-foot">Counts come from the deals in your CRM. Setup won is what was agreed on won deals, not money received. Win rate counts won and lost deals only.</p>
    </>}
  </div>;
}
