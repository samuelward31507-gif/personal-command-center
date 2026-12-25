"use client";

// Answering from the list on a phone: swipe a person right to answer, left when it's dealt with. The answer opens over the list, so he never loses his place.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { I } from "../pro";
import { Reply, type Detail } from "./thread";

const FAR = 84;
export function Swipe({ children, onAnswer, onDone }: { children: ReactNode; onAnswer: () => void; onDone?: () => void }) {
  const box = useRef<HTMLDivElement>(null), g = useRef<{ x: number; y: number; id: number; on: boolean; dx: number } | null>(null), swiped = useRef(false);
  const put = (dx: number, ease = false) => { const el = box.current; if (!el) return; el.style.setProperty("--dx", `${dx}px`); el.classList.toggle("is-back", ease); el.dataset.side = dx > 0 ? "answer" : dx < 0 ? "done" : ""; el.classList.toggle("is-far", Math.abs(dx) >= FAR); };
  const end = (go: boolean) => { const s = g.current; g.current = null; if (!s?.on) return; swiped.current = true; setTimeout(() => { swiped.current = false; }, 350); put(0, true); if (go && s.dx >= FAR) onAnswer(); else if (go && s.dx <= -FAR) onDone?.(); };
  return <div className="swp" ref={box} onClickCapture={e => { if (swiped.current) { e.preventDefault(); e.stopPropagation(); } }}
    onPointerDown={e => { if (e.pointerType === "mouse" || e.clientX < 22) return; g.current = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false, dx: 0 }; }}
    onPointerMove={e => {
      const s = g.current; if (!s || s.id !== e.pointerId) return; const dx = e.clientX - s.x, dy = e.clientY - s.y;
      if (!s.on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { g.current = null; return; } if (Math.abs(dx) < 10) return; s.on = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* the finger already left */ } }
      const want = dx < 0 && !onDone ? dx / 6 : dx; s.dx = want; put(Math.sign(want) * Math.min(Math.abs(want), FAR + Math.max(0, Math.abs(want) - FAR) / 3));
    }}
    onPointerUp={() => end(true)} onPointerCancel={() => end(false)}>
    <span className="swp-a" aria-hidden="true"><I n="pen" />Answer</span><span className="swp-d" aria-hidden="true">Done<I n="ok" /></span>
    {children}
  </div>;
}

/** Their last message and the box to answer it, over the list. */
export function Answer({ k, name, said, detail, needs, onClose, onDone }: { k: string; name: string; said: string; detail: Detail | null; needs: boolean; onClose: () => void; onDone: () => Promise<void> }) {
  const ref = useRef<HTMLElement>(null), [root] = useState(() => document.querySelector(".crm-app-shell") ?? document.body), ready = !!detail;
  useEffect(() => { const x = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", x); return () => window.removeEventListener("keydown", x); }, [onClose]);
  useEffect(() => { if (ready) { const t = ref.current?.querySelector("textarea"); t?.focus({ preventScroll: true }); if (t) t.selectionStart = t.selectionEnd = t.value.length; } }, [ready]);
  // An iPhone keyboard covers fixed things, so the sheet rides on top of it.
  useEffect(() => { const v = window.visualViewport, el = ref.current; if (!v || !el) return; const fit = () => { el.style.setProperty("--kb", `${Math.max(0, innerHeight - v.height - v.offsetTop)}px`); el.style.setProperty("--see", `${v.height}px`); }; fit(); v.addEventListener("resize", fit); v.addEventListener("scroll", fit); return () => { v.removeEventListener("resize", fit); v.removeEventListener("scroll", fit); }; }, []);
  const theirs = detail?.events.filter(e => e.kind === "reply") ?? [], mine = detail?.events.filter(e => e.kind === "sent").at(-1), last = theirs.filter(e => !mine || e.at > mine.at).slice(-3), show = last.length ? last.map(e => e.body) : [theirs.at(-1)?.body || said];
  return createPortal(<><button type="button" className="ans-v" aria-label="Close" onClick={onClose} /><section className="ans" ref={ref} role="dialog" aria-modal="true" aria-label={`Answer ${name}`}>
    <header><b>{name}</b><button type="button" className="pib" aria-label="Close" onClick={onClose}><I n="x" /></button></header>
    <div className="ans-s">{show.map((x, i) => <p key={i}>{x}</p>)}</div>
    {detail ? <Reply detail={detail} thread={{ k, name, needs }} onDone={onDone} /> : <div className="ans-w" aria-busy="true" />}
  </section></>, root);
}
