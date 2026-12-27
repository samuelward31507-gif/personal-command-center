"use client";

// Money by month: what came in, what was left after costs, and what's due next. All one scale. Blue is cash, slate is what was kept, dashes are what's expected.
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { inRange, ticks, type Point, type Range, type Weighted } from "@/lib/money";
import { cents } from "../automations/kit";

export const usd = (n: number) => { const a = Math.round(Math.abs(n) * 100) / 100; return (n < 0 && a ? "-" : "") + "$" + a.toLocaleString("en-US", { minimumFractionDigits: a % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
const axis = (n: number) => (n < 0 ? "-" : "") + (Math.abs(n) >= 1000 ? `$${+(Math.abs(n) / 1000).toFixed(1)}k` : `$${+Math.abs(n).toFixed(2)}`), name = (m: string, long = false) => new Date(m + "-15T12:00:00Z").toLocaleDateString("en-US", long ? { month: "long", year: "numeric", timeZone: "UTC" } : { month: "short", timeZone: "UTC" });
const RANGES: [Range, string][] = [["6", "6M"], ["12", "12M"], ["ytd", "YTD"]];

export function MoneyChart({ points, pipe, stripe }: { points: Point[]; pipe: Weighted; stripe: boolean }) {
  const box = useRef<HTMLDivElement>(null), [w, setW] = useState(0), [h, setH] = useState(0), [range, setRange] = useState<Range>("6"), [withPipe, setPipe] = useState(false), [at, setAt] = useState<number | null>(null);
  useEffect(() => { const el = box.current; if (!el) return; const o = new ResizeObserver(([e]) => { setW(e.contentRect.width); setH(e.contentRect.height); }); o.observe(el); return () => o.disconnect(); }, []);
  const p = inRange(points, range), now = p.findIndex(x => x.cash !== null && x.due !== null), due = (x: Point) => (x.due === null ? null : x.due + (withPipe ? x.pipeline : 0)), values = p.flatMap(x => [x.cash ?? 0, due(x) ?? 0]), low = Math.min(0, ...p.map(x => x.net ?? 0)), top = Math.max(...values), none = top <= 0;
  // A few cents of cost with nothing in yet isn't worth an axis below zero.
  const T = ticks(top, low < -Math.max(1, top * .02) ? low : 0), lo = T[0], hi = T[T.length - 1], small = w < 520, L = small ? 34 : 40, R = small ? 4 : 6, B = 24, t = 8, X = (i: number) => L + (p.length < 2 ? .5 : i / (p.length - 1)) * (w - L - R), Y = (v: number) => t + (1 - (Math.max(lo, v) - lo) / (hi - lo)) * (h - t - B);
  // When costs are cents the two lines sit on top of each other, so net shows as a faint edge. Once there's a gap you could see, it's a line of its own.
  const apart = p.some(m => m.cost !== null && m.cost / (hi - lo) > .008);
  const line = (f: (x: Point) => number | null) => p.map((x, i) => [i, f(x)] as const).filter((x): x is readonly [number, number] => x[1] !== null).map(([i, v], k) => `${k ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("");
  const near = (e: PointerEvent) => { const r = box.current!.getBoundingClientRect(), i = Math.round((e.clientX - r.left - L) / (w - L - R) * (p.length - 1)); setAt(Math.min(p.length - 1, Math.max(0, i))); }, keys = (e: KeyboardEvent) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); setAt(a => Math.min(p.length - 1, Math.max(0, (a ?? now) + d))); } else if (e.key === "Escape" && at !== null) { e.stopPropagation(); setAt(null); } };
  const i = at !== null && at < p.length ? at : null, x = i === null ? null : p[i], every = small && p.length > 9 ? 3 : small && p.length > 7 ? 2 : 1, D = x ? due(x) : null, pick = (r: Range) => { setRange(r); setAt(null); };
  const parts = x && x.due !== null ? [["Renewals", x.recurring], ["Signed, starting", x.starting], ["Weighted pipeline", withPipe ? x.pipeline : 0]].filter(y => y[1] as number > 0) as [string, number][] : [];
  return <section className="mn-g" aria-label="Money by month">
    <header><h2 className="mn-sr">Monthly P&amp;L</h2><ul className="mn-k" aria-hidden="true"><li className="is-c"><i />Cash collected</li><li className="is-n"><i />Net P&amp;L</li><li className="is-d"><i />Anticipated</li></ul>
      <button type="button" className="mn-p" role="switch" aria-checked={withPipe} title="Open deals, each counted by how likely its stage is to close" onClick={() => setPipe(v => !v)}><i />Pipeline</button>
      <div className="pseg" role="group" aria-label="How far back">{RANGES.map(([k, l]) => <button key={k} type="button" aria-pressed={range === k} onClick={() => pick(k)}>{l}</button>)}</div></header>
    <div className="mn-c" ref={box} tabIndex={0} role="group" aria-label="Chart. Use the left and right arrows to read each month." onPointerMove={near} onPointerDown={near} onPointerLeave={() => setAt(null)} onKeyDown={keys} onBlur={() => setAt(null)}>
      {w > 0 && h > 0 && <svg width={w} height={h} aria-hidden="true">
        {T.filter(v => !none || v === 0).map(v => <g key={v}><line className={"mn-l" + (v === 0 ? " is-0" : "")} x1={L} x2={w - R} y1={Y(v)} y2={Y(v)} /><text x={L - 10} y={Y(v) + 3.5} textAnchor="end">{axis(v)}</text></g>)}
        {p.map((m, k) => (k - now) % every === 0 && <text key={m.month} className={k === now ? "is-now" : k > now ? "is-next" : ""} x={X(k)} y={h - 5} textAnchor={k === 0 ? "start" : k === p.length - 1 ? "end" : "middle"}>{name(m.month)}</text>)}
        {i !== null && <line className="mn-x" x1={X(i)} x2={X(i)} y1={t} y2={h - B} />}
        <defs><linearGradient id="mn-wash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4c8dff" stopOpacity=".17" /><stop offset="1" stopColor="#4c8dff" stopOpacity="0" /></linearGradient></defs>{!none && <path className="mn-w" d={`${line(m => m.cash)}L${X(now).toFixed(1)},${Y(0).toFixed(1)}L${X(0).toFixed(1)},${Y(0).toFixed(1)}Z`} />}
        <path className={"mn-net" + (apart ? " is-apart" : "")} d={line(m => m.net)} /><path className="mn-cash" d={line(m => m.cash)} /><path className="mn-due" d={line(due)} />
        {i === null ? <circle className="mn-o is-c" cx={X(now)} cy={Y(p[now].cash!)} r="4" /> : <>{D !== null && <circle className="mn-o is-d" cx={X(i)} cy={Y(D)} r="4" />}{x!.cash !== null && <circle className="mn-o is-c" cx={X(i)} cy={Y(x!.cash)} r="4" />}</>}
      </svg>}
      {none && w > 0 && <p className="mn-e">No payments yet{pipe.worth > 0 ? `. ${usd(pipe.worth)} in open deals` : ""}</p>}
      {x && i !== null && <dl className="mn-t" role="status" style={X(i) > w / 2 ? { right: w - X(i) + 14 } : { left: X(i) + 14 }}><div className="is-m">{name(x.month, true)}{i === now ? " so far" : ""}</div>
        <div className="is-c"><dt><i />Cash collected</dt><dd>{x.cash === null ? "–" : usd(x.cash)}</dd></div><div><dt><i />Costs</dt><dd>{x.cost === null ? "–" : cents(x.cost)}</dd></div><div className="is-n"><dt><i />Net P&amp;L</dt><dd>{x.net === null ? "–" : usd(x.net)}</dd></div><div className="is-d"><dt><i />Anticipated</dt><dd>{D === null ? "–" : usd(D)}</dd></div>
        {parts.map(([k, v]) => <div key={k} className="is-s"><dt>{k}</dt><dd>{usd(v)}</dd></div>)}</dl>}
    </div>
    {(!stripe || withPipe) && <footer>{!stripe && <span>Stripe isn&apos;t connected yet, so card payments won&apos;t show here.</span>}{withPipe && <span>Weighted by stage: said yes 75%, mockup sent 25%, in design 15%, wants a mockup 10%.{pipe.unpriced > 0 && ` ${pipe.unpriced} ${pipe.unpriced === 1 ? "deal has" : "deals have"} no price.`}</span>}</footer>}
    <div className="mn-sr"><table><caption>Money by month</caption><thead><tr>{["Month", "Cash collected", "Costs", "Net P&L", "Anticipated"].map(c => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{p.map(m => { const v = due(m); return <tr key={m.month}><th scope="row">{name(m.month, true)}</th><td>{m.cash === null ? "" : usd(m.cash)}</td><td>{m.cost === null ? "" : cents(m.cost)}</td><td>{m.net === null ? "" : usd(m.net)}</td><td>{v === null ? "" : usd(v)}</td></tr>; })}</tbody></table></div>
  </section>;
}
