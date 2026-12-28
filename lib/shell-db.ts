// What the two sidebars, the money moves and the side drawer show. Every number is counted from the same rows the pages use.
import type { Sql } from "@/lib/bots-db";
import { intelOf, type Intel } from "@/lib/call-sync-db";
import { proofFor } from "@/lib/proof-db";
import { listThreads } from "@/lib/bots-db";
import { inGrace, ownershipOf, type GraceRow } from "@/lib/ownership-db";
import type { Ownership } from "@/lib/ownership";
import { liveSites, notices, requests, type Notice } from "@/lib/client-care-db";
import { isSlow } from "@/lib/mockups";
import { loadWorkspace } from "@/lib/workspace-data";
import { hotOpens, visits, type HotLead, type Visit } from "@/lib/mockup-views-db";

type Row = Record<string, unknown>;
const TZ = "America/Denver", rows = (r: unknown) => r as Row[], n = (v: unknown) => Number(v) || 0, s = (v: unknown) => (v == null ? "" : String(v)), iso = (v: unknown) => (v == null ? null : new Date(v instanceof Date ? v.toISOString() : String(v)).toISOString());

export type ClientView = "onboarding" | "build" | "live" | "changes" | "watchdog" | "churn";
export const CLIENT_VIEWS: ClientView[] = ["onboarding", "build", "live", "changes", "watchdog", "churn"];
export type ClientRow = { leadId: string; contactId: string | null; name: string; cover: string; stage: string; card: boolean; why: string };
/** Every website client, sorted into the places Sam looks for them. One client can be in several. */
export async function clientViews(sql: Sql, owner: string): Promise<Record<ClientView, ClientRow[]>> {
  const r = rows(await sql`SELECT l.id, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name, l.mockup_cover, l.stage, l.card_on_file_at, l.live_at, s.setup_done_at, s.opened_at, s.review_asked_at, s.approved_at,
      (SELECT count(*)::int FROM public.client_edits e WHERE e.site_id = s.id AND e.status <> 'done') AS asks, (SELECT e.body FROM public.client_edits e WHERE e.site_id = s.id AND e.status <> 'done' ORDER BY e.created_at LIMIT 1) AS ask,
      (SELECT max(d.day) FROM public.client_site_days d WHERE d.site_id = s.id) AS counted, (now() AT TIME ZONE ${TZ})::date - (SELECT max(d.day) FROM public.client_site_days d WHERE d.site_id = s.id) AS silent,
      extract(day FROM now() - l.live_at)::int AS live_days,
      (SELECT max(e.received_at) FROM public.stripe_events e WHERE e.owner_id = l.owner_id AND e.lead_id = l.id AND e.outcome = 'card_failed' AND e.received_at > now() - interval '35 days'
        AND NOT EXISTS (SELECT 1 FROM public.stripe_events p WHERE p.lead_id = l.id AND p.outcome = 'monthly_paid' AND p.received_at > e.received_at)) AS failed,
      (SELECT c.risk_notes || '' FROM public.client_success c WHERE c.owner_id = l.owner_id AND c.contact_id = l.contact_id AND (c.status = 'at_risk' OR c.health_score <= 2) AND c.status NOT IN ('churned', 'paused') LIMIT 1) AS risk
    FROM public.website_leads l LEFT JOIN public.client_sites s ON s.lead_id = l.id AND s.owner_id = l.owner_id
    WHERE l.owner_id = ${owner} AND (l.stage IN ('paid', 'live') OR (l.card_on_file_at IS NOT NULL AND l.stage <> 'lost')) ORDER BY l.stage_changed_at DESC LIMIT 300`);
  const sites = new Map((await liveSites(sql, owner)).map(x => [x.leadId, x])), out: Record<ClientView, ClientRow[]> = { onboarding: [], build: [], live: [], changes: [], watchdog: [], churn: [] };
  for (const x of r) {
    const live = x.stage === "live", base = { leadId: s(x.id), contactId: x.contact_id ? s(x.contact_id) : null, name: s(x.name), cover: s(x.mockup_cover), stage: s(x.stage), card: !!x.card_on_file_at }, put = (v: ClientView, why: string) => out[v].push({ ...base, why });
    if (!live && !x.setup_done_at) put("onboarding", x.opened_at ? "Opened their page, hasn't sent everything" : "Hasn't opened their page yet");
    if (!live && x.setup_done_at) put("build", x.approved_at ? "Approved. Put it live" : x.review_asked_at ? "Waiting for them to approve it" : "They sent everything. Build it");
    if (live) put("live", `Live ${n(x.live_days) < 1 ? "since today" : `for ${n(x.live_days)} ${n(x.live_days) === 1 ? "day" : "days"}`}`);
    if (n(x.asks) > 0) put("changes", n(x.asks) > 1 ? `${n(x.asks)} changes. First: ${s(x.ask).slice(0, 140)}` : s(x.ask).slice(0, 160));
    const site = sites.get(s(x.id)); if (live) { const why = site?.problem || (!x.counted ? "The tracking line has never reported. Add it to their site" : n(x.silent) >= 3 ? `Nothing counted in ${n(x.silent)} days` : ""); if (why) put("watchdog", why); }
    if (site?.churn) put("churn", site.churn); else if (!live && x.failed) put("churn", "Their last monthly payment failed"); else if (!live && x.risk != null) put("churn", s(x.risk).slice(0, 160) || "Marked at risk");
  }
  return out;
}

