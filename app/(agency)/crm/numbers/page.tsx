"use client";

import { keep, peek, pull, useKept } from "../kept";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { JOBS } from "@/lib/bots";
import type { NumbersView } from "@/lib/numbers-view";
import type { Group } from "@/lib/numbers";
import { ENOUGH_REPLIES, sendHour, tooFew } from "@/lib/send-time";
import { count, still } from "../motion";
import { I, Th } from "../pro";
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
  // One client or two replies is a story, not a pattern. Below three it only says what happened.
  const sure = !!best && (money ? best.won >= 3 : best.replied >= 3);
  return { head: sure ? winner({ ...best, name: label(best.name) }, money) : best?.cash ? `${label(best.name)} brought in ${usd(best.cash)}` : "Too early to say",
    say: best && (best.cash || best.rate) ? `${label(best.name)}: ${many(best.people, "person", "people")} messaged, ${many(best.replied, "reply", "replies")}${best.cash ? `, ${usd(best.cash)} in` : ""}.${extra}` : `Give each one 20 people first.${extra}`,
    cols: ["People", "Replied", "Clients", "Money"], rows: rows.map(r => ({ name: label(r.name), bar: money ? r.cash / top : r.people >= 20 ? (r.rate ?? 0) / topRate : 0, cells: [num(r.people), r.people >= 20 ? rate(r.rate) : "–", num(r.won), usd(r.cash)], dim: r.people < 20 && !r.cash })) };
};
const rates = (rows: { name: string; sent: number; replies: number }[], head: (n: string) => string, empty: string) => {
  const ok = rows.filter(r => r.sent >= 20), best = [...ok].sort((a, b) => b.replies / b.sent - a.replies / a.sent)[0], max = best ? best.replies / best.sent : 0;
  if (!rows.length) return { head: "Nothing yet", say: empty };
  return { head: best && max ? head(best.name) : "Too early to say", say: best && max ? `${rate(max)} of ${num(best.sent)} messages got an answer. Anything under 20 messages is faded, since one reply would swing it.` : "Needs at least 20 messages in a row to be fair.", cols: ["Messages", "Answered"], rows: rows.map(r => ({ name: r.name, bar: r.sent >= 20 && max ? r.replies / r.sent / max : 0, cells: [num(r.sent), r.sent >= 20 ? rate(r.replies / r.sent) : "–"], dim: r.sent < 20 })) };
};

