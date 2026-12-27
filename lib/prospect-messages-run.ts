// Queue, cancel and send the prospect messages from lib/prospect-sequences. Never throws into a caller.
import type { NeonQueryFunction } from "@neondatabase/serverless";
import { bookingSequence, interestedSequence, textWindow, type QueuedMessage, type SeqInput } from "@/lib/prospect-sequences";
import { heldContact } from "@/lib/auto-send";
import { sendDirectEmail } from "@/lib/gmail-send";
import { sendSmsDetailed, twilioConfigured } from "@/lib/twilio";
import { e164 } from "@/lib/switch";
import { loadWorkspace } from "@/lib/workspace-data";
import { contactFirstName } from "@/lib/call-drafts";

type Sql = NeonQueryFunction<false, false>;
const EMAIL = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i;
/** The VSL. Until one is recorded, the free-audit page does the same job. */
export const videoLink = () => process.env.CINDER_VSL_URL?.trim() || "https://cinderrevenue.com/free-audit";
const textsOn = () => twilioConfigured() && !!process.env.CINDER_TEXT_FROM?.trim();

async function input(sql: Sql, owner: string, contactId: string, extra: Partial<SeqInput>) {
  const [c] = await sql`SELECT first_name, company, phone, email, time_zone FROM public.contacts WHERE id = ${contactId}::uuid AND owner_id = ${owner} LIMIT 1`;
  if (!c) return null;
  const ws = await loadWorkspace(owner);
  const tz = String(c.time_zone || "") || ws.timezone || "America/Denver";
  const i: SeqInput = {
    firstName: contactFirstName(String(c.first_name ?? ""), String(c.company ?? "")), company: String(c.company ?? "").trim(),
    me: ws.ownerFirstName || "Sam", bookingLink: ws.bookingLink, videoLink: videoLink(), timeZone: tz, ...extra,
  };
  return { i, phone: e164(c.phone), email: EMAIL.test(String(c.email ?? "").trim()) ? String(c.email).trim() : "" };
}

async function insert(sql: Sql, owner: string, contactId: string, msgs: QueuedMessage[], tz: string, bookingUid: string | null) {
  for (const m of msgs) {
    const at = m.channel === "text" ? textWindow(m.sendAt, tz) : m.sendAt;
    await sql`INSERT INTO public.prospect_messages (owner_id, contact_id, sequence, step, channel, send_at, subject, body, booking_uid)
      VALUES (${owner}, ${contactId}::uuid, ${m.sequence}, ${m.step}, ${m.channel}, ${at.toISOString()}::timestamptz, ${m.subject ?? ""}, ${m.body}, ${bookingUid})
      ON CONFLICT DO NOTHING`;
  }
}

/** Stop whatever is still queued for this person (all sequences, or one). */
export async function cancelProspectMessages(sql: Sql, owner: string, contactId: string, sequence?: "booking" | "interested", note = "") {
  try {
    if (sequence) await sql`UPDATE public.prospect_messages SET status = 'cancelled', note = ${note} WHERE owner_id = ${owner} AND contact_id = ${contactId}::uuid AND status = 'queued' AND sequence = ${sequence}`;
    else await sql`UPDATE public.prospect_messages SET status = 'cancelled', note = ${note} WHERE owner_id = ${owner} AND contact_id = ${contactId}::uuid AND status = 'queued'`;
  } catch (e) { console.error("Cancel prospect messages failed", e instanceof Error ? e.message.slice(0, 160) : e); }
}

export async function queueBooking(sql: Sql, owner: string, contactId: string, b: { uid: string; startsAt: string; joinUrl?: string }) {
  try {
    const x = await input(sql, owner, contactId, { startsAt: b.startsAt, joinUrl: b.joinUrl });
    if (!x) return;
    await cancelProspectMessages(sql, owner, contactId, "interested", "They booked a call.");
    await cancelProspectMessages(sql, owner, contactId, "booking", "Booking changed.");
    await insert(sql, owner, contactId, bookingSequence(x.i, new Date(), !!x.phone && textsOn(), !!x.email), x.i.timeZone, b.uid);
    await runProspectMessages(sql, owner, contactId);
  } catch (e) { console.error("Queue booking messages failed", e instanceof Error ? e.message.slice(0, 160) : e); }
}

