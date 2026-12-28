"use client";

// One client on one page, as a record: who they are and what they pay, their site and its numbers, where the deal stands, and the conversation beside it.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { keep, keptFor, peek } from "../../kept";
import { Paid } from "../../paid";
import { Film, I, Pill, PLACE_NAME, placeIcon, Sec, Stage, stageName, Th, isClient, K } from "../../pro";
import { openInspector } from "../../shell-data";
import { toast } from "../../toast";
import { Thread, type Detail, type Lead } from "../../messages/thread";
import { COLS, NEXT, Payment } from "../../pipeline/website-board";
import { DealPanel } from "../../pipeline/deal-panel";
import { Owning } from "../../owning";
import { copyText, Launch, launchCells, Requests, SiteBar, useSite } from "../client-site";
import { ClientFlows } from "../client-flows";
import { CallSync } from "../../call-sync";
import { CloseLink } from "../close-link";
import { OnboardCard } from "../onboard-card";
import { TrackCard } from "../../track-card";
import { FacePicker } from "../face-picker";
import "../../table.css";
import { NoteBox } from "../note-box";
import { Offers } from "../offers";
import "../../messages/messages.css";

type Holds = { holds: { id: string; business: string; contact_id: string | null }[] };
const colOf = (s?: string) => (s === "live" ? "paid" : s ?? ""), key = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const ago = (iso?: string) => { const n = iso ? Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86400000)) : 0; return n ? `${n}d` : "today"; }, short = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const FROM: Record<string, string> = { referral: "Referral", website: "Your website", cold_call: "Cold call" };

