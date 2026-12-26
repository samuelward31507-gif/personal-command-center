"use client";

// Shared pieces of the CRM's look: line icons, stage rings, the small square picture, one-line rows and the panel that slides open beside them.
import { useEffect, useRef, useState, ViewTransition, type CSSProperties, type ReactNode } from "react";
import { localCover } from "./motion";

const P: Record<string, ReactNode> = {
  home: <path d="M2.5 7 8 2.5 13.5 7v6h-4V9.5h-3V13h-4z" />, chat: <path d="M2.500 3h11v8H7l-3 2.500V11H2.500z" />, deals: <path d="M2.500 3h3v10h-3zM6.500 3h3v7h-3zM10.500 3h3v5h-3z" />,
  phone: <path d="M3 2.500h2.600l1.200 3L5.300 6.800a8 8 0 0 0 3.900 3.900l1.300-1.500 3 1.200V13a1 1 0 0 1-1 1A10.500 10.500 0 0 1 2 3.500a1 1 0 0 1 1-1z" />, cal: <path d="M2.500 3.500h11v10h-11zM2.500 6.500h11M5.500 2v2.500M10.500 2v2.500" />,
  num: <path d="M3 13V8.500M6.300 13V3M9.700 13V6.500M13 13V9.500" />, bot: <path d="M3 6h10v7H3zM8 6V3M6 9v1M10 9v1" />, money: <><path d="M2 4.500h12v7H2z" /><circle cx="8" cy="8" r="1.700" /></>,
  people: <><circle cx="6" cy="5.500" r="2.300" /><path d="M2 13c.2-2.500 1.700-3.800 4-3.800s3.800 1.300 4 3.800M10.500 3.500a2.200 2.200 0 0 1 0 4M11.800 9.700c1.300.5 2 1.600 2.200 3.300" /></>,
  find: <><circle cx="7" cy="7" r="4.300" /><path d="m10.300 10.300 3.200 3.200" /></>, plus: <path d="M8 3v10M3 8h10" />, x: <path d="m4 4 8 8M12 4l-8 8" />,
  set: <><path d="M2 5h6M11.500 5H14M2 11h2.500M8 11h6" /><circle cx="9.700" cy="5" r="1.700" /><circle cx="6.200" cy="11" r="1.700" /></>, mail: <path d="M2 3.500h12v9H2zM2.300 4 8 8.500 13.700 4" />,
  doc: <path d="M4 2h5.500L12.500 5v9H4zM9.300 2v3.200h3.200" />, link: <path d="M9.500 3h3.500v3.500M13 3 7.500 8.500M11.500 9.500V13H3V4.500h3.500" />, clock: <><circle cx="8" cy="8" r="5.700" /><path d="M8 4.700V8l2.200 1.500" /></>,
  eye: <><path d="M1.700 8S4 3.700 8 3.700 14.300 8 14.300 8 12 12.300 8 12.300 1.700 8 1.700 8z" /><circle cx="8" cy="8" r="1.800" /></>, pin: <><path d="M8 14s4.500-4 4.500-7.300a4.500 4.500 0 0 0-9 0C3.500 10 8 14 8 14z" /><circle cx="8" cy="6.600" r="1.400" /></>,
  next: <path d="m6 3 5 5-5 5" />, up: <path d="M8 13V3.500M4 7l4-3.700L12 7" />, ok: <path d="m3 8.500 3.300 3.300L13 5" />, back: <path d="M10 3 5 8l5 5" />, pen: <path d="m3 13 .600-2.600L11 3l2 2-7.400 7.400z" />, warn: <path d="M8 2.500 14 13H2zM8 6.500v3M8 11.300v.010" />,
  instagram: <><rect x="2.700" y="2.700" width="10.600" height="10.600" rx="3.200" /><circle cx="8" cy="8" r="2.500" /><path d="M11.200 4.800h.010" strokeWidth="1.800" /></>, facebook: <path d="M11.300 2.500H10A2.300 2.300 0 0 0 7.700 4.800V14M5.300 7.500h5" />, tiktok: <><circle cx="6" cy="11" r="2.300" /><path d="M8.300 11V2.500c.3 2 1.700 3.200 3.700 3.400" /></>,
  list: <path d="M2.500 4h11M2.500 8h11M2.500 12h11" />, more: <path d="M3.500 8h.010M8 8h.010M12.500 8h.010" strokeWidth="2.200" />, bolt: <path d="M9 1.800 3.500 9H8l-1 5.200L12.500 7H8z" />, share: <><circle cx="4" cy="8" r="1.700" /><circle cx="12" cy="4" r="1.700" /><circle cx="12" cy="12" r="1.700" /><path d="m5.500 7.200 5-2.400M5.500 8.800l5 2.400" /></>,
};
export const I = ({ n }: { n: string }) => <svg className="pi" viewBox="0 0 16 16" aria-hidden="true">{P[n] ?? P.doc}</svg>;