const REPORTS: Report[] = [
  { key: "collected", label: "Collected", build: d => { const total = sum(d.payments, p => p.amount), left = Math.max(0, d.goal.amount - total), by = new Date(d.goal.by + "T12:00:00"), days = Math.round((by.getTime() - new Date().setHours(12, 0, 0, 0)) / 86400000);
    return { figure: total, show: usd, ranged: false, say: total >= d.goal.amount ? `You passed your ${usd(d.goal.amount)} goal.` : days < 0 ? `Your ${usd(d.goal.amount)} goal ended ${by.toLocaleDateString("en-US", { month: "long", day: "numeric" })}, ${usd(left)} short.` : `${usd(left)} to go by ${by.toLocaleDateString("en-US", { month: "long", day: "numeric" })}. That's ${days < 1 ? "today" : many(days, "day")}.` }; } },
  { key: "month", label: "Overview", build: d => ({ figure: d.now.sent, show: num, say: `total messages sent in ${d.days} days, follow-ups included, so this is higher than the people count.${change(d.now.sent, d.before.sent, d.days)}`, cols: ["Now", "Before"], rows: ([["Total replies", d.now.replies, d.before.replies], ["Mockups wanted", d.now.leads, d.before.leads], ["New clients", d.now.won, d.before.won], ["Money in", d.now.cash, d.before.cash], ["Dials", d.now.calls, d.before.calls], ["Meetings", d.now.meetings, d.before.meetings]] as [string, number, number][]).map(([name, a, b]) => ({ name, bar: Math.max(a, b) ? a / Math.max(a, b) : 0, cells: name === "Money in" ? [usd(a), usd(b)] : [num(a), num(b)] })) }) },
  { key: "channels", label: "Channels", build: d => groupReport(d.channels, n => CHANNEL[n] ?? plain(n), (r, m) => m ? `${r.name} pays best` : `${r.name} answers most`, "Fills in when Grok reports its first messages.") },
  { key: "funnel", label: "First message to paid", build: d => { const t = d.funnel[0].n, end = d.funnel[d.funnel.length - 1]; return t ? { figure: end.n, show: num, say: `of ${many(t, "person", "people")} first messaged in the last ${d.days} days became ${end.n === 1 ? "a client" : "clients"}.`, cols: ["People", "Of the last step"], rows: d.funnel.map((s, i) => ({ name: s.label, bar: s.n / t, cells: [num(s.n), i ? rate(s.ofPrevious) : ""] })) } : { head: "Nothing yet", say: "Fills in when Grok reports its first messages." }; } },
  { key: "versions", label: "Best message", build: d => ({ ...groupReport(d.versions, plain, r => r.name, "Grok labels each version it sends, and they get compared here."), ...(d.versions.length ? { head: d.verdict.winner ? plain(d.verdict.winner) : "No winner yet", say: d.verdict.say } : {}) }) },
  { key: "shops", label: "Types of shop", build: d => groupReport(d.niches, plain, (r, m) => r.name.endsWith("s") ? `${r.name} ${m ? "pay best" : "answer most"}` : `${r.name} ${m ? "pays best" : "answers most"}`, "Shows up once your leads have a type.") },
  { key: "time", label: "Best time", build: d => { const h = sendHour(d.hours); return { ...rates(d.hours.map(x => ({ name: hour(x.at), ...x })), n => n, "Fills in when Grok reports its first messages."), ...(d.hours.length ? h.at === null ? { head: "Too early to say", say: h.why } : { head: `Send at ${hour(h.at)}`, say: h.why } : {}) }; } },
  { key: "day", label: "Best day", build: d => { const got = sum(d.weekdays, x => x.replies); return { ...rates(d.weekdays.map(h => ({ name: DAYS[h.at], ...h })), n => `${n}s win`, "Fills in when Grok reports its first messages."), ...(d.weekdays.length && got < ENOUGH_REPLIES ? { head: "Too early to say", say: tooFew(got) } : {}) }; } },
  { key: "follow", label: "Follow-ups", build: d => { const t = sum(d.steps, s => s.replies), later = sum(d.steps.filter(s => s.at > 1), s => s.replies), max = Math.max(1, ...d.steps.map(s => s.replies)); return t ? { figure: Math.round(later / t * 100), show: n => Math.round(n) + "%", say: "of your replies came after the first message. This counts messages, so one person can be in here twice.", cols: ["Sent", "Answered"], rows: d.steps.map(s => ({ name: STEP[s.at], bar: s.replies / max, cells: [num(s.sent), num(s.replies)] })) } : { head: "Nothing yet", say: "Fills in once people start answering." }; } },
  { key: "inbox", label: "Inbox health", build: d => { const bad = d.inboxes.filter(x => x.sent >= 40 && x.bounced / x.sent >= .05), max = Math.max(1, ...d.inboxes.map(x => x.sent)); return d.inboxes.length ? { head: bad.length ? `${many(bad.length, "inbox needs", "inboxes need")} a rest` : "Inboxes are healthy", say: bad.length ? "Over 5% of its emails bounced. Grok is told to stop using it." : "Every inbox is under a 5% bounce rate.", cols: ["Sent", "Bounced"], rows: d.inboxes.map(x => ({ name: x.account, bar: x.sent / max, cells: [num(x.sent), rate(x.bounced / x.sent)], bad: bad.includes(x) })) } : { head: "Nothing yet", say: "No emails in this window." }; } },
  { key: "speed", label: "Time to answer", build: d => ({ head: d.answerMinutes === null ? "Nothing yet" : mins(d.answerMinutes), say: d.answerMinutes === null ? "Fills in once people start answering." : "is how long someone usually waits for you after they reply.", cols: ["Total"], rows: [{ name: "Dials", bar: 0, cells: [num(d.now.calls)] }, { name: "Meetings", bar: 0, cells: [num(d.now.meetings)] }] }) },
  { key: "bots", label: "Bots and posts", build: d => { const t = sum(d.runs, r => r.runs), f = sum(d.runs, r => r.failed), max = Math.max(1, ...d.runs.map(r => r.runs)); return { figure: t, show: num, say: `bot ${t === 1 ? "run" : "runs"} in ${d.days} days. ${f ? `${num(f)} failed.` : t ? "None failed." : ""}`, cols: ["Count", "Result"], rows: [...d.runs.map(r => ({ name: r.bot, bar: r.runs / max, cells: [num(r.runs), r.failed ? `${num(r.failed)} failed` : "All good"], bad: r.failed > 0 })), ...d.content.map(c => ({ name: `${plain(c.platform)} posts`, bar: 0, cells: [num(c.posts), c.measured ? many(c.leads, "lead") : "Not measured"] })), ...d.decisions.map(x => ({ name: JOBS.find(j => j.key === x.job)?.label ?? plain(x.job), bar: 0, cells: [num(x.approved + x.auto), x.edited ? `${num(x.edited)} edited` : "Sent as written"] }))] }; } },
];

