import type { NeonQueryFunction } from "@neondatabase/serverless";

export type WebsitePayment = { id: string; name: string; amount: number; paidAt: string };

/** Money received for websites sold in Deals. It's kept with the lead, not in revenue_entries, so every total of "collected" has to add it. Bounced payments never count. */
export async function websitePayments(sql: NeonQueryFunction<false, false>, owner: string, from = "2000-01-01"): Promise<WebsitePayment[]> {
  const rows = await sql`SELECT p.id::text AS id, coalesce(nullif(l.company, ''), l.name) AS name, (p.amount - p.discount)::float AS amount, to_char(p.cleared_at AT TIME ZONE 'America/Denver', 'YYYY-MM-DD') AS paid_at
    FROM public.website_lead_payments p JOIN public.website_leads l ON l.id = p.lead_id
    WHERE p.owner_id = ${owner} AND p.bounced_at IS NULL AND p.cleared_at <= now() AND (p.cleared_at AT TIME ZONE 'America/Denver')::date >= ${from}::date ORDER BY p.cleared_at DESC LIMIT 1000` as Record<string, unknown>[];
  return rows.map(r => ({ id: String(r.id), name: String(r.name ?? "Website"), amount: Number(r.amount), paidAt: String(r.paid_at) }));
}
