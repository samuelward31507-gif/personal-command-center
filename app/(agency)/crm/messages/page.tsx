"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { localCover } from "../motion";
import { I, Ring, stageName, Th, useRows } from "../pro";
import { keep, peek, pull, useKept } from "../kept";
import { NewMessage } from "./new-message";
import { Thread as Conversation, type Detail } from "./thread";
import "./messages.css";

type Tab = "needs" | "waiting" | "all";
type Thread = { k: string; name: string; body: string | null; said?: string | null; any_body: string; last_kind: string | null; channel: string; at: string; needs: boolean; draft: boolean; stopped: boolean; stage: string | null; needs_total: number };

const CHANNEL: Record<string, string> = { email: "Email", instagram: "Instagram", facebook: "Facebook", facebook_group: "Facebook group", tiktok: "TikTok", linkedin: "LinkedIn", text: "Text", other: "Other" };
const ago = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (m < 1) return "now"; if (m < 60) return `${m}m`; if (m < 1440) return `${Math.round(m / 60)}h`;
  return m < 10080 ? new Date(iso).toLocaleDateString("en-US", { weekday: "short" }) : new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
};
const get = async <T,>(url: string): Promise<T> => { const r = await pull(url, "messages"); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Couldn't load this."); return j as T; };

/** Every conversation the bots are in, on one screen. Sam reads, edits if he wants, and taps Send. */
export default function MessagesPage() {
  const [tab, setTab] = useKept<Tab>("messages.tab", "needs");
  const [q, setQ] = useState("");
  const [threads, setThreads] = useKept<Thread[] | null>("messages", null);
  const [needs, setNeeds] = useKept("messages.needs", 0), [rest, setRest] = useKept<Thread[]>("messages.rest", []);
  const [open, setOpen] = useState<string | null>(null);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState("");
  const wanted = useRef<string | null>(null);
  const [writing, setWriting] = useState(false), [about, setAbout] = useState("");
  // Another page can open a new message for someone: /crm/messages?new=Their Shop
  useEffect(() => { const n = new URLSearchParams(window.location.search).get("new"); if (n) { setAbout(n.slice(0, 160)); setWriting(true); setPhoneOpen(true); window.history.replaceState(null, "", "/crm/messages"); } }, []);

  const loadList = useCallback(async () => {
    try {
      // Under the few who need him, everyone else who wrote back, so the page is never one line and a blank.
      const [j, w] = await Promise.all([get<{ threads: Thread[] }>(`/api/bots/threads?tab=${tab}&q=${encodeURIComponent(q)}`), tab === "needs" && !q ? get<{ threads: Thread[] }>("/api/bots/threads?tab=waiting").catch(() => ({ threads: [] })) : { threads: [] as Thread[] }]);
      setThreads(j.threads); setRest(w.threads); setError("");
      if (tab !== "waiting" && !q) setNeeds(j.threads[0]?.needs_total ?? 0);
      setOpen(o => (o && [...j.threads, ...w.threads].some(t => t.k === o)) ? o : j.threads[0]?.k ?? w.threads[0]?.k ?? null);
    } catch (e) { setError(e instanceof Error ? e.message : "Couldn't load this."); setThreads(t => t ?? []); }
  }, [tab, q]);
  const loadThread = useCallback(async (key: string) => {
    wanted.current = key;
    try { const d = await get<Detail>(`/api/bots/threads?key=${encodeURIComponent(key)}`); keep("client." + key, d); if (wanted.current === key) setDetail(d); }
    catch (e) { if (wanted.current === key) setError(e instanceof Error ? e.message : "Couldn't load this."); }
  }, []);

  useEffect(() => { const t = setTimeout(() => void loadList(), q ? 200 : 0); return () => clearTimeout(t); }, [loadList, q]);
  useEffect(() => { const t = setInterval(() => { if (document.visibilityState === "visible") void loadList(); }, 30_000); return () => clearInterval(t); }, [loadList]);
  useEffect(() => { setDetail(open ? peek<Detail>("client." + open) ?? null : null); if (open) void loadThread(open); else wanted.current = null; }, [open, loadThread]);

  const current = [...(threads ?? []), ...rest].find(t => t.k === open) ?? null;
  const after = async () => { setPhoneOpen(false); if (open) await loadThread(open); await loadList(); window.dispatchEvent(new Event("cinder:needs")); };

  const rows = useRows(threads !== null, tab, true), lead = detail?.lead ?? null, contact = detail?.contact ?? null, site = lead?.mockup_link || "";
  const opened = lead?.viewed_at ? ago(lead.viewed_at) : "";

  const line = (t: Thread) => <button key={t.k} type="button" data-row className="prow is-msg mx-row" aria-current={t.k === open && !writing} onClick={() => { setWriting(false); setOpen(t.k); setPhoneOpen(true); }}>
          <i className={t.needs ? "pdot" : ""} /><Th name={t.name} cover={t.k === open ? lead?.mockup_cover : null} /><b>{t.name}</b><time>{ago(t.at)}</time><span className="t">{t.stopped ? "Asked to stop" : <>{!t.needs && t.said ? t.said : <>{t.last_kind === "sent" ? "You: " : ""}{t.body ?? t.any_body}</>}</>}</span>{t.draft && <span className="k">Draft</span>}</button>;

  return <div className={"mx psp is-open" + (phoneOpen ? " is-read" : "")}>
    <section className="psp-l" aria-label="Conversations">
      <div className="phd"><h1>Messages</h1><div className="pseg" role="tablist" aria-label="Show">{(["needs", "waiting", "all"] as Tab[]).map(t => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setThreads(null); }}>{t === "needs" ? <>Needs you{needs ? ` ${needs}` : ""}</> : t === "waiting" ? "Waiting" : "All"}</button>)}</div><button type="button" className="pbt r pnew-b" aria-label="New message" onClick={() => { setAbout(""); setWriting(true); setPhoneOpen(true); }}><I n="pen" /><span>New</span></button></div>
      <label className="pfind"><I n="find" /><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Find a business" aria-label="Find a business" /></label>
      {error && <p className="cs-err pin" role="alert">{error} <button type="button" onClick={() => void loadList()}>Try again</button></p>}
      <div className="pbody" ref={rows} aria-busy={threads === null}>
        {threads?.map(line)}
        {threads?.length === 0 && !error && <p className="pin pnone">{q ? "Nobody by that name. Try fewer letters." : tab === "needs" ? "You're all caught up." : "Conversations show up once a bot sends or gets a message."}</p>}
        {rest.length > 0 && <><h2 className="pgh">Waiting on them<span>{rest.length}</span></h2>{rest.map(line)}</>}
      </div>
    </section>
    <section className="psp-r" aria-label="Conversation"><div>{writing ? <NewMessage key={about} business={about} onClose={() => { setWriting(false); setPhoneOpen(false); }} onSent={async key => { setWriting(false); setQ(""); setOpen(key); setTab("all"); if (tab === "all") await loadList(); }} /> : current ? <>
      <div className="phd"><button type="button" className="pib is-back" aria-label="Back to messages" onClick={() => setPhoneOpen(false)}><I n="back" /></button><b>{current.name}</b><span>{CHANNEL[current.channel]}</span>{contact?.phone && <a className="pbt r" href={`tel:${contact.phone}`}><I n="phone" />Call</a>}{contact && <Link className={"pbt" + (contact.phone ? "" : " r")} href={`/crm/client/${contact.id}`}>Open page</Link>}</div>
      <div className="pbody" key={current.k}><div className="pdoc"><h2>{current.name}</h2><div className="ppr">{lead && <span><Ring stage={lead.stage} />{stageName(lead.stage)}</span>}{lead?.website_price && <span><I n="money" />${Number(lead.website_price).toLocaleString("en-US")}</span>}{contact?.location && <span><I n="pin" />{contact.location}</span>}{contact?.email && <span><I n="mail" />{contact.email}</span>}{contact?.phone && <span><I n="phone" />{contact.phone}</span>}{detail && !contact && <span>Not matched to a contact yet</span>}</div>
        {site && <a className="pshot" href={site} target="_blank" rel="noreferrer">{lead?.mockup_cover && <img src={localCover(lead.mockup_cover)} alt={`${current.name}'s homepage`} />}<span><I n="link" />Homepage mockup{opened && <em>Opened {opened === "now" ? "just now" : /\d[mh]$/.test(opened) ? opened + " ago" : opened}</em>}</span></a>}</div>
        <Conversation key={open} detail={detail} thread={current} cover={lead?.mockup_cover} onDone={after} /></div>
    </> : threads !== null && <p className="pin pnone">Pick a conversation to read it.</p>}</div></section>
  </div>;
}
