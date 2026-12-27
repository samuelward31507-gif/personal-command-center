"use client";

// Sam's side of a client's site: the site itself, its numbers, what they asked for and sent, and the page they keep.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { Setup, Where } from "@/lib/client-site";
import { sslDays, type LaunchItem } from "@/lib/client-care";
import { I, Pill, Sec } from "../pro";
import { Checklist } from "../client-success/checklist";
import { toast } from "../toast";

type F = { id: string; kind: string; name: string; mime: string; edit: string | null };
export type Site = { id: string; care: { launch: LaunchItem[]; block: string; missing: string[]; check: { at: string; up: boolean; ms: number | null; ssl: string | null; form: string; problem: string } | null }; launch: { at: string; visits: number; calls: number; counting: boolean; next: { step: string; due: string; now: boolean } | null; queued: boolean } | null; url: string; where: Where; openedAt: string | null; setup: Setup; setupDoneAt: string | null; siteUrl: string; reviewAskedAt: string | null; approvedAt: string | null; approvedBy: string; perMonth: number | null; files: F[]; edits: { id: string; body: string; status: "received" | "working" | "done"; at: string }[]; numbers: { counting: boolean; visits: number; calls: number; leads: number }; tag: string };
const plain = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }), denver = (s: string) => new Date(s).toLocaleDateString("en-CA", { timeZone: "America/Denver" });
const day = (s: string) => new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric" });

export type SiteHook = { s: Site | null; busy: boolean; care: (body: Record<string, unknown>) => Promise<void>; act: (body: Record<string, unknown>, say?: string) => Promise<boolean> };
/** Loads the client's site once for the whole record. `on` is off until there's something to load. */
export function useSite(lead: string, on: boolean): SiteHook {
  const [s, setS] = useState<Site | null>(null), [busy, setBusy] = useState(false);
  const load = useCallback(async () => { if (!on) return; const j = await fetch(`/api/client-site?lead=${lead}`, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<{ site: Site | null }> : null).catch(() => null); if (j) setS(j.site); }, [lead, on]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { void load(); }, [load]);
  const act = async (body: Record<string, unknown>, say = "") => { setBusy(true); const r = await fetch("/api/client-site", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead, ...body }) }).catch(() => null), j = await r?.json().catch(() => ({})) as { site?: Site; error?: string } | undefined; setBusy(false); if (!r?.ok || !j?.site) { toast(j?.error || "That didn't save. Try again.", { bad: true }); return false; } setS(j.site); if (say) toast(say); window.dispatchEvent(new Event("cinder:needs")); return true; };
  const care = async (body: Record<string, unknown>) => { setBusy(true); const r = await fetch("/api/client-care", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ site: s?.id, ...body }) }).catch(() => null), j = await r?.json().catch(() => null) as { say?: string; error?: string } | null; if (!r?.ok) toast(j?.error || "That didn't work. Try again.", { bad: true }); else if (j?.say) toast(j.say); await load(); setBusy(false); };
  return { s, busy, act, care };
}
export const copyText = (t: string, say: string) => void navigator.clipboard.writeText(t).then(() => toast(say)).catch(() => toast("Copying is blocked. Open it and copy the address.", { bad: true }));
export const hostOf = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** The site itself on one line. */
export const SiteBar = ({ url, tag }: { url: string; tag?: string }) => <div className="lb"><I n="globe" /><b title={url}>{hostOf(url)}</b><a className="pbt" href={url} target="_blank" rel="noreferrer">Open</a><button type="button" className="pbt" onClick={() => copyText(url, "Site link copied")}>Copy link</button>{tag && <button type="button" className="pbt" title="Goes in the site's head. Counts visits, calls, bookings and forms." onClick={() => copyText(tag, "Tracking line copied")}>Copy tracking line</button>}</div>;

