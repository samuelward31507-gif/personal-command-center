// Sending through the owner's connected Gmail. Shared by the Email page, the morning auto follow-ups and inbox replies.
import { holdFor } from "@/lib/holds";
import type { NeonQueryFunction } from "@neondatabase/serverless";
import { accessToken, buildRaw, classifyThread, complianceFooter, decryptToken, isEmail, type PdfAttachment, type ThreadMessage } from "@/lib/gmail";
import { PER_INBOX_CAP, loadInboxes, mainOf, pickInbox, senderOf, sendsToday, type Inbox } from "@/lib/gmail-accounts";
import { recordVerdict } from "@/lib/gmail-sync";
import { domainTakesMail } from "@/lib/mx-check";
import { pausedInboxes } from "@/lib/loops/bounce-pause";
import type { WorkspaceSettings } from "@/lib/workspace";

type Sql = NeonQueryFunction<false, false>;
export type SendResult = { ok: true; from: string } | { ok: false; error: string; status: number };
const fail = (error: string, status: number): SendResult => ({ ok: false, error, status });

async function tokenFor(sql: Sql, o: string, acc: Pick<Inbox, "email" | "refresh_token_enc"> | undefined): Promise<{ email: string; token: string } | SendResult> {
  if (!acc) return fail("Connect Gmail first.", 400);
  try { return { email: acc.email, token: await accessToken(decryptToken(acc.refresh_token_enc)) }; }
  catch (e) {
    // Google expired or revoked access (every 7 days while the Google app is in Testing): forget the dead token
    // so the Email page shows Connect Gmail again instead of failing on every send.
    if (e instanceof Error && /revoked/.test(e.message)) {
      await sql`DELETE FROM public.gmail_accounts WHERE owner_id = ${o} AND lower(email) = lower(${acc.email})`;
      return fail(`${acc.email} disconnected (Google expires access every 7 days for now). Connect it again on the Email page, then send again.`, 401);
    }
    return fail("Couldn't reach Gmail.", 502);
  }
}

