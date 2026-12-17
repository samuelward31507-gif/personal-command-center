import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { newSigningToken } from "@/lib/esign";
import { owedSummary, reminderEmail, nextMove } from "@/lib/invoice";
import { openInvoiceEntries } from "@/lib/open-invoices";
import { monthlyRetainerPlan } from "@/lib/retainer-billing";
import { todayIn } from "@/lib/workspace";
import { loadWorkspace } from "@/lib/workspace-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
async function currentUser() {
  const result = await getAllowedSession();
  return result?.data?.session && result?.data?.user?.id ? { id: String(result.data.user.id) } : null;
}
const origin = (request: Request) => process.env.CINDER_PUBLIC_ORIGIN?.trim().replace(/\/$/, "") || new URL(request.url).origin;

/** GET /api/invoices — who owes you, grouped by urgency, plus how many retainers this month would bill. */
export async function GET(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return reply({ error: "Unauthorized" }, 401);
    if (!process.env.DATABASE_URL) return reply({ error: "DATABASE_URL is not configured." }, 503);
    const sql = neon(process.env.DATABASE_URL);
    const ws = await loadWorkspace(user.id);
    const today = todayIn(ws.timezone);
    const entries = await openInvoiceEntries(sql, user.id);
    const summary = owedSummary(entries, today);
    const plan = await monthlyRetainerPlan(sql, user.id, ws.timezone, today);
    const base = origin(request);
    return reply({
      today, ...summary,
      groups: summary.groups.map(g => ({ ...g, items: g.items.map(e => ({ ...e, token: undefined, url: (e as { token?: string | null }).token ? `${base}/invoice/${(e as { token?: string }).token}` : null, next: nextMove(e, today) })) })),
      retainersToBill: plan.create.length, paymentReady: !!(ws.paymentLink || ws.paymentInstructions || ws.tier1.setupLink || ws.tier1.monthlyLink || ws.tier2.setupLink || ws.tier2.monthlyLink),
    });
  } catch (error) {
    console.error("Invoices GET failed", { name: error instanceof Error ? error.name : typeof error });
    return reply({ error: "Couldn't load invoices." }, 500);
  }
}

/**
 * POST /api/invoices
 *  { action: "invoice", id }   → give the entry an invoice number and private link; returns the link and an email draft.
 *  { action: "sent", id }      → you sent it (sets invoice_sent_at).
 *  { action: "reminded", id }  → you chased it (sets reminded_at).
 *  { action: "bill-month" }    → create this month's retainer invoices for active clients. Safe to run twice.
 * Nothing is emailed or charged by Cinder.
 */
export async function POST(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return reply({ error: "Unauthorized" }, 401);
    if (!process.env.DATABASE_URL) return reply({ error: "DATABASE_URL is not configured." }, 503);
    const body = await request.json().catch(() => ({}));
    const sql = neon(process.env.DATABASE_URL);
    const ws = await loadWorkspace(user.id);
    const today = todayIn(ws.timezone);

    if (body.action === "bill-month") {
      const plan = await monthlyRetainerPlan(sql, user.id, ws.timezone, today);
      let created = 0;
      for (const e of plan.create) {
        const rows = await sql`INSERT INTO public.revenue_entries (owner_id, contact_id, deal_id, project_id, title, revenue_type, amount, status, due_date, source_key, notes)
          VALUES (${user.id}, ${e.contactId}::uuid, ${e.dealId}::uuid, ${e.projectId}::uuid, ${e.title.slice(0, 240)}, 'monthly_retainer', ${e.amount}, 'expected', ${e.dueDate}::date, ${e.sourceKey}, 'Monthly retainer billed from Money.')
          ON CONFLICT (owner_id, source_key) WHERE source_key <> '' DO NOTHING RETURNING id`;
        created += rows.length;
      }
      return reply({ created, skipped: plan.skipped });
    }

    if (typeof body.id !== "string" || !UUID.test(body.id)) return reply({ error: "Valid invoice id is required." }, 400);

    if (body.action === "sent" || body.action === "reminded") {
      const rows = body.action === "sent"
        ? await sql`UPDATE public.revenue_entries SET invoice_sent_at = COALESCE(invoice_sent_at, now()), updated_at = now() WHERE id = ${body.id}::uuid AND owner_id = ${user.id} AND invoice_number IS NOT NULL RETURNING id`
        : await sql`UPDATE public.revenue_entries SET reminded_at = now(), invoice_sent_at = COALESCE(invoice_sent_at, now()), updated_at = now() WHERE id = ${body.id}::uuid AND owner_id = ${user.id} AND invoice_number IS NOT NULL RETURNING id`;
      return rows.length ? reply({ ok: true }) : reply({ error: "Create the invoice first." }, 400);
    }

    if (body.action === "invoice") {
      const found = await sql`SELECT id, invoice_number, invoice_token, status FROM public.revenue_entries WHERE id = ${body.id}::uuid AND owner_id = ${user.id}` as Record<string, unknown>[];
      if (!found.length) return reply({ error: "Invoice not found." }, 404);
      if (found[0].status === "cancelled") return reply({ error: "This entry is cancelled." }, 400);
      if (!found[0].invoice_number) {
        await sql`UPDATE public.revenue_entries SET
            invoice_number = (SELECT COALESCE(max(invoice_number), 1000) + 1 FROM public.revenue_entries WHERE owner_id = ${user.id}),
            invoice_token = COALESCE(invoice_token, ${newSigningToken()}), updated_at = now()
          WHERE id = ${body.id}::uuid AND owner_id = ${user.id} AND invoice_number IS NULL`;
      }
      const entry = (await openInvoiceEntries(sql, user.id)).find(e => e.id === body.id);
      const row = entry ?? null;
      const token = row?.token ?? String((await sql`SELECT invoice_token FROM public.revenue_entries WHERE id = ${body.id}::uuid AND owner_id = ${user.id}`)[0]?.invoice_token ?? "");
      const url = `${origin(request)}/invoice/${token}`;
      const draft = row ? reminderEmail(row, today, ws, url) : null;
      return reply({ url, email: row?.email ?? "", draft, invoiceNumber: row?.invoiceNumber ?? null });
    }

    return reply({ error: "Unknown action." }, 400);
  } catch (error) {
    console.error("Invoices POST failed", { name: error instanceof Error ? error.name : typeof error });
    return reply({ error: "Couldn't update the invoice." }, 500);
  }
}
