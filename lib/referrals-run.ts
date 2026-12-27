// Referral program, database side (migrations 0116 + 0117). Commissions are created from cleared client payments,
// never from a deal being marked won: under the v1.2 terms commission is earned on money actually received.
// recordPayment never throws on a missing table: the caller gets { created: 0, error } so a stage move still saves.
import type { NeonQueryFunction } from "@neondatabase/serverless";
import { commissionsForPayment, winningClaim, type Attribution, type PaymentKind } from "@/lib/referrals";

type Sql = NeonQueryFunction<false, false>;
const digits = (s: unknown) => String(s ?? "").replace(/\D/g, "").slice(-10);

/** Who earns on this lead, and whether the referral counts (claims, windows, existing client, own business). */
export async function attributionForLead(sql: Sql, ownerId: string, leadId: string): Promise<Attribution | null> {
  const [lead] = await sql`SELECT id, contact_id, email, phone, existing_client, signed_at, booked_at FROM public.website_leads
    WHERE id = ${leadId}::uuid AND owner_id = ${ownerId} LIMIT 1`;
  if (!lead) return null;
  const claims = await sql`SELECT partner_id, claimed_at, created_at FROM public.referral_claims WHERE lead_id = ${leadId}::uuid AND owner_id = ${ownerId}`;
  const win = winningClaim(claims.map(c => ({ partnerId: String(c.partner_id), claimedAt: new Date(c.claimed_at).toISOString(), createdAt: new Date(c.created_at).toISOString() })));
  if (!win) return null;
  const [p] = await sql`SELECT id, email, phone, client_lead_id FROM public.referral_partners WHERE id = ${win.partnerId}::uuid AND owner_id = ${ownerId} LIMIT 1`;
  if (!p) return null;

  // The partner's own business: their own lead, or the same email or phone.
  const ownBusiness = (p.client_lead_id && String(p.client_lead_id) === String(lead.id))
    || (!!p.email && !!lead.email && String(p.email).toLowerCase() === String(lead.email).toLowerCase())
    || (digits(p.phone).length === 10 && digits(p.phone) === digits(lead.phone));

  // Already a client before the intro, or this isn't their first services agreement.
  let existingClient = !!lead.existing_client, priorAgreements = 0;
  if (lead.contact_id) {
    const [prior] = await sql`SELECT
        (SELECT count(*)::int FROM public.deals WHERE owner_id = ${ownerId} AND contact_id = ${String(lead.contact_id)}::uuid AND stage = 'won' AND updated_at < ${win.claimedAt}::timestamptz) AS won_before,
        (SELECT count(*)::int FROM public.website_leads WHERE owner_id = ${ownerId} AND contact_id = ${String(lead.contact_id)}::uuid AND id <> ${leadId}::uuid
          AND signed_at IS NOT NULL AND signed_at < coalesce(${lead.signed_at ? new Date(lead.signed_at).toISOString() : null}::timestamptz, now())) AS earlier_agreements`;
    existingClient = existingClient || Number(prior?.won_before) > 0;
    priorAgreements = Number(prior?.earlier_agreements) || 0;
  }

  // Second level: the partner is a referred client; whoever won the claim on their own lead is the original partner.
  let upline: Attribution["upline"] = null;
  if (p.client_lead_id) {
    const [own] = await sql`SELECT signed_at FROM public.website_leads WHERE id = ${String(p.client_lead_id)}::uuid AND owner_id = ${ownerId} LIMIT 1`;
    const up = await sql`SELECT partner_id, claimed_at, created_at FROM public.referral_claims WHERE lead_id = ${String(p.client_lead_id)}::uuid AND owner_id = ${ownerId}`;
    const upWin = winningClaim(up.map(c => ({ partnerId: String(c.partner_id), claimedAt: new Date(c.claimed_at).toISOString(), createdAt: new Date(c.created_at).toISOString() })));
    if (upWin) upline = { partnerId: upWin.partnerId, clientSignedAt: own?.signed_at ? new Date(own.signed_at).toISOString() : null };
  }

  return {
    partnerId: String(p.id), introducedAt: win.claimedAt, signedAt: lead.signed_at ? new Date(lead.signed_at).toISOString() : null,
    existingClient, ownBusiness: !!ownBusiness, priorAgreements, upline,
  };
}

/** Save one cleared client payment and create the commissions it earns (idempotent per payment and level).
 *  A $1,000 buyout is money in, but it never pays a partner: Sam's rule, Dec 27 2026. */
