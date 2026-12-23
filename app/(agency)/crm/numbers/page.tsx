"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { JOBS } from "@/lib/bots";
import type { NumbersView } from "@/lib/numbers-view";
import type { Group } from "@/lib/numbers";
import "./numbers.css";

const CHANNEL: Record<string, string> = { email: "Email", instagram: "Instagram", facebook: "Facebook", facebook_group: "Facebook groups", tiktok: "TikTok", linkedin: "LinkedIn", text: "Text", other: "Other" };
const RANGES = [[7, "7 days"], [30, "30 days"], [90, "90 days"]] as const;
const num = (v: number) => v.toLocaleString("en-US");
const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
const rate = (v: number | null) => v === null ? "–" : v > 0 && v < 0.1 ? (v * 100).toFixed(1) + "%" : Math.round(v * 100) + "%";
const hour = (h: number) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
const mins = (m: number) => m < 60 ? `${m} min` : m < 2880 ? `${(m / 60).toFixed(m < 600 ? 1 : 0).replace(/\.0$/, "")} hours` : `${Math.round(m / 1440)} days`;
const DAYS = ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], STEP = ["", "First message", "First follow-up", "Second follow-up", "Later messages"];

/** Every number, on one page: money first, then what caused it. */
export default function NumbersPage() {
  const [days, setDays] = useState(30);
  const [d, setD] = useState<NumbersView | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async (n: number) => {
    try { const r = await fetch(`/api/numbers/outreach?days=${n}`, { cache: "no-store" }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Couldn't load your numbers."); setD(j); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Couldn't load your numbers."); }
  }, []);
  useEffect(() => { void load(days); }, [days, load]);

  return <div className="nx">
    <header><h1>Numbers</h1><div className="nx-range" role="radiogroup" aria-label="Time range">{RANGES.map(([n, l]) => <button key={n} type="button" role="radio" aria-checked={days === n} onClick={() => setDays(n)}>{l}</button>)}</div></header>
    {error && <p className="nx-err" role="alert">{error} <button type="button" onClick={() => void load(days)}>Try again</button></p>}
    {!d ? !error && <div className="nx-skel" aria-busy="true" /> : <Body d={d} />}
  </div>;
}

function Body({ d }: { d: NumbersView }) {
  const bad = [...d.health.accounts.map(a => `${a.account}: ${a.why.charAt(0).toLowerCase() + a.why.slice(1)}. Grok is told to stop using it.`), ...d.health.channels.map(c => `${CHANNEL[c]} is resting for 24 hours after a warning.`)];
  const ready = d.readyForAuto.map(j => JOBS.find(x => x.key === j)?.label ?? j);
  const total = d.funnel[0].n, max = Math.max(1, ...d.daily.map(x => x.sent));
  return <>
    {bad.map(b => <p key={b} className="nx-note bad">{b}</p>)}
    {ready.length > 0 && <p className="nx-note">You sent the last 20 without changing a word: {ready.join(", ")}. <Link href="/crm/bots">Set to Automatic</Link></p>}
    <dl className="nx-top">
      <Big label="Money in" value={usd(d.now.cash)} now={d.now.cash} before={d.before.cash} show={usd} lead />
      <Big label="Monthly income" value={usd(d.monthly)} />
      <Big label="New clients" value={num(d.now.won)} now={d.now.won} before={d.before.won} />
      <Big label="Mockups wanted" value={num(d.now.leads)} now={d.now.leads} before={d.before.leads} />
      <Big label="Replies" value={num(d.now.replies)} now={d.now.replies} before={d.before.replies} />
      <Big label="Messages sent" value={num(d.now.sent)} now={d.now.sent} before={d.before.sent} />
    </dl>

    <section><h2>First message to paid</h2><p className="nx-sub">People first messaged in the last {d.days} days, and how far they&apos;ve gotten.</p>
      {total === 0 ? <Empty>This fills in when Grok reports its first messages.</Empty> : <ol className="nx-funnel">{d.funnel.map((s, i) => <li key={s.label}><span>{s.label}</span><i><b style={{ width: `${Math.max(s.n ? 0.6 : 0, s.n / total * 100)}%` }} /></i><strong>{num(s.n)}</strong><em>{i ? rate(s.ofPrevious) : ""}</em></li>)}</ol>}
    </section>

    <section><h2>Messages each day</h2>
      <div className="nx-days" role="img" aria-label={`Messages sent per day, highest ${max}`}>{d.daily.map(x => <i key={x.day} tabIndex={-1} data-tip={`${new Date(x.day + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}: ${x.sent} sent, ${x.replies} replied`}><b style={{ height: `${x.sent / max * 100}%` }} />{x.replies > 0 && <u>{x.replies}</u>}</i>)}</div>
      <div className="nx-axis"><span>{new Date(d.daily[0].day + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span><span>Bars are messages sent. The number on top is replies.</span><span>Today</span></div>
    </section>

    <Groups title="Where it comes from" first="Channel" rows={d.channels.map(c => ({ ...c, name: CHANNEL[c.name] ?? c.name }))} empty="No messages in this window yet." />
    <Groups title="Which first message works" first="Version" rows={d.versions} sub={d.verdict.say} winner={d.verdict.winner} empty="Grok labels each version it sends, and they get compared here." />
    <Groups title="Which shops answer" first="Type of shop" rows={d.niches} empty="Shows up once leads have a type." />

    <div className="nx-two">
      <section><h2>Best time to send</h2><p className="nx-sub">Share of messages that got a reply, by the hour they went out.</p><Rates rows={d.hours.map(h => ({ name: hour(h.at), ...h }))} /></section>
      <div>
        <section><h2>By day</h2><Rates rows={d.weekdays.map(h => ({ name: DAYS[h.at], ...h }))} /></section>
        <section><h2>By follow-up</h2><Rates rows={d.steps.map(h => ({ name: STEP[h.at], ...h }))} /></section>
      </div>
    </div>

    <div className="nx-two">
      <section><h2>Inbox health</h2>{d.inboxes.length ? <div className="nx-scroll"><table><thead><tr><th>Inbox</th><th>Sent</th><th>Bounced</th></tr></thead><tbody>{d.inboxes.map(x => <tr key={x.account}><td>{x.account}</td><td>{num(x.sent)}</td><td className={x.sent >= 40 && x.bounced / x.sent >= .05 ? "bad" : ""}>{rate(x.bounced / x.sent)}</td></tr>)}</tbody></table></div> : <Empty>No emails in this window.</Empty>}</section>
      <section><h2>Your calls</h2><ul className="nx-facts"><li>Dials<b>{num(d.now.calls)}</b></li><li>Meetings<b>{num(d.now.meetings)}</b></li><li>Usual time to answer a reply<b>{d.answerMinutes === null ? "–" : mins(d.answerMinutes)}</b></li></ul><Link className="nx-more" href="/crm/funnel">Open the call report</Link></section>
    </div>

    <div className="nx-two">
      <section><h2>Drafts you checked</h2><p className="nx-sub">After 20 in a row with no changes, a job is ready for Automatic.</p>{d.decisions.length ? <div className="nx-scroll"><table><thead><tr><th>Message</th><th>On its own</th><th>You sent</th><th>Edited</th><th>Skipped</th><th>In a row</th></tr></thead><tbody>{d.decisions.map(x => <tr key={x.job}><td>{JOBS.find(j => j.key === x.job)?.label ?? x.job}</td><td>{num(x.auto)}</td><td>{num(x.approved)}</td><td>{num(x.edited)}</td><td>{num(x.skipped)}</td><td>{num(x.streak)}</td></tr>)}</tbody></table></div> : <Empty>Nothing to check yet.</Empty>}</section>
      <section><h2>Bot runs</h2>{d.runs.length ? <div className="nx-scroll"><table><thead><tr><th>Bot</th><th>Runs</th><th>Failed</th><th>Last run</th></tr></thead><tbody>{d.runs.map(x => <tr key={x.bot}><td>{x.bot}</td><td>{num(x.runs)}</td><td className={x.failed ? "bad" : ""}>{num(x.failed)}</td><td>{new Date(x.last).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</td></tr>)}</tbody></table></div> : <Empty>No runs in this window.</Empty>}</section>
    </div>

    <section><h2>Posts</h2>{d.content.length ? <div className="nx-scroll"><table><thead><tr><th>Where</th><th>Posts</th><th>Views</th><th>Comments</th><th>Leads</th></tr></thead><tbody>{d.content.map(x => <tr key={x.platform}><td className="cap">{x.platform}</td><td>{num(x.posts)}</td><td>{x.measured ? num(x.views) : "–"}</td><td>{x.measured ? num(x.comments) : "–"}</td><td>{x.measured ? num(x.leads) : "–"}</td></tr>)}</tbody></table></div> : <Empty>Nothing marked as posted in this window.</Empty>}</section>
  </>;
}

function Big({ label, value, now, before, show = num, lead }: { label: string; value: string; now?: number; before?: number; show?: (v: number) => string; lead?: boolean }) {
  return <div className={lead ? "lead" : ""}><dt>{label}</dt><dd>{value}</dd><small className={now === undefined || !before ? "" : now > before ? "up" : now < before! ? "down" : ""}>{now === undefined || !before ? "" : now === before ? "Same as before" : `${now > before ? "Up" : "Down"} from ${show(before)}`}</small></div>;
}
function Empty({ children }: { children: React.ReactNode }) { return <p className="nx-empty">{children}</p>; }
function Groups({ title, first, rows, sub, winner, empty }: { title: string; first: string; rows: Group[]; sub?: string; winner?: string | null; empty: string }) {
  return <section><h2>{title}</h2>{sub && rows.length > 0 && <p className="nx-sub">{sub}</p>}
    {rows.length ? <div className="nx-scroll"><table className="wide"><thead><tr><th>{first}</th><th>People</th><th>Replied</th><th>Reply rate</th><th>Mockups</th><th>Clients</th><th>Money</th></tr></thead>
      <tbody>{rows.map(r => <tr key={r.name}><td>{r.name}{winner === r.name && <mark>Winning</mark>}</td><td>{num(r.people)}</td><td>{num(r.replied)}</td><td>{rate(r.rate)}</td><td>{num(r.leads)}</td><td>{num(r.won)}</td><td>{r.cash ? usd(r.cash) : "–"}</td></tr>)}</tbody></table></div> : <Empty>{empty}</Empty>}</section>;
}
/** Rates from under 20 messages are shown faded, because one reply would swing them. */
function Rates({ rows }: { rows: { name: string; sent: number; replies: number }[] }) {
  if (!rows.length) return <Empty>Not enough messages yet.</Empty>;
  const max = Math.max(0.01, ...rows.filter(r => r.sent >= 20).map(r => r.replies / r.sent));
  return <ul className="nx-rates">{rows.map(r => { const v = r.sent ? r.replies / r.sent : 0, thin = r.sent < 20; return <li key={r.name} className={thin ? "thin" : ""}><span>{r.name}</span><i><b style={{ width: `${thin ? 0 : Math.min(100, v / max * 100)}%` }} /></i><strong>{thin ? "Too few" : rate(v)}</strong><em>{num(r.sent)} sent</em></li>; })}</ul>;
}