/** What kind of fact each cell holds. */
const CELL: Record<string, string> = { Price: "money", "Mockup opened": "eye", "Last heard": "chat", Ownership: "seal", Launched: "globe", "30d visits": "line", "Taps to call": "phone", "Next check-in": "due" };
export default function ClientPage() {
  const { id } = useParams<{ id: string }>(), [d, setD] = useState<Detail | null>(() => { const had = peek<Detail>("client." + id); if (had) return had; const l = keptFor(id); return l && { events: [], messages: [], lead: { ...l, mockup_cover: l.mockup_cover ?? "", website_price: l.website_price == null ? null : String(l.website_price), source: l.source ?? "", viewed_at: null }, contact: null }; }), [full, setFull] = useState(false), [won, setWon] = useState<{ name: string; amount: number; cover?: string; video?: string } | null>(null), [error, setError] = useState(""), [pay, setPay] = useState(false), [busy, setBusy] = useState(false), [hold, setHold] = useState<string | null | undefined>(undefined), [plan, setPlan] = useState(0), [extra, setExtra] = useState(0);
  const lead0 = d?.lead, kept = !!lead0 && (lead0.stage === "paid" || lead0.stage === "live" || (!!lead0.card_on_file_at && lead0.stage !== "lost")), site = useSite(lead0?.id ?? "", full && kept);
  const load = useCallback(async () => {
    const [r, h] = await Promise.all([fetch(`/api/bots/threads?key=${encodeURIComponent(id)}`, { cache: "no-store" }).catch(() => null), fetch("/api/bots/holds", { cache: "no-store" }).then(x => x.ok ? x.json() as Promise<Holds> : null).catch(() => null)]);
    const j = await r?.json().catch(() => null) as Detail | null; if (!r?.ok || !j) { setError("Couldn't load this client."); return; }
    setError(""); setD(j); keep("client." + id, j); setFull(true); const nm = key(j.contact?.company || j.lead?.company || ""); if (h) setHold(h.holds.find(x => x.contact_id === id || (nm && key(x.business) === nm))?.id ?? null);
  }, [id]);
  useEffect(() => { void load(); const t = setInterval(() => { if (document.visibilityState === "visible" && !(document.activeElement instanceof HTMLTextAreaElement)) void load(); }, 45_000); return () => clearInterval(t); }, [load]);
  // "They paid" and "Message them" in the bar land here with the right thing already open.
  useEffect(() => { if (!full) return; const h = window.location.hash; if (!h) return; window.history.replaceState(null, "", window.location.pathname); if (h === "#paid") setPay(true); if (h === "#write") document.querySelector<HTMLTextAreaElement>(".pcl-r textarea")?.focus(); }, [full]);
  const router = useRouter(), say = (s: string) => toast(s);
  const send = async (url: string, body: unknown, done: string) => { setBusy(true); setError(""); const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null), j = await r?.json().catch(() => ({})); setBusy(false); if (!r?.ok) { setError(j?.error || "That didn't save. Try again."); return false; } await load(); say(done); window.dispatchEvent(new Event("cinder:needs")); return true; };
  const [deal, setDeal] = useState(false), shut = useCallback(() => setDeal(false), [setDeal]);
  if (!d) return <div className="pg0"><div className="phd"><Link className="cr" href="/crm/pipeline">Deals</Link></div><div className="pbody" aria-busy={!error}>{error && <p className="cs-err pin" role="alert">{error} <button type="button" onClick={() => void load()}>Try again</button></p>}</div></div>;
  const c = d.contact, l = d.lead as (Lead & { id: string }) | null, person = [c?.first_name, c?.last_name].filter(Boolean).join(" "), name = c?.company || l?.company || person || "Client", at = COLS.findIndex(([k]) => k === colOf(l?.stage)), next = l && at >= 0 && at < COLS.length - 1 ? COLS[at + 1] : null, link = l?.mockup_link || "", price = Number(l?.website_price) || 0, card = !!l?.card_on_file_at, zero = card && !l?.paid_at;
  const move = (stage: string) => { if (!l || busy || colOf(l.stage) === stage) return; if (stage === "paid") setPay(true); else void send("/api/mockups", { action: "move", id: l.id, stage }, `Moved to ${COLS.find(([k]) => k === stage)![1]}`); };
  const build = async (lead: string) => { setBusy(true); const r = await fetch("/api/flows", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "build", lead }) }).catch(() => null), j = await r?.json().catch(() => null) as { run?: string; level?: string; started?: boolean; error?: string } | null; setBusy(false); if (!j?.run) { setError(j?.error || "That didn't start. Try again."); return; } toast(j.level === "shadow" ? "It's in Shadow, so it only wrote down what it would do" : j.started ? "Started" : "Already going"); router.push(`/crm/automations?flow=flagship_build&run=${j.run}`); };
  const heard = [...d.events].reverse().find(e => e.kind === "reply" || e.kind === "stop"), wrote = [...d.events].reverse().find(e => e.kind === "sent"), no = heard?.kind === "stop", needs = !!heard && !no && (!wrote || heard.at > wrote.at);
  const started = d.events.find(e => e.kind === "sent" || e.kind === "reply");
  const facts: [string, React.ReactNode][] = ([["Person", person && person !== name ? person : null], ["Phone", c?.phone && <a href={`tel:${c.phone}`}>{c.phone}</a>], ["Email", c?.email && <a href={`mailto:${c.email}`}>{c.email}</a>], ["Where", c?.location], ["Their site now", c?.website && <a href={/^https?:/.test(c.website) ? c.website : "https://" + c.website} target="_blank" rel="noreferrer">{c.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a>], ["Came from", started ? <Link href={`/crm/messages?open=${encodeURIComponent(id)}`}><I n={placeIcon(started.channel)} />{PLACE_NAME[started.channel] ?? "A message"}</Link> : FROM[l?.source ?? ""]]] as [string, React.ReactNode][]).filter(([, v]) => v);
  const mrr = plan + extra, url = l?.stage === "live" ? site.s?.siteUrl || link : link, own = l?.own ? l.own.owned ? "Client" : `${l.own.months} of 12` : null;
  const cells: [string, React.ReactNode][] = site.s?.launch ? launchCells(site, own) : l ? [["Price", price ? usd(price) : <i key="p">Not set</i>], ["Mockup opened", l.viewed_at ? short(l.viewed_at) : <i key="o">{l.tracked === false ? "Not tracked" : "Not yet"}</i>], ["Last heard", heard ? short(heard.at) : <i key="h">Never</i>], ...(own ? [["Ownership", own] as [string, React.ReactNode]] : [])] : [];
  const quiet = full && d.events.length + d.messages.length === 0;
  return <div className="pcl">{deal && l && <DealPanel id={l.id} onClose={shut} onChanged={() => void load()} />}
    <section className="pcl-l">
      <div className="phd dh"><Link className="crumb" href="/crm/pipeline" aria-label="Back to Deals"><I n="deals" /><span>Deals</span><I n="next" /></Link>{c && <FacePicker id={c.id ?? id} name={name} />}<h1>{name}</h1>
        {l && (l.own?.owned ? <Pill k="hot">Owned by client</Pill> : <Stage s={l.stage}>{`${zero && l.stage === "approved" ? "Signed, $0 upfront" : stageName(l.stage)}${l.stage_changed_at ? ` · ${ago(l.stage_changed_at)}` : ""}`}</Stage>)}
        {mrr > 0 && <span className="dh-m">{usd(mrr)}/mo</span>}
        <div className="dh-a">{c?.phone && <a className={"pbt" + (next && !zero ? "" : " is-p")} href={`tel:${c.phone}`}><I n="phone" />Call</a>}{url && <button type="button" className="pbt" onClick={() => copyText(url, "Site link copied")}><I n="copy" />Copy link</button>}{l && <button type="button" className="pbt" onClick={() => setDeal(true)}><I n="slide" />Deal</button>}<Link className="pbt" href={`/crm?contact=${id}`}><I n="pen" />Edit</Link></div></div>
      <div className="pbody">
        {error && <p className="cs-err pin" role="alert">{error}</p>}
        {l?.mockup_cover && <a className="pcl-film" href={url || undefined} target="_blank" rel="noreferrer" aria-label={`Open ${name}'s homepage`}><Film cover={l.mockup_cover} video={l.mockup_video} alt={`${name}'s homepage`} play id={id} /></a>}
        {url && <SiteBar url={url} tag={site.s?.tag} />}
        {cells.length > 0 && <dl className="ps">{cells.map(([k, v]) => <div key={k}><dt>{CELL[k] && <K n={CELL[k]} />}{k}</dt><dd>{v}</dd></div>)}</dl>}
        {l && <Sec title="Stage" say={l.stage_changed_at ? `Since ${short(l.stage_changed_at)}` : undefined}>
          <div className="pcl-steps" role="group" aria-label="Stage">{COLS.map(([k, label], i) => <button key={k} type="button" disabled={busy} aria-pressed={i === at} className={i < at ? "is-past" : ""} onClick={() => move(k)}><i />{label}</button>)}</div>
          <div className="pcl-next"><p><span>Next</span>{zero ? l.stage === "live" ? "Start their monthly below" : "Build it and get their OK" : no && next ? "They said no. Mark them lost" : NEXT[l.stage]}</p><button type="button" className="pbt" onClick={() => openInspector({ contact: id, lead: l.id, name })}>Mockup activity</button>{l.stage === "booked" && <button type="button" className="pbt" disabled={busy} onClick={() => void build(l.id)}>Build mockup</button>}{no && next && !zero ? <button type="button" className="pbt is-p" disabled={busy} onClick={() => void send("/api/mockups", { action: "move", id: l.id, stage: "lost", lost_reason: "Other" }, `${name} marked lost`)}>Mark lost</button> : next && !zero && <button type="button" className="pbt is-p" disabled={busy} onClick={() => move(next[0])}>{next[0] === "paid" ? "They paid" : `Move to ${next[1]}`}</button>}</div></Sec>}
        {l?.own && <Sec title="Ownership" label="Website ownership"><Owning o={l.own} lead={l.stage === "lost" ? undefined : l.id} name={name} onDone={s => { say(s); void load(); }} /></Sec>}
        {l && at >= 0 && <CloseLink key={l.id} lead={l.id} stage={l.stage} name={name} price={price} card={card} onPlan={setPlan} onStarted={() => { say("Monthly started. You'll hear when the payment clears."); void load(); }} />}
        {kept && <Launch site={site} />}
        {kept && <Requests key={"s" + l!.id + l!.stage} site={site} name={name} moving={busy} onLive={() => void send("/api/mockups", { action: "move", id: l!.id, stage: "live" }, `${name} is live`)} />}
        {l && (l.stage === "paid" || l.stage === "live") && <Offers lead={l.id} name={name} live={l.stage === "live"} site={l.own ? l.own.owned ? "Theirs" : "$0 upfront" : undefined} onTotal={setExtra} />}
        {full && c && <ClientFlows key={"w" + kept} client={c.id} name={name} />}
        {l && (l.stage === "paid" || l.stage === "live" || card) && <OnboardCard lead={l.id} />}
        <Sec title="Where they came from"><TrackCard bare lead={l?.id} contact={c?.id} /></Sec>
        {c && <Sec title="Sync call notes"><CallSync contact={c.id} onSaved={() => void load()} /></Sec>}
        {facts.length > 0 && <Sec title="Details"><dl className="kv">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>{c && <FacePicker id={c.id ?? id} name={name} row />}</Sec>}
        {l?.notes && <Sec title="Notes"><p className="ds-t">{l.notes}</p></Sec>}
      </div>
    </section>
    <section className="pcl-r" aria-label="Conversation">
      <div className="phd"><b>Conversation</b>{hold !== undefined && !no && <button type="button" className="pbt r" disabled={busy} aria-pressed={!!hold} onClick={() => void (hold ? send("/api/bots/holds", { release: hold }, "Grok can message them again") : send("/api/bots/holds", { business: name }, "Grok will leave them to you"))}><I n={hold ? "people" : "bot"} />{hold ? "You're handling them" : "Grok can message them"}</button>}</div>
      <div className="pbody">{quiet ? <NoteBox contact={c?.id ?? null} name={name} lead={l ? { id: l.id, notes: l.notes ?? "" } : null} onSaved={load} /> : <Thread detail={d} thread={{ k: id, name, needs }} onDone={async () => { await load(); window.dispatchEvent(new Event("cinder:needs")); }} />}</div>
    </section>
    {won && <Paid {...won} onDone={() => setWon(null)} />}
    {pay && l && <Payment m={{ company: name, name, website_price: l.website_price }} error={error} onClose={() => setPay(false)} save={async amount => { const ok = await send("/api/mockups", { action: "move", id: l.id, stage: "paid", sale_amount: amount }, "Saved"); if (ok) { setPay(false); setWon({ name, amount, cover: l.mockup_cover, video: l.mockup_video }); } return ok; }} />}
  </div>;
}
