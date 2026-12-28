// Database side of the bot desk. Every function takes the sql handle, so tests can run them on a local Postgres.
import { channelOf, isScript } from "@/lib/track";
import { saveTrack } from "@/lib/track-db";
import { cancelFollowups } from "@/lib/quiet-followups-db";
import { holdFor, isSelling, nameKey, paused } from "@/lib/holds";
import { plainNote, plainTitle } from "@/lib/plain-note";
import { autoLock, JOBS, modeOf, copyProblem, type BotEvent, type BotMessage, type Mode, handleOf, personKey } from "@/lib/bots";

const CHANNEL_NAME: Record<string, string> = { email: "email", instagram: "Instagram", facebook: "Facebook", facebook_group: "Facebook group", tiktok: "TikTok", linkedin: "LinkedIn", text: "text", other: "outreach" };
type Row = Record<string, unknown>;
export type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown>;
const rows = (r: unknown) => r as Row[];

export async function getModes(sql: Sql, owner: string): Promise<Record<string, Mode>> {
  const stored = Object.fromEntries(rows(await sql`SELECT job, mode FROM public.bot_settings WHERE owner_id = ${owner}`).map(r => [String(r.job), String(r.mode)]));
  return Object.fromEntries(JOBS.map(j => [j.key, modeOf(j.key, stored)]));
}
export async function setMode(sql: Sql, owner: string, job: string, mode: Mode) {
  await sql`INSERT INTO public.bot_settings (owner_id, job, mode) VALUES (${owner}, ${job}, ${mode})
    ON CONFLICT (owner_id, job) DO UPDATE SET mode = EXCLUDED.mode, updated_at = now()`;
}

/** Who this is in the CRM: the id given, else their email, else an exact business name when only one matches. */
async function findContact(sql: Sql, owner: string, p: { contactId: string | null; email: string; business: string }): Promise<string | null> {
  if (p.contactId) { const [c] = rows(await sql`SELECT id FROM public.contacts WHERE owner_id = ${owner} AND id = ${p.contactId}::uuid`); if (c) return String(c.id); }
  if (p.email) { const [c] = rows(await sql`SELECT id FROM public.contacts WHERE owner_id = ${owner} AND lower(trim(coalesce(email, ''))) = ${p.email} ORDER BY created_at LIMIT 1`); if (c) return String(c.id); }
  if (p.business) { const c = rows(await sql`SELECT id FROM public.contacts WHERE owner_id = ${owner} AND lower(trim(coalesce(company, ''))) = ${p.business.toLowerCase()} LIMIT 2`); if (c.length === 1) return String(c[0].id); }
  return null;
}

/** True when they asked to be left alone: the do-not-contact list, or a stop any bot has logged. */
export async function isStopped(sql: Sql, owner: string, p: { personKey: string; contactId: string | null; email: string; business?: string }): Promise<boolean> {
  const name = nameKey(p.business ?? ""); // a no belongs to the business, however we reach them next
  const [r] = rows(await sql`SELECT
      EXISTS (SELECT 1 FROM public.bot_events WHERE owner_id = ${owner} AND kind = 'stop' AND (person_key = ${p.personKey} OR (${name}::text <> '' AND trim(regexp_replace(regexp_replace(replace(lower(business), '&', 'and'), '[''’]', '', 'g'), '[^a-z0-9]+', ' ', 'g')) = ${name}::text) OR (${p.contactId}::uuid IS NOT NULL AND contact_id = ${p.contactId}::uuid)))
      OR EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = ${owner} AND (
        (${p.contactId}::uuid IS NOT NULL AND s.contact_id = ${p.contactId}::uuid)
        OR (${p.email}::text <> '' AND coalesce(s.email_normalized, '') = ${p.email}::text)
        OR EXISTS (SELECT 1 FROM public.contacts c WHERE c.owner_id = ${owner} AND c.id = ${p.contactId}::uuid AND (
          (coalesce(s.email_normalized, '') <> '' AND s.email_normalized = lower(trim(coalesce(c.email, ''))))
          OR (coalesce(s.phone_normalized, '') <> '' AND right(s.phone_normalized, 10) = right(regexp_replace(coalesce(c.phone, ''), '[^0-9]', '', 'g'), 10)))))) AS stopped`);
  return r?.stopped === true;
}

