// Database side of the newsletter. Takes the sql handle, so tests can run it on a local Postgres.
import { createHash, randomBytes } from "node:crypto";
import { personKey, type BotMessage, type Channel } from "@/lib/bots";
import type { Sql } from "@/lib/bots-db";
import { paused } from "@/lib/holds";
import { DRIPS, emailHtml, emailText, FROM_DEFAULT, fromOk, inviteDraft, isEmail, issueProblem, LISTS, STARTERS, type ListKey } from "@/lib/newsletter";
import { firstOf } from "@/lib/quiet-followups";
import { resend, ResendError, resendReady, type MailEvent } from "@/lib/resend";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], s = (v: unknown) => (v == null ? "" : String(v)), n = (v: unknown) => Number(v) || 0, iso = (v: unknown) => (v == null ? null : new Date(v instanceof Date ? v.toISOString() : String(v)).toISOString());
export const siteOrigin = () => (process.env.CINDER_PUBLIC_ORIGIN?.trim() || process.env.CINDER_APP_URL?.trim() || "https://personal-command-center-ten-ruby.vercel.app").replace(/\/$/, "");
export const unsubscribeUrl = (token: string) => `${siteOrigin()}/unsubscribe/${token}`;
export const newsletterFrom = () => process.env.NEWSLETTER_FROM?.trim() || FROM_DEFAULT;
const replyTo = () => { const r = process.env.NEWSLETTER_REPLY_TO?.trim() ?? ""; return isEmail(r) ? r : ""; };
export const isToken = (t: unknown): t is string => typeof t === "string" && /^[\w-]{32}$/.test(t);

/** The four lists, the four starter issues and the drip emails. Runs on every load and adds only what's missing, so nothing he edits is ever put back. */
export async function ensureNewsletter(sql: Sql, owner: string): Promise<void> {
  const have = rows(await sql`SELECT (SELECT count(*) FROM public.newsletter_lists WHERE owner_id = ${owner})::int AS lists, (SELECT count(*) FROM public.newsletter_issues WHERE owner_id = ${owner} AND seed_key IS NOT NULL)::int AS issues, (SELECT count(*) FROM public.newsletter_drip_steps WHERE owner_id = ${owner})::int AS drips`)[0];
  if (n(have?.lists) >= LISTS.length && n(have?.issues) >= STARTERS.length && n(have?.drips) >= DRIPS.length) return;
  for (const l of LISTS) await sql`INSERT INTO public.newsletter_lists (owner_id, key, name, about, can_broadcast) VALUES (${owner}, ${l.key}, ${l.name}, ${l.about}, ${l.can}) ON CONFLICT (owner_id, key) DO NOTHING`;
  for (const i of STARTERS) await sql`INSERT INTO public.newsletter_issues (owner_id, list_id, seed_key, title, subject, preview, body) SELECT ${owner}, id, ${i.key}, ${i.title}, ${i.subject}, ${i.preview}, ${i.body} FROM public.newsletter_lists WHERE owner_id = ${owner} AND key = 'weekly_ai' ON CONFLICT (owner_id, seed_key) DO NOTHING`;
  for (const d of DRIPS) await sql`INSERT INTO public.newsletter_drip_steps (owner_id, list_id, step, delay_days, subject, body) SELECT ${owner}, id, ${d.step}, ${d.days}, ${d.subject}, ${d.body} FROM public.newsletter_lists WHERE owner_id = ${owner} AND key = ${d.list} ON CONFLICT (list_id, step) DO NOTHING`;
}
const event = (sql: Sql, owner: string, id: string, kind: string, x: { sub?: string | null; issue?: string | null; drip?: string | null; detail?: string; at?: string }) =>
  sql`INSERT INTO public.newsletter_events (owner_id, event_id, kind, subscriber_id, issue_id, drip_step_id, detail, occurred_at) VALUES (${owner}, ${id}, ${kind}, ${x.sub ?? null}::uuid, ${x.issue ?? null}::uuid, ${x.drip ?? null}::uuid, ${x.detail ?? ""}, ${x.at ?? new Date().toISOString()}::timestamptz) ON CONFLICT (event_id) DO NOTHING RETURNING id`;

export type Join = { email: string; first?: string; role?: string; business?: string; contactId?: string | null; list: ListKey; source: string; consent: string };
/** Someone said yes. A bounce or a spam complaint is never undone by a form; an old unsubscribe is, because this is them asking again. */
export async function join(sql: Sql, owner: string, j: Join): Promise<{ id: string; joined: boolean } | null> {
  const email = j.email.trim().toLowerCase(); if (!isEmail(email)) return null;
  await ensureNewsletter(sql, owner);
  const [p] = rows(await sql`INSERT INTO public.newsletter_subscribers AS x (owner_id, email, first_name, contact_id, token, source, role, business_name, consent_at, consent_text) VALUES (${owner}, ${email}, ${(j.first ?? "").slice(0, 60)}, ${j.contactId ?? null}::uuid, ${randomBytes(24).toString("base64url")}, ${j.source}, ${(j.role ?? "").slice(0, 80)}, ${(j.business ?? "").slice(0, 160)}, now(), ${j.consent.slice(0, 500)})
    ON CONFLICT (owner_id, email) DO UPDATE SET contact_id = coalesce(x.contact_id, excluded.contact_id), first_name = CASE WHEN x.first_name = '' THEN excluded.first_name ELSE x.first_name END, role = CASE WHEN excluded.role = '' THEN x.role ELSE excluded.role END, business_name = CASE WHEN excluded.business_name = '' THEN x.business_name ELSE excluded.business_name END, consent_at = now(), consent_text = excluded.consent_text,
      status = CASE WHEN x.status = 'unsubscribed' THEN 'active' ELSE x.status END, left_at = CASE WHEN x.status = 'unsubscribed' THEN NULL ELSE x.left_at END, synced_at = NULL, updated_at = now() RETURNING id, status`);
  if (p.status !== "active") return { id: s(p.id), joined: false };
  await sql`INSERT INTO public.newsletter_memberships (owner_id, subscriber_id, list_id, source) SELECT ${owner}, ${s(p.id)}::uuid, id, ${j.source} FROM public.newsletter_lists WHERE owner_id = ${owner} AND key = ${j.list}
    ON CONFLICT (subscriber_id, list_id) DO UPDATE SET status = 'active', joined_at = CASE WHEN newsletter_memberships.status = 'active' THEN newsletter_memberships.joined_at ELSE now() END`;
  return { id: s(p.id), joined: true };
}

