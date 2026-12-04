import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { CONVERSATIONS } from "@/lib/call-outcomes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const TZ = "America/Denver";

/** GET /api/numbers?days=N — the extra numbers: best hours and days, tries to reach an owner, email funnel, money per dial. */
export async function GET(req: Request) {
  const r = await getAllowedSession();
  const o = r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
  if (!o) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.DATABASE_URL) return Response.json({ error: "Database not configured." }, { status: 503 });
  const days = Math.min(365, Math.max(1, Number(new URL(req.url).searchParams.get("days")) || 30));
  const sql = neon(process.env.DATABASE_URL);
  const conv = CONVERSATIONS as string[];
  const [hours, weekdays, tries, email, money, outcomes] = await Promise.all([
    sql`SELECT extract(hour from occurred_at AT TIME ZONE ${TZ})::int AS h, count(*)::int AS dials, count(*) FILTER (WHERE outcome = ANY(${conv}))::int AS reached
      FROM public.contact_activities WHERE owner_id = ${o} AND action = 'outbound_call' AND outcome <> 'initiated' AND occurred_at > now() - make_interval(days => ${days})
      GROUP BY 1 ORDER BY 1`,
    sql`SELECT extract(isodow from occurred_at AT TIME ZONE ${TZ})::int AS d, count(*)::int AS dials, count(*) FILTER (WHERE outcome = ANY(${conv}))::int AS reached
      FROM public.contact_activities WHERE owner_id = ${o} AND action = 'outbound_call' AND outcome <> 'initiated' AND occurred_at > now() - make_interval(days => ${days})
      GROUP BY 1 ORDER BY 1`,
    // Dials it took to reach the owner, for people reached in range.
    sql`WITH firsts AS (SELECT contact_id, min(occurred_at) AS at FROM public.contact_activities
          WHERE owner_id = ${o} AND action = 'outbound_call' AND outcome = ANY(${conv}) AND occurred_at > now() - make_interval(days => ${days}) GROUP BY 1)
        SELECT count(*)::int AS reached, coalesce(round(avg(n), 1), 0)::float AS avg_tries FROM (
          SELECT f.contact_id, (SELECT count(*) FROM public.contact_activities a WHERE a.owner_id = ${o} AND a.contact_id = f.contact_id
            AND a.action = 'outbound_call' AND a.outcome <> 'initiated' AND a.occurred_at <= f.at) AS n FROM firsts f) x`,
    sql`SELECT count(*) FILTER (WHERE notes LIKE 'Email sent: intro%')::int AS intros,
        count(*) FILTER (WHERE notes LIKE 'Email sent: follow_up%' OR notes LIKE 'Email sent: breakup%')::int AS followups,
        count(*) FILTER (WHERE notes LIKE 'Email reply:%')::int AS replies,
        count(*) FILTER (WHERE notes LIKE 'Email bounced:%')::int AS bounces,
        count(*) FILTER (WHERE notes LIKE 'Reply sorted: Interested%' OR notes LIKE 'Reply sorted: Asked%')::int AS positive
      FROM public.contact_activities WHERE owner_id = ${o} AND occurred_at > now() - make_interval(days => ${days})`,
    sql`SELECT coalesce(sum(monthly_fee) FILTER (WHERE stage = 'won' AND coalesce(signed_at, updated_at) > now() - make_interval(days => ${days})), 0)::float AS won_mrr,
        coalesce(sum(setup_fee) FILTER (WHERE stage = 'won' AND coalesce(signed_at, updated_at) > now() - make_interval(days => ${days})), 0)::float AS won_setup
      FROM public.deals WHERE owner_id = ${o}`,
    sql`SELECT outcome, count(*)::int AS n FROM public.contact_activities WHERE owner_id = ${o} AND action = 'outbound_call' AND outcome <> 'initiated'
      AND occurred_at > now() - make_interval(days => ${days}) GROUP BY 1 ORDER BY 2 DESC`,
  ]);
  const dials = (hours as { dials: number }[]).reduce((a, h) => a + h.dials, 0);
  const m = money[0] as { won_mrr: number; won_setup: number };
  return Response.json({ days, hours, weekdays, tries: tries[0], email: email[0], outcomes,
    perDial: dials ? Math.round(((m.won_setup + m.won_mrr) / dials) * 100) / 100 : 0, wonMrr: m.won_mrr, wonSetup: m.won_setup, dials },
    { headers: { "Cache-Control": "no-store" } });
}
