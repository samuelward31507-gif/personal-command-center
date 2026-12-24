// The send check. Every message to a person passes this, so the rules live in code and not in a bot's memory. Pure: no I/O.
import { copyProblem, namesMoney } from "@/lib/bots";

export const COLD = ["cold_email", "first_dm"] as const;
export const INBOX_DAILY = 40; // Sam's number per inbox, Dec 11 2026
/** A first message this many people got without one answer is dead. It stops until someone rewrites it. */
export const DEAD_AFTER = 150;

/** New people one account may message in a day: where it starts and the most it ever reaches. Sam's numbers, Dec 23 2026. */
const DM: Record<string, [number, number]> = { instagram: [25, 50], facebook: [15, 30], tiktok: [10, 25] };
const DM_ACCOUNT: Record<string, [number, number]> = { "@cinder.websites": [5, 30], "cinder page": [10, 40] };
/** Five more after every three clean days. After a warning it starts again from half. null means no limit for that channel. */
export function dmLimit(channel: string, account: string, cleanDays: number, warned: boolean): number | null {
  const d = DM_ACCOUNT[account.trim().toLowerCase()] ?? DM[channel]; if (!d || !DM[channel]) return null;
  return Math.min(d[1], (warned ? Math.ceil(d[0] / 2) : d[0]) + 5 * Math.floor(Math.max(0, cleanDays) / 3));
}

export type Facts = { paused: boolean; stopped: boolean; mine: boolean; mode: "off" | "ask" | "auto"; channelResting: boolean; accountResting: string; sentTodayFromAccount: number; otherChannelThisWeek: string; bounced: boolean; deadVersion: boolean; selling: boolean; newToday?: number; dmLimit?: number | null };
export type Try = { job: string; channel: string; text: string };
/** Why a message may not go. Empty means it's clear. Plain words, because Sam and Grok both read them. */
export function gate(t: Try, f: Facts): string[] {
  const cold = (COLD as readonly string[]).includes(t.job), no: string[] = [];
  if (f.paused) no.push("Sam stopped all sending.");
  if (f.stopped) no.push("They asked not to be contacted.");
  if (f.mine) no.push("Sam is talking to them himself.");
  if (t.channel === "linkedin") no.push("LinkedIn is for research only.");
  if (f.mode === "off") no.push("Sam turned this job off.");
  if (f.selling) no.push("They've seen their mockup, so Sam OKs what we say. Send it to him with queue_message.");
  else if (f.mode === "ask") no.push("Sam OKs these first. Send it to him with queue_message.");
  if (f.channelResting) no.push("This channel showed a warning in the last 24 hours.");
  if (f.accountResting) no.push(f.accountResting + ".");
  if (t.channel === "email" && cold && f.sentTodayFromAccount >= INBOX_DAILY) no.push(`That inbox already sent ${f.sentTodayFromAccount} today. The limit is ${INBOX_DAILY}.`);
  if (t.job === "first_dm" && f.dmLimit != null && (f.newToday ?? 0) >= f.dmLimit) no.push(`That account already messaged ${f.newToday} new people today. Its limit right now is ${f.dmLimit}. Stop first messages on it until tomorrow.`);
  if (t.channel === "email" && f.bounced) no.push("Their email bounced.");
  if (cold && f.otherChannelThisWeek) no.push(`They got a message on ${f.otherChannelThisWeek} this week.`);
  if (cold && f.deadVersion) no.push(`${DEAD_AFTER} people got this version and nobody answered. Write a new one for Sam to approve.`);
  const copy = copyProblem(t.text); if (copy) no.push(copy);
  if (cold && namesMoney(t.text)) no.push("No prices or discounts in a first message.");
  return no;
}

const ENTITY = /&(#x?[0-9a-f]+|amp|quot|apos|nbsp|lt|gt);/i;
const GENERIC = /^(the )?(best |top |professional |mobile |auto |car |local |affordable )*(auto|car|mobile|pressure|lawn|barber|hair|nail|food|coffee|house|window|dog)?\s*(detailing|detail|washing|wash|care|shop|salon|truck|trucks|cleaning|grooming|barbers?|barbershop|restaurant|bakery|services?|home|homepage|welcome|contact us|about us|menu)( services?)?( (in|near) .+)?$/i;
/** What's wrong with a lead a bot found, or "" when it's usable. Catches page titles saved as names and scraped junk saved as a fact. */
export function leadProblem(name: string, fact = ""): string {
  const n = name.trim();
  if (ENTITY.test(n) || ENTITY.test(fact)) return "has web code in it (like &#x27;). Open the page and write it properly";
  if (GENERIC.test(n)) return "the name is a page title or a service, not the business. Use the name on their sign";
  if (/\s[|–—]\s|\s-\s.*\s-\s/.test(n) || n.length > 70) return "the name is a page title. Use just the business name";
  return "";
}