/** They're out of every list at once. Somebody we were only prospecting is left alone everywhere; a client or an open deal only loses the newsletter, and Sam is told. */
export async function leave(sql: Sql, owner: string, who: { token?: string; email?: string }, why: "unsubscribed" | "complained" | "bounced", detail = ""): Promise<{ email: string; name: string; fresh: boolean; open: boolean } | null> {
  const [p] = rows(await sql`SELECT x.id, x.email, x.status, x.first_name, coalesce(x.contact_id, (SELECT c.id FROM public.contacts c WHERE c.owner_id = x.owner_id AND lower(trim(c.email)) = x.email ORDER BY c.created_at LIMIT 1)) AS cid FROM public.newsletter_subscribers x
    WHERE x.owner_id = ${owner} AND ((${who.token ?? null}::text IS NOT NULL AND x.token = ${who.token ?? null}) OR (${who.email ?? null}::text IS NOT NULL AND x.email = ${(who.email ?? "").toLowerCase()}))`);
  if (!p) return null;
  const cid = p.cid ? s(p.cid) : null, fresh = rows(await sql`UPDATE public.newsletter_subscribers SET status = ${why}, left_at = now(), synced_at = NULL, updated_at = now() WHERE id = ${s(p.id)}::uuid AND (status = 'active' OR (status = 'unsubscribed' AND ${why}::text <> 'unsubscribed')) RETURNING id`).length > 0;
  await sql`UPDATE public.newsletter_memberships SET status = 'left' WHERE subscriber_id = ${s(p.id)}::uuid AND status <> 'left'`;
  const [c] = cid ? rows(await sql`SELECT coalesce(nullif(company, ''), first_name) AS name, (status = 'client' OR EXISTS (SELECT 1 FROM public.website_leads l WHERE l.owner_id = c.owner_id AND l.contact_id = c.id AND l.stage <> 'lost')) AS open FROM public.contacts c WHERE id = ${cid}::uuid AND owner_id = ${owner}`) : [], open = c?.open === true;
  if (cid && why === "bounced") await sql`INSERT INTO public.bot_events (owner_id, bot, kind, channel, business, person_key, contact_id, body, event_key) VALUES (${owner}, 'Newsletter', 'bounce', 'email', ${s(c?.name)}, ${personKey({ email: s(p.email) })}, ${cid}::uuid, ${detail}, ${"newsletter-bounce:" + s(p.id)}) ON CONFLICT (owner_id, event_key) DO NOTHING`;
  else if (cid && !open) {
    await sql`INSERT INTO public.contact_suppressions (owner_id, contact_id, email_normalized, reason, source) VALUES (${owner}, ${cid}::uuid, ${s(p.email)}, 'do_not_contact', ${"newsletter_" + why}) ON CONFLICT DO NOTHING`;
    await sql`UPDATE public.bot_messages SET status = 'skipped', decided_at = now(), updated_at = now() WHERE owner_id = ${owner} AND contact_id = ${cid}::uuid AND status IN ('waiting', 'approved')`;
  }
  return { email: s(p.email), name: s(c?.name) || s(p.first_name) || s(p.email), fresh, open };
}
/** The yes on an invite. The link is the person's own, so it only ever adds them. */
export async function accept(sql: Sql, owner: string, token: string): Promise<boolean> {
  const [p] = rows(await sql`SELECT id, email, status FROM public.newsletter_subscribers WHERE owner_id = ${owner} AND token = ${token}`); if (!p || p.status === "bounced" || p.status === "complained") return false;
  const r = await join(sql, owner, { email: s(p.email), list: "weekly_ai", source: "Said yes to your invite", consent: "Tapped Add me on the invite page" }); return !!r?.joined;
}

/** Only these people may be emailed from a list: signed up, still in, and not on the do-not-contact list since they said yes. */
async function audience(sql: Sql, owner: string, listId: string): Promise<Row[]> {
  return rows(await sql`SELECT x.id, x.email, x.first_name, x.token, x.synced_at FROM public.newsletter_memberships m JOIN public.newsletter_subscribers x ON x.id = m.subscriber_id JOIN public.newsletter_lists l ON l.id = m.list_id
    WHERE m.owner_id = ${owner} AND m.list_id = ${listId}::uuid AND m.status = 'active' AND x.status = 'active' AND l.can_broadcast AND x.consent_at IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions z WHERE z.owner_id = x.owner_id AND (z.email_normalized = x.email OR z.contact_id = x.contact_id) AND z.recorded_at > x.consent_at) ORDER BY m.joined_at LIMIT 2000`);
}

