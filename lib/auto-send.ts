// The one path every automatic loop sends through: kill switches, send window, stop rules, one unique key, and the log.
import type { NeonQueryFunction } from "@neondatabase/serverless";
import { sendDirectEmail, sendLoopThreadReply, type ThreadTarget } from "@/lib/gmail-send";
import { loopAllowed, type LOOP_KEYS } from "@/lib/automation-switch";
import { holdFor } from "@/lib/holds";
import type { WorkspaceSettings } from "@/lib/workspace";

type Sql = NeonQueryFunction<false, false>;
type Loop = (typeof LOOP_KEYS)[number];
export type AutoResult = { status: "sent" | "skipped" | "failed"; reason: string };

/** Weekdays 7 AM to 3 PM, Denver time. */
export function inSendWindow(now: Date = new Date()): boolean {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Denver", weekday: "short", hour: "numeric", hourCycle: "h23" })
    .formatToParts(now).map(x => [x.type, x.value]));
  return !["Sat", "Sun"].includes(p.weekday) && Number(p.hour) >= 7 && Number(p.hour) < 15;
}

/** Why this contact must not get an automatic message, or null. Checked right before every send. */
export async function stopReason(sql: Sql, o: string, contactId: string, to: string, since?: Date): Promise<string | null> {
  // With "since", replies and bookings only count after that moment (loop 3 runs after a consultation they booked and talked in).
  const t = (since ?? new Date(0)).toISOString();
  const [r] = await sql`SELECT
      lower(coalesce(c.status,'')) = 'customer' AS customer,
      EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = c.owner_id AND (s.contact_id = c.id OR (s.email_normalized <> '' AND s.email_normalized = lower(${to})))) AS suppressed,
      EXISTS (SELECT 1 FROM public.contact_activities a WHERE a.owner_id = c.owner_id AND a.contact_id = c.id AND a.outcome IN ('do_not_contact','not_interested','wrong_contact')) AS dnc,
      EXISTS (SELECT 1 FROM public.contact_activities a WHERE a.owner_id = c.owner_id AND a.contact_id = c.id AND a.occurred_at > ${t}::timestamptz AND (a.outcome IN ('reply_received','meeting_booked') OR a.notes LIKE 'Email reply:%')) AS replied,
      EXISTS (SELECT 1 FROM public.gmail_inbox g WHERE g.owner_id = c.owner_id AND g.contact_id = c.id AND g.category <> 'out_of_office' AND g.received_at > ${t}::timestamptz) AS wrote_in,
      EXISTS (SELECT 1 FROM public.contact_activities a WHERE a.owner_id = c.owner_id AND a.contact_id = c.id AND (a.notes LIKE 'Email bounced:%' OR a.notes LIKE 'Email undeliverable:%')) AS bounced,
      EXISTS (SELECT 1 FROM public.calendar_events e WHERE e.owner_id = c.owner_id AND e.contact_id = c.id AND e.event_type = 'meeting' AND e.created_at > ${t}::timestamptz) AS booked,
      EXISTS (SELECT 1 FROM public.deals d WHERE d.owner_id = c.owner_id AND d.stage = 'lost' AND (d.contact_id = c.id
        -- A lost deal whose contact was deleted still stops the loop, matched by the company at the start of its title.
        OR (d.contact_id IS NULL AND coalesce(c.company,'') <> '' AND lower(trim(split_part(d.title, ' — ', 1))) = lower(trim(c.company))))) AS lost
    FROM public.contacts c WHERE c.id = ${contactId}::uuid AND c.owner_id = ${o}` as Record<string, boolean>[];
  if (!r) return "contact not found";
  if (r.suppressed || r.dnc) return "asked not to be contacted";
  if (r.customer) return "already a customer";
  if (r.lost) return "deal marked lost";
  if (r.booked) return "meeting booked";
  if (r.bounced) return "address bounced";
  if (r.replied || r.wrote_in) return "they replied";
  return null;
}

