"use client";

// The drawer on the right. It opens over the page, so the list behind it never moves and never loses its place.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Inspect } from "@/lib/shell-db";
import { CLOSE, fillLine, SCRIPTS, type Track } from "@/lib/call-playbook";
import { contactFirstName } from "@/lib/call-drafts";
import { lasted } from "@/lib/mockup-views";
import { openerFor } from "@/lib/openers";
import { FIELDS, type Field } from "@/lib/call-sync";
import { CallSync } from "./call-sync";
import { Th, I, PLACE_NAME, Stage, stageName, Shot } from "./pro";
import { Owning } from "./owning";
import type { Who } from "./shell-data";

const when = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const ago = (iso: string) => { const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : `${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? "day" : "days"} ago`; };
/** 253 seconds as "4m 13s". */
const brief = (n: number) => (n < 60 ? `${n}s` : `${Math.floor(n / 60)}m ${n % 60}s`);
const kept = new Map<string, Inspect>();

export default function Inspector() {
  const [who, setWho] = useState<Who | null>(null), [d, setD] = useState<Inspect | null>(null), [err, setErr] = useState(""), box = useRef<HTMLElement>(null), from = useRef<HTMLElement | null>(null);
  const key = who ? who.contact || who.lead || "" : "";
  const close = useCallback(() => { setWho(null); setD(null); from.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { const on = (e: Event) => { const w = (e as CustomEvent<Who>).detail; if (!w.contact && !w.lead) return; if (!box.current) from.current = document.activeElement as HTMLElement | null; setErr(""); setD(kept.get(w.contact || w.lead || "") ?? null); setWho(w); }; window.addEventListener("cinder:inspect", on); return () => window.removeEventListener("cinder:inspect", on); }, []);
  const load = useCallback(async () => {
    if (!key || !who) return;
    const r = await fetch(`/api/inspector?${who.contact ? "contact=" + who.contact : "lead=" + who.lead}`, { cache: "no-store" }).catch(() => null), j = await r?.json().catch(() => null) as (Inspect & { error?: string }) | null;
    if (!r?.ok || !j) { setErr(j?.error || "Couldn't load this. Try again."); return; } kept.set(key, j); setErr(""); setD(j);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server
  useEffect(() => { void load(); if (!key) return; const t = setInterval(() => { if (document.visibilityState === "visible") void load(); }, 20_000); return () => clearInterval(t); }, [load, key]);
  // Escape closes only this, not the panel or the call behind it.
  useEffect(() => { if (!key) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector(".pscrim, .u-scrim, .bar-wrap.is-open")) { e.stopImmediatePropagation(); e.preventDefault(); close(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [key, close]);
  // The call list needs the room while he preps, so the wide sidebar tucks itself away.
  const prep = !!who?.prep; useEffect(() => { window.dispatchEvent(new CustomEvent("cinder:prep", { detail: prep })); }, [prep]);
  if (!who) return null;
  const c = d?.contact, l = d?.lead, name = c?.company || c?.name || who.name || "", person = c?.name && c.name !== c.company ? c.name : "", tel = (c?.phone ?? "").replace(/[^+\d]/g, "");
  return <aside className="insp" ref={box} key={key} role="complementary" aria-label={who.prep ? `Call prep: ${name}` : `Details: ${name}`}>
    <div className="phd"><b>{who.prep ? "Call prep" : "Details"}</b><button type="button" className="pib r" aria-label="Close" onClick={close}><I n="x" /></button></div>
    <div className="insp-b" aria-busy={!d && !err}>
      <h2>{name}</h2>
      {l && <p className="insp-s"><Stage s={l.stage}>{l.card && l.stage === "approved" ? "Signed, $0 upfront" : stageName(l.stage)}</Stage>{l.sentOn && <span>sent {ago(l.sentOn)}</span>}</p>}
      {err && <p className="cs-err" role="alert">{err} <button type="button" onClick={() => void load()}>Try again</button></p>}
      {d && <>
        {d.stopped && <p className="insp-stop"><I n="warn" />They asked not to be contacted.</p>}
        <div className="insp-a">{tel && !d.stopped && <a className="pbt is-p" href={"tel:" + tel}><I n="phone" />{c!.phone}</a>}{c?.id && <Link className="pbt" href={`/crm/messages?open=${c.id}`}><I n="chat" />Message</Link>}{c?.id && l && <Link className="pbt" href={`/crm/client/${c.id}`}><I n="doc" />Open page</Link>}{l?.link && <a className="pbt" href={l.link} target="_blank" rel="noreferrer"><I n="link" />Mockup</a>}</div>
        <dl className="insp-f">{([["Person", person], ["Where", c?.location], ["Email", c?.email], ["Site now", c?.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")]] as const).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {l?.own && <Owning o={l.own} />}
        {d.intel?.at && <section><h3>From your calls</h3><dl className="insp-i">{(Object.keys(FIELDS) as Field[]).filter(k => d.intel![k]).map(k => <div key={k}><dt>{FIELDS[k]}</dt><dd>{d.intel![k]}</dd></div>)}</dl></section>}
        {c?.id && !who.prep && <CallSync key={c.id} contact={c.id} onSaved={() => void load()} />}
        {l && <Activity d={d} />}
        {who.prep && <Flaws d={d} />}
        {d.proof && <Closest p={d.proof} />}
        <Talk d={d} />
        {who.prep && c && <Script d={d} />}
        {who.prep && c?.id && <CallSync key={c.id} contact={c.id} onSaved={() => void load()} />}
      </>}
    </div>
  </aside>;
}

function Activity({ d }: { d: Inspect }) {
  const v = d.visits, total = v.reduce((a, x) => a + x.dwell, 0), devices = new Set(v.map(x => x.device)).size;
  return <section><h3>Mockup Activity</h3>
    {v.length === 0 ? <p className="insp-n">{d.lead!.stage === "sent" ? "No opens yet on their review link." : "No opens recorded."}</p> : <>
      <div className="insp-g"><div><b>{v.length}</b><span>{v.length === 1 ? "open" : "opens"}</span></div><div><b>{brief(total)}</b><span>on page</span></div><div><b>{devices}</b><span>{devices === 1 ? "device" : "devices"}</span></div></div>
      <ol className="insp-t">{v.map(x => <li key={x.id}><p>{x.chose ? "Opened the price page" : x.dwell >= 90 || x.scroll >= 75 ? "Spent time on it" : "Opened it"}<time dateTime={x.at}>{when(x.at)}</time></p><span>{[x.dwell ? lasted(x.dwell) : "Under 10 sec", x.scroll ? `scrolled ${x.scroll}%` : "", `${x.phone ? "phone" : "computer"}${devices > 1 ? `, device ${x.device}` : ""}`].filter(Boolean).join(", ")}</span></li>)}</ol></>}
  </section>;
}
/** The homepage closest to their kind of business. It says what each one is, so a concept is never passed off as a client. */
function Closest({ p }: { p: NonNullable<Inspect["proof"]> }) {
  return <section><h3>Closest site to show them</h3><div className="insp-x">{p.cover ? <Shot cover={p.cover} /> : <Th biz />}<div><b>{p.name}</b><span>{p.kind === "live" ? "Client" : p.kind === "demo" ? "Demo" : "Concept"}, {p.niche.toLowerCase()}</span></div><a className="pbt" href={p.url} target="_blank" rel="noreferrer">Open</a></div></section>;
}
function Flaws({ d }: { d: Inspect }) {
  return <section><h3>What&apos;s wrong with their website</h3>{d.flaws.length ? <ul className="insp-w">{d.flaws.map((f, i) => <li key={i}>{f.text}<span>{f.link ? <a href={f.link} target="_blank" rel="noreferrer">{f.from}</a> : f.from}</span></li>)}</ul>
    : <p className="insp-n">Nothing verified on file yet.{d.contact?.id && <> <Link href={`/crm/audit?contact=${d.contact.id}`}>Research them</Link></>}</p>}</section>;
}
function Talk({ d }: { d: Inspect }) {
  return <section><h3>Last {d.messages.length > 1 ? `${d.messages.length} messages` : "message"}</h3>{d.messages.length ? <ul className="insp-m">{d.messages.map((m, i) => <li key={i} className={"is-" + m.from}><p>{m.body}</p><span>{m.from === "them" ? "Them" : m.from === "draft" ? "Draft, not sent" : "You"}, {PLACE_NAME[m.channel] ?? "message"}, {ago(m.at)}</span></li>)}</ul> : <p className="insp-n">No messages with them yet.</p>}</section>;
}
/** The words are the ones in Call mode, so there's only ever one script. It never says he saw them open anything. */
function Script({ d }: { d: Inspect }) {
  const c = d.contact!, track: Track = openerFor(c.niche, c.company, c.notes).trade === "detailing" ? "detailing" : /septic/i.test(c.niche) ? "septic" : /generator/i.test(c.niche) ? "generator" : "trades", play = SCRIPTS[track], first = contactFirstName(c.name, c.company), f = (s: string) => fillLine(s, track, first, { niche: c.niche, company: c.company }).replace(/free audit/gi, "free 15-minute consultation");
  const out = d.lead && ["sent", "approved"].includes(d.lead.stage);
  return <>
    <section><h3>Free 15-minute consultation</h3><div className="insp-p">
      {out ? <><p>{`Hey${first ? " " + first : ""}, it's just Sam with Cinder. I'm the one who made the website for ${c.company || "you"}. Did you get a chance to look at it?`}</p><p><em>Let them talk.</em>What would you want different on it?</p><p><em>Then the ask.</em>Easiest thing is a free 15-minute consultation. We go through it together and you tell me what to change. Later today, or first thing tomorrow?</p></>
        : <><p>{f(play.open)}</p>{f(play.pitch).split(" ... ").slice(0, 3).map((x, i) => <p key={i}>{x}</p>)}<p><em>Then the ask.</em>{f(CLOSE)}</p></>}</div></section>
    <section><h3>If they push back</h3><div className="insp-o">{play.objections.map(o => <details key={o.id} name="insp-o"><summary>{o.label}<I n="next" /></summary><p>{f(o.say)}</p>{o.then && <p className="is-then">{f(o.then)}</p>}</details>)}</div></section>
  </>;
}
