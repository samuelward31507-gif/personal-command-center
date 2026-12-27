// Where the lab and the P&L get their numbers. Only rows that exist: messages that went out, meetings on the calendar, payments that cleared, and what each AI call cost.
import type { Sql } from "@/lib/bots-db";
import { flowOf } from "@/lib/flows";
import { board, lab, type Board, type FirstTouch, type LabRow, type Money, type Touch } from "@/lib/revenue";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], s = (v: unknown) => (v == null ? "" : String(v)), n = (v: unknown) => Number(v) || 0, iso = (v: unknown) => new Date(v instanceof Date ? v.toISOString() : String(v)).toISOString();
export type Lab = { variant: LabRow[]; subject: LabRow[]; niche: LabRow[]; people: number };
/** Everyone first messaged in the window. A holiday notice isn't a reply, and a meeting only counts when it was booked after the message. */
export async function loadLab(sql: Sql, owner: string, days: number): Promise<Lab> {
  const p = rows(await sql`WITH f AS (SELECT DISTINCT ON (person_key) person_key, contact_id, variant, subject, niche, channel, occurred_at AS at FROM public.bot_events WHERE owner_id = ${owner} AND kind = 'sent' AND person_key <> '' ORDER BY person_key, occurred_at)
    SELECT f.variant, f.subject, coalesce(nullif(f.niche, ''), c.niche, '') AS niche, f.channel, EXISTS (SELECT 1 FROM public.bot_events e WHERE e.owner_id = ${owner} AND e.person_key = f.person_key AND e.kind = 'reply' AND e.occurred_at >= f.at) AS replied,
      (f.contact_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.calendar_events v WHERE v.owner_id = ${owner} AND v.contact_id = f.contact_id AND v.event_type = 'meeting' AND v.status <> 'cancelled' AND v.created_at >= f.at)) AS booked
    FROM f LEFT JOIN public.contacts c ON c.id = f.contact_id AND c.owner_id = ${owner} WHERE f.at > now() - make_interval(days => ${days}) LIMIT 20000`).map((r): FirstTouch => ({ variant: s(r.variant), subject: s(r.subject), niche: s(r.niche), channel: s(r.channel), replied: r.replied === true, booked: r.booked === true }));
  return { people: p.length, variant: lab(p, "variant"), subject: lab(p, "subject"), niche: lab(p, "niche") };
}
export async function loadBoard(sql: Sql, owner: string, days: number): Promise<Board> {
  const span = `${days} days`, [flows, costs, touches, pays, booked, theirs, notes] = await Promise.all([
    sql`SELECT a.key, a.name, a.archived_at, count(r.id) FILTER (WHERE r.replay_of IS NULL)::int AS runs, coalesce(sum(r.cost), 0)::float AS cost FROM public.automations a LEFT JOIN public.automation_runs r ON r.automation_id = a.id AND r.started_at > now() - ${span}::interval WHERE a.owner_id = ${owner} GROUP BY a.id ORDER BY a.created_at, a.id`,
    sql`SELECT coalesce(nullif(r.event->>'channel', ''), 'other') AS channel, count(*) FILTER (WHERE r.replay_of IS NULL)::int AS runs, coalesce(sum(r.cost), 0)::float AS cost FROM public.automation_runs r WHERE r.owner_id = ${owner} AND r.started_at > now() - ${span}::interval GROUP BY 1`,
    // Something really happened: a message he let go out, an alert that reached him, or a signing link. Shadow runs, replays and skipped drafts earn nothing.
    sql`SELECT a.key, r.contact_id, coalesce(m.channel, nullif(r.event->>'channel', ''), 'other') AS channel, coalesce(m.sent_at, r.started_at) AS at FROM public.automation_runs r JOIN public.automations a ON a.id = r.automation_id LEFT JOIN LATERAL (SELECT channel, sent_at FROM public.bot_messages WHERE run_id = r.id AND status = 'sent' ORDER BY sent_at LIMIT 1) m ON true
      WHERE r.owner_id = ${owner} AND r.level IN ('approval', 'auto') AND r.replay_of IS NULL AND r.contact_id IS NOT NULL AND r.started_at > now() - ${span}::interval - interval '90 days' AND (m.sent_at IS NOT NULL OR EXISTS (SELECT 1 FROM public.automation_run_steps t WHERE t.run_id = r.id AND t.kind = 'alert' AND t.result = 'Emailed you'))`,
    sql`SELECT l.contact_id, (p.amount - p.discount)::float AS amount, p.cleared_at AS at FROM public.website_lead_payments p JOIN public.website_leads l ON l.id = p.lead_id AND l.owner_id = p.owner_id WHERE p.owner_id = ${owner} AND p.bounced_at IS NULL AND p.cleared_at > now() - ${span}::interval AND p.cleared_at <= now()
      UNION ALL SELECT r.contact_id, r.amount::float, r.paid_at::timestamptz FROM public.revenue_entries r WHERE r.owner_id = ${owner} AND r.status = 'paid' AND r.paid_at IS NOT NULL AND r.paid_at::timestamptz > now() - ${span}::interval AND r.paid_at::timestamptz <= now()`,
    sql`SELECT contact_id, created_at AS at FROM public.calendar_events WHERE owner_id = ${owner} AND event_type = 'meeting' AND status <> 'cancelled' AND contact_id IS NOT NULL AND created_at > now() - ${span}::interval`,
    sql`SELECT count(*)::int AS runs, coalesce(sum(cost), 0)::float AS cost FROM public.client_flow_runs WHERE owner_id = ${owner} AND client_id IS NOT NULL AND started_at > now() - ${span}::interval`,
    sql`SELECT count(*)::int AS runs, coalesce(sum(cost), 0)::float AS cost FROM public.call_notes WHERE owner_id = ${owner} AND created_at > now() - ${span}::interval`]) as Row[][];
  return board({ flows: flows.filter(r => !r.archived_at || n(r.runs) || n(r.cost)).map(r => ({ key: s(r.key), name: flowOf(r.key)?.name ?? s(r.name), runs: n(r.runs), cost: n(r.cost) })), channelCosts: costs.map(r => ({ channel: s(r.channel), runs: n(r.runs), cost: n(r.cost) })),
    other: [{ key: "clients", name: "Client workflows", runs: n(theirs[0]?.runs), cost: n(theirs[0]?.cost) }, { key: "notes", name: "Call notes", runs: n(notes[0]?.runs), cost: n(notes[0]?.cost) }], touches: touches.map((r): Touch => ({ flow: s(r.key), channel: s(r.channel), contactId: s(r.contact_id), at: iso(r.at) })),
    payments: pays.filter(r => n(r.amount) > 0).map((r): Money => ({ contactId: s(r.contact_id), amount: n(r.amount), at: iso(r.at) })), booked: booked.map(r => ({ contactId: s(r.contact_id), at: iso(r.at) })) });
}
