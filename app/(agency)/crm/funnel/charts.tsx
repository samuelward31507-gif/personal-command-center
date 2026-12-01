"use client";

// Attio-style report tiles for Numbers: a big single number, stacked bars, bars with a goal line, a line, a pie and
// a funnel. Plain SVG (no chart library), colors from the --k-series-* tokens in cinder.css, sizes from the viewBox.
import React, { useEffect, useRef, useState } from "react";
import { niceAxis } from "@/lib/numbers-dashboard";

export const SERIES = Array.from({ length: 10 }, (_, i) => `var(--k-series-${i + 1})`);
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const short = (n: number, money: boolean) => (money ? (n >= 1000 ? "$" + (n / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 }) + "k" : "$" + n) : String(n));

export function Tile({ title, source, span, children }: { title: string; source?: string; span?: 2 | 3; children: React.ReactNode }) {
  return <section className={"nd-tile" + (span ? " nd-span" + span : "")}>
    <div className="nd-th"><h2>{title}</h2>{source && <span className="lg-pill" data-tone="grey">{source}</span>}</div>
    {children}
  </section>;
}

export function Big({ value, label }: { value: string; label: string }) {
  return <div className="nd-big"><b className="u-num">{value}</b><span>{label}</span></div>;
}

export function Legend({ items }: { items: { name: string; color: string }[] }) {
  return <ul className="nd-legend">{items.map(i => <li key={i.name}><i style={{ background: i.color }} />{i.name}</li>)}</ul>;
}

export function Empty({ children }: { children: React.ReactNode }) { return <p className="nd-empty">{children}</p>; }

// Charts draw at their measured width so 1 unit = 1px and the 11px axis text stays 11px in any tile.
const H = 220, R = 8, T = 12, B = 28;
function useWidth(fallback = 520) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const set = () => setW(Math.max(240, Math.round(el.getBoundingClientRect().width)));
    set();
    const ro = new ResizeObserver(set); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}
function Grid({ W, L, max, step, money, ph = H - T - B }: { W: number; L: number; max: number; step: number; money: boolean; ph?: number }) {
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, k) => k * step);
  return <>{ticks.map(v => { const y = T + ph * (1 - v / max); return <g key={v}>
    <line x1={L} x2={W - R} y1={y} y2={y} className="nd-gl" /><text x={L - 8} y={y + 4} textAnchor="end" className="nd-ax">{short(v, money)}</text></g>; })}</>;
}
const leftFor = (max: number, money: boolean) => 14 + short(max, money).length * 6.5;
/** Category labels: straight when they fit their slot, tilted 35° (like Attio's month axes) when they don't. */
function CatLabel({ x, y, text, tilt }: { x: number; y: number; text: string; tilt: boolean }) {
  return tilt ? <text x={x + 4} y={y + 12} textAnchor="end" transform={`rotate(-35 ${x + 4} ${y + 12})`} className="nd-ax">{text}</text>
    : <text x={x} y={y + 17} textAnchor="middle" className="nd-ax">{text}</text>;
}
const tilts = (labels: string[], slot: number) => labels.some(l => l.length * 6.2 > slot - 6);
/** Extra room under the axis for tilted labels: the longest label's drop at 35°. */
const tiltRoom = (labels: string[]) => Math.ceil(Math.max(0, ...labels.map(l => l.length)) * 6.2 * 0.574) + 4 - (B - 14);

