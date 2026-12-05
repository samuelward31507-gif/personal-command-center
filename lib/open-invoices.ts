import type { NeonQueryFunction } from "@neondatabase/serverless";
import type { OwedEntry } from "@/lib/invoice";

const day = (v: unknown) => (v == null ? null : v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 10));
const iso = (v: unknown) => (v == null ? null : v instanceof Date ? v.toISOString() : String(v));

type Sql = NeonQueryFunction<false, false>;
export async function openInvoiceEntries(sql: Sql, owner: string): Promise<(OwedEntry & { token: string | null })[]> {
  const rows = await sql`
    SELECT r.id, r.title, r.amount, r.status, r.due_date, r.invoice_number, r.invoice_token, r.invoice_sent_at, r.reminded_at,
      COALESCE(NULLIF(c.company, ''), NULLIF(trim(concat_ws(' ', c.first_name, c.last_name)), ''), p.client_name, '') AS client,
      trim(concat_ws(' ', c.first_name, c.last_name)) AS person, COALESCE(c.email, '') AS email
    FROM public.revenue_entries r
    LEFT JOIN public.contacts c ON c.id = r.contact_id AND c.owner_id = r.owner_id
    LEFT JOIN public.projects p ON p.id = r.project_id AND p.owner_id = r.owner_id
    WHERE r.owner_id = ${owner} AND r.status IN ('expected', 'overdue')
    ORDER BY r.due_date NULLS LAST LIMIT 500` as Record<string, unknown>[];
  return rows.map(r => ({
    id: String(r.id), title: String(r.title), client: String(r.person || r.client || ""), email: String(r.email || ""), amount: Number(r.amount),
    status: String(r.status), dueDate: day(r.due_date), invoiceNumber: r.invoice_number == null ? null : Number(r.invoice_number),
    invoiceSentAt: iso(r.invoice_sent_at), remindedAt: iso(r.reminded_at), token: r.invoice_token ? String(r.invoice_token) : null,
  }));
}
