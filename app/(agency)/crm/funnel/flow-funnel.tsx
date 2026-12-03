"use client";
/** The Attio-style funnel: each step a flat block that flows into the next with a curve, height by count (eased so small steps stay visible). */
export default function FlowFunnel({ steps, color = "#266df0", height = 300 }: { steps: { label: string; n: number }[]; color?: string; height?: number }) {
  const W = 1000, top = 74, bot = height - 46, H = bot - top, mid = (top + bot) / 2, n = steps.length, cw = W / n;
  const mx = Math.max(1, steps[0]?.n ?? 1), h = (v: number) => Math.max(3, Math.pow(v / mx, 0.3) * H);
  const rates = steps.map((s, i) => (i && steps[i - 1].n ? s.n / steps[i - 1].n : null));
  let worst = -1; rates.forEach((r, i) => { if (r != null && i > 1 && (worst < 0 || r < (rates[worst] ?? 1))) worst = i; });
  return <svg className="ff" viewBox={`0 0 ${W} ${height}`} role="img" aria-label={steps.map(s => `${s.label} ${s.n}`).join(", ")}>
    {steps.map((s, i) => {
      const x0 = i * cw, x1 = x0 + cw, a = h(s.n), b = i < n - 1 ? h(steps[i + 1].n) : a;
      const d = i === n - 1 ? `M${x0} ${mid - a / 2}H${x1}V${mid + a / 2}H${x0}Z`
        : `M${x0} ${mid - a / 2}H${x0 + cw * .42}C${x0 + cw * .78} ${mid - a / 2} ${x1 - cw * .12} ${mid - b / 2} ${x1} ${mid - b / 2}V${mid + b / 2}C${x1 - cw * .12} ${mid + b / 2} ${x0 + cw * .78} ${mid + a / 2} ${x0 + cw * .42} ${mid + a / 2}H${x0}Z`;
      const r = rates[i];
      return <g key={s.label}>
        <path d={d} fill={color} opacity={1 - i * 0.08} />
        {i > 0 && <line x1={x0} x2={x0} y1={top - 6} y2={bot + 6} stroke="#fff" strokeWidth="2" />}
        <text x={x0 + 10} y={18} className="ff-l">{s.label}</text>
        <text x={x0 + 10} y={top - 18} className="ff-n">{s.n.toLocaleString("en-US")}</text>
        {r != null && <g><rect x={x0 + 10} y={bot + 14} width="56" height="22" rx="11" fill={i === worst ? "#fdecec" : "#f1f1f4"} />
          <text x={x0 + 38} y={bot + 29} textAnchor="middle" className={"ff-r" + (i === worst ? " bad" : "")}>{Math.round(r * 1000) / 10}%</text></g>}
      </g>;
    })}
  </svg>;
}
