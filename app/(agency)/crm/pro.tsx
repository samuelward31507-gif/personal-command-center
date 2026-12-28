"use client";

// Shared pieces of the CRM's look: line icons, stage rings, the small square picture, one-line rows and the panel that slides open beside them.
import { useEffect, useRef, useState, ViewTransition, type CSSProperties, type ReactNode } from "react";
import { Face, isClient } from "../ui/face";
import { I } from "../ui/icon-set";
import { localCover } from "./motion";

export { I };

/** Beside the title of each workspace: that place's own icon in a circle. The emblem stays in the sidebar. */
/** Titles carry no icon. Kept so older screens still build. */
export const Badge = ({ n }: { n: string }) => <i className="emb"><I n={n} on /></i>;

/** A section of a record: a small header, a rule above it, no box. */
export const Sec = ({ title, say, act, children, label }: { title: string; say?: ReactNode; act?: ReactNode; children?: ReactNode; label?: string }) => <section className="ds" aria-label={label ?? title}><header><h2 className="sh">{title}</h2>{say && <span>{say}</span>}{act && <div>{act}</div>}</header>{children}</section>;

/** The small icon before a field, a column or a heading. It says what kind of thing it is, so it stays grey. */
export const K = ({ n }: { n: string }) => <i className="k-i"><I n={n} /></i>;
/** How far along a deal is, as a ring that fills. No colour. */
const FAR: Record<string, number> = { booked: 0, in_progress: .25, sent: .5, approved: .75, paid: 1, live: 1 };
export function StageMark({ s }: { s: string }) {
  if (s === "lost") return <svg className="sgm" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.75" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="m5 5 4 4m0-4L5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;
  const far = FAR[s] ?? 0; if (far === 1) return <svg className="sgm" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="currentColor" /><path d="m4.4 7.2 1.8 1.8 3.4-3.7" fill="none" stroke="var(--sgm-in, #000)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  return <svg className="sgm" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.75" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray={far ? undefined : "2 1.61"} />{far > 0 && <circle cx="7" cy="7" r="1.75" fill="none" stroke="currentColor" strokeWidth="3.5" pathLength="1" strokeDasharray={`${far} 1`} transform="rotate(-90 7 7)" />}</svg>;
}

/** Where a deal or a conversation started. */
export const PLACE_NAME: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", facebook_group: "Facebook group", tiktok: "TikTok", email: "Email", linkedin: "LinkedIn", text: "Text" };
export const placeIcon = (c: string) => (c.startsWith("facebook") ? "facebook" : c === "instagram" || c === "tiktok" ? c : c === "email" ? "mail" : "chat");
/** One name for each stage, everywhere Sam sees one. */
const STAGE: Record<string, string> = { booked: "Wants a mockup", in_progress: "In design", sent: "Mockup sent", approved: "Said yes", paid: "Paid", live: "Live", lost: "Lost" };
export const stageName = (s: string) => STAGE[s] ?? s;
/** How a status looks, without colour: white on grey for the ones to act on, an outline for the ones in motion, plain grey for the rest. */
export type Tone = "hot" | "open" | "plain";
export const Pill = ({ k, children }: { k: Tone; children: ReactNode }) => <span className={"pill is-" + k}>{children}</span>;
const TONE: Record<string, Tone> = { booked: "plain", in_progress: "open", sent: "open", approved: "hot", paid: "hot", live: "open", lost: "plain" };
export const Stage = ({ s, children }: { s: string; children?: ReactNode }) => <Pill k={TONE[s] ?? "plain"}><StageMark s={s} />{children ?? stageName(s)}</Pill>;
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
/** The round mark beside a name. See ui/face.tsx for who gets which. */
export { Face as Th, isClient };
/** A real picture of a site, for the few places that show one. */
export const Shot = ({ cover }: { cover: string }) => <span className="psite" aria-hidden="true" style={{ backgroundImage: `url("${localCover(cover)}")` }} />;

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
