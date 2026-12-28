// The funnel, the same one for every channel. Pure: who counts where. Every number on the page is the length of a list of people, so clicking one opens exactly them.
import type { LeadSource, NicheTrack, Script } from "@/lib/track";

export const FUNNEL_CHANNELS = [["all", "Combined"], ["cold_email", "Email"], ["instagram_dm", "Instagram"], ["facebook", "Facebook"], ["tiktok_dm", "TikTok"], ["cold_call", "Cold calls"]] as const;
export type FunnelChannel = (typeof FUNNEL_CHANNELS)[number][0];
export const isFunnelChannel = (v: unknown): v is FunnelChannel => FUNNEL_CHANNELS.some(c => c[0] === v);
export const DATES = [["today", "Today"], ["7", "7 days"], ["30", "30 days"], ["all", "All"]] as const;
export type DateKey = (typeof DATES)[number][0];
export const isDate = (v: unknown): v is DateKey => DATES.some(d => d[0] === v);

/** One person, on one channel or across all of them. `opened` is null when nothing on that channel can see an open. */
export type Person = { key: string; contactId: string | null; leadId: string | null; name: string; firstAt: string; channel: string; track: NicheTrack | ""; source: LeadSource | ""; script: Script | ""; extra: number;
  opened: boolean | null; replied: boolean; yes: boolean; no: boolean; upsell: boolean; mockup: boolean; opens: number; won: boolean; lost: boolean; nurture: boolean; setup: number; mrr: number; cash: number };
export const STAGES = ["sent", "opened", "replied", "yes", "no", "talking", "mockup", "viewed", "won", "said_no", "nurture", "waiting"] as const;
export type Stage = (typeof STAGES)[number];
export const isStage = (v: unknown): v is Stage => (STAGES as readonly unknown[]).includes(v);
export const IN: Record<Stage, (p: Person) => boolean> = {
  sent: () => true, opened: p => p.opened === true, replied: p => p.replied, yes: p => p.yes, no: p => p.no && !p.yes, talking: p => p.replied && !p.yes && !p.no,
  mockup: p => p.mockup, viewed: p => p.mockup && p.opens > 0, won: p => p.mockup && p.won, said_no: p => p.mockup && !p.won && p.lost, nurture: p => p.mockup && !p.won && !p.lost && p.nurture, waiting: p => p.mockup && !p.won && !p.lost && !p.nurture,
};
/** What each number is divided by. */
export const OF: Record<Stage, Stage | null> = { sent: null, opened: "sent", replied: "sent", yes: "replied", no: "replied", talking: "replied", mockup: "yes", viewed: "mockup", won: "mockup", said_no: "mockup", nurture: "mockup", waiting: "mockup" };
export const stageName = (s: Stage, c: FunnelChannel) => ({ sent: c === "cold_call" ? "Dialed" : c === "all" ? "Sent or dialed" : "Sent", opened: c === "cold_call" ? "Connected" : c === "all" ? "Opened or connected" : "Opened", replied: c === "cold_call" ? "Engaged" : c === "all" ? "Replied or engaged" : "Replied", yes: "Wants a mockup", no: "Said no", talking: "Still talking", mockup: "Mockups sent", viewed: "Opened their preview", won: "Closed won", said_no: "Said no", nurture: "Day 90 / 180", waiting: "Waiting on them" })[s];
export type Funnel = { channel: FunnelChannel; n: Record<Stage, number>; rate: Record<Stage, number | null>; extra: number; opens: number; upsell: number; seen: "all" | "some" | "none"; setup: number; mrr: number; cash: number };
export function funnelOf(channel: FunnelChannel, people: Person[]): Funnel {
  const n = Object.fromEntries(STAGES.map(s => [s, people.filter(IN[s]).length])) as Record<Stage, number>, known = people.filter(p => p.opened !== null).length, won = people.filter(IN.won), add = (l: Person[], f: (p: Person) => number) => Math.round(l.reduce((a, p) => a + f(p), 0) * 100) / 100;
  const rate = Object.fromEntries(STAGES.map(s => { const of = OF[s], base = s === "opened" && !known ? 0 : of ? n[of] : 0; return [s, of && base ? n[s] / base : null]; })) as Funnel["rate"];
  return { channel, n, rate, extra: add(people, p => p.extra), opens: add(people.filter(IN.mockup), p => p.opens), upsell: people.filter(p => p.upsell).length, seen: !people.length || !known ? "none" : known === people.length ? "all" : "some", setup: add(won, p => p.setup), mrr: add(won, p => p.mrr), cash: add(won, p => p.cash) };
}
export const pct = (v: number | null) => (v === null ? "" : v > 0 && v < 0.01 ? (v * 100).toFixed(1) + "%" : Math.round(v * 100) + "%");
export const usd = (v: number) => "$" + v.toLocaleString("en-US", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
