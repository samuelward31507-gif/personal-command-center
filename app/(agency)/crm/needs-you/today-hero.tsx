"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import "./today-hero.css";

type Day = { date: string; calls: number; connects: number; meetings: number };
type Rates = { connectRate: number | null; meetingRate: number | null; showRate: number | null; closeRate: number | null };
type Month = { calls: number; connects: number; meetingsBooked: number; meetingsHeld: number; proposalsSent: number; won: number; lost: number };
type Goal = { goal: number; by?: string; collected: number; expected: number; gapAfterExpected: number; daysLeft: number; perDeal: { label: string; valueByGoal: number; dealsNeeded: number | null }[] };

const usd = (n: number) => "$" + Math.round(n || 0).toLocaleString("en-US");
const pct = (n: number | null | undefined) => (n == null ? "–" : `${Math.round(n * 10) / 10}%`); // scoreboard rates are already percents

/** Smooth path through points (Catmull-Rom to Bézier). */
function smooth(p: [number, number][]) {
  return p.map((q, i) => {
    if (!i) return `M${q[0]} ${q[1]}`;
    const a = p[i - 2] ?? p[i - 1], b = p[i - 1], d = p[i + 1] ?? q, t = 0.2;
    return `C${b[0] + (q[0] - a[0]) * t} ${b[1] + (q[1] - a[1]) * t} ${q[0] - (d[0] - b[0]) * t} ${q[1] - (d[1] - b[1]) * t} ${q[0]} ${q[1]}`;
  }).join("");
}

function Spark({ values, id }: { values: number[]; id: string }) {
  if (values.length < 2) return <svg className="th-spark" viewBox="0 0 260 54" aria-hidden="true" />;
  const w = 260, h = 54, mx = Math.max(...values), mn = Math.min(...values);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - 4 - ((v - mn) / (mx - mn || 1)) * (h - 12)] as [number, number]);
  const d = smooth(pts);
  return <svg className="th-spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16171b" stopOpacity=".1" /><stop offset="1" stopColor="#16171b" stopOpacity="0" /></linearGradient></defs>
    <path d={`${d}L${w} ${h}L0 ${h}Z`} fill={`url(#${id})`} />
    <path d={d} fill="none" stroke="#16171b" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
  </svg>;
}

