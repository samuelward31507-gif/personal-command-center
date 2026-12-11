// Loop 3: follow-ups after the consultation, until they decide. Starts only once Sam marks the recap as sent;
// any reply after that stops it. Days 3, 7 and 14, then weekly for 6 more, then a task for Sam.
import type { NeonQueryFunction } from "@neondatabase/serverless";
import { autoSend, type AutoResult } from "@/lib/auto-send";
import { BOOKING_LINK } from "@/lib/loops/instant-reply";
import type { WorkspaceSettings } from "@/lib/workspace";

type Sql = NeonQueryFunction<false, false>;
export const RECAP_MARK = "Recap marked sent"; // timeline note on the contact, when one is linked
/** Days after the recap is marked sent: 3, 7, 14, then weekly x6. */
export const POST_CONSULT_DAYS = [3, 7, 14, 21, 28, 35, 42, 49, 56] as const;
/** A week after the last email with no answer, Sam gets a task. */
export const POST_CONSULT_TASK_DAY = 63;

const COPY: { subject: string; lines: string[] }[] = [
  { subject: "Following up on our call", lines: ["Just checking you got the recap I sent after our call. Happy to answer any questions about it.", `If it's easier to talk it through, you can grab a time for a free consultation here: ${BOOKING_LINK}`] },
  { subject: "Any questions?", lines: ["Wanted to see if you had any questions on the recap, or if anything's changed on your end since we spoke.", `If you'd like to go over it together, you can book a free consultation here: ${BOOKING_LINK}`] },
  { subject: "Checking in", lines: ["Checking in on the recap from our call. If you're still thinking it over, that's fine. I'm here when you have questions.", `You can grab a time for a free consultation here whenever it suits you: ${BOOKING_LINK}`] },
  { subject: "Still here if you need me", lines: ["Just a quick note to keep this on your radar. If anything in the recap needs a second look, I'm happy to go through it.", `Book a free consultation here: ${BOOKING_LINK}`] },
  { subject: "Quick check-in", lines: ["Checking in again on what we talked about. If the timing isn't right yet, just let me know and I'll stop following up.", `Or grab a time for a free consultation here: ${BOOKING_LINK}`] },
  { subject: "Following up", lines: ["Following up on our call. If you have questions about the recap, just reply and I'll answer them.", `If a call is easier, book a free consultation here: ${BOOKING_LINK}`] },
  { subject: "Checking in", lines: ["Checking in to see where things stand on your end. No pressure either way.", `If you want to talk it through, grab a time for a free consultation here: ${BOOKING_LINK}`] },
  { subject: "Still interested?", lines: ["Wanted to see if this is still on your list. A one-line reply either way helps me know whether to keep following up.", `Or book a free consultation here: ${BOOKING_LINK}`] },
  { subject: "Closing the loop", lines: ["I don't want to keep filling your inbox, so this is my last note on this. If the timing's wrong, no problem at all.", `If you'd like to pick it back up, just reply or grab a time for a free consultation: ${BOOKING_LINK}`] },
];

export function postConsultCopy(ws: Pick<WorkspaceSettings, "ownerFirstName" | "businessName">, firstName: string, step: number) {
  const first = firstName.trim().split(/\s+/)[0] || "there";
  const sign = [ws.ownerFirstName || "Sam", ws.businessName].filter(Boolean).join("\n");
  const c = COPY[step];
  return { subject: c.subject, body: [`Hi ${first},`, ...c.lines, sign].join("\n\n") };
}

/** Which follow-up is due now, or null. One at a time, in order, each on its own day. */
export function dueStep(markedAt: Date, sentSteps: number[], now: Date = new Date(), lastSentAt?: Date | null): number | null {
  const next = POST_CONSULT_DAYS.findIndex((_, i) => !sentSteps.includes(i));
  if (next < 0) return null;
  const days = (now.getTime() - markedAt.getTime()) / 86_400_000;
  if (days < POST_CONSULT_DAYS[next]) return null;
  // Catching up (send window, a paused loop): keep the plan's gap after the previous email instead of bunching.
  if (next > 0 && lastSentAt && (now.getTime() - lastSentAt.getTime()) / 86_400_000 < POST_CONSULT_DAYS[next] - POST_CONSULT_DAYS[next - 1]) return null;
  return next;
}

/** Hourly: send whichever follow-up is due for each contact whose recap was marked sent, and hand Sam a task once all 9 went unanswered. */
export async function runPostConsult(sql: Sql, o: string, ws: WorkspaceSettings, now: Date = new Date()): Promise<AutoResult[]> {
  // Marks are per deal. The email goes only to the deal's linked contact; a deal with no linked contact
  // is never emailed by guessing from its name (that could reach the wrong person).
  const rows = await sql`SELECT m.deal_id, m.marked_at, c.id, c.email, c.first_name, c.company,
      coalesce((SELECT array_agg(substring(k.step from 'post-consult-(\\d)')::int) FROM public.crm_send_claims k
        WHERE k.owner_id = c.owner_id AND k.contact_id = c.id AND k.step LIKE 'auto:loop3:post-consult-%'), '{}') AS sent,
      (SELECT max(k.created_at) FROM public.crm_send_claims k WHERE k.owner_id = c.owner_id AND k.contact_id = c.id AND k.step LIKE 'auto:loop3:post-consult-%') AS last_sent
    FROM public.recap_marks m JOIN public.deals d ON d.id = m.deal_id AND d.owner_id = m.owner_id
    JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id
    WHERE m.owner_id = ${o} AND d.stage NOT IN ('won','lost')` as { deal_id: string; marked_at: string; id: string; email: string | null; first_name: string | null; company: string | null; sent: number[]; last_sent: string | null }[];
  const out: AutoResult[] = [];
  for (const r of rows) {
    if (!r.email) continue;
    const markedAt = new Date(r.marked_at);
    const step = dueStep(markedAt, r.sent, now, r.last_sent ? new Date(r.last_sent) : null);
    if (step !== null) {
      const { subject, body } = postConsultCopy(ws, r.first_name ?? "", step);
      out.push(await autoSend(sql, o, ws, { loop: "loop3", contactId: r.id, key: `post-consult-${step}`, to: r.email, subject, body, since: markedAt, now }));
      continue;
    }
    // All 9 sent and a week of silence: stop and give Sam a task, once.
    if (r.sent.length >= POST_CONSULT_DAYS.length && (now.getTime() - markedAt.getTime()) / 86_400_000 >= POST_CONSULT_TASK_DAY) {
      const claim = await sql`INSERT INTO public.crm_send_claims (owner_id, contact_id, step) VALUES (${o}, ${r.id}::uuid, 'auto:loop3:done-task') ON CONFLICT DO NOTHING RETURNING step`;
      if (!claim.length) continue;
      await sql`INSERT INTO public.tasks (owner_id, title, description, status, priority, due_at, contact_id)
        VALUES (${o}, ${`Decide next step: ${r.company || r.first_name || r.email}`.slice(0, 240)},
          ${"All 9 follow-ups after the consultation went out with no reply. Automatic follow-ups have stopped. Call them, mark the deal lost, or move them to nurture."},
          'todo', 'high', now(), ${r.id}::uuid)`;
      out.push({ status: "sent", reason: "task created for Sam" });
    }
  }
  return out;
}
