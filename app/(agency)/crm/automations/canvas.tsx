"use client";

// The canvas. Drag a card to put it where you want it, drag the background to move around, scroll or pinch to zoom. The lines follow while a card moves.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { spotsOf } from "@/lib/core-flows";
import { bounds, curve, fitTo, placesOf, snap, SNAP, zoomAt, type At, type Places, type View } from "@/lib/flow-canvas";
import { CARD, edgesOf, tagWidth, TAG_H, TOP } from "@/lib/flow-layout";
import type { Definition, Trigger } from "@/lib/flows";
import { I } from "../pro";
import { chipOf, detailOf, ICON, sayOf, TRIGGER_ICON, typeOf } from "./kit";

export type Ran = { ids: string[]; at: string | null };
export type Dots = Record<string, "done" | "wait" | "bad">;
/** The port for adding under a card nothing leaves. */
export const BELOW = "below";
const DOT = { done: "Ran last time", wait: "Waiting here now", bad: "Stopped here last time" }, SLIP = 4;

export function Canvas({ id, trigger, def, saved = null, dots = {}, pick, onPick, onAdd, onMove, ran, children }: { id: string; trigger: Trigger; def: Definition; saved?: Places | null; dots?: Dots; pick: string | null; onPick: (id: string) => void; onAdd?: (from: string, port: string) => void; onMove?: (p: Places | null) => void; ran?: Ran | null; children?: ReactNode }) {
  const [put, setPut] = useState<Places | null>(saved), [held, setHeld] = useState<{ id: string; at: At } | null>(null), [v, setV] = useState<View | null>(null), [over, setOver] = useState(-1), box = useRef<HTMLDivElement>(null), free = useRef(false), moved = useRef(false), touches = useRef(new Map<number, At>());
  const base = useMemo(() => placesOf(def, spotsOf(id), put), [def, id, put]), at = held ? { ...base, [held.id]: held.at } : base, now = useRef(base); useEffect(() => { now.current = base; }, [base]);
  const edges = useMemo(() => [{ from: TOP, to: def.start, port: "", label: "" }, ...Object.entries(def.steps).flatMap(([k, s]) => edgesOf(k, s))].filter(e => def.steps[e.to]), [def]);
  const fit = useCallback((all = false) => { const el = box.current; if (el) setV(fitTo(now.current, el.clientWidth, el.clientHeight, all)); }, []);
  const eye = ran?.at ?? pick, seen = useRef(eye), keep = useCallback(() => { const el = box.current, k = seen.current; if (el && k) setV(w => { const p = k ? now.current[k] : null; if (!w || !p) return w; const x = p[0] * w.z + w.x, y = p[1] * w.z + w.y, cw = CARD.w * w.z, ch = CARD.h * w.z, W = el.clientWidth, H = el.clientHeight - 56, nx = x < 16 ? 16 - x : x + cw > W - 16 ? W - 16 - x - cw : 0, ny = y < 16 ? 16 - y : y + ch > H ? H - y - ch : 0; return nx || ny ? { ...w, x: w.x + nx, y: w.y + ny } : w; }); }, []);
  // It opens showing the whole workflow, and keeps doing so as the space changes, until he moves the view himself.
  useEffect(() => { const el = box.current; if (!el) return; free.current = false; const o = new ResizeObserver(() => { if (!free.current) fit(); keep(); }); o.observe(el); return () => o.disconnect(); }, [fit, keep, id]);
  // Whatever he's looking at in the drawer stays in sight on the canvas.
  useEffect(() => { seen.current = eye; if (!eye) return; const t = setTimeout(keep, 420); return () => clearTimeout(t); }, [eye, keep]);
  useEffect(() => {
    const el = box.current; if (!el) return; const wheel = (e: WheelEvent) => { e.preventDefault(); free.current = true; const r = el.getBoundingClientRect(); setV(w => w && (e.ctrlKey || e.metaKey ? zoomAt(w, w.z * Math.exp(-e.deltaY * .01), e.clientX - r.left, e.clientY - r.top) : { ...w, x: w.x - (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX), y: w.y - (e.shiftKey && !e.deltaX ? 0 : e.deltaY) })); };
    el.addEventListener("wheel", wheel, { passive: false }); return () => el.removeEventListener("wheel", wheel);
  }, []);
  const settle = (k: string, p: At) => { const next = { ...now.current, [k]: [snap(p[0]), snap(p[1])] as At }; setPut(next); onMove?.(next); };
  const down = (e: React.PointerEvent) => {
    const el = box.current, t = e.target as Element; if (!el || !v || (e.button && e.pointerType === "mouse") || t.closest(".stu-p")) return; const card = t.closest<HTMLElement>("[data-n]")?.dataset.n, r = el.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY; moved.current = false;
    touches.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.current.size === 2) { // two fingers: zoom around the point between them
      setHeld(null); const [a, b] = [...touches.current.values()], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]), was = v; moved.current = true; free.current = true;
      const pinch = (m: PointerEvent) => { if (!touches.current.has(m.pointerId)) return; touches.current.set(m.pointerId, [m.clientX, m.clientY]); const [p, q] = [...touches.current.values()]; if (p && q) setV(zoomAt(was, was.z * Math.hypot(p[0] - q[0], p[1] - q[1]) / d0, (p[0] + q[0]) / 2 - r.left, (p[1] + q[1]) / 2 - r.top)); }, stop = (m: PointerEvent) => { touches.current.delete(m.pointerId); if (touches.current.size < 2) { window.removeEventListener("pointermove", pinch); window.removeEventListener("pointerup", stop); window.removeEventListener("pointercancel", stop); } };
      window.addEventListener("pointermove", pinch); window.addEventListener("pointerup", stop); window.addEventListener("pointercancel", stop); return;
    }
    const lift = card && onMove ? card : null, from = lift ? now.current[lift] : null, start = v; let last: At | null = null;
    const go = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId || touches.current.size > 1) return; const dx = m.clientX - x0, dy = m.clientY - y0; if (!moved.current && Math.hypot(dx, dy) < SLIP) return; moved.current = true; free.current = true; el.classList.add("is-drag");
      if (lift && from) { last = [from[0] + dx / start.z, from[1] + dy / start.z]; setHeld({ id: lift, at: last }); } else setV({ ...start, x: start.x + dx, y: start.y + dy });
    };
    const end = (m: PointerEvent) => { if (m.pointerId !== e.pointerId) return; touches.current.delete(e.pointerId); window.removeEventListener("pointermove", go); window.removeEventListener("pointerup", end); window.removeEventListener("pointercancel", end); el.classList.remove("is-drag"); if (lift && last && m.type !== "pointercancel") settle(lift, last); setHeld(null); };
    window.addEventListener("pointermove", go); window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
  };
  const nudge = (e: React.KeyboardEvent, k: string) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || !onMove) return; e.preventDefault(); e.stopPropagation(); const p = now.current[k], n = SNAP * (e.shiftKey ? 5 : 1); settle(k, [p[0] + d[0] * n, p[1] + d[1] * n]); };
  const zoomTo = (k: number) => { const el = box.current; if (!el || !v) return; free.current = true; setV(zoomAt(v, Math.round((v.z + k) * 10) / 10, el.clientWidth / 2, el.clientHeight / 2)); };
  const took = new Set(ran ? [TOP, ...ran.ids] : []), hops = new Set(ran ? [TOP, ...ran.ids].slice(0, -1).map((a, i) => `${a}>${[TOP, ...ran.ids][i + 1]}`) : []), leaves = Object.keys(def.steps).filter(k => !edges.some(e => e.from === k)), b = bounds(at);
  // The path it took is drawn last, so nothing crosses over it.
  const wires = edges.map((e, i) => ({ e, i, on: hops.has(`${e.from}>${e.to}`), c: curve(at[e.from], at[e.to], e.label) })).sort((p, q) => Number(p.on) - Number(q.on));
  return <div className="stu-c"><div className="stu-v" ref={box} onPointerDown={down} style={v ? { backgroundPosition: `${v.x}px ${v.y}px`, backgroundSize: `${SNAP * 2 * v.z}px ${SNAP * 2 * v.z}px` } : undefined}><div className={"stu-g" + (ran ? " is-ran" : "") + (held ? " is-held" : "")} style={{ transform: v ? `translate(${v.x}px, ${v.y}px) scale(${v.z})` : undefined, visibility: v ? undefined : "hidden" }}>
    <svg style={{ left: b.x - 400, top: b.y - 400 }} viewBox={`${b.x - 400} ${b.y - 400} ${b.w + 800} ${b.h + 800}`} width={b.w + 800} height={b.h + 800} aria-hidden="true">{wires.map(({ i, on, c }) => <g key={i} className={on ? "is-on" : ""}><path d={c.d} /><path d={c.head} />{onAdd && <path className="stu-h" d={c.d} onPointerEnter={() => setOver(i)} onPointerLeave={() => setOver(-1)} />}</g>)}</svg>
    {wires.map(({ e, i, on, c }) => e.label && <em key={i} className={"stu-l" + (on ? " is-on" : "")} style={{ left: c.tag[0], top: c.tag[1], width: tagWidth(e.label), height: TAG_H }}>{e.label}</em>)}
    {[TOP, ...Object.keys(def.steps)].map(k => { const s = def.steps[k], top = k === TOP, name = top ? chipOf(trigger) : s.label || k, type = typeOf(s), say = top ? sayOf(trigger) : detailOf(s), n = ran ? ran.ids.indexOf(k) : -1, dot = ran ? undefined : dots[top && Object.keys(dots).length ? Object.keys(dots)[0] : k] && (top ? "done" : dots[k]);
      return <button key={k} type="button" data-n={k} className={`stu-n is-${top ? "trigger" : s.kind}${s?.kind === "stop" ? " is-end" : ""}${took.has(k) ? " is-on" : ""}${ran?.at === k ? " is-at" : ""}${held?.id === k ? " is-held" : ""}`} aria-pressed={pick === k} aria-label={`${type}: ${name}${dot ? `. ${DOT[dot]}` : ""}`} style={{ left: at[k][0], top: at[k][1], width: CARD.w, height: CARD.h }} onClick={() => { if (!moved.current) onPick(k); }} onKeyDown={e => nudge(e, k)}>
        <i><I n={top ? TRIGGER_ICON[trigger] : ICON[s.kind] ?? "ok"} /></i><span><em>{type}</em><b title={name}>{name}</b><small title={say}>{say}</small></span><u className={dot ? `is-${dot}` : ""} title={dot ? DOT[dot] : "Hasn't run yet"} />{n >= 0 && <s aria-label={`Step ${n + 1}`}>{n + 1}</s>}</button>; })}
    {onAdd && wires.map(({ e, i, c }) => <button key={"+" + i} type="button" className={"stu-p" + (over === i ? " is-on" : "")} aria-label={`Add a step before ${def.steps[e.to]?.label ?? "the end"}`} title="Add a step here" style={{ left: c.plus[0], top: c.plus[1] }} onClick={() => onAdd(e.from === TOP ? "" : e.from, e.port)}><I n="plus" /></button>)}
    {onAdd && leaves.map(k => <button key={"_" + k} type="button" className="stu-p is-end" aria-label={`Add a step after ${def.steps[k]?.label ?? "this"}`} title="Add a step here" style={{ left: at[k][0] + CARD.w / 2, top: at[k][1] + CARD.h + 16 }} onClick={() => onAdd(k, BELOW)}><I n="plus" /></button>)}
  </div></div>
    <div className="stu-z" role="group" aria-label="View"><button type="button" aria-label="Zoom out" onClick={() => zoomTo(-.1)}><I n="minus" /></button><span>{Math.round((v?.z ?? 1) * 100)}%</span><button type="button" aria-label="Zoom in" onClick={() => zoomTo(.1)}><I n="plus" /></button><button type="button" className="is-f" title="Show all of it" onClick={() => { free.current = false; fit(true); }}>Fit to view</button>{put && onMove && <button type="button" className="is-f" title="Put every card back where it started" onClick={() => { setPut(null); onMove(null); free.current = false; setTimeout(() => fit(), 0); }}>Tidy up</button>}</div>{children}</div>;
}