/** The big chart: meetings booked this month, running total, against the monthly goal. Drag or hover to read a day. */
function HeroChart({ days, goal }: { days: Day[]; goal: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const W = 800, H = 360, T = 24, B = 322;
  const cum = useMemo(() => { let c = 0; return days.map(d => (c += d.meetings)); }, [days]);
  const top = Math.max(goal, ...cum, 4);
  const X = (i: number) => (days.length < 2 ? 0 : (i / (days.length - 1)) * W), Y = (v: number) => B - (v / top) * (B - T);
  const [at, setAt] = useState<number | null>(null);
  if (days.length < 2) return <div className="th-empty">Your first booked audit starts this chart.</div>;
  const pts = cum.map((v, i) => [X(i), Y(v)] as [number, number]), d = smooth(pts);
  const k = at ?? days.length - 1, x = X(k), y = Y(cum[k]);
  const move = (cx: number) => {
    const s = ref.current; if (!s) return;
    const r = s.getBoundingClientRect(), f = (cx - r.left) / r.width;
    setAt(Math.max(0, Math.min(days.length - 1, Math.round(f * (days.length - 1)))));
  };
  const label = new Date(days[k].date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const tx = Math.min(W - 168, Math.max(0, x - 84)), ty = Math.max(0, y - 70);
  const ticks = [0, Math.round(top / 2), top];
  return <svg ref={ref} className="th-hero-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${cum[cum.length - 1]} meetings booked, goal ${goal}`}
    onMouseMove={e => move(e.clientX)} onMouseLeave={() => setAt(null)} onTouchMove={e => move(e.touches[0].clientX)}>
    <defs><linearGradient id="thg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16171b" stopOpacity=".09" /><stop offset="1" stopColor="#16171b" stopOpacity="0" /></linearGradient></defs>
    {ticks.map(v => <g key={v}><line x1="0" x2={W} y1={Y(v)} y2={Y(v)} stroke="#f0f0f2" />{v > 0 && <text x={W} y={Y(v) - 6} textAnchor="end">{v}</text>}</g>)}
    <line x1="0" x2={W} y1={Y(goal)} y2={Y(goal)} stroke="#9a9ea6" strokeDasharray="3 5" />
    <text x="2" y={Y(goal) - 7} className="th-goal">Goal {goal}</text>
    <path d={`${d}L${W} ${B}L0 ${B}Z`} fill="url(#thg)" />
    <path className="th-line" d={d} fill="none" stroke="#16171b" strokeWidth="2.4" strokeLinecap="round" />
    <line x1={x} x2={x} y1={T} y2={B} stroke="#16171b" opacity=".12" />
    <circle cx={x} cy={y} r="6" fill="#fff" stroke="#16171b" strokeWidth="2.4" />
    <g transform={`translate(${tx},${ty})`}><rect width="168" height="52" rx="12" fill="#16171b" />
      <text x="14" y="21" className="th-tip-a">{label}</text>
      <text x="14" y="40" className="th-tip-b">{cum[k]} audit{cum[k] === 1 ? "" : "s"} booked</text></g>
    {[0, Math.floor((days.length - 1) / 2), days.length - 1].map((i, n) => <text key={i} x={X(i)} y={H - 8} textAnchor={n === 0 ? "start" : n === 2 ? "end" : "middle"}>
      {new Date(days[i].date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}</text>)}
  </svg>;
}

export function TodayHero(props: {
  days: Day[]; month: Month; rates: Rates; today: { calls: number; connects: number; meetings: number }; target: number; streak: number;
  monthGoal: number; weekGoal: number; week: { calls: number; connects: number; meetings: number; meetingsHeld: number }; lastMonthBooked?: number | null; goal: Goal | null; pipeTotal: number; openDeals: number; side: React.ReactNode;
}) {
  const { days, month, rates, today, target, streak, weekGoal, week, goal, pipeTotal, openDeals, side } = props;
  // Dec 3: the hero is the week (Mon–Sun), not the month.
  const mon = new Date(); mon.setHours(12, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
  const monKey = mon.toLocaleDateString("en-CA");
  const weekDays = days.filter(d => d.date >= monKey);
  const last14 = days.slice(-14);
  const need = goal?.perDeal?.find(p => p.dealsNeeded != null);
  return <>
    <div className="th-grid">
      <section className="th-card th-hero">
        <div className="th-hl"><div>
          <h2 className="th-lab">Meetings booked this week</h2>
          <div className="th-big">{week.meetings}<small> / {weekGoal}</small></div>
          <div className="th-sub"><span>from {week.calls.toLocaleString("en-US")} calls</span>{week.meetingsHeld > 0 && <span>{week.meetingsHeld} held</span>}<span>{month.meetingsBooked} this month</span></div>
        </div></div>
        <HeroChart days={weekDays.length >= 2 ? weekDays : days.slice(-7)} goal={weekGoal} />
      </section>
      <div className="th-side">
        {goal && <Link href="/crm/finance" className="th-card th-goal-card">
          <div className="th-lb"><span>Revenue goal</span><span>{goal.daysLeft} days left</span></div>
          <div className="th-gv">{usd(goal.collected)}<small> / {usd(goal.goal)}{goal.by ? ` by ${goal.by}` : ""}</small></div>
          <div className="th-gb" role="img" aria-label={`${usd(goal.collected)} of ${usd(goal.goal)}`}>
            <i className="x" style={{ width: Math.min(100, ((goal.collected + goal.expected) / Math.max(1, goal.goal)) * 100) + "%" }} />
            <i className="a" style={{ width: Math.min(100, (goal.collected / Math.max(1, goal.goal)) * 100) + "%" }} />
          </div>
          <div className="th-gl"><span>{usd(goal.expected)} likely from open deals</span>{goal.by && <span>by {goal.by}</span>}</div>
          <div className="th-ls">
            {need && <div><span>Clients still needed</span><b>{need.dealsNeeded}</b></div>}
            <div><span>Still to find after open deals</span><b className={goal.gapAfterExpected > 0 ? "dn" : ""}>{usd(goal.gapAfterExpected)}</b></div>
          </div>
        </Link>}
        {side}
      </div>
    </div>
    <div className="th-row">
      <Link href="/crm/call" className="th-card th-m"><div className="th-lb"><span>Calls today</span><span>of {target}</span></div>
        <div className="th-mv">{today.calls}</div><Spark id="sp1" values={last14.map(d => d.calls)} /><p>{streak > 0 ? `${streak}-day streak at ${target}` : `${Math.max(0, target - today.calls)} to go`}</p></Link>
      <Link href="/crm/calendar" className="th-card th-m"><div className="th-lb"><span>Audits this week</span><span>of {weekGoal}</span></div>
        <div className="th-mv">{week.meetings}</div><Spark id="sp2" values={last14.map(d => d.meetings)} /><p>{week.meetingsHeld} held so far</p></Link>
      <Link href="/crm/funnel" className="th-card th-m"><div className="th-lb"><span>Show rate</span><span>30 days</span></div>
        <div className={"th-mv" + (rates.showRate != null && rates.showRate < 70 ? " dn" : "")}>{month.meetingsHeld <= month.meetingsBooked && month.meetingsBooked > 0 ? pct(rates.showRate) : "—"}</div><Spark id="sp3" values={last14.map(d => d.meetings)} /><p>{month.meetingsBooked > 0 && month.meetingsHeld <= month.meetingsBooked ? `${month.meetingsHeld} of ${month.meetingsBooked} showed` : `${month.meetingsHeld} held · ${month.meetingsBooked} booked this period`}</p></Link>
      <Link href="/crm/pipeline" className="th-card th-m"><div className="th-lb"><span>Open pipeline</span><span>{openDeals} deal{openDeals === 1 ? "" : "s"}</span></div>
        <div className="th-mv">{usd(pipeTotal)}</div><div className="th-spark th-spark-empty" /><p>Monthly, if every deal closes</p></Link>
    </div>
  </>;
}

/** Where deals drop off this month: one bar per step, the share that made it from the step before. Drawn as one SVG so nothing reflows. */
export function DropOff({ month }: { month: Month }) {
  const st: [string, number][] = [["Calls", month.calls], ["Owner reached", month.connects], ["Meetings booked", month.meetingsBooked], ["Showed up", month.meetingsHeld], ["Proposal sent", month.proposalsSent], ["Won", month.won]];
  const COL = ["#266df0", "#8e4ec6", "#f5a524", "#e5484d", "#e4a1a3", "#30a46c"];
  const W = 760, BW = 560, h = 34, g = 12, mx = Math.max(1, st[0][1]);
  const rates = st.map(([, v], i) => (i && st[i - 1][1] ? v / st[i - 1][1] : null));
  let worst = -1; rates.forEach((r, i) => { if (r != null && i > 1 && (worst < 0 || r < (rates[worst] ?? 1))) worst = i; });
  return <svg className="th-drop-svg" viewBox={`0 0 ${W} ${st.length * (h + g)}`} role="img" aria-label={st.map(([n, v]) => `${n} ${v}`).join(", ")}>
    {st.map(([n, v], i) => {
      const y = i * (h + g), w = Math.max(6, Math.pow(v / mx, 0.3) * BW), inside = w > 170;
      return <g key={n}>
        <rect x="0" y={y} width={BW} height={h} rx="10" fill="#f6f6f8" />
        <rect x="0" y={y} width={w} height={h} rx="10" fill={COL[i]} />
        <text x={inside ? 14 : w + 12} y={y + 22} className={"th-dl" + (inside ? " in" : "")}>{n}</text>
        <text x={BW + 110} y={y + 22} textAnchor="end" className="th-dv">{v.toLocaleString("en-US")}</text>
        {rates[i] != null && <text x={W} y={y + 22} textAnchor="end" className={"th-dr8" + (i === worst ? " bad" : "")}>{Math.round((rates[i] as number) * 1000) / 10}%</text>}
      </g>;
    })}
  </svg>;
}
