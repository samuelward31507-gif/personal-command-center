// Database side of looking after website clients. Takes the sql handle, so tests can run it on a local Postgres. Nothing here can send: reminders and reports are drafts in Sam's queue.
import type { Channel, BotMessage } from "@/lib/bots";
import { personKey } from "@/lib/bots";
import { saveMessage, type Sql } from "@/lib/bots-db";
import { arrival, asksForChange, assetsOf, autoLaunch, churnOf, launchItems, launchProblem, listed, missingOf, nudgeDue, nudgeText, reportText, siteProblem, slaOf, type Asset, type Clock, type LaunchItem, type LaunchKey, type Month, type Nudge, type Source } from "@/lib/client-care";
import type { Setup } from "@/lib/client-site";
import { onContact } from "@/lib/flows-db";
import { siteOrigin } from "@/lib/newsletter-db";
import { sendAlert } from "@/lib/notify";
import { firstOf } from "@/lib/quiet-followups";
import { probe } from "@/lib/site-probe";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], s = (v: unknown) => (v == null ? "" : String(v)), n = (v: unknown) => Number(v) || 0, iso = (v: unknown) => (v == null ? null : new Date(v instanceof Date ? v.toISOString() : String(v)).toISOString()), TZ = "America/Denver";

/** How to reach a client: the channel they last talked on, else email. "" when there's neither. */
export async function reach(sql: Sql, owner: string, contactId: string): Promise<{ first: string; business: string; email: string; channel: Channel; key: string; url: string } | null> {
  const [c] = rows(await sql`SELECT c.first_name, c.company, lower(trim(coalesce(c.email, ''))) AS email, t.channel, t.person_key, t.url FROM public.contacts c LEFT JOIN LATERAL (SELECT CASE WHEN e.channel = 'facebook_group' THEN 'facebook' ELSE e.channel END AS channel, e.person_key, e.url FROM public.bot_events e WHERE e.owner_id = c.owner_id AND e.contact_id = c.id AND e.kind IN ('sent', 'reply') AND e.person_key <> '' AND e.person_key NOT LIKE 'b:%' AND e.channel NOT IN ('linkedin', 'other') ORDER BY (e.kind = 'reply') DESC, e.occurred_at DESC LIMIT 1) t ON true WHERE c.id = ${contactId}::uuid AND c.owner_id = ${owner}`);
  if (!c) return null; const business = s(c.company), talk = !!c.person_key; return { first: firstOf(s(c.first_name), business), business, email: s(c.email), channel: (talk ? s(c.channel) : "email") as Channel, key: talk ? s(c.person_key) : personKey({ email: s(c.email) }), url: s(c.url) };
}
/** Always waits for Sam. A hold, a stop or another draft already waiting turns it away. */
export const queue = async (sql: Sql, owner: string, contactId: string, m: { business: string; subject: string; body: string; reason: string }) => {
  const r = await reach(sql, owner, contactId); if (!r?.key) return { ok: false as const, none: true, error: "There's no email or DM for them" };
  const x = await saveMessage(sql, owner, { bot: "Cinder", job: "follow_up", channel: r.channel, business: r.business || m.business, email: r.email, personKey: r.key, contactId, subject: r.channel === "email" ? m.subject : "", body: m.body, reason: m.reason, url: r.url, variant: "" } as BotMessage, { wait: true }); return x.ok ? { ok: true as const, id: x.id } : { ok: false as const, none: false, error: x.error };
};
export async function notice(sql: Sql, owner: string, siteId: string, kind: string, title: string, detail: string): Promise<void> { await sql`INSERT INTO public.client_notices (owner_id, site_id, kind, title, detail) VALUES (${owner}, ${siteId}::uuid, ${kind}, ${title}, ${detail})`; }

