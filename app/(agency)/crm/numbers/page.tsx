"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { JOBS } from "@/lib/bots";
import type { NumbersView } from "@/lib/numbers-view";
import type { Group } from "@/lib/numbers";
import { count, Flip, gsap, paint, readCovers, rise, shot, still, useEnter, useTints } from "../motion";
import "./numbers.css";

const CHANNEL: Record<string, string> = { email: "Email", instagram: "Instagram", facebook: "Facebook", facebook_group: "Facebook groups", tiktok: "TikTok", linkedin: "LinkedIn", text: "Text", other: "Other" };
const RANGES = [[7, "7 days"], [30, "30 days"], [90, "90 days"]] as const;
const num = (v: number) => Math.round(v).toLocaleString("en-US");
const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
const rate = (v: number | null) => v === null ? "–" : v > 0 && v < 0.1 ? (v * 100).toFixed(1) + "%" : Math.round(v * 100) + "%";
const hour = (h: number) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
const mins = (m: number) => m < 60 ? `${m} min` : m < 2880 ? `${(m / 60).toFixed(m < 600 ? 1 : 0).replace(/\.0$/, "")} hours` : `${Math.round(m / 1440)} days`;
const many = (n: number, one: string, more = one + "s") => `${num(n)} ${n === 1 ? one : more}`;
const DAYS = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], STEP = ["", "First message", "First follow-up", "Second follow-up", "Later messages"];
const plain = (v: string) => { const s = v.replace(/[-_]+/g, " ").trim(); return s ? s.charAt(0).toUpperCase() + s.slice(1) : "No label"; };
const sum = <T,>(a: T[], f: (x: T) => number) => a.reduce((t, x) => t + f(x), 0);

type Row = { name: string; bar: number; cells: string[]; dim?: boolean; bad?: boolean; note?: string };
type Report = { key: string; label: string; build: (d: NumbersView) => { figure?: number; show?: (n: number) => string; head?: string; say: React.ReactNode; cols?: string[]; rows?: Row[]; ranged?: boolean } };
const change = (now: number, before: number, days: number) => !before ? "" : now === before ? ` Same as the ${days} days before.` : ` ${now > before ? "Up" : "Down"} from ${num(before)} the ${days} days before.`;

const groupReport = (rows: Group[], label: (s: string) => string, winner: (r: Group, money: boolean) => string, empty: string, extra = "") => {
  if (!rows.length) return { head: "Nothing yet", say: empty };
  const fair = rows.filter(r => r.people >= 20), money = rows.some(r => r.cash > 0), best = [...(money ? rows : fair)].sort((a, b) => money ? b.cash - a.cash : (b.rate ?? 0) - (a.rate ?? 0))[0], top = Math.max(1, ...rows.map(r => money ? r.cash : r.rate ?? 0)) , topRate = Math.max(0.001, ...fair.map(r => r.rate ?? 0));
  return { head: best && (best.cash || best.rate) ? winner({ ...best, name: label(best.name) }, money) : "Too early to say",
    say: best && (best.cash || best.rate) ? `${label(best.name)}: ${many(best.people, "person", "people")} messaged, ${many(best.replied, "reply", "replies")}${best.cash ? `, ${usd(best.cash)} in` : ""}.${extra}` : `Give each one 20 people first.${extra}`,
    cols: ["People", "Replied", "Clients", "Money"], rows: rows.map(r => ({ name: label(r.name), bar: money ? r.cash / top : r.people >= 20 ? (r.rate ?? 0) / topRate : 0, cells: [num(r.people), r.people >= 20 ? rate(r.rate) : "–", num(r.won), r.cash ? usd(r.cash) : "–"], dim: r.people < 20 && !r.cash })) };
};
const rates = (rows: { name: string; sent: number; replies: number }[], head: (n: string) => string, empty: string) => {
  const ok = rows.filter(r => r.sent >= 20), best = [...ok].sort((a, b) => b.replies / b.sent - a.replies / a.sent)[0], max = best ? best.replies / best.sent : 0;
  if (!rows.length) return { head: "Nothing yet", say: empty };
  return { head: best && max ? head(best.name) : "Too early to say", say: best && max ? `${rate(max)} of ${num(best.sent)} messages got an answer. Anything under 20 messages is faded, since one reply would swing it.` : "Needs at least 20 messages in a row to be fair.", cols: ["Sent", "Replied"], rows: rows.map(r => ({ name: r.name, bar: r.sent >= 20 && max ? r.replies / r.sent / max : 0, cells: [num(r.sent), r.sent >= 20 ? rate(r.replies / r.sent) : "–"], dim: r.sent < 20 })) };
};