export async function queueInterested(sql: Sql, owner: string, contactId: string) {
  try {
    const [booked] = await sql`SELECT 1 FROM public.prospect_messages WHERE owner_id = ${owner} AND contact_id = ${contactId}::uuid AND sequence = 'booking' AND status IN ('queued','sent') AND created_at > now() - interval '30 days' LIMIT 1`;
    if (booked) return;
    const x = await input(sql, owner, contactId, {});
    if (!x) return;
    await cancelProspectMessages(sql, owner, contactId, "interested", "Logged Interested again.");
    await insert(sql, owner, contactId, interestedSequence(x.i, new Date(), !!x.phone && textsOn(), !!x.email), x.i.timeZone, `interested-${new Date().toISOString().slice(0, 10)}`);
    await runProspectMessages(sql, owner, contactId);
  } catch (e) { console.error("Queue interested messages failed", e instanceof Error ? e.message.slice(0, 160) : e); }
}

/** Send what is due (for one contact right after queueing, or everyone from the cron). */
export async function runProspectMessages(sql: Sql, owner: string, contactId?: string) {
  const out = { sent: 0, failed: 0, skipped: 0 };
  try {
    const rows = contactId
      ? await sql`SELECT m.*, c.email, c.phone, c.time_zone FROM public.prospect_messages m JOIN public.contacts c ON c.id = m.contact_id
          WHERE m.owner_id = ${owner} AND m.contact_id = ${contactId}::uuid AND m.status = 'queued' AND m.send_at <= now() ORDER BY m.send_at LIMIT 10`
      : await sql`SELECT m.*, c.email, c.phone, c.time_zone FROM public.prospect_messages m JOIN public.contacts c ON c.id = m.contact_id
          WHERE m.owner_id = ${owner} AND m.status = 'queued' AND m.send_at <= now() ORDER BY m.send_at LIMIT 60`;
    if (!rows.length) return out;
    const ws = await loadWorkspace(owner);
    for (const r of rows) {
      const id = String(r.id);
      // Anyone who opted out or asked not to be contacted gets nothing, ever.
      const [sup] = await sql`SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = ${owner} AND (s.contact_id = ${r.contact_id}::uuid
        OR (s.phone_normalized <> '' AND s.phone_normalized = regexp_replace(${String(r.phone ?? "")}, '[^0-9]', '', 'g'))) LIMIT 1`;
      if (sup) { await sql`UPDATE public.prospect_messages SET status = 'skipped', note = 'Opted out' WHERE id = ${id}::uuid`; out.skipped++; continue; }
      if (await heldContact(sql, owner, String(r.contact_id))) { await sql`UPDATE public.prospect_messages SET status = 'skipped', note = 'You are handling them yourself' WHERE id = ${id}::uuid`; out.skipped++; continue; }
      // A message that is more than a day late is stale: a reminder for a call that already happened helps nobody.
      if (Date.now() - new Date(String(r.send_at)).getTime() > 26 * 3600_000) { await sql`UPDATE public.prospect_messages SET status = 'skipped', note = 'Too late to send' WHERE id = ${id}::uuid`; out.skipped++; continue; }
      if (r.channel === "email") {
        const res = await sendDirectEmail(sql, owner, ws, { to: String(r.email ?? ""), subject: String(r.subject), body: String(r.body), contactId: String(r.contact_id), kind: `${r.sequence} ${r.step}` });
        if (res.ok) { await sql`UPDATE public.prospect_messages SET status = 'sent', sent_at = now() WHERE id = ${id}::uuid`; out.sent++; }
        else { await sql`UPDATE public.prospect_messages SET status = 'failed', note = ${("error" in res ? String(res.error) : "Failed").slice(0, 200)} WHERE id = ${id}::uuid`; out.failed++; }
      } else {
        const tz = String(r.time_zone || "") || ws.timezone || "America/Denver";
        const ok = textWindow(new Date(), tz);
        if (ok.getTime() > Date.now() + 60_000) { await sql`UPDATE public.prospect_messages SET send_at = ${ok.toISOString()}::timestamptz WHERE id = ${id}::uuid`; continue; }
        const to = e164(r.phone);
        const from = process.env.CINDER_TEXT_FROM?.trim() || "";
        const res = to && from && twilioConfigured() ? await sendSmsDetailed(to, from, String(r.body)) : { ok: false, sid: "" };
        if (res.ok) {
          await sql`UPDATE public.prospect_messages SET status = 'sent', sent_at = now() WHERE id = ${id}::uuid`; out.sent++;
          await sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes)
            VALUES (${owner}, ${r.contact_id}::uuid, 'note', 'note', 'other', ${`Auto text (${r.sequence} ${r.step}): ${String(r.body).slice(0, 400)}`})`.catch(() => {});
        } else { await sql`UPDATE public.prospect_messages SET status = 'failed', note = 'Text not sent' WHERE id = ${id}::uuid`; out.failed++; }
      }
    }
  } catch (e) { console.error("Prospect messages run failed", e instanceof Error ? e.message.slice(0, 160) : e); }
  return out;
}
