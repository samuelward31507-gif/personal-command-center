import type { Sql } from "@/lib/bots-db";
import { isBot } from "@/lib/site-track";
import { allowEvent, clientIp } from "@/lib/rate-limit";

export const EVENTS = ["page_view", "call_click", "directions_click", "book_or_order_click", "form_submit"] as const;
export type SiteEvent = (typeof EVENTS)[number];
export const isEvent = (v: unknown): v is SiteEvent => EVENTS.includes(v as SiteEvent);
/** Adds one to today's count for a live site. Nothing about the visitor is kept. Counting never breaks their site, so nothing here throws. */
export async function countEvent(sql: Sql, request: Request, key: string, e: SiteEvent | "visit", visit = false) {
  if (!/^[0-9a-f]{18}$/.test(key) || isBot(request.headers.get("user-agent") ?? "")) return;
  try {
    if (!await allowEvent("site-ping", `${key}:${clientIp(request)}`, 60, 60)) return;
    const on = (x: string) => (e === x ? 1 : 0);
    await sql`INSERT INTO public.client_site_days (site_id, day, visits, page_views, calls, directions, orders, leads)
      SELECT s.id, (now() AT TIME ZONE 'America/Denver')::date, ${e === "visit" || visit ? 1 : 0}, ${on("page_view")}, ${on("call_click")}, ${on("directions_click")}, ${on("book_or_order_click")}, ${on("form_submit")}
        FROM public.client_sites s JOIN public.website_leads l ON l.id = s.lead_id WHERE s.track_key = ${key} AND l.stage = 'live'
      ON CONFLICT (site_id, day) DO UPDATE SET visits = client_site_days.visits + excluded.visits, page_views = client_site_days.page_views + excluded.page_views, calls = client_site_days.calls + excluded.calls,
        directions = client_site_days.directions + excluded.directions, orders = client_site_days.orders + excluded.orders, leads = client_site_days.leads + excluded.leads`;
  } catch { /* their site never waits on this */ }
}
/** Real counts for the last `days` days, today included, Mountain time. `since` is the first day anything was counted. */
export async function siteStats(sql: Sql, owner: string, leadId: string, days: number) {
  const [r] = await sql`SELECT min(d.day)::text AS since, coalesce(sum(d.visits) FILTER (WHERE w), 0)::int AS visits, coalesce(sum(d.page_views) FILTER (WHERE w), 0)::int AS page_view, coalesce(sum(d.calls) FILTER (WHERE w), 0)::int AS call_click,
      coalesce(sum(d.directions) FILTER (WHERE w), 0)::int AS directions_click, coalesce(sum(d.orders) FILTER (WHERE w), 0)::int AS book_or_order_click, coalesce(sum(d.leads) FILTER (WHERE w), 0)::int AS form_submit
    FROM (SELECT x.*, x.day > (now() AT TIME ZONE 'America/Denver')::date - ${days}::int AS w FROM public.client_site_days x JOIN public.client_sites s ON s.id = x.site_id WHERE s.owner_id = ${owner} AND s.lead_id = ${leadId}::uuid) d` as Record<string, unknown>[];
  const n = (k: string) => Number(r?.[k] ?? 0);
  return { counting: !!r?.since, since: r?.since ? String(r.since).slice(0, 10) : null, visits: n("visits"), events: Object.fromEntries(EVENTS.map(k => [k, n(k)])) as Record<SiteEvent, number> };
}
