import { neon } from "@neondatabase/serverless";
import { agreementFeeCents, hashToken, isTokenShape } from "@/lib/esign";
import { agreementFacts } from "@/lib/print-doc";
import { readSetupPaymentIntent, setupPaymentIntent, stripeReady } from "@/lib/stripe-pay";

export const runtime = "nodejs";
const reply = (data: object, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!isTokenShape(body?.token)) return reply({ error: "Signing link unavailable." }, 404);
  const publishableKey = process.env.STRIPE_PUBLISHABLE_KEY?.trim();
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl || !stripeReady() || !/^pk_(test|live)_/.test(publishableKey ?? "") ||
      !process.env.STRIPE_AGREEMENT_WEBHOOK_SECRET?.trim()) {
    return reply({ error: "Online payment is unavailable. Contact Cinder for payment instructions." }, 503);
  }
  try {
    const sql = neon(databaseUrl);
    const [row] = await sql`
      SELECT s.id, s.deal_id, s.signed_content, s.setup_intent_id, s.setup_payment_link_id,
             s.setup_paid_at, d.setup_fee
      FROM public.signing_requests s
      JOIN public.deals d ON d.id = s.deal_id AND d.owner_id = s.owner_id
      WHERE s.token_hash = ${hashToken(body.token)} AND s.status = 'signed'`;
    if (!row) return reply({ error: "Sign the agreement before paying." }, 404);
    if (row.setup_paid_at) return reply({ confirmed: true });
    if (row.setup_payment_link_id) return reply({ error: "Use the existing payment link for this agreement." }, 409);
    const content = String(row.signed_content ?? "");
    const cents = agreementFeeCents(agreementFacts(content).setup);
    if (cents === null || cents < 100 || cents > 10_000_000 ||
        cents !== Math.round(Number(row.setup_fee) * 100) ||
        /less upgrade credit|reactivation (?:campaign|add-on):/i.test(content)) {
      return reply({ error: "Contact Cinder to confirm the setup amount." }, 409);
    }
    const id = String(row.id);
    const intent = row.setup_intent_id
      ? await readSetupPaymentIntent(String(row.setup_intent_id))
      : await setupPaymentIntent(cents, id, String(row.deal_id));
    if (typeof intent.id !== "string" || intent.amount !== cents || intent.currency !== "usd") {
      throw new Error("Invalid Stripe payment response.");
    }
    if (!row.setup_intent_id) {
      await sql`UPDATE public.signing_requests
        SET setup_intent_id = ${intent.id}, setup_amount_cents = ${cents}
        WHERE id = ${id}::uuid AND setup_intent_id IS NULL AND setup_paid_at IS NULL`;
    }
    if (intent.status === "succeeded" || intent.status === "processing") return reply({ pending: true });
    if (typeof intent.client_secret !== "string") throw new Error("Missing Stripe client secret.");
    return reply({ publishableKey, clientSecret: intent.client_secret });
  } catch (error) {
    console.error("Embedded setup payment failed", { name: error instanceof Error ? error.name : typeof error });
    return reply({ error: "Couldn’t load the payment form. Try again." }, 502);
  }
}
