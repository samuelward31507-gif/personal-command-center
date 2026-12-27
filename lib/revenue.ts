// The outreach lab and the automation P&L: the sums and the rules for calling a winner. Pure: no I/O, so every number can be tested.
import { DEAD_AFTER } from "@/lib/gate";
import { shopType } from "@/lib/numbers";

/** One person's first message, and what came of it. */
export type FirstTouch = { variant: string; subject: string; niche: string; channel: string; replied: boolean; booked: boolean };
export type LabBy = "variant" | "subject" | "niche";
export type LabRow = { name: string; channel: string; sent: number; replies: number; booked: number; replyRate: number; bookRate: number; state: "winner" | "paused" | "early" | "running" };
/** A version needs this many people before its rate means anything, and the leader needs this many replies. */
export const FAIR = 50, ENOUGH = 5;
/** How sure the gap between two rates is real. 1.96 is the usual bar: about 1 chance in 40 of being luck. */
export function sure(aHit: number, aAll: number, bHit: number, bAll: number): number { if (!aAll || !bAll) return 0; const p = (aHit + bHit) / (aAll + bAll), se = Math.sqrt(p * (1 - p) * (1 / aAll + 1 / bAll)); return se > 0 ? (aHit / aAll - bHit / bAll) / se : 0; }
/** Variants and subjects are counted per channel, the way the send check stops them. Kinds of shop are counted across channels and never stopped: a quiet kind of shop isn't a bad message. */
export function lab(people: FirstTouch[], by: LabBy): LabRow[] {
  const m = new Map<string, FirstTouch[]>(); for (const p of people) { const name = by === "niche" ? shopType(p.niche) : p[by].trim(); if (!name) continue; const k = by === "niche" ? name : `${name}\n${p.channel}`; m.set(k, [...(m.get(k) ?? []), p]); }
  const rows = [...m].map(([k, v]): LabRow => { const [name, channel = ""] = k.split("\n"), replies = v.filter(x => x.replied).length, booked = v.filter(x => x.booked).length; return { name, channel, sent: v.length, replies, booked, replyRate: replies / v.length, bookRate: booked / v.length, state: by !== "niche" && v.length >= DEAD_AFTER && !replies ? "paused" : v.length < FAIR ? "early" : "running" }; });
  // A winner beats every other fair one on its own channel by more than luck would explain.
  for (const ch of new Set(rows.map(r => r.channel))) { const fair = rows.filter(r => r.channel === ch && r.sent >= FAIR).sort((a, b) => b.replyRate - a.replyRate), [a, ...rest] = fair; if (a && rest.length && a.state === "running" && a.replies >= ENOUGH && rest.every(b => sure(a.replies, a.sent, b.replies, b.sent) >= 1.96)) a.state = "winner"; }
  return rows.sort((a, b) => b.sent - a.sent);
}

export type Touch = { flow: string; channel: string; contactId: string; at: string };
export type Money = { contactId: string; amount: number; at: string };
/** Days a workflow gets the credit for after it last did something for that person. */
export const CREDIT_DAYS = { money: 90, booked: 30 } as const;
/** The last workflow that really did something for them before it happened. One payment is credited once, so the board always adds up. */
export function lastTouch(touches: Touch[], contactId: string, at: string, days: number): Touch | null {
  const t = Date.parse(at); let best: Touch | null = null; for (const x of touches) { const y = Date.parse(x.at); if (x.contactId === contactId && y <= t && t - y <= days * 864e5 && (!best || y > Date.parse(best.at))) best = x; } return best;
}
export type BoardRow = { key: string; name: string; closed: number; clients: number; booked: number; runs: number; cost: number };
export type Board = { flows: BoardRow[]; channels: BoardRow[]; total: BoardRow };
export const NONE = "none";
/** Cents are kept whole and AI cost keeps every digit it was logged with. */
export function board(d: { flows: { key: string; name: string; runs: number; cost: number }[]; channelCosts: { channel: string; runs: number; cost: number }[]; other: { key: string; name: string; runs: number; cost: number }[]; touches: Touch[]; payments: Money[]; booked: { contactId: string; at: string }[] }): Board {
  const make = () => ({ closed: 0, who: new Set<string>(), booked: 0 }), f = new Map<string, ReturnType<typeof make>>(), c = new Map<string, ReturnType<typeof make>>(), put = (m: typeof f, k: string) => { if (!m.has(k)) m.set(k, make()); return m.get(k)!; };
  for (const p of d.payments) { const t = lastTouch(d.touches, p.contactId, p.at, CREDIT_DAYS.money); for (const [m, k] of [[f, t?.flow ?? NONE], [c, t?.channel ?? NONE]] as const) { const r = put(m, k); r.closed += Math.round(p.amount * 100); r.who.add(p.contactId || p.at); } }
  for (const b of d.booked) { const t = lastTouch(d.touches, b.contactId, b.at, CREDIT_DAYS.booked); put(f, t?.flow ?? NONE).booked++; put(c, t?.channel ?? NONE).booked++; }
  const row = (m: typeof f, key: string, name: string, runs: number, cost: number): BoardRow => { const x = m.get(key); return { key, name, closed: (x?.closed ?? 0) / 100, clients: x?.who.size ?? 0, booked: x?.booked ?? 0, runs, cost }; };
  const flows = [...d.flows.map(x => row(f, x.key, x.name, x.runs, x.cost)), ...d.other.filter(x => x.runs || x.cost).map(x => row(f, x.key, x.name, x.runs, x.cost)), ...(f.has(NONE) ? [row(f, NONE, "No workflow involved", 0, 0)] : [])];
  const names = new Set([...c.keys(), ...d.channelCosts.map(x => x.channel)].filter(k => k !== NONE)), channels = [...[...names].map(k => { const x = d.channelCosts.find(y => y.channel === k); return row(c, k, k, x?.runs ?? 0, x?.cost ?? 0); }).sort((a, b) => b.closed - a.closed || b.booked - a.booked || b.runs - a.runs), ...(c.has(NONE) ? [row(c, NONE, "No workflow involved", 0, 0)] : [])];
  const sum = (k: "closed" | "booked" | "runs" | "cost") => flows.reduce((a, x) => a + (k === "closed" ? Math.round(x.closed * 100) : x[k]), 0); return { flows, channels, total: { key: "total", name: "Total", closed: sum("closed") / 100, clients: new Set(d.payments.map(p => p.contactId || p.at)).size, booked: sum("booked"), runs: sum("runs"), cost: sum("cost") } };
}