export async function logEvents(sql: Sql, owner: string, events: BotEvent[]) {
  let added = 0; const replies: BotEvent[] = [];
  for (const raw of events) {
    const e = { ...raw };
    // Only a business name to go on: if we already know exactly one profile by that name on this channel, it's them.
    if (e.personKey.startsWith("b:") && e.business) {
      const known = rows(await sql`SELECT DISTINCT person_key FROM public.bot_events WHERE owner_id = ${owner} AND channel = ${e.channel} AND person_key <> '' AND person_key NOT LIKE 'b:%' AND trim(regexp_replace(regexp_replace(replace(lower(business), '&', 'and'), '[''’]', '', 'g'), '[^a-z0-9]+', ' ', 'g')) = ${nameKey(e.business)} LIMIT 2`);
      if (known.length === 1) e.personKey = String(known[0].person_key);
    }
    let contactId = e.kind === "post" || e.kind === "warning" ? null : await findContact(sql, owner, e);
    if (!contactId && e.personKey) { // the same person may already be tied to a contact by an earlier event
      const [k] = rows(await sql`SELECT contact_id FROM public.bot_events WHERE owner_id = ${owner} AND person_key = ${e.personKey} AND contact_id IS NOT NULL LIMIT 1`);
      if (k) contactId = String(k.contact_id);
    }
    // Someone new wrote back: they become a contact, so nobody who answered is ever only in Grok's files.
    if (!contactId && e.kind === "reply") {
      const name = e.business || e.email || e.personKey.replace(/^[a-z_]+:/, ""), handle = e.personKey.startsWith("instagram:") ? e.personKey.slice(10) : "", fb = e.personKey.startsWith("facebook:") ? e.personKey.slice(9) : "";
      const [c] = rows(await sql`INSERT INTO public.contacts (owner_id, first_name, company, email, status, source, notes, instagram, facebook, niche)
        SELECT ${owner}, '', ${name}, ${e.email}, 'prospect', ${"Grok: " + CHANNEL_NAME[e.channel]}, 'Added when they replied.', ${handle}, ${fb}, ${e.niche}
        WHERE NOT EXISTS (SELECT 1 FROM public.bot_events WHERE owner_id = ${owner} AND event_key = ${e.key}) RETURNING id`);
      if (c) contactId = String(c.id);
    }
    // Everything already logged for this person moves onto the same record.
    if (contactId && e.personKey) {
      await sql`UPDATE public.bot_events SET contact_id = ${contactId}::uuid WHERE owner_id = ${owner} AND person_key = ${e.personKey} AND contact_id IS NULL`;
      await sql`UPDATE public.bot_messages SET contact_id = ${contactId}::uuid WHERE owner_id = ${owner} AND person_key = ${e.personKey} AND contact_id IS NULL`;
    }
    const r = rows(await sql`INSERT INTO public.bot_events (owner_id, bot, kind, channel, account, business, person_key, contact_id, body, url, variant, niche, event_key, occurred_at, mood, subject)
      VALUES (${owner}, ${e.bot}, ${e.kind}, ${e.channel}, ${e.account}, ${e.business}, ${e.personKey}, ${contactId}::uuid, ${e.body}, ${e.url}, ${e.variant}, ${e.niche}, ${e.key}, ${e.at}::timestamptz, ${e.mood}, ${e.subject ?? ""})
      ON CONFLICT (owner_id, event_key) DO NOTHING RETURNING id`);
    if (e.seen) await sql`UPDATE public.bot_events SET seen_at = coalesce(seen_at, now()) WHERE owner_id = ${owner} AND event_key = ${e.key}`; // sent again later, once it was opened
    if (!r.length) continue;
    added++;
    if (contactId && (e.track || e.kind === "sent")) await saveTrack(sql, owner, { contactId }, { ...e.track, ...(channelOf(e.channel) && e.kind === "sent" ? { source_channel: channelOf(e.channel) } : {}), ...(e.channel === "facebook_group" && !e.track?.lead_source ? { lead_source: "fb_group_post" as const } : {}), ...(isScript(e.variant) && !e.track?.script_version ? { script_version: e.variant } : {}) });
    if (e.kind === "reply") replies.push(e);
    // "No thanks" counts as stop: it's saved as one, so every check that looks for a stop finds it.
    if (e.kind === "reply" && e.mood === "no") await logEvents(sql, owner, [{ ...e, kind: "stop", mood: "", key: e.key + ":no", contactId }]);
    // They said stop: nothing already written for them may go out.
    if (e.kind === "stop") await sql`UPDATE public.bot_messages SET status = 'skipped', decided_at = now(), updated_at = now()
      WHERE owner_id = ${owner} AND status IN ('waiting', 'approved') AND (person_key = ${e.personKey} OR (${contactId}::uuid IS NOT NULL AND contact_id = ${contactId}::uuid))`;
    // And every other part of the CRM must leave them alone too.
    if (e.kind === "stop" && contactId) await sql`INSERT INTO public.contact_suppressions (owner_id, contact_id, email_normalized, phone_normalized, reason, source)
      SELECT c.owner_id, c.id, lower(trim(coalesce(c.email, ''))), regexp_replace(coalesce(c.phone, ''), '[^0-9]', '', 'g'), 'do_not_contact', 'bot_stop'
      FROM public.contacts c WHERE c.owner_id = ${owner} AND c.id = ${contactId}::uuid ON CONFLICT DO NOTHING`;
    // They wrote back: a follow-up or first message written before that no longer fits.
    if (e.kind === "reply") await sql`UPDATE public.bot_messages SET status = 'replaced', updated_at = now()
      WHERE owner_id = ${owner} AND status IN ('waiting', 'approved') AND job IN ('follow_up', 'first_dm', 'cold_email') AND person_key = ${e.personKey}`;
    // A reply anywhere ends the after-mockup follow-ups, even when those were going out on another channel.
    if (e.kind === "reply" && contactId) await cancelFollowups(sql, owner, { contactId });
  }
  return { added, duplicates: events.length - added, replies };
}

