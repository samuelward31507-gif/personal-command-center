// One copy of the sidebar's numbers for the whole CRM, refreshed every minute and right after anything changes.
import { useEffect, useSyncExternalStore } from "react";
import type { Shell } from "@/lib/shell-db";

let data: Shell | null = null, at = 0, going: Promise<void> | null = null;
const subs = new Set<() => void>();
export async function refreshShell(force = false) {
  if (going) return going; if (!force && Date.now() - at < 20_000) return;
  going = fetch("/api/shell", { cache: "no-store" }).then(async r => { if (r.ok) { data = await r.json() as Shell; at = Date.now(); subs.forEach(f => f()); } }).catch(() => {}).finally(() => { going = null; });
  return going;
}
const on = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function useShell(): Shell | null {
  const d = useSyncExternalStore(on, () => data, () => null);
  useEffect(() => { void refreshShell(); }, []);
  return d;
}
/** Opens the drawer on the right about one person. `prep` adds what he needs for a call. */
export type Who = { contact?: string | null; lead?: string | null; name?: string; prep?: boolean };
export const openInspector = (w: Who) => window.dispatchEvent(new CustomEvent<Who>("cinder:inspect", { detail: w }));
