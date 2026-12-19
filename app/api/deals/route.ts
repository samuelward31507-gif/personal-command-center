import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { DEAL_STAGES, isTrack, cleanWebsiteInfo, websiteGate, stagesFor, stageLabel, type DealStage } from "@/lib/offers";
import { runDealHandoff, HandoffNotReady } from "@/lib/deal-handoff";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const stages = new Set<string>(DEAL_STAGES);
/** Optional 0-100 close probability. Blank clears it (the stage default is used); anything else invalid is rejected. */
const probabilityOf = (v: unknown): number | null | false => { if (v === undefined || v === null || v === "") return null; const n = Number(v); return Number.isInteger(n) && n >= 0 && n <= 100 ? n : false; };
const services = new Set(["website", "tier1_speed_to_lead", "tier2_revenue_system", "ai_voice_agent", "speed_to_lead", "lead_follow_up", "appointment_booking", "workflow_automation", "custom_ai_implementation"]);
const agreementStatuses = new Set(["pending", "active", "paused", "ended"]);
function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
  return neon(process.env.DATABASE_URL);
}
async function currentUser() {
  const result = await getAllowedSession();
  const session = result?.data?.session;
  const user = result?.data?.user;
  if (!session || !user?.id) return null;
  return { id: String(user.id) };
}
function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}
function amount(value: unknown) {
  if (value !== undefined && value !== null && typeof value !== "number" && typeof value !== "string") return null;
  if (typeof value === "string" && value.trim() === "") return null;
  const n = Number(value ?? 0);
  return Number.isFinite(n) && n >= 0 && n <= 9999999999.99 ? n : null;
}
function validDate(value: unknown): string | null | false {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value ? value : false;
}
/** Website deals: the stage must belong to the website pipeline and the deal must have what that stage needs. */
async function websiteCheck(sql: ReturnType<typeof db>, ownerId: string, stage: string, contactId: string | null, info: ReturnType<typeof cleanWebsiteInfo>): Promise<string | null> {
  if (!(stagesFor("website") as readonly string[]).includes(stage)) return "That stage isn't part of the website pipeline.";
  let email = "";
  if (contactId) {
    const row = await sql`SELECT email FROM public.contacts WHERE id = ${contactId}::uuid AND owner_id = ${ownerId} LIMIT 1`;
    email = String(row[0]?.email ?? "").trim();
  }
  const missing = websiteGate(stage as DealStage, info, email);
  return missing.length ? `To move this deal to ${stageLabel(stage as DealStage, "website")}, add ${missing.join(" and ")}.` : null;
}
/** A won deal starts delivery automatically. The deal save never fails because of it; the result says what happened. */
async function autoHandoff(sql: ReturnType<typeof db>, ownerId: string, dealId: string) {
  try {
    const out = await runDealHandoff(sql, ownerId, dealId);
    return { ok: true as const, ...out };
  } catch (error) {
    console.error("Automatic deal handoff failed", { name: error instanceof Error ? error.name : typeof error, message: error instanceof Error ? error.message.slice(0, 200) : "" });
    return { ok: false as const, error: error instanceof HandoffNotReady ? error.message : "Delivery setup failed; use Start delivery to retry safely." };
  }
}
export async function GET(request?: Request) {
  try {
    const user = await currentUser();
    if (!user) return jsonError("Unauthorized", 401);
    const sql = db();
    const contactFilter = request ? new URL(request.url).searchParams.get("contactId") : null;
    if (contactFilter !== null && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(contactFilter)) return jsonError("Invalid contact id.", 400);
    const rows = await sql`
      SELECT d.id, d.contact_id, d.title, d.service_type, d.stage, d.setup_fee,
        d.monthly_fee, d.expected_close_date, d.source, d.notes, d.lost_reason, d.agreement_status, d.signed_at, d.effective_at, d.ended_at, d.conversion_completed_at,
        d.probability, d.track, d.website, d.created_at, d.updated_at, trim(concat_ws(' ', c.first_name, c.last_name)) AS contact_name, c.company
      FROM public.deals d
      LEFT JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id
      WHERE d.owner_id = ${user.id} AND (${contactFilter}::uuid IS NULL OR d.contact_id = ${contactFilter}::uuid)
      ORDER BY CASE WHEN d.stage IN ('won','lost') THEN 1 ELSE 0 END,
        d.expected_close_date ASC NULLS LAST, d.updated_at DESC
      LIMIT 1000
    `;
    return Response.json({ deals: rows.map((r: Record<string, unknown>) => ({
      id: r.id, contactId: r.contact_id, title: r.title, serviceType: r.service_type,
      stage: r.stage, setupFee: Number(r.setup_fee), monthlyFee: Number(r.monthly_fee),
      expectedCloseDate: r.expected_close_date ? (r.expected_close_date instanceof Date ? r.expected_close_date.toISOString().slice(0, 10) : String(r.expected_close_date).slice(0, 10)) : "",
      source: r.source, notes: r.notes, lostReason: r.lost_reason, agreementStatus: r.agreement_status, signedAt: r.signed_at, effectiveAt: r.effective_at, endedAt: r.ended_at, convertedAt: r.conversion_completed_at,
      probability: r.probability == null ? null : Number(r.probability),
      track: r.track === "website" ? "website" : "contractor", website: r.website && typeof r.website === "object" ? r.website : {},
      contactName: String(r.contact_name ?? ""),
      company: r.company, createdAt: r.created_at, updatedAt: r.updated_at,
    })) });
  } catch (error) {
    console.error("CRM deals GET failed", error);
    return jsonError("Unable to load sales pipeline.", 500);
  }
}
export async function POST(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return jsonError("Unauthorized", 401);
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title || title.length > 240) return jsonError("Deal title is required (max 240 characters).", 400);
    const setupFee = amount(body.setupFee);
    const monthlyFee = amount(body.monthlyFee);
    if (setupFee === null || monthlyFee === null) return jsonError("Fees must be non-negative numbers.", 400);
    if (body.stage !== undefined && !stages.has(body.stage)) return jsonError("Invalid deal stage.", 400);
    if (body.serviceType !== undefined && !services.has(body.serviceType)) return jsonError("Invalid service type.", 400);
    const stage = body.stage === undefined ? "new" : body.stage;
    const probability = probabilityOf(body.probability);
    if (probability === false) return jsonError("Probability must be a whole number from 0 to 100.", 400);
    const serviceType = body.serviceType === undefined ? "custom_ai_implementation" : body.serviceType;
    const contactId = typeof body.contactId === "string" && body.contactId ? body.contactId : null;
    if (contactId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(contactId)) return jsonError("Invalid contact id.", 400);
    const sql = db();
    if (contactId) {
      const owned = await sql`SELECT id FROM public.contacts WHERE id = ${contactId}::uuid AND owner_id = ${user.id} LIMIT 1`;
      if (!owned.length) return jsonError("Contact not found.", 404);
    }
    const closeDate = validDate(body.expectedCloseDate);
    if (closeDate === false) return jsonError("Expected close date must use a valid YYYY-MM-DD date.", 400);
    if (body.track !== undefined && !isTrack(body.track)) return jsonError("Track must be website or contractor.", 400);
    const track = body.track === "website" ? "website" : "contractor";
    const website = cleanWebsiteInfo(body.website);
    if (track === "website") { const why = await websiteCheck(sql, user.id, stage, contactId, website); if (why) return jsonError(why, 400); }
    const rows = await sql`
      INSERT INTO public.deals (owner_id, contact_id, title, service_type, stage, setup_fee, monthly_fee, expected_close_date, probability, source, notes, lost_reason, agreement_status, signed_at, effective_at, track, website)
      VALUES (${user.id}, ${contactId}::uuid, ${title}, ${track === "website" ? "website" : serviceType}, ${stage}, ${setupFee}, ${monthlyFee}, ${closeDate}::date, ${probability}::smallint,
        ${String(body.source ?? "").slice(0, 200)}, ${String(body.notes ?? "").slice(0, 10000)}, ${String(body.lostReason ?? "").slice(0, 1000)},
        'pending', NULL::timestamptz, ${stage === "won" ? new Date().toISOString().slice(0, 10) : null}::date, ${track}, ${JSON.stringify(website)}::jsonb)
      RETURNING id
    `;
    const handoff = stage === "won" ? await autoHandoff(sql, user.id, String(rows[0]?.id)) : null;
    return Response.json({ id: rows[0]?.id, handoff }, { status: 201 });
  } catch (error) {
    console.error("CRM deals POST failed", error);
    return jsonError("Unable to create deal.", 500);
  }
}
export async function PATCH(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return jsonError("Unauthorized", 401);
    const body = await request.json();
    if (typeof body.id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.id)) return jsonError("Valid deal id is required.", 400);
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title || title.length > 240) return jsonError("Deal title is required (max 240 characters).", 400);
    const setupFee = amount(body.setupFee);
    const monthlyFee = amount(body.monthlyFee);
    if (setupFee === null || monthlyFee === null) return jsonError("Fees must be non-negative numbers.", 400);
    if (!stages.has(body.stage)) return jsonError("Invalid deal stage.", 400);
    if (!services.has(body.serviceType)) return jsonError("Invalid service type.", 400);
    const contactId = typeof body.contactId === "string" && body.contactId ? body.contactId : null;
    if (contactId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(contactId)) return jsonError("Invalid contact id.", 400);
    const sql = db();
    if (contactId) {
      const owned = await sql`SELECT id FROM public.contacts WHERE id = ${contactId}::uuid AND owner_id = ${user.id} LIMIT 1`;
      if (!owned.length) return jsonError("Contact not found.", 404);
    }
    const closeDate = validDate(body.expectedCloseDate);
    if (closeDate === false) return jsonError("Expected close date must be a valid YYYY-MM-DD date.", 400);
    if (body.agreementStatus !== undefined && !agreementStatuses.has(body.agreementStatus)) return jsonError("Invalid agreement status.", 400);
    const endedAt = validDate(body.endedAt);
    if (endedAt === false) return jsonError("Agreement end date must use a valid YYYY-MM-DD date.", 400);
    const probability = probabilityOf(body.probability);
    if (probability === false) return jsonError("Probability must be a whole number from 0 to 100.", 400);
    if (body.track !== undefined && !isTrack(body.track)) return jsonError("Track must be website or contractor.", 400);
    // Track and website details only change when the client sends them; older screens that don't know about tracks leave them alone.
    const current = (await sql`SELECT track, website FROM public.deals WHERE id = ${body.id}::uuid AND owner_id = ${user.id} LIMIT 1`)[0];
    if (!current) return jsonError("Deal not found.", 404);
    const track = body.track === undefined ? (current.track === "website" ? "website" : "contractor") : body.track;
    const website = cleanWebsiteInfo(body.website === undefined ? current.website : body.website);
    if (track === "website") { const why = await websiteCheck(sql, user.id, body.stage, contactId, website); if (why) return jsonError(why, 400); }
    const serviceType = track === "website" ? "website" : body.serviceType;
    const rows = await sql`
      UPDATE public.deals SET contact_id = ${contactId}::uuid, title = ${title}, track = ${track}, website = ${JSON.stringify(website)}::jsonb,
        service_type = ${serviceType}, stage = ${body.stage}, setup_fee = ${setupFee},
        monthly_fee = ${monthlyFee}, expected_close_date = ${closeDate}::date,
        probability = CASE WHEN ${body.probability !== undefined} THEN ${probability}::smallint ELSE probability END,
        source = ${String(body.source ?? "").slice(0, 200)}, notes = ${String(body.notes ?? "").slice(0, 10000)},
        lost_reason = ${String(body.lostReason ?? "").slice(0, 1000)},
        agreement_status = CASE
          WHEN ${body.agreementStatus ?? null}::text IS NOT NULL THEN ${body.agreementStatus ?? null}
          WHEN ${body.stage} = 'won' AND stage <> 'won' AND signed_at IS NOT NULL THEN 'active'
          ELSE agreement_status END,
        effective_at = CASE WHEN ${body.stage} = 'won' THEN COALESCE(effective_at, CURRENT_DATE) ELSE effective_at END,
        ended_at = CASE WHEN ${body.agreementStatus ?? null} = 'ended' THEN COALESCE(${endedAt}::date, CURRENT_DATE)
          WHEN ${body.agreementStatus ?? null} = 'active' THEN NULL ELSE ended_at END,
        updated_at = now()
      WHERE id = ${body.id}::uuid AND owner_id = ${user.id} RETURNING id
    `;
    if (!rows.length) return jsonError("Deal not found.", 404);
    const handoff = body.stage === "won" ? await autoHandoff(sql, user.id, body.id) : null;
    return Response.json({ ok: true, handoff });
  } catch (error) {
    console.error("CRM deals PATCH failed", error);
    return jsonError("Unable to update deal.", 500);
  }
}
export async function DELETE(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return jsonError("Unauthorized", 401);
    const body = await request.json();
    if (typeof body.id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.id)) return jsonError("Valid deal id is required.", 400);
    const sql = db();
    const rows = await sql`DELETE FROM public.deals WHERE id = ${body.id}::uuid AND owner_id = ${user.id} RETURNING id`;
    if (!rows.length) return jsonError("Deal not found.", 404);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("CRM deals DELETE failed", error);
    return jsonError("Unable to delete deal.", 500);
  }
}
