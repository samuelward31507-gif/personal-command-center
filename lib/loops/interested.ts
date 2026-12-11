// Loop 1: an interested email reply starts follow-ups until they book.
// Every message replies in their thread from the inbox they wrote to (or, if that can't be done, a new email
// from the main inbox, logged as such). Answers with the booking link, then nudges on days 2, 5 and 9, then weekly x6 (days 16 to 51). If they still
// haven't booked a week after the last nudge, Sam gets a task. Any later reply, a booking, or any other stop rule ends it.
import type { NeonQueryFunction } from "@neondatabase/serverless";
import { autoSend, type AutoResult } from "@/lib/auto-send";
import { BOOKING_LINK } from "@/lib/loops/instant-reply";
import type { WorkspaceSettings } from "@/lib/workspace";
import type { ThreadTarget } from "@/lib/gmail-send";

type Sql = NeonQueryFunction<false, false>;
export const INTERESTED_MARK = "Reply sorted: Interested";
/** Days after the interested reply was sorted: the answer, then three nudges. */
export const INTERESTED_DAYS = [0, 2, 5, 9, 16, 23, 30, 37, 44, 51] as const;
/** A week after the last weekly nudge with no booking, Sam gets a call task. */
export const INTERESTED_TASK_DAY = 58;

const COPY: { subject: string; lines: string[] }[] = [
  { subject: "Booking link for the free consultation", lines: ["Glad to hear it. The easiest way is to pick a time for the free consultation that suits you here:", BOOKING_LINK, "It's a 15-minute call."] },
  { subject: "Still want to grab a time?", lines: ["Just making sure the link came through. You can book the free consultation here whenever it suits you:", BOOKING_LINK] },
  { subject: "Quick reminder", lines: ["Wanted to bump this up in case it got buried. Here's the link to book your free consultation:", BOOKING_LINK, "If another day works better, just reply with a time."] },
  { subject: "Still keen on the consultation?", lines: ["Checking in on the free consultation. Pick whatever time works for you here:", BOOKING_LINK] },
  { subject: "Free consultation", lines: ["I know things get busy. Whenever you have 15 minutes, you can book the free consultation here:", BOOKING_LINK] },
  { subject: "A time that works for you", lines: ["If this week is packed, any day on the calendar is fine. Here's the link for the free consultation:", BOOKING_LINK] },
  { subject: "Checking in", lines: ["Still happy to do the free consultation whenever suits you. You can grab a time here:", BOOKING_LINK, "Or just reply with a day and time and I'll make it work."] },
  { subject: "Quick check-in", lines: ["Wanted to keep this on your radar. Book the free consultation here when you're ready:", BOOKING_LINK] },
  { subject: "Still interested?", lines: ["Just checking whether the free consultation is still on your list. If it is, here's the link:", BOOKING_LINK, "If not, a one-line reply lets me know to stop."] },
  { subject: "Last note on the consultation", lines: ["I'll stop nudging after this one. If you'd still like the free consultation, you can grab a time here:", BOOKING_LINK] },
];

export function interestedCopy(ws: Pick<WorkspaceSettings, "ownerFirstName" | "businessName">, firstName: string, step: number) {
  const first = firstName.trim().split(/\s+/)[0] || "there";
  const sign = [ws.ownerFirstName || "Sam", ws.businessName].filter(Boolean).join("\n");
  const c = COPY[step];
  return { subject: c.subject, body: [`Hi ${first},`, c.lines.join("\n\n"), sign].join("\n\n") };
}

/** Which message is due now, or null. In order, one at a time, keeping the planned gap after the previous one. */
export function interestedDue(sortedAt: Date, sentSteps: number[], now: Date = new Date(), lastSentAt?: Date | null): number | null {
  const next = INTERESTED_DAYS.findIndex((_, i) => !sentSteps.includes(i));
  if (next < 0) return null;
  const days = (now.getTime() - sortedAt.getTime()) / 86_400_000;
  if (days < INTERESTED_DAYS[next]) return null;
  if (next > 0 && lastSentAt && (now.getTime() - lastSentAt.getTime()) / 86_400_000 < INTERESTED_DAYS[next] - INTERESTED_DAYS[next - 1]) return null;
  return next;
}

/** The email they replied with: the latest message from them at or before the interested sort.
 *  Inbox rows aren't always linked to a contact, so the sender's address counts too. */