export type Funnel = { sent: number; replies: number; mockups: number; opened: number; calls: number; talked: number; signed: number; cash: number };
/** One whole day in Mountain time, `back` days ago. */
export async function dayFunnel(sql: Sql, owner: string, back = 1): Promise<Funnel> {
  const [r] = rows(await sql`WITH d AS (SELECT ((now() AT TIME ZONE ${TZ})::date - ${back}::int)::timestamp AT TIME ZONE ${TZ} AS a, ((now() AT TIME ZONE ${TZ})::date - ${back}::int + 1)::timestamp AT TIME ZONE ${TZ} AS z)
    SELECT (SELECT count(*) FROM public.bot_events, d WHERE owner_id = ${owner} AND kind = 'sent' AND occurred_at >= d.a AND occurred_at < d.z)::int AS sent,
      (SELECT count(DISTINCT person_key) FROM public.bot_events, d WHERE owner_id = ${owner} AND kind = 'reply' AND occurred_at >= d.a AND occurred_at < d.z)::int AS replies,
      (SELECT count(*) FROM public.website_leads, d WHERE owner_id = ${owner} AND created_at >= d.a AND created_at < d.z)::int AS mockups,
      (SELECT count(DISTINCT lead_id) FROM public.mockup_views, d WHERE owner_id = ${owner} AND NOT is_bot AND started_at >= d.a AND started_at < d.z)::int AS opened,
      (SELECT count(*) FROM public.contact_activities, d WHERE owner_id = ${owner} AND action = 'outbound_call' AND coalesce(outcome, '') <> 'initiated' AND occurred_at >= d.a AND occurred_at < d.z)::int AS calls,
      (SELECT count(*) FROM public.contact_activities, d WHERE owner_id = ${owner} AND action = 'outbound_call' AND coalesce(outcome, '') NOT IN ('initiated', 'no_answer', 'voicemail', 'gatekeeper', 'wrong_number', '') AND occurred_at >= d.a AND occurred_at < d.z)::int AS talked,
      (SELECT count(*) FROM public.website_leads, d WHERE owner_id = ${owner} AND signed_at >= d.a AND signed_at < d.z)::int AS signed,
      (SELECT coalesce(sum(p.amount - p.discount), 0) FROM public.website_lead_payments p, d WHERE p.owner_id = ${owner} AND p.bounced_at IS NULL AND p.cleared_at >= d.a AND p.cleared_at < d.z)::float AS cash`);
  return { sent: n(r?.sent), replies: n(r?.replies), mockups: n(r?.mockups), opened: n(r?.opened), calls: n(r?.calls), talked: n(r?.talked), signed: n(r?.signed), cash: n(r?.cash) };
}

