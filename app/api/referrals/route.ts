import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { makeCode, validateReferralPartner, PAYOUT_METHODS } from "@/lib/referrals";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Referral program (website referrals): partners, who they referred, and commissions owed or paid.
// Separate from /api/partners (strategic business partners). Nothing here sends anything or moves money.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reply = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
const notReady = (e: unknown) => /referral_(partners|commissions)|referral_code/.test(e instanceof Error ? e.message : String(e));
async function owner() {
  const r = await getAllowedSession();
  return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
}

/** GET: partners, the contacts each referred (with their latest deal), and every commission. */
export async function GET() {
  const o = await owner();
  if (!o) return reply({ error: "Unauthorized" }, 401);
  if (!process.env.DATABASE_URL) return reply({ error: "Database not configured." }, 503);
  const sql = neon(process.env.DATABASE_URL);
  try {
    const [partners, referrals, commissions] = await Promise.all([
      sql`SELECT id, name, email, phone, code, referred_by_contact_id, created_at FROM public.referral_partners WHERE owner_id = ${o} ORDER BY created_at DESC LIMIT 500`,
      sql`SELECT c.id AS contact_id, trim(coalesce(c.first_name,'') || ' ' || coalesce(c.last_name,'')) AS name, c.company, c.referral_code, c.created_at,
          d.stage, d.setup_fee FROM public.contacts c
          LEFT JOIN LATERAL (SELECT stage, setup_fee FROM public.deals WHERE owner_id = c.owner_id AND contact_id = c.id ORDER BY updated_at DESC LIMIT 1) d ON true
          WHERE c.owner_id = ${o} AND c.referral_code IS NOT NULL AND c.referral_code <> '' ORDER BY c.created_at DESC LIMIT 1000`,
      sql`SELECT k.*, p.name AS partner_name, trim(coalesce(c.first_name,'') || ' ' || coalesce(c.last_name,'')) AS contact_name, c.company
          FROM public.referral_commissions k JOIN public.referral_partners p ON p.id = k.partner_id
          LEFT JOIN public.contacts c ON c.id = k.contact_id WHERE k.owner_id = ${o} ORDER BY k.created_at DESC LIMIT 1000`,
    ]);
    return reply({ ready: true, partners, referrals, commissions });
  } catch (e) {
    if (notReady(e)) return reply({ ready: false, error: "The referral tables aren't in the database yet. Apply db/migrations/0116_referral_program.sql after Sam approves it." });
    console.error("Referrals GET failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return reply({ error: "Couldn't load referrals." }, 500);
  }
}

/**
 * POST { action: "add_partner", name, email?, phone?, referred_by_contact_id? } — gives them a unique code.
 * POST { action: "mark_paid", id, method?, notes? } — records a payout Sam already sent by hand.
 * POST { action: "approve", id } — the client's payment cleared; the 7-day payout clock starts.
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
        const rows = await sql`INSERT INTO public.referral_partners (owner_id, name, email, phone, code, referred_by_contact_id)
          VALUES (${o}, ${p.name}, ${p.email}, ${p.phone}, ${makeCode(p.name)}, ${p.referred_by_contact_id}::uuid)
          ON CONFLICT (code) DO NOTHING RETURNING *`;
        if (rows.length) return reply({ partner: rows[0] });
      }
      return reply({ error: "Couldn't make a unique code. Try again." }, 409);
    }
    const id = typeof b?.id === "string" && UUID.test(b.id) ? b.id : null;
    if (!id) return reply({ error: "Which commission?" }, 400);
    if (b?.action === "approve") {
      const rows = await sql`UPDATE public.referral_commissions SET status = 'approved' WHERE id = ${id}::uuid AND owner_id = ${o} AND status = 'pending' RETURNING *`;
      return rows.length ? reply({ commission: rows[0] }) : reply({ error: "Commission not found or already approved." }, 404);
    }
    if (b?.action === "mark_paid") {
      const method = typeof b.method === "string" && (PAYOUT_METHODS as readonly string[]).includes(b.method) ? b.method : "";
      const notes = typeof b.notes === "string" ? b.notes.trim().slice(0, 500) : "";
      const rows = await sql`UPDATE public.referral_commissions SET status = 'paid', paid_at = now(), method = ${method},
          notes = CASE WHEN ${notes} = '' THEN notes ELSE ${notes} END
        WHERE id = ${id}::uuid AND owner_id = ${o} AND status <> 'paid' RETURNING *`;
      return rows.length ? reply({ commission: rows[0] }) : reply({ error: "Commission not found or already paid." }, 404);
    }
    return reply({ error: "Unknown action." }, 400);
  } catch (e) {
    if (notReady(e)) return reply({ error: "The referral tables aren't in the database yet." }, 503);
    console.error("Referrals POST failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return reply({ error: "Couldn't save." }, 500);
  }
}
