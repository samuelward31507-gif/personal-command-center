"use client";

// Which real picture belongs to which name. Loaded once for the whole CRM, so every round mark can find its own without each page asking.
import { useSyncExternalStore } from "react";

type Person = { id: string; name: string; person: string; site: string; photo: string | null };
let byName: ReadonlyMap<string, string> = new Map(), asked = false; const listeners = new Set<() => void>();
const same = (s?: string | null) => (s ?? "").trim().toLowerCase().replace(/\s+/g, " ");
/** The website behind an address, or "" for a social page or something that isn't one. */
export function domainOf(website?: string | null): string {
  const w = (website || "").trim(); if (!w) return "";
  try { const h = new URL(/^https?:\/\//i.test(w) ? w : "https://" + w).hostname.replace(/^www\./i, "").toLowerCase(); return h.includes(".") && !/(^|\.)(facebook|fb|instagram|linkedin|google|yelp|angi|homeadvisor|thumbtack|nextdoor|tiktok|youtube|linktr|x|twitter)\.[a-z.]+$/.test(h) ? h : ""; } catch { return ""; }
}
const photo = (id: string, v: string) => `/api/pictures?contact=${id}&v=${v}`, logo = (site: string) => { const d = domainOf(site); return d ? `/api/pictures?site=${encodeURIComponent(d)}` : ""; };
/** A picture he put on them beats their website's logo. When two people share a name and don't share a picture, neither gets one: a wrong face is worse than a letter. */
export function pictureMap(people: Person[]): Map<string, string> {
  const m = new Map<string, string>(), torn = new Set<string>(), sites = new Map<string, number>();
  for (const p of people) { const d = domainOf(p.site); if (d) sites.set(d, (sites.get(d) ?? 0) + 1); }
  for (const p of people) { const d = domainOf(p.site), url = p.photo ? photo(p.id, p.photo) : d && sites.get(d)! <= 3 ? logo(p.site) : ""; if (!url) continue;
    for (const k of new Set([same(p.name), p.photo ? same(p.person) : ""])) { if (!k) continue; if (m.has(k) && m.get(k) !== url) torn.add(k); else m.set(k, url); } }
  for (const k of torn) m.delete(k); return m;
}
export async function loadPictures(again = false) {
  if (asked && !again) return; asked = true;
  const j = await fetch("/api/pictures", { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<{ people: Person[] }> : null).catch(() => null); if (!j) { asked = false; return; }
  byName = pictureMap(j.people); listeners.forEach(f => f());
}
const none = new Map<string, string>(), on = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const usePicture = (name?: string | null) => useSyncExternalStore(on, () => byName, () => none).get(same(name));
