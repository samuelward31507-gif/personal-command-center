"use client";

// Today: everyone waiting on Sam, what's on the calendar, and what the bots got done, in one list. Click a line and it opens beside the list.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { buildStack, type Job, type StackLead, type StackMeeting, type StackThread } from "@/lib/today-stack";
import { Thread, type Detail } from "../messages/thread";
import { useSearchParams } from "next/navigation";
import { pull, useKept } from "../kept";
import { openInspector, useShell } from "../shell-data";
import { daysLeftLine, OWN_AFTER } from "@/lib/ownership";
import { isMove, MoveList, Moves } from "./moves";
import { toast } from "../toast";
import { Badge, Film, I, Pill, Split, Stage, stageName, isClient, Th, useRows } from "../pro";

type Feed = { type: string; bot: string; title: string; note: string; at: string };
type Data = { jobs: Job[]; threads: Record<string, StackThread & { channel: string; needs: boolean }>; leads: Record<string, StackLead & { website_price?: string | null; mockup_video?: string }>; meetings: StackMeeting[]; feed: Feed[]; sent: number; replies: number };
const get = async <T,>(url: string): Promise<T | null> => { try { const r = await pull(url, "today"); return r.ok ? await r.json() as T : null; } catch { return null; } };
const day = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const tidy = (s: string) => /^[a-z0-9_]+$/i.test(s) && s.includes("_") ? (s.charAt(0).toUpperCase() + s.slice(1)).replace(/_/g, " ") : s;
const short = (s: string) => s.replace(/ min ago$/, "m").replace(/ hr ago$/, "h").replace(/ days? ago$/, "d").replace("Just now", "now").replace(/^Today, /, "").replace(/^Quiet (\d+) days$/, "$1d");

/** What a homepage is waiting on, in a few words. */
const DO: Record<string, string> = { booked: "Start it", in_progress: "Finish and send it", sent: "Ask what they think", approved: "Send the agreement" };

