import type { NeonQueryFunction } from "@neondatabase/serverless";

export type AutomationActivity = {
  id: string;
  thread: string;
  customer: string;
  at: string;
  kind: "text" | "owner_text" | "handoff" | "invoice";
  status: "delivered" | "sent" | "pending" | "failed" | "recorded";
  needsAttention: boolean;
};

/** Existing message, handoff and invoice records are the source of the activity log. */
export async function loadAutomationActivity(sql: NeonQueryFunction<false, false>, project: string): Promise<AutomationActivity[]> {
  const rows = await sql`
    WITH recent AS (
      SELECT x.id, t.id AS thread, t.customer_name, x.at,
        CASE WHEN x.author = 'owner' THEN 'owner_text' ELSE 'text' END AS kind,
        CASE WHEN NOT x.ok OR x.status IN ('undelivered','failed') THEN 'failed'
          WHEN x.status = 'delivered' THEN 'delivered' WHEN x.status = 'queued' THEN 'pending' ELSE 'sent' END AS status,
        (NOT x.ok OR x.status IN ('undelivered','failed')) AND t.status <> 'opted_out' AND NOT EXISTS (
          SELECT 1 FROM public.client_texts later WHERE later.thread_id = x.thread_id
            AND (later.at, later.id) > (x.at, x.id) AND later.author <> 'system'
        ) AS needs_attention
      FROM public.client_threads t JOIN public.client_texts x ON x.thread_id = t.id
      WHERE t.project_id = ${project}::uuid AND t.hidden_at IS NULL AND x.direction = 'out' AND x.at >= now() - interval '7 days'
        AND (x.author IN ('ai','auto','template') OR NOT x.ok OR x.status IN ('undelivered','failed'))
      UNION ALL
      SELECT t.id, t.id, t.customer_name, t.handoff_at, 'handoff', 'recorded',
        t.status = 'paused' AND NOT EXISTS (
          SELECT 1 FROM public.client_texts x WHERE x.thread_id = t.id AND x.at >= t.handoff_at AND x.direction = 'out' AND x.ok
            AND x.status NOT IN ('undelivered','failed') AND (x.author = 'owner' OR (x.author = 'system' AND x.body = 'You called them back'))
        )
      FROM public.client_threads t
      WHERE t.project_id = ${project}::uuid AND t.hidden_at IS NULL AND t.handoff_at >= now() - interval '7 days'
      UNION ALL
      SELECT x.id, t.id, t.customer_name, x.at, 'invoice', 'recorded', false
      FROM public.client_threads t JOIN public.client_texts x ON x.thread_id = t.id
      WHERE t.project_id = ${project}::uuid AND t.hidden_at IS NULL AND x.author = 'system'
        AND x.body = 'Cinder drafted the final invoice' AND x.at >= now() - interval '7 days'
    )
    SELECT * FROM recent ORDER BY needs_attention DESC, at DESC, id DESC LIMIT 60
  ` as { id: string; thread: string; customer_name: string; at: string | Date; kind: AutomationActivity["kind"]; status: AutomationActivity["status"]; needs_attention: boolean }[];
  return rows.map(r => ({
    id: `${r.kind}-${r.id}`, thread: r.thread, customer: r.customer_name || "Customer",
    at: new Date(r.at).toISOString(), kind: r.kind, status: r.status, needsAttention: r.needs_attention,
  }));
}
