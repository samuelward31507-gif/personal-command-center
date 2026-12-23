"use client";

// Every website deal as a picture of the site. Drag one across; when money lands, the screen says so.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { cleanLink, moveProblem, stageLabel } from "@/lib/mockups";
import { count, Flip, gsap, nameTint, paint, readCovers, rise, shot, still, useEnter, useTintedMenu, useTints, type Tint } from "../motion";
import { MockupViewer, useMockups, type Mockup } from "./mockup-cards";

const COLS = [["booked", "Wants a mockup"], ["in_progress", "In design"], ["sent", "Mockup sent"], ["approved", "Said yes"], ["paid", "Paid"]] as const;
const SOURCE: Record<string, string> = { referral: "Referral", website: "Your website", cold_call: "Cold call", other: "" };
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const price = (m: Mockup) => Number(m.stage === "paid" || m.stage === "live" ? m.received || m.website_price : m.website_price) || 0;
const nameOf = (m: Mockup) => m.company || m.name;
const colOf = (s: string) => (s === "live" ? "paid" : s);
const age = (iso?: string) => { const d = iso ? Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86400000)) : 0; return d === 0 ? "Today" : d === 1 ? "1 day" : `${d} days`; };
type Box = { top: number; left: number; right: number; bottom: number; width: number };
const clip = (b: Box) => `inset(${b.top}px ${innerWidth - b.right}px ${innerHeight - b.bottom}px ${b.left}px)`;