/** Stacked bars: one bar per category, one segment per series. */
export function StackedBars({ cats, series, money = true }: { cats: string[]; series: { name: string; color: string; values: number[] }[]; money?: boolean }) {
  const [ref, W] = useWidth();
  const totals = cats.map((_, i) => series.reduce((a, s) => a + (s.values[i] || 0), 0));
  const { max, step } = niceAxis(Math.max(...totals, 0)), L = leftFor(max, money);
  const slot = (W - L - R) / Math.max(1, cats.length), bw = Math.min(48, slot * 0.62), tilt = tilts(cats, slot), ph = H - T - B - (tilt ? Math.max(0, tiltRoom(cats)) : 0);
  return <div ref={ref}><svg className="nd-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={cats.map((c, i) => `${c} ${money ? usd(totals[i]) : totals[i]}`).join(", ")}>
    <Grid W={W} L={L} max={max} step={step} money={money} ph={ph} />
    {cats.map((c, i) => { let y = T + ph; const x = L + slot * i + (slot - bw) / 2; return <g key={c}>
      {series.map(s => { const h = ((s.values[i] || 0) / max) * ph; y -= h; return h > 0 ? <rect key={s.name} x={x} y={y} width={bw} height={h} fill={s.color}><title>{`${s.name}: ${money ? usd(s.values[i]) : s.values[i]}`}</title></rect> : null; })}
      <CatLabel x={x + bw / 2} y={T + ph} text={c} tilt={tilt} /></g>; })}
  </svg></div>;
}

/** Bars with an optional dashed goal line (Attio's "Total paid invoices" tile). */
export function Bars({ cats, values, color = SERIES[0], goal, faint }: { cats: string[]; values: number[]; color?: string; goal?: number | null; faint?: number }) {
  const [ref, W] = useWidth();
  const { max, step } = niceAxis(Math.max(...values, goal || 0, 0)), ph = H - T - B, L = leftFor(max, true);
  const slot = (W - L - R) / Math.max(1, cats.length), bw = Math.min(64, slot * 0.66);
  const gy = goal ? T + ph * (1 - goal / max) : 0;
  return <div ref={ref}><svg className="nd-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={cats.map((c, i) => `${c} ${usd(values[i])}`).join(", ")}>
    <Grid W={W} L={L} max={max} step={step} money />
    {cats.map((c, i) => { const h = (values[i] / max) * ph, x = L + slot * i + (slot - bw) / 2; return <g key={c}>
      {h > 0 && <rect x={x} y={T + ph - h} width={bw} height={h} rx={3} fill={color} opacity={faint === i ? 0.35 : 1}><title>{`${c}: ${usd(values[i])}`}</title></rect>}
      <text x={x + bw / 2} y={H - 9} textAnchor="middle" className="nd-ax">{c}</text></g>; })}
    {goal ? <g><line x1={L} x2={W - R} y1={gy} y2={gy} className="nd-goal" /><text x={L + 6} y={gy - 6} textAnchor="start" className="nd-goal-t">{`Goal pace ${usd(goal)}/mo`}</text></g> : null}
  </svg></div>;
}

/** Horizontal bars for counts with the full label on the left (Attio's "cancellation reason" tile, turned sideways so reasons read). */
export function CountBars({ items }: { items: { name: string; value: number }[] }) {
  const max = Math.max(1, ...items.map(i => i.value));
  return <ul className="nd-hbars" aria-label={items.map(i => `${i.name} ${i.value}`).join(", ")}>
    {items.map((it, i) => <li key={it.name}><span className="nd-hb-k" title={it.name}>{it.name}</span>
      <span className="nd-hb-bar"><i style={{ width: `${(it.value / max) * 100}%`, background: SERIES[(i + 3) % SERIES.length] }} /></span><b className="u-num">{it.value}</b></li>)}
  </ul>;
}

