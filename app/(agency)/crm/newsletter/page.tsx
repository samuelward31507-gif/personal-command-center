"use client";

// The newsletter: write an issue and see exactly what lands, who gets it, what goes out by itself, and what happened after.
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useRouter, useSearchParams } from "next/navigation";
import { emailHtml, issueProblem, type ListKey } from "@/lib/newsletter";
import type { Issue, NewsletterData } from "@/lib/newsletter-db";
import { I, Pill, Split, Th, type Tone } from "../pro";
import { toast } from "../toast";
import "./newsletter.css";

type Data = NewsletterData & { address: string; from: string; testTo: string; ready: boolean };
type Row = Data["issues"][number];
type Act = (body: Record<string, unknown>, quiet?: boolean) => Promise<Record<string, unknown> | null>;
const day = (s: string | null) => (s ? new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""), when = (s: string) => new Date(s).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }), some = (n: number, one: string, many = one + "s") => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
const STATE: Record<string, [Tone, string]> = { draft: ["plain", "Draft"], scheduled: ["open", "Scheduled"], sending: ["open", "Sending"], sent: ["hot", "Sent"], check: ["hot", "Check Resend"] };

export default function NewsletterPage() {
  const q = useSearchParams(), view = q.get("view") ?? "issues", open = q.get("issue"), [d, setD] = useState<Data | null>(null), [err, setErr] = useState("");
  const load = useCallback(async () => { const r = await fetch("/api/newsletter", { cache: "no-store" }).catch(() => null), j = await r?.json().catch(() => null) as Data & { error?: string } | null; if (!r?.ok || !j) { setErr(j?.error || "Couldn't load the newsletter."); return; } setErr(""); setD(j); }, []);
  useEffect(() => { void load(); }, [load]); // eslint-disable-line react-hooks/set-state-in-effect -- loads from the server
  const act: Act = useCallback(async (body, quiet) => { const r = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null), j = await r?.json().catch(() => null) as Record<string, unknown> | null; if (!r?.ok) { toast(String(j?.error ?? "That didn't work. Try again."), { bad: true }); return null; } if (!quiet) { if (j?.say) toast(String(j.say)); await load(); } return j; }, [load]);
  if (!d) return <div className="pg0"><div className="phd"><h1>Newsletter</h1></div><div className="pbody" aria-busy={!err}>{err && <p className="cs-err pin" role="alert">{err} <button type="button" onClick={() => void load()}>Try again</button></p>}</div></div>;
  const editing = open ? d.issues.find(i => i.id === open) : undefined;
  if (view === "issues" && editing) return <Composer key={editing.id} issue={editing} d={d} act={act} reload={load} />;
  if (view === "subscribers") return <People d={d} act={act} />;
  if (view === "lists") return <Lists d={d} />;
  if (view === "drips") return <Drips d={d} act={act} />;
  if (view === "analytics") return <Analytics d={d} />;
  return <Issues d={d} act={act} />;
}

/** What's missing before anything can go out. Only shows when something is. */
function Missing({ d }: { d: Data }) {
  const no = [!d.ready && "RESEND_API_KEY isn't set, so nothing can send", !d.address && "Your mailing address isn't in Settings. Every newsletter has to show one", d.stopped && "You stopped all sending. Turn it back on in Bots"].filter(Boolean) as string[];
  return no.length ? <div className="nl-miss" role="note">{no.map(x => <p key={x}><I n="warn" />{x}.</p>)}</div> : null;
}