/** Resend keeps its own copy of each list. The free plan has room for three, which is exactly how many can be emailed. */
async function segment(sql: Sql, l: Row): Promise<string> {
  if (l.resend_segment_id) return s(l.resend_segment_id);
  // Holds each person's own unsubscribe link. It may already be there, and that's fine.
  await resend("POST", "contact-properties", { key: "unsubscribe_url", type: "string" }).catch(e => { if (!(e instanceof ResendError) || e.status === 0 || e.status === 401 || e.status === 403) throw e; });
  const name = `Cinder ${s(l.key)}`, had = ((await resend("GET", "segments")).data as Row[] | undefined)?.find(x => x.name === name), id = s(had?.id ?? (await resend("POST", "segments", { name })).id); if (!id) throw new ResendError("Resend didn't make the list.", 0);
  await sql`UPDATE public.newsletter_lists SET resend_segment_id = ${id} WHERE id = ${s(l.id)}::uuid`; return id;
}
/** Makes Resend's copy of one person match ours. */
export async function syncOne(sql: Sql, owner: string, id: string): Promise<boolean> {
  if (!resendReady()) return false;
  const [p] = rows(await sql`SELECT *, EXISTS (SELECT 1 FROM public.contact_suppressions z WHERE z.owner_id = x.owner_id AND (z.email_normalized = x.email OR z.contact_id = x.contact_id) AND z.recorded_at > coalesce(x.consent_at, '-infinity')) AS stopped FROM public.newsletter_subscribers x WHERE id = ${id}::uuid AND owner_id = ${owner}`); if (!p) return false;
  const lists = rows(await sql`SELECT l.*, coalesce(m.status = 'active', false) AS on FROM public.newsletter_lists l LEFT JOIN public.newsletter_memberships m ON m.list_id = l.id AND m.subscriber_id = ${id}::uuid WHERE l.owner_id = ${owner} AND l.can_broadcast`), live = p.status === "active" && p.stopped !== true && p.consent_at != null && lists.some(l => l.on), who = `contacts/${encodeURIComponent(s(p.email))}`;
  try {
    if (!live) await resend("PATCH", who, { unsubscribed: true }).catch(e => { if (!(e instanceof ResendError && e.status === 404)) throw e; }); // never there, so nothing to stop
    else {
      const body = { first_name: s(p.first_name), unsubscribed: false, properties: { unsubscribe_url: unsubscribeUrl(s(p.token)) } }, want = []; for (const l of lists) if (l.on) want.push(await segment(sql, l));
      try { await resend("PATCH", who, body); } catch (e) { if (!(e instanceof ResendError && e.status === 404)) throw e; await resend("POST", "contacts", { email: s(p.email), ...body }); }
      for (const g of want) await resend("POST", `${who}/segments/${g}`);
      for (const l of lists) if (!l.on && l.resend_segment_id) await resend("DELETE", `${who}/segments/${s(l.resend_segment_id)}`).catch(e => { if (!(e instanceof ResendError && e.status === 404)) throw e; });
    }
    // Only if nothing changed while Resend was answering.
    await sql`UPDATE public.newsletter_subscribers SET synced_at = now(), sync_error = '' WHERE id = ${id}::uuid AND date_trunc('milliseconds', updated_at) = ${iso(p.updated_at)}::timestamptz`; return true;
  } catch (e) { await sql`UPDATE public.newsletter_subscribers SET sync_error = ${(e instanceof Error ? e.message : "Resend didn't take it").slice(0, 200)} WHERE id = ${id}::uuid`; return false; }
}
/** People leaving go first: that's the one that matters if there isn't time for everyone. */
export async function syncWaiting(sql: Sql, owner: string, max = 60): Promise<{ done: number; failed: number; left: number }> {
  if (!resendReady()) return { done: 0, failed: 0, left: 0 };
  const w = rows(await sql`SELECT x.id FROM public.newsletter_subscribers x WHERE x.owner_id = ${owner} AND x.synced_at IS NULL AND (x.status <> 'active' OR EXISTS (SELECT 1 FROM public.newsletter_memberships m JOIN public.newsletter_lists l ON l.id = m.list_id WHERE m.subscriber_id = x.id AND m.status = 'active' AND l.can_broadcast)) ORDER BY (x.status = 'active'), x.updated_at LIMIT ${max + 1}`), out = { done: 0, failed: 0, left: Math.max(0, w.length - max) };
  for (const r of w.slice(0, max)) { if (await syncOne(sql, owner, s(r.id))) out.done++; else { out.failed++; if (out.failed >= 3) { out.left += w.length - out.done - out.failed; break; } } await new Promise(z => setTimeout(z, 220)); } // Resend takes a few calls a second
  return out;
}

