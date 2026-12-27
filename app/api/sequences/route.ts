import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { isSwitchKey, readSwitches } from "@/lib/automation-switch";
import { unscheduleAll } from "@/lib/newsletter-db";
import { sendAlert } from "@/lib/notify";
import { CAMPAIGN_NICHES, CAMPAIGN_START } from "@/lib/email-outreach";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function owner() {
  const r = await getAllowedSession();
  return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
}

/** GET ?days=7|30|90: the Sequences page numbers (sends, replies, interested, booked, closed, each vs the period before), what is verified running, and the kill switches. */
export async function GET(req: Request) {
  const o = await owner();
  if (!o) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.DATABASE_URL) return Response.json({ error: "Database not configured." }, { status: 503 });
  const q = Number(new URL(req.url).searchParams.get("days"));
  const days = [7, 30, 90].includes(q) ? q : 30;
  // Counts start at the restaurant campaign's start: earlier periods clamp to it, so "before" reads as zero.
  const start = Date.parse(CAMPAIGN_START), now = Date.now();
  const since = new Date(Math.max(start, now - days * 86400000)).toISOString(), prior = new Date(Math.max(start, now - 2 * days * 86400000)).toISOString();
  const sql = neon(process.env.DATABASE_URL);
  const [a] = await sql`SELECT
      count(*) FILTER (WHERE notes LIKE 'Email sent:%' AND occurred_at >= ${since}::timestamptz)::int AS sent,
      count(*) FILTER (WHERE notes LIKE 'Email sent:%' AND occurred_at >= ${prior}::timestamptz AND occurred_at < ${since}::timestamptz)::int AS sent_p,
      count(DISTINCT contact_id) FILTER (WHERE notes LIKE 'Email sent:%' AND occurred_at >= ${since}::timestamptz)::int AS prospects,
      count(*) FILTER (WHERE (notes LIKE 'Email bounced:%' OR notes LIKE 'Email undeliverable:%') AND occurred_at >= ${since}::timestamptz)::int AS bounces,
      count(DISTINCT contact_id) FILTER (WHERE notes LIKE 'Email reply:%' AND occurred_at >= ${since}::timestamptz)::int AS rep,
      count(DISTINCT contact_id) FILTER (WHERE notes LIKE 'Email reply:%' AND occurred_at >= ${prior}::timestamptz AND occurred_at < ${since}::timestamptz)::int AS rep_p,
      count(DISTINCT contact_id) FILTER (WHERE notes LIKE 'Reply sorted: Interested%' AND occurred_at >= ${since}::timestamptz)::int AS int,
      count(DISTINCT contact_id) FILTER (WHERE notes LIKE 'Reply sorted: Interested%' AND occurred_at >= ${prior}::timestamptz AND occurred_at < ${since}::timestamptz)::int AS int_p,
      max(occurred_at) FILTER (WHERE notes LIKE 'Email sent:%') AS last_sent
    FROM public.contact_activities WHERE owner_id = ${o} AND occurred_at >= ${prior}::timestamptz
      AND contact_id IN (SELECT id FROM public.contacts WHERE owner_id = ${o} AND niche = ANY(${CAMPAIGN_NICHES}::text[]))`;
  // "Gmail is sending" stays about any send, so the dot means the inbox works, not that the campaign has started.
  const [g] = await sql`SELECT max(occurred_at) AS last_sent FROM public.contact_activities WHERE owner_id = ${o} AND notes LIKE 'Email sent:%'`.catch(() => [{ last_sent: null }]);
  const [b] = await sql`SELECT
      count(*) FILTER (WHERE event_type = 'meeting' AND created_at >= ${since}::timestamptz)::int AS book,
      count(*) FILTER (WHERE event_type = 'meeting' AND created_at >= ${prior}::timestamptz AND created_at < ${since}::timestamptz)::int AS book_p
    FROM public.calendar_events WHERE owner_id = ${o} AND contact_id IN (SELECT id FROM public.contacts WHERE owner_id = ${o} AND niche = ANY(${CAMPAIGN_NICHES}::text[]))`.catch(() => [{ book: 0, book_p: 0 }]);
  const [w] = await sql`SELECT count(*) FILTER (WHERE signed_at >= ${since}::timestamptz)::int AS won,
      count(*) FILTER (WHERE signed_at >= ${prior}::timestamptz AND signed_at < ${since}::timestamptz)::int AS won_p
    FROM public.deals WHERE owner_id = ${o} AND contact_id IN (SELECT id FROM public.contacts WHERE owner_id = ${o} AND niche = ANY(${CAMPAIGN_NICHES}::text[]))`.catch(() => [{ won: 0, won_p: 0 }]);
  const runs = await sql`SELECT DISTINCT ON (job) job, status, finished_at FROM public.cron_runs WHERE job IN ('autopilot','brief') ORDER BY job, finished_at DESC`.catch(() => []) as { job: string; status: string; finished_at: string }[];
  const fresh = (job: string, hours: number) => runs.some(r => r.job === job && r.status === "ok" && now - Date.parse(r.finished_at) < hours * 3600000);
  const switches = await readSwitches(sql, o);
  return Response.json({
    days,
    counts: { sent: a.sent, sent_p: a.sent_p, prospects: a.prospects, bounces: a.bounces, rep: a.rep, rep_p: a.rep_p, int: a.int, int_p: a.int_p, book: b.book, book_p: b.book_p, won: w.won, won_p: w.won_p },
    // Green only where real data shows it running.
    running: {
      database: true,
      gmail: !!g.last_sent && now - Date.parse(String(g.last_sent)) < 72 * 3600000,
      hourly: fresh("autopilot", 26),
      morning: fresh("brief", 26),
    },
    switches,
  }, { headers: { "Cache-Control": "no-store" } });
}

/** POST { key: "all" | "loop1".."loop9", enabled: boolean } flips one kill switch. */
export async function POST(req: Request) {
  const o = await owner();
  if (!o) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.DATABASE_URL) return Response.json({ error: "Database not configured." }, { status: 503 });
  const body = await req.json().catch(() => ({})) as { key?: unknown; enabled?: unknown };
  if (!isSwitchKey(body.key) || typeof body.enabled !== "boolean") return Response.json({ error: "Send a switch key and enabled true or false." }, { status: 400 });
  const sql = neon(process.env.DATABASE_URL);
  await sql`INSERT INTO public.automation_switches (owner_id, key, enabled, updated_at) VALUES (${o}, ${body.key}, ${body.enabled}, now())
    ON CONFLICT (owner_id, key) DO UPDATE SET enabled = EXCLUDED.enabled, updated_at = now()`;
  // Scheduled newsletters are already at Resend, out of reach of this switch, so stopping everything pulls them back too.
  const mail = body.key === "all" && !body.enabled ? await unscheduleAll(sql as never, o).catch(() => ({ stopped: 0, stuck: ["the newsletter"] })) : null;
  if (mail?.stuck.length) await sendAlert({ subject: "A scheduled newsletter is still going out", lines: [`You stopped everything, but Resend wouldn't let go of ${mail.stuck.join(", ")}. Cancel it in Resend yourself.`] });
  return Response.json({ switches: await readSwitches(sql, o), ...(mail ? { newsletters: mail } : {}) });
}
