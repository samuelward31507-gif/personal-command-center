import type { NeonQueryFunction } from "@neondatabase/serverless";

type Sql = NeonQueryFunction<false, false>;

/**
 * Morning sweep for things that slip: (1) audits that ended without an outcome (likely no-shows),
 * (2) open deals that haven't moved in 7+ days. Each gets one task with a ready-to-send message.
 * Drafts only, nothing is sent. Idempotent: never adds a second open task for the same thing.
 */
export async function watchDeals(sql: Sql, o: string, bookingLink: string, me: string): Promise<{ noShows: number; stale: number }> {
  const link = bookingLink || "(your booking link)";
  // 1. Meetings that ended 1h+ ago in the last 3 days with no outcome logged.
  const missed = await sql`SELECT e.id, e.title, e.contact_id, e.deal_id, c.company, c.first_name FROM public.calendar_events e
    LEFT JOIN public.contacts c ON c.id = e.contact_id AND c.owner_id = e.owner_id
    WHERE e.owner_id = ${o} AND e.event_type = 'meeting' AND coalesce(e.status, 'scheduled') = 'scheduled' AND e.outcome IS NULL
      AND e.ends_at < now() - interval '1 hour' AND e.ends_at > now() - interval '3 days'` as { id: string; title: string; contact_id: string | null; deal_id: string | null; company: string | null; first_name: string | null }[];
  let noShows = 0;
  for (const m of missed) {
    const title = `Did ${m.company || m.title} show? Log it or reschedule`;
    const [dup] = await sql`SELECT 1 FROM public.tasks WHERE owner_id = ${o} AND title = ${title} AND status IN ('todo','in_progress') LIMIT 1`;
    if (dup) continue;
    const hi = m.first_name ? `Hey ${m.first_name}` : "Hey";
    const msg = `${hi}, it's ${me}. Looks like we missed each other for the audit. No worries, things come up on the job. Want to grab another time? ${link}`;
    await sql`INSERT INTO public.tasks (owner_id, title, description, status, priority, due_at, contact_id, deal_id)
      VALUES (${o}, ${title}, ${`The audit "${m.title}" ended with no outcome logged. If they no-showed, send this text (from your phone) and mark it on the calendar:\n\n${msg}`}, 'todo', 'urgent', now(), ${m.contact_id}, ${m.deal_id})`;
    noShows++;
  }
  // 2. Open deals untouched for a week.
  const stale = await sql`SELECT d.id, d.title, d.stage, d.contact_id, extract(day from now() - d.updated_at)::int AS days FROM public.deals d
    WHERE d.owner_id = ${o} AND d.stage IN ('interested','meeting_booked','meeting_held','proposal','negotiation') AND d.updated_at < now() - interval '7 days'
    ORDER BY d.updated_at ASC LIMIT 15` as { id: string; title: string; stage: string; contact_id: string | null; days: number }[];
  const nudge: Record<string, string> = {
    interested: "Book the audit. Send your booking link and ask for a time this week.",
    meeting_booked: "Confirm the audit is still on, or reschedule it.",
    meeting_held: "Send the recap and proposal, or ask what's holding them up.",
    proposal: "Follow up on the proposal: ask if they have questions or want to start.",
    negotiation: "Ask what's left to decide, and offer a start date.",
  };
  let n = 0;
  for (const d of stale) {
    const who = d.title.split(" — ")[0];
    const title = `Move ${who} forward (${d.days} days quiet)`;
    const [dup] = await sql`SELECT 1 FROM public.tasks WHERE owner_id = ${o} AND deal_id = ${d.id}::uuid AND title LIKE 'Move %' AND status IN ('todo','in_progress') LIMIT 1`;
    if (dup) continue;
    await sql`INSERT INTO public.tasks (owner_id, title, description, status, priority, due_at, contact_id, deal_id)
      VALUES (${o}, ${title}, ${`${nudge[d.stage] ?? "Decide the next step."}\n\nQuick text you can send:\nHey, it's ${me}. Circling back on ${who}. Still want to get this moving? ${link}`}, 'todo', 'high', now(), ${d.contact_id}, ${d.id}::uuid)`;
    n++;
  }
  return { noShows, stale: n };
}
