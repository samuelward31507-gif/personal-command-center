"use client";

// The canvas: every step as a card, every path as a straight line. Drag the background to move around.
import { useEffect, useMemo, useRef, useState } from "react";
import { FAMILY_NAME, familyOf } from "@/lib/flow-compile";
import { layout, TOP, CARD } from "@/lib/flow-layout";
import type { Definition, Trigger } from "@/lib/flows";
import { I } from "../pro";
import { chipOf, detailOf, ICON, TRIGGER_ICON } from "./kit";

export type Ran = { ids: string[]; at: string | null };
/** A path of straight runs with a small turn at each corner. */
const line = (p: [number, number][]) => { const r = 6; let d = `M${p[0][0]} ${p[0][1]}`; for (let i = 1; i < p.length - 1; i++) { const [ax, ay] = p[i - 1], [x, y] = p[i], [bx, by] = p[i + 1], a = Math.min(r, Math.hypot(x - ax, y - ay) / 2), b = Math.min(r, Math.hypot(bx - x, by - y) / 2), u = (q: number) => Math.sign(q); d += `L${x - u(x - ax) * a} ${y - u(y - ay) * a}Q${x} ${y} ${x + u(bx - x) * b} ${y + u(by - y) * b}`; } const [x, y] = p[p.length - 1]; return d + `L${x} ${y - 5}`; };

export function Canvas({ trigger, def, pick, onPick, onAdd, ran }: { trigger: Trigger; def: Definition; pick: string | null; onPick: (id: string) => void; onAdd?: (from: string, port: string) => void; ran?: Ran | null }) {
  const plan = useMemo(() => layout(def), [def]), box = useRef<HTMLDivElement>(null), [zoom, setZoom] = useState<number | null>(null), [fit, setFit] = useState(1), z = zoom ?? fit;
  // It opens with the whole workflow in view. Once he zooms himself, it stays where he put it.
  useEffect(() => { const el = box.current; if (!el) return; const f = () => setFit(Math.max(.84, Math.min(1, (el.clientWidth - 40) / plan.w, (el.clientHeight - 24) / plan.h))); f(); const o = new ResizeObserver(f); o.observe(el); return () => o.disconnect(); }, [plan]);
  // Too wide to fit, it opens on what matters: the card that's picked, or the top.
  const eye = ran?.at ?? pick ?? TOP; useEffect(() => { const el = box.current, p = plan.spots.find(s => s.id === eye); if (!el || !p) return; const x = (p.x + CARD.w / 2) * z, y = (p.y + CARD.h / 2) * z, l = el.scrollLeft, t = el.scrollTop, off = x - l < CARD.w / 2 + 16 || x - l > el.clientWidth - CARD.w / 2 - 16 || y - t < CARD.h || y - t > el.clientHeight - CARD.h; if (off) el.scrollTo({ left: x - el.clientWidth / 2, top: y - el.clientHeight / 2, behavior: "smooth" }); }, [eye, z, plan]);
  const drag = (e: React.PointerEvent) => { const el = box.current; if (!el || e.button || e.pointerType === "touch" || (e.target as Element).closest("button")) return; const x = e.clientX + el.scrollLeft, y = e.clientY + el.scrollTop, go = (m: PointerEvent) => { el.scrollLeft = x - m.clientX; el.scrollTop = y - m.clientY; }, end = () => { window.removeEventListener("pointermove", go); window.removeEventListener("pointerup", end); el.classList.remove("is-drag"); }; el.classList.add("is-drag"); window.addEventListener("pointermove", go); window.addEventListener("pointerup", end); };
  const took = new Set(ran ? [TOP, ...ran.ids] : []), hops = new Set(ran ? [TOP, ...ran.ids].slice(0, -1).map((a, i) => `${a}>${[TOP, ...ran.ids][i + 1]}`) : []), zoomTo = (v: number) => setZoom(Math.max(.4, Math.min(1.4, Math.round(v * 10) / 10)));
  return <div className="stu-c"><div className="stu-v" ref={box} onPointerDown={drag}><div className="stu-w" style={{ width: plan.w * z, height: plan.h * z }}><div className={"stu-g" + (ran ? " is-ran" : "")} style={{ width: plan.w, height: plan.h, transform: `scale(${z})` }}>
    <svg width={plan.w} height={plan.h} aria-hidden="true">{plan.wires.map((w, i) => { const on = hops.has(`${w.from}>${w.to}`), [x, y] = w.points[w.points.length - 1]; return <g key={i} className={on ? "is-on" : ""}><path d={line(w.points)} /><path className="stu-h" d={`M${x - 3.5} ${y - 6}L${x} ${y - 1}L${x + 3.5} ${y - 6}`} /></g>; })}</svg>
    {plan.wires.map((w, i) => w.label && <em key={i} className={"stu-l" + (hops.has(`${w.from}>${w.to}`) ? " is-on" : "")} style={{ left: w.tag[0], top: w.tag[1] }}>{w.label}</em>)}
    {plan.spots.map(p => { const s = def.steps[p.id], top = p.id === TOP, fam = top ? "trigger" : s ? familyOf(s) : "flow", name = top ? chipOf(trigger) : s?.label ?? p.id, sub = top ? "" : s ? detailOf(s) : "", n = ran ? ran.ids.indexOf(p.id) : -1;
      return <button key={p.id} type="button" className={`stu-n is-${s?.kind === "stop" ? "stop" : fam}${took.has(p.id) ? " is-on" : ""}${ran?.at === p.id ? " is-at" : ""}`} aria-pressed={pick === p.id} style={{ left: p.x, top: p.y, width: CARD.w, height: CARD.h }} onClick={() => onPick(p.id)}>
        <i><I n={top ? TRIGGER_ICON[trigger] : ICON[s?.kind ?? ""] ?? "ok"} on={top} /></i><span><b>{name}</b><small>{s?.kind === "stop" ? "Ends here" : <>{FAMILY_NAME[fam]}{sub && <u>{sub}</u>}</>}</small></span>{n >= 0 && <s>{n + 1}</s>}</button>; })}
    {onAdd && plan.wires.map((w, i) => <button key={"+" + i} type="button" className="stu-p" aria-label={`Add a step before ${def.steps[w.to]?.label ?? "the end"}`} style={{ left: w.plus[0], top: w.plus[1] }} onClick={() => onAdd(w.from === TOP ? "" : w.from, w.port)}><I n="plus" /></button>)}
  </div></div></div>
    <div className="stu-z" role="group" aria-label="Zoom"><button type="button" aria-label="Zoom out" onClick={() => zoomTo(z - .1)}><I n="minus" /></button><button type="button" onClick={() => setZoom(null)} title="Fit it all in">{Math.round(z * 100)}%</button><button type="button" aria-label="Zoom in" onClick={() => zoomTo(z + .1)}><I n="plus" /></button></div></div>;
}
