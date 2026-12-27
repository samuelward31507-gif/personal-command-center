"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { localCover } from "../motion";
import { I, PLACE_NAME, placeIcon, Ring, stageName, Th, useRows } from "../pro";
import { toast } from "../toast";
import { CloseLink } from "../client/close-link";
import { chill, keep, peek, pull, useKept } from "../kept";
import { NewMessage } from "./new-message";
import { Answer, Swipe } from "./swipe";
import { finish, post, putInReply, Thread as Conversation, type Detail } from "./thread";
import "./messages.css";

type Tab = "needs" | "waiting" | "all";
type Thread = { k: string; name: string; body: string | null; said?: string | null; any_body: string; last_kind: string | null; channel: string; at: string; needs: boolean; draft: boolean; stopped: boolean; stage: string | null; needs_total: number };

/** What the sidebar can narrow the list to. */
type Pick = { title: string; none: string; keep: (t: Thread & { unanswered?: boolean }, held: (t: Thread) => boolean) => boolean };
const PICKS: Record<string, Pick> = {
  unread: { title: "Unread", none: "Everyone who wrote back has an answer.", keep: t => !t.stopped && !!t.unanswered && !t.draft },
  approvals: { title: "Approval queue", none: "Nothing is waiting for your OK.", keep: t => t.draft && !t.stopped },
  email: { title: "Email", none: "No email conversations yet.", keep: t => t.channel === "email" },
  instagram: { title: "Instagram", none: "No Instagram conversations yet.", keep: t => t.channel === "instagram" },
  facebook: { title: "Facebook", none: "No Facebook conversations yet.", keep: t => t.channel === "facebook" || t.channel === "facebook_group" },
  text: { title: "SMS", none: "No texts yet.", keep: t => t.channel === "text" },
  held: { title: "Held by Sam", none: "You aren't holding anyone. Grok can message everybody.", keep: (t, held) => held(t) },
};
type Hold = { id: string; business: string; contact_id: string | null };
const same = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const ago = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (m < 1) return "now"; if (m < 60) return `${m}m`; if (m < 1440) return `${Math.round(m / 60)}h`;
  return m < 10080 ? new Date(iso).toLocaleDateString("en-US", { weekday: "short" }) : new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
};
const get = async <T,>(url: string): Promise<T> => { const r = await pull(url, "messages"); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Couldn't load this."); return j as T; };

/** Every conversation the bots are in, on one screen. Sam reads, edits if he wants, and taps Send. */
export default function MessagesPage() {
  const view = useSearchParams().get("view") ?? "", only = PICKS[view] ?? null;
  const [tab0, setTab] = useKept<Tab>("messages.tab", "needs"), tab: Tab = only ? "all" : tab0;
  const [q, setQ] = useState("");
  const [threads, setThreads] = useKept<Thread[] | null>("messages", null);
  const [needs, setNeeds] = useKept("messages.needs", 0), [rest, setRest] = useKept<Thread[]>("messages.rest", []);
  const [open, setOpen] = useState<string | null>(null);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState("");
  const wanted = useRef<string | null>(null), pinned = useRef<string | null>(null), [pin, setPin] = useState<string | null>(null);
  const [quick, setQuick] = useState<Thread | null>(null), [quickDetail, setQuickDetail] = useState<Detail | null>(null), [holds, setHolds] = useKept<Hold[]>("messages.holds", []), [busy, setBusy] = useState(false);
  const [writing, setWriting] = useState(false), [about, setAbout] = useState("");
  // Another page can open a new message for someone: /crm/messages?new=Their Shop
  useEffect(() => { const o = new URLSearchParams(window.location.search).get("open"); if (o) { pinned.current = o.slice(0, 220); setPin(pinned.current); setOpen(pinned.current); setPhoneOpen(true); window.history.replaceState(null, "", "/crm/messages"); } }, []);
  useEffect(() => { const n = new URLSearchParams(window.location.search).get("new"); if (n) { setAbout(n.slice(0, 160)); setWriting(true); setPhoneOpen(true); window.history.replaceState(null, "", "/crm/messages"); } }, []);

  const loadList = useCallback(async () => {
    try {
      // Under the few who need him, everyone else who wrote back, so the page is never one line and a blank.
      const [j, w] = await Promise.all([get<{ threads: Thread[] }>(`/api/bots/threads?tab=${tab}&q=${encodeURIComponent(q)}`), tab === "needs" && !q ? get<{ threads: Thread[] }>("/api/bots/threads?tab=waiting").catch(() => ({ threads: [] })) : { threads: [] as Thread[] }]);
      setThreads(j.threads); setRest(w.threads); setError("");
      if (tab !== "waiting" && !q) setNeeds(j.threads[0]?.needs_total ?? 0);
      setOpen(o => (o && (o === pinned.current || [...j.threads, ...w.threads].some(t => t.k === o))) ? o : j.threads[0]?.k ?? w.threads[0]?.k ?? null);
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

  const loadHolds = useCallback(async () => { try { setHolds((await get<{ holds: Hold[] }>("/api/bots/holds")).holds); } catch { /* the page works without it */ } }, [setHolds]);
  useEffect(() => { void loadHolds(); }, [loadHolds]);
  const listed = [...(threads ?? []), ...rest].find(t => t.k === open) ?? null, tail = detail?.events.at(-1);
  // Opened from a deal: the person may not be in the list that's showing, so their own record fills in.
  const current: Thread | null = listed ?? (open && open === pin && detail && tail ? { k: open, name: detail.contact?.company || detail.lead?.company || "Conversation", body: tail.body, any_body: tail.body, last_kind: tail.kind, channel: tail.channel, at: tail.at, needs: false, draft: false, stopped: false, stage: detail.lead?.stage ?? null, needs_total: needs } : null);
  const after = async () => { setPhoneOpen(false); if (open) await loadThread(open); await loadList(); window.dispatchEvent(new Event("cinder:needs")); };

  const refresh = async () => { if (open) await loadThread(open); await loadList(); window.dispatchEvent(new Event("cinder:needs")); };
  const answer = (t: Thread) => { setQuickDetail(peek<Detail>("client." + t.k) ?? null); setQuick(t); void get<Detail>(`/api/bots/threads?key=${encodeURIComponent(t.k)}`).then(d => { keep("client." + t.k, d); setQuickDetail(d); }).catch(e => toast(e instanceof Error ? e.message : "Couldn't load this.", { bad: true })); };
  const hold = current ? holds.find(h => h.contact_id === current.k || same(h.business) === same(current.name)) : undefined;
  const flip = async () => { if (!current || busy) return; setBusy(true); const r = await fetch("/api/bots/holds", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(hold ? { release: hold.id } : { business: current.name }) }).catch(() => null); chill("/api/bots/holds"); await loadHolds(); setBusy(false); toast(!r?.ok ? "That didn't save. Try again." : hold ? `Grok can message ${current.name} again` : `Grok will leave ${current.name} to you`, { bad: !r?.ok }); };
  const deal = async () => { if (!current || busy) return; setBusy(true); try { const r = await post({ action: "deal", key: current.k }) as { contactId: string; name: string; had: boolean }; if (current.k !== r.contactId) { pinned.current = r.contactId; setPin(r.contactId); setOpen(r.contactId); } else await loadThread(r.contactId); await loadList(); window.dispatchEvent(new Event("cinder:needs")); toast(r.had ? `${r.name} already has a deal` : `${r.name} is on your mockup list`, { act: "Open", go: `/crm/client/${r.contactId}` }); } catch (e) { toast(e instanceof Error ? e.message : "That didn't work. Try again.", { bad: true }); } finally { setBusy(false); } };
  const heldBy = (t: Thread) => holds.some(h => h.contact_id === t.k || same(h.business) === same(t.name)), shown = only ? threads?.filter(t => only.keep(t, heldBy)) : threads;
  // j and k go through the list, r starts an answer. Only when he isn't typing.
  const all = only ? shown ?? [] : [...(threads ?? []), ...rest];
  useEffect(() => { const on = (e: KeyboardEvent) => { if (e.metaKey || e.ctrlKey || e.altKey || writing || quick || (e.target as HTMLElement).closest?.("input, textarea, select, [role=dialog]") || document.querySelector(".pscrim")) return; const i = all.findIndex(t => t.k === open); if (e.key === "j" || e.key === "k") { const t = all[Math.min(all.length - 1, Math.max(0, i + (e.key === "j" ? 1 : -1)))]; if (t) { e.preventDefault(); setOpen(t.k); requestAnimationFrame(() => document.querySelector('.mx-row[aria-current="true"]')?.scrollIntoView({ block: "nearest" })); } } else if (e.key === "r") { const box = document.querySelector<HTMLTextAreaElement>(".psp-r .pfoot textarea"); if (box) { e.preventDefault(); box.focus(); } } }; window.addEventListener("keydown", on); return () => window.removeEventListener("keydown", on); });

  const rows = useRows(threads !== null, tab, true), lead = detail?.lead ?? null, contact = detail?.contact ?? null, site = lead?.mockup_link || "";
  const opened = lead?.viewed_at ? ago(lead.viewed_at) : "";

  // A narrowed list opens on its own first person, not whoever was open before.
  const firstShown = only ? shown?.[0]?.k ?? null : null, openShown = !only || !shown || shown.some(t => t.k === open) || open === pin;
  useEffect(() => { if (!openShown) setOpen(firstShown); }, [openShown, firstShown]); // eslint-disable-line react-hooks/set-state-in-effect

  const line = (t: Thread) => <Swipe key={t.k} onAnswer={() => { if (t.stopped) toast(`${t.name} asked you to stop`, { bad: true }); else answer(t); }} onDone={t.needs ? () => void finish(t.k, t.name, refresh) : undefined}><button type="button" data-row className="prow is-msg mx-row" aria-current={t.k === open && !writing} onClick={() => { setWriting(false); setOpen(t.k); setPhoneOpen(true); }}>
          <i className={t.needs ? "pdot" : ""} /><Th name={t.name} cover={t.k === open ? lead?.mockup_cover : null} /><b>{t.name}</b><time>{ago(t.at)}</time><span className="t">{t.stopped ? "Asked to stop" : <>{!t.needs && t.said ? t.said : <>{t.last_kind === "sent" ? "You: " : ""}{t.body ?? t.any_body}</>}</>}</span>{t.draft && <span className="k">Draft</span>}</button></Swipe>;

  return <div className={"mx psp is-open" + (phoneOpen ? " is-read" : "")}>
    <section className="psp-l" aria-label="Conversations">
      <div className="phd"><h1>{only ? only.title : "Messages"}</h1><div className="pseg" role="tablist" aria-label="Show" hidden={!!only}>{(["needs", "waiting", "all"] as Tab[]).map(t => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setThreads(null); }}>{t === "needs" ? <>Needs you{needs ? ` ${needs}` : ""}</> : t === "waiting" ? "Waiting" : "All"}</button>)}</div><button type="button" className="pbt r pnew-b" aria-label="New message" onClick={() => { setAbout(""); setWriting(true); setPhoneOpen(true); }}><I n="pen" /><span>New</span></button></div>
      <label className="pfind"><I n="find" /><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Find a business" aria-label="Find a business" /></label>
      {error && <p className="cs-err pin" role="alert">{error} <button type="button" onClick={() => void loadList()}>Try again</button></p>}
      <div className="pbody" ref={rows} aria-busy={threads === null}>
        {shown?.map(line)}
        {shown?.length === 0 && !error && <p className="pin pnone">{only && !q ? only.none : q ? "Nobody by that name. Try fewer letters." : tab === "needs" ? "You're all caught up." : "Conversations show up once a bot sends or gets a message."}</p>}
        {rest.length > 0 && <><h2 className="pgh">Waiting on them<span>{rest.length}</span></h2>{rest.map(line)}</>}
      </div>
    </section>
    <section className="psp-r" aria-label="Conversation"><div>{writing ? <NewMessage key={about} business={about} onClose={() => { setWriting(false); setPhoneOpen(false); }} onSent={async key => { setWriting(false); setQ(""); setOpen(key); setTab("all"); if (tab === "all") await loadList(); }} /> : current ? <>
      <div className="phd"><button type="button" className="pib is-back" aria-label="Back to messages" onClick={() => setPhoneOpen(false)}><I n="back" /></button><b>{current.name}</b><span className="pfr"><I n={placeIcon(current.channel)} />{PLACE_NAME[current.channel] ?? "Message"}</span>{contact?.phone && <a className="pbt r" href={`tel:${contact.phone}`}><I n="phone" />Call</a>}{contact && !(lead && lead.stage !== "lost") && <Link className={"pbt" + (contact.phone ? "" : " r")} href={`/crm/client/${contact.id}`}>Open page</Link>}</div>
      <div className="pbody" key={current.k}><div className="pdoc"><h2>{current.name}</h2><div className="ppr">{lead && <span><Ring stage={lead.stage} />{stageName(lead.stage)}</span>}{lead?.website_price && <span><I n="money" />${Number(lead.website_price).toLocaleString("en-US")}</span>}{contact?.location && <span><I n="pin" />{contact.location}</span>}{contact?.email && <span><I n="mail" />{contact.email}</span>}{contact?.phone && <span><I n="phone" />{contact.phone}</span>}{detail && !contact && <span>Not matched to a contact yet</span>}</div>
        {site && <a className="pshot" href={site} target="_blank" rel="noreferrer">{lead?.mockup_cover && <img src={localCover(lead.mockup_cover)} alt={`${current.name}'s homepage`} />}<span><I n="link" />Homepage mockup{opened && <em>Opened {opened === "now" ? "just now" : /\d[mh]$/.test(opened) ? opened + " ago" : opened}</em>}</span></a>}</div>
        <Conversation key={open} detail={detail} thread={current} cover={lead?.mockup_cover} onDone={after} tools={detail && <div className="pdo">
          {lead && lead.stage !== "lost" && contact ? <><Link className="pbt" href={`/crm/client/${contact.id}`}><Ring stage={lead.stage} />Open their deal</Link>{lead.id && lead.mockup_link && <CloseLink key={lead.id} lead={lead.id} stage={lead.stage} name={current.name} price={Number(lead.website_price) || 0} onLink={u => { putInReply(current.k, u); toast("The link is in your reply. Nothing's sent yet."); }} />}</>
            : <button type="button" className="pbt" disabled={busy} onClick={() => void deal()}><I n="plus" />Make them a mockup</button>}
          <button type="button" className="pbt r" disabled={busy} aria-pressed={!!hold} onClick={() => void flip()}><I n={hold ? "people" : "bot"} />{hold ? "You're handling them" : "Grok can message them"}</button></div>} /></div>
    </> : threads !== null && <p className="pin pnone">Pick a conversation to read it.</p>}</div></section>
    {quick && <Answer key={quick.k} k={quick.k} name={quick.name} said={quick.said || quick.body || quick.any_body} detail={quickDetail} needs={quick.needs} onClose={() => setQuick(null)} onDone={async () => { setQuick(null); await refresh(); }} />}
  </div>;
}
