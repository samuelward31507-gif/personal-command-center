import { createHmac, timingSafeEqual } from "node:crypto";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function authentic(raw: string, header: string, secret: string): boolean {
  const values = header.split(",").map(value => value.trim().split("="));
  const timestamp = values.find(([key]) => key === "t")?.[1] ?? "";
  if (!/^\d+$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.${raw}`).digest();
  return values.some(([key, value]) =>
    key === "v1" && /^[a-f0-9]{64}$/i.test(value ?? "") &&
    timingSafeEqual(expected, Buffer.from(value, "hex"))
  );
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_AGREEMENT_WEBHOOK_SECRET?.trim();
  const databaseUrl = process.env.DATABASE_URL;
  if (!secret || !databaseUrl) return new Response(null, { status: 503 });

  const raw = await request.text();
  if (!authentic(raw, request.headers.get("stripe-signature") ?? "", secret)) {
    return new Response(null, { status: 400 });
  }

  let event;
  try { event = JSON.parse(raw); } catch { return new Response(null, { status: 400 }); }
  const payment = event?.data?.object;
  const id = payment?.metadata?.signing_request_id;
  if (typeof id !== "string" || !uuid.test(id) || payment.currency !== "usd") {
    return new Response(null, { status: 204 });
  }

  const isSession = event.type === "checkout.session.completed" && payment.payment_status === "paid";
  const isIntent = event.type === "payment_intent.succeeded" && payment.status === "succeeded";
  if (!isSession && !isIntent) return new Response(null, { status: 204 });

  const intent = isSession ? payment.payment_intent : payment.id;
  const amount = isSession ? payment.amount_total : payment.amount_received;
  const link = isSession ? payment.payment_link : null;
  if (typeof intent !== "string" || !/^pi_[a-z0-9]+$/i.test(intent) ||
      !Number.isSafeInteger(amount) || amount <= 0 ||
      (isSession && typeof link !== "string")) return new Response(null, { status: 204 });

  try {
    const sql = neon(databaseUrl);
    await sql`
      WITH paid AS (
        UPDATE public.signing_requests
        SET setup_paid_at = COALESCE(setup_paid_at, now()), setup_payment_intent_id = ${intent}
        WHERE id = ${id}::uuid AND status = 'signed' AND setup_amount_cents = ${amount}
          AND (
            (setup_paid_at IS NULL AND (setup_intent_id = ${intent}
              OR (${link}::text IS NOT NULL AND setup_payment_link_id = ${link})))
            OR (setup_paid_at IS NOT NULL AND setup_payment_intent_id = ${intent})
          )
        RETURNING owner_id, deal_id, setup_paid_at, setup_amount_cents
      )
      INSERT INTO public.revenue_entries AS entry
        (owner_id, contact_id, deal_id, project_id, title, revenue_type, amount, status, due_date, paid_at, source_key, notes)
      SELECT paid.owner_id, d.contact_id, paid.deal_id, p.id,
        COALESCE(NULLIF(c.company, ''), NULLIF(trim(concat_ws(' ', c.first_name, c.last_name)), ''), d.title) || ' — setup fee',
        'setup_fee', paid.setup_amount_cents::numeric / 100, 'paid',
        COALESCE(d.effective_at, (paid.setup_paid_at AT TIME ZONE 'UTC')::date),
        (paid.setup_paid_at AT TIME ZONE 'UTC')::date, 'deal:' || paid.deal_id::text || ':setup',
        'Setup payment verified by Stripe.'
      FROM paid
      JOIN public.deals d ON d.id = paid.deal_id AND d.owner_id = paid.owner_id
      LEFT JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id
      LEFT JOIN public.projects p ON p.deal_id = d.id AND p.owner_id = d.owner_id
      ON CONFLICT (owner_id, source_key) WHERE source_key <> '' DO UPDATE
        SET status = 'paid', paid_at = EXCLUDED.paid_at,
          project_id = COALESCE(entry.project_id, EXCLUDED.project_id), updated_at = now()
        WHERE entry.deal_id = EXCLUDED.deal_id AND entry.revenue_type = 'setup_fee'
          AND entry.amount = EXCLUDED.amount AND entry.status IN ('expected', 'overdue')`;
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Agreement payment webhook failed", { name: error instanceof Error ? error.name : typeof error });
    return new Response(null, { status: 500 });
  }
}