export type Issue = { id: string; list: ListKey; title: string; subject: string; preview: string; body: string; status: string; scheduledAt: string | null; sentAt: string | null; people: number; error: string; testedAt: string | null; updatedAt: string };
const issue = (r: Row): Issue => ({ id: s(r.id), list: s(r.key) as ListKey, title: s(r.title), subject: s(r.subject), preview: s(r.preview), body: s(r.body), status: s(r.status), scheduledAt: iso(r.scheduled_at), sentAt: iso(r.sent_at), people: n(r.people), error: s(r.error), testedAt: iso(r.tested_at), updatedAt: iso(r.updated_at)! });
export async function getIssue(sql: Sql, owner: string, id: string): Promise<(Issue & { listId: string; broadcast: string }) | null> {
  const [r] = rows(await sql`SELECT i.*, l.key FROM public.newsletter_issues i JOIN public.newsletter_lists l ON l.id = i.list_id WHERE i.id = ${id}::uuid AND i.owner_id = ${owner}`); return r ? { ...issue(r), listId: s(r.list_id), broadcast: s(r.broadcast_id) } : null;
}
export async function saveIssue(sql: Sql, owner: string, id: string | null, m: { list: ListKey; title: string; subject: string; preview: string; body: string }): Promise<string | null> {
  const [r] = id ? rows(await sql`UPDATE public.newsletter_issues SET list_id = (SELECT id FROM public.newsletter_lists WHERE owner_id = ${owner} AND key = ${m.list}), title = ${m.title}, subject = ${m.subject}, preview = ${m.preview}, body = ${m.body}, error = '', updated_at = now() WHERE id = ${id}::uuid AND owner_id = ${owner} AND status = 'draft' RETURNING id`)
    : rows(await sql`INSERT INTO public.newsletter_issues (owner_id, list_id, title, subject, preview, body) SELECT ${owner}, id, ${m.title}, ${m.subject}, ${m.preview}, ${m.body} FROM public.newsletter_lists WHERE owner_id = ${owner} AND key = ${m.list} RETURNING id`);
  return r ? s(r.id) : null;
}
export type Done = { ok: true; say: string } | { ok: false; error: string };
const no = (error: string): Done => ({ ok: false, error });
/** One copy to Sam, exactly as it will look. It never touches a list. */
export async function sendTest(sql: Sql, owner: string, id: string, to: string, address: string): Promise<Done> {
  const i = await getIssue(sql, owner, id); if (!i) return no("That issue isn't here any more.");
  if (!to) return no("Set CINDER_ALERT_TO first, so there's an address of yours to send it to."); if (!fromOk(newsletterFrom())) return no("Newsletters only go out from cinderrevenue.com. Fix NEWSLETTER_FROM.");
  const shell = { home: siteOrigin(), address, unsubscribe: `${siteOrigin()}/unsubscribe/test` };
  try { await resend("POST", "emails", { from: newsletterFrom(), to: [to], subject: `[Test] ${i.subject || "No subject yet"}`.slice(0, 200), html: emailHtml(i, shell), text: emailText(i, shell), ...(replyTo() ? { reply_to: replyTo() } : {}) }); }
  catch (e) { return no(e instanceof Error ? e.message : "The test didn't send."); }
  await sql`UPDATE public.newsletter_issues SET tested_at = now() WHERE id = ${id}::uuid AND owner_id = ${owner}`; return { ok: true, say: `Test sent to ${to}` };
}
/** Sends an issue to its list now, or at a time. Only ever on Sam's press, and only once: the issue is claimed before Resend hears about it. */
export async function sendIssue(sql: Sql, owner: string, id: string, address: string, at: string | null): Promise<Done> {
  const i = await getIssue(sql, owner, id); if (!i) return no("That issue isn't here any more."); if (i.status !== "draft") return no("That one already went out.");
  const l = LISTS.find(x => x.key === i.list)!, bad = issueProblem(i); if (bad) return no(bad);
  if (!l.can) return no("These people never signed up, and Resend closes accounts that email people who didn't. Send this to Weekly, or let the invites bring them over.");
  if (await paused(sql, owner)) return no("You stopped all sending. Turn it back on in Bots first.");
  if (!address.trim()) return no("Add your mailing address in Settings first. Every newsletter has to show it."); if (!fromOk(newsletterFrom())) return no("Newsletters only go out from cinderrevenue.com. Fix NEWSLETTER_FROM."); if (!resendReady()) return no("Resend isn't connected. Add RESEND_API_KEY.");
  if (at && (Number.isNaN(Date.parse(at)) || Date.parse(at) < Date.now() + 60_000)) return no("Pick a time that hasn't passed.");
  const sync = await syncWaiting(sql, owner), who = await audience(sql, owner, i.listId); if (!who.length) return no(`Nobody is on ${l.name} yet.`);
  // Someone who left but is still on Resend's copy would get this. So it waits until both copies match.
  if (sync.failed || sync.left) { const [x] = rows(await sql`SELECT sync_error FROM public.newsletter_subscribers WHERE owner_id = ${owner} AND synced_at IS NULL AND sync_error <> '' LIMIT 1`); return no(sync.failed ? `Resend's copy of the list isn't up to date, so nothing went out. ${s(x?.sync_error)}` : "Still copying people over to Resend. Press it again in a minute."); }
  const [list] = rows(await sql`SELECT resend_segment_id FROM public.newsletter_lists WHERE id = ${i.listId}::uuid`);
  const mine = rows(await sql`UPDATE public.newsletter_issues SET status = 'sending', people = ${who.length}, scheduled_at = ${at}::timestamptz, error = '', updated_at = now() WHERE id = ${id}::uuid AND owner_id = ${owner} AND status = 'draft' RETURNING id`); if (!mine.length) return no("That one already went out.");
  const shell = { home: siteOrigin(), address, unsubscribe: "{{{contact.unsubscribe_url}}}", also: "{{{RESEND_UNSUBSCRIBE_URL}}}" };
  try {
    const r = await resend("POST", "broadcasts", { name: i.title || i.subject, segment_id: s(list?.resend_segment_id), from: newsletterFrom(), subject: i.subject, preview_text: i.preview, html: emailHtml(i, shell), text: emailText(i, shell), ...(replyTo() ? { reply_to: [replyTo()] } : {}), send: true, ...(at ? { scheduled_at: new Date(at).toISOString() } : {}) }, `issue-${id}-${i.updatedAt}`);
    if (!r.id) throw new ResendError("Resend didn't say whether it took it.", 0);
    await sql`UPDATE public.newsletter_issues SET status = ${at ? "scheduled" : "sent"}, sent_at = ${at ? null : new Date().toISOString()}::timestamptz, broadcast_id = ${s(r.id)}, updated_at = now() WHERE id = ${id}::uuid`;
    return { ok: true, say: at ? "Scheduled" : `Sent to ${who.length} ${who.length === 1 ? "person" : "people"}` };
  } catch (e) {
    // Refused means nothing went. No answer means nobody knows, so it can't just be sent again.
    const sure = e instanceof ResendError && e.status !== 0, why = e instanceof Error ? e.message.slice(0, 200) : "";
    await sql`UPDATE public.newsletter_issues SET status = ${sure ? "draft" : "check"}, error = ${why}, updated_at = now() WHERE id = ${id}::uuid`;
    return no(sure ? why : "Resend didn't answer, so it may have gone out. Look in Resend before you send it again.");
  }
}
/** Takes a scheduled issue back to a draft, but only once Resend has really let go of it. */
export async function unschedule(sql: Sql, owner: string, id: string): Promise<Done> {
  const i = await getIssue(sql, owner, id); if (i?.status !== "scheduled") return no("That one isn't scheduled.");
  try { await resend("POST", `broadcasts/${encodeURIComponent(i.broadcast)}/cancel`); } catch (e) { return no(`It's still scheduled. ${e instanceof Error ? e.message : ""}`); }
  await sql`UPDATE public.newsletter_issues SET status = 'draft', scheduled_at = NULL, broadcast_id = '', updated_at = now() WHERE id = ${id}::uuid AND owner_id = ${owner} AND status = 'scheduled'`; return { ok: true, say: "Back in drafts" };
}
/** Stop all sending has to stop these too: they're sitting at Resend, where our own switch can't reach. */
export async function unscheduleAll(sql: Sql, owner: string): Promise<{ stopped: number; stuck: string[] }> {
  const out = { stopped: 0, stuck: [] as string[] };
  for (const r of rows(await sql`SELECT id, title, subject FROM public.newsletter_issues WHERE owner_id = ${owner} AND status = 'scheduled' AND scheduled_at > now()`)) { if ((await unschedule(sql, owner, s(r.id))).ok) out.stopped++; else out.stuck.push(s(r.title) || s(r.subject)); }
  return out;
}

