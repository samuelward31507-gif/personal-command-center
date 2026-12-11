import { changedQuoteTerms, quoteTerms } from "@/lib/custom-proposal";
import { neon } from "@neondatabase/serverless";
import { loadWorkspace } from "@/lib/workspace-data";
import { getAllowedSession } from "@/lib/auth/server";
import { agreementFacts, missingAgreementFields } from "@/lib/print-doc";
import { newSigningToken, hashToken, contentHash, agreementFeeCents } from "@/lib/esign";
import { sanitizeForLog } from "@/lib/business-audit";
import { sendDirectEmail } from "@/lib/gmail-send";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const fail = (message: string, status: number) => Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
async function currentUser() {
  const result = await getAllowedSession();
  return result?.data?.session && result?.data?.user?.id ? { id: String(result.data.user.id) } : null;
}
function twoBusinessDays(tz: string) {
  const d = new Date(); let added = 0;
  while (added < 2) { d.setDate(d.getDate() + 1); const wd = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short" }).format(d); if (wd !== "Sat" && wd !== "Sun") added++; }
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

/** GET /api/agreements/sign-link?dealId=… — the latest signing request for a deal (never the token). */
export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return fail("Unauthorized", 401);
  const dealId = new URL(request.url).searchParams.get("dealId") ?? "";
  if (!UUID.test(dealId)) return fail("Valid deal id is required.", 400);
  if (!process.env.DATABASE_URL) return fail("DATABASE_URL is not configured.", 503);
  try {
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`SELECT status, created_at, expires_at, viewed_at, signed_at, setup_paid_at, signer_name, signer_title, signer_email FROM public.signing_requests
      WHERE owner_id = ${user.id} AND deal_id = ${dealId}::uuid ORDER BY created_at DESC LIMIT 1`;
    const r = rows[0];
    return Response.json({ request: r ? { status: r.status, createdAt: new Date(String(r.created_at)).toISOString(), expiresAt: new Date(String(r.expires_at)).toISOString(),
      viewedAt: r.viewed_at ? new Date(String(r.viewed_at)).toISOString() : null, paidAt: r.setup_paid_at ? new Date(String(r.setup_paid_at)).toISOString() : null, signedAt: r.signed_at ? new Date(String(r.signed_at)).toISOString() : null, signerName: r.signer_name, signerTitle: r.signer_title, signerEmail: r.signer_email } : null },
      { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Sign-link GET failed", { name: error instanceof Error ? error.name : typeof error });
    return fail("Could not load the signing status.", 500);
  }
}

/**
 * POST /api/agreements/sign-link { dealId } — create a signing link for the latest agreement draft.
 * Refused while [bracketed] blanks remain. Voids any earlier open link. The link is returned once.
 */
export async function POST(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return fail("Unauthorized", 401);
    if (!process.env.DATABASE_URL) return fail("DATABASE_URL is not configured.", 503);
    const body = await request.json().catch(() => ({}));
    if (typeof body.dealId !== "string" || !UUID.test(body.dealId)) return fail("Valid deal id is required.", 400);
    const sql = neon(process.env.DATABASE_URL);
    const deal = await sql`SELECT id, stage, contract_status, setup_fee, monthly_fee, accepted_proposal_content FROM public.deals WHERE id = ${body.dealId}::uuid AND owner_id = ${user.id}`;
    if (!deal.length) return fail("Deal not found.", 404);
    if (deal[0].contract_status === "signed" || deal[0].stage === "won" || deal[0].stage === "lost") return fail("This deal is already closed.", 409);
    const ag = await sql`SELECT id, content FROM public.research_artifacts WHERE owner_id = ${user.id} AND deal_id = ${body.dealId}::uuid AND artifact_type = 'agreement' AND status <> 'archived' ORDER BY created_at DESC LIMIT 1`;
    if (!ag.length) return fail("Draft the agreement first.", 400);
    const content = String(ag[0].content);
    const missing = missingAgreementFields(content);
    if (missing.length) return fail(`Complete these agreement fields before sending: ${missing.join(", ")}.`, 400);

    const facts = agreementFacts(content);
    const priceChecks = [
      { label: "setup fee", text: facts.setup, dealAmount: deal[0].setup_fee },
      { label: "monthly fee", text: facts.monthly, dealAmount: deal[0].monthly_fee },
    ];
    const mismatched = priceChecks.filter(({ text, dealAmount }) =>
      dealAmount == null || agreementFeeCents(text) !== Math.round(Number(dealAmount) * 100)
    );
    if (mismatched.length) {
      return fail(`Match the agreement and deal amounts before sending: ${mismatched.map(({ label }) => label).join(", ")}.`, 409);
    }

    if (deal[0].accepted_proposal_content) {
      const quote = quoteTerms(String(deal[0].accepted_proposal_content));
      const changed = changedQuoteTerms(content, quote);
      if (agreementFeeCents(facts.setup) !== agreementFeeCents(quote.values.get("Setup fee") ?? "")) changed.push("Setup fee");
      if (agreementFeeCents(facts.monthly) !== agreementFeeCents(quote.values.get("Monthly fee") ?? "")) changed.push("Monthly fee");
      if (changed.length) {
        return fail(`The agreement differs from the accepted quote: ${[...new Set(changed)].join(", ")}. Update the quote and record acceptance before sending revised terms.`, 409);
      }
    }

    const ws = await loadWorkspace(user.id);
    const token = newSigningToken();
    const tokenHash = hashToken(token);
    const [, , created] = await sql.transaction([
      sql`SELECT id FROM public.deals WHERE id = ${body.dealId}::uuid AND owner_id = ${user.id} FOR UPDATE`,
      sql`UPDATE public.signing_requests SET status = 'void' WHERE owner_id = ${user.id} AND deal_id = ${body.dealId}::uuid AND status = 'open'`,
      sql`WITH new_link AS (
        INSERT INTO public.signing_requests (owner_id, deal_id, artifact_id, token_hash, content_hash, provider_name, provider_signer)
        SELECT d.owner_id, d.id, ${ag[0].id}::uuid, ${tokenHash}, ${contentHash(content)}, ${ws.legalName}, ${ws.ownerFullName}
        FROM public.deals d
        WHERE d.id = ${body.dealId}::uuid AND d.owner_id = ${user.id}
          AND d.stage NOT IN ('won','lost') AND d.contract_status <> 'signed'
          AND NOT EXISTS (SELECT 1 FROM public.signing_requests signed
            WHERE signed.owner_id = d.owner_id AND signed.deal_id = d.id AND signed.status = 'signed')
        RETURNING deal_id
      )
      UPDATE public.deals d SET contract_status = 'sent', contract_sent_at = COALESCE(d.contract_sent_at, now()),
        next_step = 'Follow up on the agreement', next_step_at = ${twoBusinessDays(ws.timezone)}::date, updated_at = now()
      FROM new_link WHERE d.id = new_link.deal_id AND d.owner_id = ${user.id} RETURNING d.id`,
    ]);
    if (!created.length) return fail("This deal was closed or signed before the new link could be created.", 409);
    // Client-facing links use the public website domain when set (it proxies /sign to Cinder).
    const origin = process.env.CINDER_PUBLIC_ORIGIN?.trim().replace(/\/$/, "") || new URL(request.url).origin;
    const url = `${origin}/sign/${token}`;
    // { email: true }: email the link to the deal's contact from your main inbox, so nothing needs copying.
    let emailed: string | null = null, emailError: string | null = null;
    if (body.email) {
      const [c] = await sql`SELECT c.id, c.first_name, c.email, c.company FROM public.deals d JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id WHERE d.id = ${body.dealId}::uuid AND d.owner_id = ${user.id}` as { id: string; first_name: string | null; email: string | null; company: string | null }[];
      if (!c?.email) emailError = "No email on this contact. Copy the link and text it instead.";
      else {
        const me = ws.ownerFirstName || "Sam";
        const r = await sendDirectEmail(sql, user.id, ws, { to: c.email, contactId: c.id, kind: "agreement", subject: `Your agreement with ${ws.businessName || "Cinder Revenue Company"}`,
          body: `Hi ${(c.first_name ?? "").trim() || "there"},\n\nHere's the service agreement we talked through for ${c.company || "your business"}. It takes about two minutes to read and sign on your phone:\n\n${url}\n\nOnce it's signed you'll get the setup payment link and a short kickoff checklist, and we start building.\n\nAny questions, just reply or text me.\n\n${me}\n${ws.businessName || "Cinder Revenue Company"}` });
        if (r.ok) emailed = c.email; else emailError = r.error;
      }
    }
    return Response.json({ url, emailed, emailError }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Sign-link create failed", { name: error instanceof Error ? error.name : typeof error, message: sanitizeForLog(error instanceof Error ? error.message : "") });
    return fail("Could not create the signing link.", 500);
  }
}
