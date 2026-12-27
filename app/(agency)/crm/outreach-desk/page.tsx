"use client";

import { I } from "../../ui/icon-set";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { channels, goals, outcomes, type Channel } from "@/lib/outreach-desk";

import { copyText } from "@/lib/copy";
import "./desk.css";

type Contact = { id: string; name: string; company: string; status: string };
type Context = Contact & { role: string; notes: string; doNotContact: boolean; smsConsent: boolean;
  activity: { at: string; channel: string; outcome: string; notes: string }[];
  deals: { id: string; title: string; stage: string }[];
  openTasks: { id: string; title: string }[]; latestAudit: { verdict: string } | null };
type Saved = { id: string; title: string; content: string };
const label = (c: Contact) => c.name || c.company || "Unnamed contact";

async function read<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Could not load the workspace. Try again.");
  return data;
}
const post = (body: unknown) => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const message = (e: unknown) => e instanceof Error ? e.message : "Please try again.";

function Composer({ record, onDirty }: { record: Context; onDirty: (dirty: boolean) => void }) {
  const [channel, setChannel] = useState<Channel>("email");
  const [goal, setGoal] = useState<string>(goals[0]);
  const [note, setNote] = useState("");
  const [draft, setDraft] = useState("");
  const [savedText, setSavedText] = useState("");
  const [saved, setSaved] = useState<Saved[]>([]);
  const [busy, setBusy] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [due, setDue] = useState("");
  const [result,setResult] = useState<keyof typeof outcomes>("completed");
  const [optedOut,setOptedOut] = useState(record.doNotContact);
  const eventId = useRef("");
  const [outcome, setOutcome] = useState("");
  const [activity, setActivity] = useState(record.activity);
  const [nextTasks, setNextTasks] = useState(record.openTasks);
  const [notice, setNotice] = useState("");
  const [historyError, setHistoryError] = useState("");
  useEffect(() => {
    const abort = new AbortController();
    read<{artifacts: Saved[]}>(`/api/research-artifacts?type=follow_up_draft&contactId=${record.id}`, { signal: abort.signal })
      .then(d => setSaved(d.artifacts)).catch(e => { if (!abort.signal.aborted) setHistoryError(message(e)); });
    return () => abort.abort();
  }, [record.id]);
  useEffect(() => { onDirty(!!draft && draft !== savedText); }, [draft, savedText, onDirty]);
  const blocked = optedOut ? "Outreach is stopped for this contact." : channel === "sms" && !record.smsConsent ? "SMS consent is required for this contact." : "";
  function changeFormat(apply: () => void) {
    if (draft && draft !== savedText && !window.confirm("Discard this unsaved draft and change the format?")) return;
    setDraft(""); setSavedText(""); setNotice(""); apply();
  }
  async function generate() {
    if (draft && draft !== savedText && !window.confirm("Replace the unsaved draft?")) return;
    setBusy(true); setNotice("");
    try {
      const d = await read<{draft: string}>("/api/outreach-desk", post({ id: record.id, channel, goal, note }));
      setDraft(d.draft); setSavedText("");
    } catch (e) { setNotice(message(e)); } finally { setBusy(false); }
  }
  async function save() {
    setBusy(true); setNotice("");
    const title = `${channels[channel][0]} · ${label(record)} · ${goal}`.slice(0,240);
    try {
      const d = await read<{id: string}>("/api/research-artifacts", post({ type: "follow_up_draft", title, contactId: record.id, content: draft }));
      setSaved(prev => [{id: d.id, title, content: draft}, ...prev]); setSavedText(draft); setNotice("Saved to Research.");
    } catch(e) { setNotice(message(e)); } finally { setBusy(false); }
  }
  const activeDraft=saved.find(d=>d.content===draft && d.title.startsWith(channels[channel][0]+" · "));
  useEffect(()=>{const initial=new URLSearchParams(location.search).get("channel");if(initial&&Object.hasOwn(channels,initial))setChannel(initial as Channel);},[]);
  async function logOutcome() {
    if (result==="do_not_contact" && !window.confirm("Stop outreach to this contact and record their opt-out?")) return;
    setBusy(true); setNotice("");
    eventId.current ||= crypto.randomUUID();
    try {
      const saved = await read<{at:string}>("/api/outreach-desk/outcome",post({id:record.id,eventId:eventId.current,channel,result,notes:outcome.trim()}));
      setActivity(prev=>[{at:saved.at,channel,outcome:result,notes:outcome.trim()},...prev]);
      if(result==="do_not_contact")setOptedOut(true);
      eventId.current="";
      setOutcome(""); setNotice("Outcome saved to contact history.");
    } catch (e) { setNotice(message(e)); } finally { setBusy(false); }
  }
  async function schedule() {
    if (!taskTitle.trim() || !due) return;
    setBusy(true); setNotice("");
    try {
      const task = await read<{ id: string }>("/api/tasks", post({ title: taskTitle.trim(), dueAt: new Date(due).toISOString(), contactId: record.id }));
      setNextTasks(prev => [{ id: task.id, title: taskTitle.trim() }, ...prev]);
      setTaskTitle(""); setDue(""); setNotice("Follow-up added to Tasks.");
    } catch (e) { setNotice(message(e)); } finally { setBusy(false); }
  }
  return <div className="od-detail">
    <header className="od-recordhead"><div><small>Contact record</small><h2>{label(record)}</h2><p>{[record.role,record.company !== record.name && record.company].filter(Boolean).join(" · ")}</p></div><Link href={`/crm?contact=${record.id}`}>Open contact<I n="link" side="r" /></Link></header>
    <section className="od-compose"><h3>Prepare outreach</h3>
      <div className="od-fields"><label>Channel<select value={channel} disabled={busy} onChange={e=>changeFormat(()=>setChannel(e.target.value as Channel))}>{Object.entries(channels).map(([key,[name]])=><option key={key} value={key}>{name}</option>)}</select></label>
      <label>Goal<select value={goal} disabled={busy} onChange={e=>changeFormat(()=>setGoal(e.target.value))}>{goals.map(g=><option key={g}>{g}</option>)}</select></label></div>
      <label>Direction <small>(optional)</small><input value={note} maxLength={1200} onChange={e=>setNote(e.target.value)} placeholder="Mention the proposal we discussed on Tuesday" /></label>
      {blocked && <p className="od-warning" role="status">{blocked}</p>}
      <button className="od-primary" onClick={generate} disabled={!!blocked || busy}>{busy ? "Working…" : "Generate draft"}</button>
      <label>Draft<textarea rows={6} maxLength={20000} value={draft} disabled={busy || !!blocked} onChange={e=>setDraft(e.target.value)} placeholder="Generate a draft or write your own." /></label>
      <div className="od-actions"><button onClick={save} disabled={!!blocked || busy || !draft.trim() || draft === savedText}>Save draft</button>
      <button disabled={!!blocked || !draft.trim()} onClick={async()=>setNotice(await copyText(draft) ? "Copied." : "Select and copy the draft manually.")}>Copy</button>{activeDraft && !blocked && <Link href={`/crm/outreach-desk/handoff?contact=${record.id}&draft=${activeDraft.id}&channel=${channel}`}>Review delivery<I n="go" side="r" /></Link>}<Link href="/crm/preparation">Research<I n="link" side="r" /></Link></div>
      {notice && <p role="status">{notice}</p>}
    </section>
    <section className="od-next"><h3>After the conversation</h3><label>Result<select value={result} disabled={busy} onChange={e=>setResult(e.target.value as keyof typeof outcomes)}>{Object.entries(outcomes).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label>Notes<input value={outcome} maxLength={2500} onChange={e=>setOutcome(e.target.value)} placeholder="What happened?" /></label>
      <button type="button" disabled={busy} onClick={logOutcome}>Log outcome</button></section>
    <section className="od-next"><h3>Next follow-up</h3><div className="od-fields">
      <label>Action<input value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} maxLength={240} placeholder="Review proposal feedback" /></label>
      <label>Due locally<input type="datetime-local" value={due} onChange={e=>setDue(e.target.value)} /></label></div>
      <button type="button" onClick={schedule} disabled={busy || !taskTitle.trim() || !due}>Create linked task</button></section>
    <div className="od-evidence"><section><h3>Record context</h3>
      <dl className="od-facts">
        {record.notes && <><dt>Notes</dt><dd>{record.notes}</dd></>}
        {record.latestAudit?.verdict && <><dt>Research</dt><dd>{record.latestAudit.verdict}</dd></>}
        {record.deals.length > 0 && <><dt>{record.deals.length === 1 ? "Deal" : "Deals"}</dt><dd>{record.deals.map(d=><span key={d.id} className="od-deal"><Link href={`/crm/deals/${d.id}`}>{d.title}</Link><span className="od-stage"><i style={{background:`var(--k-stage-${d.stage.replace("_","-")}, var(--k-g4))`}}/>{d.stage.replaceAll("_"," ")}</span></span>)}</dd></>}
        {nextTasks.length > 0 && <><dt>Open tasks</dt><dd>{nextTasks.slice(0,3).map(t=><Link key={t.id} href="/crm/tasks" className="od-task">{t.title}</Link>)}</dd></>}
      </dl>
      {activity.length > 0 && <><h4 className="od-sub">Recent activity</h4><ol className="od-timeline">{activity.slice(0,3).map((a,i)=><li key={i}><i className={"od-dot is-"+a.channel} aria-hidden="true"/><small>{new Date(a.at).toLocaleDateString(undefined,{month:"short",day:"numeric"})} · {a.channel}</small><span>{a.notes || a.outcome.replaceAll("_"," ")}</span></li>)}</ol></>}
      {!record.notes && !record.latestAudit && !record.deals.length && !activity.length && !nextTasks.length && <p>No recorded activity yet.</p>}</section>
      <section><h3>Saved drafts</h3>{historyError && <p role="alert">{historyError}</p>}{!saved.length && !historyError && <p>No drafts saved for this contact yet.</p>}{saved.map(d=><details key={d.id}><summary>{d.title}</summary><p className="od-pre">{d.content}</p>{Object.entries(channels).filter(([,v])=>d.title.startsWith(v[0]+" · ")).map(([k])=><Link key={k} href={`/crm/outreach-desk/handoff?contact=${record.id}&draft=${d.id}&channel=${k}`}>Review delivery<I n="go" side="r" /></Link>)}</details>)}</section></div>
  </div>;
}

