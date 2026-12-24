import type { Sql } from "@/lib/bots-db";
import { shopType, type Decision, type Person } from "@/lib/numbers";

type Row = Record<string, unknown>;
const n = (v: unknown) => Number(v ?? 0) || 0;
/** Everything the Numbers page and get_numbers show, for the last `days` days, Mountain time. */
export async function loadNumbers(sql: Sql, owner: string, days: number) {
  const span = `${days} days`, tz = "America/Denver";
  const q = await Promise.all([
    // One row per person first messaged in the window.
    sql`WITH e AS (SELECT coalesce(contact_id::text, person_key) AS k, contact_id, channel, account, variant, niche, kind, occurred_at FROM public.bot_events WHERE owner_id = ${owner} AND person_key <> ''),
      f AS (SELECT DISTINCT ON (k) k, contact_id, channel, account, variant, niche, occurred_at AS first_at FROM e WHERE kind = 'sent' ORDER BY k, occurred_at)
      SELECT f.k, f.channel, f.account, f.variant, coalesce(nullif(f.niche, ''), c.niche, '') AS niche, f.first_at,
        EXISTS (SELECT 1 FROM e WHERE e.k = f.k AND e.kind = 'reply' AND e.occurred_at >= f.first_at) AS replied, EXISTS (SELECT 1 FROM e WHERE e.k = f.k AND e.kind = 'stop') AS stopped,
        w.stage, (w.paid_at IS NOT NULL) AS won, coalesce(pay.cash, 0)::float AS cash
      FROM f LEFT JOIN public.contacts c ON c.owner_id = ${owner} AND c.id::text = f.k
        LEFT JOIN LATERAL (SELECT stage, paid_at FROM public.website_leads w WHERE w.owner_id = ${owner} AND w.contact_id::text = f.k ORDER BY (paid_at IS NOT NULL) DESC, updated_at DESC LIMIT 1) w ON true
        LEFT JOIN LATERAL (SELECT sum(p.amount - p.discount) AS cash FROM public.website_lead_payments p JOIN public.website_leads l ON l.id = p.lead_id WHERE l.owner_id = ${owner} AND l.contact_id::text = f.k AND p.bounced_at IS NULL) pay ON true
      WHERE f.first_at >= ((now() AT TIME ZONE ${tz})::date - ${days - 1}::int)::timestamp AT TIME ZONE ${tz} LIMIT 20000`,
    // Each message that went out, and whether the next thing that happened was their reply.
    sql`WITH s0 AS (SELECT kind, occurred_at AS at, lead(kind) OVER w AS next, count(*) FILTER (WHERE kind = 'sent') OVER (PARTITION BY coalesce(contact_id::text, person_key) ORDER BY occurred_at, id) AS step,
          lead(occurred_at) OVER w AS next_at
        FROM public.bot_events WHERE owner_id = ${owner} AND person_key <> '' AND kind IN ('sent', 'reply') WINDOW w AS (PARTITION BY coalesce(contact_id::text, person_key) ORDER BY occurred_at, id)),
      s AS (SELECT kind, next, next_at, at, least(step, 4)::int AS step, extract(hour FROM at AT TIME ZONE ${tz})::int AS hour, extract(isodow FROM at AT TIME ZONE ${tz})::int AS dow FROM s0 WHERE at > now() - ${span}::interval)
      SELECT kind, step, hour, dow, count(*)::int AS n, count(*) FILTER (WHERE next = 'reply')::int AS replies,
        percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch FROM next_at - at) / 60) FILTER (WHERE kind = 'reply' AND next = 'sent') AS mins
      FROM s GROUP BY GROUPING SETS ((kind, step), (kind, hour), (kind, dow), (kind))`,
    sql`SELECT to_char(d, 'YYYY-MM-DD') AS day, count(e.id) FILTER (WHERE e.kind = 'sent')::int AS sent, count(e.id) FILTER (WHERE e.kind = 'reply')::int AS replies, count(e.id) FILTER (WHERE e.kind = 'post')::int AS posts
      FROM generate_series((now() AT TIME ZONE ${tz})::date - ${days - 1}::int, (now() AT TIME ZONE ${tz})::date, interval '1 day') d
      LEFT JOIN public.bot_events e ON e.owner_id = ${owner} AND (e.occurred_at AT TIME ZONE ${tz})::date = d::date GROUP BY d ORDER BY d`,
    // This window against the one before it.
    sql`SELECT cur, count(*) FILTER (WHERE t = 'sent')::int AS sent, count(*) FILTER (WHERE t = 'reply')::int AS replies, count(*) FILTER (WHERE t = 'lead')::int AS leads, count(*) FILTER (WHERE t = 'won')::int AS won, coalesce(sum(v) FILTER (WHERE t = 'cash'), 0)::float AS cash,
        count(*) FILTER (WHERE t = 'call')::int AS calls, count(*) FILTER (WHERE t = 'meeting')::int AS meetings
      FROM (SELECT t, v, at > now() - ${span}::interval AS cur FROM (
        SELECT kind AS t, 0::numeric AS v, occurred_at AS at FROM public.bot_events WHERE owner_id = ${owner} AND kind IN ('sent', 'reply')
        UNION ALL SELECT 'lead', 0, created_at FROM public.website_leads WHERE owner_id = ${owner}
        UNION ALL SELECT 'won', 0, paid_at FROM public.website_leads WHERE owner_id = ${owner} AND paid_at IS NOT NULL
        UNION ALL SELECT 'cash', p.amount - p.discount, p.cleared_at FROM public.website_lead_payments p WHERE p.owner_id = ${owner} AND p.bounced_at IS NULL
        UNION ALL SELECT 'call', 0, occurred_at FROM public.contact_activities WHERE owner_id = ${owner} AND action = 'outbound_call'
        UNION ALL SELECT 'meeting', 0, starts_at FROM public.calendar_events WHERE owner_id = ${owner} AND event_type = 'meeting' AND status <> 'cancelled' AND starts_at <= now()) x
        WHERE at > now() - ${span}::interval * 2 AND at <= now()) y GROUP BY cur`,
    sql`SELECT account, count(*) FILTER (WHERE kind = 'sent')::int AS sent, count(*) FILTER (WHERE kind = 'bounce')::int AS bounced FROM public.bot_events
      WHERE owner_id = ${owner} AND channel = 'email' AND account <> '' AND occurred_at > now() - ${span}::interval GROUP BY account HAVING count(*) FILTER (WHERE kind = 'sent') > 0 ORDER BY 2 DESC LIMIT 12`,
    sql`WITH m AS (SELECT job, status, approved_by, body IS DISTINCT FROM original_body AS edited, decided_at, status IN ('approved', 'sending', 'sent') AS ok FROM public.bot_messages WHERE owner_id = ${owner} AND decided_at IS NOT NULL AND status <> 'replaced' AND bot <> 'Sam'),
      o AS (SELECT job, row_number() OVER (PARTITION BY job ORDER BY decided_at DESC) AS r, ok AND NOT edited AS clean FROM m WHERE approved_by <> 'auto')
      SELECT job, count(*) FILTER (WHERE approved_by = 'auto' AND ok)::int AS auto, count(*) FILTER (WHERE approved_by = 'sam' AND ok)::int AS approved, count(*) FILTER (WHERE approved_by = 'sam' AND ok AND edited)::int AS edited, count(*) FILTER (WHERE status = 'skipped')::int AS skipped,
        coalesce((SELECT min(r) - 1 FROM o WHERE o.job = m.job AND NOT clean), (SELECT count(*) FROM o WHERE o.job = m.job))::int AS streak FROM m GROUP BY job`,
    sql`SELECT regexp_replace(agent_name, '^Grok:\\s*', '') AS bot, count(*)::int AS runs, count(*) FILTER (WHERE status = 'failed')::int AS failed, max(created_at) AS last FROM public.agent_runs
      WHERE owner_id = ${owner} AND agent_name LIKE 'Grok:%' AND created_at > now() - ${span}::interval GROUP BY 1 ORDER BY 2 DESC LIMIT 12`,
    sql`SELECT platform, count(*)::int AS posts, coalesce(sum(views), 0)::int AS views, coalesce(sum(comments), 0)::int AS comments, coalesce(sum(leads), 0)::int AS leads, count(views)::int AS measured FROM public.content_drafts
      WHERE owner_id = ${owner} AND status = 'posted' AND posted_at > now() - ${span}::interval GROUP BY platform ORDER BY 2 DESC`,
    sql`SELECT coalesce(sum(monthly_value) FILTER (WHERE status NOT IN ('churned', 'paused')), 0)::float AS monthly FROM public.client_success WHERE owner_id = ${owner}`,
    // Every payment that has cleared this year: website payments and paid invoices.
    sql`SELECT * FROM (
        SELECT p.id::text AS id, coalesce(nullif(l.company, ''), l.name) AS name, coalesce(l.mockup_cover, '') AS cover, (p.amount - p.discount)::float AS amount, p.cleared_at AS at,
          (SELECT e.channel FROM public.bot_events e WHERE e.owner_id = ${owner} AND e.contact_id = l.contact_id AND e.kind = 'sent' ORDER BY e.occurred_at LIMIT 1) AS channel
        FROM public.website_lead_payments p JOIN public.website_leads l ON l.id = p.lead_id WHERE p.owner_id = ${owner} AND p.bounced_at IS NULL AND p.cleared_at >= date_trunc('year', now() AT TIME ZONE ${tz}) AT TIME ZONE ${tz} AND p.cleared_at <= now()
        UNION ALL SELECT r.id::text, coalesce(nullif(c.company, ''), r.title), '', r.amount::float, r.paid_at::timestamptz, NULL FROM public.revenue_entries r LEFT JOIN public.contacts c ON c.id = r.contact_id AND c.owner_id = r.owner_id
        WHERE r.owner_id = ${owner} AND r.status = 'paid' AND r.paid_at >= date_trunc('year', now() AT TIME ZONE ${tz})::date) x WHERE amount > 0 ORDER BY at LIMIT 400`,
    // Every website deal started in the window, wherever it came from.
    sql`SELECT count(*)::int AS wanted, count(*) FILTER (WHERE stage IN ('sent', 'approved', 'paid', 'live'))::int AS got, count(*) FILTER (WHERE stage IN ('approved', 'paid', 'live'))::int AS yes, count(*) FILTER (WHERE paid_at IS NOT NULL)::int AS paid
      FROM public.website_leads WHERE owner_id = ${owner} AND created_at > now() - ${span}::interval`,
  ]) as Row[][];
  const [people, steps, daily, periods, inboxes, decisions, runs, content, monthly, payments, deals] = q;
  const period = (cur: boolean) => { const r = periods.find(x => x.cur === cur) ?? {}; return { sent: n(r.sent), replies: n(r.replies), leads: n(r.leads), won: n(r.won), cash: n(r.cash), calls: n(r.calls), meetings: n(r.meetings) }; };
  const cut = (f: "step" | "hour" | "dow") => steps.filter(r => r.kind === "sent" && r[f] !== null).map(r => ({ at: n(r[f]), sent: n(r.n), replies: n(r.replies) })).sort((a, b) => a.at - b.at);
  const speed = steps.find(r => r.kind === "reply" && r.step === null && r.hour === null && r.dow === null);
  return {
    people: people.map(r => ({ k: String(r.k), channel: String(r.channel), account: String(r.account), variant: String(r.variant), niche: shopType(String(r.niche)), firstAt: new Date(String(r.first_at)).toISOString(), replied: r.replied === true, stopped: r.stopped === true, stage: r.stage && r.stage !== "lost" ? String(r.stage) : r.stage ? "lost" : null, won: r.won === true, cash: n(r.cash) })) as Person[],
    steps: cut("step"), hours: cut("hour"), weekdays: cut("dow"), answerMinutes: speed?.mins == null ? null : Math.round(Number(speed.mins)),
    daily: daily.map(r => ({ day: String(r.day), sent: n(r.sent), replies: n(r.replies), posts: n(r.posts) })), now: period(true), before: period(false),
    inboxes: inboxes.map(r => ({ account: String(r.account), sent: n(r.sent), bounced: n(r.bounced) })),
    decisions: decisions.map(r => ({ job: String(r.job), auto: n(r.auto), approved: n(r.approved), edited: n(r.edited), skipped: n(r.skipped), streak: n(r.streak) })) as Decision[],
    runs: runs.map(r => ({ bot: String(r.bot), runs: n(r.runs), failed: n(r.failed), last: new Date(String(r.last)).toISOString() })),
    content: content.map(r => ({ platform: String(r.platform), posts: n(r.posts), views: n(r.views), comments: n(r.comments), leads: n(r.leads), measured: n(r.measured) })),
    monthly: n(monthly[0]?.monthly), deals: { wanted: n(deals[0]?.wanted), got: n(deals[0]?.got), yes: n(deals[0]?.yes), paid: n(deals[0]?.paid) },
    payments: payments.map(r => ({ id: String(r.id), name: String(r.name ?? ""), cover: String(r.cover ?? ""), amount: n(r.amount), at: new Date(String(r.at)).toISOString(), channel: r.channel ? String(r.channel) : null })),
  };
}
