// No lead dies. When the last follow-up goes unanswered the deal isn't lost: it goes quiet and comes back on day 90, then day 180. Pure rules.
import type { NicheTrack } from "@/lib/track";

export const ROUNDS = [90, 180] as const;
export const UPSELL_DAYS = 60;
export const NURTURE = "Nurture / Resurface", UPSELL_TAG = "Future Speed-to-Lead", SEASON_TAG = "pre_spring";
const DAY = 864e5;
/** Ironworks, gates, docks and seawalls buy before spring. From February 20 to the end of June. */
export const seasonal = (t: NicheTrack | "") => t === "track_1_ironworks_gates" || t === "track_2_docks_seawalls";
export const inSeason = (d: Date) => { const m = d.getUTCMonth() + 1; return (m === 2 && d.getUTCDate() >= 20) || (m >= 3 && m <= 6); };
/** When they come back. Day 90 first and day 180 after that, counted from the day they went quiet. A seasonal trade comes back on February 20 instead when that lands sooner and is at least 30 days off. Null after the second time: they stay on the newsletter. */
export function nextRound(round: number, quietSince: Date, now: Date, track: NicheTrack | ""): Date | null {
  const days = ROUNDS[round]; if (!days) return null; let at = new Date(Math.max(quietSince.getTime() + days * DAY, now.getTime() + DAY));
  if (seasonal(track) && round === 0) { let s = new Date(Date.UTC(now.getUTCFullYear(), 1, 20, 16)); if (s.getTime() < now.getTime()) s = new Date(Date.UTC(now.getUTCFullYear() + 1, 1, 20, 16)); if (s < at && s.getTime() - now.getTime() >= 30 * DAY) at = s; }
  return at;
}
/** Whether the site they have now was rebuilt since they went quiet: it's up, it isn't the old thin page, and it looks like a modern build. Only said when the page itself shows it. */
export function looksRebuilt(p: { up: boolean; html: string }): { rebuilt: boolean; why: string } {
  if (!p.up) return { rebuilt: false, why: "Their site didn't load" };
  const year = Math.max(0, ...[...p.html.matchAll(/(?:©|&copy;|copyright)[^<]{0,40}?(20\d\d)/gi)].map(m => Number(m[1]))), viewport = /<meta[^>]+name=["']?viewport/i.test(p.html), modern = /(_next\/static|data-wf-site|framerusercontent|cdn\.shopify|squarespace|wixstatic|elementor)/i.test(p.html), old = /(<table[^>]+(width|cellpadding)|<font |<frameset|<center>)/i.test(p.html);
  const now = new Date().getUTCFullYear(), rebuilt = viewport && modern && !old && year >= now - 1 && p.html.length > 20_000; return { rebuilt, why: rebuilt ? `Their site is up, built on a modern platform and dated ${year}` : !viewport || old ? "Their site still isn't built for phones" : "Nothing on their site says it was rebuilt" };
}
