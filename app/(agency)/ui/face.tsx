"use client";

// The one round mark beside a name, everywhere in the CRM. A person on white for prospects and conversations (their own photo once we have one, never a stranger's), a storefront for client accounts, any other icon for a row the system wrote. No initials, no squares.
import { useState, type CSSProperties } from "react";
import { I } from "./icon-set";

export type FaceProps = { /** A client account or a partner's business, not someone he's talking to. */ biz?: boolean; /** A row about something else, like replies waiting. */ icon?: string; /** You. */ me?: boolean; /** Pixels. 24 unless the page's own styles say otherwise. */ size?: number; /** Their website's own icon, when they have a website. */ logo?: string };
/** Head and shoulders, lit from above and cut off by the circle like a photo. */
const Person = () => <svg className="hum" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 7.2c5.3 0 8.9 3.9 8.9 9.5 0 1-.1 1.7-.2 2.4.8.1 1.2.9 1 2.1-.2 1.500-.9 2.700-1.900 2.800-.8 2.700-2.100 4.700-3.600 5.900v3.100c0 1.500.8 2.300 2.300 2.900l5.200 2c4.200 1.600 6.700 4.500 7.300 9.100V48H5v-1c.6-4.600 3.100-7.500 7.300-9.100l5.200-2c1.500-.6 2.300-1.400 2.300-2.900v-3.100c-1.500-1.200-2.800-3.200-3.600-5.900-1-.1-1.700-1.300-1.900-2.800-.2-1.200.2-2 1-2.100-.1-.7-.2-1.400-.2-2.400 0-5.600 3.600-9.500 8.900-9.500Z" /></svg>;
export function Face({ biz, icon, me, size, logo }: FaceProps) {
  const [failed, setFailed] = useState(""), pic = !!logo && failed !== logo;
  return <span className={"pth" + (me ? " is-me" : "") + (pic ? " is-pic" : !icon && !biz ? " is-hum" : "")} aria-hidden="true" style={size ? { "--face": `${size}px` } as CSSProperties : undefined}>
    {pic ? <img src={logo} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onLoad={e => { if ((e.currentTarget.naturalWidth || 0) <= 16) setFailed(logo!); }} onError={() => setFailed(logo!)} /> : icon || biz ? <I n={icon ?? "store"} /> : <Person />}</span>;
}
/** Paying, live, or signed with a card saved: a client account from here on. */
export const isClient = (stage?: string | null, card?: unknown) => stage === "paid" || stage === "live" || !!card;