// ---- what they send
type Build = { siteId: string; leadId: string; contactId: string | null; name: string; cover: string; token: string; url: string; started: string; opened: string | null; finished: string | null; approved: string | null; reviewAsked: string | null; setup: Setup; files: { kind: string }[]; nudges: { step: Nudge; status: string; at: string }[] };
async function building(sql: Sql, owner: string, leadId: string | null = null): Promise<Build[]> {
  return rows(await sql`SELECT k.id, k.lead_id, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name, l.mockup_cover, k.token, k.site_url, k.created_at, k.opened_at, k.setup_done_at, k.approved_at, k.review_asked_at, k.setup, (SELECT coalesce(json_agg(json_build_object('kind', f.kind)), '[]') FROM public.client_site_files f WHERE f.site_id = k.id AND f.removed_at IS NULL AND f.kind <> 'edit') AS files,
      (SELECT coalesce(json_agg(json_build_object('step', g.step, 'status', g.status, 'at', g.at)), '[]') FROM public.client_nudges g WHERE g.site_id = k.id) AS nudges
    FROM public.client_sites k JOIN public.website_leads l ON l.id = k.lead_id AND l.owner_id = k.owner_id WHERE k.owner_id = ${owner} AND l.stage NOT IN ('lost', 'live') AND (l.stage = 'paid' OR l.card_on_file_at IS NOT NULL) AND (${leadId}::uuid IS NOT NULL OR k.onboard_sent_at IS NULL OR k.onboard_done_at IS NOT NULL) AND (${leadId}::uuid IS NULL OR l.id = ${leadId}::uuid) ORDER BY k.created_at LIMIT 200`)
    .map(r => ({ siteId: s(r.id), leadId: s(r.lead_id), contactId: r.contact_id ? s(r.contact_id) : null, name: s(r.name), cover: s(r.mockup_cover), token: s(r.token), url: s(r.site_url), started: iso(r.created_at)!, opened: iso(r.opened_at), finished: iso(r.setup_done_at), approved: iso(r.approved_at), reviewAsked: iso(r.review_asked_at), setup: (r.setup ?? {}) as Setup, files: r.files as Build["files"], nudges: r.nudges as Build["nudges"] }));
}
/** Drafts the 24 and 72 hour reminders for anyone still missing something. One row per client per step, claimed first, so two runs can't write it twice. */
export async function runNudges(sql: Sql, owner: string, now = new Date()): Promise<{ drafted: string[]; skipped: { name: string; why: string }[] }> {
  const out: Awaited<ReturnType<typeof runNudges>> = { drafted: [], skipped: [] };
  for (const b of await building(sql, owner)) {
    const missing = missingOf(assetsOf(b.setup, b.files)), step = nudgeDue(b.started, b.nudges.map(x => x.step), now); if (!missing.length || !step || !b.contactId) continue;
    const got = rows(await sql`INSERT INTO public.client_nudges (owner_id, site_id, step, missing) VALUES (${owner}, ${b.siteId}::uuid, ${step}, ${missing.map(m => m.key)}) ON CONFLICT (site_id, step) DO NOTHING RETURNING id`); if (!got.length) continue;
    const r = await reach(sql, owner, b.contactId), body = nudgeText(step, { first: r?.first ?? "", business: b.name, missing, url: `${siteOrigin()}/my/${b.token}` }), q = await queue(sql, owner, b.contactId, { business: b.name, subject: `A couple of things for the ${b.name} site`, body, reason: `They still owe you ${listed(missing.map(m => m.ask.replace(/^your /, "their ")))}` });
    if (q.ok) { await sql`UPDATE public.client_nudges SET status = 'queued', message_id = ${q.id}::uuid WHERE id = ${s(got[0].id)}::uuid`; out.drafted.push(b.name); continue; }
    if (q.none) { await sql`UPDATE public.client_nudges SET status = 'queued' WHERE id = ${s(got[0].id)}::uuid`; await notice(sql, owner, b.siteId, "nudge", `Text ${b.name} for ${listed(missing.map(m => m.ask.replace(/^your /, "their ")))}`, body); out.drafted.push(b.name); continue; }
    // Turned away for now. The claim comes off, so tomorrow tries again if it still fits.
    await sql`DELETE FROM public.client_nudges WHERE id = ${s(got[0].id)}::uuid AND status = 'claiming'`; out.skipped.push({ name: b.name, why: q.error });
  }
  return out;
}
/** Something came in from a client. Sam hears right away, once: more files in the next half hour update the same line instead of emailing him again. Everything asked for is here, so any reminder still waiting is dropped. */
export async function assetsArrived(sql: Sql, owner: string, siteId: string, email = true): Promise<void> {
  try {
    const [r] = rows(await sql`SELECT k.setup, k.setup_done_at, k.lead_id, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name FROM public.client_sites k JOIN public.website_leads l ON l.id = k.lead_id WHERE k.id = ${siteId}::uuid AND k.owner_id = ${owner} AND l.stage <> 'live'`); if (!r) return;
    const a = assetsOf((r.setup ?? {}) as Setup, rows(await sql`SELECT kind FROM public.client_site_files WHERE site_id = ${siteId}::uuid AND removed_at IS NULL`) as { kind: string }[]), left = missingOf(a), name = s(r.name); if (left.length === a.length) return;
    const { title, detail } = arrival(name, a);
    if (!left.length) await sql`UPDATE public.bot_messages SET status = 'replaced', updated_at = now() WHERE owner_id = ${owner} AND status = 'waiting' AND id IN (SELECT message_id FROM public.client_nudges WHERE site_id = ${siteId}::uuid AND message_id IS NOT NULL)`;
    if (rows(await sql`UPDATE public.client_notices SET title = ${title}, detail = ${detail} WHERE site_id = ${siteId}::uuid AND kind = 'assets' AND seen_at IS NULL AND at > now() - interval '30 minutes' RETURNING id`).length) return;
    if (rows(await sql`SELECT detail FROM public.client_notices WHERE site_id = ${siteId}::uuid AND kind = 'assets' ORDER BY at DESC LIMIT 1`)[0]?.detail === detail) return; // saved again with nothing new in it
    await notice(sql, owner, siteId, "assets", title, detail); if (email) await sendAlert({ subject: title, lines: [detail], link: { label: "Open them", path: r.contact_id ? `/crm/client/${s(r.contact_id)}` : "/crm/client-success" } });
  } catch (e) { console.error("Client files notice failed", e instanceof Error ? e.message.slice(0, 200) : e); }
}
export const seenNotice = async (sql: Sql, owner: string, id: string) => rows(await sql`UPDATE public.client_notices SET seen_at = now() WHERE id = ${id}::uuid AND owner_id = ${owner} AND seen_at IS NULL RETURNING id`).length > 0;