/** Puts one Resend event where it belongs. Test copies and Sam's own alerts come through the same hook, so anything that isn't a newsletter is dropped. */
export async function takeEvent(sql: Sql, owner: string, id: string, e: MailEvent): Promise<{ kept: boolean; left?: Awaited<ReturnType<typeof leave>> }> {
  const [x] = rows(await sql`SELECT (SELECT id FROM public.newsletter_subscribers WHERE owner_id = ${owner} AND email = ${e.email}) AS sub, (SELECT id FROM public.newsletter_issues WHERE owner_id = ${owner} AND ${e.broadcastId}::text <> '' AND broadcast_id = ${e.broadcastId}) AS issue,
    (SELECT id FROM public.newsletter_drip_steps WHERE owner_id = ${owner} AND id::text = ${e.dripStep}) AS drip`), sub = x?.sub ? s(x.sub) : null, ours = !!x?.issue || !!x?.drip;
  const out = e.kind === "unsubscribed" || e.kind === "complained" || (e.kind === "bounced" && e.hard);
  if (!sub || (!ours && !out)) return { kept: false };
  // An unsubscribe or a complaint names no issue, so it goes against the last one they got.
  const [last] = x?.issue || !out ? [] : rows(await sql`SELECT issue_id FROM public.newsletter_events WHERE owner_id = ${owner} AND subscriber_id = ${sub}::uuid AND issue_id IS NOT NULL ORDER BY occurred_at DESC LIMIT 1`);
  // Acted on first. If saving the event then fails, Resend sends it again and leaving twice changes nothing.
  const left = out ? await leave(sql, owner, { email: e.email }, e.kind as "unsubscribed" | "complained" | "bounced", e.detail) : null;
  if (e.kind === "unsubscribed" && !left?.fresh) return { kept: false }; // our own link already counted it
  await event(sql, owner, id, e.kind, { sub, issue: x?.issue ? s(x.issue) : last?.issue_id ? s(last.issue_id) : null, drip: x?.drip ? s(x.drip) : null, detail: e.detail, at: e.at });
  return { kept: true, left };
}
/** Our own unsubscribe page. */
export async function unsubscribe(sql: Sql, owner: string, token: string) {
  const r = await leave(sql, owner, { token }, "unsubscribed"); if (!r?.fresh) return r;
  const [p] = rows(await sql`SELECT x.id, (SELECT e.issue_id FROM public.newsletter_events e WHERE e.subscriber_id = x.id AND e.issue_id IS NOT NULL ORDER BY e.occurred_at DESC LIMIT 1) AS issue FROM public.newsletter_subscribers x WHERE x.owner_id = ${owner} AND x.token = ${token}`);
  await event(sql, owner, "unsub:" + createHash("sha256").update(token + Date.now()).digest("hex").slice(0, 24), "unsubscribed", { sub: s(p.id), issue: p.issue ? s(p.issue) : null, detail: "Our unsubscribe page" }); return r;
}

