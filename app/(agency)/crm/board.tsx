"use client";

// How a card moves on every board. Pick it up and it lifts; a gap opens where it will land; let go and it settles there.
// Mouse and pen drag at once. A finger holds for a moment first, so scrolling still scrolls. Shift and an arrow key moves it too.
// A board marks its columns with data-col and its cards with data-card, and draws them with <Cards>.
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as Press, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Flip, gsap, still } from "./motion";
import "./board.css";

/** Which card is up, and the gap it would drop into. */
export type Spot = { id: string; from: string; col: string; at: number; h: number };
export type Board = { spot: Spot | null; root: (el: HTMLDivElement | null) => void; grab: (e: Press<HTMLElement>) => void };
const HOLD = 220, EDGE = 64;

/** The list after a drop: the card in its new column, and that column in the order it was left in. */
export function placed<T extends { id: string }>(list: T[], id: string, change: Partial<T>, order: string[]): T[] {
  const next = list.map(x => (x.id === id ? { ...x, ...change } : x)), at = new Map(next.map(x => [x.id, x]));
  return [...next.filter(x => !order.includes(x.id)), ...order.flatMap(k => at.get(k) ?? [])];
}

const cardsIn = (col: HTMLElement) => [...col.querySelectorAll<HTMLElement>("[data-card]")];
const scroller = (el: HTMLElement, way: "x" | "y") => {
  for (let p: HTMLElement | null = el; p; p = p.parentElement) {
    const s = getComputedStyle(p); if (/auto|scroll/.test(way === "x" ? s.overflowX : s.overflowY) && (way === "x" ? p.scrollWidth > p.clientWidth + 1 : p.scrollHeight > p.clientHeight + 1)) return p;
  }
  return null;
};

