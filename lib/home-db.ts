// Home's numbers, read from rows that exist: payments that cleared, plans people pay for, what AI cost, and who still owes.
import type { Sql } from "@/lib/bots-db";
import { addMonths, monthOf, next30, timeline, versus, weigh, type Next30, type Point, type Starting, type Stream, type Weighted } from "@/lib/money";
import { openDeals } from "@/lib/open-deals";
import { OFFERS, sellNext, type Has } from "@/lib/sell-next";
import { webhookReady } from "@/lib/stripe-webhook";

type Row = Record<string, unknown>;
const TZ = "America/Denver", rows = (r: unknown) => r as Row[], n = (v: unknown) => Number(v) || 0, s = (v: unknown) => (v == null ? "" : String(v)), iso = (v: unknown) => (v ? new Date(v instanceof Date ? v.toISOString() : String(v)).toISOString() : null), day = (v: unknown) => (v == null ? null : v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 10));
type Who = { contactId: string | null; leadId: string | null; name: string; cover: string };
export type HomeDeal = Who & { stage: string; price: number; since: string | null; phone: string; video: string; link: string; tracked: boolean; opens: number; openedAt: string | null; said: string; saidAt: string | null; wroteAt: string | null; no: boolean; noAt: string | null };
export type Home = {
  today: string; cash: number; before: number; lastMonth: number; pct: number | null; versus: "none" | "later" | "same"; cost: number; monthly: number; paying: number; next: Next30;
  points: Point[]; pipe: Weighted; stripe: boolean; open: { count: number; unpriced: number; total: number };
  deals: HomeDeal[]; signed: (Who & { monthly: number; at: string | null })[]; overdue: { id: string; name: string; title: string; amount: number; days: number }[]; sell: (Who & { label: string; why: string })[];
};

/** Everything a client pays each month, one row per plan: plans and add-ons sold on a deal, plus any client kept on the Clients page who isn't already counted. */
export async function monthlyStreams(sql: Sql, owner: string): Promise<Stream[]> {
  const r = rows(await sql`WITH m AS (
      SELECT v.id::text AS key, v.lead_id, v.monthly, (v.started_at AT TIME ZONE ${TZ})::date AS began FROM public.client_services v WHERE v.owner_id = ${owner} AND v.status = 'active' AND v.monthly > 0
      UNION ALL SELECT o.id::text, o.lead_id, o.monthly, (o.decided_at AT TIME ZONE ${TZ})::date FROM public.client_offers o WHERE o.owner_id = ${owner} AND o.status = 'sold' AND o.monthly > 0)
    SELECT m.key, l.contact_id, l.id AS lead_id, coalesce(nullif(l.company, ''), l.name) AS name, m.monthly::float AS monthly,
      coalesce(greatest((SELECT max((w.due_at AT TIME ZONE ${TZ})::date) FROM public.ownership_months w WHERE w.lead_id = l.id AND w.owner_id = l.owner_id), (SELECT max((p.cleared_at AT TIME ZONE ${TZ})::date) FROM public.website_lead_payments p WHERE p.lead_id = l.id AND p.owner_id = l.owner_id AND p.kind = 'monthly' AND p.bounced_at IS NULL)), m.began)::text AS billed
      FROM m JOIN public.website_leads l ON l.id = m.lead_id AND l.owner_id = ${owner} WHERE l.stage <> 'lost'
    UNION ALL SELECT c.id::text, c.contact_id, NULL, c.client_name, c.monthly_value::float, (SELECT max(coalesce(e.due_date, e.paid_at))::text FROM public.revenue_entries e WHERE e.owner_id = c.owner_id AND e.contact_id = c.contact_id AND e.revenue_type = 'monthly_retainer' AND e.status IN ('paid', 'overdue'))
      FROM public.client_success c WHERE c.owner_id = ${owner} AND c.status NOT IN ('churned', 'paused') AND c.monthly_value > 0
        AND NOT EXISTS (SELECT 1 FROM public.client_offers o JOIN public.website_leads l ON l.id = o.lead_id WHERE o.owner_id = ${owner} AND o.status = 'sold' AND o.monthly > 0 AND l.stage <> 'lost' AND l.contact_id = c.contact_id)`);
  return r.map(x => ({ key: s(x.key), contactId: x.contact_id ? s(x.contact_id) : null, leadId: x.lead_id ? s(x.lead_id) : null, name: s(x.name), monthly: n(x.monthly), billed: day(x.billed) }));
}
export const monthlyOf = (x: Stream[]) => Math.round(x.reduce((a, y) => a + y.monthly, 0) * 100) / 100;
export const monthlyRevenue = async (sql: Sql, owner: string) => monthlyOf(await monthlyStreams(sql, owner));

