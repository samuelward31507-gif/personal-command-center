"use client";

// The one round mark beside a name, everywhere in the CRM. Their own picture when we have one, or one letter on plain grey. Never a drawn face, never a stranger's photo. A storefront for client accounts, any other icon for a row the system wrote. No squares, no two-letter initials.
import { useState, type CSSProperties } from "react";
import { I } from "./icon-set";

export type FaceProps = { /** Whose mark it is. */ name?: string | null; /** A client account or a partner's business, not someone he's talking to. */ biz?: boolean; /** A row about something else, like replies waiting. */ icon?: string; /** You. */ me?: boolean; /** Pixels. 24 unless the page's own styles say otherwise. */ size?: number; /** Their website's own icon, when they have a website. */ logo?: string };
/** The first letter or number of a name, for the plain grey circle. */
const letterOf = (name?: string | null) => (name ?? "").match(/[\p{L}\p{N}]/u)?.[0].toUpperCase() ?? "";
export function Face({ name, biz, icon, me, size, logo }: FaceProps) {
  const [failed, setFailed] = useState(""), pic = !!logo && failed !== logo, letter = icon || biz || me ? "" : letterOf(name);
  return <span className={"pth" + (me ? " is-me" : "") + (pic ? " is-pic" : letter ? " is-let" : "")} aria-hidden="true" style={size ? { "--face": `${size}px` } as CSSProperties : undefined}>
    {pic ? <img src={logo} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onLoad={e => { if ((e.currentTarget.naturalWidth || 0) <= 16) setFailed(logo!); }} onError={() => setFailed(logo!)} /> : letter ? <i>{letter}</i> : <I n={icon ?? (biz ? "store" : "person")} />}</span>;
}
/** Paying, live, or signed with a card saved: a client account from here on. */
export const isClient = (stage?: string | null, card?: unknown) => stage === "paid" || stage === "live" || !!card;