// ---- before it goes live
export async function launchOf(sql: Sql, siteId: string): Promise<LaunchItem[]> { return launchItems(rows(await sql`SELECT item, ok, by_hand, note, at FROM public.client_launch_items WHERE site_id = ${siteId}::uuid`).map(r => ({ item: s(r.item), ok: r.ok === true, by_hand: r.by_hand === true, note: s(r.note), at: iso(r.at) }))); }
const setItem = (sql: Sql, owner: string, siteId: string, item: LaunchKey, ok: boolean, hand: boolean, note: string) => sql`INSERT INTO public.client_launch_items (site_id, item, owner_id, ok, by_hand, note) VALUES (${siteId}::uuid, ${item}, ${owner}, ${ok}, ${hand}, ${note.slice(0, 200)}) ON CONFLICT (site_id, item) DO UPDATE SET ok = excluded.ok, by_hand = excluded.by_hand, note = excluded.note, at = now()`;
export async function tick(sql: Sql, owner: string, siteId: string, item: LaunchKey, ok: boolean): Promise<void> { await setItem(sql, owner, siteId, item, ok, true, ""); }
/** Runs the checks a computer can do. A tick Sam made by hand is never undone by it. */
export async function checkLaunch(sql: Sql, owner: string, siteId: string): Promise<string> {
  const [k] = rows(await sql`SELECT site_url, track_key FROM public.client_sites WHERE id = ${siteId}::uuid AND owner_id = ${owner}`); if (!s(k?.site_url)) return "Add the site address first."; const hand = new Set((await launchOf(sql, siteId)).filter(i => i.byHand && i.ok).map(i => i.key));
  for (const x of autoLaunch(await probe(s(k.site_url), s(k.track_key)))) if (!hand.has(x.item)) await setItem(sql, owner, siteId, x.item, x.ok, false, x.note); return "";
}
/** Why this client's site can't be marked live, or "". */
export async function launchBlock(sql: Sql, owner: string, leadId: string): Promise<string> {
  const [k] = rows(await sql`SELECT id, site_url FROM public.client_sites WHERE owner_id = ${owner} AND lead_id = ${leadId}::uuid`); if (!k) return "Open their record and finish the launch checklist first."; return s(k.site_url) ? launchProblem(await launchOf(sql, s(k.id))) : "Add the site address first, then finish the launch checklist.";
}

