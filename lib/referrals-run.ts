// Referral program, database side. A won deal whose contact came in on a partner's link creates commission rows.
// Never throws: a missing table (migration 0116 not applied yet) or any other failure is logged and skipped,
// so winning a deal never breaks because of referrals.
import type { NeonQueryFunction } from "@neondatabase/serverless";
import { commissionsForSale, PENDING_DECISIONS } from "@/lib/referrals";

type Sql = NeonQueryFunction<false, false>;

/** Create level 1 (and level 2 when the referring partner was themselves referred) commissions for a won deal. Idempotent. */
export async function commissionsOnWin(sql: Sql, ownerId: string, dealId: string): Promise<{ created: number }> {
  try {
    const [d] = await sql`SELECT d.id, d.contact_id, d.stage, d.setup_fee, d.monthly_fee, c.referral_code
      FROM public.deals d JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id
      WHERE d.id = ${dealId}::uuid AND d.owner_id = ${ownerId} LIMIT 1`;
    if (!d || d.stage !== "won" || !d.referral_code) return { created: 0 };
    const [p] = await sql`SELECT id, referred_by_contact_id FROM public.referral_partners WHERE owner_id = ${ownerId} AND code = ${String(d.referral_code)} LIMIT 1`;
    if (!p) return { created: 0 };
    let up: string | null = null;
    if (p.referred_by_contact_id) {
      const [u] = await sql`SELECT rp.id FROM public.contacts c JOIN public.referral_partners rp ON rp.owner_id = c.owner_id AND rp.code = c.referral_code
        WHERE c.id = ${String(p.referred_by_contact_id)}::uuid AND c.owner_id = ${ownerId} LIMIT 1`;
      up = u ? String(u.id) : null;
    }
    // The website price is the setup fee. Monthly plans only count once Sam decides they do.
    const sale = Number(d.setup_fee) + (PENDING_DECISIONS.commissionOnMonthly === true ? Number(d.monthly_fee) : 0);
    const lines = commissionsForSale(sale, { id: String(p.id), referredByPartnerId: up });
    let created = 0;
    for (const l of lines) {
      const rows = await sql`INSERT INTO public.referral_commissions (owner_id, partner_id, contact_id, deal_id, level, sale_amount, rate, amount, status, notes)
        VALUES (${ownerId}, ${l.partnerId}::uuid, ${String(d.contact_id)}::uuid, ${dealId}::uuid, ${l.level}, ${l.saleAmount}, ${l.rate}, ${l.amount}, 'pending',
          ${l.level === 2 ? "Level 2: their referral referred this client." : "Level 1: referred this client."})
        ON CONFLICT (deal_id, level) WHERE deal_id IS NOT NULL DO NOTHING RETURNING id`;
      created += rows.length;
    }
    return { created };
  } catch (e) {
    console.error("Referral commissions skipped", e instanceof Error ? e.message.slice(0, 200) : e);
    return { created: 0 };
  }
}