const REPORTS: Report[] = [
  { key: "collected", label: "Collected", build: d => { const total = sum(d.payments, p => p.amount), left = Math.max(0, d.goal.amount - total), by = new Date(d.goal.by + "T12:00:00"), days = Math.round((by.getTime() - new Date().setHours(12, 0, 0, 0)) / 86400000);
    return { figure: total, show: usd, ranged: false, say: total >= d.goal.amount ? `You passed your ${usd(d.goal.amount)} goal.` : days < 0 ? `Your ${usd(d.goal.amount)} goal ended ${by.toLocaleDateString("en-US", { month: "long", day: "numeric" })}, ${usd(left)} short.` : `${usd(left)} to go by ${by.toLocaleDateString("en-US", { month: "long", day: "numeric" })}. That's ${days < 1 ? "today" : many(days, "day")}.` }; } },
  { key: "month", label: "Overview", build: d => ({ figure: d.now.sent, show: num, say: `messages sent in ${d.days} days.${change(d.now.sent, d.before.sent, d.days)}`, cols: ["Now", "Before"], rows: ([["Replies", d.now.replies, d.before.replies], ["Mockups wanted", d.now.leads, d.before.leads], ["New clients", d.now.won, d.before.won], ["Money in", d.now.cash, d.before.cash], ["Dials", d.now.calls, d.before.calls], ["Meetings", d.now.meetings, d.before.meetings]] as [string, number, number][]).map(([name, a, b]) => ({ name, bar: Math.max(a, b) ? a / Math.max(a, b) : 0, cells: name === "Money in" ? [usd(a), usd(b)] : [num(a), num(b)] })) }) },
  { key: "channels", label: "Channels", build: d => groupReport(d.channels, n => CHANNEL[n] ?? plain(n), (r, m) => m ? `${r.name} pays best` : `${r.name} answers most`, "Fills in when Grok reports its first messages.") },
  { key: "funnel", label: "First message to paid", build: d => { const t = d.funnel[0].n, end = d.funnel[d.funnel.length - 1]; return t ? { figure: end.n, show: num, say: `of ${many(t, "person", "people")} first messaged in the last ${d.days} days became ${end.n === 1 ? "a client" : "clients"}.`, cols: ["People", "Of the last step"], rows: d.funnel.map((s, i) => ({ name: s.label, bar: s.n / t, cells: [num(s.n), i ? rate(s.ofPrevious) : ""] })) } : { head: "Nothing yet", say: "Fills in when Grok reports its first messages." }; } },
  { key: "versions", label: "Best message", build: d => ({ ...groupReport(d.versions, plain, r => r.name, "Grok labels each version it sends, and they get compared here."), ...(d.versions.length ? { head: d.verdict.winner ? plain(d.verdict.winner) : "No winner yet", say: d.verdict.say } : {}) }) },
  { key: "shops", label: "Types of shop", build: d => groupReport(d.niches, plain, (r, m) => m ? `${r.name} pays best` : `${r.name} answers most`, "Shows up once your leads have a type.") },
  { key: "time", label: "Best time", build: d => rates(d.hours.map(h => ({ name: hour(h.at), ...h })), n => `Send at ${n}`, "Fills in when Grok reports its first messages.") },
  { key: "day", label: "Best day", build: d => rates(d.weekdays.map(h => ({ name: DAYS[h.at], ...h })), n => `${n}s win`, "Fills in when Grok reports its first messages.") },
  { key: "follow", label: "Follow-ups", build: d => { const t = sum(d.steps, s => s.replies), later = sum(d.steps.filter(s => s.at > 1), s => s.replies), max = Math.max(1, ...d.steps.map(s => s.replies)); return t ? { figure: Math.round(later / t * 100), show: n => Math.round(n) + "%", say: "of your replies came after the first message.", cols: ["Sent", "Replies"], rows: d.steps.map(s => ({ name: STEP[s.at], bar: s.replies / max, cells: [num(s.sent), num(s.replies)] })) } : { head: "Nothing yet", say: "Fills in once people start answering." }; } },
  { key: "inbox", label: "Inbox health", build: d => { const bad = d.inboxes.filter(x => x.sent >= 40 && x.bounced / x.sent >= .05), max = Math.max(1, ...d.inboxes.map(x => x.sent)); return d.inboxes.length ? { head: bad.length ? `${many(bad.length, "inbox needs", "inboxes need")} a rest` : "Inboxes are healthy", say: bad.length ? "Over 5% of its emails bounced. Grok is told to stop using it." : "Every inbox is under a 5% bounce rate.", cols: ["Sent", "Bounced"], rows: d.inboxes.map(x => ({ name: x.account, bar: x.sent / max, cells: [num(x.sent), rate(x.bounced / x.sent)], bad: bad.includes(x) })) } : { head: "Nothing yet", say: "No emails in this window." }; } },
  { key: "speed", label: "Time to answer", build: d => ({ head: d.answerMinutes === null ? "Nothing yet" : mins(d.answerMinutes), say: d.answerMinutes === null ? "Fills in once people start answering." : "is how long someone usually waits for you after they reply.", cols: ["Total"], rows: [{ name: "Dials", bar: 0, cells: [num(d.now.calls)] }, { name: "Meetings", bar: 0, cells: [num(d.now.meetings)] }] }) },
  { key: "bots", label: "Bots and posts", build: d => { const t = sum(d.runs, r => r.runs), f = sum(d.runs, r => r.failed), max = Math.max(1, ...d.runs.map(r => r.runs)); return { figure: t, show: num, say: `bot ${t === 1 ? "run" : "runs"} in ${d.days} days. ${f ? `${num(f)} failed.` : t ? "None failed." : ""}`, cols: ["Count", "Result"], rows: [...d.runs.map(r => ({ name: r.bot, bar: r.runs / max, cells: [num(r.runs), r.failed ? `${num(r.failed)} failed` : "All good"], bad: r.failed > 0 })), ...d.content.map(c => ({ name: `${plain(c.platform)} posts`, bar: 0, cells: [num(c.posts), c.measured ? many(c.leads, "lead") : "Not measured"] })), ...d.decisions.map(x => ({ name: JOBS.find(j => j.key === x.job)?.label ?? plain(x.job), bar: 0, cells: [num(x.approved + x.auto), x.edited ? `${num(x.edited)} edited` : "Sent as written"] }))] }; } },
];