/** Everyone who paid or saved a card is on the clients list. */
export async function addClients(sql: Sql, owner: string): Promise<number> {
  const c = rows(await sql`SELECT DISTINCT ON (lower(trim(coalesce(nullif(l.email, ''), c.email)))) lower(trim(coalesce(nullif(l.email, ''), c.email))) AS email, l.contact_id, l.name, l.company, coalesce(l.signed_at, l.paid_at, now()) AS at FROM public.website_leads l LEFT JOIN public.contacts c ON c.id = l.contact_id AND c.owner_id = l.owner_id
    WHERE l.owner_id = ${owner} AND l.stage <> 'lost' AND (l.stage IN ('paid', 'live') OR l.card_on_file_at IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM public.newsletter_subscribers x WHERE x.owner_id = l.owner_id AND x.email = lower(trim(coalesce(nullif(l.email, ''), c.email))) AND (x.status <> 'active' OR EXISTS (SELECT 1 FROM public.newsletter_memberships m JOIN public.newsletter_lists k ON k.id = m.list_id WHERE m.subscriber_id = x.id AND k.key = 'clients'))) LIMIT 200`);
  let k = 0; for (const x of c) if (isEmail(s(x.email)) && (await join(sql, owner, { email: s(x.email), first: firstOf(s(x.name), s(x.company)), contactId: x.contact_id ? s(x.contact_id) : null, list: "clients", source: "Client", consent: "Client of Cinder" }))?.joined) k++;
  return k;
}

type Save = (sql: Sql, owner: string, m: BotMessage, opts: { wait: true }) => Promise<{ ok: true; id: string } | { ok: false; error: string }>;
export const RECYCLE_DAYS = 45;
/** Prospects nothing has happened with for 45 days. They go on Cold nurture, and an invite to the weekly waits for Sam. They are never emailed from a list until they say yes. */
export async function recycle(sql: Sql, owner: string, save: Save, max = 5): Promise<{ invited: string[]; skipped: { who: string; why: string }[] }> {
  const out = { invited: [] as string[], skipped: [] as { who: string; why: string }[] }; await ensureNewsletter(sql, owner); if (await paused(sql, owner)) return out;
  const c = rows(await sql`SELECT c.id, lower(trim(c.email)) AS email, c.first_name, c.company, t.channel, t.person_key, t.url FROM public.contacts c
    CROSS JOIN LATERAL (SELECT max(at) AS at FROM (SELECT max(e.occurred_at) AS at FROM public.bot_events e WHERE e.owner_id = c.owner_id AND e.contact_id = c.id AND e.kind IN ('sent', 'reply') UNION ALL SELECT max(a.occurred_at) FROM public.contact_activities a WHERE a.owner_id = c.owner_id AND a.contact_id = c.id) z) q
    LEFT JOIN LATERAL (SELECT CASE WHEN e.channel = 'facebook_group' THEN 'facebook' ELSE e.channel END AS channel, e.person_key, e.url FROM public.bot_events e WHERE e.owner_id = c.owner_id AND e.contact_id = c.id AND e.kind IN ('sent', 'reply') AND e.person_key <> '' AND e.person_key NOT LIKE 'b:%' AND e.channel IN ('email', 'instagram', 'facebook', 'tiktok') ORDER BY (e.kind = 'reply') DESC, e.occurred_at DESC LIMIT 1) t ON true
    WHERE c.owner_id = ${owner} AND q.at < now() - make_interval(days => ${RECYCLE_DAYS}::int) AND trim(coalesce(c.email, '')) <> '' AND c.status <> 'client' AND (c.follow_up_at IS NULL OR c.follow_up_at < (now() AT TIME ZONE 'America/Denver')::date - 14)
      AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions z WHERE z.owner_id = c.owner_id AND (z.contact_id = c.id OR z.email_normalized = lower(trim(c.email))))
      AND NOT EXISTS (SELECT 1 FROM public.bot_holds h WHERE h.owner_id = c.owner_id AND h.released_at IS NULL AND (h.contact_id = c.id OR h.name_key = trim(regexp_replace(regexp_replace(replace(lower(c.company), '&', 'and'), '[''’]', '', 'g'), '[^a-z0-9]+', ' ', 'g'))))
      AND NOT EXISTS (SELECT 1 FROM public.bot_events e WHERE e.owner_id = c.owner_id AND e.contact_id = c.id AND (e.kind IN ('stop', 'bounce') OR e.mood IN ('no', 'confused')))
      AND NOT EXISTS (SELECT 1 FROM public.contact_activities a WHERE a.owner_id = c.owner_id AND a.contact_id = c.id AND (a.outcome IN ('do_not_contact', 'not_interested', 'wrong_contact', 'wrong_number') OR a.notes LIKE 'Email bounced%'))
      AND NOT EXISTS (SELECT 1 FROM public.website_leads l WHERE l.owner_id = c.owner_id AND l.contact_id = c.id AND l.stage NOT IN ('lost', 'sent'))
      AND NOT EXISTS (SELECT 1 FROM public.newsletter_subscribers x WHERE x.owner_id = c.owner_id AND x.email = lower(trim(c.email)) AND (x.status <> 'active' OR EXISTS (SELECT 1 FROM public.newsletter_memberships m JOIN public.newsletter_lists l ON l.id = m.list_id WHERE m.subscriber_id = x.id AND l.key <> 'cold_nurture')))
      AND NOT EXISTS (SELECT 1 FROM public.bot_messages m WHERE m.owner_id = c.owner_id AND m.contact_id = c.id AND m.status IN ('waiting', 'approved', 'sending'))
    ORDER BY (t.person_key IS NOT NULL) DESC, q.at DESC LIMIT ${max}`);
  for (const x of c) {
    const email = s(x.email), who = s(x.company) || s(x.first_name) || email; if (!isEmail(email)) continue;
    // Saved first, and only once per address, so nobody is ever invited twice.
    const [p] = rows(await sql`INSERT INTO public.newsletter_subscribers (owner_id, email, first_name, contact_id, token, source) VALUES (${owner}, ${email}, ${firstOf(s(x.first_name), who)}, ${s(x.id)}::uuid, ${randomBytes(24).toString("base64url")}, ${`Quiet for ${RECYCLE_DAYS} days`}) ON CONFLICT (owner_id, email) DO UPDATE SET source = excluded.source, updated_at = now() RETURNING id, token, first_name`); if (!p) continue;
    if (!rows(await sql`INSERT INTO public.newsletter_memberships (owner_id, subscriber_id, list_id, status, source) SELECT ${owner}, ${s(p.id)}::uuid, id, 'invited', ${`Quiet for ${RECYCLE_DAYS} days`} FROM public.newsletter_lists WHERE owner_id = ${owner} AND key = 'weekly_ai' ON CONFLICT DO NOTHING RETURNING id`).length) continue;
    await sql`INSERT INTO public.newsletter_memberships (owner_id, subscriber_id, list_id, status, source) SELECT ${owner}, ${s(p.id)}::uuid, id, 'active', ${`Quiet for ${RECYCLE_DAYS} days`} FROM public.newsletter_lists WHERE owner_id = ${owner} AND key = 'cold_nurture' ON CONFLICT DO NOTHING`;
    const talk = !!x.person_key, d = inviteDraft({ first: s(p.first_name), link: `${siteOrigin()}/subscribe/${s(p.token)}` }), ch = (talk ? s(x.channel) : "email") as Channel;
    const r = await save(sql, owner, { bot: "Cinder", job: "follow_up", channel: ch, business: who, email, personKey: talk ? s(x.person_key) : personKey({ email }), contactId: s(x.id), subject: ch === "email" ? d.subject : "", body: d.body, reason: `Quiet for ${RECYCLE_DAYS} days. An invite to your weekly email`, url: s(x.url), variant: "" }, { wait: true }).catch(e => ({ ok: false as const, error: e instanceof Error ? e.message.slice(0, 160) : "Couldn't save it." }));
    if (r.ok) { out.invited.push(who); await event(sql, owner, "invite:" + s(p.id), "invited", { sub: s(p.id) }); } else out.skipped.push({ who, why: r.error });
  }
  return out;
}