/** Every report on one page: the answer, one line of why, and the rows behind it. */
export default function NumbersPage() {
  const [days, setDays] = useKept("numbers.days", 30), [d, setD] = useKept<NumbersView | null>("numbers", null), [error, setError] = useState("");
  const load = useCallback(async (n: number) => {
    try { const r = await pull(`/api/numbers/outreach?days=${n}`, "numbers"); const j = await r.json().catch(() => ({})) as NumbersView & { error?: string }; if (!r.ok) throw new Error(j.error || "Couldn't load your numbers."); setD(j); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Couldn't load your numbers."); }
  }, []);
  useEffect(() => { void load(days); }, [days, load]);
  useEffect(() => { if (!d) return; const k = new URLSearchParams(window.location.search).get("report"); if (k) document.getElementById("r-" + k)?.scrollIntoView(); }, [d === null]); // eslint-disable-line react-hooks/exhaustive-deps
  const bad = d ? [...d.health.accounts.map(a => `${a.account}: ${a.why.charAt(0).toLowerCase() + a.why.slice(1)}. Grok is told to stop using it.`), ...d.health.channels.map(c => `${CHANNEL[c]} is resting for 24 hours after a warning.`)] : [];
  const ready = (d?.readyForAuto ?? []).map(j => JOBS.find(x => x.key === j)?.label ?? j);
  return <div className="pg0">
    <div className="phd"><h1>Numbers</h1><div className="pseg" role="group" aria-label="Time range">{RANGES.map(([n, l]) => <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)}>{l}</button>)}</div><Link className="pbt r hide-s" href="/crm/funnel">Call report</Link><Link className="pbt hide-s" href="/crm/content">Content</Link></div>
    <div className="pbody" aria-busy={!d}>
      {error && <p className="cs-err pin" role="alert">{error} <button type="button" onClick={() => void load(days)}>Try again</button></p>}
      {(bad.length > 0 || ready.length > 0) && <div className="palert">{bad.map(b => <p key={b}><I n="warn" />{b}</p>)}{ready.length > 0 && <p><I n="ok" /><span>You sent the last 20 without changing a word: {ready.join(", ")}. <Link href="/crm/bots">Set to Automatic</Link></span></p>}</div>}
      {d && <Story d={d} />}
      {d && <div className="pnm">{["channels", "shops"].map(k => <Block key={k} r={REPORTS.find(x => x.key === k)!} d={d} />)}<Collected d={d} />{["month", "versions", "time", "day", "follow", "speed", "inbox", "bots"].map(k => <Block key={k} r={REPORTS.find(x => x.key === k)!} d={d} />)}</div>}
    </div>
  </div>;
}

