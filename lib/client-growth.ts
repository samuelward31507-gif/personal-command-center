import type { NeonQueryFunction } from "@neondatabase/serverless";

export type GrowthKind = "winback" | "referral" | "referredLead" | "review";

export type GrowthEvent = {
  id: string;
  kind: GrowthKind;
  thread: string | null;
  customer: string;
  at: string;
  replied: boolean;
};

export type GrowthReport = {
  totals: Record<GrowthKind, number>;
  winbackReplies: number;
  referralHistoryAvailable: boolean;
  events: GrowthEvent[];
};

/** An overview of existing records. Win-back and referral timestamps record attempts, even when a text failed. */
export async function loadGrowth(sql: NeonQueryFunction<false, false>, project: string): Promise<GrowthReport> {
  const [row] = await sql`
    WITH activity AS (
      SELECT 'winback' AS kind, t.id, t.id AS thread, t.customer_name, t.winback_at AS at,
        EXISTS (SELECT 1 FROM public.client_texts x WHERE x.thread_id = t.id AND x.at > t.winback_at
          AND x.direction = 'in' AND x.author = 'customer') AS replied
      FROM public.client_threads t
      WHERE t.project_id = ${project}::uuid AND t.hidden_at IS NULL AND t.winback_at >= now() - interval '30 days'

      UNION ALL
      SELECT 'referral', t.id, t.id, t.customer_name, referral.at, false
      FROM public.client_threads t
      CROSS JOIN LATERAL (SELECT (to_jsonb(t)->>'referral_asked_at')::timestamptz AS at) referral
      WHERE t.project_id = ${project}::uuid AND t.hidden_at IS NULL AND referral.at >= now() - interval '30 days'

      UNION ALL
      SELECT 'referredLead', t.id, t.id, t.customer_name, t.created_at, false
      FROM public.client_threads t
      WHERE t.project_id = ${project}::uuid AND t.hidden_at IS NULL AND t.created_at >= now() - interval '30 days'
        AND (t.source = 'referral' OR t.referred_by IS NOT NULL)

      UNION ALL
      SELECT 'review', r.id, t.id, coalesce(nullif(r.customer_name, ''), t.customer_name), r.sent_at, false
      FROM public.client_reviews r
      LEFT JOIN public.client_threads t ON t.project_id = r.project_id AND t.hidden_at IS NULL
        AND t.customer_phone = r.customer_phone
      WHERE r.project_id = ${project}::uuid AND r.sent_at >= now() - interval '30 days'
    ), ranked AS (
      SELECT *, row_number() OVER (PARTITION BY kind ORDER BY at DESC, id) AS rank FROM activity
    )
    SELECT
      count(*) FILTER (WHERE kind = 'winback')::int AS winbacks,
      count(*) FILTER (WHERE kind = 'winback' AND replied)::int AS replies,
      count(*) FILTER (WHERE kind = 'referral')::int AS referrals,
      count(*) FILTER (WHERE kind = 'referredLead')::int AS referred_leads,
      count(*) FILTER (WHERE kind = 'review')::int AS reviews,
      EXISTS (SELECT 1 FROM pg_catalog.pg_attribute WHERE attrelid = 'public.client_threads'::regclass
        AND attname = 'referral_asked_at' AND NOT attisdropped) AS referral_history_available,
      coalesce(jsonb_agg(jsonb_build_object(
        'id', kind || '-' || id, 'kind', kind, 'thread', thread, 'customer', coalesce(nullif(customer_name, ''), 'Customer'),
        'at', at, 'replied', replied
      ) ORDER BY at DESC, kind, id) FILTER (WHERE rank <= 12), '[]'::jsonb) AS events
    FROM ranked
  ` as { winbacks: number; replies: number; referrals: number; referred_leads: number; reviews: number; referral_history_available: boolean; events: GrowthEvent[] }[];
  return {
    totals: { winback: row.winbacks, referral: row.referrals, referredLead: row.referred_leads, review: row.reviews },
    winbackReplies: row.replies,
    referralHistoryAvailable: row.referral_history_available,
    events: row.events,
  };
}