export type SaveResult = { ok: true; id: string; status: "waiting" | "approved" } | { ok: false; status: 409; error: string };
export async function saveMessage(sql: Sql, owner: string, m: BotMessage, opts: { wait?: boolean } = {}): Promise<SaveResult> {
  const mode = (await getModes(sql, owner))[m.job];
  if (mode === "off") return { ok: false, status: 409, error: "Sam has this job turned off. Nothing saved." };
  const contactId = await findContact(sql, owner, m);
  if (await isStopped(sql, owner, { personKey: m.personKey, contactId, email: m.email, business: m.business })) return { ok: false, status: 409, error: "They asked not to be contacted. Nothing saved." };
  if (await holdFor(sql, owner, m.business, contactId)) return { ok: false, status: 409, error: "Sam is talking to them himself. Nothing saved." };
  if (opts.wait && rows(await sql`SELECT 1 FROM public.bot_messages WHERE owner_id = ${owner} AND person_key = ${m.personKey} AND status IN ('waiting', 'approved', 'sending') LIMIT 1`).length) return { ok: false, status: 409, error: "Sam already has a message to them waiting. Try the check-in again tomorrow." };
  const auto = !opts.wait && mode === "auto" && !autoLock(`${m.subject} ${m.body}`, m.job).length && !(await isSelling(sql, owner, m.business, contactId));
  await sql`UPDATE public.bot_messages SET status = 'replaced', updated_at = now() WHERE owner_id = ${owner} AND person_key = ${m.personKey} AND channel = ${m.channel} AND status = 'waiting'`;
  const [r] = rows(await sql`INSERT INTO public.bot_messages (owner_id, bot, job, channel, business, person_key, contact_id, subject, body, original_body, reason, url, variant, status, approved_by, decided_at)
    VALUES (${owner}, ${m.bot}, ${m.job}, ${m.channel}, ${m.business}, ${m.personKey}, ${contactId}::uuid, ${m.subject}, ${m.body}, ${m.body}, ${m.reason}, ${m.url}, ${m.variant},
      ${auto ? "approved" : "waiting"}, ${auto ? "auto" : ""}, ${auto ? new Date().toISOString() : null}::timestamptz) RETURNING id, status`);
  return { ok: true, id: String(r.id), status: auto ? "approved" : "waiting" };
}

/** Sam's tap. Only a waiting message can be decided, so a double tap or an old tab does nothing. */
export async function decide(sql: Sql, owner: string, id: string, action: "approve" | "skip" | "retry", body?: string): Promise<{ ok: boolean; error?: string }> {
  if (action === "retry") {
    const r = rows(await sql`UPDATE public.bot_messages SET status = 'approved', claimed_at = NULL, updated_at = now() WHERE owner_id = ${owner} AND id = ${id}::uuid AND status = 'sending' RETURNING id`);
    return r.length ? { ok: true } : { ok: false, error: "That one isn't stuck." };
  }
  if (action === "skip") {
    const r = rows(await sql`UPDATE public.bot_messages SET status = 'skipped', decided_at = now(), updated_at = now() WHERE owner_id = ${owner} AND id = ${id}::uuid AND status IN ('waiting', 'approved') RETURNING id`);
    return r.length ? { ok: true } : { ok: false, error: "That one was already handled." };
  }
  const [m] = rows(await sql`SELECT m.body, m.business, m.person_key, m.contact_id, CASE WHEN m.person_key LIKE 'e:%' THEN substr(m.person_key, 3) ELSE '' END AS email FROM public.bot_messages m WHERE owner_id = ${owner} AND id = ${id}::uuid AND status = 'waiting'`);
  if (!m) return { ok: false, error: "That one was already handled." };
  const text = (body ?? String(m.body)).trim().slice(0, 4000);
  if (!text) return { ok: false, error: "The message is empty." };
  const bad = copyProblem(text); if (bad) return { ok: false, error: bad };
  if (await isStopped(sql, owner, { personKey: String(m.person_key), contactId: m.contact_id ? String(m.contact_id) : null, email: String(m.email), business: String(m.business) })) return { ok: false, error: "They asked not to be contacted." };
  const r = rows(await sql`UPDATE public.bot_messages SET status = 'approved', approved_by = 'sam', body = ${text}, decided_at = now(), updated_at = now() WHERE owner_id = ${owner} AND id = ${id}::uuid AND status = 'waiting' RETURNING id`);
  return r.length ? { ok: true } : { ok: false, error: "That one was already handled." };
}

