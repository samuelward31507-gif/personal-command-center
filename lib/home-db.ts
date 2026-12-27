import type { Sql } from "@/lib/bots-db";
import { OFFERS, sellNext, type Has } from "@/lib/sell-next";

type Row = Record<string, unknown>;
const TZ = "America/Denver", n = (v: unknown) => Number(v) || 0, s = (v: unknown) => (v == null ? "" : String(v)), iso = (v: unknown) => (v ? new Date(String(v)).toISOString() : null);
export type HomeDeal = { id: string; contactId: string | null; name: string; stage: string; price: number; cover: string; video: string; link: string; since: string | null };
export type HomeSell = { id: string; contactId: string | null; name: string; cover: string; offer: string; label: string; why: string };
export type Home = {
  today: number; month: number; monthName: string; lastName: string; lastSame: number; line: number[]; last: number[];
  payments: { id: string; name: string; amount: number; at: string | null }[]; monthly: number; clients: number; onPlan: number;
  deals: HomeDeal[]; sell: HomeSell[]; bots: { channel: string; sent: number; back: number; warned: boolean }[];
};

/** Money every client pays each month: plans and add-ons sold on a deal, plus any client kept on the Clients page who isn't already counted. */
export async function monthlyRevenue(sql: Sql, owner: string): Promise<number> {
  // Add-ons approved on a link count too, on top of whatever plan is under them.
  const [r] = await sql`SELECT (SELECT coalesce(sum(v.monthly), 0) FROM public.client_services v JOIN public.website_leads l ON l.id = v.lead_id WHERE v.owner_id = ${owner} AND v.status = 'active' AND l.stage <> 'lost') + (SELECT coalesce(sum(o.monthly), 0) FROM public.client_offers o JOIN public.website_leads l ON l.id = o.lead_id WHERE o.owner_id = ${owner} AND o.status = 'sold' AND l.stage <> 'lost')
      + (SELECT coalesce(sum(c.monthly_value), 0) FROM public.client_success c WHERE c.owner_id = ${owner} AND c.status NOT IN ('churned', 'paused')
          AND NOT EXISTS (SELECT 1 FROM public.client_offers o JOIN public.website_leads l ON l.id = o.lead_id WHERE o.owner_id = ${owner} AND o.status = 'sold' AND o.monthly > 0 AND l.stage <> 'lost' AND l.contact_id = c.contact_id)) AS m` as Row[];
  return n(r?.m);
}

