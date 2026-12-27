"use client";

// Every website deal, as a board or a table. Click one and it opens beside the board. Drag a card to move it.
import { openDeals } from "@/lib/open-deals";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cleanLink, moveProblem } from "@/lib/mockups";
import { Flip, gsap, still } from "../motion";
import { Film, I, PLACE_NAME, placeIcon, Ring, Split, stageName, Th, useRows } from "../pro";
import { Paid } from "../paid";
import { NewDeal } from "./new-deal";
import { openInspector } from "../shell-data";
import { MockupViewer, useMockups, type Mockup } from "./mockup-cards";

export const COLS = [["booked", "Wants a mockup"], ["in_progress", "In design"], ["sent", "Mockup sent"], ["approved", "Said yes"], ["paid", "Paid"]] as const;
const SOURCE: Record<string, string> = { referral: "Referral", website: "Your website", cold_call: "Cold call", other: "" };
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const price = (m: Mockup) => Number(m.stage === "paid" || m.stage === "live" ? m.received || m.website_price : m.website_price) || 0;
const nameOf = (m: Pick<Mockup, "company" | "name">) => m.company || m.name;
const colOf = (s: string) => (s === "live" ? "paid" : s);
export const age = (iso?: string) => { const d = iso ? Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86400000)) : 0; return d === 0 ? "Today" : d === 1 ? "1 day" : `${d} days`; };
export const NEXT: Record<string, string> = { booked: "Collect photos and info", in_progress: "Finish the homepage", sent: "Ask what they think", approved: "Get the agreement signed", paid: "Launch it", live: "Keep it running" };

type View = { title: string; none: string; keep: (m: Mockup) => boolean };
const signedZero = (m: Mockup) => !!m.card_on_file_at && !m.paid_at && m.stage !== "lost";
/** What the sidebar can narrow the list to. */
const VIEWS: Record<string, View> = {
  sent: { title: "Mockup sent", none: "No mockup is out right now.", keep: m => m.stage === "sent" },
  hot: { title: "Opened hot", none: "Nobody has opened their mockup in the last day.", keep: m => ["sent", "approved"].includes(m.stage) && !m.card_on_file_at && !!m.last_view_at && Date.now() - Date.parse(m.last_view_at) < 86_400_000 },
  signed: { title: "Signed $0 upfront", none: "Nobody has signed a $0 upfront deal yet.", keep: signedZero },
  paid: { title: "Paid", none: "Paid deals land here on their own.", keep: m => m.stage === "paid" || (m.stage === "live" && !signedZero(m)) },
  lost: { title: "Lost", none: "No lost deals.", keep: m => m.stage === "lost" },
};
export const stageOf = (m: Mockup) => (signedZero(m) && m.stage === "approved" ? "Signed, $0 upfront" : stageName(m.stage));
const nextOf = (m: Mockup) => (signedZero(m) ? m.stage === "live" ? "Start their monthly" : "Build their site" : m.stage === "lost" ? "" : NEXT[m.stage]);