/** Something Sam typed himself. It goes to whoever this conversation is with, on the channel they last wrote on, and Grok sends it word for word.
 *  Only a stop or the main switch blocks it: holds and job settings are rules for bots, not for him. */
export async function write(sql: Sql, owner: string, key: string, body: string): Promise<{ ok: boolean; error?: string; id?: string }> {
  const text = body.trim().slice(0, 4000);
  if (!text) return { ok: false, error: "The message is empty." };
  const bad = copyProblem(text); if (bad) return { ok: false, error: bad };
  const [t] = rows(await sql`SELECT channel, person_key, contact_id, business, url FROM (
      SELECT CASE WHEN channel = 'facebook_group' THEN 'facebook' ELSE channel END AS channel, person_key, contact_id, business, url, occurred_at AS at, (kind = 'reply')::int AS theirs FROM public.bot_events WHERE owner_id = ${owner} AND person_key <> '' AND kind IN ('sent', 'reply') AND coalesce(contact_id::text, person_key) = ${key}
      UNION ALL SELECT channel, person_key, contact_id, business, url, created_at, 0 FROM public.bot_messages WHERE owner_id = ${owner} AND coalesce(contact_id::text, person_key) = ${key}
    ) x ORDER BY theirs DESC, at DESC LIMIT 1`);
  if (!t) return { ok: false, error: "There's no conversation here to answer." };
  const pk = String(t.person_key), contactId = t.contact_id ? String(t.contact_id) : null;
  const [u] = t.url ? [t] : rows(await sql`SELECT url FROM public.bot_events WHERE owner_id = ${owner} AND person_key = ${pk} AND url <> '' ORDER BY occurred_at DESC LIMIT 1`);
  if (await paused(sql, owner)) return { ok: false, error: "You stopped all sending. Turn it back on in Bots first." };
  if (await isStopped(sql, owner, { personKey: pk, contactId, email: pk.startsWith("e:") ? pk.slice(2) : "", business: String(t.business) })) return { ok: false, error: "They asked not to be contacted." };
  const same = rows(await sql`SELECT 1 FROM public.bot_messages WHERE owner_id = ${owner} AND person_key = ${pk} AND body = ${text} AND status IN ('approved', 'sending') LIMIT 1`);
  if (same.length) return { ok: true }; // a double tap
  const [s] = t.channel === "email" ? rows(await sql`SELECT subject FROM public.bot_messages WHERE owner_id = ${owner} AND person_key = ${pk} AND subject <> '' ORDER BY created_at DESC LIMIT 1`) : [];
  const about = String(s?.subject || t.business || "your website").replace(/^(re:\s*)+/i, ""), subject = t.channel === "email" ? `Re: ${about}` : "";
  await sql`UPDATE public.bot_messages SET status = 'replaced', updated_at = now() WHERE owner_id = ${owner} AND person_key = ${pk} AND status IN ('waiting', 'approved') AND bot <> 'Sam'`;
  const [made] = rows(await sql`INSERT INTO public.bot_messages (owner_id, bot, job, channel, business, person_key, contact_id, subject, body, original_body, reason, url, status, approved_by, decided_at)
    VALUES (${owner}, 'Sam', 'reply', ${t.channel}, ${t.business}, ${pk}, ${contactId}::uuid, ${subject}, ${text}, ${text}, 'Sam wrote this himself', ${u?.url ?? ""}, 'approved', 'sam', now()) RETURNING id`);
  return { ok: true, id: String(made.id) };
}

