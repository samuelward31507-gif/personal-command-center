import { neon } from "@neondatabase/serverless";
import { sendAlert } from "@/lib/notify";
import { allowEvent, clientIp } from "@/lib/rate-limit";
import { makeCode, methodLabel, partnerLinkShort, validatePartnerSignup } from "@/lib/referrals";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reply = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

/**
 * POST /api/referral-partner — public "Become a partner" form on cinderrevenue.com/referral (proxied by site/vercel.json).
 * Creates a referral partner with a unique code for the workspace in CINDER_OWNER_ID and alerts Sam. Someone who
 * signs up again with the same email or phone gets their existing code back; no duplicate partner is made.
 * Sends nothing to the partner. Stores only the payout method they prefer; Sam collects the handle when he follows up.
 */
export async function POST(request: Request) {
  const owner = process.env.CINDER_OWNER_ID?.trim();
  if (!owner || !process.env.DATABASE_URL) {
    console.error("Partner signup rejected: not configured", { hasOwner: !!owner, hasDb: !!process.env.DATABASE_URL });
    return reply({ error: "Sign-ups are paused right now. Please email Sam instead." }, 503);
  }
  // Five sign-ups an hour per visitor and 50 a day overall keep a bot from flooding partners and alerts.
  if (!(await allowEvent("partner-signup-ip", clientIp(request), 5, 60)) || !(await allowEvent("partner-signup-all", "all", 50, 24 * 60))) {
    return reply({ error: "Too many tries. Please try again later, or email Sam." }, 429);
  }
  const s = validatePartnerSignup(await request.json().catch(() => null));
  if (s === "spam") return reply({ ok: true });
  if ("error" in s) return reply({ error: s.error }, 400);

  try {
    const sql = neon(process.env.DATABASE_URL);
    const digits = s.phone.replace(/\D/g, "").slice(-10);
    const [existing] = await sql`SELECT id, code FROM public.referral_partners
      WHERE owner_id = ${owner} AND (lower(email) = ${s.email} OR right(regexp_replace(phone, '\\D', '', 'g'), 10) = ${digits})
      ORDER BY created_at LIMIT 1`;
    if (existing) {
      await sendAlert({ subject: `Partner signed up again: ${s.name}`, lines: [
        `${s.name} filled in the partner form again. They already have the code ${existing.code}, so no new partner was made.`,
        [`Phone: ${s.phone}`, `Email: ${s.email}`].join(" · "),
        s.how ? `How they meet business owners: ${s.how.slice(0, 300)}` : "",
      ].filter(Boolean), link: { label: "Open the partner", path: `/crm/referrals/partners/${existing.id}` } });
      return reply({ ok: true, code: String(existing.code), link: partnerLinkShort(String(existing.code)) });
    }
    let row: Record<string, unknown> | undefined;
    for (let i = 0; i < 5 && !row; i++) {
      const base = makeCode(s.name);
      const taken = await sql`SELECT code FROM public.referral_partners WHERE code = ${base} OR code LIKE ${base + "-%"}`;
      const code = makeCode(s.name, taken.map(t => String(t.code)));
      [row] = await sql`INSERT INTO public.referral_partners (owner_id, name, email, phone, code, notes, payout_method)
        VALUES (${owner}, ${s.name}, ${s.email}, ${s.phone}, ${code}, ${s.notes}, ${s.payout_method})
        ON CONFLICT (code) DO NOTHING RETURNING id, code`;
    }
    if (!row) return reply({ error: "That didn't go through. Please try again, or email Sam." }, 409);
    const code = String(row.code);
    console.info("Partner signup captured");
    await sendAlert({ subject: `New referral partner: ${s.name}`, lines: [
      `${s.name} signed up on the referral page. Their link is ${partnerLinkShort(code)}.`,
      [`Phone: ${s.phone}`, `Email: ${s.email}`].join(" · "),
      s.how ? `How they meet business owners: ${s.how.slice(0, 300)}` : "",
      s.payout_method ? `Wants to be paid by ${methodLabel(s.payout_method)}. Ask for their handle when you follow up.` : "Ask how they'd like to be paid (ACH, Zelle, Venmo or invoice).",
      "Send them the welcome message with their link and the Referral Partner Agreement.",
    ].filter(Boolean), link: { label: "Open the partner", path: `/crm/referrals/partners/${row.id}` } });
    return reply({ ok: true, code, link: partnerLinkShort(code) });
  } catch (e) {
    console.error("Partner signup failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return reply({ error: "That didn't go through. Please try again, or email Sam." }, 500);
  }
}
