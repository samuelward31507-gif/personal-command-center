"use client";

// The one round mark beside a name, everywhere in the CRM. A person for prospects and conversations, a storefront for client accounts, any other icon for a row the system wrote. No initials, no squares.
import { useState, type CSSProperties } from "react";
import { I } from "./icon-set";

export type FaceProps = { /** A client account or a partner's business, not someone he's talking to. */ biz?: boolean; /** A row about something else, like replies waiting. */ icon?: string; /** You. */ me?: boolean; /** Pixels. 24 unless the page's own styles say otherwise. */ size?: number; /** Their website's own icon, when they have a website. */ logo?: string };
export function Face({ biz, icon, me, size, logo }: FaceProps) {
  const [failed, setFailed] = useState(""), pic = !!logo && failed !== logo;
  return <span className={"pth" + (me ? " is-me" : "") + (pic ? " is-pic" : "")} aria-hidden="true" style={size ? { "--face": `${size}px` } as CSSProperties : undefined}>
    {pic ? <img src={logo} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onLoad={e => { if ((e.currentTarget.naturalWidth || 0) <= 16) setFailed(logo!); }} onError={() => setFailed(logo!)} /> : <I n={icon ?? (biz ? "store" : "person")} />}</span>;
}
/** Paying, live, or signed with a card saved: a client account from here on. */
export const isClient = (stage?: string | null, card?: unknown) => stage === "paid" || stage === "live" || !!card;
