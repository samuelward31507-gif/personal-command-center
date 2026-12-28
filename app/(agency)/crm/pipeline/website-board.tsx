"use client";

// Every website deal, as a board or a table. Drag a card to move it, click it for the client's page. The Mockups page used to be a second copy of this; it lives here now.
import { openDeals } from "@/lib/open-deals";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { cleanLink, dueLabel, isOverdue, isSlow, LOST_REASONS, mockupOwed, moveProblem, type MockupStage } from "@/lib/mockups";
import { cleanDays, isTimed, type StageDays } from "@/lib/workspace";
import { Cards, placed, useBoard } from "../board";
import { canUndo, isLocked, locked, undoMove } from "./undo-move";
import { toast } from "../toast";
import { Film, I, PLACE_NAME, Stage, stageName, Th, useRows, isClient, K, StageMark } from "../pro";
import { Head } from "../head";
import { Pop, Table, type Bulk, type Col, type Done } from "../table";
import { DealPanel } from "./deal-panel";
import { Paid } from "../paid";
import { NewDeal } from "./new-deal";
import { useMockups, type Mockup } from "./mockup-cards";

export const COLS = [["booked", "Wants a mockup"], ["in_progress", "In design"], ["sent", "Mockup sent"], ["approved", "Said yes"], ["paid", "Paid"]] as const;
const SOURCE: Record<string, string> = { referral: "Referral", website: "Your website", cold_call: "Cold call", other: "" };
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const price = (m: Mockup) => Number(m.stage === "paid" || m.stage === "live" ? m.received || m.website_price : m.website_price) || 0;
const nameOf = (m: Pick<Mockup, "company" | "name">) => m.company || m.name;
export const age = (iso?: string) => { const d = iso ? Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86400000)) : 0; return d === 0 ? "Today" : d === 1 ? "1 day" : `${d} days`; };
export const NEXT: Record<string, string> = { booked: "Collect photos and info", in_progress: "Finish the homepage", sent: "Ask what they think", approved: "Get the agreement signed", paid: "Launch it", live: "Keep it running" };

