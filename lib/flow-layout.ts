// Where each card sits on the canvas and the path every line takes. Lines only go straight down or straight across. Pure, so overlaps are caught by a test.
import type { Definition, Step } from "@/lib/flows";
import { INTENTS, type Intent } from "@/lib/flows";

export const CARD = { w: 220, h: 56 }, GAP = { x: 32, lane: 9 };
/** The card above everything: what sets the workflow off. */
export const TOP = "@trigger";
export type Spot = { id: string; x: number; y: number };
export type Wire = { from: string; to: string; port: string; label: string; points: [number, number][]; tag: [number, number]; plus: [number, number] };
export type Plan = { spots: Spot[]; wires: Wire[]; w: number; h: number };
type Edge = { from: string; to: string; port: string; label: string; many: boolean };

const SHORT: Record<Intent, string> = { interested: "Interested", question: "Question", price: "Price", later: "Not now", no: "No thanks", partner: "Partner", auto_reply: "Auto reply" };
/** Every way out of a step. Two answers that lead to the same place share one line. */
export function edgesOf(id: string, s: Step): Edge[] {
  const e = (port: string, to: string, label: string, many = false): Edge => ({ from: id, to, port, label, many });
  if (s.cases) { const by = new Map<string, string[]>(); for (const k of INTENTS) if (s.cases[k]) by.set(s.cases[k], [...(by.get(s.cases[k]) ?? []), k]); return [...by].map(([to, ks]) => e(`case:${ks[0]}`, to, ks.length > 3 ? `${SHORT[ks[0] as Intent]} +${ks.length - 1}` : ks.map(k => SHORT[k as Intent]).join(", "), true)); }
  if (s.yes && s.no) { const [y, n] = s.kind === "split" ? [`A ${s.share ?? 50}%`, `B ${100 - (s.share ?? 50)}%`] : s.kind === "wait_reply" ? ["Reply", "No reply"] : ["Yes", "No"]; return s.yes === s.no ? [e("yes", s.yes, `${y} or ${n.toLowerCase()}`)] : [e("yes", s.yes, y), e("no", s.no, n)]; }
  return s.next ? [e("next", s.next, "")] : [];
}
export function layout(d: Definition): Plan {
  const edges: Edge[] = [{ from: TOP, to: d.start, port: "", label: "", many: false }, ...Object.entries(d.steps).flatMap(([id, s]) => edgesOf(id, s))].filter(e => e.to in d.steps);
  // Each card goes one row under the lowest thing that leads to it.
  const row = new Map<string, number>([[TOP, 0]]), ids = [TOP, ...Object.keys(d.steps)]; for (let i = 0; i < ids.length; i++) { let still = true; for (const e of edges) { const a = row.get(e.from); if (a != null && a < 60 && (row.get(e.to) ?? -1) < a + 1) { row.set(e.to, a + 1); still = false; } } if (still) break; }
  type N = { id: string; row: number; w: number; x: number; up: N[]; down: N[]; real: boolean }; const nodes = new Map<string, N>(), rows: N[][] = [], put = (id: string, r: number, real: boolean) => { const n: N = { id, row: r, w: real ? CARD.w : 24, x: 0, up: [], down: [], real }; nodes.set(id, n); (rows[r] ??= []).push(n); return n; };
  // Depth first from the top, so what belongs together starts out side by side.
  const seen = new Set<string>(), visit = (id: string) => { if (seen.has(id)) return; seen.add(id); put(id, row.get(id) ?? 0, true); edges.filter(e => e.from === id).forEach(e => visit(e.to)); }; visit(TOP); for (const id of ids) visit(id);
  // A line that passes a row gets a narrow place of its own in it, so it can never run behind a card.
  const chains = edges.map((e, i) => { const a = nodes.get(e.from)!, b = nodes.get(e.to)!, path = [a]; for (let r = a.row + 1; r < b.row; r++) path.push(put(`~${i}.${r}`, r, false)); path.push(b); for (let k = 1; k < path.length; k++) { path[k - 1].down.push(path[k]); path[k].up.push(path[k - 1]); } return path; });
  const mid = (n: N) => rows[n.row].indexOf(n), avg = (xs: number[]) => xs.reduce((p, q) => p + q, 0) / xs.length;
  // Of three or more ways out, the longest road goes down the middle and the short ones to its sides, so the path that matters stays in view.
  const depth = new Map<string, number>(), deep = (id: string): number => { if (depth.has(id)) return depth.get(id)!; depth.set(id, 0); const v = 1 + Math.max(0, ...edges.filter(e => e.from === id).map(e => deep(e.to))); depth.set(id, v); return v; }, turn = new Map<number, number>();
  for (const id of ids) { const out = edges.map((e, i) => [e, i] as const).filter(([e]) => e.from === id); if (out.length < 3) out.forEach(([, i], k) => turn.set(i, k)); else [...out].sort(([a], [b]) => deep(b.to) - deep(a.to)).forEach(([, i], k) => turn.set(i, k % 2 ? (k + 1) / 2 : -k / 2)); }
  const into = new Map<N, number[]>(); chains.forEach((path, i) => path.slice(1).forEach((n, k) => into.set(n, [...(into.get(n) ?? []), k ? 0 : turn.get(i) ?? 0]))); for (const r of rows) { const key = new Map(r.map((n, i) => [n, n.up.length ? avg(n.up.map((m, k) => mid(m) + (into.get(n)?.[k] ?? 0) / 50)) : i])); r.sort((p, q) => key.get(p)! - key.get(q)!); }
  const crossings = () => { let c = 0; for (let r = 0; r + 1 < rows.length; r++) { const es = rows[r].flatMap((n, i) => n.down.map(m => [i, mid(m)])); for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) if ((es[i][0] - es[j][0]) * (es[i][1] - es[j][1]) < 0) c++; } return c; };
  let best = rows.map(r => [...r]), least = crossings();
  for (let k = 0; k < 12 && least; k++) { const downward = k % 2 === 0, order = downward ? rows.keys() : [...rows.keys()].reverse(); for (const r of order) { const key = new Map(rows[r].map((n, i) => [n, (downward ? n.up : n.down).length ? avg((downward ? n.up : n.down).map(mid)) : i])); rows[r].sort((p, q) => key.get(p)! - key.get(q)!); } const c = crossings(); if (c < least) { least = c; best = rows.map(r => [...r]); } }
  best.forEach((r, i) => { rows[i] = r; });
  // Slide every card toward what it's joined to, keeping the order and the gaps. This settles into straight lines wherever there's room for them.
  const need = (p: N, q: N) => (p.w + q.w) / 2 + GAP.x; for (const r of rows) { let x = 0; r.forEach((n, i) => { x = i ? x + need(r[i - 1], n) : 0; n.x = x; }); const c = (r[0].x + r.at(-1)!.x) / 2; r.forEach(n => { n.x -= c; }); }
  const settle = (r: N[], want: number[]) => { const blocks: { sum: number; n: number; from: number }[] = [], off: number[] = [0]; for (let i = 1; i < r.length; i++) off[i] = off[i - 1] + need(r[i - 1], r[i]); want.forEach((w, i) => { blocks.push({ sum: w - off[i], n: 1, from: i }); while (blocks.length > 1 && blocks.at(-2)!.sum / blocks.at(-2)!.n > blocks.at(-1)!.sum / blocks.at(-1)!.n) { const b = blocks.pop()!, a = blocks.at(-1)!; a.sum += b.sum; a.n += b.n; } }); blocks.forEach((b, i) => { for (let k = b.from; k < (blocks[i + 1]?.from ?? r.length); k++) r[k].x = b.sum / b.n + off[k]; }); };
  for (let k = 0; k < 24; k++) { const down = k % 2 === 1; for (const r of down ? [...rows].reverse() : rows) settle(r, r.map(n => { const by = down ? n.down : n.up; return by.length ? avg(by.map(m => m.x)) : n.x; })); }
  const left = Math.min(...[...nodes.values()].map(n => n.x - n.w / 2)); for (const n of nodes.values()) n.x = Math.round(n.x - left + 24);
  // Where each line leaves and arrives: spread along the card's edge in the order they fan out.
  const legs = chains.flatMap((path, i) => path.slice(1).map((b, k) => ({ i, a: path[k], b, x1: path[k].x, x2: b.x }))), spread = (list: typeof legs, end: "x1" | "x2", by: "x1" | "x2") => { const groups = new Map<N, typeof legs>(); for (const l of list) { const n = end === "x1" ? l.a : l.b; if (n.real) groups.set(n, [...(groups.get(n) ?? []), l]); } for (const [n, g] of groups) if (g.length > 1) { const step = Math.min(end === "x1" ? 92 : 44, (CARD.w - 44) / (g.length - 1)); g.sort((p, q) => p[by] - q[by]).forEach((l, k) => { l[end] = Math.round(n.x + (k - (g.length - 1) / 2) * step); }); } };
  spread(legs, "x1", "x2"); spread(legs, "x2", "x1"); for (const l of legs) if (Math.abs(l.x1 - l.x2) < 6) { if (l.b.real && l.b.up.length === 1) l.x2 = l.x1; else if (l.a.real && l.a.down.length === 1) l.x1 = l.x2; }
  // Across the gap between two rows, each sideways run gets its own height, so two lines never lie on top of each other.
  const top: number[] = [24], track = new Map<(typeof legs)[number], number>(), count: number[] = [];
  rows.forEach((_, r) => { const across = legs.filter(l => l.a.row === r && l.x1 !== l.x2).sort((p, q) => Math.abs(p.x2 - p.x1) - Math.abs(q.x2 - q.x1)), used: [number, number][][] = []; for (const l of across) { const a = Math.min(l.x1, l.x2) - 10, b = Math.max(l.x1, l.x2) + 10; let t = used.findIndex(u => u.every(([p, q]) => b <= p || a >= q)); if (t < 0) { t = used.length; used.push([]); } used[t].push([a, b]); track.set(l, t); } count[r] = used.length; });
  rows.forEach((_, r) => { top[r + 1] = top[r] + CARD.h + 52 + Math.max(0, (count[r] ?? 1) - 1) * GAP.lane + (legs.some(l => l.a.row === r && edges[l.i].many) ? 12 : 0); });
  const wires = edges.map((e, i): Wire => { const mine = legs.filter(l => l.i === i), pts: [number, number][] = [[mine[0].x1, top[mine[0].a.row] + CARD.h]]; for (const l of mine) { const y = top[l.a.row] + CARD.h + 26 + (track.get(l) ?? 0) * GAP.lane; if (l.x1 !== l.x2) pts.push([l.x1, y], [l.x2, y]); } const z = mine.at(-1)!; pts.push([z.x2, top[z.b.row]]); const f = mine[0]; return { from: e.from, to: e.to, port: e.port, label: e.label, points: pts, tag: e.many ? [f.x2, top[f.a.row + 1] - 17] : [f.x1, top[f.a.row] + CARD.h + 13], plus: [z.x2, top[z.b.row] - 10] }; });
  const real = [...nodes.values()].filter(n => n.real); return { spots: real.map(n => ({ id: n.id, x: n.x - CARD.w / 2, y: top[n.row] })), wires, w: Math.max(...[...nodes.values()].map(n => n.x + n.w / 2), ...wires.map(w => w.tag[0] + w.label.length * 3.4 + 8)) + 24, h: top[rows.length - 1] + CARD.h + 24 };
}
