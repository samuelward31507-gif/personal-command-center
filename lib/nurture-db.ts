// Moves a quiet deal through day 90, day 180 and the 60-day check-in. It never deletes, archives or closes one. Takes the sql handle, so tests can run it on a local Postgres.
import type { Sql } from "@/lib/bots-db";
import { nextRound, ROUNDS, SEASON_TAG, seasonal, UPSELL_DAYS, UPSELL_TAG } from "@/lib/nurture";
import { isTrack, trackOf } from "@/lib/track";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], s = (v: unknown) => (v == null ? "" : String(v)), date = (v: unknown) => new Date(v instanceof Date ? v.toISOString() : s(v));
const say = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Denver" });

export type Move = "rest" | "again" | "upsell" | "done";
export async function settleNurture(sql: Sql, owner: string, leadId: string, move: Move, dry = false, now = new Date()): Promise<{ did: string; would: string; detail: string }> {
  const [l] = rows(await sql`SELECT l.stage, l.stage_changed_at, l.resurface_round, l.niche_track, l.contact_id, coalesce(c.niche, '') AS niche, coalesce(c.niche_track, '') AS ctrack FROM public.website_leads l LEFT JOIN public.contacts c ON c.id = l.contact_id AND c.owner_id = l.owner_id WHERE l.id = ${leadId}::uuid AND l.owner_id = ${owner}`);
  if (!l || l.stage !== "sent") return { did: "The deal moved on", would: "The deal moved on", detail: "" };
  const track = isTrack(l.niche_track) ? l.niche_track : isTrack(l.ctrack) ? l.ctrack : trackOf(s(l.niche)), round = move === "again" ? Number(l.resurface_round) + 1 : 0, at = move === "upsell" ? new Date(now.getTime() + UPSELL_DAYS * 864e5) : move === "done" ? null : nextRound(round, date(l.stage_changed_at), now, track);
  const status = move === "upsell" ? "upsell" : at ? "resurface" : "newsletter", tag = move === "upsell" ? UPSELL_TAG : move === "done" ? s(UPSELL_TAG) : "", season = seasonal(track) ? SEASON_TAG : "", outcome = move === "upsell" || move === "done" ? "no" : "resurface_90_180";
  if (!dry) {
    await sql`UPDATE public.website_leads SET nurture_status = ${status}, resurface_at = ${at?.toISOString() ?? null}::timestamptz, resurface_round = ${round}, mockup_outcome = ${outcome}, seasonal_tag = ${season}, future_upsell_tag = CASE WHEN ${tag} = '' THEN future_upsell_tag ELSE ${tag} END, stuck_at = NULL, pinned_at = NULL, updated_at = now() WHERE id = ${leadId}::uuid AND owner_id = ${owner} AND stage = 'sent'`;
    if (l.contact_id) await sql`UPDATE public.contacts SET nurture_status = ${status}, resurface_at = ${at?.toISOString() ?? null}::timestamptz, seasonal_tag = ${season}, future_upsell_tag = CASE WHEN ${tag} = '' THEN future_upsell_tag ELSE ${tag} END, updated_at = now() WHERE id = ${s(l.contact_id)}::uuid AND owner_id = ${owner}`;
  }
  const what = move === "upsell" ? `Tagged ${UPSELL_TAG}` : status === "newsletter" ? "On the newsletter from here" : move === "rest" ? "Moved to Nurture / Resurface" : `Set for day ${ROUNDS[round]}`;
  return { did: what, would: what.replace(/^(\w+)/, (w: string) => ({ Tagged: "Would tag", On: "Would stay on", Moved: "Would move", Set: "Would set" } as Record<string, string>)[w] ?? w).replace("stay on the newsletter from here", "stay on the newsletter only"), detail: at ? `They come back ${say(at)}${season && move !== "upsell" ? ", before their busy season" : ""}. Nothing was archived or deleted.` : "Nothing else is sent by itself. They stay in the CRM." };
}
/** They wrote back, so they aren't quiet any more. */
export const wakeQuiet = (sql: Sql, owner: string, contactId: string) => Promise.all([
  sql`UPDATE public.website_leads SET nurture_status = '', resurface_at = NULL, mockup_outcome = CASE WHEN mockup_outcome = 'resurface_90_180' THEN '' ELSE mockup_outcome END, updated_at = now() WHERE owner_id = ${owner} AND contact_id = ${contactId}::uuid AND nurture_status <> '' AND stage NOT IN ('paid', 'live', 'lost')`,
  sql`UPDATE public.contacts SET nurture_status = '', resurface_at = NULL, updated_at = now() WHERE owner_id = ${owner} AND id = ${contactId}::uuid AND nurture_status <> ''`]);
