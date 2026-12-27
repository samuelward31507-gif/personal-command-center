import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { isUuid } from "@/lib/agent-api";
import { httpsUrl } from "@/lib/client-links";
import { newSigningToken } from "@/lib/esign";
import { publicOrigin } from "@/lib/kickoff-link";
import { whereIs } from "@/lib/client-site";
import { denver, nextStep } from "@/lib/post-launch";
import { launchedClients } from "@/lib/post-launch-db";
import { assetsOf, launchProblem, missingOf } from "@/lib/client-care";
import { launchOf } from "@/lib/client-care-db";
import { siteStats } from "@/lib/site-events";
import { editsOf, ensureSite, filesOf, iso, numbersOf, rows } from "@/lib/client-site-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
async function owner() { const r = await getAllowedSession(); return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null; }
const fail = (e: unknown) => { console.error("Client site failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "That didn't work. Try again in a minute." }, 500); };

async function show(request: Request, o: string, lead: string) {
  const sql = neon(process.env.DATABASE_URL!), token = await ensureSite(sql, o, lead); if (!token) return json({ site: null });
  const [s] = rows(await sql`SELECT s.*, l.stage, l.mockup_link FROM public.client_sites s JOIN public.website_leads l ON l.id = s.lead_id WHERE s.owner_id = ${o} AND s.lead_id = ${lead}::uuid`), id = String(s.id), live = String(s.stage) === "live", [files, edits, numbers, [l], month, launch, [check]] = await Promise.all([filesOf(sql, id), editsOf(sql, id), numbersOf(sql, id), live ? launchedClients(sql, o, { leadId: lead }) : [], live ? siteStats(sql, o, lead, 30) : null, launchOf(sql as never, id), rows(await sql`SELECT at, up, ms, ssl_expires_at, form, problem FROM public.client_site_checks WHERE site_id = ${id}::uuid AND url = ${String(s.site_url)} ORDER BY at DESC LIMIT 1`)]);
  const next = l ? nextStep(l.post_launch_steps, denver(new Date())) : null, queued = l?.post_launch_steps.find(x => x.status === "queued");
  return json({ site: { id, care: { launch, block: s.site_url ? launchProblem(launch) : "Add the site address first.", missing: live ? [] : missingOf(assetsOf(s.setup as never, files), !!s.setup_done_at).map(a => a.label), check: check ? { at: iso(check.at), up: check.up === true, ms: check.ms == null ? null : Number(check.ms), ssl: iso(check.ssl_expires_at), form: String(check.form), problem: String(check.problem) } : null }, launch: l ? { at: l.launched_at, visits: month?.visits ?? 0, calls: month?.events.call_click ?? 0, counting: !!month?.counting, next: next ? { step: next.step, due: next.due_on, now: next.due_now } : null, queued: !!queued } : null, url: `${publicOrigin(request.url)}/my/${token}`, where: whereIs({ stage: String(s.stage), reviewAsked: !!s.review_asked_at, approved: !!s.approved_at }), openedAt: iso(s.opened_at), setup: s.setup, setupDoneAt: iso(s.setup_done_at), siteUrl: s.site_url || s.mockup_link || "", reviewAskedAt: iso(s.review_asked_at), approvedAt: iso(s.approved_at), approvedBy: s.approved_by, perMonth: s.edits_per_month, files, edits, numbers, tag: `<script defer src="${publicOrigin(request.url)}/site.js" data-k="${s.track_key}"></script>` } });
}
/** GET ?lead=: everything about one client's page. */
export async function GET(request: Request) {
  const o = await owner(), lead = new URL(request.url).searchParams.get("lead"); if (!o) return json({ error: "Unauthorized." }, 401); if (!isUuid(lead)) return json({ error: "Which client?" }, 400);
  try { return await show(request, o, lead as string); } catch (e) { return fail(e); }
}
/** POST {lead, action}: review (ask them to look), edit (move a change along), limit (changes a month), relink (a new address; the old one stops). Nothing here messages the client. */
export async function POST(request: Request) {
  const o = await owner(), b = await request.json().catch(() => null) as Record<string, unknown> | null; if (!o) return json({ error: "Unauthorized." }, 401); if (!isUuid(b?.lead)) return json({ error: "Which client?" }, 400);
  const lead = b!.lead as string;
  try {
    const sql = neon(process.env.DATABASE_URL!);
    if (b!.action === "review") { const url = httpsUrl(b!.url); if (!url) return json({ error: "Type the full address, starting with https://" }, 400); await sql`UPDATE public.client_sites SET site_url = ${url}, review_asked_at = now(), approved_at = NULL, approved_by = '', updated_at = now() WHERE owner_id = ${o} AND lead_id = ${lead}::uuid`; }
    else if (b!.action === "address") { const url = httpsUrl(b!.url); if (!url) return json({ error: "Type the full address, starting with https://" }, 400); await sql`UPDATE public.client_sites SET site_url = ${url}, updated_at = now() WHERE owner_id = ${o} AND lead_id = ${lead}::uuid`; }
    else if (b!.action === "edit" && isUuid(b!.id) && ["received", "working", "done"].includes(String(b!.status))) await sql`UPDATE public.client_edits SET status = ${String(b!.status)}, done_at = CASE WHEN ${String(b!.status)} = 'done' THEN now() END, updated_at = now() WHERE owner_id = ${o} AND id = ${b!.id as string}::uuid AND site_id = (SELECT id FROM public.client_sites WHERE owner_id = ${o} AND lead_id = ${lead}::uuid)`;
    else if (b!.action === "limit") { const n = b!.n === null ? null : Number(b!.n); if (n !== null && (!Number.isInteger(n) || n < 0 || n > 100)) return json({ error: "Type a number of changes." }, 400); await sql`UPDATE public.client_sites SET edits_per_month = ${n}, updated_at = now() WHERE owner_id = ${o} AND lead_id = ${lead}::uuid`; }
    else if (b!.action === "launched") {
      const d = typeof b!.on === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b!.on) ? b!.on : ""; if (!d || Number.isNaN(Date.parse(d + "T12:00:00Z")) || d > denver(new Date())) return json({ error: "Pick a day that isn't in the future." }, 400);
      await sql`UPDATE public.website_leads SET live_at = (${d}::date + time '12:00') AT TIME ZONE 'America/Denver', updated_at = now() WHERE owner_id = ${o} AND id = ${lead}::uuid AND stage = 'live'`;
    }
    else if (b!.action === "relink") await sql`UPDATE public.client_sites SET token = ${newSigningToken()}, updated_at = now() WHERE owner_id = ${o} AND lead_id = ${lead}::uuid`;
    else return json({ error: "Nothing to do." }, 400);
    return await show(request, o, lead);
  } catch (e) { return fail(e); }
}
