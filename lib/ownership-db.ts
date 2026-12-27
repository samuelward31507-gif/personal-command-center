// Saving and reading the 12-month count.
import type { Sql } from "@/lib/bots-db";
import { ownership, type Month, type MonthEvent, type Ownership } from "@/lib/ownership";

type Row = Record<string, unknown>;
const iso = (v: unknown) => (v == null ? null : new Date(v instanceof Date ? v.toISOString() : String(v)).toISOString());
const month = (r: Row): Month => ({ dueAt: iso(r.due_at)!, paidAt: iso(r.paid_at), failedAt: iso(r.failed_at), subscription: String(r.subscription_id ?? "") });

export async function ownershipOf(sql: Sql, owner: string, leadId: string): Promise<Ownership> {
  const [l, m] = await Promise.all([sql`SELECT owned_at FROM public.website_leads WHERE id = ${leadId}::uuid AND owner_id = ${owner}`,
    sql`SELECT due_at, paid_at, failed_at, subscription_id FROM public.ownership_months WHERE lead_id = ${leadId}::uuid AND owner_id = ${owner} ORDER BY due_at`]);
  return ownership((m as Row[]).map(month), iso((l as Row[])[0]?.owned_at));
}
/** Saves one invoice and works out the count again. The same invoice twice, or a failure that arrives after the payment, changes nothing. */
export async function saveMonth(sql: Sql, owner: string, e: MonthEvent): Promise<Ownership & { justOwned: boolean }> {
  await sql`INSERT INTO public.ownership_months (owner_id, lead_id, invoice_id, subscription_id, due_at, paid_at, failed_at) VALUES (${owner}, ${e.leadId}::uuid, ${e.invoice}, ${e.subscription}, ${e.dueAt}::timestamptz, ${e.paidAt}::timestamptz, ${e.failedAt}::timestamptz)
    ON CONFLICT (invoice_id) DO UPDATE SET paid_at = coalesce(ownership_months.paid_at, excluded.paid_at), failed_at = coalesce(ownership_months.failed_at, excluded.failed_at), updated_at = now() WHERE ownership_months.lead_id = excluded.lead_id`;
  const o = await ownershipOf(sql, owner, e.leadId); if (!o.owned || o.ownedAt) return { ...o, justOwned: false };
  const won = await sql`UPDATE public.website_leads SET owned_at = now(), updated_at = now() WHERE id = ${e.leadId}::uuid AND owner_id = ${owner} AND owned_at IS NULL RETURNING owned_at` as Row[];
  return { ...o, ownedAt: iso(won[0]?.owned_at) ?? o.ownedAt, justOwned: won.length > 0 };
}

export type GraceRow = { leadId: string; contactId: string | null; name: string; cover: string; months: number; daysLeft: number; until: string };
/** Everyone whose monthly failed and can still fix it without losing their count. Fewest days left first. */
export async function inGrace(sql: Sql, owner: string): Promise<GraceRow[]> {
  const r = await sql`SELECT l.id, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name, l.mockup_cover, m.due_at, m.paid_at, m.failed_at, m.subscription_id FROM public.website_leads l JOIN public.ownership_months m ON m.lead_id = l.id AND m.owner_id = l.owner_id
    WHERE l.owner_id = ${owner} AND l.owned_at IS NULL AND l.stage <> 'lost' AND EXISTS (SELECT 1 FROM public.ownership_months x WHERE x.lead_id = l.id AND x.paid_at IS NULL AND x.failed_at IS NOT NULL AND x.due_at > now() - interval '12 days') ORDER BY m.due_at` as Row[];
  const by = new Map<string, Row[]>(); for (const x of r) by.set(String(x.id), [...(by.get(String(x.id)) ?? []), x]);
  return [...by.values()].flatMap((x): GraceRow[] => { const o = ownership(x.map(month)), l = x[0]; return o.grace ? [{ leadId: String(l.id), contactId: l.contact_id ? String(l.contact_id) : null, name: String(l.name), cover: String(l.mockup_cover ?? ""), months: o.months, daysLeft: o.grace.daysLeft, until: o.grace.until }] : []; }).sort((a, b) => a.daysLeft - b.daysLeft);
}
