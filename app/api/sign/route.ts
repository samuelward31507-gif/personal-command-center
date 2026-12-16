import { after } from "next/server";
import { signedAgreementPdf } from "@/lib/signed-agreement-pdf";
import { loadInboxes, mainOf } from "@/lib/gmail-accounts";
import { neon } from "@neondatabase/serverless";
import { sendAlert } from "@/lib/notify";
import { hashToken, contentHash, isTokenShape, validateSignature, clientIp, CONSENT_TEXT, agreementFeeCents } from "@/lib/esign";
import { runDealHandoff, HandoffNotReady } from "@/lib/deal-handoff";
import { commissionsOnWin } from "@/lib/referrals-run";
import { createKickoffLink, kickoffTokenForSigning, publicOrigin } from "@/lib/kickoff-link";
import { sanitizeForLog } from "@/lib/business-audit";
import { loadWorkspace } from "@/lib/workspace-data";
import { stripeReady } from "@/lib/stripe-pay";
import { agreementFacts, docNumber } from "@/lib/print-doc";
import { sendDirectEmail } from "@/lib/gmail-send";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reply = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const iso = (v: unknown) => (v ? new Date(String(v)).toISOString() : null);

function onlineSetupFee(content: string, setupFee: unknown) {
  const cents = agreementFeeCents(agreementFacts(content).setup);
  const publishableKey = process.env.STRIPE_PUBLISHABLE_KEY?.trim() ?? "";
  const mode = process.env.STRIPE_SECRET_KEY?.trim().split("_")[1];
  return stripeReady() && (mode === "test" || mode === "live") && publishableKey.startsWith(`pk_${mode}_`) &&
    process.env.STRIPE_AGREEMENT_WEBHOOK_SECRET?.trim() && cents !== null && cents >= 100 && cents <= 10_000_000 &&
    cents === Math.round(Number(setupFee) * 100) && !/less upgrade credit|reactivation (?:campaign|add-on):/i.test(content);
}

async function load(token: string) {
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`
    SELECT s.id, s.owner_id, s.deal_id, s.status, s.content_hash, s.expires_at, s.created_at, s.signed_at, s.signer_name, s.signer_title, s.signer_email, s.signer_ip, s.signer_user_agent, s.setup_paid_at, s.setup_payment_url,
      s.signed_content, s.provider_name, s.provider_signer, d.setup_fee, a.content, a.id AS artifact_id, a.created_at AS artifact_created, c.company, d.title AS deal_title
    FROM public.signing_requests s
    JOIN public.research_artifacts a ON a.id = s.artifact_id AND a.owner_id = s.owner_id
    JOIN public.deals d ON d.id = s.deal_id AND d.owner_id = s.owner_id
    LEFT JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id
    WHERE s.token_hash = ${hashToken(token)} LIMIT 1`;
  return { sql, row: rows[0] };
}

/** GET /api/sign?token=… — public: the agreement behind a signing link. Shows only that agreement. */
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!isTokenShape(token)) return reply({ error: "This signing link isn't valid." }, 404);
  if (!process.env.DATABASE_URL) return reply({ error: "Signing is unavailable right now." }, 503);
  try {
    const { sql, row } = await load(token);
    if (!row || row.status === "void") return reply({ error: "This signing link is no longer active. Ask for a new one." }, 404);
    const signed = row.status === "signed";
    if (new URL(request.url).searchParams.get("download") === "pdf") {
      if (!signed || !row.signed_content || !row.signed_at) return reply({ error: "A signed agreement is required." }, 409);
      const number = docNumber("SA", String(row.artifact_id), iso(row.artifact_created));
      const pdf = await signedAgreementPdf({
        number, snapshot: String(row.signed_content), signerName: String(row.signer_name),
        signerTitle: row.signer_title, signerEmail: row.signer_email, signedAt: iso(row.signed_at)!,
        ip: row.signer_ip, userAgent: row.signer_user_agent,
      });
      return new Response(new Uint8Array(pdf), { headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${number}.pdf"`,
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
      } });
    }
    // First open: note it, so the CRM can tell you they're reading it.
    if (!signed) await sql`UPDATE public.signing_requests SET viewed_at = now() WHERE id = ${row.id}::uuid AND viewed_at IS NULL`.catch(() => {});
    const expired = !signed && Date.parse(String(row.expires_at)) < Date.now();
    const changed = !signed && contentHash(String(row.content)) !== row.content_hash;
    const kickoffToken = kickoffTokenForSigning(token);
    const kickoff = signed ? (await sql`SELECT 1 FROM public.kickoff_requests
      WHERE token_hash = ${hashToken(kickoffToken)} AND deal_id = ${row.deal_id}::uuid AND owner_id = ${row.owner_id} AND status <> 'void'`)[0] : null;
    return reply({
      status: signed ? "signed" : expired ? "expired" : changed ? "changed" : "open",
      client: String(row.company || String(row.deal_title).split(" — ")[0] || ""),
      provider: String(row.provider_name || ""), providerSigner: String(row.provider_signer || ""), sentAt: iso(row.created_at),
      content: signed ? String(row.signed_content) : expired || changed ? "" : String(row.content),
      signerName: signed ? row.signer_name : null, signerTitle: signed ? row.signer_title : null, signedAt: iso(row.signed_at),
      consent: CONSENT_TEXT, docNo: docNumber("SA", String(row.artifact_id), iso(row.artifact_created)),
      // The signing record, shown back to the signer as their certificate (only to whoever holds this link).
      certificate: signed ? { email: row.signer_email ? String(row.signer_email) : null, ip: row.signer_ip ? String(row.signer_ip) : null, hash: contentHash(String(row.signed_content)) } : null,
      paidAt: signed ? iso(row.setup_paid_at) : null,
      payUrl: signed && !row.setup_paid_at ? (row.setup_payment_url ? String(row.setup_payment_url)
        : onlineSetupFee(String(row.signed_content), row.setup_fee) ? "#payment" : null) : null,
      kickoffUrl: kickoff ? `${publicOrigin(request.url)}/kickoff/${kickoffToken}` : null,
    });
  } catch (error) {
    console.error("Sign GET failed", { name: error instanceof Error ? error.name : typeof error });
    return reply({ error: "Couldn't load this agreement. Try again." }, 500);
  }
}