export function Today({ onReport }: { onReport: () => void }) {
  const [d, setD] = useKept<Data | null>("today", null), [failed, setFailed] = useState(false), [open, setOpen] = useState<string | null>(null);
  const load = useCallback(async () => {
    const now = new Date(), start = new Date(now), end = new Date(now); start.setHours(0, 0, 0, 0); end.setHours(23, 59, 59, 999); const next = new Date(start); next.setDate(next.getDate() + 1);
    const [t, m, c, b] = await Promise.all([get<{ threads: (StackThread & { channel: string; needs: boolean })[]; full: Record<string, Pick<StackThread, "events" | "messages" | "lead">> }>("/api/bots/threads?go=1"), get<{ leads: StackLead[] }>("/api/mockups"),
      get<{ events: StackMeeting[] }>(`/api/calendar-events?from=${day(start)}&to=${day(next)}&fromAt=${encodeURIComponent(start.toISOString())}&toAt=${encodeURIComponent(end.toISOString())}`), get<{ feed: Feed[]; days: { sent: number; replies: number }[] }>("/api/bots")]);
    if (!t && !m) { setFailed(true); return; }
    const full = (t?.threads ?? []).slice(0, 12).map(x => ({ ...x, ...(t?.full[x.k] ?? { events: [], messages: [], lead: null }) }));
    const meetings = (c?.events ?? []).filter(e => e.status !== "cancelled" && Date.parse(e.startsAt) >= start.getTime() && Date.parse(e.startsAt) <= end.getTime()).sort((x, y) => Date.parse(x.startsAt) - Date.parse(y.startsAt)), last = b?.days?.[b.days.length - 1];
    setFailed(false);
    setD({ jobs: buildStack(full, m?.leads ?? [], [], Date.now(), 14), threads: Object.fromEntries(full.map(x => ["t" + x.k, x])), leads: Object.fromEntries((m?.leads ?? []).map(l => ["l" + l.id, l])), meetings, feed: b?.feed ?? [], sent: last?.sent ?? 0, replies: last?.replies ?? 0 });
  }, []);
  useEffect(() => { void load(); const t = setInterval(() => { if (document.visibilityState === "visible" && !(document.activeElement instanceof HTMLTextAreaElement)) void load(); }, 60_000); return () => clearInterval(t); }, [load]);
  // On a wide screen the first person is already open, so there's never an empty half.
  useEffect(() => { if (d && open === null && innerWidth > 1100 && d.jobs[0]) setOpen(d.jobs[0].key); }, [d]); // eslint-disable-line react-hooks/exhaustive-deps
  const shell = useShell(), q = useSearchParams().get("view"), view = isMove(q) ? q : null;
  const people = d?.jobs.filter(j => !d.leads[j.key] || d.leads[j.key].asks) ?? [], homes = d?.jobs.filter(j => d.leads[j.key] && !d.leads[j.key].asks) ?? [];
  const ref = useRows(!!d, "", true), job = d?.jobs.find(j => j.key === open) ?? null, meet = d?.meetings.find(m => "m" + m.id === open) ?? null;
  const close = useCallback(() => setOpen(""), []);
  const done = async (say = "") => {
    if (!d) return; const i = d.jobs.findIndex(j => j.key === open), next = d.jobs[i + 1] ?? d.jobs[i - 1];
    if (say) toast(say); setOpen(next && innerWidth > 767 ? next.key : ""); window.dispatchEvent(new Event("cinder:needs")); await load();
  };

  return <Split onClose={close} label="Details" panel={view ? null : job && d ? <JobPanel key={job.key} job={job} d={d} onClose={close} onDone={done} /> : meet ? <Meeting m={meet} onClose={close} /> : null}>
    <div className="phd"><Badge n="today" /><h1>Today</h1><span>{new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</span><button type="button" className="pbt r" onClick={onReport}>Day report</button>{(d?.jobs.length ?? 0) > 0 && <Link className="pbt is-p" href="/crm/run">Go through them</Link>}</div>
    <div className="pbody" ref={ref} aria-busy={!d}>
      <Moves d={shell} view={view} />
      {view && <MoveList d={shell} view={view} />}
      {!view && failed && <p className="cs-err pin">Couldn&apos;t load today. <button type="button" onClick={() => void load()}>Try again</button></p>}
      {!view && d && <>
        {(shell?.asks.length ?? 0) > 0 && <><h2 className="pgh">Automations need your answer<span>{shell!.asks.length}</span></h2>{shell!.asks.map(a => <Link key={a.id} className="prow is-feed" href={`/crm/automations?flow=${a.flow}&run=${a.id}`}><Th biz /><b>{a.name}</b><span className="t">{a.label}</span><Pill k="hot">Answer</Pill><time /></Link>)}</>}
        {(shell?.pins.length ?? 0) > 0 && <><h2 className="pgh">Sitting too long<span>{shell!.pins.length}</span></h2>{shell!.pins.map(p => <button key={p.leadId} type="button" className="prow is-feed" onClick={() => openInspector({ contact: p.contactId, lead: p.leadId, name: p.name })}><Th /><b>{p.name}</b><span className="t">{DO[p.stage] ?? stageName(p.stage)}</span><Pill k="hot">{p.days} {p.days === 1 ? "day" : "days"}</Pill><time /></button>)}</>}
        {(shell?.care.failing.length ?? 0) > 0 && <><h2 className="pgh">Client sites to check<span>{shell!.care.failing.length}</span></h2>{shell!.care.failing.map(x => <Link key={x.leadId} className="prow is-feed" href="/crm/client-success?view=watchdog"><Th biz /><b>{x.name}</b><span className="t">{x.problem}</span><Pill k="hot">Check it</Pill><time /></Link>)}</>}
        {(shell?.care.notices.length ?? 0) > 0 && <><h2 className="pgh">Just in from clients<span>{shell!.care.notices.length}</span></h2>{shell!.care.notices.map(x => <Link key={x.id} className="prow is-feed" href={x.contactId ? `/crm/client/${x.contactId}` : "/crm/client-success"}><Th biz /><b>{x.name}</b><span className="t">{x.kind === "assets" ? `${x.title.slice(x.name.length + 1).replace(/^./, c => c.toUpperCase())}. ${x.detail}` : x.title}</span><Pill k="hot">New</Pill><time /></Link>)}</>}
        {(shell?.care.late.length ?? 0) > 0 && <><h2 className="pgh">Changes past 24 hours<span>{shell!.care.late.length}</span></h2>{shell!.care.late.map(x => <Link key={x.id} className="prow is-feed" href="/crm/client-success?view=changes"><Th biz /><b>{x.name}</b><span className="t">{x.body}</span><Pill k="hot">{x.say}</Pill><time /></Link>)}</>}
        {/* A failed payment on a $0 deal is a clock: 10 days, then their 12 months start over. */}
        {(shell?.grace.length ?? 0) > 0 && <><h2 className="pgh">Payment failed<span>{shell!.grace.length}</span></h2>{shell!.grace.map(g => <button key={g.leadId} type="button" className="prow is-feed" onClick={() => openInspector({ contact: g.contactId, lead: g.leadId, name: g.name })}>
          <Th biz /><b>{g.name}</b><span className="t">Month {g.months} of {OWN_AFTER}. Fix it by {new Date(g.until).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/Denver" })}</span><Pill k="hot">{daysLeftLine(g.daysLeft)}</Pill><time /></button>)}</>}
        <h2 className="pgh">Needs you<span>{d.jobs.length || ""}</span></h2>
        {d.jobs.length === 0 && <p className="pin pnone">Nobody&apos;s waiting on you. <Link href="/crm/call">Start calling</Link></p>}
        {people.map(j => <button key={j.key} type="button" data-row className="prow is-feed" aria-current={open === j.key} onClick={() => setOpen(j.key)}>
          <Th name={j.name} biz={isClient(d.threads[j.key]?.lead?.stage ?? d.leads[j.key]?.stage)} /><b>{j.name}</b><span className="t">{j.said || j.head}</span><Pill k={d.leads[j.key]?.asks || j.draft ? "open" : "hot"}>{d.leads[j.key]?.asks ? "Change" : j.draft ? "Draft ready" : "Wrote back"}</Pill><time>{short(j.when)}</time></button>)}
        {homes.map(j => { const l = d.leads[j.key]; return <button key={j.key} type="button" data-row className="prow is-feed is-home" aria-current={open === j.key} onClick={() => setOpen(j.key)}>
          <Th name={j.name} biz={isClient(l.stage)} /><b>{j.name}</b><span className="t">{DO[l.stage] ?? stageName(l.stage)}</span><Stage s={l.stage} /><time>{/^(now|\d+[mhd])$/.test(short(j.when)) ? short(j.when) : ""}</time></button>; })}
        <h2 className="pgh">On the calendar<span>{d.meetings.length || ""}</span></h2>
        {d.meetings.length === 0 && <p className="pin pnone">Nothing booked today.</p>}
        {d.meetings.map(m => <button key={m.id} type="button" data-row className="prow is-feed" aria-current={open === "m" + m.id} onClick={() => setOpen("m" + m.id)}><Th icon={m.type === "call" || m.contactId ? "phone" : "cal"} /><b>{m.contactCompany || m.contactName || m.title}</b><span className="t">{m.title}</span><span /><time>{clock(m.startsAt)}</time></button>)}
        <h2 className="pgh">Done for you<span>{d.feed.length + d.sent + d.replies || 0}</span></h2>
        {/* What went out and came back today shows even when no bot has written a report about it. */}
        {d.sent > 0 && <Link href="/crm/bots" data-row className="prow is-feed is-dim"><Th icon="up" /><b>{d.sent.toLocaleString("en-US")} {d.sent === 1 ? "message" : "messages"} sent</b><span className="t">Sent for you today</span><span /><time /></Link>}
        {d.replies > 0 && <Link href="/crm/messages" data-row className="prow is-feed is-dim"><Th icon="chat" /><b>{d.replies.toLocaleString("en-US")} wrote back</b><span className="t">{d.replies === 1 ? "One business replied today" : `${d.replies.toLocaleString("en-US")} businesses replied today`}</span><span /><time /></Link>}
        {d.feed.length + d.sent + d.replies === 0 && <p className="pin pnone">The bots haven&apos;t reported anything yet.</p>}
        {d.feed.slice(0, 20).map((f, i) => <Link key={i} href="/crm/bots" data-row className={"prow is-feed is-dim" + (f.type === "failed" || f.type === "warning" ? " is-bad" : "")}><Th icon={f.type === "failed" || f.type === "warning" ? "warn" : "ok"} /><b>{tidy(f.title)}</b><span className="t">{f.note}</span><span className="k">{f.bot}</span><time>{Date.now() - Date.parse(f.at) < 72_000_000 ? clock(f.at) : new Date(f.at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</time></Link>)}
      </>}
    </div>
  </Split>;
}

function JobPanel({ job, d, onClose, onDone }: { job: Job; d: Data; onClose: () => void; onDone: (say?: string) => Promise<void> }) {
  const t = d.threads[job.key], l = d.leads[job.key], lead = t?.lead ?? null, stage = l?.stage ?? lead?.stage, link = job.copy || lead?.mockup_link || "", [busy, setBusy] = useState(false), [err, setErr] = useState(""), [copied, setCopied] = useState(false);
  const act = async () => {
    const m = job.main; if (!m || busy) return; setBusy(true); setErr("");
    const r = await fetch(m.do === "sent" ? "/api/mockups" : "/api/bots/threads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(m.do === "sent" ? { action: "move", id: m.id, stage: "sent" } : { action: "handled", key: m.id }) }).catch(() => null), j = await r?.json().catch(() => ({}));
    setBusy(false); if (!r?.ok) { setErr(j?.error || "That didn't save. Try again."); return; }
    await onDone(m.do === "sent" ? "Marked as sent" : "Done");
  };
  return <>
    <div className="phd"><button type="button" className="pib is-back" aria-label="Back" onClick={onClose}><I n="back" /></button><span className="cr">Today</span><b>{job.name}</b>{(l?.contact_id || (t && /^[0-9a-f-]{36}$/.test(t.k))) && <Link className="pbt r" href={`/crm/client/${l?.contact_id ?? t!.k}`}>Open page</Link>}<button type="button" className="pib is-x" aria-label="Close" onClick={onClose}><I n="x" /></button></div>
    <div className="pbody">
      <div className="pdoc"><h2>{job.name}</h2><div className="ppr">{stage && <Stage s={stage} />}{l?.website_price && <span><I n="money" />${Number(l.website_price).toLocaleString("en-US")}</span>}<span><I n="clock" />{job.when}</span></div>
        {job.cover && <a className="pshot" href={link || undefined} target="_blank" rel="noreferrer"><Film cover={job.cover} video={l?.mockup_video} alt={`${job.name}'s homepage`} play /><span><I n="link" />Homepage mockup</span></a>}
        {!t && <p className="pnote">{job.said}</p>}</div>
      {t && <Thread detail={t as unknown as Detail} thread={t} onDone={() => onDone()} />}
    </div>
    {!t && <div className="pcomp"><p><b>{job.head}</b></p>{err && <p className="cs-err" role="alert">{err}</p>}<footer>{job.copy && <button type="button" className="pbt" onClick={() => void navigator.clipboard.writeText(job.copy!).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => {})}>{copied ? "Copied" : "Copy link"}</button>}{job.open && (job.open.href.startsWith("/") ? <Link className={"pbt" + (job.main ? "" : " is-p")} href={job.open.href}>{job.open.label}</Link> : <a className={"pbt" + (job.main ? "" : " is-p")} href={job.open.href} target="_blank" rel="noreferrer">{job.open.label}</a>)}{job.main && <button type="button" className="pbt is-p r" disabled={busy} onClick={() => void act()}>{busy ? "Saving" : job.main.label}</button>}</footer></div>}
  </>;
}

function Meeting({ m, onClose }: { m: StackMeeting; onClose: () => void }) {
  const who = m.contactCompany || m.contactName || m.title, href = m.dealId ? `/crm/deals/${m.dealId}` : m.contactId ? `/crm/client/${m.contactId}` : "/crm/calendar";
  return <><div className="phd"><button type="button" className="pib is-back" aria-label="Back" onClick={onClose}><I n="back" /></button><span className="cr">Calendar</span><b>{who}</b><button type="button" className="pib is-x r" aria-label="Close" onClick={onClose}><I n="x" /></button></div>
    <div className="pbody"><div className="pdoc"><h2>{who}</h2><div className="ppr"><span><I n="clock" />{clock(m.startsAt)}</span>{m.contactName && m.contactName !== who && <span><I n="people" />{m.contactName}</span>}</div><p className="pnote">{m.title}</p></div></div>
    <div className="pcomp"><footer><Link className="pbt" href="/crm/calendar">Open calendar</Link><Link className="pbt is-p r" href={href}>{m.contactId || m.dealId ? "Open their record" : "Open"}</Link></footer></div></>;
}