/** One question at a time: a big answer, the reason under it, and the picture that proves it. */
function Numbers() {
  const asked = useSearchParams().get("report");
  const [days, setDays] = useState(30), [d, setD] = useState<NumbersView | null>(null), [error, setError] = useState(""), [key, setKey] = useState(REPORTS.some(r => r.key === asked) ? asked! : "collected");
  const flip = useRef<Flip.FlipState | null>(null);
  const load = useCallback(async (n: number) => {
    try { const r = await fetch(`/api/numbers/outreach?days=${n}`, { cache: "no-store" }); const j = await r.json().catch(() => ({})) as NumbersView & { error?: string }; if (!r.ok) throw new Error(j.error || "Couldn't load your numbers."); await readCovers(j.payments.map(p => p.cover)); setD(j); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Couldn't load your numbers."); }
  }, []);
  useEffect(() => { void load(days); }, [days, load]);
  const pickReport = (k: string) => { flip.current = !still() && document.querySelector(".nm-blk") ? Flip.getState(".nm-blk") : null; setKey(k); window.history.replaceState(null, "", "?report=" + k); };
  useEffect(() => { const s = flip.current; flip.current = null; if (s && document.querySelector(".nm-blk")) Flip.from(s, { targets: ".nm-blk", duration: 0.95, ease: "wipe", stagger: 0.03 }); }, [key]);
  const r = REPORTS.find(x => x.key === key)!, view = d ? r.build(d) : null;
  const bad = d ? [...d.health.accounts.map(a => `${a.account}: ${a.why.charAt(0).toLowerCase() + a.why.slice(1)}. Grok is told to stop using it.`), ...d.health.channels.map(c => `${CHANNEL[c]} is resting for 24 hours after a warning.`)] : [];
  const ready = (d?.readyForAuto ?? []).map(j => JOBS.find(x => x.key === j)?.label ?? j);
  return <div className="nm">
    <div className="cs-side">{view?.ranged !== false && <div role="radiogroup" aria-label="Time range">{RANGES.map(([n, l]) => <button key={n} type="button" role="radio" aria-checked={days === n} onClick={() => setDays(n)}>{l}</button>)}</div>}<Link href="/crm/funnel">Call report</Link><Link href="/crm/content">Content</Link></div>
    {error && <p className="cs-err" role="alert">{error} <button type="button" onClick={() => void load(days)}>Try again</button></p>}
    {d && view && <Answer key={key + d.days} view={view} d={d} report={key} />}
    {(bad.length > 0 || ready.length > 0) && <div className="nm-notes">{bad.map(b => <p key={b}>{b}</p>)}{ready.length > 0 && <p>You sent the last 20 without changing a word: {ready.join(", ")}. <Link href="/crm/bots">Set to Automatic</Link></p>}</div>}
    <nav className="nm-reps" aria-label="Reports">{REPORTS.map(x => <button key={x.key} type="button" aria-pressed={x.key === key} onClick={() => pickReport(x.key)}>{x.label}</button>)}</nav>
  </div>;
}
export default function NumbersPage() { return <Suspense><Numbers /></Suspense>; }

function Answer({ view, d, report }: { view: ReturnType<Report["build"]>; d: NumbersView; report: string }) {
  const ref = useRef<HTMLDivElement>(null), wide = report === "collected";
  useEnter(ref, el => {
    const h = el.querySelector("h1")!;
    if (view.figure !== undefined) { count(h, view.figure, view.show ?? num, { duration: wide ? 1.4 : 0.9 }); if (wide) gsap.fromTo(h, { fontStretch: "75%" }, { fontStretch: h.style.fontStretch || "75%", duration: 1.6, ease: "snap" }); }
    else rise(h);
    rise(el.querySelector(".nm-say"), { delay: 0.25 });
    if (wide) { el.querySelectorAll<HTMLElement>(".nm-wall .nm-blk").forEach((b, i) => gsap.from(b, { y: -innerHeight, duration: 0.5, ease: "power3.in", delay: 0.2 + Math.min(i, 14) * 0.09 })); }
    gsap.from(el.querySelectorAll(".nm-row"), { opacity: 0, y: 14, duration: 0.5, ease: "snap", stagger: 0.04, delay: 0.15 });
    gsap.from(el.querySelectorAll(".nm-bar i"), { scaleX: 0, transformOrigin: "0 50%", duration: 0.8, ease: "wipe", stagger: 0.04, delay: 0.2 });
  }, []);
  const text = view.figure !== undefined ? (view.show ?? num)(view.figure) : view.head ?? "";
  const share = d.goal.amount ? Math.min(1, sum(d.payments, p => p.amount) / d.goal.amount) : 0;
  return <div className={"nm-a" + (wide ? " is-wide" : "")} ref={ref}>
    <h1 className={"dx" + (view.figure === undefined ? " is-words" : "")} style={wide ? { fontStretch: `${Math.round(75 + share * 40)}%` } : undefined}>{text}</h1>
    <p className="nm-say">{view.say}</p>
    {wide ? <Wall d={d} /> : view.rows && <div className="nm-rows" role="table" style={{ "--n": view.cols!.length } as React.CSSProperties}>
      <div className="nm-row is-head" role="row"><span role="columnheader" /><span aria-hidden="true" />{view.cols!.map(c => <span key={c} role="columnheader">{c}</span>)}</div>
      {view.rows.map(x => <div key={x.name} className={"nm-row" + (x.dim ? " is-dim" : "") + (x.bad ? " is-bad" : "")} role="row"><b className="dx" role="cell">{x.name}</b><span className="nm-bar" aria-hidden="true">{report === "channels" ? <Paid d={d} channel={x.name} bar={x.bar} /> : x.bar > 0 && <i style={{ width: `${Math.max(1, x.bar * 100)}%` }} />}</span>{x.cells.map((c, i) => <span key={i} className="dx" role="cell">{c}</span>)}</div>)}
    </div>}
  </div>;
}

/** Each payment is a block as wide as the money, showing the site it paid for. What's left of the goal stays empty. */
function Wall({ d }: { d: NumbersView }) {
  const tints = useTints(d.payments.map(p => ({ key: p.id, name: p.name, cover: p.cover }))), total = sum(d.payments, p => p.amount), full = Math.max(d.goal.amount, total, 1), left = Math.max(0, d.goal.amount - total);
  const months = d.payments.reduce<{ m: string; at: number }[]>((a, p, i) => { const m = new Date(p.at).toLocaleDateString("en-US", { month: "long" }), at = sum(d.payments.slice(0, i), x => x.amount) / full * 100; return a.some(x => x.m === m) || (a.length && at - a[a.length - 1].at < 7) ? a : [...a, { m, at }]; }, []);
  return <div className="nm-wall" role="img" aria-label={`${usd(total)} collected of ${usd(d.goal.amount)}`}>
    {d.payments.map(p => <div key={p.id} className="nm-blk" data-flip-id={p.id} title={`${p.name}, ${usd(p.amount)}`} style={{ width: `${p.amount / full * 100}%`, ...paint(tints[p.id]), ...shot(p.cover) }}>{!p.cover && p.amount / full > .045 && <b className="dx">{num(p.amount)}</b>}</div>)}
    {left > 0 && <div className="nm-left"><b className="dx">{usd(left)} to go</b></div>}
    {months.map(m => <span key={m.m} className="nm-mon" style={{ left: `${m.at}%` }}>{m.m}</span>)}
  </div>;
}
function Paid({ d, channel, bar }: { d: NumbersView; channel: string; bar: number }) {
  const from = Date.now() - d.days * 86400000, all = d.payments.filter(p => p.channel && Date.parse(p.at) >= from), mine = all.filter(p => (CHANNEL[p.channel!] ?? "") === channel), tints = useTints(mine.map(p => ({ key: p.id, name: p.name, cover: p.cover })));
  const total = Math.max(1, sum(mine, p => p.amount));
  if (!mine.length) return bar > 0 ? <i style={{ width: `${Math.max(1, bar * 100)}%` }} /> : null;
  return <>{mine.map(p => <span key={p.id} className="nm-blk" data-flip-id={p.id} title={`${p.name}, ${usd(p.amount)}`} style={{ width: `${p.amount / total * bar * 100}%`, ...paint(tints[p.id]), ...shot(p.cover) }} />)}</>;
}