/** One cold email (intro, follow-up or last try) to a contact, with every safety check, threaded and logged. */
export async function sendColdEmail(sql: Sql, o: string, ws: WorkspaceSettings, m: { scheduled?: boolean; contactId: string; step: "intro" | "follow_up" | "breakup" | "info"; subject: string; body: string }): Promise<SendResult> {
  // Follow-ups and last tries reply in the first email's thread; an intro or an info email starts its own.
  const inThread = m.step === "follow_up" || m.step === "breakup";
  if (!ws.address.trim()) return fail("Add your business mailing address in Settings first. Every cold email has to include it.", 400);
  const [c] = await sql`SELECT c.id, c.email,
      EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = c.owner_id AND (s.contact_id = c.id OR (s.email_normalized <> '' AND s.email_normalized = lower(c.email)))) AS suppressed,
      (SELECT a.outcome FROM public.contact_activities a WHERE a.owner_id = c.owner_id AND a.contact_id = c.id AND a.outcome IN ('do_not_contact','not_interested','wrong_contact') ORDER BY a.occurred_at DESC LIMIT 1) AS stop,
      -- Same rule as the Email page queue: a booked meeting, "not a fit" or a customer gets no more cold email (the morning job relies on this).
      (lower(coalesce(c.status, '')) = 'customer' OR (SELECT a.outcome FROM public.contact_activities a WHERE a.owner_id = c.owner_id AND a.contact_id = c.id
        AND a.action <> 'note' AND a.outcome IS DISTINCT FROM 'initiated' ORDER BY a.occurred_at DESC LIMIT 1) IN ('meeting_booked','not_a_fit')) AS engaged,
      -- They emailed in (any thread, any subject), so the "following up on my note" script would be wrong.
      EXISTS (SELECT 1 FROM public.gmail_inbox g WHERE g.owner_id = c.owner_id AND g.contact_id = c.id AND g.category <> 'out_of_office') AS wrote_in
    FROM public.contacts c WHERE c.id = ${m.contactId}::uuid AND c.owner_id = ${o} LIMIT 1` as { id: string; email: string; suppressed: boolean; stop: string | null; engaged: boolean; wrote_in: boolean }[];
  if (!c) return fail("Contact not found.", 404);
  if (!isEmail(c.email)) return fail("This contact has no valid email address.", 400);
  if (c.suppressed || c.stop) return fail("This contact asked not to be contacted. Nothing was sent.", 409);
  if (c.engaged) return fail("They booked a meeting, aren't a fit, or are a customer. Nothing was sent.", 409);
  const [reply] = await sql`SELECT 1 FROM public.contact_activities WHERE owner_id=${o} AND contact_id=${c.id}::uuid AND outreach_channel IS NOT NULL AND outcome IN ('reply_received','meeting_booked') LIMIT 1`;
  if (reply) return fail("A reply or meeting was logged for this person. Continue the conversation directly.",409);
  if (c.wrote_in) return fail("They already emailed you. Answer them from the inbox instead.", 409);
  if (m.scheduled) {
    // Only the automatic sends. Pressing Send himself is Sam handling them.
    const [mine] = await sql`SELECT company FROM public.contacts WHERE id = ${c.id}::uuid AND owner_id = ${o}`;
    if (await holdFor(sql as never, o, String(mine?.company ?? ""), c.id)) return fail("You're handling this person yourself. Nothing was sent.", 409);
    const [draft] = await sql`SELECT subject,body,dismissed,version FROM public.crm_email_drafts WHERE owner_id=${o} AND contact_id=${c.id}::uuid AND step=${m.step}`;
    if (draft?.dismissed) return fail("This draft was dismissed.", 409);
    if (draft && draft.version > 1) m = { ...m, subject: draft.subject, body: draft.body };
  }
  const [dup] = await sql`SELECT 1 FROM public.contact_activities WHERE owner_id = ${o} AND contact_id = ${c.id}::uuid AND notes LIKE ${`Email sent: ${m.step}%`} LIMIT 1`;
  if (dup) return fail("This email already went to them.", 409);
  const [heard] = await sql`SELECT notes FROM public.contact_activities WHERE owner_id = ${o} AND contact_id = ${c.id}::uuid AND (notes LIKE 'Email reply:%' OR notes LIKE 'Email bounced:%' OR notes LIKE 'Email undeliverable:%') LIMIT 1` as { notes: string }[];
  if (heard) return fail(heard.notes.startsWith("Email reply") ? "They already replied. Answer them from Gmail instead." : "Their address bounced. Nothing was sent.", 409);

  // Follow-ups reply in the same thread as the first email.
  const [prev] = await sql`SELECT notes FROM public.contact_activities WHERE owner_id = ${o} AND contact_id = ${c.id}::uuid AND notes LIKE 'Email sent: %via Gmail%' ORDER BY occurred_at ASC LIMIT 1` as { notes: string }[];
  const threadId = prev?.notes.match(/Thread: (\S+)/)?.[1];
  const messageId = prev?.notes.match(/Message-ID: (\S+)/)?.[1];
  // Keep the thread's own subject on follow-ups, so a script change mid-sequence never splits the thread.
  const firstSubject = prev?.notes.match(/Subject: ([^\n]+)/)?.[1]?.trim();
  if (inThread && firstSubject) m = { ...m, subject: firstSubject };
  // Which inbox sends it: a follow-up stays in the inbox that started the thread; anything new goes to the
  // inbox with the most room left today. Every inbox has its own daily cap.
  const inboxes = await loadInboxes(sql, o);
  if (!inboxes.length) return fail("Connect Gmail first.", 400);
  const sent = await sendsToday(sql, o, inboxes);
  // Loop 8: an inbox paused for a bounce spike sends no cold email until Sam resumes it.
  const paused = await pausedInboxes(sql, o);
  let acc: Inbox | null | undefined;
  if (inThread && prev) {
    const from = senderOf(prev.notes) ?? mainOf(inboxes)?.email.toLowerCase();
    acc = inboxes.find(i => i.email.toLowerCase() === from);
    if (!acc) return fail(`This thread started from ${from}, which isn't connected anymore. Connect it again on the Email page to send the follow-up.`, 409);
    if (paused.has(acc.email.toLowerCase())) return fail(`${acc.email} is paused after a bounce spike. This follow-up waits until you resume it.`, 409);
    if ((sent.get(acc.email.toLowerCase()) ?? 0) >= PER_INBOX_CAP) return fail(`${acc.email} hit today's limit of ${PER_INBOX_CAP}. This follow-up goes tomorrow from the same inbox.`, 409);
  } else {
    // A domain with no mail server is a certain bounce: never send, and note it so it isn't picked again.
    if (!(await domainTakesMail(c.email))) {
      await sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes, occurred_at)
        VALUES (${o}, ${c.id}::uuid, 'note', 'note', 'other', ${`Email undeliverable: ${c.email.split("@")[1]} has no mail server, so nothing was sent.`}, now())`.catch(() => {});
      return fail("That email's domain doesn't accept mail. Nothing was sent. Check the address.", 422);
    }
    acc = pickInbox(inboxes.filter(i => !paused.has(i.email.toLowerCase())), sent);
    if (!acc) return fail(paused.size ? "Every inbox that isn't paused has reached its rolling 24-hour send limit." : "All connected inboxes have reached their rolling 24-hour send limit.", 429);
  }
  const t = await tokenFor(sql, o, acc);
  if ("ok" in t) return t;
  // Last check right before a follow-up: did they answer since the last reply sync? Catches replies the batch sync hasn't reached.
  if (inThread && threadId) {
    try {
      const th = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/threads/${encodeURIComponent(threadId)}?format=metadata&metadataHeaders=From`, { headers: { Authorization: `Bearer ${t.token}` }, signal: AbortSignal.timeout(8000) });
      if (th.ok) {
        const j = await th.json().catch(() => ({})) as { messages?: { snippet?: string; internalDate?: string; labelIds?: string[]; payload?: { headers?: { name: string; value: string }[] } }[] };
        const msgs: ThreadMessage[] = (j.messages ?? []).map(x => ({ from: x.payload?.headers?.find(h => h.name.toLowerCase() === "from")?.value ?? "", snippet: x.snippet, internalDate: x.internalDate, labelIds: x.labelIds }));
        const v = classifyThread(msgs, inboxes.map(i => i.email));
        if (v) {
          await recordVerdict(sql, o, c.id, v);
          return fail(v.kind === "bounce" ? "Their address bounced. Nothing was sent." : "They already replied. Answer them from Gmail instead.", 409);
        }
      }
    } catch { /* couldn't check; the reply sync already ran, so send */ }
  }
  try {
    const raw = buildRaw({ from: t.email, fromName: `${ws.ownerFirstName} at ${ws.businessName}`.trim(), to: c.email, subject: m.subject, body: `${m.body}\n\n${complianceFooter(ws.businessName, ws.address.trim())}`, inReplyTo: inThread ? messageId : undefined });
    const claim = await sql`INSERT INTO public.crm_send_claims(owner_id,contact_id,step) VALUES (${o},${c.id}::uuid,${m.step}) ON CONFLICT DO NOTHING RETURNING step`;
    if (!claim.length) return fail("This send was already attempted. Check the sent folder before taking further action.",409);
    const sent = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", { method: "POST", headers: { Authorization: `Bearer ${t.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(inThread && threadId ? { raw, threadId } : { raw }) });
    const sj = await sent.json().catch(() => ({}));
    if (!sent.ok && sent.status >= 400 && sent.status < 500) {
      await sql`DELETE FROM public.crm_send_claims WHERE owner_id=${o} AND contact_id=${c.id}::uuid AND step=${m.step}`;
    }
    if (!sent.ok) return fail(sj?.error?.message ? `Gmail said: ${sj.error.message}` : "Gmail didn't accept the email.", 502);
    let mid = "";
    try {
      const meta = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${sj.id}?format=metadata&metadataHeaders=Message-ID`, { headers: { Authorization: `Bearer ${t.token}` } });
      const mj = await meta.json(); mid = (mj.payload?.headers ?? []).find((h: { name: string }) => /^message-id$/i.test(h.name))?.value ?? "";
    } catch { /* threading falls back to the Gmail thread id */ }
    // Gmail already sent it: never report a failure that invites a resend. Retry the log once if the DB blips.
    const note = `Email sent: ${m.step} via Gmail\nSubject: ${m.subject}\nThread: ${sj.threadId ?? ""}${mid ? `\nMessage-ID: ${mid}` : ""}\nFrom: ${t.email.toLowerCase()}`;
    const log = () => sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes)
      VALUES (${o}, ${c.id}::uuid, 'note', 'note', 'other', ${note})`;
    try { await log(); } catch (e) {
      console.error("Gmail send log failed, retrying", e instanceof Error ? e.message : e);
      try { await log(); } catch { return fail("Sent from Gmail, but Cinder couldn't log it. Don't send it again; mark it Already sent.", 500); }
    }
    await sql`UPDATE public.contacts SET updated_at = now() WHERE id = ${c.id}::uuid AND owner_id = ${o}`.catch(() => {});
    return { ok: true, from: t.email };
  } catch (e) {
    console.error("Gmail send failed", e instanceof Error ? e.message : e);
    return fail("Couldn't send through Gmail.", 502);
  }
}

