// Database side of the link with Grok. Every function takes the sql handle, so tests can run them on a local Postgres.
import type { Sql } from "@/lib/bots-db";
import type { JobUpdate } from "@/lib/grok";
import type { Kind, WorkItem } from "@/lib/work";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[];

export async function giveJob(sql: Sql, owner: string, ask: string, contactId: string | null): Promise<string> {
  const [r] = rows(await sql`INSERT INTO public.bot_tasks (owner_id, ask, contact_id)
    VALUES (${owner}, ${ask}, (SELECT id FROM public.contacts WHERE owner_id = ${owner} AND id = ${contactId}::uuid)) RETURNING id`);
  return String(r.id);
}
export async function cancelJob(sql: Sql, owner: string, id: string): Promise<boolean> {
  return rows(await sql`UPDATE public.bot_tasks SET status = 'cancelled', finished_at = now(), updated_at = now() WHERE owner_id = ${owner} AND id = ${id}::uuid AND status IN ('open', 'working') RETURNING id`).length > 0;
}
export async function listJobs(sql: Sql, owner: string) {
  return rows(await sql`SELECT t.id, t.ask, t.status, t.bot, t.result, t.url, t.created_at AS at, t.finished_at AS done_at, t.contact_id, coalesce(nullif(c.company, ''), nullif(trim(concat_ws(' ', c.first_name, c.last_name)), '')) AS business
    FROM public.bot_tasks t LEFT JOIN public.contacts c ON c.id = t.contact_id AND c.owner_id = t.owner_id
    WHERE t.owner_id = ${owner} AND t.status <> 'cancelled' AND (t.status IN ('open', 'working') OR t.updated_at > now() - interval '14 days')
    ORDER BY t.status IN ('open', 'working') DESC, t.created_at DESC LIMIT 30`);
}
/** Only a job that's still open can move, so a cancelled one can't come back and a finished one can't be rewritten. */
export async function updateJob(sql: Sql, owner: string, u: JobUpdate): Promise<{ ok: boolean; error?: string }> {
  const done = u.status !== "working";
  const r = rows(await sql`UPDATE public.bot_tasks SET status = ${u.status}, bot = CASE WHEN ${u.bot}::text <> '' THEN ${u.bot}::text ELSE bot END, result = CASE WHEN ${u.result}::text <> '' THEN ${u.result}::text ELSE result END,
      url = CASE WHEN ${u.url}::text <> '' THEN ${u.url}::text ELSE url END, started_at = coalesce(started_at, now()), finished_at = CASE WHEN ${done}::boolean THEN now() END, updated_at = now()
    WHERE owner_id = ${owner} AND id = ${u.id}::uuid AND status IN ('open', 'working') RETURNING id`);
  return r.length ? { ok: true } : { ok: false, error: "That job was cancelled or is already finished. Stop working on it." };
}

/** Jobs for Grok from Sam, oldest first. One being worked on comes back after two hours, in case that run died. */
export async function openJobs(sql: Sql, owner: string): Promise<(Omit<WorkItem, "job"> & { jobId: string })[]> {
  return rows(await sql`SELECT t.id, t.ask, t.contact_id, t.created_at, c.company FROM public.bot_tasks t LEFT JOIN public.contacts c ON c.id = t.contact_id AND c.owner_id = t.owner_id
    WHERE t.owner_id = ${owner} AND (t.status = 'open' OR (t.status = 'working' AND t.updated_at < now() - interval '2 hours')) ORDER BY t.created_at LIMIT 20`)
    .map(r => ({ kind: "sam_asked" as Kind, jobId: String(r.id), contactId: r.contact_id ? String(r.contact_id) : null, business: String(r.company ?? ""), channel: "", detail: String(r.ask), since: new Date(String(r.created_at)).toISOString() }));
}
/** True from 6 AM Mountain until Coach has written today's rundown. */
export async function rundownDue(sql: Sql, owner: string): Promise<boolean> {
  const [r] = rows(await sql`SELECT extract(hour FROM now() AT TIME ZONE 'America/Denver') >= 6 AND NOT EXISTS (SELECT 1 FROM public.agent_runs WHERE owner_id = ${owner} AND agent_name = 'Grok: Coach' AND lower(task_title) = 'morning rundown'
    AND status = 'succeeded' AND (created_at AT TIME ZONE 'America/Denver')::date = (now() AT TIME ZONE 'America/Denver')::date) AS due`);
  return r?.due === true;
}

