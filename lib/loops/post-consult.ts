// Loop 3: follow-ups after the consultation. Starts only once Sam marks the recap as sent; any reply after that stops it.
import type { NeonQueryFunction } from "@neondatabase/serverless";
import { autoSend, type AutoResult } from "@/lib/auto-send";
import { BOOKING_LINK } from "@/lib/loops/instant-reply";
import type { WorkspaceSettings } from "@/lib/workspace";

type Sql = NeonQueryFunction<false, false>;
export const RECAP_MARK = "Recap marked sent";
/** Days after the recap is marked sent. */
export const POST_CONSULT_DAYS = [3, 7, 14] as const;

export function postConsultCopy(ws: Pick<WorkspaceSettings, "ownerFirstName" | "businessName">, firstName: string, step: 0 | 1 | 2) {
  const first = firstName.trim().split(/\s+/)[0] || "there";
  const sign = [ws.ownerFirstName || "Sam", ws.businessName].filter(Boolean).join("\n");
  const copy = [
    { subject: "Following up on our call", lines: [`Just checking you got the recap I sent after our call. Happy to answer any questions about it.`, `If it's easier to talk it through, you can grab a time here: ${BOOKING_LINK}`] },
    { subject: "Any questions?", lines: [`Wanted to see if you had any questions on the recap, or if anything's changed on your end since we spoke.`, `If you'd like to go over it together, here's my calendar: ${BOOKING_LINK}`] },
    { subject: "Closing the loop", lines: [`I don't want to keep filling your inbox, so this is my last note on this. If the timing's wrong, no problem at all.`, `If you'd like to pick it back up, just reply or grab a time: ${BOOKING_LINK}`] },
  ][step];
  return { subject: copy.subject, body: [`Hi ${first},`, ...copy.lines, sign].join("\n\n") };
}

/** Which follow-up is due now, or null. One at a time, in order, each on its own day. */
export function dueStep(markedAt: Date, sentSteps: number[], now: Date = new Date()): 0 | 1 | 2 | null {
  const next = [0, 1, 2].find(i => !sentSteps.includes(i));
  if (next === undefined) return null;
  const days = (now.getTime() - markedAt.getTime()) / 86_400_000;
  return days >= POST_CONSULT_DAYS[next] ? (next as 0 | 1 | 2) : null;
}

/** Hourly: send whichever follow-up is due for each contact whose recap was marked sent. The send window and stop rules apply. */
export async function runPostConsult(sql: Sql, o: string, ws: WorkspaceSettings, now: Date = new Date()): Promise<AutoResult[]> {
  const rows = await sql`SELECT c.id, c.email, c.first_name, max(a.occurred_at) AS marked_at,
      coalesce((SELECT array_agg(substring(k.step from 'post-consult-(\\d)')::int) FROM public.crm_send_claims k
        WHERE k.owner_id = c.owner_id AND k.contact_id = c.id AND k.step LIKE 'auto:loop3:post-consult-%'), '{}') AS sent
    FROM public.contact_activities a JOIN public.contacts c ON c.id = a.contact_id AND c.owner_id = a.owner_id
    WHERE a.owner_id = ${o} AND a.notes = ${RECAP_MARK}
    GROUP BY c.id, c.email, c.first_name` as { id: string; email: string | null; first_name: string | null; marked_at: string; sent: number[] }[];
  const out: AutoResult[] = [];
  for (const r of rows) {
    if (!r.email) continue;
    const markedAt = new Date(r.marked_at);
    const step = dueStep(markedAt, r.sent, now);
    if (step === null) continue;
    const { subject, body } = postConsultCopy(ws, r.first_name ?? "", step);
    out.push(await autoSend(sql, o, ws, { loop: "loop3", contactId: r.id, key: `post-consult-${step}`, to: r.email, subject, body, since: markedAt, now }));
  }
  return out;
}
