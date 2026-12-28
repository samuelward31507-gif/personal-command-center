"use client";

// A name stands on its own: no letters in circles, no icons, no drawn faces. The one exception is a real picture, shown on the page about that person.
import { useState, type CSSProperties } from "react";
import { usePicture } from "./pictures";

export type FaceProps = { /** Whose mark it is. */ name?: string | null; /** A client account or a partner's business, not someone he's talking to. */ biz?: boolean; /** A row about something else, like replies waiting. */ icon?: string; /** You. */ me?: boolean; /** Pixels. 24 unless the page's own styles say otherwise. */ size?: number; /** This page is about them, so their real picture can show. Lists never carry marks. */ solo?: boolean };
export function Face({ name, biz, icon, me, size, solo }: FaceProps) {
  const found = usePicture(icon || me ? null : name), logo = icon || me ? undefined : found;
  const [failed, setFailed] = useState(""), pic = !!solo && !!logo && failed !== logo;
  return <span className={"pth" + (pic ? " is-pic" : " is-off")} aria-hidden="true" style={size ? { "--face": `${size}px` } as CSSProperties : undefined}>{pic && <img src={logo} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(logo!)} />}</span>;
}
/** Paying, live, or signed with a card saved: a client account from here on. */
export const isClient = (stage?: string | null, card?: unknown) => stage === "paid" || stage === "live" || !!card;
