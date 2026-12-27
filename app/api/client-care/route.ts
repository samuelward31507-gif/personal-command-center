import { neon } from "@neondatabase/serverless";
import { isUuid } from "@/lib/agent-api";
import { getAllowedSession } from "@/lib/auth/server";
import type { Sql } from "@/lib/bots-db";
import { isLaunchKey, SOURCES, type Source } from "@/lib/client-care";
import { checkLaunch, fileRequest, loadCare, runNudges, runReports, seenNotice, tick, watch } from "@/lib/client-care-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
async function open() { const r = await getAllowedSession(), o = r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : ""; return o && process.env.DATABASE_URL ? { o, sql: neon(process.env.DATABASE_URL) as unknown as Sql } : null; }

/** GET: every live site and its last check, open change requests, launch checklists, quiet reasons to worry and the monthly reports. */
export async function GET() {
  const me = await open(); if (!me) return json({ error: "Unauthorized." }, 401);
  try { return json(await loadCare(me.sql, me.o)); } catch (e) { console.error("Client care failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load your clients. Try again in a minute." }, 500); }
}
/** POST {action}: watch (check the live sites now), launch (run a checklist's checks), tick (one item by hand), edit, notreq, log (a request that came by text or call), seen, nudge, report. Nothing here messages a client: reminders and reports land in Approvals. */
export async function POST(request: Request) {
  const me = await open(); if (!me) return json({ error: "Unauthorized." }, 401); const b = await request.json().catch(() => null) as Record<string, unknown> | null, site = isUuid(b?.site) ? b!.site as string : null, id = isUuid(b?.id) ? b!.id as string : null, { sql, o } = me; let say = "";
  try {
    if (b?.action === "watch") { const r = await watch(sql, o, site); say = !r.checked ? "No live site has an address yet" : r.failing.length ? `${r.failing.length} ${r.failing.length === 1 ? "site needs" : "sites need"} a look` : r.checked === 1 ? "It's up and working" : `All ${r.checked} are up and working`; }
    else if (b?.action === "launch" && site) { const bad = await checkLaunch(sql, o, site); if (bad) return json({ error: bad }, 400); say = "Checked"; }
    else if (b?.action === "tick" && site && isLaunchKey(b.item) && typeof b.ok === "boolean") { if (!(await sql`SELECT 1 FROM public.client_sites WHERE id = ${site}::uuid AND owner_id = ${o}` as unknown[]).length) return json({ error: "That client isn't here." }, 404); await tick(sql, o, site, b.item, b.ok); }
    else if (b?.action === "edit" && id && ["received", "working", "done"].includes(String(b.status))) { await sql`UPDATE public.client_edits SET status = ${String(b.status)}, done_at = CASE WHEN ${String(b.status)} = 'done' THEN now() END, updated_at = now() WHERE owner_id = ${o} AND id = ${id}::uuid`; say = b.status === "done" ? "Marked done on their page" : "They can see you're on it"; }
    // Read from a message by mistake. It leaves the queue and stops counting against their month. Only ones that were read from a message can go this way.
    else if (b?.action === "notreq" && id) { await sql`UPDATE public.client_edits SET status = 'done', counts = false, done_at = NULL, updated_at = now() WHERE owner_id = ${o} AND id = ${id}::uuid AND source <> 'page'`; say = "Taken off the queue"; }
    else if (b?.action === "log" && site) { const text = typeof b.text === "string" ? b.text.trim() : "", from = (SOURCES as readonly unknown[]).includes(b.source) && b.source !== "page" ? b.source as Source : "text"; if (text.length < 3) return json({ error: "Say what they want changed." }, 400); if (!await fileRequest(sql, o, site, text, from, null)) return json({ error: "That client isn't here." }, 404); say = "Added to the queue"; }
    else if (b?.action === "seen" && id) await seenNotice(sql, o, id);
    else if (b?.action === "nudge") { const r = await runNudges(sql, o); say = r.drafted.length ? `${r.drafted.length} ${r.drafted.length === 1 ? "reminder" : "reminders"} written for you to OK` : "No reminder is due"; }
    else if (b?.action === "report") { const r = await runReports(sql, o, site); say = r.written.length ? `${r.written.length} ${r.written.length === 1 ? "report" : "reports"} written for you to OK` : "Nothing new to report"; }
    else return json({ error: "Nothing to do." }, 400);
    return json({ ...await loadCare(sql, o), say });
  } catch (e) { console.error("Client care action failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "That didn't work. Try again in a minute." }, 500); }
}