export type NewMessage = { business: string; channel: string; to: string; subject: string; body: string };
/** Sam writes to someone new. Same rules as write(): only a stop or the main switch blocks it. */
export async function start(sql: Sql, owner: string, m: NewMessage): Promise<{ ok: true; key: string } | { ok: false; error: string }> {
  const business = m.business.trim().slice(0, 160), to = m.to.trim().slice(0, 200), text = m.body.trim().slice(0, 4000), subject = m.subject.trim().slice(0, 200), email = m.channel === "email" ? to.toLowerCase() : "";
  if (!["instagram", "facebook", "tiktok", "email"].includes(m.channel)) return { ok: false, error: "Pick where to send it." };
  if (!business) return { ok: false, error: "Add the business name." };
  if (email ? !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email) : !handleOf(to) || /\s/.test(to)) return { ok: false, error: m.channel === "email" ? "Add their email address." : "Add their username, or the link to their profile." };
  if (m.channel === "email" && !subject) return { ok: false, error: "Add a subject." };
  if (!text) return { ok: false, error: "Write the message first." };
  const bad = copyProblem(`${text}`) || copyProblem(subject); if (bad) return { ok: false, error: bad };
  if (await paused(sql, owner)) return { ok: false, error: "You stopped all sending. Turn it back on in Bots first." };
  const pk = personKey({ email, handle: email ? "" : to, business, channel: m.channel });
  const [known] = rows(await sql`SELECT contact_id FROM public.bot_events WHERE owner_id = ${owner} AND person_key = ${pk} AND contact_id IS NOT NULL LIMIT 1`);
  const contactId = known ? String(known.contact_id) : await findContact(sql, owner, { contactId: null, email, business });
  if (await isStopped(sql, owner, { personKey: pk, contactId, email, business })) return { ok: false, error: "They asked not to be contacted." };
  const same = rows(await sql`SELECT 1 FROM public.bot_messages WHERE owner_id = ${owner} AND person_key = ${pk} AND body = ${text} AND status IN ('approved', 'sending') LIMIT 1`);
  if (!same.length) {
    await sql`UPDATE public.bot_messages SET status = 'replaced', updated_at = now() WHERE owner_id = ${owner} AND person_key = ${pk} AND status IN ('waiting', 'approved') AND bot <> 'Sam'`;
    await sql`INSERT INTO public.bot_messages (owner_id, bot, job, channel, business, person_key, contact_id, subject, body, original_body, reason, url, status, approved_by, decided_at)
      VALUES (${owner}, 'Sam', ${email ? "cold_email" : "first_dm"}, ${m.channel}, ${business}, ${pk}, ${contactId}::uuid, ${email ? subject : ""}, ${text}, ${text}, 'Sam wrote this himself', ${/^https:\/\/[^\s]+$/i.test(to) ? to : ""}, 'approved', 'sam', now())`;
  }
  return { ok: true, key: contactId ?? pk };
}

/** Channels resting after a warning in the last 24 hours, and inboxes bouncing too much to keep using. */
export async function getHealth(sql: Sql, owner: string): Promise<{ channels: string[]; accounts: { account: string; why: string }[] }> {
  const [w, a] = await Promise.all([
    sql`SELECT DISTINCT channel, account FROM public.bot_events WHERE owner_id = ${owner} AND kind = 'warning' AND occurred_at > now() - interval '24 hours'`,
    sql`SELECT account, count(*) FILTER (WHERE kind = 'sent')::int AS sent, count(*) FILTER (WHERE kind = 'bounce')::int AS bounced FROM public.bot_events
      WHERE owner_id = ${owner} AND channel = 'email' AND account <> '' AND kind IN ('sent', 'bounce') AND occurred_at > now() - interval '7 days' GROUP BY account`,
  ]);
  const accounts = rows(a).filter(r => Number(r.sent) >= 40 && Number(r.bounced) / Number(r.sent) >= 0.05).map(r => ({ account: String(r.account), why: `${r.bounced} of ${r.sent} emails bounced in the last 7 days` }));
  for (const r of rows(w)) if (r.channel === "email" && r.account) accounts.push({ account: String(r.account), why: "It showed a warning in the last 24 hours" });
  return { channels: [...new Set(rows(w).filter(r => !(r.channel === "email" && r.account)).map(r => String(r.channel)))], accounts };
}