function Issues({ d, act }: { d: Data; act: Act }) {
  const router = useRouter(), [busy, setBusy] = useState(false), go = (id: string) => router.push(`/crm/newsletter?issue=${id}`);
  const make = async () => { setBusy(true); const j = await act({ action: "save", list: "weekly_ai", title: "New issue", subject: "", preview: "", body: "" }); setBusy(false); if (j?.id) go(String(j.id)); };
  const groups: [string, Row[]][] = [["Look at these", d.issues.filter(i => i.status === "check")], ["Scheduled", d.issues.filter(i => i.status === "scheduled" || i.status === "sending")], ["Drafts", d.issues.filter(i => i.status === "draft")], ["Sent", d.issues.filter(i => i.status === "sent")]];
  const says = (i: Row) => i.status === "check" ? "Resend didn't answer, so it may have gone out" : i.status === "scheduled" && i.scheduledAt ? when(i.scheduledAt) : i.status === "sent" ? `${some(i.people, "person", "people")}, ${i.stats.opened ?? 0} opened` : i.subject || "No subject yet";
  return <div className="pg0"><div className="phd"><h1>Issues</h1><button type="button" className="pbt is-p r" disabled={busy} onClick={() => void make()}><I n="plus" />New issue</button></div><div className="pbody"><Missing d={d} />
    {groups.filter(([, x]) => x.length).map(([title, list]) => <section key={title} aria-label={title}><h2 className="pgh">{title}<span>{list.length}</span></h2>{list.map(i => <button key={i.id} type="button" className="prow is-move" onClick={() => go(i.id)}><span className="pth is-ic"><I n="news" /></span><b>{i.title || i.subject || "Untitled"}</b><Pill k={STATE[i.status][0]}>{i.status === "draft" ? d.lists.find(l => l.key === i.list)?.name : STATE[i.status][1]}</Pill><span className="t">{says(i)}</span><time>{day(i.sentAt ?? i.updatedAt)}</time></button>)}</section>)}
    {!d.issues.length && <p className="pin pnone">No issues yet.</p>}
  </div></div>;
}