function Block({ r, d }: { r: Report; d: NumbersView }) {
  const v = r.build(d), rows = v.rows ?? [], head = v.figure !== undefined ? (v.show ?? num)(v.figure) : v.head ?? "";
  return <section id={"r-" + r.key} className={rows.length ? "" : "is-empty"}><h2>{r.label}</h2><p className="big">{head}</p><p className="say">{v.say}</p>
    {rows.length > 0 && <table><thead><tr><th />{v.cols!.map(c => <th key={c}>{c}</th>)}</tr></thead><tbody>{rows.map(x => <tr key={x.name} className={(x.dim ? "is-dim" : "") + (x.bad ? " is-bad" : "") + (x.bar > 0 && x.bar === Math.max(...rows.map(y => y.bar)) ? " is-top" : "")}><td><span>{x.name}</span>{x.bar > 0 && <i style={{ "--w": Math.max(0.02, x.bar) } as React.CSSProperties} />}</td>{x.cells.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table>}
  </section>;
}

/** A figure that climbs to its value when it arrives or changes. */
function Climb({ n, id }: { n: number; id: string }) { const el = useRef<HTMLElement>(null); const was = useRef(peek<number>("climb." + id) ?? n); useEffect(() => { const from = was.current; was.current = n; keep("climb." + id, n); if (from === n || still()) return; count(el.current, n, num, { duration: 0.7 }, from); }, [n, id]); return <b ref={el}>{num(n)}</b>; }

/** The whole business in one line, then every day behind it. */
function Story({ d }: { d: NumbersView }) {
  const ppl = d.funnel[0].n, back = d.funnel[1].n, w = d.deals, live = d.daily.findIndex(x => x.sent || x.replies), daily = d.daily.slice(live < 0 ? 0 : Math.min(live, Math.max(0, d.daily.length - 14))), top = Math.max(1, ...daily.map(x => x.sent)), [at, setAt] = useState<number | null>(null), pick = at === null ? null : daily[at];
  const when = (day: string) => new Date(day + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const steps: [string, number, string][] = [["People messaged", ppl, ""], ["People who replied", back, ppl ? rate(back / ppl) : ""], ["Wanted a homepage", w.wanted, ""], ["Got it", w.got, ""], ["Said yes", w.yes, ""], ["Paid", w.paid, ""]];
  return <section className="pstory" id="r-funnel" aria-label="From first message to paid">
    <ol>{steps.map(([label, n, note], i) => <li key={label} className={n ? "" : "is-zero"}><Climb n={n} id={label} /><span title={label}>{label}{note && <em>{note}</em>}</span>{i < 5 && <I n="next" />}</li>)}</ol>
    <p className="pstory-n">Each person counts once here, however many messages they got.</p>
    <div className={"pdays is-still"} role="img" aria-label={`Messages sent each day for ${daily.length} days. The busiest day had ${num(top)}.`} onPointerLeave={() => setAt(null)}>{daily.map((x, i) => <span key={x.day} className={at === i ? "is-at" : ""} onPointerEnter={() => setAt(i)}><i style={{ height: `${x.sent ? Math.max(3, x.sent / top * 100) : 0}%`, animationDelay: `${i * 22}ms` }} />{x.replies > 0 && <u />}</span>)}</div>
    <p className="pdays-l"><span>{when(daily[0]?.day ?? "2026-01-01")}</span><span>{pick ? <><b>{when(pick.day)}</b> {many(pick.sent, "message")} sent, {num(pick.replies)} wrote back</> : <><u />Someone wrote back</>}</span><span>Today</span></p>
  </section>;
}

/** Money in, drawn as steps climbing toward the goal. */
function Collected({ d }: { d: NumbersView }) {
  const r = REPORTS[0].build(d), line = useRef<SVGPathElement>(null), pays = [...d.payments].sort((a, b) => Date.parse(String(a.at)) - Date.parse(String(b.at))), end = new Date(d.goal.by + "T23:59:59").getTime(), now = Date.now();
  const first = pays.length ? Date.parse(String(pays[0].at)) : now - 90 * 86400000, a = Math.min(first - 5 * 86400000, now - 60 * 86400000), b = Math.max(end, now), w = 640, h = 150, top = Math.max(d.goal.amount, sum(pays, p => p.amount), 1), X = (t: number) => (t - a) / (b - a) * w, Y = (v: number) => h - v / top * h;
  const steps = pays.reduce<{ d: string; t: number }>((s, p) => ({ t: s.t + p.amount, d: s.d + `H${X(Date.parse(String(p.at))).toFixed(1)}V${Y(s.t + p.amount).toFixed(1)}` }), { d: `M0 ${h}`, t: 0 }), path = steps.d + `H${X(Math.min(now, b)).toFixed(1)}`;
  const months: Date[] = []; for (let m = new Date(new Date(a).getFullYear(), new Date(a).getMonth() + 1, 1); m.getTime() < b; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) months.push(m);
  useEffect(() => { const el = line.current; if (el && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) el.animate([{ strokeDasharray: "1", strokeDashoffset: "1" }, { strokeDasharray: "1", strokeDashoffset: "0" }], { duration: 900, easing: "cubic-bezier(.22,1,.36,1)" }); }, []);
  return <section id="r-collected" className="is-money"><h2>Collected</h2><p className="big">{usd(steps.t)}</p><p className="say">{r.say}</p>
    <svg viewBox={`0 0 ${w} ${h + 20}`} role="img" aria-label={`${usd(steps.t)} collected toward ${usd(d.goal.amount)}`}>{[0, .5].map(k => <path key={k} d={`M0 ${h * k}H${w}`} stroke="rgb(255 255 255 / .06)" />)}<path d={`M0 ${h}L${X(end)} ${Y(d.goal.amount)}`} stroke="#71717a" strokeDasharray="2 5" fill="none" /><path ref={line} d={path} pathLength={1} stroke="#f4f4f5" strokeWidth="1.600" fill="none" /><circle cx={X(Math.min(now, b))} cy={Y(steps.t)} r="3" fill="#f4f4f5" />{months.slice(-4).map(m => <text key={m.toISOString()} x={X(m.getTime())} y={h + 17}>{m.toLocaleDateString("en-US", { month: "short" })}</text>)}</svg>
    {pays.length > 0 && <div className="ppays">{[...pays].reverse().slice(0, 6).map((p, i) => <div key={i} className="prow"><Th name={p.name} cover={p.cover} /><b>{p.name}</b><time>{new Date(String(p.at)).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</time><span className="e">{usd(p.amount)}</span></div>)}</div>}
  </section>;
}