export type Draft = { id: string; key: string; contactId: string | null; name: string; channel: string; body: string; reason: string; at: string; client: boolean };
export type Callback = { contactId: string; name: string; phone: string; due: string; days: number };
export type Pin = { leadId: string; contactId: string | null; name: string; stage: string; days: number };
export type Ask = { id: string; flow: string; name: string; label: string; at: string };
export type Shell = { pins: Pin[]; asks: Ask[]; clientDrafts: { id: string; client: string; flow: string; body: string; at: string }[]; counts: Record<string, number>; hot: HotLead[]; drafts: Draft[]; unread: { key: string; name: string; said: string; at: string }[]; callbacks: Callback[]; yesterday: Funnel; grace: GraceRow[]; care: { failing: { leadId: string; contactId: string | null; name: string; cover: string; problem: string; at: string | null }[]; late: { id: string; contactId: string | null; name: string; body: string; say: string }[]; notices: Notice[]; churn: ClientRow[] } };
export async function loadShell(sql: Sql, owner: string): Promise<Shell> {
  const [hot, threads, drafts, callbacks, yesterday, stages, clients, holds, meetings, broken, grace, sites, asks, notes, theirs, open, ws, pins, stops] = await Promise.all([
    hotOpens(sql, owner), listThreads(sql, owner, "all", ""),
    sql`SELECT m.id, coalesce(m.contact_id::text, m.person_key) AS key, m.contact_id, coalesce(nullif(c.company, ''), nullif(m.business, ''), regexp_replace(m.person_key, '^[a-z_]+:', '')) AS name, m.channel, m.body, m.reason, m.created_at, EXISTS (SELECT 1 FROM public.website_leads l WHERE l.owner_id = m.owner_id AND l.contact_id = m.contact_id AND (l.stage IN ('paid', 'live') OR l.card_on_file_at IS NOT NULL)) AS client FROM public.bot_messages m LEFT JOIN public.contacts c ON c.id = m.contact_id AND c.owner_id = m.owner_id
      WHERE m.owner_id = ${owner} AND m.status = 'waiting' ORDER BY m.created_at LIMIT 100`,
    sql`SELECT c.id, coalesce(nullif(c.company, ''), trim(concat_ws(' ', c.first_name, c.last_name))) AS name, c.phone, c.follow_up_at, (now() AT TIME ZONE ${TZ})::date - c.follow_up_at::date AS days FROM public.contacts c
      WHERE c.owner_id = ${owner} AND c.follow_up_at::date <= (now() AT TIME ZONE ${TZ})::date AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = c.owner_id AND s.contact_id = c.id) ORDER BY c.follow_up_at LIMIT 100`,
    dayFunnel(sql, owner),
    sql`SELECT count(*) FILTER (WHERE stage <> 'lost')::int AS all, count(*) FILTER (WHERE stage = 'sent')::int AS sent, count(*) FILTER (WHERE stage IN ('booked', 'in_progress'))::int AS owed, count(*) FILTER (WHERE card_on_file_at IS NOT NULL AND paid_at IS NULL AND stage <> 'lost')::int AS signed,
      count(*) FILTER (WHERE stage = 'paid' OR (stage = 'live' AND paid_at IS NOT NULL))::int AS paid, count(*) FILTER (WHERE stage = 'sent' AND nurture_status <> '')::int AS nurture, count(*) FILTER (WHERE stage = 'lost')::int AS lost FROM public.website_leads WHERE owner_id = ${owner}`,
    clientViews(sql, owner), sql`SELECT count(*)::int AS n FROM public.bot_holds WHERE owner_id = ${owner} AND released_at IS NULL`,
    sql`SELECT count(*)::int AS n FROM public.calendar_events WHERE owner_id = ${owner} AND status = 'scheduled' AND event_type IN ('meeting', 'call') AND (starts_at AT TIME ZONE ${TZ})::date = (now() AT TIME ZONE ${TZ})::date`,
    sql`SELECT count(*)::int AS n FROM public.stripe_events WHERE owner_id = ${owner} AND (outcome LIKE 'error%' OR outcome = 'needs_check') AND received_at > now() - interval '7 days'`,
    inGrace(sql, owner), liveSites(sql, owner), requests(sql, owner), notices(sql, owner),
    sql`SELECT m.id, m.client_id, m.body, m.created_at, f.name AS flow, coalesce(nullif(c.company, ''), c.first_name) AS client FROM public.client_flow_messages m JOIN public.contacts c ON c.id = m.client_id AND c.owner_id = m.owner_id JOIN public.client_flow_runs r ON r.id = m.run_id AND r.client_id = m.client_id JOIN public.client_flows f ON f.id = r.flow_id AND f.client_id = r.client_id WHERE m.owner_id = ${owner} AND m.status = 'waiting' ORDER BY m.created_at LIMIT 100`,
    sql`SELECT stage, stage_changed_at, stuck_at, nurture_status FROM public.website_leads WHERE owner_id = ${owner} AND stage NOT IN ('live', 'lost')`, loadWorkspace(owner),
    sql`SELECT id, contact_id, coalesce(nullif(company, ''), name) AS name, stage, floor(extract(epoch FROM now() - stage_changed_at) / 86400)::int AS days FROM public.website_leads WHERE owner_id = ${owner} AND pinned_at >= stage_changed_at AND stage IN ('sent', 'approved') ORDER BY stage_changed_at LIMIT 50`,
    sql`SELECT r.id, a.key, r.business, r.started_at, v.definition->'steps'->r.wake_step->>'label' AS label FROM public.automation_runs r JOIN public.automations a ON a.id = r.automation_id JOIN public.automation_versions v ON v.automation_id = r.automation_id AND v.version = r.version WHERE r.owner_id = ${owner} AND r.wake_at IS NOT NULL AND r.state->>'ask' = 'true' ORDER BY r.started_at LIMIT 50`,
  ]);
  const due = rows(callbacks).map((c): Callback => ({ contactId: s(c.id), name: s(c.name) || "No name", phone: s(c.phone), due: iso(c.follow_up_at)!.slice(0, 10), days: n(c.days) })), late = due.filter(c => c.days > 0), d = rows(stages)[0] ?? {};
  const waiting = threads.filter(t => !t.stopped && t.unanswered === true && t.draft !== true), on = (...ch: string[]) => threads.filter(t => ch.includes(s(t.channel))).length;
  return {
    pins: rows(pins).map(p => ({ leadId: s(p.id), contactId: p.contact_id ? s(p.contact_id) : null, name: s(p.name), stage: s(p.stage), days: n(p.days) })), asks: rows(stops).map(a => ({ id: s(a.id), flow: s(a.key), name: s(a.business), label: s(a.label), at: iso(a.started_at)! })),
    clientDrafts: rows(theirs).map(m => ({ id: s(m.id), client: s(m.client), flow: s(m.flow), body: s(m.body), at: iso(m.created_at)! })), hot, grace, callbacks: late, yesterday, care: { failing: sites.filter(x => x.check?.problem).map(x => ({ leadId: x.leadId, contactId: x.contactId, name: x.name, cover: x.cover, problem: x.problem, at: x.check!.at })), late: asks.filter(a => a.clock.state === "past").map(a => ({ id: a.id, contactId: a.contactId, name: a.name, body: a.body, say: a.clock.say })), notices: notes, churn: clients.churn }, unread: waiting.slice(0, 50).map(t => ({ key: s(t.k), name: s(t.name), said: s(t.said ?? t.body), at: iso(t.at)! })),
    drafts: rows(drafts).map(m => ({ id: s(m.id), key: s(m.key), contactId: m.contact_id ? s(m.contact_id) : null, name: s(m.name), channel: s(m.channel), body: s(m.body), reason: s(m.reason), at: iso(m.created_at)!, client: !!m.client })),
    counts: { hot: hot.length, approvals: rows(drafts).length, waiting: rows(drafts).length + rows(theirs).length, clientDrafts: rows(theirs).length, unread: waiting.length, callbacks: late.length, today: due.filter(c => c.days === 0 && c.phone).length + late.filter(c => c.phone).length, meetings: n(rows(meetings)[0]?.n), stripe: n(rows(broken)[0]?.n),
      messages: threads.length, email: on("email"), instagram: on("instagram"), facebook: on("facebook", "facebook_group"), text: on("text"), held: n(rows(holds)[0]?.n),
      slow: rows(open).filter(x => isSlow({ stage: s(x.stage), stage_changed_at: iso(x.stage_changed_at), stuck_at: iso(x.stuck_at), nurture_status: s(x.nurture_status) }, ws.stageDays)).length, nurture: n(d.nurture), deals: n(d.all), dealsSent: n(d.sent), owed: n(d.owed), signed: n(d.signed), paid: n(d.paid), lost: n(d.lost), ...Object.fromEntries(CLIENT_VIEWS.map(v => [v, clients[v].length])), changes: asks.length, flowAsks: rows(stops).length },
  };
}