function Composer({ issue, d, act, reload }: { issue: Row; d: Data; act: Act; reload: () => Promise<void> }) {
  const router = useRouter(), locked = issue.status !== "draft", [m, setM] = useState({ list: issue.list, title: issue.title, subject: issue.subject, preview: issue.preview, body: issue.body }), [state, setState] = useState<"saved" | "saving" | "edited" | "failed">("saved"), [phone, setPhone] = useState(false), [tab, setTab] = useState<"write" | "see">("write"), [ask, setAsk] = useState(false), [busy, setBusy] = useState("");
  const now = useRef(m), dirty = useRef(false), line = useRef<Promise<boolean>>(Promise.resolve(true));
  // One save at a time, always with the newest words, so a slow one can't land on top of a later one.
  const flush = useCallback(() => (line.current = line.current.then(async () => { if (!dirty.current) return true; dirty.current = false; setState("saving"); const j = await act({ action: "save", id: issue.id, ...now.current }, true); if (!j) { dirty.current = true; setState("failed"); return false; } setState(dirty.current ? "edited" : "saved"); return true; })), [act, issue.id]);
  useEffect(() => { if (state !== "edited") return; const t = setTimeout(() => void flush(), 700); return () => clearTimeout(t); }, [state, m, flush]);
  useEffect(() => { const bye = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault(); }; window.addEventListener("beforeunload", bye); return () => { window.removeEventListener("beforeunload", bye); if (dirty.current) void flush().then(() => reload()); else void reload(); }; }, [flush, reload]);
  const set = (x: Partial<typeof m>) => { const next = { ...now.current, ...x }; now.current = next; dirty.current = true; setM(next); setState("edited"); };
  const html = useMemo(() => emailHtml({ subject: m.subject || "Your subject goes here", preview: m.preview, body: m.body }, { address: d.address, unsubscribe: "#", also: "#" }), [m.subject, m.preview, m.body, d.address]);
  const run = async (name: string, body: Record<string, unknown>) => { setBusy(name); const ok = await flush() && !!(await act({ ...body, id: issue.id })); setBusy(""); return ok; };
  const list = d.lists.find(l => l.key === m.list)!, words = m.body.trim().split(/\s+/).filter(Boolean).length;
  return <div className={"pg0 nl is-" + tab}>
    <div className="phd"><button type="button" className="pib" aria-label="Back to issues" onClick={() => router.push("/crm/newsletter")}><I n="back" /></button><h1>{m.title || "Untitled"}</h1>{locked ? <Pill k={STATE[issue.status][0]}>{STATE[issue.status][1]}</Pill> : <span className="nl-state" role="status">{state === "saved" ? "Saved" : state === "failed" ? "Not saved" : "Saving"}</span>}
      <div className="pseg nl-tabs" role="group" aria-label="Show"><button type="button" aria-pressed={tab === "write"} onClick={() => setTab("write")}>Write</button><button type="button" aria-pressed={tab === "see"} onClick={() => setTab("see")}>Preview</button></div>
      <span className="r nl-acts"><button type="button" className="pbt" disabled={!!busy} onClick={() => void run("test", { action: "test" })}><I n="send" /><span>{busy === "test" ? "Sending" : "Send test to Sam"}</span></button>
        {issue.status === "draft" && <button type="button" className="pbt is-p" disabled={!!busy} onClick={() => setAsk(true)}>Schedule</button>}{issue.status === "scheduled" && <button type="button" className="pbt" disabled={!!busy} onClick={() => void run("un", { action: "unschedule" })}>{busy === "un" ? "Stopping" : "Don't send it"}</button>}</span></div>
    {issue.status === "check" && <div className="nl-miss" role="alert"><p><I n="warn" />Resend didn&apos;t answer when you sent this. Look under Broadcasts in Resend, then tell me what you see.<span><button type="button" className="pbt" onClick={() => void run("s", { action: "settle", went: true })}>It went out</button><button type="button" className="pbt" onClick={() => void run("s", { action: "settle", went: false })}>It didn&apos;t</button></span></p></div>}
    {issue.status === "scheduled" && issue.scheduledAt && <div className="nl-miss"><p><I n="clock" />Goes to {some(issue.people, "person", "people")} on {when(issue.scheduledAt)}.</p></div>}
    <div className="nl-two">
      <div className="nl-w">
        <fieldset disabled={locked}>
          <label><span>Name</span><input value={m.title} maxLength={160} onChange={e => set({ title: e.target.value })} placeholder="Only you see this" /></label>
          <label><span>To</span><select value={m.list} onChange={e => set({ list: e.target.value as ListKey })}>{d.lists.map(l => <option key={l.key} value={l.key} disabled={!l.can}>{l.name}{l.can ? `, ${some(l.people, "person", "people")}` : ", can't be emailed"}</option>)}</select></label>
          <label><span>Subject</span><input value={m.subject} maxLength={160} onChange={e => set({ subject: e.target.value })} placeholder="What makes them open it" /></label>
          <label><span>Preview</span><input value={m.preview} maxLength={200} onChange={e => set({ preview: e.target.value })} placeholder="The grey line beside the subject" /></label>
          <textarea value={m.body} aria-label="The email" spellCheck maxLength={40000} onChange={e => set({ body: e.target.value })} placeholder="Write it like you'd text it." />
        </fieldset>
        <p className="nl-help"><span>{some(words, "word")}</span><span><code>## Heading</code><code>**bold**</code><code>- list</code><code>&gt; quote</code><code>[link](https://)</code></span></p>
      </div>
      <div className="nl-p" aria-label="Preview">
        <div className="nl-pt"><div className="pseg" role="group" aria-label="Preview size"><button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}><I n="desk" side="l" />Desktop</button><button type="button" aria-pressed={phone} onClick={() => setPhone(true)}><I n="mobile" side="l" />Phone</button></div></div>
        <div className={"nl-f" + (phone ? " is-phone" : "")}><div className="nl-in"><Th name="Cinder" /><p><b>{d.from.replace(/\s*<.*$/, "")}</b><span><em>{m.subject || "No subject yet"}</em>{m.preview && ` ${m.preview}`}</span></p></div><iframe title={phone ? "The email on a phone" : "The email on a computer"} sandbox="" srcDoc={html} /></div>
      </div>
    </div>
    {ask && <SendIt m={m} list={list} d={d} onClose={() => setAsk(false)} onSend={async at => { if (await run("send", { action: "send", ...(at ? { at } : {}) })) setAsk(false); }} busy={busy === "send"} tested={issue.testedAt} />}
  </div>;
}
/** The next Tuesday at 9, his time. */
const tuesday = () => { const t = new Date(); t.setDate(t.getDate() + ((9 - t.getDay()) % 7 || 7)); t.setHours(9, 0, 0, 0); return new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const Dialog = ({ label, children, onClose }: { label: string; children: React.ReactNode; onClose: () => void }) => {
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  return createPortal(<div className="pscrim" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}><div className="pdlg nl-dlg" role="dialog" aria-modal="true" aria-label={label}>{children}</div></div>, document.querySelector(".crm-app-shell") ?? document.body);
};
function SendIt({ m, list, d, onClose, onSend, busy, tested }: { m: Pick<Issue, "subject" | "body">; list: Data["lists"][number]; d: Data; onClose: () => void; onSend: (at: string | null) => Promise<void>; busy: boolean; tested: string | null }) {
  const [later, setLater] = useState(true), [at, setAt] = useState(tuesday), why = issueProblem(m) || (!list.can ? "This list never signed up, so it can't be emailed." : !list.people ? `Nobody is on ${list.name} yet.` : d.stopped ? "You stopped all sending." : !d.address ? "Add your mailing address in Settings first." : !d.ready ? "Resend isn't connected." : later && !at ? "Pick a time." : "");
  return <Dialog label="Send this issue" onClose={onClose}><form onSubmit={e => { e.preventDefault(); if (!why && !busy) void onSend(later ? new Date(at).toISOString() : null); }}>
    <label>{list.people ? `Send to ${some(list.people, "person", "people")} on ${list.name}` : `Send to ${list.name}`}</label><p>{tested ? `You last tested it ${day(tested)}.` : "You haven't sent yourself a test yet."}</p>
    <div className="pseg" role="group" aria-label="When"><button type="button" aria-pressed={later} onClick={() => setLater(true)}>Pick a time</button><button type="button" aria-pressed={!later} onClick={() => setLater(false)}>Right now</button></div>
    {later && <input type="datetime-local" className="nl-at" aria-label="When it goes out" value={at} onChange={e => setAt(e.target.value)} />}
    {why && <p className="nl-why" role="status">{why}</p>}
    <footer><button type="button" className="pbt r" onClick={onClose}>Cancel</button><button className="pbt is-p" disabled={!!why || busy}>{busy ? "Sending" : later ? "Schedule it" : "Send it now"}</button></footer>
  </form></Dialog>;
}