export function WebsiteBoard({ onAutomations }: { onAutomations: () => void }) {
  const mw = useMockups(m => m.stage !== "lost");
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState<{ id: string; from: Box | null } | null>(null);
  const [edit, setEdit] = useState<string | null>(null);
  const [pay, setPay] = useState<Mockup | null>(null);
  const [won, setWon] = useState<{ m: Mockup; amount: number } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null), flip = useRef<Flip.FlipState | null>(null);
  const tints = useTints(mw.mockups.map(m => ({ key: m.id, name: nameOf(m), cover: m.mockup_cover })));
  const tint = (m: Mockup) => tints[m.id] ?? nameTint(nameOf(m));
  useEffect(() => { if (mw.ready && !shown) void readCovers(mw.mockups.map(m => m.mockup_cover)).then(() => setShown(true)); }, [mw.ready, mw.mockups, shown]);

  const cols = useMemo(() => COLS.map(([k, label]) => { const items = mw.mockups.filter(m => colOf(m.stage) === k); return { k, label, items, sum: items.reduce((a, m) => a + price(m), 0) }; }), [mw.mockups]);

  // The cards are dealt out from one stack.
  useEnter(root, el => {
    if (!shown) return;
    const u = innerWidth / 90, cx = innerWidth / 2, cy = innerHeight * 0.6;
    el.querySelectorAll<HTMLElement>(".wb-card").forEach((c, i) => { const r = c.getBoundingClientRect(); gsap.from(c, { x: cx - r.left - r.width / 2, y: cy - r.top - r.height / 2, rotation: (i % 5 - 2) * 4, scale: 1.25, duration: 0.95, ease: "snap", delay: 0.1 + i * 0.03, clearProps: "transform" }); });
    el.querySelectorAll<HTMLElement>(".wb-col h2").forEach((h, i) => count(h, Number(h.dataset.n), h.dataset.usd ? usd : n => String(Math.round(n)), { delay: 0.3 + i * 0.05 }));
    gsap.from(el.querySelectorAll(".wb-col > header"), { opacity: 0, y: u, duration: 0.4, ease: "snap", stagger: 0.04, delay: 0.2 });
  }, [shown]);
  useEffect(() => { const s = flip.current; flip.current = null; if (s) Flip.from(s, { targets: ".wb-card", duration: 0.6, ease: "snap" }); }, [mw.mockups]);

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
    const el = e.currentTarget, x0 = e.clientX, y0 = e.clientY; let px = x0, on = false, to: string | null = null;
    const drag = (v: PointerEvent) => {
      const dx = v.clientX - x0, dy = v.clientY - y0;
      if (!on) { if (Math.hypot(dx, dy) < 6) return; on = true; el.classList.add("is-up"); }
      gsap.set(el, { x: dx, y: dy }); gsap.to(el, { rotation: gsap.utils.clamp(-8, 8, (v.clientX - px) * 0.7), scale: 1.04, duration: 0.25, overwrite: "auto" }); px = v.clientX;
      to = [...document.querySelectorAll<HTMLElement>(".wb-col")].find(c => { const r = c.getBoundingClientRect(); return v.clientX >= r.left && v.clientX <= r.right; })?.dataset.k ?? null; setOver(to);
    };
    const drop = () => {
      window.removeEventListener("pointermove", drag); window.removeEventListener("pointerup", drop); window.removeEventListener("pointercancel", drop); setOver(null);
      if (!on) return;
      el.addEventListener("click", c => { c.stopPropagation(); c.preventDefault(); }, { capture: true, once: true });
      const done = () => { el.classList.remove("is-up"); gsap.set(el, { clearProps: "transform" }); };
      if (to && to !== colOf(m.stage) && to !== "paid") { const s = Flip.getState(".wb-card"); gsap.killTweensOf(el); done(); void move(m, to); flip.current = still() ? null : s; }
      else { gsap.killTweensOf(el); gsap.to(el, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.5, ease: "snap", onComplete: done }); if (to === "paid") void move(m, "paid"); }
    };
    window.addEventListener("pointermove", drag); window.addEventListener("pointerup", drop); window.addEventListener("pointercancel", drop);
  };

  const current = open ? mw.mockups.find(m => m.id === open.id) : null, editing = edit ? mw.mockups.find(m => m.id === edit) : null;
  return <div className="wb" ref={root}>
    <div className="cs-side"><button type="button" onClick={onAutomations}>Automation deals</button><Link href="/crm/referrals/mockups">Add a website deal</Link></div>
    {mw.error && !editing && <p className="cs-err" role="alert">{mw.error}</p>}
    {shown && <div className="wb-cols">{cols.map(c => <section key={c.k} className={"wb-col" + (over === c.k ? " is-over" : "")} data-k={c.k} aria-label={c.label}>
      <header><p>{c.label}{c.sum > 0 && ` ${c.items.length}`}</p><h2 className="dx" data-n={c.sum || c.items.length} data-usd={c.sum > 0 || undefined}>{c.sum > 0 ? usd(c.sum) : c.items.length}</h2></header>
      {c.items.map(m => <button key={m.id} type="button" className="wb-card" data-flip-id={m.id} onPointerDown={e => grab(e, m)} onClick={e => { const p = e.currentTarget.querySelector(".wb-pic")!.getBoundingClientRect(); setOpen({ id: m.id, from: { top: p.top, left: p.left, right: p.right, bottom: p.bottom, width: p.width } }); }}>
        <span className="wb-pic dx" style={{ ...paint(tint(m)), ...shot(m.mockup_cover) }}>{!m.mockup_cover && nameOf(m)}</span>
        <span className="wb-meta"><span>{m.mockup_cover ? nameOf(m) : m.stage === "live" ? "Live" : ""}</span><span>{price(m) ? usd(price(m)) : age(m.stage_changed_at)}</span></span></button>)}
    </section>)}</div>}
    {shown && !mw.mockups.length && !mw.error && <div className="wb-zero"><h1 className="dx">No websites yet</h1><p>Your first one shows up here as soon as someone says yes to a mockup.</p></div>}
    {current && !editing && <Client key={current.id} m={current} tint={tint(current)} from={open!.from} onClose={() => setOpen(null)} onEdit={() => setEdit(current.id)} onMove={s => void move(current, s)} />}
    {editing && <MockupViewer key={editing.id} m={editing} error={mw.error} onClose={() => setEdit(null)} post={mw.post} />}
    {pay && <Payment m={pay} tint={tint(pay)} onClose={() => setPay(null)} save={async amount => { const ok = await mw.post({ action: "move", id: pay.id, stage: "paid", sale_amount: amount }); if (ok) { setOpen(null); setWon({ m: pay, amount }); setPay(null); } return ok; }} error={mw.error} />}
    {won && <Won {...won} tint={tint(won.m)} onDone={() => setWon(null)} />}
  </div>;
}

