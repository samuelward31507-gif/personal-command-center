"use client";
/* Analytics, Dec 3: Attio's look (white, hairline borders, small sharp type, tag tints)
   with dense, labelled charts: number tiles, a bar-and-line combo, rings with legends, horizontal bars. */
import Link from "next/link";
import { useEffect, useState } from "react";
import "./attio-analytics.css";
import "../flow/flow.css";

type Step = { key: string; label: string; n: number; rate: number | null; rateLabel: string };
type Funnel = { counts: { dials: number; conversations: number; booked: number; showed: number; won: number; cash: number }; steps: Step[]; leak: string | null };
type Day = { date: string; calls: number; connects: number; meetings: number };
type Board = { days: Day[]; sources?: { rows: { label: string; deals: number; meetings: number; meetingRate: number | null; won: number }[] } };
type Web = { stats: { visitors: number; sessions: number; sources: { source: string; sessions: number }[] }; watched: { company: string; name: string; at: string; plays: number; seconds: number | null }[] };

/* Dec 3: calmer palette. Volume in light grey, what matters (owners reached) in ink, one blue for audits. */
const DIM = "#d9dadf", INK = "#1c1d1f";
const C = { ink: "light-dark(#1c1d1f, #f1f1f3)", g6: "light-dark(#5c5e63, #a6a6ae)", g5: "light-dark(#75777c, #94949d)", g4: "light-dark(#a0a2a7, #8f8f98)", g2: "light-dark(#e6e7ea, #33333a)", g1: "light-dark(#f4f4f5, #1f1f22)", bl: "light-dark(#2563eb, #4d8dff)", gr: "#22a06b", or: "#f08a3c", pu: "#8b5cf6", rd: "#e5484d", te: "#14b8c4" };
const TINTS: [string, string][] = [["blue"], ["purple"], ["green"], ["orange"], ["red"]].map(([c]) => [`var(--k-tag-${c}-bg)`, `var(--k-tag-${c}-fg)`]);
const hash = (t: string) => [...t].reduce((a, c) => a + c.charCodeAt(0), 0);
const initials = (t: string) => t.split(/\s+/).slice(0, 2).map(w => w[0] ?? "").join("").toUpperCase();
const dur = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`);

function Combo({ days }: { days: Day[] }) {
  const W = 1180, H = 250, L = 40, R = W - 10, T = 20, B = H - 30;
  const topV = Math.max(10, Math.ceil(Math.max(0, ...days.map(d => d.calls)) / 10) * 10);
  const X = (i: number) => L + ((i + 0.5) * (R - L)) / days.length, Y = (v: number) => B - (v / topV) * (B - T), bw = ((R - L) / days.length) * 0.5;
  let c = 0; const cum = days.map(d => (c += d.meetings)); const cm = Math.max(4, ...cum); const Y2 = (v: number) => B - (v / cm) * (B - T) * 0.85;
  return <svg className="aa-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Dials, owners reached and audits booked per day">
    {[0, 1, 2, 3, 4].map(t => { const v = (topV * t) / 4; return <g key={t}><line x1={L} x2={R} y1={Y(v)} y2={Y(v)} stroke={C.g1} /><text x={L - 8} y={Y(v) + 3} textAnchor="end" className="aa-ax">{v}</text></g>; })}
    <text transform={`translate(10 ${(T + B) / 2}) rotate(-90)`} textAnchor="middle" className="aa-ax aa-cap">Dials</text>
    {days.map((d, i) => d.calls > 0 && <g key={d.date}>
      <rect x={X(i) - bw / 2} y={Y(d.calls)} width={bw} height={B - Y(d.calls)} rx="2" fill={DIM} />
      {d.connects > 0 && <rect x={X(i) - bw / 2} y={Y(d.connects)} width={bw} height={B - Y(d.connects)} fill={INK} />}
      <text x={X(i)} y={Y(d.calls) - 6} textAnchor="middle" className="aa-val">{d.calls}</text>
      {d.calls - d.connects > 4 && <text x={X(i)} y={(Y(d.calls) + Y(d.connects)) / 2 + 4} textAnchor="middle" className="aa-in">{d.calls - d.connects}</text>}
    </g>)}
    <path d={cum.map((v, i) => `${i ? "L" : "M"}${X(i)} ${Y2(v)}`).join("")} fill="none" stroke={C.bl} strokeWidth="2" />
    {cum.map((v, i) => { const step = i === 0 || v !== cum[i - 1]; return <g key={i}>
      <circle cx={X(i)} cy={Y2(v)} r={step ? 4.5 : 2.5} fill="light-dark(#fff, #131314)" stroke={C.bl} strokeWidth="2" />
      {i > 0 && v !== cum[i - 1] && <text x={X(i) - 12} y={Y2(v) - 9} className="aa-val aa-blue">{v}</text>}</g>; })}
    {days.map((d, i) => <text key={d.date} x={X(i)} y={H - 10} textAnchor="middle" className="aa-ax">{new Date(d.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", day: "numeric" })}</text>)}
  </svg>;
}

function Ring({ parts, center, label }: { parts: [string, number, string][]; center: number; label: string }) {
  const live = parts.filter(p => p[1] > 0), tot = live.reduce((a, p) => a + p[1], 0) || 1, gap = live.length > 1 ? 0.06 : 0;
  let a0 = -Math.PI / 2; const r = 60;
  return <svg className="aa-ring" viewBox="0 0 150 150" role="img" aria-label={`${label} ${center}`}>
    {tot === 1 && !live.length && <circle cx="75" cy="75" r={r} fill="none" stroke={C.g1} strokeWidth="9" />}
    {live.map(([n, v, col]) => { const sw = (v / tot) * Math.PI * 2, a1 = a0 + sw - gap, lg = a1 - a0 > Math.PI ? 1 : 0;
      const d = `M${75 + r * Math.cos(a0)} ${75 + r * Math.sin(a0)}A${r} ${r} 0 ${lg} 1 ${75 + r * Math.cos(a1)} ${75 + r * Math.sin(a1)}`; a0 += sw;
      return <path key={n} d={d} fill="none" stroke={col} strokeWidth="9" strokeLinecap="round" />; })}
    <text x="75" y="69" textAnchor="middle" className="aa-ax">{label}</text>
    <text x="75" y="92" textAnchor="middle" className="aa-big">{center.toLocaleString("en-US")}</text>
  </svg>;
}

const Legend = ({ parts }: { parts: [string, number, string][] }) => <div className="aa-lg">{parts.map(([n, v, col]) =>
  <div key={n}><i style={{ background: col }} /><b>{v.toLocaleString("en-US")}</b><span>{n}</span></div>)}</div>;

const Bars = ({ rows }: { rows: { label: React.ReactNode; value: string; pct: number; color: string }[] }) => <div className="aa-hb">{rows.map((r, i) =>
  <div key={i} className="aa-hr"><div><span>{r.label}</span><b>{r.value}</b></div><div className="aa-tr"><i style={{ width: `${Math.max(1.5, Math.min(100, r.pct))}%`, background: r.color }} /></div></div>)}</div>;

export default function AttioAnalytics({ days, onDays }: { days: number; onDays: (n: number) => void }) {
  const [f, setF] = useState<Funnel | null>(null);
  const [b, setB] = useState<Board | null>(null);
  const [w, setW] = useState<Web | null>(null);
  useEffect(() => {
    const n = new Date();
    fetch(`/api/funnel?days=${days}`, { cache: "no-store" }).then(r => (r.ok ? r.json() : null)).then(setF).catch(() => setF(null));
    fetch(`/api/scoreboard?today=${n.toLocaleDateString("en-CA")}&tz=${n.getTimezoneOffset()}`, { cache: "no-store" }).then(r => (r.ok ? r.json() : null)).then(setB).catch(() => setB(null));
    fetch(`/api/website?days=${days}`, { cache: "no-store" }).then(r => (r.ok ? r.json() : null)).then(setW).catch(() => setW(null));
  }, [days]);

  const k = f?.counts, reach = k && k.dials ? Math.round((k.conversations / k.dials) * 100) : null;
  const dayRows = (b?.days ?? []).slice(-Math.min(days, 14));
  const srcCols = [INK, C.bl, "#75777c", "#a0a2a7", DIM];
  const web = (w?.stats.sources ?? []).slice(0, 5).map((s, i) => [/vercel\.app$/.test(s.source) && s.source.includes("cinder") ? "Preview links" : s.source, s.sessions, srcCols[i]] as [string, number, string]);
  const hot = (x: Web["watched"][number]) => x.plays > 1 || (x.seconds ?? 0) >= 60;
  const opened = [...(w?.watched ?? [])].sort((a, z) => Number(hot(z)) - Number(hot(a))).slice(0, 6);
  const src = (b?.sources?.rows ?? []).filter(r => r.deals > 0).sort((a, z) => z.deals - a.deals);

  return <div className="aa" role="region" aria-label="Analytics">
    <header className="co-hd">
      <div className="co-t"><span className="co-obj" style={{ background: "light-dark(#232529, #f1f1f3)" }} aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 19V11M12 19V5M19 19v-6" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" /></svg></span>Reports</div>
      <span className="co-sep" />
      {[7, 30, 90].map(n => <button key={n} type="button" className={"co-vw" + (days === n ? "" : " is-quiet")} onClick={() => onDays(n)}>Last {n} days</button>)}
    </header>
    <div className="aa-wrap">
      <div className="aa-tiles">
        {([["Dials", k?.dials], ["Owners reached", k?.conversations], ["Audits booked", k?.booked], ["Showed up", k?.showed], ["Clients won", k?.won], ["Site visitors", w?.stats.visitors]] as [string, number | undefined][]).map(([l, v]) =>
          <div key={l} className="aa-tile"><div className="aa-l">{l}</div><div className="aa-v">{v == null ? "–" : v.toLocaleString("en-US")}
            {l === "Owners reached" && reach != null && <span className={"aa-tag " + (reach < 20 ? "bad" : "ok")}>{reach}%</span>}</div></div>)}
      </div>

      <section className="aa-card">
        <div className="aa-ch"><b>Calls per day</b>{f?.leak && <span className="aa-sub">· {f.leak.split(":")[0].toLowerCase()}</span>}<span className="aa-r">Last {dayRows.length} days</span></div>
        {k && <div className="aa-pills">
          <div className="aa-pill g"><b>{k.dials}</b><span>Dials</span></div>
          <div className="aa-pill o"><b>{k.conversations}</b><span>Owners reached</span></div>
          <div className="aa-pill b"><b>{k.booked}</b><span>Audits booked</span></div>
          <div className="aa-pill n"><b>{k.dials ? ((k.booked / k.dials) * 100).toFixed(1) : "–"}</b><span>Audits per 100 dials</span></div>
        </div>}
        {f?.leak && <p className="aa-leak">{f.leak}</p>}
        <div className="aa-pad">{dayRows.length > 1 ? <Combo days={dayRows} /> : <p className="aa-empty">Log some calls and this fills in.</p>}</div>
      </section>

      <div className="aa-g3">
        <section className="aa-card"><div className="aa-ch"><b>Call outcomes</b></div>
          {k ? <div className="aa-donut"><Ring center={k.dials} label="Dials" parts={[["Owner reached", k.conversations, INK], ["No owner", k.dials - k.conversations, DIM]]} />
            <Legend parts={[["Owner reached", k.conversations, INK], ["No owner", k.dials - k.conversations, DIM]]} /></div> : <p className="aa-empty">Loading…</p>}</section>
        <section className="aa-card"><div className="aa-ch"><b>Step to step</b><span className="aa-sub">· how many kept going</span></div>
          {f ? <Bars rows={f.steps.slice(1).map(s => ({ label: s.label, value: `${s.rate ?? 0}%`, pct: s.rate ?? 0, color: (s.rate ?? 0) < 20 ? C.rd : C.bl }))} /> : <p className="aa-empty">Loading…</p>}</section>
        <section className="aa-card"><div className="aa-ch"><b>Website traffic</b>{w && <span className="aa-sub">· {w.stats.visitors} visitors</span>}</div>
          {w ? <div className="aa-donut"><Ring center={w.stats.sessions} label="Sessions" parts={web} /><Legend parts={web} /></div> : <p className="aa-empty">Loading…</p>}</section>
      </div>

      <div className="aa-g3 aa-g21">
        <section className="aa-card"><div className="aa-ch"><b>Opened their demo link</b><span className="aa-sub">· call these first</span></div>
          {opened.length === 0 ? <p className="aa-empty">No one has opened a demo link in this range.</p> : opened.map(x => { const t = TINTS[hash(x.company) % TINTS.length], d = new Date(x.at);
            return <div key={x.company + x.at} className="aa-li">
              <span className="aa-av" style={{ background: t[0], color: t[1] }}>{initials(x.company)}</span>
              <div className="aa-who"><b>{x.company}</b>{x.name ? <span className="aa-name"> · {x.name}</span> : null}
                <span className="aa-meta"> · {x.plays ? `watched the film${x.plays > 1 ? ` ${x.plays}×` : ""}` : "opened the page"}{x.seconds ? `, ${dur(x.seconds)}` : ""} · {d.toLocaleDateString("en-US", { weekday: "short" })} {d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span></div>
              {hot(x) ? <span className="aa-tag bad">Hot</span> : <span />}
              <Link className="aa-btn" href={`/crm?q=${encodeURIComponent(x.company)}`}>Call</Link>
            </div>; })}
        </section>
        <section className="aa-card"><div className="aa-ch"><b>Where deals come from</b><span className="aa-sub">· meeting rate</span></div>
          {src.length ? <Bars rows={src.map(r => ({ label: <>{r.label} <span className="aa-faint">{r.meetings} of {r.deals}</span></>, value: r.meetingRate == null ? "–" : `${r.meetingRate}%`, pct: r.meetingRate ?? 0, color: (r.meetingRate ?? 0) >= 50 ? C.gr : (r.meetingRate ?? 0) >= 15 ? C.bl : C.rd }))} /> : <p className="aa-empty">No deals yet.</p>}
        </section>
      </div>

      <MoreNumbers days={days} />
    </div>
  </div>;
}

type Extra = { hours: { h: number; dials: number; reached: number }[]; weekdays: { d: number; dials: number; reached: number }[]; tries: { reached: number; avg_tries: number };
  email: { intros: number; followups: number; replies: number; bounces: number; positive: number }; outcomes: { outcome: string; n: number }[]; perDial: number; wonMrr: number; dials: number };
const OUT_LABEL: Record<string, string> = { no_answer: "No answer", voicemail: "Voicemail", gatekeeper: "Gatekeeper", wrong_number: "Wrong number", connected: "Talked", callback_requested: "Call back", interested: "Interested", meeting_booked: "Audit booked", send_info: "Send info", not_interested: "Not interested", not_a_fit: "Not a fit", do_not_contact: "Do not contact" };
const hr = (h: number) => `${((h + 11) % 12) + 1}${h < 12 ? "a" : "p"}`;

/** Everything else worth tracking: when owners pick up, how many tries it takes, the email funnel, money per dial. */
function MoreNumbers({ days }: { days: number }) {
  const [x, setX] = useState<Extra | null>(null);
  useEffect(() => { setX(null); fetch(`/api/numbers?days=${days}`, { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(setX).catch(() => {}); }, [days]);
  if (!x) return <p className="aa-empty">Loading more numbers…</p>;
  const hours = Array.from({ length: 12 }, (_, i) => i + 7).map(h => x.hours.find(r => r.h === h) ?? { h, dials: 0, reached: 0 });
  const maxD = Math.max(1, ...hours.map(h => h.dials));
  const best = [...x.hours].filter(h => h.dials >= 3).sort((a, b) => b.reached / b.dials - a.reached / a.dials)[0];
  const wd = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const e = x.email;
  const rate = (a: number, b: number) => (b ? `${Math.round((a / b) * 1000) / 10}%` : "–");
  const outs = x.outcomes.slice(0, 8), maxO = Math.max(1, ...outs.map(o => o.n));
  return <>
    <div className="aa-g3 aa-g21">
      <section className="aa-card"><div className="aa-ch"><b>When owners pick up</b><span className="aa-sub">· dials and owners reached by hour, your time</span></div>
        <div className="mn-hours">{hours.map(h => <div key={h.h} className="mn-hcol" title={`${h.dials} dials, ${h.reached} reached`}>
          <div className="mn-hbar"><i style={{ height: `${(h.dials / maxD) * 100}%` }} /><b style={{ height: `${(h.reached / maxD) * 100}%` }} /></div><span>{hr(h.h)}</span></div>)}</div>
        <p className="mn-note">{best ? <>Best hour so far: <b>{hr(best.h)}</b>, {Math.round((best.reached / best.dials) * 100)}% of dials reached an owner.</> : "Make a few more dials per hour to see your best time."}</p>
      </section>
      <section className="aa-card"><div className="aa-ch"><b>By day</b><span className="aa-sub">· reach rate</span></div>
        <Bars rows={wd.map((l, i) => { const r = x.weekdays.find(w => w.d === i + 1); const p = r && r.dials ? Math.round((r.reached / r.dials) * 100) : 0;
          return { label: <>{l} <span className="aa-faint">{r?.dials ?? 0} dials</span></>, value: r?.dials ? `${p}%` : "–", pct: p, color: INK }; })} />
      </section>
    </div>
    <div className="aa-g3">
      <section className="aa-card"><div className="aa-ch"><b>Cold email</b><span className="aa-sub">· last {days} days</span></div>
        <div className="mn-stats">
          <div><span>Intros sent</span><b>{e.intros}</b></div><div><span>Follow-ups</span><b>{e.followups}</b></div>
          <div><span>Replies</span><b>{e.replies}</b><small>{rate(e.replies, e.intros)} of intros</small></div>
          <div><span>Positive</span><b>{e.positive}</b></div><div><span>Bounced</span><b className={e.bounces / Math.max(1, e.intros) > 0.03 ? "bad" : ""}>{e.bounces}</b><small>{rate(e.bounces, e.intros)}{e.bounces / Math.max(1, e.intros) > 0.03 ? ", over 3% hurts delivery" : ""}</small></div>
        </div></section>
      <section className="aa-card"><div className="aa-ch"><b>Calling</b></div>
        <div className="mn-stats">
          <div><span>Tries to reach an owner</span><b>{x.tries.reached ? x.tries.avg_tries : "–"}</b><small>{x.tries.reached} owners reached</small></div>
          <div><span>Money per dial</span><b>${x.perDial.toLocaleString("en-US")}</b><small>{x.dials} dials, ${x.wonMrr.toLocaleString("en-US")}/mo won</small></div>
        </div></section>
      <section className="aa-card"><div className="aa-ch"><b>How calls end</b></div>
        <Bars rows={outs.map(o => ({ label: OUT_LABEL[o.outcome] ?? o.outcome, value: String(o.n), pct: (o.n / maxO) * 100, color: ["meeting_booked", "interested", "send_info"].includes(o.outcome) ? C.gr : C.bl }))} />
      </section>
    </div>
  </>;
}