/** What happened since launch, as cells of the record's strip. */
export function launchCells({ s, act }: SiteHook, ownership: ReactNode | null): [string, ReactNode][] {
  const l = s?.launch; if (!l) return [];
  return [["Launched", <Launched key="d" at={l.at} onSet={v => void act({ action: "launched", on: v }, "Launch day changed")} />], ["30d visits", l.counting ? l.visits.toLocaleString("en-US") : <i>Not tracked</i>], ["Taps to call", l.counting ? l.calls.toLocaleString("en-US") : <i>Not tracked</i>], ...(ownership ? [["Ownership", ownership] as [string, ReactNode]] : []), ["Next check-in", l.queued ? "Draft ready" : !l.next ? "All done" : l.next.now ? "Due now" : plain(l.next.due)]];
}
function Launched({ at, onSet }: { at: string; onSet: (v: string) => void }) {
  const [when, setWhen] = useState(false), was = denver(at);
  return when ? <input type="date" autoFocus aria-label="Launch day" defaultValue={was} max={denver(new Date().toISOString())} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") { e.currentTarget.value = was; e.currentTarget.blur(); } }} onBlur={e => { const v = e.target.value; setWhen(false); if (v && v !== was) onSet(v); }} /> : <button type="button" onClick={() => setWhen(true)} title="Change the launch day">{plain(was)}</button>;
}