/** Hands Grok what is cleared to send. Claiming is one statement, so two bots can never pick up the same message. */
export async function claimOutbox(sql: Sql, owner: string, limit: number) {
  if (await paused(sql, owner)) return [];
  const modes = await getModes(sql, owner);
  const off = Object.keys(modes).filter(k => modes[k] === "off"), notAuto = Object.keys(modes).filter(k => modes[k] !== "auto");
  const { channels: resting } = await getHealth(sql, owner);
  // The last door. Something cleared by itself earlier goes back to Sam if it names money, or if they've opened their mockup since.
  for (const m of rows(await sql`SELECT id, job, subject, body, business, contact_id FROM public.bot_messages WHERE owner_id = ${owner} AND status = 'approved' AND approved_by = 'auto' ORDER BY decided_at LIMIT 200`)) {
    const why = autoLock(`${m.subject} ${m.body}`, String(m.job))[0] ?? (await isSelling(sql, owner, String(m.business), m.contact_id ? String(m.contact_id) : null) ? "They've seen their mockup" : "");
    if (why) await sql`UPDATE public.bot_messages SET status = 'waiting', approved_by = '', decided_at = NULL, reason = ${`${why}, so you OK it first`}, updated_at = now() WHERE id = ${String(m.id)}::uuid AND owner_id = ${owner} AND status = 'approved' AND approved_by = 'auto'`;
  }
  // A first message whose version has died since it was cleared goes back too. The same count the send check uses.
  const cold = rows(await sql`SELECT id, channel, variant, subject FROM public.bot_messages WHERE owner_id = ${owner} AND status = 'approved' AND approved_by = 'auto' AND job IN ('cold_email', 'first_dm') AND (variant <> '' OR subject <> '') LIMIT 200`);
  if (cold.length) { const { dead } = await import("@/lib/gate-db"), gone = await dead(sql, owner); for (const m of cold) if (gone(String(m.channel), String(m.variant), String(m.subject))) await sql`UPDATE public.bot_messages SET status = 'waiting', approved_by = '', decided_at = NULL, reason = 'This version stopped: 150 people got it and nobody answered', updated_at = now() WHERE id = ${String(m.id)}::uuid AND owner_id = ${owner} AND status = 'approved'`; }
  const got = rows(await sql`UPDATE public.bot_messages m SET status = 'sending', claimed_at = now(), updated_at = now()
    WHERE m.id IN (SELECT id FROM public.bot_messages WHERE owner_id = ${owner} AND status = 'approved' AND NOT (channel = ANY (${resting}::text[])) AND (bot = 'Sam' OR NOT (job = ANY (${off}::text[])))
        AND NOT (approved_by = 'auto' AND job = ANY (${notAuto}::text[]))
        AND NOT EXISTS (SELECT 1 FROM public.bot_events e WHERE e.owner_id = ${owner} AND e.kind = 'stop' AND e.person_key = bot_messages.person_key)
        AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = ${owner} AND ((bot_messages.contact_id IS NOT NULL AND s.contact_id = bot_messages.contact_id) OR 'e:' || coalesce(s.email_normalized, '') = bot_messages.person_key))
      ORDER BY CASE WHEN job = 'reply' THEN 0 ELSE 1 END, decided_at LIMIT ${limit} FOR UPDATE SKIP LOCKED)
    RETURNING m.id, m.bot, m.job, m.channel, m.business, m.person_key, m.subject, m.body, m.url`);
  return got.map(r => ({ id: String(r.id), job: String(r.job), channel: String(r.channel), business: String(r.business), to: String(r.person_key).replace(/^[a-z_]+:/, ""), subject: String(r.subject), text: String(r.body), url: String(r.url), ...(r.bot === "Sam" ? { from: "Sam wrote this himself" } : {}) }));
}

/** Grok confirms a send (or that it failed). A send is also logged as an event, so the thread and the counts match. */
export async function confirmSent(sql: Sql, owner: string, id: string, ok: boolean, account: string, note: string) {
  if (!ok) {
    const r = rows(await sql`UPDATE public.bot_messages SET status = 'waiting', approved_by = '', claimed_at = NULL, reason = ${("Didn't send: " + (note || "no reason given")).slice(0, 300)}, updated_at = now()
      WHERE owner_id = ${owner} AND id = ${id}::uuid AND status = 'sending' AND NOT EXISTS (SELECT 1 FROM public.bot_messages x WHERE x.owner_id = ${owner} AND x.status = 'waiting' AND x.person_key = bot_messages.person_key AND x.channel = bot_messages.channel) RETURNING id`);
    if (r.length) return true;
    return rows(await sql`UPDATE public.bot_messages SET status = 'replaced', updated_at = now() WHERE owner_id = ${owner} AND id = ${id}::uuid AND status = 'sending' RETURNING id`).length > 0;
  }
  const [m] = rows(await sql`UPDATE public.bot_messages SET status = 'sent', sent_at = now(), updated_at = now() WHERE owner_id = ${owner} AND id = ${id}::uuid AND status = 'sending' RETURNING *`);
  if (!m) return false;
  await sql`INSERT INTO public.bot_events (owner_id, bot, kind, channel, account, business, person_key, contact_id, body, url, variant, subject, event_key)
    VALUES (${owner}, ${m.bot}, ${m.channel === "facebook_group" ? "post" : "sent"}, ${m.channel}, ${account}, ${m.business}, ${m.person_key}, ${m.contact_id}::uuid, ${m.body}, ${m.url}, ${m.variant}, ${m.subject}, ${"message:" + id}) ON CONFLICT (owner_id, event_key) DO NOTHING`;
  return true;
}