/** A single line with points (Attio's "workspaces created" tile). */
export function Line({ cats, values }: { cats: string[]; values: number[] }) {
  const [ref, W] = useWidth();
  const { max, step } = niceAxis(Math.max(...values, 0)), ph = H - T - B, L = leftFor(max, false), dx = (W - L - R - 24) / Math.max(1, cats.length - 1);
  const pts = values.map((v, i) => [L + 12 + dx * i, T + ph * (1 - v / max)] as const);
  return <div ref={ref}><svg className="nd-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={cats.map((c, i) => `${c} ${values[i]}`).join(", ")}>
    <Grid W={W} L={L} max={max} step={step} money={false} />
    <polyline points={pts.map(p => p.join(",")).join(" ")} fill="none" stroke={SERIES[0]} strokeWidth={2} strokeLinejoin="round" />
    {pts.map((p, i) => <circle key={cats[i]} cx={p[0]} cy={p[1]} r={3} fill="var(--k-card)" stroke={SERIES[0]} strokeWidth={2}><title>{`${cats[i]}: ${values[i]}`}</title></circle>)}
    {cats.map((c, i) => <text key={c} x={pts[i][0]} y={H - 9} textAnchor="middle" className="nd-ax">{c}</text>)}
  </svg></div>;
}

/** A pie with white seams, series colors in order. */
export function Pie({ items }: { items: { name: string; value: number }[] }) {
  const total = items.reduce((a, i) => a + i.value, 0) || 1; let a0 = -Math.PI / 2;
  const cx = 110, cy = 105, r = 92;
  return <svg className="nd-svg nd-pie" viewBox="0 0 220 210" role="img" aria-label={items.map(i => `${i.name} ${i.value}`).join(", ")}>
    {items.length === 1 ? <circle cx={cx} cy={cy} r={r} fill={SERIES[0]} /> : items.map((it, i) => {
      const a1 = a0 + (it.value / total) * Math.PI * 2;
      const d = `M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z`;
      a0 = a1; return <path key={it.name} d={d} fill={SERIES[i % SERIES.length]} stroke="var(--k-card)" strokeWidth={2}><title>{`${it.name}: ${it.value}`}</title></path>;
    })}
  </svg>;
}

/** Attio's funnel: % kept from the step before in a pill above each step, one solid blue band that narrows. */
export function Funnel({ steps }: { steps: { label: string; n: number }[] }) {
  const FW = 1200, FH = 250, top = 70, maxH = 170, minH = 22, w = FW / Math.max(1, steps.length);
  const first = Math.max(1, steps[0]?.n ?? 1);
  // Log scale: a cold-call funnel drops 100x from dials to clients, so every later step would flatten into a line on a linear one.
  const hOf = (n: number) => Math.max(minH, (Math.log10(Math.max(0, n) + 1) / Math.log10(first + 1)) * maxH);
  const mid = top + maxH / 2;
  return <div className="nd-scroll"><svg className="nd-svg nd-funnel" viewBox={`0 0 ${FW} ${FH}`} role="img" aria-label={steps.map(s => `${s.label} ${s.n}`).join(", ")}>
    {steps.map((s, i) => {
      const h0 = hOf(s.n), h1 = i < steps.length - 1 ? hOf(steps[i + 1].n) : h0 * 0.85, x0 = w * i + 2, x1 = w * (i + 1) - 2;
      const kept = i === 0 ? 100 : steps[i - 1].n ? Math.round((s.n / steps[i - 1].n) * 100) : 0;
      return <g key={s.label}>
        <path d={`M${x0},${mid - h0 / 2} C${x0 + w * 0.5},${mid - h0 / 2} ${x1 - w * 0.5},${mid - h1 / 2} ${x1},${mid - h1 / 2} L${x1},${mid + h1 / 2} C${x1 - w * 0.5},${mid + h1 / 2} ${x0 + w * 0.5},${mid + h0 / 2} ${x0},${mid + h0 / 2} Z`} fill={SERIES[0]}><title>{`${s.label}: ${s.n.toLocaleString("en-US")}`}</title></path>
        <g transform={`translate(${w * i + w / 2},0)`}>
          <rect x={-70} y={2} width={140} height={48} rx={8} className="nd-pill" />
          <text y={21} textAnchor="middle" className="nd-pill-k">{`${kept}%`}</text>
          <text y={40} textAnchor="middle" className="nd-pill-v">{`${s.label} · ${s.n.toLocaleString("en-US")}`}</text>
        </g>
      </g>;
    })}
  </svg></div>;
}