export async function findInterestedThread(sql: Sql, o: string, contactId: string, email: string, sortedAt: Date): Promise<ThreadTarget | null> {
  const [g] = await sql`SELECT message_id, thread_id, account_email, subject FROM public.gmail_inbox
    WHERE owner_id = ${o} AND (contact_id = ${contactId}::uuid OR from_addr = lower(${email})) AND category <> 'out_of_office'
      AND coalesce(message_id,'') <> '' AND coalesce(thread_id,'') <> '' AND received_at <= ${sortedAt.toISOString()}::timestamptz + interval '1 hour'
    ORDER BY received_at DESC LIMIT 1` as { message_id: string; thread_id: string; account_email: string | null; subject: string | null }[];
  return g ? { gmailMessageId: g.message_id, threadId: g.thread_id, account: g.account_email || null, subject: g.subject || "Free consultation" } : null;
}

/** Hourly: answer and nudge every contact whose latest reply was sorted Interested in the last 70 days (covers the day-58 task). */
export async function runInterested(sql: Sql, o: string, ws: WorkspaceSettings, now: Date = new Date()): Promise<AutoResult[]> {
  const rows = await sql`SELECT c.id, c.email, c.first_name, c.company, s.sorted_at,
      coalesce((SELECT array_agg(substring(k.step from 'interested-(\\d)')::int) FROM public.crm_send_claims k
        WHERE k.owner_id = c.owner_id AND k.contact_id = c.id AND k.step LIKE ${"auto:loop1:interested-%"} AND k.created_at >= s.sorted_at), '{}') AS sent,
      (SELECT max(k.created_at) FROM public.crm_send_claims k WHERE k.owner_id = c.owner_id AND k.contact_id = c.id AND k.step LIKE ${"auto:loop1:interested-%"} AND k.created_at >= s.sorted_at) AS last_sent
    FROM (SELECT contact_id, max(occurred_at) AS sorted_at FROM public.contact_activities
          WHERE owner_id = ${o} AND notes LIKE ${INTERESTED_MARK + "%"} AND occurred_at > now() - interval '70 days' GROUP BY contact_id) s
    JOIN public.contacts c ON c.id = s.contact_id AND c.owner_id = ${o}
    -- A newer reply sorted as something else (a question, not now) means Sam handles it: not this loop.
    WHERE NOT EXISTS (SELECT 1 FROM public.contact_activities a WHERE a.owner_id = ${o} AND a.contact_id = c.id
            AND a.notes LIKE 'Reply sorted:%' AND a.notes NOT LIKE ${INTERESTED_MARK + "%"} AND a.occurred_at > s.sorted_at)
      -- The call-outcome "interested" sequence already covers this person: never run both.
      AND NOT EXISTS (SELECT 1 FROM public.prospect_messages p WHERE p.owner_id = ${o} AND p.contact_id = c.id AND p.sequence = 'interested' AND p.created_at > now() - interval '14 days')` as
    { id: string; email: string | null; first_name: string | null; company: string | null; sorted_at: string; sent: number[]; last_sent: string | null }[];
  const out: AutoResult[] = [];
  for (const r of rows) {
    if (!r.email) continue;
    const sortedAt = new Date(r.sorted_at);
    // Keyed per interested reply, so a second "yes" months later starts fresh instead of being blocked.
    const tag = sortedAt.toISOString().slice(0, 10);
    const step = interestedDue(sortedAt, r.sent, now, r.last_sent ? new Date(r.last_sent) : null);
    if (step !== null) {
      const { subject, body } = interestedCopy(ws, r.first_name ?? "", step);
      const thread = await findInterestedThread(sql, o, r.id, r.email, sortedAt);
      out.push(await autoSend(sql, o, ws, { loop: "loop1", contactId: r.id, key: `interested-${step}:${tag}`, to: r.email, subject, body, since: sortedAt, now, thread }));
      continue;
    }
    if (r.sent.length >= INTERESTED_DAYS.length && (now.getTime() - sortedAt.getTime()) / 86_400_000 >= INTERESTED_TASK_DAY) {
      const claim = await sql`INSERT INTO public.crm_send_claims (owner_id, contact_id, step) VALUES (${o}, ${r.id}::uuid, ${`auto:loop1:done-task:${tag}`}) ON CONFLICT DO NOTHING RETURNING step`;
      if (!claim.length) continue;
      await sql`INSERT INTO public.tasks (owner_id, title, description, status, priority, due_at, contact_id)
        VALUES (${o}, ${`Call ${r.company || r.first_name || r.email}: said yes, never booked`.slice(0, 240)},
          ${"They replied interested and got the booking link plus 9 nudges, but haven't booked. Automatic nudges have stopped. Give them a call."},
          'todo', 'high', now(), ${r.id}::uuid)`;
      out.push({ status: "sent", reason: "task created for Sam" });
    }
  }
  return out;
}
