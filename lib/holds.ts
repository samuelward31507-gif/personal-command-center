// Who the bots must leave to Sam, and his one switch to stop everything. On its own so both the bot desk and the send check can use it.
import type { Sql } from "@/lib/bots-db";

export const nameKey = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/** Sam's one switch for everything a bot sends. The same one as Stop everything on Sequences. */
export async function paused(sql: Sql, owner: string): Promise<boolean> {
  return (await sql`SELECT 1 FROM public.automation_switches WHERE owner_id = ${owner} AND key = 'all' AND enabled = false` as unknown[]).length > 0;
}
/** They've been sent their mockup, or opened it, and haven't paid, so anything we say now is selling. Sam OKs every one of those, whatever the job's setting. */
export async function isSelling(sql: Sql, owner: string, business: string, contactId: string | null): Promise<boolean> {
  return (await sql`SELECT 1 FROM public.website_leads WHERE owner_id = ${owner} AND (stage IN ('sent', 'approved') OR (stage NOT IN ('paid', 'live') AND EXISTS (SELECT 1 FROM public.mockup_views v WHERE v.lead_id = website_leads.id AND NOT v.is_bot))) AND ((${contactId}::uuid IS NOT NULL AND contact_id = ${contactId}::uuid) OR (${business}::text <> '' AND lower(trim(company)) = lower(trim(${business}::text)))) LIMIT 1` as unknown[]).length > 0;
}
/** True when Sam is handling this business himself. */
export async function holdFor(sql: Sql, owner: string, business: string, contactId: string | null): Promise<boolean> {
  const key = nameKey(business);
  return (await sql`SELECT 1 FROM public.bot_holds WHERE owner_id = ${owner} AND released_at IS NULL AND ((${key}::text <> '' AND name_key = ${key}::text) OR (${contactId}::uuid IS NOT NULL AND contact_id = ${contactId}::uuid)) LIMIT 1` as unknown[]).length > 0;
}