const GONE: Record<string, string> = { unsubscribed: "Unsubscribed", bounced: "Bounced", complained: "Marked as spam" };
function People({ d, act }: { d: Data; act: Act }) {
  const [add, setAdd] = useState(false), [q, setQ] = useState(""), [busy, setBusy] = useState(""), hit = d.people.filter(p => !q || `${p.email} ${p.name}`.toLowerCase().includes(q.toLowerCase()));
  const asked = hit.filter(p => p.status === "active" && p.lists.some(l => l.status === "invited")), on = hit.filter(p => p.status === "active" && !asked.includes(p)), gone = hit.filter(p => p.status !== "active"), name = (k: ListKey) => d.lists.find(l => l.key === k)?.name ?? k;
  const go = async (id: string, action: string) => { setBusy(id); await act({ action, id }); setBusy(""); };
  const row = (p: Data["people"][number], end: React.ReactNode) => <div key={p.id} className="prow nl-row"><Th name={p.name || p.email} /><b>{p.name || p.email.split("@")[0]}</b><span className="t">{p.email}</span><span className="nl-on">{GONE[p.status] ?? p.lists.filter(l => l.status === "active").map(l => name(l.key)).join(", ")}{p.error && <em title={p.error}> · not in Resend yet</em>}</span>{end}</div>;
  return <div className="pg0"><div className="phd"><h1>Subscribers</h1><span>{d.totals.active || ""}</span><input className="nl-q r" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Find someone" aria-label="Find someone" /><button type="button" className="pbt is-p" onClick={() => setAdd(true)}><I n="plus" />Add someone</button></div><div className="pbody">
    {asked.length > 0 && <section aria-label="Waiting on their yes"><h2 className="pgh">Waiting on their yes<span>{asked.length}</span></h2><p className="pin nl-note">They went quiet, so there&apos;s an invite for each of them in your approval queue. They get no newsletters until they say yes.</p>{asked.map(p => row(p, <button type="button" className="pbt" disabled={!!busy} onClick={() => void go(p.id, "yes")}>They said yes</button>))}</section>}
    <section aria-label="On a list"><h2 className="pgh">On a list<span>{on.length}</span></h2>{on.map(p => row(p, <button type="button" className="pib" aria-label={`Take ${p.email} off`} title="Take them off every list" disabled={!!busy} onClick={() => { if (window.confirm(`Take ${p.email} off every list?`)) void go(p.id, "remove"); }}><I n="x" /></button>))}{!on.length && <p className="pin pnone">{q ? "Nobody by that name." : "Nobody yet. People land here when they sign up on cinderrevenue.com."}</p>}</section>
    {gone.length > 0 && <section aria-label="Left"><h2 className="pgh">Left<span>{gone.length}</span></h2>{gone.map(p => row(p, <time>{day(p.at)}</time>))}</section>}
    {d.totals.all > d.people.length && <p className="pin nl-note">Showing the newest {d.people.length} of {d.totals.all}.</p>}
    {add && <AddOne d={d} onClose={() => setAdd(false)} act={act} />}
  </div></div>;
}
function AddOne({ d, onClose, act }: { d: Data; onClose: () => void; act: Act }) {
  const [email, setEmail] = useState(""), [first, setFirst] = useState(""), [list, setList] = useState<ListKey>("weekly_ai"), [agreed, setAgreed] = useState(false), [busy, setBusy] = useState(false);
  const go = async (e: FormEvent) => { e.preventDefault(); setBusy(true); const ok = await act({ action: "add", email, first, list, agreed }); setBusy(false); if (ok) onClose(); };
  return <Dialog label="Add someone" onClose={onClose}><form className="nl-form" onSubmit={e => void go(e)}><label>Add someone</label>
    <input autoFocus type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" aria-label="Email" /><input value={first} maxLength={60} onChange={e => setFirst(e.target.value)} placeholder="First name, if you know it" aria-label="First name" />
    <select value={list} onChange={e => setList(e.target.value as ListKey)} aria-label="List">{d.lists.filter(l => l.can).map(l => <option key={l.key} value={l.key}>{l.name}</option>)}</select>
    <span className="nl-check"><input id="nl-ok" type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} /><label htmlFor="nl-ok">They asked me to add them</label></span>
    <footer><button type="button" className="pbt r" onClick={onClose}>Cancel</button><button className="pbt is-p" disabled={!agreed || !email || busy}>{busy ? "Adding" : "Add them"}</button></footer></form></Dialog>;
}

