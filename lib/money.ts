// The sums behind Home: what came in, what it cost, what's due next. Pure: no I/O, so every number on the first screen can be tested.
// Days are plain "YYYY-MM-DD" in Mountain time and months are "YYYY-MM", so no time zone can move a payment into the wrong month.
import { STAGE_PROBABILITY } from "@/lib/offers";

export type Stream = { key: string; contactId: string | null; leadId: string | null; name: string; monthly: number; /** The last day it was billed. Null when nothing on file says. */ billed: string | null };
export type Starting = { leadId: string; contactId: string | null; name: string; monthly: number };
const cents = (n: number) => Math.round(n * 100) / 100, sum = <T,>(a: T[], f: (x: T) => number) => a.reduce((t, x) => t + f(x), 0);
const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
/** The same day a number of months later. The 31st becomes the last day of a short month, the way Stripe bills it. */
export function addMonths(day: string, n: number): string { const [y, m, d] = day.split("-").map(Number), t = y * 12 + (m - 1) + n, Y = Math.floor(t / 12), M = t % 12 + 1; return `${Y}-${String(M).padStart(2, "0")}-${String(Math.min(d, lastDay(Y, M))).padStart(2, "0")}`; }
export const addDays = (day: string, n: number) => new Date(Date.parse(day + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
export const monthOf = (day: string) => day.slice(0, 7);
/** How many times it's billed after `from`, up to and including `to`. */
export function duesIn(billed: string, from: string, to: string): number { let n = 0; for (let i = 1; i < 600; i++) { const d = addMonths(billed, i); if (d > to) break; if (d > from) n++; } return n; }

export type Next30 = { total: number; renewing: number; starting: number; renewals: number; starts: number };
/** Money expected in the next 30 days. A plan with no billing day on file bills once a month, so it counts once. Signed clients who haven't started count their first month. */
export function next30(streams: Stream[], starting: Starting[], today: string): Next30 {
  const to = addDays(today, 30), hits = streams.map(s => ({ s, n: s.billed ? duesIn(s.billed, today, to) : 1 })), renewing = cents(sum(hits, h => h.s.monthly * h.n)), start = cents(sum(starting, s => s.monthly));
  return { total: cents(renewing + start), renewing, starting: start, renewals: hits.filter(h => h.n).length, starts: starting.length };
}

/** How likely an open deal is to close, by stage. Planning guesses, the same ones used for automation deals where a stage matches. Always labelled as weighted. */
export const SITE_WEIGHT: Record<string, number> = { booked: .1, in_progress: .15, sent: .25, approved: STAGE_PROBABILITY.negotiation };
export type Weighted = { once: number; monthly: number; open: number; unpriced: number; worth: number };
export function weigh(sites: { stage: string; price: number }[], deals: { stage: string; setup: number; monthly: number; probability: number | null }[]): Weighted {
  const open = sites.filter(d => SITE_WEIGHT[d.stage]), own = deals.filter(d => d.stage !== "won" && d.stage !== "lost"), p = (d: (typeof deals)[number]) => (d.probability != null ? Math.min(100, Math.max(0, d.probability)) / 100 : STAGE_PROBABILITY[d.stage as keyof typeof STAGE_PROBABILITY] ?? 0);
  return { once: cents(sum(open, d => d.price * SITE_WEIGHT[d.stage]) + sum(own, d => d.setup * p(d))), monthly: cents(sum(own, d => d.monthly * p(d))), open: open.length + own.length, unpriced: open.filter(d => !d.price).length + own.filter(d => !d.setup && !d.monthly).length, worth: cents(sum(open, d => d.price) + sum(own, d => d.setup + d.monthly)) };
}

export type Point = { month: string; /** Null for a month that hasn't happened. */ cash: number | null; cost: number | null; net: number | null; /** Null for a month that's over. */ due: number | null; recurring: number; starting: number; pipeline: number };
export const AHEAD = 3;
/** Twelve months behind, this one, and three ahead. This month's anticipated is what's in plus the renewals still to come. */
export function timeline(today: string, cash: Record<string, number>, cost: Record<string, number>, streams: Stream[], starting: Starting[], pipe: Weighted): Point[] {
  const now = monthOf(today), first = now + "-01", out: Point[] = [], mrr = cents(sum(streams, s => s.monthly)), start = cents(sum(starting, s => s.monthly));
  for (let i = -11; i <= 0; i++) { const m = monthOf(addMonths(first, i)), c = cents(cash[m] ?? 0), k = cost[m] ?? 0; out.push({ month: m, cash: c, cost: k, net: c - k, due: null, recurring: 0, starting: 0, pipeline: 0 }); }
  const [y, m] = now.split("-").map(Number), end = `${now}-${lastDay(y, m)}`, left = cents(sum(streams, s => (s.billed ? s.monthly * duesIn(s.billed, today, end) : 0))), here = out[11]; here.recurring = left; here.due = cents(here.cash! + left);
  // One-off pipeline money lands evenly across the three months. Its monthly fees build up as the deals would close.
  for (let i = 1; i <= AHEAD; i++) out.push({ month: monthOf(addMonths(first, i)), cash: null, cost: null, net: null, due: cents(mrr + start), recurring: mrr, starting: start, pipeline: cents(pipe.once / AHEAD + pipe.monthly * i / AHEAD) });
  return out;
}
export type Range = "6" | "12" | "ytd";
/** The part of the timeline a toggle shows. The months ahead are always there. */
export const inRange = (p: Point[], r: Range): Point[] => { const now = p.find(x => x.due !== null && x.cash !== null)!, y = now.month.slice(0, 4), at = p.indexOf(now); return p.filter((x, i) => i > at || (r === "ytd" ? x.month >= y : i > at - Number(r))); };

/** This month against the same days last month. No percentage is made up when there's nothing to compare with. */
export function versus(now: number, before: number, wholeMonth: number): { pct: number | null; kind: "none" | "later" | "same" } { return before > 0 ? { pct: Math.round((now - before) / before * 100), kind: "same" } : { pct: null, kind: wholeMonth > 0 ? "later" : "none" }; }
/** Share of cash kept, cut (never rounded up) to a tenth, so 99.98% doesn't read as 100%. */
export const margin = (cash: number, cost: number): number | null => (cash > 0 ? Math.floor((cash - cost) / cash * 1000 + 1e-9) / 10 : null);
/** Round numbers up the side: 0, then up to four even steps that clear the highest point. */
export function ticks(top: number, low = 0): number[] { if (!(top > 0)) top = 100; const raw = top / 4, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(s => s >= raw - 1e-9)!, out: number[] = []; for (let v = low < 0 ? -Math.ceil(-low / step) * step : 0; ; v += step) { out.push(cents(v)); if (v >= top - 1e-9) break; } return out; }