export default function OutreachDesk() {
  const [query,setQuery]=useState(""), [contacts,setContacts]=useState<Contact[]>([]), [id,setId]=useState("");
  const [record,setRecord]=useState<Context|null>(null), [listError,setListError]=useState(""), [error,setError]=useState("");
  const [loading,setLoading]=useState(true), [retry,setRetry]=useState(0), [dirty,setDirty]=useState(false);
  useEffect(()=>{
    const abort=new AbortController();
    const linked = new URLSearchParams(location.search).get("contact");
    const timer=setTimeout(()=>{
      read<{contacts: Contact[]}>(`/api/outreach-desk?q=${encodeURIComponent(query)}`,{signal:abort.signal})
        .then(d=>{if(!abort.signal.aborted){setContacts(d.contacts);setId(prev=>prev || linked || d.contacts[0]?.id || "");}})
        .catch(e=>{if(!abort.signal.aborted){setListError(message(e));setContacts([]);}})
        .finally(()=>{if(!abort.signal.aborted)setLoading(false);});
    },180);
    return ()=>{clearTimeout(timer);abort.abort();};
  },[query,retry]);
  useEffect(()=>{
    if(!id)return;
    const abort=new AbortController();
    read<{record: Context}>(`/api/outreach-desk?id=${encodeURIComponent(id)}`,{signal:abort.signal})
      .then(d=>{if(!abort.signal.aborted){setRecord(d.record);setError("");}}).catch(e=>{if(!abort.signal.aborted)setError(message(e));});
    return ()=>abort.abort();
  },[id,retry]);
  return <main className="od-shell"><header className="od-head"><div><h1>Write a personal message</h1><p>Prepare your next conversation from the contact’s history.</p></div><Link href="/crm/outbound">Outreach channels<I n="go" side="r" /></Link></header>
    <div className="od-work"><aside><label htmlFor="od-search">Contacts</label><input id="od-search" value={query} onChange={e=>{setLoading(true);setListError("");setQuery(e.target.value);}} placeholder="Search names or companies" />
      {loading ? <p role="status">Loading contacts…</p> : listError ? <p role="alert">{listError} <button onClick={()=>setRetry(x=>x+1)}>Retry</button></p> : !contacts.length ? <p>No matches. <Link href="/crm?new=1">Add a contact</Link></p> : contacts.map(c=><button type="button" aria-pressed={id===c.id} key={c.id} className="od-person" onClick={()=>{if(c.id!==id && (!dirty || window.confirm("Leave this unsaved draft?"))){setError("");setDirty(false);setId(c.id);}}}><span className="od-avatar" aria-hidden="true">{label(c).slice(0,1).toUpperCase()}</span><span><b>{label(c)}</b><small>{c.company || c.status}</small></span></button>)}</aside>
      {error ? <div className="od-empty" role="alert">{error} <button onClick={()=>setRetry(x=>x+1)}>Retry</button></div> : record && record.id===id ? <Composer key={id} record={record} onDirty={setDirty}/> : <div className="od-empty">{id?"Opening contact…":"Select a contact to prepare outreach."}</div>}
    </div></main>;
}
