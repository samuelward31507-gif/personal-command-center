"use client";

// Sam's side of the page a client keeps: copy it, see what they sent, move their changes along, ask them to approve, put it live.
import { useCallback, useEffect, useState } from "react";
import type { Setup, Where } from "@/lib/client-site";
import { I } from "../pro";
import { toast } from "../toast";

type F = { id: string; kind: string; name: string; mime: string; edit: string | null };
type Site = { launch: { at: string; visits: number; calls: number; counting: boolean; next: { step: string; due: string; now: boolean } | null; queued: boolean } | null; url: string; where: Where; openedAt: string | null; setup: Setup; setupDoneAt: string | null; siteUrl: string; reviewAskedAt: string | null; approvedAt: string | null; approvedBy: string; perMonth: number | null; files: F[]; edits: { id: string; body: string; status: "received" | "working" | "done"; at: string }[]; numbers: { counting: boolean; visits: number; calls: number; leads: number }; tag: string };
const plain = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }), denver = (s: string) => new Date(s).toLocaleDateString("en-CA", { timeZone: "America/Denver" });
const day = (s: string) => new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric" });

export function ClientSite({ lead, name, onLive, busy: moving }: { lead: string; name: string; onLive: () => void; busy: boolean }) {
  const [s, setS] = useState<Site | null>(null), [busy, setBusy] = useState(false), [ask, setAsk] = useState<string | null>(null), [more, setMore] = useState(false), [when, setWhen] = useState(false);
  const load = useCallback(async () => { const j = await fetch(`/api/client-site?lead=${lead}`, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<{ site: Site | null }> : null).catch(() => null); if (j) setS(j.site); }, [lead]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { void load(); }, [load]);
  if (!s) return null;
  const act = async (body: Record<string, unknown>, say = "") => { setBusy(true); const r = await fetch("/api/client-site", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead, ...body }) }).catch(() => null), j = await r?.json().catch(() => ({})) as { site?: Site; error?: string } | undefined; setBusy(false); if (!r?.ok || !j?.site) { toast(j?.error || "That didn't save. Try again.", { bad: true }); return false; } setS(j.site); if (say) toast(say); window.dispatchEvent(new Event("cinder:needs")); return true; };
  const copy = (t: string, say: string) => void navigator.clipboard.writeText(t).then(() => toast(say)).catch(() => toast("Copying is blocked. Open it and copy the address.", { bad: true }));
  const live = s.where === "live", d = s.setup, sent = s.files.filter(f => f.kind !== "edit"), open = s.edits.filter(e => e.status !== "done"), done = s.edits.filter(e => e.status === "done");
  const say = live ? "Their site is live" : s.where === "approved" ? `${s.approvedBy} approved it ${day(s.approvedAt!)}` : s.where === "review" ? `Waiting for them to approve it since ${day(s.reviewAskedAt!)}` : s.setupDoneAt ? `They sent everything ${day(s.setupDoneAt)}` : s.openedAt ? "They opened it but haven't finished" : "Not opened yet. Send it to them";
  const web = d.domain === "have" ? `They own ${d.domainName}${d.domainAt ? `, bought at ${d.domainAt}` : ""}` : d.domain === "get" ? `They'd like ${d.domainName}` : d.domain === "later" ? "Not sure yet, talk to them" : "", facts = ([["Phone", d.phone], ["Address", d.address], ["Hours", d.hours], ["Booking", d.booking], ["Menu", d.menu], ["Web address", web]] as const).filter(([, v]) => v);
  const pics = (list: F[]) => <div className="pcs-p">{list.map(f => <a key={f.id} href={`/api/my/file?id=${f.id}`} target="_blank" rel="noreferrer" title={f.name}>{f.mime.startsWith("image/")
    // eslint-disable-next-line @next/next/no-img-element -- the client's own upload
    ? <img src={`/api/my/file?id=${f.id}`} alt={f.name} loading="lazy" /> : <span><I n="doc" />{f.name}</span>}</a>)}</div>;
  return <section className="pcx pcs" aria-label="Their page">
    <div className="pcx-h"><div><b>Their page</b><span>{say}</span></div><a className="pbt" href={s.url} target="_blank" rel="noreferrer">Open</a><button type="button" className={"pbt" + (s.openedAt ? "" : " is-p")} onClick={() => copy(s.url, "Copied. Paste it to them.")}>Copy link</button></div>
    {s.launch && <dl className="pcs-l">
      <div><dt>Launched</dt><dd>{when ? <input type="date" autoFocus aria-label="Launch day" defaultValue={denver(s.launch.at)} max={denver(new Date().toISOString())} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") { e.currentTarget.value = denver(s.launch!.at); e.currentTarget.blur(); } }} onBlur={e => { const v = e.target.value; setWhen(false); if (v && v !== denver(s.launch!.at)) void act({ action: "launched", on: v }, "Launch day changed"); }} /> : <button type="button" onClick={() => setWhen(true)} title="Change the launch day">{plain(denver(s.launch.at))}</button>}</dd></div>
      <div><dt>Visits, 30 days</dt><dd>{s.launch.counting ? s.launch.visits.toLocaleString("en-US") : "Not counting"}</dd></div>
      <div><dt>Taps to call</dt><dd>{s.launch.counting ? s.launch.calls.toLocaleString("en-US") : "Not counting"}</dd></div>
      <div><dt>Next check-in</dt><dd>{s.launch.queued ? "Draft ready" : !s.launch.next ? "All done" : s.launch.next.now ? "Due now" : plain(s.launch.next.due)}</dd></div>
      <button type="button" className="pbt" onClick={() => copy(s.tag, "Copied. Paste it into their site's head.")}><I n="link" />Copy tracking line</button></dl>}
    {open.length > 0 && <div className="pcs-b"><h3>They asked for</h3><ul>{open.map(e => <li key={e.id}><p>{e.body}<time>{day(e.at)}</time></p>{pics(s.files.filter(f => f.edit === e.id))}<div>{e.status === "received" && <button type="button" className="pbt" disabled={busy} onClick={() => void act({ action: "edit", id: e.id, status: "working" }, "They can see you're on it")}>Working on it</button>}<button type="button" className="pbt is-p" disabled={busy} onClick={() => void act({ action: "edit", id: e.id, status: "done" }, "Marked done on their page")}>Done</button></div></li>)}</ul></div>}
    {(sent.length > 0 || facts.length > 0) && <div className="pcs-b"><h3>What they sent{!s.setupDoneAt && <small>Not finished</small>}</h3>{pics(sent)}{d.mockupPhotos && <p>Happy with the photos in the mockup.</p>}<dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>}
    <div className="pcs-f">
      {!live && s.where !== "approved" && (ask === null ? <button type="button" className="pbt" onClick={() => setAsk(s.siteUrl)}>{s.where === "review" ? "Ask again" : "Ask them to approve it"}</button> : <form onSubmit={async e => { e.preventDefault(); if (await act({ action: "review", url: ask }, `${name} can approve it now. Send them their link.`)) setAsk(null); }}><input autoFocus type="url" value={ask} onChange={e => setAsk(e.target.value)} placeholder="https:// the finished site" aria-label="Address of the finished site" /><button className="pbt is-p" disabled={busy || !ask.trim()}>Ask</button><button type="button" className="pbt" onClick={() => setAsk(null)}>Cancel</button></form>)}
      {s.where === "approved" && <button type="button" className="pbt is-p" disabled={moving} onClick={onLive}>It&apos;s live</button>}
      <button type="button" className="pbt" aria-expanded={more} onClick={() => setMore(!more)}>{more ? "Less" : "Settings"}</button></div>
    {more && <div className="pcs-s">
      <label><span>Changes a month on their plan</span><input key={String(s.perMonth)} type="number" min={0} max={100} defaultValue={s.perMonth ?? ""} placeholder="No limit" onBlur={e => { const n = e.target.value === "" ? null : Number(e.target.value); if (n !== s.perMonth) void act({ action: "limit", n }, "Saved"); }} /></label>
      <label><span>Their site&apos;s address</span><input key={s.siteUrl} type="url" defaultValue={s.siteUrl} placeholder="https://" onBlur={e => { const u = e.target.value.trim(); if (u && u !== s.siteUrl) void act({ action: "address", url: u }, "Saved"); }} /></label>
      <div><p>Add this line to their live site to count visits, calls, directions, bookings and forms.</p><button type="button" className="pbt" onClick={() => copy(s.tag, "Copied")}>Copy the line</button></div>
      <div><p>Sent the link to the wrong person? A new one turns the old one off.</p><button type="button" className="pbt" disabled={busy} onClick={() => { if (window.confirm(`Turn off ${name}'s link and make a new one?`)) void act({ action: "relink" }, "New link made. Copy it to them."); }}>New link</button></div>
      {done.length > 0 && <div className="is-w"><p>{done.length} change{done.length === 1 ? "" : "s"} finished. The last one: {done[0].body}</p></div>}
    </div>}
  </section>;
}
