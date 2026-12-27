"use client";

// One client on one page: their homepage playing, where the deal stands and what's next, and the whole conversation beside it.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { keep, keptFor, peek } from "../../kept";
import { Paid } from "../../paid";
import { Film, I, PLACE_NAME, placeIcon, Stage, stageName, Th } from "../../pro";
import { openInspector } from "../../shell-data";
import { toast } from "../../toast";
import { Thread, type Detail, type Lead } from "../../messages/thread";
import { age, COLS, NEXT, Payment } from "../../pipeline/website-board";
import { Owning } from "../../owning";
import { ClientSite } from "../client-site";
import { CloseLink } from "../close-link";
import { Offers } from "../offers";
import "../../messages/messages.css";

type Holds = { holds: { id: string; business: string; contact_id: string | null }[] };
const colOf = (s?: string) => (s === "live" ? "paid" : s ?? ""), key = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const FROM: Record<string, string> = { referral: "Referral", website: "Your website", cold_call: "Cold call" };

export default function ClientPage() {
  const { id } = useParams<{ id: string }>(), [d, setD] = useState<Detail | null>(() => { const had = peek<Detail>("client." + id); if (had) return had; const l = keptFor(id); return l && { events: [], messages: [], lead: { ...l, mockup_cover: l.mockup_cover ?? "", website_price: l.website_price == null ? null : String(l.website_price), source: l.source ?? "", viewed_at: null }, contact: null }; }), [full, setFull] = useState(false), [won, setWon] = useState<{ name: string; amount: number; cover?: string; video?: string } | null>(null), [error, setError] = useState(""), [pay, setPay] = useState(false), [busy, setBusy] = useState(false), [hold, setHold] = useState<string | null | undefined>(undefined);
  const load = useCallback(async () => {
    const [r, h] = await Promise.all([fetch(`/api/bots/threads?key=${encodeURIComponent(id)}`, { cache: "no-store" }).catch(() => null), fetch("/api/bots/holds", { cache: "no-store" }).then(x => x.ok ? x.json() as Promise<Holds> : null).catch(() => null)]);
    const j = await r?.json().catch(() => null) as Detail | null; if (!r?.ok || !j) { setError("Couldn't load this client."); return; }
    setError(""); setD(j); keep("client." + id, j); setFull(true); const nm = key(j.contact?.company || j.lead?.company || ""); if (h) setHold(h.holds.find(x => x.contact_id === id || (nm && key(x.business) === nm))?.id ?? null);
  }, [id]);
  useEffect(() => { void load(); const t = setInterval(() => { if (document.visibilityState === "visible" && !(document.activeElement instanceof HTMLTextAreaElement)) void load(); }, 45_000); return () => clearInterval(t); }, [load]);
  // "They paid" and "Message them" in the bar land here with the right thing already open.
  useEffect(() => { if (!full) return; const h = window.location.hash; if (!h) return; window.history.replaceState(null, "", window.location.pathname); if (h === "#paid") setPay(true); if (h === "#write") document.querySelector<HTMLTextAreaElement>(".pcl-r textarea")?.focus(); }, [full]);
  const say = (s: string) => toast(s);
  const send = async (url: string, body: unknown, done: string) => { setBusy(true); setError(""); const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null), j = await r?.json().catch(() => ({})); setBusy(false); if (!r?.ok) { setError(j?.error || "That didn't save. Try again."); return false; } await load(); say(done); window.dispatchEvent(new Event("cinder:needs")); return true; };
  if (!d) return <div className="pg0"><div className="phd"><Link className="cr" href="/crm/pipeline">Deals</Link></div><div className="pbody" aria-busy={!error}>{error && <p className="cs-err pin" role="alert">{error} <button type="button" onClick={() => void load()}>Try again</button></p>}</div></div>;
  const c = d.contact, l = d.lead as (Lead & { id: string }) | null, person = [c?.first_name, c?.last_name].filter(Boolean).join(" "), name = c?.company || l?.company || person || "Client", at = COLS.findIndex(([k]) => k === colOf(l?.stage)), next = l && at >= 0 && at < COLS.length - 1 ? COLS[at + 1] : null, link = l?.mockup_link || "", price = Number(l?.website_price) || 0, card = !!l?.card_on_file_at, zero = card && !l?.paid_at;
  const move = (stage: string) => { if (!l || busy || colOf(l.stage) === stage) return; if (stage === "paid") setPay(true); else void send("/api/mockups", { action: "move", id: l.id, stage }, `Moved to ${COLS.find(([k]) => k === stage)![1]}`); };
  const heard = [...d.events].reverse().find(e => e.kind === "reply"), wrote = [...d.events].reverse().find(e => e.kind === "sent"), needs = !!heard && (!wrote || heard.at > wrote.at);
  const started = d.events.find(e => e.kind === "sent" || e.kind === "reply");
  const facts: [string, React.ReactNode][] = ([["Price", price ? usd(price) : null], ["Person", person && person !== name ? person : null], ["Phone", c?.phone && <a href={`tel:${c.phone}`}>{c.phone}</a>], ["Email", c?.email && <a href={`mailto:${c.email}`}>{c.email}</a>], ["Where", c?.location], ["Their site now", c?.website && <a href={/^https?:/.test(c.website) ? c.website : "https://" + c.website} target="_blank" rel="noreferrer">{c.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a>], ["Came from", started ? <Link href={`/crm/messages?open=${encodeURIComponent(id)}`}><I n={placeIcon(started.channel)} />{PLACE_NAME[started.channel] ?? "A message"}</Link> : FROM[l?.source ?? ""]], ["Opened it", l?.viewed_at && new Date(l.viewed_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })]] as [string, React.ReactNode][]).filter(([, v]) => v);
  return <div className="pcl">
    <section className="pcl-l">
      <div className="phd"><Link className="cr" href="/crm/pipeline">Deals</Link><b>{name}</b>{c?.phone && <a className="pbt r" href={`tel:${c.phone}`}><I n="phone" />Call</a>}<Link className={"pbt hide-s" + (c?.phone ? "" : " r")} href={`/crm?contact=${id}`}>Edit details</Link></div>
      <div className="pbody">
        {error && <p className="cs-err pin" role="alert">{error}</p>}
        <div className="pcl-top"><h1>{name}</h1>{l && <p><Stage s={l.stage}>{zero && l.stage === "approved" ? "Signed, $0 upfront" : stageName(l.stage)}</Stage>{l.stage_changed_at && <span>{age(l.stage_changed_at) === "Today" ? "since today" : `for ${age(l.stage_changed_at)}`}</span>}</p>}</div>
        {l?.mockup_cover ? <a className="pcl-film" href={link || undefined} target="_blank" rel="noreferrer" aria-label={`Open ${name}'s homepage`}><Film cover={l.mockup_cover} video={l.mockup_video} alt={`${name}'s homepage`} play id={id} />{link && <span><I n="link" />Open the site</span>}</a> : <div className="pcl-film is-blank"><Th name={name} /><p>{l ? "Their homepage shows up here once it's made." : "No website deal yet."}</p></div>}
        {l && <><div className="pcl-steps" role="group" aria-label="Stage">{COLS.map(([k, label], i) => <button key={k} type="button" disabled={busy} aria-pressed={i === at} className={i < at ? "is-past" : ""} onClick={() => move(k)}><i />{label}</button>)}</div>
          <div className="pcl-next"><p><span>Next</span>{zero ? l.stage === "live" ? "Start their monthly below" : "Build it and get their OK" : NEXT[l.stage]}</p><button type="button" className="pbt" onClick={() => openInspector({ contact: id, lead: l.id, name })}>Mockup activity</button>{link && <button type="button" className="pbt" onClick={() => void navigator.clipboard.writeText(link).then(() => say("Link copied")).catch(() => {})}>Copy link</button>}{next && !zero && <button type="button" className="pbt is-p" disabled={busy} onClick={() => move(next[0])}>{next[0] === "paid" ? "They paid" : `Move to ${next[1]}`}</button>}</div></>}
        {l?.own && <Owning o={l.own} lead={l.stage === "lost" ? undefined : l.id} name={name} onDone={s => { say(s); void load(); }} />}
        {l && at >= 0 && <CloseLink key={l.id} lead={l.id} stage={l.stage} name={name} price={price} card={card} onStarted={() => { say("Monthly started. You'll hear when the payment clears."); void load(); }} />}
        {l && (l.stage === "paid" || l.stage === "live" || (card && l.stage !== "lost")) && <ClientSite key={"s" + l.id + l.stage} lead={l.id} name={name} busy={busy} onLive={() => void send("/api/mockups", { action: "move", id: l.id, stage: "live" }, `${name} is live`)} />}
        {l && (l.stage === "paid" || l.stage === "live") && <Offers lead={l.id} name={name} live={l.stage === "live"} />}
        <dl className="pcl-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {l?.notes && <div className="pcl-notes"><h2>Notes</h2><p>{l.notes}</p></div>}
      </div>
    </section>
    <section className="pcl-r" aria-label="Conversation">
      <div className="phd"><b>Conversation</b>{hold !== undefined && <button type="button" className="pbt r" disabled={busy} aria-pressed={!!hold} onClick={() => void (hold ? send("/api/bots/holds", { release: hold }, "Grok can message them again") : send("/api/bots/holds", { business: name }, "Grok will leave them to you"))}><I n={hold ? "people" : "bot"} />{hold ? "You're handling them" : "Grok can message them"}</button>}</div>
      <div className="pbody">{full && d.events.length + d.messages.length === 0 && <div className="pcl-none"><p>No messages with them in here yet.</p><Link className="pbt is-p" href={`/crm/messages?new=${encodeURIComponent(name)}`}><I n="pen" />Start a conversation</Link></div>}<Thread detail={d} thread={{ k: id, name, needs }} cover={l?.mockup_cover} onDone={async () => { await load(); window.dispatchEvent(new Event("cinder:needs")); }} /></div>
    </section>
    {won && <Paid {...won} onDone={() => setWon(null)} />}
    {pay && l && <Payment m={{ company: name, name, website_price: l.website_price }} error={error} onClose={() => setPay(false)} save={async amount => { const ok = await send("/api/mockups", { action: "move", id: l.id, stage: "paid", sale_amount: amount }, "Saved"); if (ok) { setPay(false); setWon({ name, amount, cover: l.mockup_cover, video: l.mockup_video }); } return ok; }} />}
  </div>;
}