export async function loadHome(sql: Sql, owner: string): Promise<Home> {
  const [cash, leads, offers, monthly, bots, days] = await Promise.all([
    // Every payment that has cleared since the first of last month, on Mountain time.
    sql`SELECT id, name, amount, at, (d - date_trunc('month', (now() AT TIME ZONE ${TZ}))::date) AS day, d = (now() AT TIME ZONE ${TZ})::date AS is_today, d < date_trunc('month', now() AT TIME ZONE ${TZ})::date AS is_last, extract(day FROM d)::int AS dom FROM (
        SELECT p.id::text AS id, coalesce(nullif(l.company, ''), l.name) AS name, (p.amount - p.discount)::float AS amount, p.cleared_at AS at, (p.cleared_at AT TIME ZONE ${TZ})::date AS d
          FROM public.website_lead_payments p JOIN public.website_leads l ON l.id = p.lead_id WHERE p.owner_id = ${owner} AND p.bounced_at IS NULL AND p.cleared_at <= now()
        UNION ALL SELECT r.id::text, coalesce(nullif(c.company, ''), r.title), r.amount::float, NULL, r.paid_at::date FROM public.revenue_entries r LEFT JOIN public.contacts c ON c.id = r.contact_id AND c.owner_id = r.owner_id
          WHERE r.owner_id = ${owner} AND r.status = 'paid' AND r.paid_at IS NOT NULL
      ) x WHERE amount > 0 AND d >= (date_trunc('month', now() AT TIME ZONE ${TZ}) - interval '1 month')::date AND d <= (now() AT TIME ZONE ${TZ})::date ORDER BY d DESC, at DESC NULLS LAST`,
    sql`SELECT l.id, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name, l.stage, l.website_price, l.mockup_cover, l.mockup_video, l.mockup_link, l.stage_changed_at, l.paid_at, l.live_at, l.card_on_file_at, c.niche
      FROM public.website_leads l LEFT JOIN public.contacts c ON c.id = l.contact_id WHERE l.owner_id = ${owner} AND l.stage <> 'lost' ORDER BY l.stage_changed_at DESC LIMIT 500`,
    sql`SELECT lead_id, offer, status, monthly FROM public.client_offers WHERE owner_id = ${owner} UNION ALL SELECT lead_id, offer, 'sold', monthly FROM public.client_services WHERE owner_id = ${owner} AND status = 'active' AND offer <> ''`,
    monthlyRevenue(sql, owner),
    sql`SELECT channel, count(*) FILTER (WHERE kind IN ('sent', 'post'))::int AS sent, count(*) FILTER (WHERE kind = 'reply')::int AS back, bool_or(kind = 'warning') AS warned FROM public.bot_events
      WHERE owner_id = ${owner} AND kind IN ('sent', 'post', 'reply', 'warning') AND (occurred_at AT TIME ZONE ${TZ})::date = (now() AT TIME ZONE ${TZ})::date GROUP BY channel ORDER BY 2 DESC`,
    sql`SELECT extract(day FROM now() AT TIME ZONE ${TZ})::int AS today, trim(to_char(now() AT TIME ZONE ${TZ}, 'Month')) AS month, trim(to_char((now() AT TIME ZONE ${TZ}) - interval '1 month', 'Month')) AS last`,
  ]) as [Row[], Row[], Row[], number, Row[], Row[]];
  const day = n(days[0]?.today) || 1, line = Array<number>(day).fill(0), last = Array<number>(day).fill(0);
  for (const p of cash) { const i = n(p.dom) - 1; if (p.is_last) { if (i < day) last[i] += n(p.amount); } else if (i < day) line[i] += n(p.amount); }
  const run = (a: number[]) => { let t = 0; return a.map(x => Math.round((t += x) * 100) / 100); }, L = run(line), P = run(last), now = Date.now();
  const has = new Map<string, Has[]>(); for (const o of offers) { const k = s(o.lead_id); has.set(k, [...(has.get(k) ?? []), { offer: o.offer, status: o.status } as Has]); }
  const clients = leads.filter(l => l.stage === "paid" || l.stage === "live"), rank = { plan: 0, booking: 1, chat: 1, search: 2, crm: 3 };
  const sell = clients.flatMap(l => { const x = sellNext({ name: s(l.name), niche: s(l.niche), paidAt: iso(l.paid_at), liveAt: iso(l.live_at), has: has.get(s(l.id)) ?? [] }, now); return x ? [{ id: s(l.id), contactId: l.contact_id ? s(l.contact_id) : null, name: s(l.name), cover: s(l.mockup_cover), offer: x.offer, label: OFFERS[x.offer], why: x.why }] : []; })
    .sort((a, b) => rank[a.offer as keyof typeof rank] - rank[b.offer as keyof typeof rank]);
  const order = ["approved", "sent", "in_progress", "booked"];
  return {
    today: cash.filter(p => p.is_today).reduce((a, p) => a + n(p.amount), 0), month: L[day - 1], monthName: s(days[0]?.month), lastName: s(days[0]?.last), lastSame: P[day - 1], line: L, last: P,
    payments: cash.filter(p => p.is_today).map(p => ({ id: s(p.id), name: s(p.name), amount: n(p.amount), at: iso(p.at) })), monthly, clients: clients.length, onPlan: clients.filter(l => has.get(s(l.id))?.some(h => h.offer === "plan" && h.status === "sold")).length,
    // Signed for $0 with a card saved is won, not something left to close.
    deals: leads.filter(l => order.includes(s(l.stage)) && !l.card_on_file_at).sort((a, b) => order.indexOf(s(a.stage)) - order.indexOf(s(b.stage))).map(l => ({ id: s(l.id), contactId: l.contact_id ? s(l.contact_id) : null, name: s(l.name), stage: s(l.stage), price: n(l.website_price), cover: s(l.mockup_cover), video: s(l.mockup_video), link: s(l.mockup_link), since: iso(l.stage_changed_at) })),
    sell, bots: bots.map(b => ({ channel: s(b.channel), sent: n(b.sent), back: n(b.back), warned: !!b.warned })),
  };
}