/**
 * POST /api/sign { token, name, title?, email, consent: true } — the client signs.
 * Records name, time, IP, browser and the exact text signed; the deal becomes Won and onboarding starts.
 * Payments stay "expected" — signing never marks anything paid.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const token = body && typeof body === "object" ? (body as Record<string, unknown>).token : null;
  if (!isTokenShape(token)) return reply({ error: "This signing link isn't valid." }, 404);
  const v = validateSignature(body);
  if ("error" in v) return reply({ error: v.error }, 400);
  if (!process.env.DATABASE_URL) return reply({ error: "Signing is unavailable right now." }, 503);
  try {
    const { sql, row } = await load(token);
    if (!row || row.status === "void") return reply({ error: "This signing link is no longer active. Ask for a new one." }, 404);
    if (row.status === "signed") return reply({ error: "This agreement is already signed." }, 409);
    if (Date.parse(String(row.expires_at)) < Date.now()) return reply({ error: "This signing link has expired. Ask for a new one." }, 410);
    const content = String(row.content);
    if (contentHash(content) !== row.content_hash) return reply({ error: "This agreement was changed after the link was sent. Ask for a new link." }, 409);

    const owner = String(row.owner_id), dealId = String(row.deal_id);
    const signedRows = await sql`
      WITH active_deal AS (
        SELECT id FROM public.deals WHERE id = ${dealId}::uuid AND owner_id = ${owner} AND stage <> 'lost'
          AND agreement_status IS DISTINCT FROM 'ended' FOR UPDATE
      ), signed AS (
        UPDATE public.signing_requests s SET status = 'signed', signed_at = now(), signer_name = ${v.ok.name},
          signer_title = ${v.ok.title}, signer_email = ${v.ok.email},
          signer_ip = ${clientIp(request.headers.get("x-forwarded-for"))},
          signer_user_agent = ${(request.headers.get("user-agent") ?? "").slice(0, 400)}, signed_content = ${content}
        FROM active_deal WHERE s.id = ${row.id}::uuid AND s.deal_id = active_deal.id AND s.owner_id = ${owner}
          AND s.status = 'open' AND s.expires_at > now()
        RETURNING s.signed_at
      )
      UPDATE public.deals d SET contract_status = 'signed', stage = 'won', agreement_status = 'active',
        signed_at = signed.signed_at, effective_at = (signed.signed_at AT TIME ZONE 'UTC')::date,
        next_step = CASE WHEN d.stage = 'won' THEN d.next_step ELSE 'Kickoff call' END,
        next_step_at = CASE WHEN d.stage = 'won' THEN d.next_step_at ELSE CURRENT_DATE + 1 END, updated_at = now()
      FROM signed WHERE d.id = ${dealId}::uuid AND d.owner_id = ${owner}
      RETURNING d.signed_at, d.contact_id`;
    if (!signedRows.length) return reply({ error: "This link is no longer available for signing. Reload to check its status." }, 409);

    after(async () => {
      try {
        const ws = await loadWorkspace(owner);
        const number = docNumber("SA", String(row.artifact_id), iso(row.artifact_created));
        const bytes = await signedAgreementPdf({
          number, snapshot: content, signerName: v.ok.name, signerTitle: v.ok.title,
          signerEmail: v.ok.email, signedAt: iso(signedRows[0].signed_at)!,
          ip: clientIp(request.headers.get("x-forwarded-for")),
          userAgent: (request.headers.get("user-agent") ?? "").slice(0, 400),
        });
        const ownerEmail = ws.contactEmail || mainOf(await loadInboxes(sql, owner))?.email;
        const recipients = [...new Set([v.ok.email, ownerEmail?.trim().toLowerCase()].filter((email): email is string => Boolean(email)))];
        const results = await Promise.allSettled(recipients.map(to => sendDirectEmail(sql, owner, ws, {
          to, kind: "signed agreement", subject: `Signed service agreement ${number}`,
          body: "Attached is the signed service agreement and signature certificate.",
          pdf: { filename: `${number}.pdf`, bytes },
        })));
        const failures = results.filter(result => result.status === "rejected" || !result.value.ok).length;
        if (!ownerEmail || failures) console.error("Signed agreement delivery incomplete", { failures, ownerEmailConfigured: Boolean(ownerEmail) });
      } catch (error) {
        console.error("Signed agreement PDF delivery failed", { name: error instanceof Error ? error.name : typeof error });
      }
    });
    let kickoffUrl: string | null = null;
    const contactId = signedRows[0].contact_id ? String(signedRows[0].contact_id) : null;
    if (contactId) {
      await sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes)
        VALUES (${owner}, ${contactId}::uuid, 'note', 'note', 'other', ${`Signed the service agreement electronically (${v.ok.name}${v.ok.title ? ", " + v.ok.title : ""}).`})`
        .catch(error => console.error("Could not add signing activity", { name: error instanceof Error ? error.name : typeof error }));
    }
    try { await runDealHandoff(sql, owner, dealId); }
    catch (e) { console.error("Handoff after signature failed", { name: e instanceof HandoffNotReady ? "HandoffNotReady" : e instanceof Error ? e.name : typeof e }); }
    await commissionsOnWin(sql, owner, dealId);
    try {
      kickoffUrl = await createKickoffLink(sql, owner, dealId, publicOrigin(request.url), "plan", kickoffTokenForSigning(token));
    } catch (e) { console.error("Kickoff link after signature failed", { name: e instanceof Error ? e.name : typeof e }); }
    await sendAlert({ subject: `Signed: ${String(row.company || "your client")} signed the agreement`, lines: [
      `${v.ok.name} signed the service agreement for ${String(row.company || "the client")}.`,
      ...(kickoffUrl ? [`Kickoff checklist: ${kickoffUrl}`] : []),
    ], link: { label: "Open the deal", path: `/crm/deals/${dealId}` } }).catch(() => false);
    // Send the setup payment link straight away (and show it on the page): collect while they're ready.
    let payUrl: string | null = null;
    try {
      const ws = await loadWorkspace(owner);
      const facts = agreementFacts(content);
      const cents = agreementFeeCents(facts.setup);
      const hasAdjustedFees = /less upgrade credit|reactivation (?:campaign|add-on):/i.test(content);
      if (onlineSetupFee(content, row.setup_fee)) {
        payUrl = `${publicOrigin(request.url)}/sign/${token}#payment`;
      }
      const fee = !hasAdjustedFees && cents !== null ? cents / 100 : 0;
      // The next-steps email goes out whenever there's something to send, with or without a payment link,
      // so the kickoff checklist never lives only on the signing screen.
      if ((payUrl || kickoffUrl) && v.ok.email) {
        const steps = [
          payUrl ? `Setup payment${fee ? ` ($${fee.toLocaleString("en-US")})` : ""}: ${payUrl}` : "",
          kickoffUrl ? `Kickoff checklist (about 10 minutes): ${kickoffUrl}` : "",
        ].filter(Boolean).map((t, i, a) => (a.length > 1 ? `${i + 1}. ` : "") + t);
        const intro = steps.length > 1 ? "Two quick things and we start building:" : "One quick thing and we start building:";
        const payNote = payUrl ? "" : `\n${fee ? `I'll send the setup invoice ($${fee.toLocaleString("en-US")}) separately.\n` : ""}`;
        await sendDirectEmail(sql, owner, ws, { to: v.ok.email, contactId, kind: "setup payment",
          subject: `Next steps for ${String(row.company || "your setup")}`,
          body: `Hi ${v.ok.name.split(" ")[0]},\n\nThanks for signing. ${intro}\n\n${steps.join("\n")}\n${payNote}\n\n${ws.ownerFirstName || "Sam"}\n${ws.businessName || "Cinder Revenue Company"}` });
      }
    } catch (e) { console.error("Payment link after signature failed", { name: e instanceof Error ? e.name : typeof e }); }
    return reply({ ok: true, signedAt: iso(signedRows[0].signed_at), kickoffUrl, payUrl });
  } catch (error) {
    console.error("Sign POST failed", { name: error instanceof Error ? error.name : typeof error, message: sanitizeForLog(error instanceof Error ? error.message : "") });
    return reply({ error: "Couldn't record your signature. Try again." }, 500);
  }
}