export async function loadHome(sql: Sql, owner: string): Promise<Home> {
  const [cash, costs, streams, leads, offers, autos, owed, clock] = await Promise.all([
    // Every payment that has cleared in the last twelve months, added up by day.
    sql`SELECT d::text AS day, sum(amount)::float AS amount FROM (
        SELECT (p.amount - p.discount) AS amount, (p.cleared_at AT TIME ZONE ${TZ})::date AS d FROM public.website_lead_payments p JOIN public.website_leads l ON l.id = p.lead_id WHERE p.owner_id = ${owner} AND p.bounced_at IS NULL AND p.cleared_at <= now()
        UNION ALL SELECT r.amount, r.paid_at::date FROM public.revenue_entries r WHERE r.owner_id = ${owner} AND r.status = 'paid' AND r.paid_at IS NOT NULL) x
      WHERE amount > 0 AND d <= (now() AT TIME ZONE ${TZ})::date AND d >= (date_trunc('month', now() AT TIME ZONE ${TZ}) - interval '11 months')::date GROUP BY d`,
    // The same three places the Automation P&L reads.
    sql`SELECT to_char(at AT TIME ZONE ${TZ}, 'YYYY-MM') AS month, sum(cost)::float AS cost FROM (
        SELECT started_at AS at, cost FROM public.automation_runs WHERE owner_id = ${owner} UNION ALL SELECT started_at, cost FROM public.client_flow_runs WHERE owner_id = ${owner} AND client_id IS NOT NULL UNION ALL SELECT created_at, cost FROM public.call_notes WHERE owner_id = ${owner}) x WHERE cost > 0 AND at <= now() GROUP BY 1`,
    monthlyStreams(sql, owner),
    sql`SELECT l.id, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name, l.stage, l.website_price, l.mockup_cover, l.mockup_video, l.mockup_link, l.stage_changed_at, l.signed_at, l.paid_at, l.live_at, l.card_on_file_at, c.niche, coalesce(nullif(c.phone, ''), l.phone, '') AS phone, k.option, k.started, w.said, w.said_at, w.wrote_at, w.no_at, v.opens, v.opened_at,
        EXISTS (SELECT 1 FROM public.website_lead_links x WHERE x.lead_id = l.id AND x.owner_id = l.owner_id AND x.kind = 'review' AND x.status <> 'void') AS tracked
      FROM public.website_leads l LEFT JOIN public.contacts c ON c.id = l.contact_id AND c.owner_id = l.owner_id
      LEFT JOIN LATERAL (SELECT x.responses -> -1 -> 'option' AS option, x.payload ? 'launchPaid' AS started FROM public.website_lead_links x WHERE x.lead_id = l.id AND x.owner_id = l.owner_id AND x.kind = 'close' AND x.status = 'chosen' ORDER BY x.responded_at DESC, x.created_at DESC LIMIT 1) k ON true
      LEFT JOIN LATERAL (SELECT (array_agg(e.body ORDER BY e.occurred_at DESC) FILTER (WHERE e.kind = 'reply'))[1] AS said, max(e.occurred_at) FILTER (WHERE e.kind = 'reply') AS said_at, max(e.occurred_at) FILTER (WHERE e.kind = 'sent') AS wrote_at, max(e.occurred_at) FILTER (WHERE e.kind = 'stop') AS no_at
        FROM public.bot_events e WHERE e.owner_id = l.owner_id AND e.contact_id = l.contact_id) w ON true
      LEFT JOIN LATERAL (SELECT count(*)::int AS opens, max(x.last_ping_at) AS opened_at FROM public.mockup_views x WHERE x.lead_id = l.id AND x.owner_id = l.owner_id AND NOT x.is_bot) v ON true
      WHERE l.owner_id = ${owner} AND l.stage <> 'lost' ORDER BY l.stage_changed_at DESC LIMIT 1000`,
    sql`SELECT lead_id, offer, status FROM public.client_offers WHERE owner_id = ${owner} UNION ALL SELECT lead_id, offer, 'sold' FROM public.client_services WHERE owner_id = ${owner} AND status = 'active' AND offer <> ''`,
    sql`SELECT stage, setup_fee, monthly_fee, probability FROM public.deals WHERE owner_id = ${owner} AND stage NOT IN ('won', 'lost')`,
    sql`SELECT r.id, coalesce(nullif(c.company, ''), nullif(trim(concat_ws(' ', c.first_name, c.last_name)), ''), r.title) AS name, r.title, r.amount, (now() AT TIME ZONE ${TZ})::date - r.due_date AS days FROM public.revenue_entries r LEFT JOIN public.contacts c ON c.id = r.contact_id AND c.owner_id = r.owner_id
      WHERE r.owner_id = ${owner} AND (r.status = 'overdue' OR (r.status = 'expected' AND r.due_date < (now() AT TIME ZONE ${TZ})::date)) ORDER BY r.due_date NULLS LAST LIMIT 20`,
    sql`SELECT (now() AT TIME ZONE ${TZ})::date::text AS today`]);
  const today = s(rows(clock)[0].today), now = monthOf(today), last = monthOf(addMonths(now + "-01", -1)), same = addMonths(today, -1), byDay = rows(cash), of = (f: (d: string) => boolean) => Math.round(byDay.filter(x => f(s(x.day))).reduce((a, x) => a + n(x.amount), 0) * 100) / 100;
  const months: Record<string, number> = {}; for (const x of byDay) months[monthOf(s(x.day))] = (months[monthOf(s(x.day))] ?? 0) + n(x.amount); const cost: Record<string, number> = Object.fromEntries(rows(costs).map(x => [s(x.month), n(x.cost)]));
  const all = rows(leads), who = (l: Row): Who => ({ contactId: l.contact_id ? s(l.contact_id) : null, leadId: s(l.id), name: s(l.name), cover: s(l.mockup_cover) }), on = new Set(streams.map(x => x.leadId).filter(Boolean));
  // Signed and on the hook for a monthly that hasn't been charged yet: a $0 deal with a card saved, or a paid build that isn't live.
  const signed = all.filter(l => !on.has(s(l.id)) && l.started !== true && (l.stage === "paid" || (l.card_on_file_at && !l.paid_at))).map(l => ({ ...who(l), monthly: n((l.option as { monthly?: number } | null)?.monthly), at: iso(l.card_on_file_at ?? l.signed_at) })), starting: Starting[] = signed.filter(x => x.monthly > 0).map(x => ({ leadId: x.leadId!, contactId: x.contactId, name: x.name, monthly: x.monthly }));
  // Signed for $0 with a card saved is won, not something left to close.
  const order = ["approved", "sent", "in_progress", "booked"], deals = all.filter(l => order.includes(s(l.stage)) && !l.card_on_file_at).map((l): HomeDeal => ({ ...who(l), stage: s(l.stage), price: n(l.website_price), since: iso(l.stage_changed_at), phone: s(l.phone), video: s(l.mockup_video), link: s(l.mockup_link), tracked: l.tracked === true || n(l.opens) > 0, opens: n(l.opens), openedAt: iso(l.opened_at), said: s(l.said).slice(0, 400), saidAt: iso(l.said_at), wroteAt: iso(l.wrote_at), noAt: iso(l.no_at), no: !!l.no_at && (!l.said_at || iso(l.no_at)! >= iso(l.said_at)!) })).sort((a, b) => order.indexOf(a.stage) - order.indexOf(b.stage));
  const has = new Map<string, Has[]>(); for (const o of rows(offers)) has.set(s(o.lead_id), [...(has.get(s(o.lead_id)) ?? []), { offer: o.offer, status: o.status } as Has]);
  const rank = { plan: 0, booking: 1, chat: 1, search: 2, crm: 3 }, sell = all.filter(l => l.stage === "paid" || l.stage === "live").flatMap(l => { const x = sellNext({ name: s(l.name), niche: s(l.niche), paidAt: iso(l.paid_at), liveAt: iso(l.live_at), has: has.get(s(l.id)) ?? [] }, Date.now()); return x ? [{ ...who(l), label: OFFERS[x.offer], why: x.why, r: rank[x.offer as keyof typeof rank] }] : []; }).sort((a, b) => a.r - b.r).map(({ r: _r, ...x }) => x); // eslint-disable-line @typescript-eslint/no-unused-vars -- only used to sort
  const pipe = weigh(deals.filter(d => !d.no), rows(autos).map(d => ({ stage: s(d.stage), setup: n(d.setup_fee), monthly: n(d.monthly_fee), probability: d.probability == null ? null : n(d.probability) }))), took = of(d => monthOf(d) === now), before = of(d => monthOf(d) === last && d <= same), lastMonth = of(d => monthOf(d) === last), v = versus(took, before, lastMonth);
  return {
    today, cash: took, before, lastMonth, pct: v.pct, versus: v.kind, cost: cost[now] ?? 0, monthly: monthlyOf(streams), paying: new Set(streams.map(x => x.contactId ?? x.leadId ?? x.key)).size, next: next30(streams, starting, today), points: timeline(today, months, cost, streams, starting, pipe), pipe, stripe: webhookReady(), open: openDeals(deals),
    deals: deals.slice(0, 12), signed: signed.filter(x => x.monthly > 0).slice(0, 12), overdue: rows(owed).map(r => ({ id: s(r.id), name: s(r.name), title: s(r.title), amount: n(r.amount), days: Math.max(0, n(r.days)) })), sell: sell.slice(0, 5),
  };
}