/** Sam took this person over, or the guardrail froze them. A hold covers every automatic message, not only the ones a bot writes. */
export async function heldContact(sql: Sql, o: string, contactId: string): Promise<boolean> {
  const [c] = await sql`SELECT company FROM public.contacts WHERE id = ${contactId}::uuid AND owner_id = ${o}`;
  return holdFor(sql as never, o, String(c?.company ?? ""), contactId);
}

/** Send one automatic email. Never throws; every outcome lands in the "Sent automatically" log. */
export async function autoSend(sql: Sql, o: string, ws: WorkspaceSettings, m: { loop: Loop; contactId: string; key: string; to: string; subject: string; body: string; anyHour?: boolean; since?: Date; now?: Date;
  /** Loop 1 only: reply in their thread from the inbox they wrote to. null = looked, none found. undefined = new email (every other loop). */
  thread?: ThreadTarget | null }): Promise<AutoResult> {
  let sentSubject = m.subject;
  const log = (status: AutoResult["status"], reason: string): Promise<AutoResult> =>
    sql`INSERT INTO public.automation_sends (owner_id, loop, contact_id, send_key, to_email, subject, status, reason)
        VALUES (${o}, ${m.loop}, ${m.contactId}::uuid, ${m.key}, ${m.to}, ${sentSubject}, ${status}, ${reason})`
      .catch(e => console.error("automation log failed", e instanceof Error ? e.message : e)).then(() => ({ status, reason }));
  try {
    if (!(await loopAllowed(sql, o, m.loop))) return log("skipped", "loop switched off");
    if (!m.anyHour && !inSendWindow(m.now)) return log("skipped", "outside send window");
    const stop = await stopReason(sql, o, m.contactId, m.to, m.since);
    if (stop) return log("skipped", stop);
    if (await heldContact(sql, o, m.contactId)) return log("skipped", "you're handling them yourself");
    const step = `auto:${m.loop}:${m.key}`;
    const claim = await sql`INSERT INTO public.crm_send_claims (owner_id, contact_id, step) VALUES (${o}, ${m.contactId}::uuid, ${step}) ON CONFLICT DO NOTHING RETURNING step`;
    if (!claim.length) return { status: "skipped", reason: "already sent" };
    // Threaded (loop 1): reply in their thread; if that can't be done, a new email from the main inbox, and the log says why.
    let note = "", subject = m.subject;
    let res: Awaited<ReturnType<typeof sendDirectEmail>> | null = null;
    if (m.thread !== undefined) {
      if (m.thread === null) note = "sent as a new email from the main inbox: their thread wasn't found";
      else {
        const r = await sendLoopThreadReply(sql, o, ws, { target: m.thread, to: m.to, body: m.body, contactId: m.contactId });
        if ("stopped" in r) {
          await sql`DELETE FROM public.crm_send_claims WHERE owner_id=${o} AND contact_id=${m.contactId}::uuid AND step=${step}`.catch(() => {});
          return log("skipped", r.stopped === "bounce" ? "address bounced (seen in their thread)" : r.stopped === "unsubscribe" ? "asked not to be contacted (seen in their thread)" : "they replied (seen in their thread)");
        }
        if ("fallback" in r) note = `sent as a new email from the main inbox: ${r.fallback}`;
        else { res = r; note = "replied in their thread"; subject = /^re:/i.test(m.thread.subject) ? m.thread.subject : `Re: ${m.thread.subject}`; }
      }
    }
    if (!res) res = await sendDirectEmail(sql, o, ws, { to: m.to, subject: m.subject, body: m.body, contactId: m.contactId, kind: `auto ${m.loop}` });
    if (!res.ok) {
      if (res.status >= 400 && res.status < 500) await sql`DELETE FROM public.crm_send_claims WHERE owner_id=${o} AND contact_id=${m.contactId}::uuid AND step=${step}`.catch(() => {});
      return log("failed", res.error);
    }
    await sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes)
      VALUES (${o}, ${m.contactId}::uuid, 'note', 'note', 'other', ${`Email sent: auto ${m.loop} via Gmail\nSubject: ${subject}\nFrom: ${res.from.toLowerCase()}`})`.catch(() => {});
    sentSubject = subject;
    return log("sent", note);
  } catch (e) {
    return log("failed", e instanceof Error ? e.message.slice(0, 200) : "error");
  }
}