type View = { title: string; none: string; keep: (m: Mockup, limits: StageDays) => boolean };
const signedZero = (m: Mockup) => !!m.card_on_file_at && !m.paid_at && m.stage !== "lost";
/** What the sidebar can narrow the list to. */
const VIEWS: Record<string, View> = {
  sent: { title: "Mockup sent", none: "No mockup is out right now.", keep: m => m.stage === "sent" },
  hot: { title: "Opened hot", none: "Nobody has opened their mockup in the last day.", keep: m => ["sent", "approved"].includes(m.stage) && !m.card_on_file_at && !!m.last_view_at && Date.now() - Date.parse(m.last_view_at) < 86_400_000 },
  slow: { title: "Sitting too long", none: "Nothing is sitting too long.", keep: (m, limits) => isSlow(m, limits) },
  nurture: { title: "Nurture / Resurface", none: "Nobody is resting right now. When day 6 goes unanswered, they land here instead of Lost.", keep: m => m.stage === "sent" && !!m.nurture_status },
  signed: { title: "Signed $0 upfront", none: "Nobody has signed a $0 upfront deal yet.", keep: signedZero },
  paid: { title: "Paid", none: "Paid deals land here on their own.", keep: m => m.stage === "paid" || (m.stage === "live" && !signedZero(m)) },
  lost: { title: "Lost", none: "No lost deals.", keep: m => m.stage === "lost" },
};
export const stageOf = (m: Mockup) => (m.stage === "sent" && m.nurture_status ? "Nurture / Resurface" : signedZero(m) && m.stage === "approved" ? "Signed, $0 upfront" : stageName(m.stage));
const back = (m: Mockup) => (m.resurface_at ? `Comes back ${new Date(m.resurface_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : "On the newsletter");
const saidNo = (m: Mockup) => !!m.said_no && !m.paid_at && !m.card_on_file_at && ["booked", "in_progress", "sent", "approved"].includes(m.stage);
/** They wrote last, so nothing else comes before answering. */
const owed = (m: Mockup) => !!m.wrote_back && !saidNo(m) && (m.stage === "sent" || m.stage === "approved");
const nextOf = (m: Mockup) => (saidNo(m) ? "Said no, mark lost" : owed(m) ? "They wrote, answer" : m.stage === "sent" && m.nurture_status ? back(m) : signedZero(m) ? m.stage === "live" ? "Start their monthly" : "Build their site" : m.stage === "lost" ? "" : NEXT[m.stage]);

const BOARD: [string, string][] = [...COLS.map(([k, l]) => [k, l] as [string, string]), ["live", "Live"]];
const EMPTY: Record<string, string> = { booked: "People who say yes to a free homepage land here.", in_progress: "Nothing being designed.", sent: "No mockup out right now.", approved: "Drag a deal here when they say yes.", paid: "Drag one here when the money clears.", live: "Launched sites land here." };
const from = (m: Mockup) => m.partner_name ? `Referred by ${m.partner_name}` : (m.origin && PLACE_NAME[m.origin]) || SOURCE[m.source ?? ""] || "";
const day = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "");
/** A mockup he still owes them, and whether it's late. */
const due = (m: Mockup) => (mockupOwed(m.stage as MockupStage) && m.mockup_due_at ? { say: dueLabel(m.mockup_due_at, Date.now()), late: isOverdue(m as Parameters<typeof isOverdue>[0], Date.now()) } : null);
const link = (m: Mockup) => cleanLink(m.mockup_link) || "";
const nameCell = (m: Mockup) => <><Th name={nameOf(m)} biz={isClient(m.stage, m.card_on_file_at)} size={22} /><b>{nameOf(m)}</b>{m.company && m.name && m.name !== m.company && <span>{m.name}</span>}</>;
const hrefOf = (m: Mockup) => (m.contact_id ? `/crm/client/${m.contact_id}` : `/crm/pipeline?lead=${m.id}`), wordsOf = (m: Mockup) => [m.company, m.name, m.notes, from(m), stageOf(m)].join(" ");
const COLUMNS: Col<Mockup>[] = [
  { key: "stage", icon: "status", label: "Stage", kind: "pick", w: 138, get: m => m.stage, edit: "pick", options: [...BOARD, ["lost", "Lost"]], show: m => <Stage s={m.stage}>{stageOf(m)}</Stage>, phone: true },
  { key: "price", icon: "money", label: "Price", kind: "number", w: 92, end: true, get: m => price(m) || null, edit: "money", show: m => usd(price(m)), sum: rows => { const s = rows.reduce((a, m) => a + (saidNo(m) ? 0 : price(m)), 0); return s > 0 ? <b>{usd(s)}</b> : null; }, phone: true },
  { key: "next", icon: "go", label: "Next", kind: "text", w: 176, get: m => nextOf(m) || null },
  { key: "opened", icon: "eye", label: "Mockup opened", kind: "date", w: 122, get: m => m.last_view_at ?? null, show: m => `${day(m.last_view_at)}${(m.view_opens ?? 0) > 1 ? `, ${m.view_opens} times` : ""}` },
  { key: "since", icon: "clock", label: "In this stage", kind: "date", w: 106, get: m => m.stage_changed_at ?? null, show: m => age(m.stage_changed_at) },
  { key: "notes", icon: "text", label: "Notes", kind: "text", w: 240, get: m => m.notes, edit: "text" },
  { key: "due", icon: "due", label: "Mockup due", kind: "date", w: 124, get: m => (mockupOwed(m.stage as MockupStage) ? m.mockup_due_at ?? null : null), show: m => { const d = due(m); return d && <span className={d.late ? "tb-late" : ""}>{d.say}</span>; }, off: true },
  { key: "link", icon: "globe", label: "Mockup link", kind: "text", w: 180, get: m => m.mockup_link, edit: "url", show: m => <a className="tb-l" href={link(m) || undefined} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}>{link(m).replace(/^https?:\/\/(www\.)?/, "")}</a>, off: true },
  { key: "from", icon: "sign", label: "Came from", kind: "pick", w: 130, get: m => from(m) || null, off: true },
  { key: "got", icon: "coins", label: "Received", kind: "number", w: 96, end: true, get: m => Number(m.received) || null, show: m => usd(Number(m.received)), off: true },
];
// Paid asks how much, and Live has its checklist, so those two are moved one at a time.
const BULK: Bulk<Mockup>["fields"] = [{ key: "stage", label: "Stage", type: "pick", options: COLS.filter(([k]) => k !== "paid").map(([k, l]) => [k, l]) }, { key: "lost", label: "Mark lost, because", type: "pick", options: LOST_REASONS.filter(r => r !== "Other").map(r => [r, r]) }];
const TABS = [{ name: "Open", view: { rules: [{ col: "stage", op: "isnt", value: "lost" }] } }, { name: "Everything", view: {} }];

export function WebsiteBoard({ onAutomations, view = "" }: { onAutomations: () => void; view?: string }) {
  const only = VIEWS[view] ?? null, router = useRouter(), asked = useSearchParams().get("lead"), mw = useMockups(() => true), [mode, setMode] = useState<"board" | "table">("board"), [adding, setAdding] = useState(false), [pay, setPay] = useState<Mockup | null>(null), [won, setWon] = useState<{ name: string; amount: number; cover?: string; video?: string } | null>(null), [deal, setDeal] = useState<{ id: string; stage?: MockupStage } | null>(null), [showLost, setShowLost] = useState(false);
  const rows = useRows(mw.ready, mode, true), open = deal ?? (asked ? { id: asked } : null), here = "/crm/pipeline" + (view ? `?view=${view}` : "");
  useEffect(() => { try { if (localStorage.getItem("cinder.deals") === "table") setMode("table"); } catch { /* private window */ } }, []);
  const show = (m: "board" | "table") => { setMode(m); try { localStorage.setItem("cinder.deals", m); } catch { /* private window */ } }, close = useCallback(() => { setDeal(null); if (asked) router.replace(here); }, [asked, router, here]);
  const cols = useMemo(() => (showLost ? [...BOARD, ["lost", "Lost"] as [string, string]] : BOARD).map(([k, label]) => { const items = mw.mockups.filter(m => m.stage === k); return { k, label, items, sum: items.reduce((a, m) => a + (saidNo(m) ? 0 : price(m)), 0) }; }), [mw.mockups, showLost]);
  const lost = mw.mockups.filter(m => m.stage === "lost").length;

  const move = async (m: Mockup, stage: string, order: string[] = []): Promise<string | true> => {
    const same = m.stage === stage; if (same && !order.length) return true;
    if (!same && isLocked(m, stage)) return "";
    if (!same && stage === "paid") { setPay(m); return ""; }
    if (!same && stage === "lost") { setDeal({ id: m.id, stage: "lost" }); return ""; }
    const before = mw.mockups;
    mw.setMockups(l => order.length ? placed(l, m.id, same ? {} : { stage }, order) : l.map(x => x.id === m.id ? { ...x, stage } : x));
    if (!await mw.post(same ? { action: "order", id: m.id, order } : { action: "move", id: m.id, stage, order })) { mw.setMockups(before); return ""; }
    if (!same) undoMove(m, stageName(stage), before.filter(x => x.stage === m.stage).map(x => x.id), mw.post);
    return true;
  };
  const { limits } = mw, columns = useMemo(() => COLUMNS.map(c => c.key !== "since" ? c : { ...c, show: (m: Mockup) => <span className={isSlow(m, limits) ? "tb-pill is-hot" : ""}>{age(m.stage_changed_at)}</span> }), [limits]);
  const { spot, root, grab } = useBoard((id, col, order) => { const m = mw.mockups.find(x => x.id === id); if (m) void move(m, col, order); }), over = spot?.col;
  const list = useRef(mw.mockups), act = useRef(move), post = useRef(mw.post); useEffect(() => { list.current = mw.mockups; act.current = move; post.current = mw.post; });
  const save = useCallback(async (id: string, col: string, value: string): Promise<string | true> => {
    const m = list.current.find(x => x.id === id); if (!m) return "That deal isn't here any more.";
    if (col === "stage") { await act.current(m, value); return ""; } // a move says what happened itself, with its own undo
    const n = Number(value.replace(/[$,\s]/g, "")); if (col === "price" && (!Number.isFinite(n) || n < 0 || value === "")) return "Type the price as a number, like 500.";
    return (await post.current({ action: "update", id, ...(col === "price" ? { website_price: n } : col === "link" ? { mockup_link: value } : { notes: value }) })) || "";
  }, []);

  const send = async (b: Record<string, unknown>) => { const r = await fetch("/api/mockups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).catch(() => null), j = await r?.json().catch(() => ({})) as { error?: string } | undefined; return r?.ok ? "" : j?.error || "That didn't save."; };
  const setMany = async (rows: Mockup[], key: string, value: string): Promise<Done> => {
    const stage = key === "lost" ? "lost" : value, clients = rows.filter(m => key === "lost" ? m.paid_at || m.card_on_file_at || m.stage === "paid" || m.stage === "live" : locked(m, stage)), go = rows.filter(m => !clients.includes(m) && m.stage !== stage), left = clients.length ? ` ${clients.length === 1 ? `${nameOf(clients[0])} is a client, so they stayed` : `${clients.length} are clients, so they stayed`} where they were.` : "";
    if (!go.length) return { bad: left.trim() || `They're already in ${stageName(stage)}.` };
    const moved: Mockup[] = []; let bad = ""; for (const m of go) { const e = await send({ action: "move", id: m.id, stage, ...(key === "lost" ? { lost_reason: value } : {}) }); if (e) bad = e; else moved.push(m); } await mw.load();
    if (!moved.length) return { bad }; const back = moved.filter(canUndo);
    return { say: `${moved.length} moved to ${stageName(stage)}.${left}${moved.length < go.length ? ` ${go.length - moved.length} didn't save.` : ""}`, undo: back.length === moved.length ? async () => { let stuck = 0; for (const m of back) if (await send({ action: "move", id: m.id, stage: m.stage, undo: { at: m.stage_changed_at, signed: !!m.signed_at } })) stuck++; await mw.load(); return stuck ? `${stuck} couldn't be put back. Drag ${stuck === 1 ? "it" : "them"} instead.` : true; } : undefined };
  };
  const openSum = openDeals(mw.mockups.map(m => ({ stage: m.stage, price: m.website_price, no: saidNo(m) }))).total, late = mw.mockups.filter(m => due(m)?.late).length, slow = mw.mockups.filter(m => isSlow(m, mw.limits)).length;
  const card = (m: Mockup, away: boolean) => { const d = due(m), p = price(m); return <article data-card={m.id} data-row className={"wb-card bd-card" + (away ? " is-away" : "")} onPointerDown={grab} onPointerEnter={() => { if (m.contact_id) router.prefetch(`/crm/client/${m.contact_id}`); }}>
    {m.mockup_cover && <Film cover={m.mockup_cover} video={m.mockup_video} id={m.contact_id} />}
    <div className="bd-top">{!m.mockup_cover && <Th name={nameOf(m)} biz={isClient(m.stage, m.card_on_file_at)} size={20} />}<button type="button" className="bd-open" onClick={() => { if (m.contact_id) router.push(`/crm/client/${m.contact_id}`); else setDeal({ id: m.id }); }}>{nameOf(m)}</button></div>
    <p className={"bd-next" + (d?.late ? " is-late" : "")}><K n={saidNo(m) ? "lost" : owed(m) ? "chat" : "go"} />{d && !saidNo(m) && !owed(m) ? d.say : m.stage === "lost" ? m.lost_reason || "Lost" : nextOf(m)}</p>
    <footer>{p > 0 && <em><K n="money" />{usd(p)}</em>}<span className={"bd-age" + (isSlow(m, mw.limits) ? " is-slow" : "")} title={isSlow(m, mw.limits) ? `Over the ${daysOf(mw.limits[m.stage as keyof StageDays])} limit for ${stageName(m.stage)}` : undefined}>{age(m.stage_changed_at)}</span></footer></article>; };
  return <div className="one">
    <Head icon="deals" title={only ? only.title : "Deals"} sub={only ? mw.mockups.filter(m => only.keep(m, mw.limits)).length || "" : [openSum > 0 && `${usd(openSum)} open`, late > 0 && `${late} ${late === 1 ? "mockup" : "mockups"} late`, slow > 0 && `${slow} sitting too long`].filter(Boolean).join(", ")} seg={only ? undefined : { label: "View", value: mode, options: [["board", "Board"], ["table", "Table"]], onPick: v => show(v as "board" | "table") }}>
      {!only && mode === "board" && lost > 0 && <button type="button" className="pbt hide-s" aria-pressed={showLost} onClick={() => setShowLost(v => !v)}>{showLost ? "Hide lost" : `Lost ${lost}`}</button>}
      <button type="button" className="pbt hide-s" onClick={onAutomations}>Automation deals</button><button type="button" className="pbt is-p" onClick={() => setAdding(true)}><I n="plus" />Add</button></Head>
    {mw.error && <p className="cs-err pin" role="alert">{mw.error}</p>}
    {!mw.ready ? <div className="tb-wait" aria-busy="true" /> : mode === "board" && !only ? <div className="pbody" ref={rows}><div className={"wb-cols bd-cols" + (spot ? " is-moving" : "")} ref={root} style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(182px, 1fr))` }}>{cols.map(c => <section key={c.k} className={"wb-col" + (over === c.k ? " is-over" : "") + (c.items.length ? "" : " is-none")} data-col={c.k} aria-label={c.label}>
      <header><StageMark s={c.k} /><b>{c.label}</b><span>{c.items.length || ""}</span>{isTimed(c.k) && <Limit label={c.label} days={mw.limits[c.k]} save={async n => { const ok = await mw.post({ action: "limit", stage: c.k, days: n }); if (ok) { toast(`${c.label}: flagged after ${daysOf(n)}`); window.dispatchEvent(new Event("cinder:needs")); } return ok; }} />}{c.sum > 0 && <span className="r">{usd(c.sum)}</span>}</header>
      <Cards spot={spot} col={c.k} items={c.items} none={<p className="wb-none">{EMPTY[c.k] ?? "Nothing lost."}</p>}>{card}</Cards></section>)}</div></div>
      : <Table<Mockup> key={view} of="deals" rows={only ? mw.mockups.filter(m => only.keep(m, mw.limits)) : mw.mockups} cols={columns} bulk={{ fields: BULK, set: setMany }} name={nameCell} nameLabel="Client" nameOf={nameOf} search={wordsOf} href={hrefOf} many={["deal", "deals"]} note={rows => { const no = rows.filter(saidNo).length; return no > 0 ? `, ${no} said no (left out)` : null; }} presets={only ? [{ name: only.title, view: {} }] : TABS} onSave={save} none={<>{only?.none ?? "No websites yet."} {only && <Link href="/crm/pipeline">See every deal</Link>}</>} />}
    {adding && <NewDeal onClose={() => setAdding(false)} onSave={async f => { const ok = await mw.post({ action: "add_lead", ...f }); if (ok) setAdding(false); return ok; }} />}
    {won && <Paid {...won} onDone={() => setWon(null)} />}
    {open && <DealPanel key={open.id + ((open as { stage?: string }).stage ?? "")} id={open.id} stage={(open as { stage?: MockupStage }).stage ?? null} onClose={close} onChanged={() => void mw.load()} />}
    {pay && <Payment m={pay} onClose={() => setPay(null)} save={async amount => { const ok = await mw.post({ action: "move", id: pay.id, stage: "paid", sale_amount: amount }); if (ok) { setWon({ name: nameOf(pay), amount, cover: pay.mockup_cover, video: pay.mockup_video }); setPay(null); } return ok; }} error={mw.error} />}
  </div>;
}

