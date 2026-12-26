// What the last page already loaded, so the next one can draw at once and the picture can travel between them. Lives only while the tab is open.
import { useCallback, useState, type Dispatch, type SetStateAction } from "react";
import type { Mockup } from "./pipeline/mockup-cards";

let leads: Mockup[] = [];
export const keepLeads = (l: Mockup[]) => { if (l.length) leads = l; };
export const keptLeads = () => leads;
export const keptFor = (contactId: string) => leads.find(l => l.contact_id === contactId) ?? null;

/* Every main page keeps what it last showed. Coming back draws it in the first frame, and the page's own refresh swaps in anything new. */
const box = new Map<string, unknown>();
export const keep = (key: string, v: unknown) => { box.set(key, v); };
export const peek = <T,>(key: string) => box.get(key) as T | undefined;
export function useKept<T>(key: string, first: T): [T, Dispatch<SetStateAction<T>>] {
  const [v, set] = useState<T>(() => (box.has(key) ? box.get(key) as T : first));
  return [v, useCallback((next: SetStateAction<T>) => set(old => { const n = typeof next === "function" ? (next as (o: T) => T)(old) : next; box.set(key, n); return n; }), [key])];
}

/* The tabs load ahead of the first tap. Each page may use an answer once; after that it asks the server. */
const ahead = new Map<string, { at: number; used: Set<string>; r: Promise<Response | null> }>();
const FRESH = 300_000;
export function warm(urls: string[]) { for (const u of urls) { const had = ahead.get(u); if (!had || Date.now() - had.at > FRESH) ahead.set(u, { at: Date.now(), used: new Set(), r: fetch(u, { cache: "no-store" }).then(r => (r.ok ? r : null)).catch(() => null) }); } }
export async function pull(url: string, page: string): Promise<Response> {
  const had = ahead.get(url);
  if (had && !had.used.has(page) && Date.now() - had.at < FRESH) { had.used.add(page); const r = await had.r; if (r) return r.clone(); }
  return fetch(url, { cache: "no-store" });
}
/** Something was just answered or changed, so what was loaded ahead is old. */
export const chill = (part: string) => { for (const u of [...ahead.keys()]) if (u.includes(part)) ahead.delete(u); };
/** Everyone waiting and every open deal arrive in one answer, so opening any of them has something to show. */
export function warmPeople() {
  const u = "/api/bots/threads?go=1"; warm([u]);
  void ahead.get(u)?.r.then(r => r?.clone().json() as Promise<{ full?: Record<string, unknown> }> | undefined).then(j => { for (const [k, d] of Object.entries(j?.full ?? {})) box.set("client." + k, d); }).catch(() => {});
}
