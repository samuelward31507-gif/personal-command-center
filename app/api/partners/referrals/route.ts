import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { validateReferral } from "@/lib/partners";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reply = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
async function owner() {
  const r = await getAllowedSession();
  return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
}

/** GET: every referral with who sent it. */
export async function GET() {
  const o = await owner();
  if (!o) return reply({ error: "Unauthorized" }, 401);
  if (!process.env.DATABASE_URL) return reply({ error: "Database not configured." }, 503);
  const sql = neon(process.env.DATABASE_URL);
  const rows = await sql`SELECT r.*, p.name AS partner_name FROM public.partner_referrals r JOIN public.partners p ON p.id = r.partner_id
    WHERE r.owner_id = ${o} ORDER BY r.updated_at DESC LIMIT 500`;
  return reply({ referrals: rows });
}

/** POST: add a referral, or update one with `id`. Keeps the partner's referral count in step. */
export async function POST(req: Request) {
  const o = await owner();
  if (!o) return reply({ error: "Unauthorized" }, 401);
  if (!process.env.DATABASE_URL) return reply({ error: "Database not configured." }, 503);
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  const r = validateReferral(b);
  if ("error" in r) return reply(r, 400);
  const sql = neon(process.env.DATABASE_URL);
  const mine = await sql`SELECT 1 FROM public.partners WHERE id = ${r.partner_id}::uuid AND owner_id = ${o}`;
  if (!mine.length) return reply({ error: "Partner not found." }, 404);
  const id = typeof b?.id === "string" && UUID.test(b.id) ? b.id : null;
  const rows = id
    ? await sql`UPDATE public.partner_referrals SET partner_id = ${r.partner_id}::uuid, company = ${r.company}, status = ${r.status},
        setup_amount = ${r.setup_amount}, monthly_amount = ${r.monthly_amount}, commission_pct = ${r.commission_pct}, paid_amount = ${r.paid_amount},
        notes = ${r.notes}, updated_at = now() WHERE id = ${id}::uuid AND owner_id = ${o} RETURNING *`
    : await sql`INSERT INTO public.partner_referrals (owner_id, partner_id, company, status, setup_amount, monthly_amount, commission_pct, paid_amount, notes)
        VALUES (${o}, ${r.partner_id}::uuid, ${r.company}, ${r.status}, ${r.setup_amount}, ${r.monthly_amount}, ${r.commission_pct}, ${r.paid_amount}, ${r.notes}) RETURNING *`;
  if (!rows.length) return reply({ error: "Referral not found." }, 404);
  await sql`UPDATE public.partners p SET referrals = (SELECT count(*) FROM public.partner_referrals x WHERE x.partner_id = p.id),
    status = CASE WHEN p.status IN ('to_contact','contacted','talking') THEN 'active' ELSE p.status END, updated_at = now()
    WHERE p.id = ${r.partner_id}::uuid AND p.owner_id = ${o}`;
  return reply({ referral: rows[0] });
}