export async function recordPayment(sql: Sql, ownerId: string, leadId: string, pay: { kind: PaymentKind; amount: number; discount: number; clearedAt: string; note?: string; buyout?: boolean }):
  Promise<{ paymentId: string | null; created: number; reason?: string }> {
  const [row] = await sql`INSERT INTO public.website_lead_payments (owner_id, lead_id, kind, amount, discount, cleared_at, note)
    SELECT ${ownerId}, id, ${pay.kind}, ${pay.amount}, ${pay.discount}, ${pay.clearedAt}::timestamptz, ${pay.note ?? ""}
    FROM public.website_leads WHERE id = ${leadId}::uuid AND owner_id = ${ownerId} RETURNING id`;
  if (!row) return { paymentId: null, created: 0, reason: "Lead not found." };
  const paymentId = String(row.id);
  if (pay.buyout) return { paymentId, created: 0, reason: "A buyout doesn't pay a referral commission." };
  const a = await attributionForLead(sql, ownerId, leadId);
  if (!a) return { paymentId, created: 0, reason: "No partner claims this lead." };
  const lines = commissionsForPayment({ id: paymentId, kind: pay.kind, amount: pay.amount, discount: pay.discount, clearedAt: pay.clearedAt }, a);
  let created = 0;
  for (const l of lines) {
    const rows = await sql`INSERT INTO public.referral_commissions
        (owner_id, partner_id, contact_id, lead_id, payment_id, level, sale_amount, rate, amount, status, cleared_at, due_on, notes)
      SELECT ${ownerId}, ${l.partnerId}::uuid, contact_id, id, ${paymentId}::uuid, ${l.level}, ${l.base}, ${l.rate}, ${l.amount}, 'approved',
        ${pay.clearedAt}::timestamptz, ${l.dueOn}::date, ${l.level === 2 ? "Second level: their referred client referred this client." : "Referred this client."}
      FROM public.website_leads WHERE id = ${leadId}::uuid AND owner_id = ${ownerId}
      ON CONFLICT (payment_id, level) WHERE payment_id IS NOT NULL DO NOTHING RETURNING id`;
    created += rows.length;
  }
  return { paymentId, created };
}

/**
 * A booking that came in on a partner's link, or whose booker answered "Who referred you?": open a mockup lead
 * (Booked, due after Sam's mockup hours) and record the partner's claim. One open lead per contact.
 * A named referrer can't be matched to a partner reliably, so it goes in the notes for Sam to assign.
 */
export async function leadFromBooking(sql: Sql, ownerId: string, contactId: string, p: { ref: string; named: string; bookedAt: string; dueHours: number }): Promise<string | null> {
  if (!p.ref && !p.named) return null;
  const [partner] = p.ref ? await sql`SELECT id FROM public.referral_partners WHERE owner_id = ${ownerId} AND code = ${p.ref} LIMIT 1` : [];
  const [existing] = await sql`SELECT id FROM public.website_leads WHERE owner_id = ${ownerId} AND contact_id = ${contactId}::uuid AND stage <> 'lost' ORDER BY created_at LIMIT 1`;
  let leadId = existing ? String(existing.id) : null;
  if (!leadId) {
    const note = p.named ? `Booking form: referred by “${p.named}”.` : "";
    const [row] = await sql`INSERT INTO public.website_leads (owner_id, contact_id, name, company, email, phone, source, booked_at, mockup_due_at, notes)
      SELECT ${ownerId}, c.id, trim(coalesce(c.first_name,'') || ' ' || coalesce(c.last_name,'')), coalesce(c.company,''), coalesce(c.email,''), coalesce(c.phone,''),
        'referral', ${p.bookedAt}::timestamptz, ${p.bookedAt}::timestamptz + make_interval(hours => ${p.dueHours}), ${note}
      FROM public.contacts c WHERE c.id = ${contactId}::uuid AND c.owner_id = ${ownerId} RETURNING id`;
    leadId = row ? String(row.id) : null;
  }
  if (leadId && partner) await sql`INSERT INTO public.referral_claims (owner_id, lead_id, partner_id, source, claimed_at)
    VALUES (${ownerId}, ${leadId}::uuid, ${String(partner.id)}::uuid, 'link', ${p.bookedAt}::timestamptz) ON CONFLICT (lead_id, partner_id) DO NOTHING`;
  return leadId;
}
