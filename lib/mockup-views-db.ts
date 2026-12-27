// Database side of mockup visits. Takes the sql handle, so tests can run it on a local Postgres.
import { createHash } from "node:crypto";
import type { Sql } from "@/lib/bots-db";
import { ALERTS, alertsDue, BEAT_SECONDS, strongest, type AlertKind, type Beat, type Seen } from "@/lib/mockup-views";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], iso = (v: unknown) => (v == null ? null : new Date(v instanceof Date ? v.toISOString() : String(v)).toISOString());
export type ViewLink = { linkId: string; leadId: string; owner: string };

/** One heartbeat. Time only counts between two beats of a tab that stayed in view, and never more than a beat's worth, so nobody can fake an hour. */
export async function recordBeat(sql: Sql, l: ViewLink, b: Beat, ua: string, bot: boolean): Promise<{ isNew: boolean }> {
  // Without a saved id, the browser itself is the best we have. Hashed with the owner, so it means nothing anywhere else.
  const device = createHash("sha256").update(`${l.owner}:${b.device || ua}`).digest("hex").slice(0, 32), chose = b.page === "choose" && !bot;
  const [r] = rows(await sql`INSERT INTO public.mockup_views AS v (owner_id, lead_id, link_id, session_id, device_hash, user_agent, is_bot, max_scroll_pct, opened_choose)
    VALUES (${l.owner}, ${l.leadId}::uuid, ${l.linkId}::uuid, ${b.session}, ${device}, ${ua.slice(0, 300)}, ${bot}, ${b.page === "review" ? b.scroll : 0}, ${chose})
    ON CONFLICT (lead_id, session_id) DO UPDATE SET last_ping_at = now(), max_scroll_pct = greatest(v.max_scroll_pct, excluded.max_scroll_pct), opened_choose = v.opened_choose OR excluded.opened_choose,
      dwell_seconds = v.dwell_seconds + CASE WHEN ${b.counts}::boolean THEN least(${BEAT_SECONDS + 2}, greatest(0, round(extract(epoch FROM now() - v.last_ping_at))))::int ELSE 0 END
    RETURNING (xmax = 0) AS is_new`);
  return { isNew: r?.is_new === true };
}

/** What people did: on this one link, or with everything this client was sent. */
async function seen(sql: Sql, l: ViewLink, all: boolean): Promise<Seen> {
  const [r] = rows(await sql`SELECT count(*)::int AS opens, count(DISTINCT v.device_hash)::int AS devices, coalesce(sum(v.dwell_seconds), 0)::int AS dwell, coalesce(max(v.max_scroll_pct), 0)::int AS scroll, coalesce(bool_or(v.opened_choose), false) AS chose
    FROM public.mockup_views v WHERE v.lead_id = ${l.leadId}::uuid AND v.owner_id = ${l.owner} AND NOT v.is_bot AND (${all}::boolean OR v.link_id = ${l.linkId}::uuid)`);
  return { opens: Number(r?.opens ?? 0), devices: Number(r?.devices ?? 0), dwell: Number(r?.dwell ?? 0), scroll: Number(r?.scroll ?? 0), chose: r?.chose === true };
}
/** Claims whatever just became true, so two beats at the same moment can't both tell Sam. Returns the one worth telling him. */
export async function claimAlerts(sql: Sql, l: ViewLink, page: Beat["page"]): Promise<{ kind: AlertKind; seen: Seen } | null> {
  // The price page has one thing worth saying, and it's the biggest one.
  const s = await seen(sql, l, page === "choose"), due: AlertKind[] = page === "choose" ? ["choose_opened"] : alertsDue(s).filter(k => k !== "choose_opened"); if (!due.length) return null;
  const got = rows(await sql`INSERT INTO public.mockup_alerts (owner_id, lead_id, link_id, kind) SELECT ${l.owner}, ${l.leadId}::uuid, ${l.linkId}::uuid, k FROM unnest(${due}::text[]) AS k ON CONFLICT (link_id, kind) DO NOTHING RETURNING kind`).map(r => String(r.kind)).filter((k): k is AlertKind => (ALERTS as readonly string[]).includes(k));
  const kind = strongest(got); return kind ? { kind, seen: s } : null;
}
/** Lets an alert that didn't send try again on the next beat. */
export const releaseAlert = async (sql: Sql, l: ViewLink, kind: AlertKind) => { await sql`DELETE FROM public.mockup_alerts WHERE link_id = ${l.linkId}::uuid AND owner_id = ${l.owner} AND kind = ${kind}`; };

