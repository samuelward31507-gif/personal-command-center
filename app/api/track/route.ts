import { neon } from "@neondatabase/serverless";
import { isUuid } from "@/lib/agent-api";
import { getAllowedSession } from "@/lib/auth/server";
import type { Sql } from "@/lib/bots-db";
import { channelOf, cleanTrack, isScript, sourceOf, trackOf } from "@/lib/track";
import { saveTrack } from "@/lib/track-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
const me = async () => { const u = await getAllowedSession(); return u?.data?.session && u?.data?.user?.id && process.env.DATABASE_URL ? { sql: neon(process.env.DATABASE_URL) as unknown as Sql, o: String(u.data.user.id) } : null; };
const ids = (contact: unknown, lead: unknown) => ({ contactId: isUuid(contact) ? contact as string : null, leadId: isUuid(lead) ? lead as string : null });
type Row = Record<string, unknown>; const s = (v: unknown) => (v == null ? "" : String(v));

/** GET ?contact= or ?lead=: where they came from. `guess` marks what was read from older notes instead of saved. */
export async function GET(request: Request) {
  const m = await me(); if (!m) return reply({ error: "Unauthorized" }, 401); const q = new URL(request.url).searchParams, { contactId, leadId } = ids(q.get("contact"), q.get("lead")); if (!contactId && !leadId) return reply({ error: "Who?" }, 400);
  try {
    const [r] = await m.sql`SELECT c.id AS cid, l.id AS lid, c.source, l.source AS lsource, c.niche, coalesce(nullif(l.campaign_id, ''), c.campaign_id, '') AS campaign_id, coalesce(nullif(l.niche_track, ''), c.niche_track, '') AS niche_track, coalesce(nullif(l.script_version, ''), c.script_version, '') AS script_version, coalesce(nullif(l.lead_source, ''), c.lead_source, '') AS lead_source, coalesce(nullif(l.source_channel, ''), c.source_channel, '') AS source_channel, coalesce(nullif(l.nurture_status, ''), c.nurture_status, '') AS nurture, coalesce(l.resurface_at, c.resurface_at) AS resurface_at, coalesce(nullif(l.future_upsell_tag, ''), c.future_upsell_tag, '') AS upsell, coalesce(nullif(l.seasonal_tag, ''), c.seasonal_tag, '') AS season, coalesce(l.preview_open_count, 0) AS opens, l.preview_opened_at,
        (SELECT json_build_object('channel', x.channel, 'variant', x.variant) FROM (SELECT channel, variant, occurred_at AS at FROM public.bot_events WHERE owner_id = ${m.o} AND contact_id = c.id AND kind = 'sent' UNION ALL SELECT 'call', '', occurred_at FROM public.contact_activities WHERE owner_id = ${m.o} AND contact_id = c.id AND action = 'outbound_call' UNION ALL SELECT 'email', '', occurred_at FROM public.contact_activities WHERE owner_id = ${m.o} AND contact_id = c.id AND notes LIKE 'Email sent:%' ORDER BY at LIMIT 1) x) AS first
      FROM (SELECT 1) z LEFT JOIN public.website_leads l ON l.owner_id = ${m.o} AND (l.id = ${leadId}::uuid OR (${leadId}::uuid IS NULL AND l.contact_id = ${contactId}::uuid)) LEFT JOIN public.contacts c ON c.owner_id = ${m.o} AND c.id = coalesce(${contactId}::uuid, l.contact_id) ORDER BY l.updated_at DESC NULLS LAST LIMIT 1` as Row[];
    if (!r || (!r.cid && !r.lid)) return reply({ error: "Not found." }, 404); const f = (r.first ?? {}) as { channel?: string; variant?: string }, guess: string[] = [], or = (k: string, v: string) => { if (s(r[k])) return s(r[k]); if (v) guess.push(k); return v; };
    return reply({ track: { campaign_id: s(r.campaign_id), niche_track: or("niche_track", trackOf(s(r.niche))), script_version: or("script_version", isScript(f.variant) ? f.variant : ""), lead_source: or("lead_source", r.lsource === "referral" ? "partner_referral" : f.channel === "facebook_group" ? "fb_group_post" : sourceOf(s(r.source)) || (f.channel === "call" ? "manual_call" : "")), source_channel: or("source_channel", channelOf(s(f.channel))) }, guess, nurture: s(r.nurture), resurfaceAt: r.resurface_at, upsell: s(r.upsell), season: s(r.season), opens: Number(r.opens) || 0, openedAt: r.preview_opened_at });
  } catch (e) { console.error("Track load failed", e instanceof Error ? e.message.slice(0, 200) : e); return reply({ error: "Couldn't load that." }, 500); }
}
export async function POST(request: Request) {
  const m = await me(); if (!m) return reply({ error: "Unauthorized" }, 401); const b = await request.json().catch(() => null) as Row | null, who = ids(b?.contact, b?.lead), t = cleanTrack(b?.track); if ((!who.contactId && !who.leadId) || !Object.keys(t).length) return reply({ error: "Nothing to save." }, 400);
  try { await saveTrack(m.sql, m.o, who, t, true); return reply({ ok: true }); } catch (e) { console.error("Track save failed", e instanceof Error ? e.message.slice(0, 200) : e); return reply({ error: "That didn't save. Try again." }, 500); }
}