export function WebsiteBoard({ onAutomations, view = "" }: { onAutomations: () => void; view?: string }) {
  const only = VIEWS[view] ?? null, router = useRouter(), mw = useMockups(m => only ? true : m.stage !== "lost"), [open, setOpen] = useState<string | null>(null), [mode, setMode] = useState<"board" | "table">("board"), [edit, setEdit] = useState<string | null>(null), [adding, setAdding] = useState(false), [pay, setPay] = useState<Mockup | null>(null), [won, setWon] = useState<{ name: string; amount: number; cover?: string; video?: string } | null>(null), [over, setOver] = useState<string | null>(null);
  const flip = useRef<Flip.FlipState | null>(null), rows = useRows(mw.ready, mode, true);
  useEffect(() => { const id = new URLSearchParams(window.location.search).get("client"); if (id) setOpen(id); try { if (localStorage.getItem("cinder.deals") === "table") setMode("table"); } catch { /* private window */ } }, []);
  useEffect(() => { const on = (e: Event) => setOpen((e as CustomEvent<string>).detail); window.addEventListener("cinder:client", on); return () => window.removeEventListener("cinder:client", on); }, []);
  const show = (m: "board" | "table") => { setMode(m); try { localStorage.setItem("cinder.deals", m); } catch { /* private window */ } }, close = useCallback(() => setOpen(null), []);
  const cols = useMemo(() => COLS.map(([k, label]) => { const items = mw.mockups.filter(m => colOf(m.stage) === k); return { k, label, items, sum: items.reduce((a, m) => a + price(m), 0) }; }), [mw.mockups]);
  useEffect(() => { const s = flip.current; flip.current = null; if (s) Flip.from(s, { targets: ".wb-card", duration: 0.35, ease: "snap" }); }, [mw.mockups]);

  const move = async (m: Mockup, stage: string) => {
    if (colOf(m.stage) === stage) return;
    if (stage === "paid") { setPay(m); return; }
    const before = mw.mockups;
    if (!still()) flip.current = Flip.getState(".wb-card");
    mw.setMockups(l => l.map(x => x.id === m.id ? { ...x, stage } : x));
    if (!await mw.post({ action: "move", id: m.id, stage })) mw.setMockups(before);
  };
  // Pick a card up and drop it in another column. A tap opens it.
  const grab = (e: React.PointerEvent<HTMLElement>, m: Mockup) => {
    if (e.button !== 0 || e.pointerType === "touch") return;
    const el = e.currentTarget, x0 = e.clientX, y0 = e.clientY; let on = false, to: string | null = null;
    const drag = (v: PointerEvent) => {
      const dx = v.clientX - x0, dy = v.clientY - y0;
      if (!on) { if (Math.hypot(dx, dy) < 6) return; on = true; el.classList.add("is-up"); }
      gsap.set(el, { x: dx, y: dy });
      to = [...document.querySelectorAll<HTMLElement>(".wb-col")].find(c => { const r = c.getBoundingClientRect(); return v.clientX >= r.left && v.clientX <= r.right; })?.dataset.k ?? null; setOver(to);
    };
    const drop = () => {
      window.removeEventListener("pointermove", drag); window.removeEventListener("pointerup", drop); window.removeEventListener("pointercancel", drop); setOver(null);
      if (!on) return;
      el.addEventListener("click", c => { c.stopPropagation(); c.preventDefault(); }, { capture: true, once: true });
      const done = () => { el.classList.remove("is-up"); gsap.set(el, { clearProps: "transform" }); };
      if (to && to !== colOf(m.stage) && to !== "paid") { const s = Flip.getState(".wb-card"); done(); void move(m, to); flip.current = still() ? null : s; }
      else { gsap.to(el, { x: 0, y: 0, duration: 0.3, ease: "snap", onComplete: done }); if (to === "paid") void move(m, "paid"); }
    };
    window.addEventListener("pointermove", drag); window.addEventListener("pointerup", drop); window.addEventListener("pointercancel", drop);
  };

  const current = open ? mw.mockups.find(m => m.id === open) ?? null : null, editing = edit ? mw.mockups.find(m => m.id === edit) : null, openSum = openDeals(mw.mockups.map(m => ({ stage: m.stage, price: m.website_price }))).total;
  return <Split onClose={close} label="Client" panel={current ? <Client key={current.id} m={current} onClose={close} onEdit={() => setEdit(current.id)} onMove={s => void move(current, s)} /> : null}>
    <div className="phd"><h1>{only ? only.title : "Deals"}</h1>{only && <span>{mw.ready ? mw.mockups.filter(m => only.keep(m)).length || "" : ""}</span>}<div className="pseg" role="group" aria-label="View" hidden={!!only}><button type="button" aria-pressed={mode === "board"} onClick={() => show("board")}>Board</button><button type="button" aria-pressed={mode === "table"} onClick={() => show("table")}>Table</button></div>{openSum > 0 && !only && <span className="hide-s">{usd(openSum)} open</span>}<button type="button" className="pbt r hide-s" onClick={onAutomations}>Automation deals</button><button type="button" className="pbt is-q" onClick={() => setAdding(true)}><I n="plus" />Add</button></div>
    {mw.error && !editing && <p className="cs-err pin" role="alert">{mw.error}</p>}
    <div className="pbody" ref={rows} aria-busy={!mw.ready}>
      {mw.ready && !only && !mw.mockups.length && !mw.error && <p className="pin pnone">No websites yet. The first one shows up as soon as someone says yes to a homepage.</p>}
      {mw.ready && only && !mw.mockups.some(only.keep) && <p className="pin pnone">{only.none} <Link href="/crm/pipeline">See every deal</Link></p>}
      {mw.ready && (only ? mw.mockups.some(only.keep) : mw.mockups.length > 0) && (mode === "board" && !only ? <div className="wb-cols" style={{ gridTemplateColumns: cols.map(c => c.items.length ? "minmax(200px, 1fr)" : over === c.k ? "minmax(176px, .6fr)" : "minmax(164px, .46fr)").join(" ") }}>{cols.map(c => <section key={c.k} className={"wb-col" + (over === c.k ? " is-over" : "") + (c.items.length ? c.items.length > 6 ? " is-many" : "" : " is-none")} data-k={c.k} aria-label={c.label}>
        <header><Ring stage={c.k} /><b>{c.label}</b><span>{c.items.length || ""}</span>{c.sum > 0 && <span className="r">{usd(c.sum)}</span>}</header>
        {!c.items.length && <p className="wb-none">{EMPTY[c.k]}</p>}
        {c.items.map(m => <button key={m.id} type="button" data-row className="wb-card" data-flip-id={m.id} aria-current={open === m.id} onPointerDown={e => grab(e, m)} onPointerEnter={() => { if (m.contact_id) router.prefetch(`/crm/client/${m.contact_id}`); }} onClick={() => { if (m.contact_id) router.push(`/crm/client/${m.contact_id}`); else setOpen(m.id); }}>{m.mockup_cover && <Film cover={m.mockup_cover} video={m.mockup_video} id={m.contact_id} />}<span><b>{nameOf(m)}</b><em>{price(m) ? usd(price(m)) : ""}</em></span><small>{m.origin && <i title={`From ${PLACE_NAME[m.origin] ?? "a message"}`}><I n={placeIcon(m.origin)} /></i>}<span>{nextOf(m)}</span><em>{age(m.stage_changed_at)}</em></small></button>)}
      </section>)}</div>
        : <div className="ptab"><div className="prow is-head"><i /><span>Client</span><span>Stage</span><span>Next</span><span className="e">Price</span><span>Came from</span><span className="e">In this stage</span></div>
          {(only ? mw.mockups.filter(only.keep) : [...cols].reverse().flatMap(c => c.items)).map(m => <button key={m.id} type="button" data-row className="prow" aria-current={open === m.id} onClick={() => setOpen(m.id)}><Th name={nameOf(m)} cover={m.mockup_cover} /><b>{nameOf(m)}</b><span className="s"><Ring stage={m.stage} />{stageOf(m)}</span><span>{nextOf(m)}</span><span className="e">{price(m) ? usd(price(m)) : ""}</span><span>{from(m)}</span><span className="e">{age(m.stage_changed_at)}</span></button>)}</div>)}
    </div>
    {adding && <NewDeal onClose={() => setAdding(false)} onSave={async f => { const ok = await mw.post({ action: "add_lead", ...f }); if (ok) setAdding(false); return ok; }} />}
    {won && <Paid {...won} onDone={() => setWon(null)} />}
    {editing && <MockupViewer key={editing.id} m={editing} error={mw.error} onClose={() => setEdit(null)} post={mw.post} />}
    {pay && <Payment m={pay} onClose={() => setPay(null)} save={async amount => { const ok = await mw.post({ action: "move", id: pay.id, stage: "paid", sale_amount: amount }); if (ok) { setWon({ name: nameOf(pay), amount, cover: pay.mockup_cover, video: pay.mockup_video }); setPay(null); } return ok; }} error={mw.error} />}
  </Split>;
}
const EMPTY: Record<string, string> = { booked: "People who say yes to a free homepage land here.", in_progress: "Nothing being designed.", sent: "No mockup out right now.", approved: "Drag a deal here when they say yes.", paid: "Paid deals land here on their own." };
const from = (m: Mockup) => m.partner_name ? `Referred by ${m.partner_name}` : (m.origin && PLACE_NAME[m.origin]) || SOURCE[m.source ?? ""] || "";