// ---- the daily look
export type Check = { at: string; up: boolean; status: number | null; ms: number | null; ssl: string | null; form: string; problem: string };
const checkRow = (r: Row): Check => ({ at: iso(r.at)!, up: r.up === true, status: r.status_code == null ? null : n(r.status_code), ms: r.ms == null ? null : n(r.ms), ssl: iso(r.ssl_expires_at), form: s(r.form), problem: s(r.problem) });
/** Looks at every live site, or one. Sam is emailed when something breaks, not every day it stays broken. */
export async function watch(sql: Sql, owner: string, siteId: string | null = null): Promise<{ checked: number; failing: string[] }> {
  const list = rows(await sql`SELECT k.id, k.site_url, k.track_key, coalesce(nullif(l.company, ''), l.name) AS name, l.contact_id, (SELECT c.problem FROM public.client_site_checks c WHERE c.site_id = k.id ORDER BY c.at DESC LIMIT 1) AS was, (SELECT max(c.at) FROM public.client_site_checks c WHERE c.site_id = k.id) AS last FROM public.client_sites k JOIN public.website_leads l ON l.id = k.lead_id AND l.owner_id = k.owner_id
    WHERE k.owner_id = ${owner} AND l.stage = 'live' AND k.site_url <> '' AND (${siteId}::uuid IS NULL OR k.id = ${siteId}::uuid) ORDER BY last NULLS FIRST LIMIT 100`), failing: string[] = [];
  const one = async (r: Row) => {
    const p = await probe(s(r.site_url), s(r.track_key)), problem = siteProblem(p), name = s(r.name), kind = (x: string) => x.replace(/\d+/g, "").slice(0, 24), fresh = !!problem && kind(problem) !== kind(s(r.was)), told = fresh ? await sendAlert({ subject: `${name}: ${problem[0].toLowerCase()}${problem.slice(1)}`, lines: [s(r.site_url), problem + "."], link: { label: "Open Client Success", path: "/crm/client-success" } }).catch(() => false) : false;
    await sql`INSERT INTO public.client_site_checks (owner_id, site_id, url, up, status_code, ms, ssl_expires_at, form, problem, told_at) VALUES (${owner}, ${s(r.id)}::uuid, ${s(r.site_url)}, ${p.up}, ${p.status}, ${p.ms}, ${p.ssl}::timestamptz, ${p.form}, ${problem}, ${told ? new Date().toISOString() : null}::timestamptz)`; if (problem) failing.push(name);
  };
  for (let i = 0; i < list.length; i += 5) await Promise.all(list.slice(i, i + 5).map(r => one(r).catch(e => console.error("Site check failed", e instanceof Error ? e.message.slice(0, 200) : e)))); return { checked: list.length, failing };
}