/** A reply in an existing inbox thread (answering someone who wrote in). No footer: it's a conversation, not outreach. */
export async function sendThreadReply(sql: Sql, o: string, ws: WorkspaceSettings, m: { automaticInvite?: boolean; gmailMessageId: string; threadId: string; to: string; subject: string; body: string; contactId?: string | null; account?: string | null }): Promise<SendResult> {
  if (!isEmail(m.to)) return fail("No valid address to reply to.", 400);
  // Reply from the inbox the email arrived in (older inbox rows don't say: the main inbox).
  const inboxes = await loadInboxes(sql, o);
  const acc = inboxes.find(i => m.account && i.email.toLowerCase() === m.account.toLowerCase()) ?? (m.automaticInvite ? undefined : mainOf(inboxes));
  const t = await tokenFor(sql, o, acc);
  if ("ok" in t) return t;
  try {
    let inReplyTo = "";
    try {
      const meta = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(m.gmailMessageId)}?format=metadata&metadataHeaders=Message-ID`, { headers: { Authorization: `Bearer ${t.token}` } });
      const mj = await meta.json(); inReplyTo = (mj.payload?.headers ?? []).find((h: { name: string }) => /^message-id$/i.test(h.name))?.value ?? "";
    } catch { /* Gmail still threads by thread id */ }
    const subject = /^re:/i.test(m.subject) ? m.subject : `Re: ${m.subject}`;
    const raw = buildRaw({ from: t.email, fromName: `${ws.ownerFirstName} at ${ws.businessName}`.trim(), to: m.to, subject, body: m.body, inReplyTo: inReplyTo || undefined });
    if (m.automaticInvite) {
      const thread = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/threads/${encodeURIComponent(m.threadId)}?format=metadata`, { headers: { Authorization: `Bearer ${t.token}` } });
      if (!thread.ok) return fail("Could not verify the latest thread message.", 503);
      const last = (await thread.json()).messages?.at(-1);
      if (last?.id !== m.gmailMessageId || last.labelIds?.includes("SENT")) return fail("Thread already moved on.", 409);
      const claim = await sql`INSERT INTO public.crm_send_claims(owner_id,contact_id,step) VALUES (${o},${m.contactId}::uuid,'audit_invite')
        ON CONFLICT DO NOTHING RETURNING step`;
      if (!claim.length) return fail("Booking invitation already attempted.", 409);
    }
    const sent = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", { method: "POST", headers: { Authorization: `Bearer ${t.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ raw, threadId: m.threadId }) });
    const sj = await sent.json().catch(() => ({}));
    if (m.automaticInvite && sent.status >= 400 && sent.status < 500) {
      await sql`DELETE FROM public.crm_send_claims WHERE owner_id=${o} AND contact_id=${m.contactId}::uuid AND step='audit_invite'`;
    }
    if (!sent.ok) return fail(sj?.error?.message ? `Gmail said: ${sj.error.message}` : "Gmail didn't accept the reply.", 502);
    if (m.contactId) await sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes)
      VALUES (${o}, ${m.contactId}::uuid, 'note', 'note', 'other', ${`Email reply sent via Gmail\nSubject: ${subject}\n${m.body.slice(0, 1500)}`})`;
    return { ok: true, from: t.email };
  } catch (e) { console.error("Gmail reply failed", e instanceof Error ? e.message : e); return fail("Couldn't send the reply through Gmail.", 502); }
}

/** A one-off email to a client or booked prospect (no-show reschedule, agreement link, payment link) from the main inbox.
 *  Not cold outreach: no sequence checks and no daily cap, but it still respects "do not contact". */
export async function sendDirectEmail(sql: Sql, o: string, ws: WorkspaceSettings, m: { to: string; subject: string; body: string; contactId?: string | null; kind: string; pdf?: PdfAttachment }): Promise<SendResult> {
  if (!isEmail(m.to)) return fail("No valid email address.", 400);
  const [sup] = await sql`SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = ${o} AND (s.email_normalized = lower(${m.to}) OR (${m.contactId ?? null}::uuid IS NOT NULL AND s.contact_id = ${m.contactId ?? null}::uuid)) LIMIT 1`;
  if (sup) return fail("They asked not to be contacted. Nothing was sent.", 409);
  const inboxes = await loadInboxes(sql, o);
  const t = await tokenFor(sql, o, mainOf(inboxes));
  if ("ok" in t) return t;
  try {
    const raw = buildRaw({ from: t.email, fromName: `${ws.ownerFirstName} at ${ws.businessName}`.trim(), to: m.to, subject: m.subject, body: m.body, pdf: m.pdf });
    const sent = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", { method: "POST", headers: { Authorization: `Bearer ${t.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ raw }) });
    const sj = await sent.json().catch(() => ({}));
    if (!sent.ok) return fail(sj?.error?.message ? `Gmail said: ${sj.error.message}` : "Gmail didn't accept the email.", 502);
    if (m.contactId) await sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes)
      VALUES (${o}, ${m.contactId}::uuid, 'note', 'note', 'other', ${`Direct email (${m.kind}) via Gmail to ${m.to}\nSubject: ${m.subject}`})`.catch(() => {});
    return { ok: true, from: t.email };
  } catch (e) { console.error("Direct email failed", e instanceof Error ? e.message : e); return fail("Couldn't send through Gmail.", 502); }
}

/** Where an automatic follow-up should land: the message they sent, in the inbox it arrived in. */
export type ThreadTarget = { gmailMessageId: string; threadId: string; account: string | null; subject: string };
export type LoopThreadResult = SendResult | { fallback: string } | { stopped: "reply" | "bounce" | "unsubscribe" };

/**
 * Loop 1's threaded send: a reply in their thread, from the inbox they wrote to. Never borrows another inbox
 * (a Gmail thread only exists in the inbox that holds it): anything that stops a true threaded reply comes back
 * as { fallback } so the caller can send a new email instead and say why. Right before sending, re-reads the
 * thread: anything from them (or a bounce) after the message we're answering comes back as { stopped }.
 */
export async function sendLoopThreadReply(sql: Sql, o: string, ws: WorkspaceSettings, m: { target: ThreadTarget; to: string; body: string; contactId: string }): Promise<LoopThreadResult> {
  if (!isEmail(m.to)) return fail("No valid address to reply to.", 400);
  const inboxes = await loadInboxes(sql, o);
  // Older inbox rows don't record the inbox: those arrived in the main inbox.
  const acc = m.target.account ? inboxes.find(i => i.email.toLowerCase() === m.target.account!.toLowerCase()) : mainOf(inboxes);
  if (!acc) return { fallback: `the inbox they wrote to (${m.target.account ?? "main"}) isn't connected` };
  const t = await tokenFor(sql, o, acc);
  if ("ok" in t) return { fallback: `couldn't open ${acc.email}` };
  try {
    const th = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/threads/${encodeURIComponent(m.target.threadId)}?format=metadata&metadataHeaders=From&metadataHeaders=Message-ID`,
      { headers: { Authorization: `Bearer ${t.token}` }, signal: AbortSignal.timeout(8000) });
    if (!th.ok) return { fallback: `their thread wasn't found in ${acc.email}` };
    const j = await th.json().catch(() => ({})) as { messages?: { id?: string; snippet?: string; internalDate?: string; labelIds?: string[]; payload?: { headers?: { name: string; value: string }[] } }[] };
    const msgs = j.messages ?? [];
    const at = msgs.findIndex(x => x.id === m.target.gmailMessageId);
    if (at < 0) return { fallback: `their message wasn't in the thread in ${acc.email}` };
    const hdr = (x: (typeof msgs)[number], n: string) => x.payload?.headers?.find(h => h.name.toLowerCase() === n)?.value ?? "";
    const later: ThreadMessage[] = msgs.slice(at + 1).map(x => ({ from: hdr(x, "from"), snippet: x.snippet, internalDate: x.internalDate, labelIds: x.labelIds }));
    const v = classifyThread(later, inboxes.map(i => i.email));
    if (v) { await recordVerdict(sql, o, m.contactId, v).catch(() => {}); return { stopped: v.kind }; }
    const subject = /^re:/i.test(m.target.subject) ? m.target.subject : `Re: ${m.target.subject}`;
    const raw = buildRaw({ from: t.email, fromName: `${ws.ownerFirstName} at ${ws.businessName}`.trim(), to: m.to, subject, body: m.body, inReplyTo: hdr(msgs[at], "message-id") || undefined });
    const sent = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", { method: "POST", headers: { Authorization: `Bearer ${t.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ raw, threadId: m.target.threadId }) });
    const sj = await sent.json().catch(() => ({}));
    if (!sent.ok) return fail(sj?.error?.message ? `Gmail said: ${sj.error.message}` : "Gmail didn't accept the reply.", sent.status >= 400 && sent.status < 500 ? 400 : 502);
    return { ok: true, from: t.email };
  } catch (e) {
    console.error("Gmail loop thread reply failed", e instanceof Error ? e.message : e);
    return fail("Couldn't send the reply through Gmail.", 502);
  }
}
