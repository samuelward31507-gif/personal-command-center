import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { loadChain, draftDueChasers } from "@/lib/onboarding-chain-run";
import { hasPlaceholder } from "@/lib/onboarding-chain";
import { sanitizeForLog } from "@/lib/business-audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const KEY = /^[a-z_]{1,40}$/;
const YMD = /^\d{4}-\d{2}-\d{2}$/;
const fail = (message: string, status: number) => Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
async function currentUser() {
  const result = await getAllowedSession();
  return result?.data?.session && result?.data?.user?.id ? { id: String(result.data.user.id) } : null;
}

/** GET /api/onboarding-chain?dealId= — the five steps, missing items and chaser drafts for one signed deal. */
export async function GET(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return fail("Unauthorized", 401);
    if (!process.env.DATABASE_URL) return fail("DATABASE_URL is not configured.", 503);
    const dealId = new URL(request.url).searchParams.get("dealId") ?? "";
    if (!UUID.test(dealId)) return fail("Valid deal id is required.", 400);
    const chain = await loadChain(neon(process.env.DATABASE_URL), user.id, dealId, request.url);
    if (!chain) return fail("Deal not found.", 404);
    const { facts, ...rest } = chain;
    // The client's raw answers stay on the Kickoff tab; this view only needs the steps and what's missing.
    return reply({ ...rest, facts: { ...facts, intake: facts.intake ? { ...facts.intake, answers: undefined } : null } });
  } catch (error) {
    console.error("Onboarding chain GET failed", { name: error instanceof Error ? error.name : typeof error, message: sanitizeForLog(error instanceof Error ? error.message : "") });
    return fail("Could not load onboarding.", 500);
  }
}

/**
 * POST /api/onboarding-chain { dealId, action, … }. Nothing here sends a message.
 *   draft            write the chaser drafts that are due now
 *   received         { itemKey, at? } mark an item received ("kickoff_call" marks the call booked, at = its date)
 *   sent             { chaserId } Sam sent this draft himself
 *   dismiss          { chaserId } not needed
 */
export async function POST(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return fail("Unauthorized", 401);
    if (!process.env.DATABASE_URL) return fail("DATABASE_URL is not configured.", 503);
    const body = await request.json().catch(() => ({})) as Record<string, unknown>;
    const dealId = typeof body.dealId === "string" ? body.dealId : "";
    if (!UUID.test(dealId)) return fail("Valid deal id is required.", 400);
    const sql = neon(process.env.DATABASE_URL);
    const won = await sql`SELECT stage FROM public.deals WHERE id = ${dealId}::uuid AND owner_id = ${user.id}`;
    if (!won.length) return fail("Deal not found.", 404);

    if (body.action === "draft") {
      const chain = await loadChain(sql, user.id, dealId, request.url);
      if (!chain) return fail("Deal not found.", 404);
      return reply({ drafted: await draftDueChasers(sql, user.id, chain) });
    }
    if (body.action === "received") {
      const key = typeof body.itemKey === "string" ? body.itemKey : "";
      if (!KEY.test(key)) return fail("Valid item key is required.", 400);
      const at = typeof body.at === "string" && YMD.test(body.at) ? body.at : null;
      await sql`INSERT INTO public.onboarding_received (owner_id, deal_id, item_key, at)
        VALUES (${user.id}, ${dealId}::uuid, ${key}, COALESCE(${at}::date::timestamptz, now()))
        ON CONFLICT (owner_id, deal_id, item_key) DO NOTHING`;
      // Open drafts about that item are no longer needed.
      await sql`UPDATE public.onboarding_chasers SET status = 'dismissed', updated_at = now()
        WHERE owner_id = ${user.id} AND deal_id = ${dealId}::uuid AND status = 'draft'
          AND subject_key IN (${"item:" + key}, ${key === "kickoff_call" ? "step:kickoff" : "item:" + key})`;
      return reply({ ok: true });
    }
    if (body.action === "sent" || body.action === "dismiss") {
      const id = typeof body.chaserId === "string" ? body.chaserId : "";
      if (!UUID.test(id)) return fail("Valid chaser id is required.", 400);
      if (body.action === "sent") {
        const row = await sql`SELECT body FROM public.onboarding_chasers WHERE id = ${id}::uuid AND owner_id = ${user.id} AND deal_id = ${dealId}::uuid`;
        if (!row.length) return fail("Draft not found.", 404);
        if (hasPlaceholder(String(row[0].body))) return fail("This draft still has a [SAM: …] placeholder. Fill it in before you send it.", 400);
      }
      const rows = await sql`UPDATE public.onboarding_chasers
        SET status = ${body.action === "sent" ? "sent" : "dismissed"}, sent_at = CASE WHEN ${body.action === "sent"} THEN now() ELSE sent_at END, updated_at = now()
        WHERE id = ${id}::uuid AND owner_id = ${user.id} AND deal_id = ${dealId}::uuid AND status = 'draft' RETURNING id`;
      return rows.length ? reply({ ok: true }) : fail("That draft was already handled.", 409);
    }
    return fail("Unknown action.", 400);
  } catch (error) {
    console.error("Onboarding chain POST failed", { name: error instanceof Error ? error.name : typeof error, message: sanitizeForLog(error instanceof Error ? error.message : "") });
    return fail("Could not update onboarding.", 500);
  }
}