/** Before launch: what has to be true. After: the last time anyone looked at it. */
export function Launch({ site }: { site: SiteHook }) {
  const { s, busy, care } = site; if (!s) return null; const c = s.care, k = c.check, n = c.launch.filter(i => i.ok).length;
  if (s.where === "live") return <Sec title="Watchdog" say={k ? k.problem || "Up and working" : s.siteUrl ? "Not checked yet" : "Add the site address below"} act={<button type="button" className="pbt" disabled={busy || !s.siteUrl} onClick={() => void care({ action: "watch" })}>{busy ? "Checking" : "Check now"}</button>}>{k && <dl className="kv">{([["Site", k.up ? <Pill key="u" k="open">Up</Pill> : <Pill key="d" k="hot">Down</Pill>], ["Response", k.ms === null ? "None" : `${k.ms.toLocaleString("en-US")} ms`], ["Certificate", k.ssl ? `${sslDays(k.ssl)} days left` : "None found"], ["Form", k.form === "ok" ? "Working" : k.form === "bad" ? "Broken" : k.form === "none" ? "No form" : "Can't be checked from outside"], ["Checked", new Date(k.at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })]] as [string, ReactNode][]).map(([t, v]) => <div key={t}><dt>{t}</dt><dd>{v}</dd></div>)}</dl>}</Sec>;
  return <Sec title="Launch checklist" say={`${n} of ${c.launch.length}${c.missing.length ? `. Still needs ${c.missing.join(", ").toLowerCase()}` : ""}`} act={<button type="button" className="pbt" disabled={busy || !s.siteUrl} title={s.siteUrl ? undefined : "Add the site address first"} onClick={() => void care({ action: "launch" })}>{busy ? "Checking" : "Run checks"}</button>}><Checklist items={c.launch} busy={busy} onTick={(item, ok) => void care({ action: "tick", item, ok })} /></Sec>;
}
/** What they asked for, what they sent, their private page, and the few things Sam can set. */
export function Requests({ site, name, onLive, moving }: { site: SiteHook; name: string; onLive: () => void; moving: boolean }) {
  const { s, busy, act } = site, [ask, setAsk] = useState<string | null>(null);
  if (!s) return null;
  const live = s.where === "live", d = s.setup, sent = s.files.filter(f => f.kind !== "edit"), open = s.edits.filter(e => e.status !== "done"), done = s.edits.filter(e => e.status === "done");
  const say = live ? "" : s.where === "approved" ? `${s.approvedBy} approved it ${day(s.approvedAt!)}` : s.where === "review" ? `Waiting on their approval since ${day(s.reviewAskedAt!)}` : s.setupDoneAt ? `They sent everything ${day(s.setupDoneAt)}` : s.openedAt ? "Opened, not finished" : "Not opened yet";
  const web = d.domain === "have" ? `They own ${d.domainName}${d.domainAt ? `, bought at ${d.domainAt}` : ""}` : d.domain === "get" ? `They'd like ${d.domainName}` : d.domain === "later" ? "Not sure yet" : "", facts = ([["Phone", d.phone], ["Address", d.address], ["Hours", d.hours], ["Booking", d.booking], ["Menu", d.menu], ["Web address", web], ["Photos", d.mockupPhotos ? "Keep the mockup's" : ""]] as const).filter(([, v]) => v);
  const pics = (list: F[]) => <div className="pcs-p">{list.map(f => <a key={f.id} href={`/api/my/file?id=${f.id}`} target="_blank" rel="noreferrer" title={f.name}>{f.mime.startsWith("image/")
    // eslint-disable-next-line @next/next/no-img-element -- the client's own upload
    ? <img src={`/api/my/file?id=${f.id}`} alt={f.name} loading="lazy" /> : <span><I n="doc" />{f.name}</span>}</a>)}</div>;
  return <>
    <Sec title="Client requests" say={open.length ? `${open.length} open` : done.length ? `${done.length} done` : "None open"}>
      {open.length > 0 && <ul className="rq">{open.map(e => <li key={e.id}><p>{e.body}<time>{day(e.at)}</time></p>{pics(s.files.filter(f => f.edit === e.id))}<div>{e.status === "received" && <button type="button" className="pbt" disabled={busy} onClick={() => void act({ action: "edit", id: e.id, status: "working" }, "They can see you're on it")}>Working on it</button>}<button type="button" className="pbt is-p" disabled={busy} onClick={() => void act({ action: "edit", id: e.id, status: "done" }, "Marked done on their page")}>Done</button></div></li>)}</ul>}
      {!open.length && done.length > 0 && <p className="ds-t">Last: {done[0].body}</p>}
    </Sec>
    {(sent.length > 0 || facts.length > 0) && <Sec title="What they sent" say={s.setupDoneAt ? day(s.setupDoneAt) : "Not finished"}>{pics(sent)}<dl className="kv">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></Sec>}
    <Sec title="Client page" say={say} act={<><a className="pbt" href={s.url} target="_blank" rel="noreferrer">Open page</a><button type="button" className={"pbt" + (s.openedAt || live ? "" : " is-p")} onClick={() => copyText(s.url, "Their private page link copied")}>Copy page link</button></>}>
      {!live && <div className="ds-f">{s.where !== "approved" && (ask === null ? <button type="button" className="pbt" onClick={() => setAsk(s.siteUrl)}>{s.where === "review" ? "Ask again" : "Ask them to approve it"}</button> : <form onSubmit={async e => { e.preventDefault(); if (await act({ action: "review", url: ask }, `${name} can approve it now. Send them their link.`)) setAsk(null); }}><input autoFocus type="url" value={ask} onChange={e => setAsk(e.target.value)} placeholder="https:// the finished site" aria-label="Address of the finished site" /><button className="pbt is-p" disabled={busy || !ask.trim()}>Ask</button><button type="button" className="pbt" onClick={() => setAsk(null)}>Cancel</button></form>)}
        {s.where === "approved" && <button type="button" className="pbt is-p" disabled={moving || !!s.care.block} title={s.care.block || undefined} onClick={onLive}>It&apos;s live</button>}</div>}
      <dl className="kv is-set">
        <div><dt>Site address</dt><dd><input key={s.siteUrl} type="url" aria-label="Site address" defaultValue={s.siteUrl} placeholder="https://" onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }} onBlur={e => { const u = e.target.value.trim(); if (u && u !== s.siteUrl) void act({ action: "address", url: u }, "Saved"); }} /></dd></div>
        <div><dt>Changes a month</dt><dd><input key={String(s.perMonth)} type="number" min={0} max={100} aria-label="Changes a month" defaultValue={s.perMonth ?? ""} placeholder="No limit" onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }} onBlur={e => { const n = e.target.value === "" ? null : Number(e.target.value); if (n !== s.perMonth) void act({ action: "limit", n }, "Saved"); }} /></dd></div>
        <div><dt>Page link</dt><dd><button type="button" className="pbt" disabled={busy} title="Turns the old link off" onClick={() => { if (window.confirm(`Turn off ${name}'s link and make a new one?`)) void act({ action: "relink" }, "New link made. Copy it to them."); }}>Replace link</button></dd></div>
      </dl>
    </Sec>
  </>;
}