/** The last few messages and where the deal stands, for the people on the list, so Grok doesn't spend a call on each one. */
export async function peopleContext(sql: Sql, owner: string, ids: string[]): Promise<Record<string, unknown>> {
  if (!ids.length) return {};
  const [msgs, who] = await Promise.all([
    sql`SELECT contact_id, kind, channel, body, at FROM (SELECT contact_id, kind, channel, left(body, 500) AS body, occurred_at AS at, row_number() OVER (PARTITION BY contact_id ORDER BY occurred_at DESC) AS n
      FROM public.bot_events WHERE owner_id = ${owner} AND contact_id = ANY (${ids}::uuid[]) AND kind IN ('sent', 'reply')) x WHERE n <= 6 ORDER BY at`,
    sql`SELECT c.id, c.first_name, c.location, c.website, c.niche, w.stage, w.mockup_link, left(w.notes, 400) AS notes FROM public.contacts c
      LEFT JOIN LATERAL (SELECT stage, mockup_link, notes FROM public.website_leads WHERE owner_id = c.owner_id AND contact_id = c.id ORDER BY updated_at DESC LIMIT 1) w ON true WHERE c.owner_id = ${owner} AND c.id = ANY (${ids}::uuid[])`,
  ]);
  return Object.fromEntries(rows(who).map(c => [String(c.id), {
    ...(c.first_name ? { firstName: c.first_name } : {}), ...(c.location ? { location: c.location } : {}), ...(c.website ? { website: c.website } : {}), ...(c.niche ? { niche: c.niche } : {}),
    ...(c.stage ? { stage: c.stage, mockupLink: c.mockup_link || null, notes: c.notes || "" } : {}),
    messages: rows(msgs).filter(m => String(m.contact_id) === String(c.id)).map(m => ({ from: m.kind === "reply" ? "them" : "Sam", channel: m.channel, text: m.body, at: new Date(String(m.at)).toISOString() })),
  }]));
}

/** How Sam changes drafts: what a bot wrote, what he sent instead, and ones he sent untouched. */
export async function voice(sql: Sql, owner: string) {
  const [changed, kept, skipped] = await Promise.all([
    sql`SELECT job, channel, original_body, body FROM public.bot_messages WHERE owner_id = ${owner} AND approved_by = 'sam' AND body <> original_body ORDER BY decided_at DESC LIMIT 20`,
    sql`SELECT job, channel, body FROM public.bot_messages WHERE owner_id = ${owner} AND approved_by = 'sam' AND body = original_body AND bot <> 'Sam' ORDER BY decided_at DESC LIMIT 10`,
    sql`SELECT job, channel, body FROM public.bot_messages WHERE owner_id = ${owner} AND status = 'skipped' AND approved_by = '' AND NOT EXISTS (SELECT 1 FROM public.bot_events e WHERE e.owner_id = bot_messages.owner_id AND e.kind = 'stop' AND e.person_key = bot_messages.person_key) ORDER BY decided_at DESC LIMIT 10`,
  ]);
  const own = rows(await sql`SELECT channel, body FROM public.bot_messages WHERE owner_id = ${owner} AND bot = 'Sam' ORDER BY decided_at DESC LIMIT 20`);
  return { samWrote: own.map(r => ({ channel: r.channel, text: r.body })), changed: rows(changed).map(r => ({ job: r.job, channel: r.channel, youWrote: r.original_body, samSent: r.body })), sentAsWritten: rows(kept).map(r => ({ job: r.job, channel: r.channel, text: r.body })), skipped: rows(skipped).map(r => ({ job: r.job, channel: r.channel, text: r.body })) };
}

export async function signal(sql: Sql, owner: string, direction: "wake" | "check_in", event: string, ok = true, detail = "") {
  await sql`INSERT INTO public.bot_signals (owner_id, direction, event, ok, detail) VALUES (${owner}, ${direction}, ${event}, ${ok}, ${detail.slice(0, 200)})`;
}
export async function linkFacts(sql: Sql, owner: string) {
  const [r] = rows(await sql`SELECT (SELECT max(created_at) FROM public.bot_signals WHERE owner_id = ${owner} AND direction = 'check_in') AS seen,
    extract(hour FROM now() AT TIME ZONE 'America/Denver')::int AS hour`);
  const [w] = rows(await sql`SELECT ok, detail FROM public.bot_signals WHERE owner_id = ${owner} AND direction = 'wake' ORDER BY created_at DESC LIMIT 1`);
  return { lastSeen: r?.seen ? new Date(String(r.seen)).toISOString() : null, hour: Number(r?.hour ?? 12), lastWakeOk: w ? w.ok === true : null, lastWakeDetail: String(w?.detail ?? "") };
}
/** True when Sam approved something newer while we waited, so only the last tap in a burst wakes Grok. */
export async function newerApproval(sql: Sql, owner: string, sinceMs: number): Promise<boolean> {
  return rows(await sql`SELECT 1 FROM public.bot_messages WHERE owner_id = ${owner} AND approved_by = 'sam' AND decided_at > ${new Date(sinceMs).toISOString()}::timestamptz LIMIT 1`).length > 0;
}
