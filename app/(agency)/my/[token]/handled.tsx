"use client";

// What ran for them this week. Only things that really went out or got booked; a quiet week says so.
import type { Activity, ActivityItem, ActivityKind } from "@/lib/blueprints-db";
import { I } from "../../ui/icon-set";

const COUNT: [ActivityKind, string, string][] = [["call", "missed call answered", "missed calls answered"], ["booking", "booking", "bookings"], ["quote", "quote followed up", "quotes followed up"], ["review", "review asked for", "reviews asked for"], ["post", "post published", "posts published"], ["answer", "message answered", "messages answered"], ["change", "change made", "changes made"]];
const ICON: Record<ActivityKind, string> = { call: "phone", booking: "cal", quote: "doc", review: "star", post: "pin", answer: "chat", change: "pen" };
const say = (i: ActivityItem) => { const w = i.who ? i.who.replace(/^number/, "a number") : "a customer"; return { call: `Texted back ${w} after a missed call`, booking: `Booked ${w}${i.detail ? ` for ${i.detail}` : ""}`, quote: `Followed up on the quote for ${w}`, review: `Asked ${w} for a review`, post: "Posted to your Google profile", answer: `Answered ${w}`, change: "Changed your site" }[i.kind]; };
const at = (iso: string) => { const d = new Date(iso), t = new Date().toDateString() === d.toDateString(); return t ? d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : d.toLocaleDateString("en-US", { weekday: "short" }); };
export function Handled({ a }: { a: Activity }) {
  const c = COUNT.filter(([k]) => a.counts[k]).slice(0, 3), up = a.checks;
  return <section className="y-card" aria-live="polite"><h2>Handled this week</h2>
    {a.items.length > 0 ? <>{a.items.length > 2 && <dl className="y-num">{c.map(([k, one, many]) => <div key={k}><dd>{a.counts[k]}</dd><dt>{a.counts[k] === 1 ? one : many}</dt></div>)}</dl>}
      <ul className="y-did">{a.items.slice(0, 8).map((i, n) => <li key={i.at + n}><I n={ICON[i.kind]} /><p>{say(i)}{(i.kind === "post" || i.kind === "change") && i.detail && <small>{i.detail}</small>}</p><time dateTime={i.at}>{at(i.at)}</time></li>)}</ul></> : <p>Nothing has come in yet this week.</p>}
    {up.looked > 0 && <p className="y-up">Your site was up for {up.up === up.looked && up.looked > 1 ? "all " : `${up.up.toLocaleString("en-US")} of `}{up.looked.toLocaleString("en-US")} {up.looked === 1 ? "check" : "checks"}.</p>}</section>;
}