/** One client: their colour fills the screen and their mockup grows out of the card. */
function Client({ m, tint, from, onClose, onEdit, onMove }: { m: Mockup; tint: Tint; from: Box | null; onClose: () => void; onEdit: () => void; onMove: (stage: string) => void }) {
  const ref = useRef<HTMLDivElement>(null), name = nameOf(m), link = cleanLink(m.mockup_link) || "", [copied, setCopied] = useState(false);
  useTintedMenu(true);
  useEffect(() => { const back = document.activeElement as HTMLElement | null; ref.current?.focus(); const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", k); document.body.style.overflow = "hidden"; return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; back?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEnter(ref, el => {
    if (from) { gsap.fromTo(el, { clipPath: clip(from) }, { clipPath: "inset(0px 0px 0px 0px)", duration: 0.8, ease: "wipe", clearProps: "clipPath" }); const im = el.querySelector(".wc-shot"); if (im) { const r = im.getBoundingClientRect(); gsap.from(im, { x: from.left - r.left, y: from.top - r.top, scale: from.width / r.width, transformOrigin: "0 0", duration: 0.8, ease: "wipe" }); } }
    rise(el.querySelector("h1"), { duration: 0.7, stagger: 0.018, delay: 0.42 }, "chars");
    gsap.from(el.querySelectorAll(".wc-row, .wc-figs > div, .wc-acts"), { opacity: 0, y: 14, duration: 0.5, ease: "snap", stagger: 0.045, delay: 0.62 });
  }, []);
  const i = COLS.findIndex(([k]) => k === colOf(m.stage)), next = i >= 0 && i < COLS.length - 1 ? COLS[i + 1] : null, src = m.partner_name ? `Referred by ${m.partner_name}` : SOURCE[m.source ?? ""] || "";
  return <div className="wc" style={paint(tint)} ref={ref} role="dialog" aria-modal="true" aria-label={name} tabIndex={-1}>
    <button type="button" className="wc-x" onClick={onClose}>Close</button>
    <h1 className={"dx" + (name.length > 22 ? " is-long" : "")}>{name}</h1>
    <div className="wc-body"><div className="wc-info">
      <div className="wc-figs"><div><b className="dx">{price(m) ? usd(price(m)) : "No price"}</b><span>{m.stage === "paid" || m.stage === "live" ? "paid so far" : price(m) ? "quoted" : "set yet"}</span></div><div><b className="dx">{age(m.stage_changed_at)}</b><span>{stageLabel(m.stage).toLowerCase()}</span></div></div>
      <dl>{m.company && m.name && m.name !== m.company && <div className="wc-row"><dt>Person</dt><dd>{m.name}</dd></div>}{src && <div className="wc-row"><dt>From</dt><dd>{src}</dd></div>}{m.notes && <div className="wc-row"><dt>Notes</dt><dd>{m.notes}</dd></div>}</dl>
      <div className="wc-acts">{next && <button type="button" className="wc-btn" onClick={() => onMove(next[0])}>{next[0] === "paid" ? "They paid" : `Move to ${next[1]}`}</button>}{link && <a href={link} target="_blank" rel="noreferrer">Open the site</a>}{link && <button type="button" onClick={() => void navigator.clipboard.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => {})}>{copied ? "Copied" : "Copy link"}</button>}<button type="button" onClick={onEdit}>{m.mockup_video ? "Video and notes" : "Edit"}</button>{m.contact_id && <Link href={`/crm?contact=${m.contact_id}`}>Full record</Link>}</div>
    </div>{m.mockup_cover && <div className="wc-shot" role="img" aria-label={`${name}'s mockup`} style={shot(m.mockup_cover)} />}</div>
  </div>;
}

function Payment({ m, tint, onClose, save, error }: { m: Mockup; tint: Tint; onClose: () => void; save: (amount: number) => Promise<boolean>; error: string }) {
  const [v, setV] = useState(m.website_price ? String(Number(m.website_price)) : ""), [busy, setBusy] = useState(false), [bad, setBad] = useState("");
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopImmediatePropagation(); onClose(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [onClose]);
  useEnter(ref, el => { gsap.fromTo(el, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.6, ease: "wipe" }); }, []);
  const n = Number(v.replace(/[$,\s]/g, ""));
  return <form className="wp" style={paint(tint)} ref={ref} role="dialog" aria-modal="true" aria-label="Record the payment" onSubmit={async e => { e.preventDefault(); const p = moveProblem("paid", { saleAmount: n }); if (p) { setBad(p); return; } setBusy(true); await save(n); setBusy(false); }}>
    <label className="dx" htmlFor="wp-n">How much did {nameOf(m)} pay?</label>
    <div className="wp-in dx">$<input id="wp-n" className="dx" autoFocus inputMode="decimal" value={v} onChange={e => { setV(e.target.value); setBad(""); }} /></div>
    <p>Only count money that has cleared. This records the payment in your numbers.</p>{(bad || error) && <p role="alert"><b>{bad || error}</b></p>}
    <div className="wc-acts"><button type="submit" className="wc-btn" disabled={busy}>{busy ? "Saving…" : "They paid"}</button><button type="button" onClick={onClose}>Cancel</button></div>
  </form>;
}

function Won({ m, amount, tint, onDone }: { m: Mockup; amount: number; tint: Tint; onDone: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useTintedMenu(true);
  useEffect(() => { const t = setTimeout(onDone, 3600); return () => clearTimeout(t); }, [onDone]);
  useEnter(ref, el => { gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "wipe" }); const b = el.querySelector("b"), w = rise(b, { stagger: 0.045, delay: 0.4 }, "chars"); gsap.fromTo([b, w], { fontStretch: "75%" }, { fontStretch: "110%", duration: 1.2, ease: "snap", delay: 0.5 }); rise(el.querySelector("p"), { delay: 0.6 }); gsap.to(el, { clipPath: "inset(100% 0 0% 0)", duration: 0.6, ease: "wipe", delay: 2.9 }); }, []);
  return <button type="button" className="ww" style={paint(tint)} ref={ref} onClick={onDone} aria-label={`${nameOf(m)} paid ${usd(amount)}. Close.`}><p>{nameOf(m)} is in. {usd(amount)} cleared.</p><b className="dx">Paid</b></button>;
}
