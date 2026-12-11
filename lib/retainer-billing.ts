import type { NeonQueryFunction } from "@neondatabase/serverless";
import { agreementFeeCents } from "@/lib/esign";
import { customBillingStart, retainerKey, retainerPlan, type RetainerDeal } from "@/lib/invoice";
import { GO_LIVE_STEP, playbookFor } from "@/lib/deal-handoff";
import { WEBSITE_LAUNCH_STEP } from "@/lib/client-hub";
import { todayIn } from "@/lib/workspace";
import { agreementFacts } from "@/lib/print-doc";

type Sql = NeonQueryFunction<false, false>;
const day = (value: unknown) => value == null ? null : value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
const iso = (value: unknown) => value == null ? null : value instanceof Date ? value.toISOString() : String(value);

/** Use the same signed terms and existing invoice keys in Money and Today. */
export async function monthlyRetainerPlan(sql: Sql, owner: string, timezone: string, today: string) {
  const month = today.slice(0, 7);
  const [deals, keys] = await Promise.all([activeDeals(sql, owner, timezone), existingKeys(sql, owner, month)]);
  return retainerPlan(deals, month, keys, 1, today);
}

async function activeDeals(sql: Sql, owner: string, timezone: string): Promise<RetainerDeal[]> {
  const rows = await sql`
    SELECT d.id, d.contact_id, d.monthly_fee, d.service_type, d.ended_at, d.agreement_status, p.id AS project_id,
      (SELECT m.completed_at FROM public.project_milestones m
        WHERE m.owner_id = d.owner_id AND m.project_id = p.id AND m.status = 'done'
          AND m.title IN (${GO_LIVE_STEP}, ${WEBSITE_LAUNCH_STEP})
        ORDER BY (m.title = ${WEBSITE_LAUNCH_STEP}) DESC, m.completed_at DESC NULLS LAST LIMIT 1) AS launched_at,
      (SELECT s.signed_content FROM public.signing_requests s
        WHERE s.owner_id = d.owner_id AND s.deal_id = d.id AND s.status = 'signed'
        ORDER BY s.signed_at DESC LIMIT 1) AS signed_content,
      COALESCE(NULLIF(c.company, ''), NULLIF(trim(concat_ws(' ', c.first_name, c.last_name)), ''), d.title) AS client
    FROM public.deals d
    LEFT JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id
    LEFT JOIN public.projects p ON p.deal_id = d.id AND p.owner_id = d.owner_id
    WHERE d.owner_id = ${owner} AND d.stage = 'won'` as Record<string, unknown>[];
  return rows.map(r => {
    const legacy = Boolean(playbookFor(String(r.service_type ?? "")));
    const launchTimestamp = iso(r.launched_at);
    const launched = launchTimestamp ? todayIn(timezone, new Date(launchTimestamp)) : null;
    const snapshot = String(r.signed_content ?? "");
    const monthlyFee = Number(r.monthly_fee);
    const matchesSignedFee = agreementFeeCents(agreementFacts(snapshot).monthly) === Math.round(monthlyFee * 100);
    return { id: String(r.id), contactId: r.contact_id ? String(r.contact_id) : null, projectId: r.project_id ? String(r.project_id) : null,
      client: String(r.client), monthlyFee,
      billingStartsAt: legacy ? launched : matchesSignedFee ? customBillingStart(snapshot, launched) : null,
      includeFirstMonth: !legacy, endedAt: day(r.ended_at), agreementStatus: String(r.agreement_status) };
  });
}
async function existingKeys(sql: Sql, owner: string, month: string) {
  const rows = await sql`SELECT r.source_key, r.status, COALESCE(r.deal_id, p.deal_id) AS deal_id
    FROM public.revenue_entries r
    LEFT JOIN public.projects p ON p.id = r.project_id AND p.owner_id = r.owner_id
    WHERE r.owner_id = ${owner} AND (
      r.source_key LIKE ${"retainer:%:" + month}
      OR (r.revenue_type = 'monthly_retainer' AND r.status <> 'cancelled'
        AND COALESCE(r.deal_id, p.deal_id) IS NOT NULL
        AND to_char(COALESCE(r.due_date, r.paid_at, r.created_at::date), 'YYYY-MM') = ${month})
    )`;
  const keys = new Set<string>();
  for (const row of rows) {
    const source = String(row.source_key);
    if (source.startsWith("retainer:")) keys.add(source);
    if (row.deal_id && row.status !== "cancelled") keys.add(retainerKey(String(row.deal_id), month));
  }
  return keys;
}