function Lists({ d }: { d: Data }) {
  return <div className="pg0"><div className="phd"><h1>Lists</h1></div><div className="pbody"><div className="nl-cards">{d.lists.map(l => <article key={l.key} className="nl-card"><header><h2>{l.name}</h2>{!l.can && <Pill k="open">CRM only</Pill>}</header><b>{l.people.toLocaleString("en-US")}</b><small>{l.invited > 0 ? `${some(l.invited, "person", "people")} asked, no yes yet` : l.fresh > 0 ? `${l.fresh} new this week` : l.people ? "None new this week" : "Nobody yet"}</small><p>{l.about}</p></article>)}</div></div></div>;
}

function Drips({ d, act }: { d: Data; act: Act }) {
  const [open, setOpen] = useState<string | null>(null), step = d.drips.find(x => x.id === open), keys = [...new Set(d.drips.map(x => x.list))], close = useCallback(() => setOpen(null), []);
  return <Split label="Edit this email" onClose={close} panel={step ? <DripEdit key={step.id} step={step} d={d} act={act} onClose={close} /> : null}>
    <div className="phd"><h1>Drips</h1></div><div className="pbody"><Missing d={d} />{keys.map(k => { const l = d.lists.find(x => x.key === k)!; return <section key={k} aria-label={l.name}><h2 className="pgh">{l.name}<span>{d.drips.filter(x => x.list === k && x.on).length} of {d.drips.filter(x => x.list === k).length} on</span></h2>
      {d.drips.filter(x => x.list === k).map(x => <button key={x.id} type="button" className="prow is-move" aria-current={x.id === open || undefined} onClick={() => setOpen(x.id)}><span className="pth is-ic"><I n="mail" /></span><b>{x.days ? `Day ${x.days}` : "Right away"}</b><Pill k={x.on ? "hot" : "plain"}>{x.on ? "On" : "Off"}</Pill><span className="t">{x.subject}</span><time>{x.sent ? `${x.sent} sent` : ""}</time></button>)}</section>; })}
      <p className="pin nl-note">Each one goes to people who join after you turn it on. They stop when someone books or unsubscribes.</p></div>
  </Split>;
}
function DripEdit({ step, d, act, onClose }: { step: Data["drips"][number]; d: Data; act: Act; onClose: () => void }) {
  const [m, setM] = useState({ subject: step.subject, body: step.body, days: String(step.days) }), [busy, setBusy] = useState(false), bad = issueProblem(m), same = m.subject === step.subject && m.body === step.body && m.days === String(step.days);
  const save = async (on: boolean) => { setBusy(true); await act({ action: "drip", id: step.id, ...m, days: Number(m.days), on }); setBusy(false); };
  const html = useMemo(() => emailHtml({ ...m, preview: "" }, { address: d.address, unsubscribe: "#" }), [m, d.address]);
  return <><div className="phd"><b>{step.days ? `Day ${step.days}` : "Right away"}</b><Pill k={step.on ? "hot" : "plain"}>{step.on ? "On" : "Off"}</Pill><button type="button" className="pib r" aria-label="Close" onClick={onClose}><I n="x" /></button></div><div className="pbody nl-de">
    <label><span>Days after they join</span><input inputMode="numeric" value={m.days} onChange={e => setM({ ...m, days: e.target.value.replace(/\D/g, "").slice(0, 2) })} /></label><label><span>Subject</span><input value={m.subject} maxLength={160} onChange={e => setM({ ...m, subject: e.target.value })} /></label>
    <label><span>Email</span><textarea value={m.body} onChange={e => setM({ ...m, body: e.target.value })} /></label>{bad && <p className="nl-why" role="status">{bad}</p>}
    <div className="nl-dea"><button type="button" className="pbt is-p" disabled={busy || (!step.on && !!bad)} onClick={() => void save(!step.on)}>{step.on ? "Turn it off" : "Turn it on"}</button><button type="button" className="pbt" disabled={busy || same || (step.on && !!bad)} onClick={() => void save(step.on)}>Save</button></div>
    <iframe title="The email" sandbox="" srcDoc={html} /></div></>;
}