export type Visit = { id: string; at: string; last: string; dwell: number; scroll: number; chose: boolean; device: number; phone: boolean };
/** Every real visit to one lead's links, newest first. Devices are numbered in the order they showed up. */
export async function visits(sql: Sql, owner: string, leadId: string): Promise<Visit[]> {
  return rows(await sql`WITH d AS (SELECT device_hash, row_number() OVER (ORDER BY min(started_at)) AS n FROM public.mockup_views WHERE owner_id = ${owner} AND lead_id = ${leadId}::uuid AND NOT is_bot GROUP BY device_hash)
    SELECT v.id, v.started_at, v.last_ping_at, v.dwell_seconds, v.max_scroll_pct, v.opened_choose, v.user_agent, d.n FROM public.mockup_views v JOIN d USING (device_hash)
    WHERE v.owner_id = ${owner} AND v.lead_id = ${leadId}::uuid AND NOT v.is_bot ORDER BY v.started_at DESC LIMIT 40`).map(r => ({ id: String(r.id), at: iso(r.started_at)!, last: iso(r.last_ping_at)!, dwell: Number(r.dwell_seconds), scroll: Number(r.max_scroll_pct), chose: r.opened_choose === true, device: Number(r.n), phone: /iphone|android|mobile/i.test(String(r.user_agent)) }));
}

export type HotLead = { leadId: string; contactId: string | null; name: string; cover: string; phone: string; stage: string; opens: number; devices: number; dwell: number; scroll: number; chose: boolean; last: string };
/** Everyone who looked at their mockup in the last `hours`, still deciding, whoever is warmest first. */
export async function hotOpens(sql: Sql, owner: string, hours = 24): Promise<HotLead[]> {
  return rows(await sql`SELECT l.id, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name, l.mockup_cover, l.stage, coalesce(nullif(c.phone, ''), l.phone, '') AS phone,
      count(*)::int AS opens, count(DISTINCT v.device_hash)::int AS devices, sum(v.dwell_seconds)::int AS dwell, max(v.max_scroll_pct)::int AS scroll, bool_or(v.opened_choose) AS chose, max(v.last_ping_at) AS last
    FROM public.mockup_views v JOIN public.website_leads l ON l.id = v.lead_id AND l.owner_id = v.owner_id LEFT JOIN public.contacts c ON c.id = l.contact_id AND c.owner_id = l.owner_id
    WHERE v.owner_id = ${owner} AND NOT v.is_bot AND l.stage IN ('sent', 'approved') AND l.card_on_file_at IS NULL
      AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = l.owner_id AND s.contact_id = l.contact_id)
    GROUP BY l.id, c.phone HAVING max(v.last_ping_at) > now() - make_interval(hours => ${hours}::int)
    ORDER BY bool_or(v.opened_choose) DESC, max(v.last_ping_at) DESC LIMIT 30`).map(r => ({ leadId: String(r.id), contactId: r.contact_id ? String(r.contact_id) : null, name: String(r.name), cover: String(r.mockup_cover ?? ""), phone: String(r.phone ?? ""), stage: String(r.stage), opens: Number(r.opens), devices: Number(r.devices), dwell: Number(r.dwell), scroll: Number(r.scroll), chose: r.chose === true, last: iso(r.last)! }));
}