/** Where a deal or a conversation started. */
export const PLACE_NAME: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", facebook_group: "Facebook group", tiktok: "TikTok", email: "Email", linkedin: "LinkedIn", text: "Text" };
export const placeIcon = (c: string) => (c.startsWith("facebook") ? "facebook" : c === "instagram" || c === "tiktok" ? c : c === "email" ? "mail" : "chat");
/** One name for each stage, everywhere Sam sees one. */
const STAGE: Record<string, string> = { booked: "Wants a mockup", in_progress: "In design", sent: "Mockup sent", approved: "Said yes", paid: "Paid", live: "Live", lost: "Lost" };
export const stageName = (s: string) => STAGE[s] ?? s;
/** How far along a website is, as a ring that fills up. */
const RING: Record<string, [string, number]> = { booked: ["#71717a", 0], in_progress: ["#a1a1aa", .25], sent: ["#5e8bff", .5], approved: ["#6fb78e", .75], paid: ["#6fb78e", 1], live: ["#6fb78e", 1], lost: ["#71717a", 0] };
export function Ring({ stage }: { stage: string }) {
  const [c, f] = RING[stage] ?? RING.booked;
  return <svg className="pst" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.700" fill="none" stroke={c} strokeWidth="1.400" strokeDasharray={f ? undefined : "2.200 1.900"} />{f > 0 && <circle cx="7" cy="7" r="1.800" fill="none" stroke={c} strokeWidth="3.600" strokeDasharray={`${f * 11.31} 12`} transform="rotate(-90 7 7)" />}</svg>;
}
/** A homepage as its picture. When there's a film of it, the film plays while you point at the card, or on its own with `play`. */
export function Film({ cover, video, alt = "", play = false, id }: { cover: string; video?: string | null; alt?: string; play?: boolean; id?: string | null }) {
  const box = useRef<HTMLSpanElement>(null), [on, setOn] = useState(false), [ready, setReady] = useState(false), src = localCover(video);
  useEffect(() => {
    if (!src || still()) return;
    if (play) { setOn(true); return; }
    const card = box.current?.closest("button, a"); if (!card || !window.matchMedia("(hover: hover)").matches) return;
    let t = 0; const enter = () => { t = window.setTimeout(() => setOn(true), 120); }, leave = () => { clearTimeout(t); setOn(false); setReady(false); };
    card.addEventListener("pointerenter", enter); card.addEventListener("pointerleave", leave);
    return () => { clearTimeout(t); card.removeEventListener("pointerenter", enter); card.removeEventListener("pointerleave", leave); };
  }, [src, play]);
  const film = <span className="pfilm" ref={box}><img src={localCover(cover)} alt={alt} draggable={false} />{on && <video src={src} muted loop autoPlay playsInline aria-hidden="true" className={ready ? "is-on" : ""} onPlaying={() => setReady(true)} />}</span>;
  // With an id, the same site on the next page is the same object: it moves there instead of being swapped.
  return id ? <ViewTransition name={`site-${id}`} share="site" default="none">{film}</ViewTransition> : film;
}
/** A client's mockup as a tiny square, or their first letter. */
export const Th = ({ name, cover, me }: { name: string; cover?: string | null; me?: boolean }) => <span className={"pth" + (me ? " is-me" : "")} aria-hidden="true" style={cover ? { backgroundImage: `url("${localCover(cover)}")` } as CSSProperties : undefined}>{cover ? "" : (name.trim()[0] ?? "?").toUpperCase()}</span>;

const still = () => typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const EASE = "cubic-bezier(.22,1,.36,1)";
export const move = (el: Element | null | undefined, kf: Keyframe[], ms = 320, delay = 0) => { if (el && !still()) el.animate(kf, { duration: ms, delay, easing: EASE, fill: "backwards" }); };
/** Rows arrive one after another when the list is first ready. The main tabs stay still: a tap just shows the page. */
export function useRows(ready: boolean, key = "", still = false) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (ready && !still) ref.current?.querySelectorAll("[data-row]").forEach((e, i) => { if (i < 26) move(e, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], 300, Math.min(i, 16) * 16); }); }, [ready, key, still]);
  return ref;
}
/** The page with a panel that opens beside it. On a phone the panel takes the whole screen. */
export function Split({ children, panel, onClose, label }: { children: ReactNode; panel: ReactNode | null; onClose: () => void; label: string }) {
  const side = useRef<HTMLElement>(null), was = useRef(false), open = panel !== null;
  useEffect(() => {
    if (open && !was.current) { if (innerWidth > 767) move(side.current, [{ width: "0px" }, { width: getComputedStyle(side.current!).width }], 380); else move(side.current, [{ transform: "scale(.985)", opacity: 0 }, { transform: "none", opacity: 1 }], 220); }
    was.current = open;
  }, [open]);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector(".cb-box")) onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open, onClose]);
  return <div className={"psp" + (open ? " is-open" : "")}><div className="psp-l">{children}</div>{open && <aside className="psp-r" ref={side} aria-label={label}><div>{panel}</div></aside>}</div>;
}