const daysOf = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
/** How long a deal can sit in this column before it's flagged. */
function Limit({ label, days, save }: { label: string; days: number; save: (n: number) => Promise<boolean> }) {
  const [open, setOpen] = useState(false), [v, setV] = useState(String(days)), n = cleanDays(v), shut = useCallback(() => setOpen(false), [setOpen]);
  return <span className="bd-lim"><Pop open={open} onOpen={() => { setV(String(days)); setOpen(true); }} onClose={shut} label={`${days}d limit`}><form className="bd-lf" aria-label={`Limit for ${label}`} onSubmit={async e => { e.preventDefault(); if (n && await save(n)) setOpen(false); }}><label htmlFor="bd-l">Flag after</label><input id="bd-l" autoFocus inputMode="numeric" value={v} onChange={e => setV(e.target.value)} onFocus={e => e.target.select()} />days<button type="submit" className="pbt is-p" disabled={!n}>Save</button></form></Pop></span>;
}

export function Payment({ m, onClose, save, error }: { m: Pick<Mockup, "company" | "name" | "website_price">; onClose: () => void; save: (amount: number) => Promise<boolean>; error: string }) {
  const [v, setV] = useState(m.website_price ? String(Number(m.website_price)) : ""), [busy, setBusy] = useState(false), [bad, setBad] = useState("");
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [onClose]);
  const n = Number(v.replace(/[$,\s]/g, ""));
  return <div className="pscrim" onClick={e => { if (e.target === e.currentTarget) onClose(); }}><form className="pdlg" role="dialog" aria-modal="true" aria-label="Record the payment" onSubmit={async e => { e.preventDefault(); const p = moveProblem("paid", { saleAmount: n }); if (p) { setBad(p); return; } setBusy(true); await save(n); setBusy(false); }}>
    <label htmlFor="wp-n">How much did {nameOf(m)} pay?</label><div className="wp-in">$<input id="wp-n" autoFocus inputMode="decimal" value={v} onChange={e => { setV(e.target.value); setBad(""); }} /></div>
    <p>Only count money that has cleared. It goes into your numbers.</p>{(bad || error) && <p className="cs-err" role="alert">{bad || error}</p>}
    <footer><button type="button" className="pbt" onClick={onClose}>Cancel</button><button type="submit" className="pbt is-p r" disabled={busy}>{busy ? "Saving" : "They paid"}</button></footer></form></div>;
}