/** One client beside the board: what stage, what's next, their homepage and the notes. */
function Client({ m, onClose, onEdit, onMove }: { m: Mockup; onClose: () => void; onEdit: () => void; onMove: (stage: string) => void }) {
  const name = nameOf(m), link = cleanLink(m.mockup_link) || "", [copied, setCopied] = useState(false), i = COLS.findIndex(([k]) => k === colOf(m.stage)), next = i >= 0 && i < COLS.length - 1 ? COLS[i + 1] : null;
  return <>
    <div className="phd"><button type="button" className="pib is-back" aria-label="Back" onClick={onClose}><I n="back" /></button><span className="cr">Deals</span><b>{name}</b>{m.contact_id && <Link className="pbt r" href={`/crm/client/${m.contact_id}`}>Open page</Link>}<button type="button" className={"pib is-x" + (m.contact_id ? "" : " r")} aria-label="Close" onClick={onClose}><I n="x" /></button></div>
    <div className="pbody"><div className="pdoc"><h2>{name}</h2>
      <div className="ppr"><span><Ring stage={m.stage} />{stageOf(m)}</span><span><I n="money" />{price(m) ? usd(price(m)) : "No price yet"}</span><span><I n="clock" />{age(m.stage_changed_at)}</span>{m.company && m.name && m.name !== m.company && <span><I n="people" />{m.name}</span>}{from(m) && <span><I n="share" />{from(m)}</span>}</div>
      {m.mockup_cover && <a className="pshot" href={link || undefined} target="_blank" rel="noreferrer"><Film cover={m.mockup_cover} video={m.mockup_video} alt={`${name}'s homepage`} play /><span><I n="link" />Homepage mockup</span></a>}
      <h3>Move it along</h3><div className="pstep" role="group" aria-label="Stage">{COLS.map(([k, label], x) => <button key={k} type="button" aria-pressed={x === i} onClick={() => onMove(k)}><Ring stage={k} />{label}{x === i && <I n="ok" />}</button>)}</div>
      {m.notes && <><h3>Notes</h3><p className="pnote">{m.notes}</p></>}</div></div>
    <div className="pcomp"><p><b>Next:</b> {(nextOf(m) || "nothing, this one is closed").toLowerCase()}</p><footer>{link && <button type="button" className="pbt" onClick={() => void navigator.clipboard.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => {})}>{copied ? "Copied" : "Copy link"}</button>}<button type="button" className="pbt" onClick={onEdit}><I n="pen" />{m.mockup_video ? "Video and notes" : "Edit"}</button><button type="button" className="pbt" onClick={() => openInspector({ contact: m.contact_id, lead: m.id, name })}><I n="eye" />Mockup activity</button>{next && !signedZero(m) && <button type="button" className="pbt is-p r" onClick={() => onMove(next[0])}>{next[0] === "paid" ? "They paid" : `Move to ${next[1]}`}</button>}</footer></div>
  </>;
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
