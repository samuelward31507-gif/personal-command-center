// Database side of the client's own page. Takes the sql handle, so tests can run it on a local Postgres.
import type { Sql } from "@/lib/bots-db";
import type { CloseOption } from "@/lib/client-links";
import { randomBytes } from "node:crypto";
import { newSigningToken } from "@/lib/esign";

type Row = Record<string, unknown>;
export const rows = (r: unknown) => r as Row[];
export const iso = (v: unknown) => (v == null ? null : new Date(String(v instanceof Date ? v.toISOString() : v)).toISOString());

/** One page per client, made the first time it's needed. Only for someone who has paid, or signed for $0 upfront with a card saved. */
export async function ensureSite(sql: Sql, owner: string, leadId: string): Promise<string | null> {
  const [had] = rows(await sql`SELECT token FROM public.client_sites WHERE owner_id = ${owner} AND lead_id = ${leadId}::uuid`); if (had) return String(had.token);
  await sql`INSERT INTO public.client_sites (owner_id, lead_id, token, track_key) SELECT ${owner}, id, ${newSigningToken()}, ${randomBytes(9).toString("hex")} FROM public.website_leads WHERE id = ${leadId}::uuid AND owner_id = ${owner} AND (stage IN ('paid', 'live') OR card_on_file_at IS NOT NULL) ON CONFLICT (lead_id) DO NOTHING`;
  const [made] = rows(await sql`SELECT token FROM public.client_sites WHERE owner_id = ${owner} AND lead_id = ${leadId}::uuid`);
  return made ? String(made.token) : null;
}
/** What they signed: the option, and whether launch is paid. The newest signed link decides. */
export async function signedDeal(sql: Sql, owner: string, leadId: string): Promise<{ linkId: string; option: CloseOption | null; launchPaid: boolean; asked: boolean } | null> {
  const [k] = rows(await sql`SELECT id, payload, responses -> -1 -> 'option' AS option FROM public.website_lead_links WHERE owner_id = ${owner} AND lead_id = ${leadId}::uuid AND kind = 'close' AND status = 'chosen' ORDER BY responded_at DESC, created_at DESC LIMIT 1`);
  if (!k) return null; const p = (k.payload ?? {}) as { launch?: string; launchPaid?: string };
  return { linkId: String(k.id), option: (k.option as CloseOption | null) ?? null, launchPaid: !!p.launchPaid, asked: !!p.launch };
}
export const filesOf = async (sql: Sql, siteId: string) => rows(await sql`SELECT id, kind, filename, mime, edit_id FROM public.client_site_files WHERE site_id = ${siteId}::uuid AND removed_at IS NULL ORDER BY created_at LIMIT 200`).map(f => ({ id: String(f.id), kind: String(f.kind), name: String(f.filename), mime: String(f.mime), edit: f.edit_id ? String(f.edit_id) : null }));
export const editsOf = async (sql: Sql, siteId: string) => rows(await sql`SELECT id, body, status, created_at, done_at FROM public.client_edits WHERE site_id = ${siteId}::uuid ORDER BY status = 'done', created_at DESC LIMIT 60`).map(e => ({ id: String(e.id), body: String(e.body), status: String(e.status) as "received" | "working" | "done", at: iso(e.created_at)!, doneAt: iso(e.done_at) }));
/** This calendar month in Mountain time. `ever` says whether counting has started at all, so a zero is never shown for a site that isn't being counted. */
export async function numbersOf(sql: Sql, siteId: string) {
  const [n] = rows(await sql`SELECT count(*)::int AS ever, coalesce(sum(visits) FILTER (WHERE m), 0)::int AS visits, coalesce(sum(calls) FILTER (WHERE m), 0)::int AS calls, coalesce(sum(leads) FILTER (WHERE m), 0)::int AS leads
    FROM (SELECT *, day >= date_trunc('month', now() AT TIME ZONE 'America/Denver')::date AS m FROM public.client_site_days WHERE site_id = ${siteId}::uuid) d`);
  return { counting: Number(n?.ever) > 0, visits: Number(n?.visits ?? 0), calls: Number(n?.calls ?? 0), leads: Number(n?.leads ?? 0) };
}
export async function usedThisMonth(sql: Sql, siteId: string) {
  const [n] = rows(await sql`SELECT count(*)::int AS n FROM public.client_edits WHERE site_id = ${siteId}::uuid AND counts AND (created_at AT TIME ZONE 'America/Denver') >= date_trunc('month', now() AT TIME ZONE 'America/Denver')`); return Number(n?.n ?? 0);
}