// ---- one queue for every change
/** Files a change from wherever it came in. The same message is only ever filed once. */
export async function fileRequest(sql: Sql, owner: string, siteId: string, body: string, source: Source, key: string | null): Promise<string | null> {
  const [e] = rows(await sql`INSERT INTO public.client_edits (owner_id, site_id, body, counts, source, source_key) SELECT ${owner}, k.id, ${body.trim().slice(0, 2000)}, l.stage = 'live', ${source}, ${key} FROM public.client_sites k JOIN public.website_leads l ON l.id = k.lead_id WHERE k.id = ${siteId}::uuid AND k.owner_id = ${owner} ON CONFLICT (site_id, source_key) WHERE source_key IS NOT NULL DO NOTHING RETURNING id`); if (!e) return null;
  const [l] = rows(await sql`SELECT l.contact_id FROM public.client_sites k JOIN public.website_leads l ON l.id = k.lead_id WHERE k.id = ${siteId}::uuid`); await onContact(sql, owner, "change_request", l?.contact_id ? s(l.contact_id) : null, s(e.id), body.slice(0, 600)); return s(e.id);
}
const siteFor = async (sql: Sql, owner: string, contactId: string) => rows(await sql`SELECT k.id, coalesce(nullif(l.company, ''), l.name) AS name FROM public.client_sites k JOIN public.website_leads l ON l.id = k.lead_id WHERE k.owner_id = ${owner} AND l.contact_id = ${contactId}::uuid AND l.stage <> 'lost' AND (l.stage IN ('paid', 'live') OR l.card_on_file_at IS NOT NULL) ORDER BY l.updated_at DESC LIMIT 1`)[0];
/** A client wrote in. If it asks for a change, it joins the queue. Never throws. */
export async function noteRequest(sql: Sql, owner: string, contactId: string | null, text: string, source: Source, key: string): Promise<boolean> {
  if (!contactId || !asksForChange(text)) return false; try { const k = await siteFor(sql, owner, contactId); if (!k) return false; const id = await fileRequest(sql, owner, s(k.id), text, source, key); if (id) await sendAlert({ subject: `${s(k.name)} asked for a change`, lines: [text.slice(0, 600)], link: { label: "Open the queue", path: "/crm/client-success" } }); return !!id; } catch (e) { console.error("Client request not filed", e instanceof Error ? e.message.slice(0, 200) : e); return false; }
}
/** Replies the bot desk just logged, read back so each one is matched to the right contact. Older ones are history being filled in. */
export async function noteReplies(sql: Sql, owner: string, replies: { key: string; at: string }[]): Promise<void> {
  for (const r of replies.filter(x => Date.now() - Date.parse(x.at) < 864e5)) { const [e] = rows(await sql`SELECT contact_id, body, channel FROM public.bot_events WHERE owner_id = ${owner} AND event_key = ${r.key} AND kind = 'reply'`.catch(() => [])); if (e?.contact_id) await noteRequest(sql, owner, s(e.contact_id), s(e.body), e.channel === "email" ? "email" : e.channel === "text" ? "text" : "dm", r.key); }
}
/** A text to the business number, matched by the last ten digits. Only one match counts. */
export async function noteText(sql: Sql, owner: string, from: string, text: string, sid: string): Promise<boolean> {
  const d = from.replace(/\D/g, "").slice(-10); if (d.length < 10) return false; const c = rows(await sql`SELECT id FROM public.contacts WHERE owner_id = ${owner} AND right(regexp_replace(coalesce(phone, ''), '\\D', '', 'g'), 10) = ${d} LIMIT 2`); return c.length === 1 && noteRequest(sql, owner, s(c[0].id), text, "text", `sms:${sid}`);
}

