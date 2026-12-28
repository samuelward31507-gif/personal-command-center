// The canvas itself: where every card is after he's dragged some, and the curve between two of them. Pure, so it can be tested without a screen.
import type { Definition } from "@/lib/flows";
import { CARD, edgesOf, layout, tagWidth, TOP } from "@/lib/flow-layout";

export type At = [x: number, y: number];
export type Places = Record<string, At>;
/** Cards land on this grid when they're let go, so two rows line up without trying. The dots are drawn every second step. */
export const SNAP = 12, COL = CARD.w + 84, ROW = CARD.h + 56;
export const snap = (n: number) => Math.round(n / SNAP) * SNAP;
const hit = (a: At, b: At, room = 12) => Math.abs(a[0] - b[0]) < CARD.w + room && Math.abs(a[1] - b[1]) < CARD.h + room;

/** Where every card sits: where he put it, else where it was drawn, else worked out. A step added later goes under the one before it, in the first free spot. */
export function placesOf(def: Definition, spots: Record<string, [number, number]> | null, saved: Places | null): Places {
  const ids = [TOP, ...Object.keys(def.steps)], out: Places = {};
  if (spots) for (const id of ids) if (spots[id]) out[id] = [spots[id][0] * COL, spots[id][1] * ROW]; if (saved) for (const id of ids) if (saved[id]) out[id] = saved[id];
  const left = ids.filter(id => !out[id]); if (!left.length) return out;
  // Nobody has placed anything, so the worked-out layout stands as it is.
  const auto = Object.fromEntries(layout(def).spots.map(s => [s.id, [s.x, s.y] as At])); if (left.length === ids.length) return auto;
  const from = (id: string) => (def.start === id ? TOP : Object.keys(def.steps).find(k => edgesOf(k, def.steps[k]).some(e => e.to === id)));
  for (const id of left) { const up = from(id), base = (up && out[up]) || auto[id]; let at: At = up && out[up] ? [base[0], base[1] + ROW] : base, i = 0; const taken = () => Object.values(out).some(p => hit(p, at)); while (taken() && i++ < 60) at = i % 3 ? [at[0] + COL, at[1]] : [base[0], at[1] + ROW]; out[id] = at; }
  return out;
}
export type Side = "t" | "b" | "l" | "r";
export type Curve = { d: string; head: string; tag: At; plus: At; from: Side; to: Side };
/** One smooth curve from card to card. It leaves and arrives on the sides that face each other, through whichever gap between them is smaller, so it stays off the cards in between. */
export function curve(a: At, b: At, label = ""): Curve {
  const { w, h } = CARD, dx = b[0] - a[0], dy = b[1] - a[1], gx = Math.abs(dx) - w, gy = Math.abs(dy) - h, across = gy <= 0 ? true : gx <= 0 ? false : gx <= gy;
  const from: Side = across ? (dx >= 0 ? "r" : "l") : dy >= 0 ? "b" : "t", to: Side = across ? (dx >= 0 ? "l" : "r") : dy >= 0 ? "t" : "b", port = (p: At, s: Side): At => (s === "t" ? [p[0] + w / 2, p[1]] : s === "b" ? [p[0] + w / 2, p[1] + h] : s === "l" ? [p[0], p[1] + h / 2] : [p[0] + w, p[1] + h / 2]);
  const p = port(a, from), e = port(b, to), s = across ? Math.sign(e[0] - p[0]) || 1 : Math.sign(e[1] - p[1]) || 1, q: At = across ? [e[0] - s * 3, e[1]] : [e[0], e[1] - s * 3], k = Math.max(22, Math.abs(across ? q[0] - p[0] : q[1] - p[1]) * .5), c1: At = across ? [p[0] + s * k, p[1]] : [p[0], p[1] + s * k], c2: At = across ? [q[0] - s * k, q[1]] : [q[0], q[1] - s * k];
  const on = (t: number): At => { const u = 1 - t; return [0, 1].map(i => u * u * u * p[i] + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t * t * t * q[i]).map(v => Math.round(v * 10) / 10) as At; };
  const head = across ? `M${q[0] - s * 5} ${q[1] - 4}L${q[0]} ${q[1]}L${q[0] - s * 5} ${q[1] + 4}` : `M${q[0] - 4} ${q[1] - s * 5}L${q[0]} ${q[1]}L${q[0] + 4} ${q[1] - s * 5}`;
  // A label in a narrow gap would sit on the cards, so a wide one goes nearer the middle and the plus moves over.
  return { d: `M${p[0]} ${p[1]}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${q[0]} ${q[1]}`, head, tag: on(.5), plus: on(label ? (across && tagWidth(label) > 56 ? .92 : .86) : .5), from, to };
}
/** The box around everything, with room to breathe. */
export function bounds(p: Places): { x: number; y: number; w: number; h: number } { const xs = Object.values(p).map(v => v[0]), ys = Object.values(p).map(v => v[1]), x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(...xs) + CARD.w - x, h: Math.max(...ys) + CARD.h - y }; }
export type View = { x: number; y: number; z: number };
export const ZOOM = { min: .3, max: 1.6, read: .64 };
/** The view that shows all of it. When that would be too small to read, it opens at the start instead, at a size that can be. */
export function fitTo(p: Places, w: number, h: number, all = false): View {
  const b = bounds(p), pad = w < 600 ? 16 : 36, foot = 52, fit = Math.min(1, (w - pad * 2) / b.w, (h - pad - foot) / b.h), z = Math.max(all ? ZOOM.min : w < 600 ? .8 : ZOOM.read, Math.floor(fit * 100) / 100);
  if (z <= fit) return { x: (w - b.w * z) / 2 - b.x * z, y: Math.max(pad, (h - foot - b.h * z) / 2) - b.y * z, z }; const t = p[TOP] ?? [b.x, b.y], x = b.w * z <= w - pad * 2 ? (w - b.w * z) / 2 - b.x * z : Math.min(pad - b.x * z, Math.max(w - pad - (b.x + b.w) * z, w / 2 - (t[0] + CARD.w / 2) * z)); return { x, y: pad - b.y * z, z };
}
/** Zooms toward a point, so what's under the pointer stays under it. */
export const zoomAt = (v: View, to: number, px: number, py: number): View => { const z = Math.max(ZOOM.min, Math.min(ZOOM.max, to)), k = z / v.z; return { x: px - (px - v.x) * k, y: py - (py - v.y) * k, z }; };