function Analytics({ d }: { d: Data }) {
  const sent = d.issues.filter(i => i.status === "sent"), tiles: [string, string, string][] = [["Subscribers", d.totals.active.toLocaleString("en-US"), "on a list now"], ["Joined", String(d.totals.joined), "last 30 days"], ["Left", String(d.totals.gone), "last 30 days"]];
  const pct = (a: number, b: number) => (b ? Math.round(a / b * 100) : 0);
  return <div className="pg0"><div className="phd"><h1>Analytics</h1></div><div className="pbody"><div className="nl-tiles">{tiles.map(([a, b, c]) => <div key={a}><span>{a}</span><b>{b}</b><em>{c}</em></div>)}</div>
    <h2 className="pgh">Issues<span>{sent.length || ""}</span></h2>
    {sent.length ? <div className="nl-tab" role="table" aria-label="Every issue you sent"><div role="row" className="is-h">{["Issue", "Delivered", "Opened", "Clicked", "Left", "Bounced"].map(h => <span key={h} role="columnheader">{h}</span>)}</div>{sent.map(i => { const s = i.stats, got = s.delivered ?? 0; return <div role="row" key={i.id}><span role="cell"><b>{i.title || i.subject}</b><em>{day(i.sentAt)}</em></span><span role="cell">{got}</span>{(["opened", "clicked"] as const).map(k => <span role="cell" key={k} className="nl-bar">{pct(s[k] ?? 0, got)}%<i aria-hidden="true"><u style={{ width: `${Math.min(100, pct(s[k] ?? 0, got))}%` }} /></i></span>)}<span role="cell">{(s.unsubscribed ?? 0) + (s.complained ?? 0)}</span><span role="cell">{s.bounced ?? 0}</span></div>; })}</div> : <p className="pin pnone">Nothing sent yet. Numbers show up here after your first issue.</p>}
    {sent.length > 0 && <p className="pin nl-note">Opens run high, because Apple Mail opens emails by itself. Clicks are the honest number.</p>}
  </div></div>;
}
