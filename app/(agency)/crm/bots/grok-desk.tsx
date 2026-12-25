"use client";
import Link from "next/link";
import { pull } from "../kept";
import { useCallback, useEffect, useState } from "react";

type Job = { id: string; ask: string; status: "open" | "working" | "done" | "failed"; bot: string; result: string; url: string; at: string; contact_id?: string | null; business?: string | null };
type Desk = { jobs: Job[]; link: { state: "off" | "ok" | "quiet" | "broken"; say: string }; instant: boolean };
type Guard = { holds: { id: string; business: string }[]; versions: { version: string; channel: string; people: number; answered: number; interested: number; tookUsForACustomer: number; stopped: boolean }[]; stopped: boolean };
const SAY = { open: "Waiting for Grok", working: "Working on it", done: "Done", failed: "Couldn't do it" };
const post = (url: string, body: unknown) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);

/** Sam's side of the link: hand Grok a job, take people off its list, see which messages work, stop everything. */
export function GrokDesk({ part }: { part: "ask" | "rules" }) {
  const [desk, setDesk] = useState<Desk | null>(null), [guard, setGuard] = useState<Guard | null>(null);
  const [ask, setAsk] = useState(""), [mine, setMine] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const load = useCallback(async () => {
    const [a, b] = await Promise.all([part === "ask" ? "/api/bots/jobs" : "", part === "rules" ? "/api/bots/holds" : ""].map(u => !u ? null : pull(u, "bots").then(r => (r.ok ? r.json() : null)).catch(() => null)));
    if (a) setDesk(a);
    if (b) setGuard(b);
    if (!a && !b) setError("Couldn't load your Grok jobs. Refresh to try again.");
  }, [part]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { void load(); const t = setInterval(() => { if (document.visibilityState === "visible") void load(); }, 20_000); return () => clearInterval(t); }, [load]);
  const act = async (url: string, body: unknown) => {
    setBusy(true); setError("");
    const r = await post(url, body), j = await r?.json().catch(() => ({}));
    setBusy(false);
    if (!r?.ok) { setError(j?.error || "That didn't save. Try again."); return false; }
    await load(); return true;
  };
  const stop = () => { if (!guard) return; if (!guard.stopped && !window.confirm("Stop every automatic send, from Grok and the CRM? Nothing goes out until you turn it back on.")) return; void act("/api/sequences", { key: "all", enabled: guard.stopped }); };
  return <section className={"gk is-" + part} aria-label={part === "ask" ? "Give Grok a job" : "Your rules"}>
    {part === "ask" && <form className="gk-ask" onSubmit={async e => { e.preventDefault(); if (ask.trim() && await act("/api/bots/jobs", { ask })) setAsk(""); }}>
      <textarea value={ask} rows={2} maxLength={2000} aria-label="Give Grok a job" placeholder="Give Grok a job" onChange={e => setAsk(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
      <button type="submit" disabled={busy || !ask.trim()}>Give it to Grok</button></form>}
    {error && <p className="cs-err" role="alert">{error}</p>}
    {desk && <p className={"gk-link is-" + desk.link.state} role="status">{desk.link.say}{desk.link.state !== "off" && !desk.instant ? " It picks up new jobs on its next check." : ""}</p>}
    {desk && desk.jobs.length > 0 && <ul className="gk-jobs">{desk.jobs.map(j => <li key={j.id} className={"is-" + j.status}><b>{j.ask}</b><span>{SAY[j.status]}{j.bot && j.status !== "open" ? `, ${j.bot}` : ""}{j.contact_id && j.business && <>, <Link href={`/crm/client/${j.contact_id}`}>{j.business}</Link></>}</span>
      {j.result && <p>{j.result}{j.url && <> <a href={j.url} target="_blank" rel="noopener noreferrer">Open it</a></>}</p>}
      {(j.status === "open" || j.status === "working") && <button type="button" disabled={busy} onClick={() => void act("/api/bots/jobs", { cancel: j.id })}>Cancel</button>}</li>)}</ul>}
    {guard && <div className="gk-two">
      <div><h2 className="dx">You&apos;re handling</h2><p>No bot can message these people.</p>
        <form className="gk-add" onSubmit={async e => { e.preventDefault(); if (mine.trim() && await act("/api/bots/holds", { business: mine })) setMine(""); }}><input value={mine} aria-label="Business you're handling" placeholder="Business name" maxLength={160} onChange={e => setMine(e.target.value)} /><button type="submit" disabled={busy || !mine.trim()}>Add</button></form>
        <ul>{guard.holds.map(h => <li key={h.id}><span>{h.business}</span><button type="button" disabled={busy} onClick={() => { if (window.confirm(`Let the bots message ${h.business} again?`)) void act("/api/bots/holds", { release: h.id }); }}>Let go</button></li>)}</ul></div>
      <div><h2 className="dx">First messages</h2><p>One stops by itself after 150 people and no answer.</p>
        {guard.versions.length ? <ul>{guard.versions.map(v => <li key={v.version + v.channel}><span>{v.version.replace(/[-_]/g, " ")}<small>{v.stopped ? "Stopped. Nobody answered." : v.tookUsForACustomer ? `${v.tookUsForACustomer} thought you were a customer` : v.channel.replace("_", " ")}</small></span><em>{v.answered} of {v.people} answered</em></li>)}</ul> : <p>Nothing sent yet.</p>}</div>
    </div>}
    {guard && <button type="button" className={"gk-stop" + (guard.stopped ? " is-off" : "")} disabled={busy} onClick={stop}>{guard.stopped ? "Everything is stopped. Turn it back on" : "Stop all sending"}</button>}
  </section>;
}
