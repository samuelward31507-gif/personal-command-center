import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { makeCode, validateReferralPartner, validatePayout, isFinal } from "@/lib/referrals";
import { loadWorkspace } from "@/lib/workspace-data";
import { todayIn } from "@/lib/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Referral program (website referrals), Referral Partner Agreement v1.2: partners, the leads they referred, and the
// commissions owed or paid. Separate from /api/partners (strategic business partners). Nothing here sends anything
// or moves money: "Mark paid" records a payout Sam already sent by hand.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reply = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
const notReady = (e: unknown) => /referral_(partners|commissions|claims)|referral_code|website_lead|payout_|client_lead_id|due_on|paid_on|voided_at|lead_id/.test(e instanceof Error ? e.message : String(e));
const NOT_READY = "The referral tables aren't in the database yet. Apply db/migrations/0116_referral_program.sql and 0117_referral_terms_mockups.sql after Sam approves them.";
async function owner() {
  const r = await getAllowedSession();
  return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
}

/** GET: every partner with totals, the leads each one won the claim on, and every commission. ?partner=<id> narrows to one. */
export async function GET(req: Request) {
  const o = await owner();
  if (!o) return reply({ error: "Unauthorized" }, 401);
  if (!process.env.DATABASE_URL) return reply({ error: "Database not configured." }, 503);
  const only = new URL(req.url).searchParams.get("partner");
  const pid = only && UUID.test(only) ? only : null;
  const sql = neon(process.env.DATABASE_URL);
  try {
    const [partners, leads, commissions] = await Promise.all([
      sql`SELECT id, name, email, phone, code, payout_method, payout_handle, notes, client_lead_id, created_at FROM public.referral_partners
          WHERE owner_id = ${o} AND (${pid}::uuid IS NULL OR id = ${pid}::uuid) ORDER BY created_at DESC LIMIT 500`,
      // The earliest claim on each lead wins; only the winner's leads are listed under a partner.
      sql`SELECT DISTINCT ON (l.id) l.id, l.name, l.company, l.stage, l.lost_reason, l.booked_at, l.signed_at, l.website_price, c.partner_id, rp.name AS partner_name, c.source AS claim_source, c.claimed_at
          FROM public.website_leads l JOIN public.referral_claims c ON c.lead_id = l.id JOIN public.referral_partners rp ON rp.id = c.partner_id
          WHERE l.owner_id = ${o} ORDER BY l.id, c.claimed_at, c.created_at LIMIT 2000`,
      sql`SELECT k.id, k.partner_id, k.lead_id, k.level, k.sale_amount, k.rate, k.amount, k.status, k.cleared_at, k.due_on, k.paid_on, k.method, k.paid_reference, k.voided_at, k.created_at,
            p.name AS partner_name, l.name AS lead_name, l.company
          FROM public.referral_commissions k JOIN public.referral_partners p ON p.id = k.partner_id
          LEFT JOIN public.website_leads l ON l.id = k.lead_id
          WHERE k.owner_id = ${o} AND (${pid}::uuid IS NULL OR k.partner_id = ${pid}::uuid) ORDER BY k.created_at DESC LIMIT 2000`,
    ]);
    if (pid && !partners.length) return reply({ error: "Partner not found." }, 404);
    // A partner's page lists the leads they won the claim on, plus leads they earn a second-level commission on.
    const viaSecond = new Set(commissions.map(k => String(k.lead_id)));
    return reply({ ready: true, partners, leads: pid ? leads.filter(l => String(l.partner_id) === pid || viaSecond.has(String(l.id))) : leads, commissions });
  } catch (e) {
    if (notReady(e)) return reply({ ready: false, error: NOT_READY, partners: [], leads: [], commissions: [] });
    console.error("Referrals GET failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return reply({ error: "Couldn't load referrals." }, 500);
  }
}

/**
 * POST { action: "add_partner", name, email?, phone?, payout_method?, payout_handle?, notes?, client_lead_id? }
 * POST { action: "update_partner", id, ...same fields } — the code never changes once shared.
 * POST { action: "mark_paid", id, paid_on, method, reference? } — records a payout Sam already sent. Paid is final.
 */
export async function POST(req: Request) {
  const o = await owner();
  if (!o) return reply({ error: "Unauthorized" }, 401);
  if (!process.env.DATABASE_URL) return reply({ error: "Database not configured." }, 503);
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  const sql = neon(process.env.DATABASE_URL);
  try {
    if (b?.action === "add_partner") {
      const p = validateReferralPartner(b);
      if ("error" in p) return reply(p, 400);
      for (let i = 0; i < 5; i++) {
        const taken = await sql`SELECT code FROM public.referral_partners WHERE code = ${makeCode(p.name)} OR code LIKE ${makeCode(p.name) + "-%"}`;
        const code = makeCode(p.name, taken.map(r => String(r.code)));
        const rows = await sql`INSERT INTO public.referral_partners (owner_id, name, email, phone, code, payout_method, payout_handle, notes, client_lead_id)
          VALUES (${o}, ${p.name}, ${p.email}, ${p.phone}, ${code}, ${p.payout_method}, ${p.payout_handle}, ${p.notes}, ${p.client_lead_id}::uuid)
          ON CONFLICT (code) DO NOTHING RETURNING *`;
        if (rows.length) return reply({ partner: rows[0] });
      }
      return reply({ error: "Couldn't make a unique code. Try again." }, 409);
    }
    const id = typeof b?.id === "string" && UUID.test(b.id) ? b.id : null;
    if (!id) return reply({ error: "Which one?" }, 400);
    if (b?.action === "update_partner") {
      const p = validateReferralPartner(b);
      if ("error" in p) return reply(p, 400);
      const rows = await sql`UPDATE public.referral_partners SET name = ${p.name}, email = ${p.email}, phone = ${p.phone}, payout_method = ${p.payout_method},
          payout_handle = ${p.payout_handle}, notes = ${p.notes}, client_lead_id = ${p.client_lead_id}::uuid
        WHERE id = ${id}::uuid AND owner_id = ${o} RETURNING *`;
      return rows.length ? reply({ partner: rows[0] }) : reply({ error: "Partner not found." }, 404);
    }
    if (b?.action === "mark_paid") {
      const ws = await loadWorkspace(o);
      const pay = validatePayout(b, todayIn(ws.timezone));
      if ("error" in pay) return reply(pay, 400);
      const [cur] = await sql`SELECT status, voided_at FROM public.referral_commissions WHERE id = ${id}::uuid AND owner_id = ${o}`;
      if (!cur) return reply({ error: "Commission not found." }, 404);
      if (isFinal({ status: String(cur.status) })) return reply({ error: "Already paid. Paid commissions are final." }, 409);
      if (cur.voided_at) return reply({ error: "This commission was voided because the client's payment didn't clear." }, 409);
      const rows = await sql`UPDATE public.referral_commissions SET status = 'paid', paid_at = now(), paid_on = ${pay.paid_on}::date,
          method = ${pay.method}, paid_reference = ${pay.reference}
        WHERE id = ${id}::uuid AND owner_id = ${o} AND status <> 'paid' AND voided_at IS NULL RETURNING *`;
      return rows.length ? reply({ commission: rows[0] }) : reply({ error: "Already paid. Paid commissions are final." }, 409);
    }
    return reply({ error: "Unknown action." }, 400);
  } catch (e) {
    if (notReady(e)) return reply({ error: NOT_READY }, 503);
    console.error("Referrals POST failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return reply({ error: "Couldn't save." }, 500);
  }
}