/** Everyone the bots have talked to, one row per person: who needs Sam first, then newest. */
export async function listThreads(sql: Sql, owner: string, tab: "needs" | "waiting" | "all", q: string) {
  const like = `%${q.replace(/[%_\\]/g, "")}%`;
  return rows(await sql`WITH items AS (
      SELECT coalesce(contact_id::text, person_key) AS k, contact_id, business, person_key, channel, kind, body, occurred_at AS at, handled_at, NULL::text AS status, ''::text AS job
        FROM public.bot_events WHERE owner_id = ${owner} AND person_key <> '' AND kind IN ('sent', 'reply', 'stop', 'bounce')
      UNION ALL
      SELECT coalesce(contact_id::text, person_key), contact_id, business, person_key, channel, 'draft', body, created_at, NULL, CASE WHEN status = 'sending' AND claimed_at < now() - interval '1 hour' THEN 'stuck' ELSE status END, job
        FROM public.bot_messages WHERE owner_id = ${owner} AND status IN ('waiting', 'approved', 'sending')
    ), g0 AS (
      SELECT k, max(contact_id::text) AS contact_id, max(at) AS at, (array_agg(body ORDER BY at DESC) FILTER (WHERE kind <> 'draft'))[1] AS body, (array_agg(kind ORDER BY at DESC) FILTER (WHERE kind <> 'draft'))[1] AS last_kind,
        (array_agg(body ORDER BY at DESC))[1] AS any_body, (array_agg(channel ORDER BY at DESC))[1] AS channel, (array_agg(business ORDER BY at DESC) FILTER (WHERE business <> ''))[1] AS business, (array_agg(person_key ORDER BY at DESC))[1] AS person_key,
        (array_agg(body ORDER BY at DESC) FILTER (WHERE kind = 'reply'))[1] AS said, bool_or(kind = 'reply') AS replied, coalesce(bool_or(kind = 'stop'), false) AS stopped, coalesce(bool_or(status = 'waiting'), false) AS draft, coalesce(bool_or(status = 'stuck'), false) AS stuck,
        coalesce(max(at) FILTER (WHERE kind = 'reply' AND handled_at IS NULL) > coalesce(max(at) FILTER (WHERE kind = 'sent'), '-infinity'), false)
          AND NOT coalesce(bool_or(status IN ('approved', 'sending')), false) AS unanswered
      FROM items GROUP BY k
    ), g AS (
      -- A stop holds however it was recorded: in a conversation, or on the do-not-contact list.
      SELECT g0.k, g0.contact_id, g0.at, g0.body, g0.last_kind, g0.any_body, g0.channel, g0.business, g0.person_key, g0.said, g0.replied, g0.draft, g0.stuck, g0.unanswered,
        (g0.stopped OR EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = ${owner} AND s.contact_id::text = g0.contact_id)) AS stopped FROM g0
    ), t AS (
      SELECT g.*, ((draft OR stuck OR unanswered) AND NOT g.stopped) AS needs, coalesce(nullif(g.business, ''), nullif(c.company, ''), nullif(trim(concat_ws(' ', c.first_name, c.last_name)), ''), regexp_replace(g.person_key, '^[a-z_]+:', '')) AS name,
        (SELECT w.stage FROM public.website_leads w WHERE w.owner_id = ${owner} AND w.contact_id::text = g.contact_id ORDER BY w.updated_at DESC LIMIT 1) AS stage
      FROM g LEFT JOIN public.contacts c ON c.id::text = g.contact_id AND c.owner_id = ${owner}
    )
    SELECT *, count(*) FILTER (WHERE needs) OVER ()::int AS needs_total FROM t
    WHERE (${q} = '' OR name ILIKE ${like}) AND (${tab} = 'all' OR (${tab} = 'needs' AND needs) OR (${tab} = 'waiting' AND NOT needs AND replied AND NOT stopped))
    ORDER BY needs DESC, at DESC LIMIT 200`);
}
export async function needsCount(sql: Sql, owner: string): Promise<number> { const r = await listThreads(sql, owner, "needs", ""); return r.length ? Number(r[0].needs_total) : 0; }

