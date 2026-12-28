import { after } from "next/server";
import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { onHeat } from "@/lib/flows-db";
import { hashToken, isTokenShape } from "@/lib/esign";
import { alertsConfigured, sendAlert } from "@/lib/notify";
import { alertCopy, isPreviewBot, parseBeat } from "@/lib/mockup-views";
import { claimAlerts, recordBeat, releaseAlert } from "@/lib/mockup-views-db";
import { recordOpen } from "@/lib/preview-db";
import { swapForCall } from "@/lib/quiet-followups-db";
import { allowEvent } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const done = (body: Record<string, unknown> = { ok: true }) => Response.json(body, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const isSam = async () => { try { return !!(await getAllowedSession())?.data?.session; } catch { return false; } };

/** POST: a heartbeat from a client's review or close page, every ten seconds while the tab is in view. Public, and never an error the client can see.
 *  Bots are recorded as bots and never alert anyone. Sam looking at his own link isn't recorded at all. */
export async function POST(request: Request) {
  const raw = await request.text().catch(() => ""); if (raw.length > 2000 || !process.env.DATABASE_URL) return done();
  let body: unknown; try { body = JSON.parse(raw); } catch { return done(); }
  const b = parseBeat(body); if (!b || !isTokenShape(b.token)) return done();
  try {
    const sql = neon(process.env.DATABASE_URL), ua = String(request.headers.get("user-agent") ?? "");
    const [k] = await sql`SELECT k.id, k.lead_id, l.contact_id, k.owner_id, k.kind, k.status, l.stage, coalesce(nullif(l.company, ''), l.name) AS name, coalesce(nullif(c.phone, ''), l.phone, '') AS phone,
        (SELECT v.is_bot FROM public.mockup_views v WHERE v.lead_id = l.id AND v.session_id = ${b.session}) AS was_bot
      FROM public.website_lead_links k JOIN public.website_leads l ON l.id = k.lead_id AND l.owner_id = k.owner_id LEFT JOIN public.contacts c ON c.id = l.contact_id AND c.owner_id = l.owner_id
      WHERE k.token_hash = ${hashToken(b.token)} AND k.expires_at > now() LIMIT 1`;
    if (!k || k.status === "void" || (k.kind === "close") !== (b.page === "choose")) return done({ ok: true, stop: true });
    // Decided on the first beat and kept, so a real visit can't turn into a bot halfway through.
    const known = k.was_bot !== null, bot = known ? k.was_bot === true : isPreviewBot(ua, b.automated);
    if (!known) {
      if (await isSam()) return done({ ok: true, stop: true });
      if (!await allowEvent("mockup-view", String(k.id), 60, 24 * 60)) return done({ ok: true, stop: true });
    }
    const l = { linkId: String(k.id), leadId: String(k.lead_id), owner: String(k.owner_id) };
    await recordBeat(sql, l, b, ua, bot);
    if (!known && !bot && b.page === "review") await recordOpen(sql as never, l.owner, l.leadId);
    // Once they've signed or it's closed, looking again isn't news.
    if (bot || !["booked", "in_progress", "sent", "approved"].includes(String(k.stage)) || k.status === "chosen") return done({ ok: true, ...(bot ? { stop: true } : {}) });
    const hit = await claimAlerts(sql, l, b.page);
    if (hit) after(async () => {
      await swapForCall(sql, l.owner, l.leadId).catch(e => console.error("Follow-up swap failed", e instanceof Error ? e.message.slice(0, 160) : e));
      // The heat workflow sees every one of these. When it's on for real it tells Sam itself; otherwise this alert does, same as always.
      if (await onHeat(sql as never, l.owner, { leadId: l.leadId, contactId: k.contact_id ? String(k.contact_id) : null, name: String(k.name || "A client"), phone: String(k.phone), kind: hit.kind, seen: hit.seen, linkId: l.linkId })) return;
      const c = alertCopy(hit.kind, String(k.name || "A client"), hit.seen, String(k.phone));
      if (!await sendAlert({ ...c, link: { label: "Open Today", path: "/crm/needs-you" } }) && alertsConfigured()) await releaseAlert(sql, l, hit.kind).catch(() => {});
    });
    return done();
  } catch (e) { console.error("Mockup view failed", e instanceof Error ? e.message.slice(0, 200) : e); return done(); }
}