export type Flaw = { text: string; from: string; link: string };
export type Inspect = {
  contact: { id: string; name: string; company: string; phone: string; email: string; website: string; location: string; niche: string; notes: string } | null;
  lead: { id: string; stage: string; card: boolean; price: number | null; link: string; cover: string; sentOn: string | null; own: Ownership | null } | null;
  visits: Visit[]; messages: { from: "them" | "you" | "draft"; body: string; channel: string; at: string }[]; flaws: Flaw[]; stopped: boolean; intel: Intel | null; proof: { name: string; url: string; cover: string; kind: string; niche: string; same: boolean } | null;
};
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(x => (typeof x === "string" ? x : s((x as Row | null)?.fact ?? (x as Row | null)?.text))).map(x => x.trim()).filter(Boolean) : []);
/** Everything the drawer shows about one person. Website flaws only come from what somebody or something actually saw, never from a guess. */
export async function inspect(sql: Sql, owner: string, who: { contactId?: string; leadId?: string }): Promise<Inspect | null> {
  const [l] = rows(await sql`SELECT id, contact_id, name, company, phone, email, stage, card_on_file_at, website_price, mockup_link, mockup_cover, CASE WHEN stage = 'sent' THEN stage_changed_at END AS sent_on FROM public.website_leads
    WHERE owner_id = ${owner} AND (id = ${who.leadId ?? null}::uuid OR (${who.leadId ?? null}::uuid IS NULL AND contact_id = ${who.contactId ?? null}::uuid)) ORDER BY (stage = 'lost'), updated_at DESC LIMIT 1`), cid = who.contactId ?? (l?.contact_id ? s(l.contact_id) : null);
  const [c] = cid ? rows(await sql`SELECT id, trim(concat_ws(' ', first_name, last_name)) AS name, company, phone, email, website, location, niche, notes, EXISTS (SELECT 1 FROM public.contact_suppressions x WHERE x.owner_id = ${owner} AND x.contact_id = c.id) AS stopped FROM public.contacts c WHERE owner_id = ${owner} AND id = ${cid}::uuid`) : [];
  if (!l && !c) return null;
  const [intel, proof, seen, own, talk, found, notes] = await Promise.all([cid ? intelOf(sql, owner, cid) : null, l && ["paid", "live"].includes(s(l.stage)) ? null : proofFor(sql, owner, `${s(c?.niche)} ${s(c?.company)}`, l ? s(l.id) : null), l ? visits(sql, owner, s(l.id)) : [], l?.card_on_file_at ? ownershipOf(sql, owner, s(l.id)) : null,
    cid ? sql`SELECT * FROM (SELECT CASE WHEN kind = 'reply' THEN 'them' ELSE 'you' END AS who, body, channel, occurred_at AS at FROM public.bot_events WHERE owner_id = ${owner} AND contact_id = ${cid}::uuid AND kind IN ('sent', 'reply') AND body <> ''
      UNION ALL SELECT 'draft', body, channel, created_at FROM public.bot_messages WHERE owner_id = ${owner} AND contact_id = ${cid}::uuid AND status IN ('waiting', 'approved', 'sending')) x ORDER BY at DESC LIMIT 5` : [],
    cid ? sql`SELECT findings, created_at FROM public.prospect_reports WHERE owner_id = ${owner} AND contact_id = ${cid}::uuid ORDER BY created_at DESC LIMIT 1` : [],
    cid ? sql`SELECT DISTINCT ON (artifact_type) artifact_type, content, verified_facts, updated_at FROM public.research_artifacts WHERE owner_id = ${owner} AND contact_id = ${cid}::uuid AND artifact_type IN ('call_brief', 'audit_prep') AND status <> 'archived' ORDER BY artifact_type, updated_at DESC` : []]);
  const day = (v: unknown) => new Date(iso(v)!).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: TZ }), flaws: Flaw[] = [], had = new Set<string>();
  const put = (text: string, from: string, link = "") => { const t = text.replace(/\*\*/g, "").replace(/^[-*•]\s+/, "").replace(/free audit/gi, "free 15-minute consultation").trim(), k = t.toLowerCase(); if (t && !had.has(k) && flaws.length < 8) { had.add(k); flaws.push({ text: t.slice(0, 280), from, link }); } };
  for (const r of rows(found)) for (const t of list(r.findings)) put(t, `Seen on their homepage, ${day(r.created_at)}`);
  for (const r of rows(notes)) {
    if (r.artifact_type === "call_brief") { const part = /^##\s*Verified\s*$([\s\S]*?)(?=^##\s|(?![\s\S]))/m.exec(s(r.content))?.[1] ?? ""; for (const line of part.split("\n").filter(x => /^\s*[-*•]/.test(x))) { const m = /^(.*?)\s*\(\[source\]\((https?:[^)\s]+)\)(?:,\s*checked\s*([\d-]+))?\)\s*$/.exec(line.trim()); put(m ? m[1] : line.trim(), `Grok checked it${m?.[3] ? `, ${m[3]}` : ""}`, m?.[2] ?? ""); } }
    else for (const t of list(r.verified_facts)) put(t, `From your research, ${day(r.updated_at)}`);
  }
  return {
    contact: c ? { id: s(c.id), name: s(c.name), company: s(c.company), phone: s(c.phone) || s(l?.phone), email: s(c.email) || s(l?.email), website: s(c.website), location: s(c.location), niche: s(c.niche), notes: s(c.notes) } : l ? { id: "", name: s(l.name), company: s(l.company), phone: s(l.phone), email: s(l.email), website: "", location: "", niche: "", notes: "" } : null,
    lead: l ? { id: s(l.id), stage: s(l.stage), card: !!l.card_on_file_at, price: l.website_price == null ? null : n(l.website_price), link: s(l.mockup_link), cover: s(l.mockup_cover), sentOn: iso(l.sent_on), own } : null,
    visits: seen, messages: rows(talk).reverse().map(m => ({ from: s(m.who) as "them" | "you" | "draft", body: s(m.body), channel: s(m.channel), at: iso(m.at)! })), flaws, stopped: c?.stopped === true, intel, proof: proof && { name: proof.site.name, url: proof.site.url, cover: proof.site.cover, kind: proof.site.kind, niche: proof.site.niche, same: proof.same },
  };
}