export async function getThread(sql: Sql, owner: string, key: string) {
  const [events, messages] = await Promise.all([
    sql`SELECT id, kind, channel, account, body, url, business, person_key, contact_id, occurred_at AS at FROM (SELECT * FROM public.bot_events WHERE owner_id = ${owner} AND coalesce(contact_id::text, person_key) = ${key} ORDER BY occurred_at DESC LIMIT 100) e ORDER BY at`,
    sql`SELECT id, bot, job, channel, subject, body, reason, url, status, coalesce(status = 'sending' AND claimed_at < now() - interval '1 hour', false) AS stuck, business, person_key, contact_id, created_at AS at FROM public.bot_messages WHERE owner_id = ${owner} AND coalesce(contact_id::text, person_key) = ${key} AND status IN ('waiting', 'approved', 'sending') ORDER BY created_at`,
  ]);
  return { events: rows(events), messages: rows(messages) };
}
export async function markHandled(sql: Sql, owner: string, key: string) {
  await sql`UPDATE public.bot_events SET handled_at = now() WHERE owner_id = ${owner} AND kind = 'reply' AND handled_at IS NULL AND coalesce(contact_id::text, person_key) = ${key}`;
}

const plain = (r: Row): Row => ({ ...r, title: plainTitle(String(r.title ?? "")), note: r.note ? plainNote(String(r.note)) : "" });
/** One day, mark by mark: everything that went out or came in, and every report a bot made. Mountain time. */
export async function botDay(sql: Sql, owner: string, day: string) {
  const [marks, runs] = await Promise.all([
    sql`SELECT kind, channel, business, coalesce(contact_id::text, person_key) AS k, left(body, 160) AS body, occurred_at AS at, (extract(epoch FROM (occurred_at AT TIME ZONE 'America/Denver') - ${day}::date) / 60)::int AS min FROM public.bot_events
      WHERE owner_id = ${owner} AND kind IN ('sent', 'reply', 'post', 'warning', 'bounce', 'stop') AND (occurred_at AT TIME ZONE 'America/Denver')::date = ${day}::date ORDER BY occurred_at LIMIT 1500`,
    sql`SELECT regexp_replace(agent_name, '^Grok:\\s*', '') AS bot, status, task_title AS title, summary AS note, created_at AS at, (extract(epoch FROM (created_at AT TIME ZONE 'America/Denver') - ${day}::date) / 60)::int AS min FROM public.agent_runs
      WHERE owner_id = ${owner} AND agent_name LIKE 'Grok:%' AND (created_at AT TIME ZONE 'America/Denver')::date = ${day}::date ORDER BY created_at LIMIT 200`,
  ]);
  return { marks: rows(marks), runs: rows(runs).map(plain) };
}

/** The numbers and feed on the Bots page, for the last seven days in Sam's time zone. */
export async function botStats(sql: Sql, owner: string) {
  const [days, accounts, feed, health] = await Promise.all([
    sql`SELECT to_char(d, 'YYYY-MM-DD') AS day, count(e.id) FILTER (WHERE e.kind = 'sent')::int AS sent, count(e.id) FILTER (WHERE e.kind = 'post')::int AS posts, count(e.id) FILTER (WHERE e.kind = 'reply')::int AS replies
      FROM generate_series((now() AT TIME ZONE 'America/Denver')::date - 6, (now() AT TIME ZONE 'America/Denver')::date, interval '1 day') d
      LEFT JOIN public.bot_events e ON e.owner_id = ${owner} AND (e.occurred_at AT TIME ZONE 'America/Denver')::date = d::date GROUP BY d ORDER BY d`,
    sql`SELECT account, channel, count(*) FILTER (WHERE kind = 'sent')::int AS sent, count(*) FILTER (WHERE kind = 'bounce')::int AS bounces FROM public.bot_events
      WHERE owner_id = ${owner} AND account <> '' AND kind IN ('sent', 'bounce') AND (occurred_at AT TIME ZONE 'America/Denver')::date = (now() AT TIME ZONE 'America/Denver')::date GROUP BY 1, 2 ORDER BY 3 DESC LIMIT 12`,
    sql`SELECT * FROM (SELECT 'warning' AS type, bot, body AS title, '' AS note, occurred_at AS at FROM public.bot_events WHERE owner_id = ${owner} AND kind = 'warning' ORDER BY occurred_at DESC LIMIT 5) w
      UNION ALL SELECT * FROM (SELECT status, regexp_replace(agent_name, '^Grok:\\s*', ''), task_title, summary, created_at FROM public.agent_runs WHERE owner_id = ${owner} AND agent_name LIKE 'Grok:%' ORDER BY created_at DESC LIMIT 12) r ORDER BY at DESC LIMIT 14`,
    getHealth(sql, owner),
  ]);
  return { days: rows(days), accounts: rows(accounts), feed: rows(feed).map(plain), health };
}