/** `sorted`: this board keeps its own order, so a card only changes column and lands on top. */
export function useBoard(onDrop: (id: string, col: string, order: string[], from: string) => void, sorted = false): Board {
  const [spot, setSpot] = useState<Spot | null>(null), box = useRef<HTMLDivElement | null>(null), live = useRef<Spot | null>(null), busy = useRef(false), stop = useRef<(() => void) | null>(null), flip = useRef<Flip.FlipState | null>(null), drop = useRef(onDrop);
  useEffect(() => { drop.current = onDrop; });
  useEffect(() => () => stop.current?.(), []);
  // Cards slide out of the way instead of jumping.
  useLayoutEffect(() => { const s = flip.current; flip.current = null; if (s) Flip.from(s, { duration: 0.18, ease: "snap", overwrite: true }); }, [spot]);
  const show = useCallback((s: Spot | null) => {
    if (s && !still() && box.current && live.current) { const near = [live.current.col, s.col].flatMap(k => cardsIn(box.current!.querySelector<HTMLElement>(`[data-col="${k}"]`)!)).filter(c => c.dataset.card !== s.id); if (near.length) flip.current = Flip.getState(near); }
    live.current = s; setSpot(s);
  }, []);

  // A held finger must not scroll the page. The listener has to be there before the touch starts.
  const root = useCallback((el: HTMLDivElement | null) => {
    box.current = el; if (!el) return;
    const hold = (e: TouchEvent) => { if (live.current && e.cancelable) e.preventDefault(); }, no = (e: Event) => e.preventDefault(), menu = (e: Event) => { if (busy.current) e.preventDefault(); };
    const keys = (e: KeyboardEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>("[data-card]"), col = card?.closest<HTMLElement>("[data-col]");
      if (!card || !col || !e.key.startsWith("Arrow") || e.metaKey || e.ctrlKey || e.altKey || live.current) return;
      const cols = [...el.querySelectorAll<HTMLElement>("[data-col]")], c = cols.indexOf(col), mine = cardsIn(col), i = mine.indexOf(card), side = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0, up = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
      e.preventDefault(); e.stopPropagation();
      const focus = (x?: HTMLElement) => (x?.matches("button, a") ? x : x?.querySelector<HTMLElement>("button, a"))?.focus();
      if (!e.shiftKey) { if (up) focus(mine[i + up]); else for (let k = c + side; cols[k]; k += side) { const l = cardsIn(cols[k]); if (l.length) { focus(l[Math.min(i, l.length - 1)]); break; } } return; }
      const id = card.dataset.card!, ids = mine.map(x => x.dataset.card!), back = () => requestAnimationFrame(() => focus(el.querySelector<HTMLElement>(`[data-card="${id}"]`) ?? undefined));
      if (up) { const to = i + up; if (sorted || to < 0 || to >= ids.length) return; ids.splice(i, 1); ids.splice(to, 0, id); drop.current(id, col.dataset.col!, ids, col.dataset.col!); back(); return; }
      const to = cols[c + side]; if (!to) return; const l = cardsIn(to).map(x => x.dataset.card!); l.splice(Math.min(i, l.length), 0, id); drop.current(id, to.dataset.col!, l, col.dataset.col!); back();
    };
    el.addEventListener("touchmove", hold, { passive: false }); el.addEventListener("dragstart", no); el.addEventListener("contextmenu", menu); el.addEventListener("keydown", keys);
    return () => { box.current = null; el.removeEventListener("touchmove", hold); el.removeEventListener("dragstart", no); el.removeEventListener("contextmenu", menu); el.removeEventListener("keydown", keys); };
  }, [sorted]);

  const grab = useCallback((e: Press<HTMLElement>) => {
    const el = e.currentTarget, id = el.dataset.card, home = el.closest<HTMLElement>("[data-col]"), board = box.current;
    if (e.button !== 0 || !e.isPrimary || !id || !home || !board || busy.current) return;
    const touch = e.pointerType === "touch", x0 = e.clientX, y0 = e.clientY, from = home.dataset.col!, start = cardsIn(home).indexOf(el), was = el.getBoundingClientRect();
    let x = x0, y = y0, up = false, ghost: HTMLElement | null = null, tick = 0, wait = 0, offX = 0, offY = 0, sx: HTMLElement | null = null, sy: HTMLElement | null = null;
    busy.current = true;

    const lift = () => {
      up = true; ghost = el.cloneNode(true) as HTMLElement; ghost.classList.add("bd-ghost"); ghost.removeAttribute("data-card"); ghost.removeAttribute("data-flip-id"); ghost.setAttribute("aria-hidden", "true"); ghost.inert = true;
      ghost.style.width = was.width + "px"; ghost.style.height = was.height + "px"; (el.closest(".crm-app-shell") ?? document.body).append(ghost);
      const g = ghost.getBoundingClientRect(); offX = was.left - g.left; offY = was.top - g.top; // a transformed parent would otherwise shift it
      sx = scroller(board, "x"); sy = scroller(board, "y"); document.documentElement.classList.add("bd-moving"); getSelection()?.removeAllRanges();
      show({ id, from, col: from, at: start, h: was.height }); follow(); tick = requestAnimationFrame(edge);
    };
    const follow = () => { if (ghost) ghost.style.transform = `translate3d(${offX + x - x0}px, ${offY + y - y0}px, 0)`; };
    const aim = () => {
      const s = live.current; if (!s) return; let best: HTMLElement | null = null, least = Infinity;
      for (const c of board.querySelectorAll<HTMLElement>("[data-col]")) { const r = c.getBoundingClientRect(); if (!r.width) continue; const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); if (d < least) { least = d; best = c; } }
      if (!best) return;
      // Measured from layout, not from the screen, so cards still sliding don't change the answer. The gap itself is left out.
      const r = best.getBoundingClientRect(), gap = best.querySelector<HTMLElement>(".bd-slot"), mid = y - y0 + was.top + was.height / 2, space = gap ? gap.offsetHeight + 6 : 0; let at = 0;
      for (const c of cardsIn(best)) { if (c.dataset.card === id) continue; const past = gap && gap.offsetTop < c.offsetTop ? space : 0; if (mid > r.top + c.offsetTop - past + c.offsetHeight / 2) at++; else break; }
      if (sorted) at = best.dataset.col === from ? start : 0;
      if (best.dataset.col !== s.col || at !== s.at) show({ ...s, col: best.dataset.col!, at });
    };
    const edge = () => {
      const pull = (v: number, a: number, b: number) => (v < a + EDGE ? -(a + EDGE - v) : v > b - EDGE ? v - (b - EDGE) : 0) / 5;
      if (sx) { const r = sx.getBoundingClientRect(); sx.scrollLeft += pull(x, Math.max(r.left, 0), Math.min(r.right, innerWidth)); }
      if (sy) { const r = sy.getBoundingClientRect(); sy.scrollTop += pull(y, Math.max(r.top, 0), Math.min(r.bottom, innerHeight)); }
      aim(); tick = requestAnimationFrame(edge);
    };
    const move = (v: PointerEvent) => {
      if (v.pointerId !== e.pointerId) return; x = v.clientX; y = v.clientY;
      if (!up) { const far = Math.hypot(x - x0, y - y0); if (touch ? far > 9 : far > 5) { if (touch) end(); else lift(); } return; }
      follow();
    };
    const off = () => { clearTimeout(wait); cancelAnimationFrame(tick); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", done); window.removeEventListener("pointercancel", end); window.removeEventListener("keydown", esc, true); window.removeEventListener("blur", end); };
    const clear = () => { ghost?.remove(); ghost = null; document.documentElement.classList.remove("bd-moving"); busy.current = false; stop.current = null; };
    // Let go anywhere that isn't a new place, or press Escape, and it goes back where it came from.
    const settle = (after?: () => void) => {
      const g = ghost, slot = board.querySelector<HTMLElement>(".bd-slot"), finish = () => { flushSync(() => { flip.current = null; live.current = null; setSpot(null); after?.(); }); clear(); };
      if (!g || !slot || still()) { finish(); return; }
      const a = g.getBoundingClientRect(), b = slot.getBoundingClientRect(); g.classList.add("is-landing");
      gsap.to(g, { x: `+=${b.left - a.left}`, y: `+=${b.top - a.top}`, duration: 0.2, ease: "snap", onComplete: finish });
    };
    const end = () => { off(); if (!up) { clear(); return; } const s = live.current; if (s) flushSync(() => show({ ...s, col: from, at: start })); settle(); };
    const done = (v: PointerEvent) => {
      if (v.pointerId !== e.pointerId) return; off(); if (!up) { clear(); return; }
      const eat = (c: MouseEvent) => { c.stopPropagation(); c.preventDefault(); }; window.addEventListener("click", eat, { capture: true, once: true }); setTimeout(() => window.removeEventListener("click", eat, true), 60);
      const s = live.current; if (!s || (s.col === from && s.at === start)) { settle(); return; }
      const order = cardsIn(board.querySelector<HTMLElement>(`[data-col="${s.col}"]`)!).map(c => c.dataset.card!).filter(k => k !== id); order.splice(s.at, 0, id);
      settle(() => drop.current(id, s.col, order, from));
    };
    const esc = (k: KeyboardEvent) => { if (k.key === "Escape" && up) { k.stopImmediatePropagation(); k.preventDefault(); end(); } };
    stop.current = () => { off(); clear(); live.current = null; };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", done); window.addEventListener("pointercancel", end); window.addEventListener("keydown", esc, true); window.addEventListener("blur", end);
    if (touch) wait = window.setTimeout(lift, HOLD);
  }, [show, sorted]);
  return { spot, root, grab };
}

/** A column's cards, with the gap where the lifted one would land. `none` shows when there is nothing here and nothing coming. */
export function Cards<T extends { id: string }>({ board, col, items, none, children }: { board: Board; col: string; items: T[]; none?: ReactNode; children: (item: T, away: boolean) => ReactNode }) {
  const s = board.spot, here = s?.col === col ? s : null, slot = here && <span key="slot" className="bd-slot" style={{ height: here.h }} aria-hidden="true" />; let n = 0;
  const left = items.filter(x => x.id !== s?.id).length;
  return <>{items.map(x => { if (x.id === s?.id) return <Fragment key={x.id}>{children(x, true)}</Fragment>; const gap = here && here.at === n++ ? slot : null; return <Fragment key={x.id}>{gap}{children(x, false)}</Fragment>; })}{here && here.at >= left && slot}{!left && !here && !(items.length && !s) && none}</>;
}
