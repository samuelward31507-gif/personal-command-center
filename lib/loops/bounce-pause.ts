// Loop 8: pause one inbox's cold email when its bounces spike. Other inboxes keep going. Sam looks, then resumes.
import type { NeonQueryFunction } from "@neondatabase/serverless";
import { loopAllowed } from "@/lib/automation-switch";
import { loadInboxes, mainOf, tally, type Inbox } from "@/lib/gmail-accounts";
import { sendAlert } from "@/lib/notify";

type Sql = NeonQueryFunction<false, false>;
/** A spike: in the last 24 hours, at least this many bounces AND at least this share of that inbox's sends. */
export const SPIKE_MIN_BOUNCES = 4;
export const SPIKE_MIN_RATE = 0.08;

export const isSpike = (h: { sent: number; bounced: number }) => h.bounced >= SPIKE_MIN_BOUNCES && h.bounced / Math.max(h.sent, 1) >= SPIKE_MIN_RATE;

/** Inboxes paused right now (lowercase emails). */
export async function pausedInboxes(sql: Sql, o: string): Promise<Set<string>> {
  const rows = await sql`SELECT lower(email) AS email FROM public.inbox_pauses WHERE owner_id = ${o} AND resumed_at IS NULL`.catch(() => []) as { email: string }[];
  return new Set(rows.map(r => r.email));
}

/** Hourly, before cold email goes out: pause any inbox whose last 24 hours spiked. Returns the inboxes it paused. */
export async function checkBounceSpikes(sql: Sql, o: string): Promise<string[]> {
  if (!(await loopAllowed(sql, o, "loop8"))) return [];
  const inboxes: Inbox[] = await loadInboxes(sql, o);
  if (!inboxes.length) return [];
  const rows = await sql`SELECT a.notes,
      (SELECT s.notes FROM public.contact_activities s WHERE s.owner_id = a.owner_id AND s.contact_id = a.contact_id AND s.notes LIKE 'Email sent: %' AND s.occurred_at <= a.occurred_at ORDER BY s.occurred_at DESC LIMIT 1) AS sent_by
    FROM public.contact_activities a WHERE a.owner_id = ${o} AND a.occurred_at > now() - interval '24 hours' AND (a.notes LIKE 'Email sent: %via Gmail%' OR a.notes LIKE 'Email bounced:%')
    ORDER BY a.occurred_at` as { notes: string; sent_by: string | null }[];
  const health = tally(rows, mainOf(inboxes)?.email.toLowerCase() ?? "", inboxes);
  const already = await pausedInboxes(sql, o);
  const paused: string[] = [];
  for (const [email, h] of health) {
    if (already.has(email) || !isSpike(h)) continue;
    const reason = `${h.bounced} bounces out of ${h.sent} sends in the last 24 hours`;
    const ins = await sql`INSERT INTO public.inbox_pauses (owner_id, email, reason) VALUES (${o}, ${email}, ${reason}) ON CONFLICT DO NOTHING RETURNING id`;
    if (!ins.length) continue;
    paused.push(email);
    await sql`INSERT INTO public.automation_sends (owner_id, loop, send_key, to_email, subject, status, reason)
      VALUES (${o}, 'loop8', ${"pause:" + email}, ${email}, 'Inbox paused', 'paused', ${reason})`.catch(() => {});
    await sql`INSERT INTO public.tasks (owner_id, title, description, status, priority, due_at)
      VALUES (${o}, ${`Bounce spike: ${email} paused`}, ${`${reason}. Cold email from this inbox is paused; your other inboxes keep sending. Check the bounced addresses, then resume it on the Sent automatically page.`}, 'todo', 'urgent', now())`.catch(() => {});
    await sendAlert({ subject: `Bounce spike: ${email} paused`, lines: [`${reason}.`, "Cold email from this inbox is paused. Your other inboxes keep sending.", "Check the bounced addresses, then resume it."],
      link: { label: "Open Sent automatically", path: "/crm/sequences/sent" } }).catch(() => {});
  }
  return paused;
}