// ---- the month
const FULL = (d: Date) => d.toLocaleDateString("en-US", { month: "long", timeZone: "UTC" }), first = (y: number, m: number) => new Date(Date.UTC(y, m, 1));
/** Writes last month's report for each live client and puts it in the queue. A month can only be written once, and one with nothing real to say isn't written. */
export async function runReports(sql: Sql, owner: string, only: string | null = null, now = new Date()): Promise<{ written: string[]; skipped: { name: string; why: string }[] }> {
  const here = new Date(now.toLocaleDateString("en-CA", { timeZone: TZ }) + "T00:00:00Z"), from = first(here.getUTCFullYear(), here.getUTCMonth() - 1), to = first(here.getUTCFullYear(), here.getUTCMonth()), prev = first(here.getUTCFullYear(), here.getUTCMonth() - 2), day = (d: Date) => d.toISOString().slice(0, 10), out: Awaited<ReturnType<typeof runReports>> = { written: [], skipped: [] };
  for (const k of rows(await sql`SELECT k.id, k.token, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name FROM public.client_sites k JOIN public.website_leads l ON l.id = k.lead_id WHERE k.owner_id = ${owner} AND l.stage = 'live' AND l.live_at < ${to.toISOString()}::timestamptz AND (${only}::uuid IS NULL OR k.id = ${only}::uuid) AND NOT EXISTS (SELECT 1 FROM public.client_site_reports r WHERE r.site_id = k.id AND r.month = ${day(from)}::date) LIMIT 100`)) {
    const sum = async (a: Date, z: Date): Promise<Month & { days: number }> => { const [r] = rows(await sql`SELECT count(*)::int AS days, coalesce(sum(visits), 0)::int AS visits, coalesce(sum(calls), 0)::int AS calls, coalesce(sum(directions), 0)::int AS directions, coalesce(sum(orders), 0)::int AS orders, coalesce(sum(leads), 0)::int AS forms FROM public.client_site_days WHERE site_id = ${s(k.id)}::uuid AND day >= ${day(a)}::date AND day < ${day(z)}::date`); return { days: n(r.days), visits: n(r.visits), calls: n(r.calls), directions: n(r.directions), orders: n(r.orders), forms: n(r.forms) }; };
    const [since] = rows(await sql`SELECT min(day)::text AS d FROM public.client_site_days WHERE site_id = ${s(k.id)}::uuid`), m = await sum(from, to), b = await sum(prev, from), start = s(since?.d).slice(0, 10), counted = m.days > 0, name = s(k.name), done = rows(await sql`SELECT body FROM public.client_edits WHERE site_id = ${s(k.id)}::uuid AND status = 'done' AND (done_at AT TIME ZONE ${TZ}) >= ${day(from)}::date AND (done_at AT TIME ZONE ${TZ}) < ${day(to)}::date AND counts ORDER BY done_at LIMIT 12`).map(r => s(r.body));
    if (!counted && !done.length) { out.skipped.push({ name, why: "Nothing counted and no changes made" }); continue; } if (!k.contact_id) { out.skipped.push({ name, why: "No contact to write to" }); continue; }
    const r = await reach(sql, owner, s(k.contact_id)), body = reportText({ first: r?.first ?? "", business: name, label: FULL(from), month: counted ? m : null, from: counted && start > day(from) ? new Date(start + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" }) : "", before: counted && b.days > 0 && start <= day(prev) ? { label: FULL(prev), month: b } : null, done, url: `${siteOrigin()}/my/${s(k.token)}` });
    const got = rows(await sql`INSERT INTO public.client_site_reports (owner_id, site_id, month, body, counted) VALUES (${owner}, ${s(k.id)}::uuid, ${day(from)}::date, ${body}, ${counted}) ON CONFLICT (site_id, month) DO NOTHING RETURNING id`); if (!got.length) continue;
    const q = await queue(sql, owner, s(k.contact_id), { business: name, subject: `${FULL(from)} for the ${name} site`, body, reason: `Their ${FULL(from)} report` }); if (q.ok) await sql`UPDATE public.client_site_reports SET message_id = ${q.id}::uuid WHERE id = ${s(got[0].id)}::uuid`; out.written.push(name);
  }
  return out;
}

// ---- the whole picture
export type Request24 = { id: string; siteId: string; leadId: string; contactId: string | null; name: string; cover: string; body: string; status: "received" | "working"; source: Source; at: string; clock: Clock; perMonth: number | null; used: number; live: boolean };
export type SiteRow = { siteId: string; leadId: string; contactId: string | null; name: string; cover: string; url: string; check: Check | null; problem: string; counting: boolean; silent: number | null; taps: number };
export type BuildRow = Omit<Build, "files" | "setup" | "token"> & { page: string; assets: Asset[]; launch: LaunchItem[]; block: string };
export type Care = { sites: SiteRow[]; requests: Request24[]; building: BuildRow[]; churn: { leadId: string; contactId: string | null; name: string; cover: string; why: string }[]; reports: { id: string; name: string; contactId: string | null; month: string; body: string; counted: boolean; state: string }[]; notices: Notice[]; reportable: string };
export type Notice = { id: string; kind: string; title: string; detail: string; at: string; contactId: string | null; name: string };
export async function notices(sql: Sql, owner: string): Promise<Notice[]> {
  return rows(await sql`SELECT x.id, x.kind, x.title, x.detail, x.at, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name, k.setup, (SELECT coalesce(json_agg(json_build_object('kind', f.kind)), '[]') FROM public.client_site_files f WHERE f.site_id = k.id AND f.removed_at IS NULL) AS files FROM public.client_notices x JOIN public.client_sites k ON k.id = x.site_id JOIN public.website_leads l ON l.id = k.lead_id WHERE x.owner_id = ${owner} AND x.seen_at IS NULL ORDER BY x.at DESC LIMIT 20`)
    // What they sent is read off what's here now, never off what was true when the notice was written.
    .map(r => ({ id: s(r.id), kind: s(r.kind), ...(r.kind === "assets" ? arrival(s(r.name), assetsOf((r.setup ?? {}) as Setup, r.files as { kind: string }[])) : { title: s(r.title), detail: s(r.detail) }), at: iso(r.at)!, contactId: r.contact_id ? s(r.contact_id) : null, name: s(r.name) }));
}
/** Live sites with their newest check, their counting and any quiet reason to worry. */
export async function liveSites(sql: Sql, owner: string): Promise<(SiteRow & { churn: string })[]> {
  return rows(await sql`SELECT k.id, l.id AS lead_id, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name, l.mockup_cover, k.site_url, extract(day FROM now() - l.live_at)::int AS live_days, c.*, d.*,
      (SELECT count(*)::int FROM public.client_edits e WHERE e.site_id = k.id AND e.created_at > now() - interval '30 days') AS edits30,
      EXISTS (SELECT 1 FROM public.stripe_events e WHERE e.owner_id = l.owner_id AND e.lead_id = l.id AND e.outcome = 'card_failed' AND e.received_at > now() - interval '35 days' AND NOT EXISTS (SELECT 1 FROM public.stripe_events p WHERE p.lead_id = l.id AND p.outcome = 'monthly_paid' AND p.received_at > e.received_at)) AS failed,
      (SELECT coalesce(x.risk_notes, '') FROM public.client_success x WHERE x.owner_id = l.owner_id AND x.contact_id = l.contact_id AND (x.status = 'at_risk' OR x.health_score <= 2) AND x.status NOT IN ('churned', 'paused') LIMIT 1) AS risk
    FROM public.website_leads l LEFT JOIN public.client_sites k ON k.lead_id = l.id AND k.owner_id = l.owner_id
    LEFT JOIN LATERAL (SELECT at, up, status_code, ms, ssl_expires_at, form, problem, url AS checked_url FROM public.client_site_checks WHERE site_id = k.id ORDER BY at DESC LIMIT 1) c ON true
    LEFT JOIN LATERAL (SELECT (now() AT TIME ZONE ${TZ})::date - min(day) AS counted, (now() AT TIME ZONE ${TZ})::date - max(day) AS silent, coalesce(sum(calls + directions + orders) FILTER (WHERE day > (now() AT TIME ZONE ${TZ})::date - 30), 0)::int AS taps30, coalesce(sum(calls + directions + orders) FILTER (WHERE day > (now() AT TIME ZONE ${TZ})::date - 14), 0)::int AS taps_now,
      coalesce(sum(calls + directions + orders) FILTER (WHERE day <= (now() AT TIME ZONE ${TZ})::date - 14 AND day > (now() AT TIME ZONE ${TZ})::date - 28), 0)::int AS taps_before FROM public.client_site_days WHERE site_id = k.id) d ON true
    WHERE l.owner_id = ${owner} AND l.stage = 'live' ORDER BY (coalesce(c.problem, '') <> '') DESC, name LIMIT 200`).map(r => {
    // A check of an old address says nothing about the new one.
    const check = r.at && s(r.checked_url) === s(r.site_url) ? checkRow(r) : null, counting = r.counted != null, silent = r.silent == null ? null : n(r.silent), problem = check?.problem || (!s(r.site_url) ? "No site address saved" : "");
    return { siteId: s(r.id), leadId: s(r.lead_id), contactId: r.contact_id ? s(r.contact_id) : null, name: s(r.name), cover: s(r.mockup_cover), url: s(r.site_url), check, problem, counting, silent, taps: n(r.taps30), churn: churnOf({ failed: r.failed === true, liveDays: n(r.live_days), counting, countedDays: n(r.counted), taps30: n(r.taps30), tapsNow: n(r.taps_now), tapsBefore: n(r.taps_before), edits30: n(r.edits30), note: r.risk == null ? null : s(r.risk) }) };
  });
}
export async function requests(sql: Sql, owner: string): Promise<Request24[]> {
  return rows(await sql`SELECT e.id, e.site_id, e.body, e.status, e.source, e.created_at, k.lead_id, k.edits_per_month, l.contact_id, l.stage, l.mockup_cover, coalesce(nullif(l.company, ''), l.name) AS name, (SELECT count(*)::int FROM public.client_edits u WHERE u.site_id = k.id AND u.counts AND (u.created_at AT TIME ZONE ${TZ}) >= date_trunc('month', now() AT TIME ZONE ${TZ})) AS used
    FROM public.client_edits e JOIN public.client_sites k ON k.id = e.site_id JOIN public.website_leads l ON l.id = k.lead_id WHERE e.owner_id = ${owner} AND e.status <> 'done' AND l.stage <> 'lost' ORDER BY e.created_at LIMIT 100`).map(r => ({ id: s(r.id), siteId: s(r.site_id), leadId: s(r.lead_id), contactId: r.contact_id ? s(r.contact_id) : null, name: s(r.name), cover: s(r.mockup_cover), body: s(r.body), status: s(r.status) as "received", source: s(r.source) as Source, at: iso(r.created_at)!, clock: slaOf(iso(r.created_at)!, s(r.status)), perMonth: r.edits_per_month == null ? null : n(r.edits_per_month), used: n(r.used), live: r.stage === "live" }));
}
export async function loadCare(sql: Sql, owner: string): Promise<Care> {
  const [live, asks, build, notes, reports] = await Promise.all([liveSites(sql, owner), requests(sql, owner), building(sql, owner), notices(sql, owner),
    sql`SELECT r.id, r.month::text AS month, r.body, r.counted, m.status, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name FROM public.client_site_reports r JOIN public.client_sites k ON k.id = r.site_id JOIN public.website_leads l ON l.id = k.lead_id LEFT JOIN public.bot_messages m ON m.id = r.message_id WHERE r.owner_id = ${owner} ORDER BY r.month DESC, name LIMIT 24`]);
  const failed = new Set(rows(await sql`SELECT DISTINCT e.lead_id FROM public.stripe_events e WHERE e.owner_id = ${owner} AND e.lead_id = ANY (${build.map(b => b.leadId)}::uuid[]) AND e.outcome = 'card_failed' AND e.received_at > now() - interval '35 days' AND NOT EXISTS (SELECT 1 FROM public.stripe_events p WHERE p.lead_id = e.lead_id AND p.outcome = 'monthly_paid' AND p.received_at > e.received_at)`).map(r => s(r.lead_id)));
  const items = rows(await sql`SELECT site_id, item, ok, by_hand, note, at FROM public.client_launch_items WHERE owner_id = ${owner} AND site_id = ANY (${build.map(b => b.siteId)}::uuid[])`), last = new Date(new Date().toLocaleDateString("en-CA", { timeZone: TZ }).slice(0, 8) + "01T00:00:00Z"); last.setUTCMonth(last.getUTCMonth() - 1);
  return { sites: live, requests: asks, notices: notes, churn: [...live.filter(x => x.churn).map(x => ({ leadId: x.leadId, contactId: x.contactId, name: x.name, cover: x.cover, why: x.churn })), ...build.filter(b => failed.has(b.leadId)).map(b => ({ leadId: b.leadId, contactId: b.contactId, name: b.name, cover: b.cover, why: churnOf({ failed: true, liveDays: 0, counting: false, countedDays: 0, taps30: 0, tapsNow: 0, tapsBefore: 0, edits30: 0, note: null }) }))], reportable: FULL(last),
    building: build.map(({ files, setup, token, ...b }) => { const launch = launchItems(items.filter(i => s(i.site_id) === b.siteId).map(i => ({ item: s(i.item), ok: i.ok === true, by_hand: i.by_hand === true, note: s(i.note), at: iso(i.at) }))); return { ...b, page: `${siteOrigin()}/my/${token}`, assets: assetsOf(setup, files), launch, block: b.url ? launchProblem(launch) : "Add the site address first." }; }),
    reports: rows(reports).map(r => ({ id: s(r.id), name: s(r.name), contactId: r.contact_id ? s(r.contact_id) : null, month: s(r.month).slice(0, 7), body: s(r.body), counted: r.counted === true, state: r.status === "sent" ? "Sent" : r.status === "waiting" ? "In Approvals" : r.status === "approved" || r.status === "sending" ? "Going out" : r.status ? "Skipped" : "Copy and text it" })) };
}
