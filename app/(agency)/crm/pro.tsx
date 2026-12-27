"use client";

// Shared pieces of the CRM's look: line icons, stage rings, the small square picture, one-line rows and the panel that slides open beside them.
import { useEffect, useRef, useState, ViewTransition, type CSSProperties, type ReactNode } from "react";
import { I } from "../ui/icon-set";
import { CinderEmblem } from "../cinder-brand";
import { useWorkspace } from "../use-workspace";
import { localCover } from "./motion";

export { I };

/** Beside the title of each workspace: the emblem and that place's own icon, as one small plate. White-labelled workspaces get the icon alone. */
export function Badge({ n, solo }: { n: string; solo?: boolean }) {
  const ws = useWorkspace(), own = !!ws.logoUrl || !/^cinder\b/i.test(ws.businessName.trim());
  return <span className="wsm" aria-hidden="true">{!own && !solo && <span><CinderEmblem size={16} /></span>}<span><I n={n} on /></span></span>;
}

/** A section of a record: a small header, a rule above it, no box. */
export const Sec = ({ title, say, act, children, label }: { title: string; say?: ReactNode; act?: ReactNode; children?: ReactNode; label?: string }) => <section className="ds" aria-label={label ?? title}><header><h2 className="sh">{title}</h2>{say && <span>{say}</span>}{act && <div>{act}</div>}</header>{children}</section>;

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
export const Stage = ({ s, children }: { s: string; children?: ReactNode }) => <Pill k={TONE[s] ?? "plain"}>{children ?? stageName(s)}</Pill>;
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
/** Two letters for a business: the first of its first two real words. */
const letters = (name: string) => { const w = name.replace(/^(the|a)\s+/i, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean); return [w[0]?.[0] ?? "?", w[1]?.[0] ?? ""].map(x => x.toUpperCase()); };
/** A client's mockup as a small square, or their initials. You are "S", in the same grey as everyone else. */
export const Th = ({ name, cover, me }: { name: string; cover?: string | null; me?: boolean }) => <span className={"pth" + (me ? " is-me" : "")} aria-hidden="true" style={cover ? { backgroundImage: `url("${localCover(cover)}")` } as CSSProperties : undefined}>{cover ? null : me ? <i>{letters(name)[0]}</i> : letters(name).map((x, i) => x && <i key={i}>{x}</i>)}</span>;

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