/** The emails that follow someone joining. Off until Sam turns a step on, and only for people who joined after that. Stops when they book. */
export async function runDrips(sql: Sql, owner: string, address: string, max = 40): Promise<{ sent: number; failed: number }> {
  const out = { sent: 0, failed: 0 }; if (!resendReady() || !address.trim() || !fromOk(newsletterFrom()) || await paused(sql, owner)) return out;
  // One email a day at most, in order. A step he hasn't turned on is skipped over, not waited for.
  const due = rows(await sql`SELECT DISTINCT ON (x.id) x.id, x.email, x.first_name, x.token, d.id AS drip, d.subject, d.body FROM public.newsletter_drip_steps d JOIN public.newsletter_lists l ON l.id = d.list_id AND l.can_broadcast JOIN public.newsletter_memberships m ON m.list_id = d.list_id AND m.status = 'active' JOIN public.newsletter_subscribers x ON x.id = m.subscriber_id AND x.status = 'active' AND x.consent_at IS NOT NULL
    WHERE d.owner_id = ${owner} AND d.enabled_at IS NOT NULL AND m.joined_at >= d.enabled_at AND m.joined_at + make_interval(days => d.delay_days) <= now() AND m.joined_at + make_interval(days => d.delay_days + 7) > now()
      AND NOT EXISTS (SELECT 1 FROM public.newsletter_events e WHERE e.event_id = 'drip:' || d.id || ':' || x.id) AND NOT EXISTS (SELECT 1 FROM public.newsletter_events e WHERE e.subscriber_id = x.id AND e.kind = 'sent' AND e.occurred_at > now() - interval '20 hours')
      AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions z WHERE z.owner_id = x.owner_id AND (z.email_normalized = x.email OR z.contact_id = x.contact_id) AND z.recorded_at > x.consent_at)
      AND NOT EXISTS (SELECT 1 FROM public.bot_holds h WHERE h.owner_id = x.owner_id AND h.released_at IS NULL AND h.contact_id = x.contact_id)
      AND NOT EXISTS (SELECT 1 FROM public.calendar_events v WHERE v.owner_id = x.owner_id AND v.contact_id = x.contact_id AND v.status <> 'cancelled' AND v.created_at >= m.joined_at)
    ORDER BY x.id, d.step LIMIT ${max}`);
  for (const p of due) {
    const key = `drip:${s(p.drip)}:${s(p.id)}`, m = { subject: s(p.subject), preview: "", body: s(p.body) }; if (issueProblem(m)) continue;
    if (!rows(await event(sql, owner, key, "sent", { sub: s(p.id), drip: s(p.drip) })).length) continue; // claimed first, so two runs can't send it twice
    const url = unsubscribeUrl(s(p.token)), shell = { home: siteOrigin(), address, unsubscribe: url };
    try { await resend("POST", "emails", { from: newsletterFrom(), to: [s(p.email)], subject: m.subject, html: emailHtml(m, shell), text: emailText(m, shell), ...(replyTo() ? { reply_to: replyTo() } : {}), headers: { "List-Unsubscribe": `<${url}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }, tags: [{ name: "drip", value: s(p.drip) }] }, key); out.sent++; }
    catch (e) { out.failed++; if (e instanceof ResendError && e.status !== 0) await sql`DELETE FROM public.newsletter_events WHERE event_id = ${key}`; if (out.failed >= 3) break; }
  }
  return out;
}

/** Everything the page shows. */
export async function loadNewsletter(sql: Sql, owner: string) {
  await ensureNewsletter(sql, owner);
  await sql`UPDATE public.newsletter_issues SET status = 'sent', sent_at = scheduled_at WHERE owner_id = ${owner} AND status = 'scheduled' AND scheduled_at <= now()`;
  // A send that died halfway. Nobody knows if it went, so it asks instead of offering Send again.
  await sql`UPDATE public.newsletter_issues SET status = 'check', error = 'This stopped halfway' WHERE owner_id = ${owner} AND status = 'sending' AND updated_at < now() - interval '5 minutes'`;
  const [lists, issues, people, drips, stats, week, off] = await Promise.all([
    sql`SELECT l.key, l.name, l.about, l.can_broadcast, count(*) FILTER (WHERE m.status = 'active' AND x.status = 'active')::int AS people, count(*) FILTER (WHERE m.status = 'invited' AND x.status = 'active')::int AS invited, count(*) FILTER (WHERE m.status = 'active' AND x.status = 'active' AND m.joined_at > now() - interval '7 days')::int AS fresh
      FROM public.newsletter_lists l LEFT JOIN public.newsletter_memberships m ON m.list_id = l.id LEFT JOIN public.newsletter_subscribers x ON x.id = m.subscriber_id WHERE l.owner_id = ${owner} GROUP BY l.id`,
    sql`SELECT i.*, l.key FROM public.newsletter_issues i JOIN public.newsletter_lists l ON l.id = i.list_id WHERE i.owner_id = ${owner} ORDER BY (i.status IN ('sent')), i.scheduled_at NULLS LAST, coalesce(i.sent_at, '-infinity') DESC, i.created_at, i.seed_key LIMIT 200`,
    sql`SELECT x.id, x.email, x.first_name, x.contact_id, x.status, x.source, x.sync_error, x.created_at, coalesce(nullif(c.company, ''), '') AS company, coalesce((SELECT json_agg(json_build_object('key', l.key, 'status', m.status)) FROM public.newsletter_memberships m JOIN public.newsletter_lists l ON l.id = m.list_id WHERE m.subscriber_id = x.id AND m.status <> 'left'), '[]') AS lists
      FROM public.newsletter_subscribers x LEFT JOIN public.contacts c ON c.id = x.contact_id AND c.owner_id = x.owner_id WHERE x.owner_id = ${owner} ORDER BY x.created_at DESC LIMIT 500`,
    sql`SELECT d.id, l.key, d.step, d.delay_days, d.subject, d.body, d.enabled_at, (SELECT count(*)::int FROM public.newsletter_events e WHERE e.drip_step_id = d.id AND e.kind = 'sent') AS sent FROM public.newsletter_drip_steps d JOIN public.newsletter_lists l ON l.id = d.list_id WHERE d.owner_id = ${owner} ORDER BY l.key, d.step`,
    sql`SELECT issue_id, kind, count(DISTINCT subscriber_id)::int AS k FROM public.newsletter_events WHERE owner_id = ${owner} AND issue_id IS NOT NULL GROUP BY 1, 2`,
    sql`SELECT count(*) FILTER (WHERE status = 'active' AND consent_at IS NOT NULL)::int AS active, count(*) FILTER (WHERE consent_at > now() - interval '30 days' AND status = 'active')::int AS joined, count(*) FILTER (WHERE left_at > now() - interval '30 days')::int AS gone, count(*)::int AS total FROM public.newsletter_subscribers WHERE owner_id = ${owner}`,
    paused(sql, owner)]);
  const by: Record<string, Record<string, number>> = {}; for (const r of rows(stats)) (by[s(r.issue_id)] ??= {})[s(r.kind)] = n(r.k);
  return { lists: LISTS.map(l => { const r = rows(lists).find(x => x.key === l.key); return { ...l, people: n(r?.people), invited: n(r?.invited), fresh: n(r?.fresh) }; }), issues: rows(issues).map(r => ({ ...issue(r), stats: by[s(r.id)] ?? {} })),
    people: rows(people).map(r => ({ id: s(r.id), email: s(r.email), name: s(r.company) || s(r.first_name), contactId: r.contact_id ? s(r.contact_id) : null, status: s(r.status), source: s(r.source), error: s(r.sync_error), at: iso(r.created_at)!, lists: (typeof r.lists === "string" ? JSON.parse(r.lists) : r.lists) as { key: ListKey; status: string }[] })),
    drips: rows(drips).map(r => ({ id: s(r.id), list: s(r.key) as ListKey, step: n(r.step), days: n(r.delay_days), subject: s(r.subject), body: s(r.body), on: !!r.enabled_at, sent: n(r.sent) })), totals: { active: n(rows(week)[0]?.active), joined: n(rows(week)[0]?.joined), gone: n(rows(week)[0]?.gone), all: n(rows(week)[0]?.total) }, stopped: off };
}
export type NewsletterData = Awaited<ReturnType<typeof loadNewsletter>>;
