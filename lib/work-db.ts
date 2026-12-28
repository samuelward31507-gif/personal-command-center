import type { Sql } from "@/lib/bots-db";
import type { Kind, WorkItem } from "@/lib/work";
import { previewLink } from "@/lib/preview-db";
import type { Track } from "@/lib/track";
import { saveTrack } from "@/lib/track-db";
import { launchedClients } from "@/lib/post-launch-db";

type Row = Record<string, unknown>;
/** Everything due right now across replies, mockups, clients, calls and content. Anyone who said stop is left out. */
export async function dueWork(sql: Sql, owner: string): Promise<Omit<WorkItem, "job">[]> {
  const people = await sql`WITH e AS (
      SELECT coalesce(contact_id::text, person_key) AS k, contact_id, person_key, business, channel, kind, body, occurred_at, handled_at FROM public.bot_events
      WHERE owner_id = ${owner} AND person_key <> '' AND kind IN ('sent', 'reply', 'stop', 'bounce') AND occurred_at > now() - interval '60 days'
    ), p AS (
      SELECT k, max(contact_id::text) AS cid, (array_agg(business ORDER BY occurred_at DESC) FILTER (WHERE business <> ''))[1] AS business, (array_agg(channel ORDER BY occurred_at DESC))[1] AS channel,
        (array_agg(person_key ORDER BY occurred_at DESC))[1] AS pk, bool_or(kind IN ('stop', 'bounce')) AS closed, max(occurred_at) FILTER (WHERE kind = 'sent') AS sent_at,
        max(occurred_at) FILTER (WHERE kind = 'reply') AS reply_at, max(occurred_at) FILTER (WHERE kind = 'reply' AND handled_at IS NULL) AS open_reply_at,
        (array_agg(body ORDER BY occurred_at DESC) FILTER (WHERE kind = 'reply'))[1] AS reply, count(*) FILTER (WHERE kind = 'sent')::int AS sent FROM e GROUP BY k
    )
    SELECT p.*, (SELECT count(*)::int FROM e WHERE e.k = p.k AND e.kind = 'sent' AND e.occurred_at > coalesce(p.reply_at, '-infinity')) AS since_reply,
      (SELECT w.stage FROM public.website_leads w WHERE w.owner_id = ${owner} AND w.contact_id::text = p.cid ORDER BY w.updated_at DESC LIMIT 1) AS stage
    FROM p WHERE NOT closed
      AND NOT EXISTS (SELECT 1 FROM public.bot_holds h WHERE h.owner_id = ${owner} AND h.released_at IS NULL AND (h.contact_id::text = p.cid OR h.business = p.business))
      AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = ${owner} AND s.contact_id::text = p.cid)
      AND NOT EXISTS (SELECT 1 FROM public.bot_messages m WHERE m.owner_id = ${owner} AND m.status IN ('waiting', 'approved', 'sending') AND coalesce(m.contact_id::text, m.person_key) = p.k)
      AND ((open_reply_at > coalesce(sent_at, '-infinity')) OR sent_at < now() - interval '3 days')
    ORDER BY open_reply_at DESC NULLS LAST, sent_at LIMIT 600` as Row[];
  const [leads, meetings, late, content, outbox, fresh] = await Promise.all([
    sql`SELECT w.id, w.contact_id, w.company, w.name, w.stage, w.card_on_file_at, w.mockup_due_at, w.stage_changed_at, w.paid_at, w.live_at, w.created_at,
        (SELECT max(coalesce(l.last_opened_at, l.viewed_at)) FROM public.website_lead_links l WHERE l.owner_id = w.owner_id AND l.lead_id = w.id) AS viewed_at,
        (SELECT coalesce(sum(l.opens), 0)::int FROM public.website_lead_links l WHERE l.owner_id = w.owner_id AND l.lead_id = w.id) AS opens,
        (SELECT max(e.occurred_at) FROM public.bot_events e WHERE e.owner_id = w.owner_id AND e.contact_id = w.contact_id AND e.kind = 'sent') AS sent_at,
        (SELECT max(e.occurred_at) FROM public.bot_events e WHERE e.owner_id = w.owner_id AND e.contact_id = w.contact_id AND e.kind = 'reply') AS reply_at,
        (SELECT count(*)::int FROM public.bot_events e WHERE e.owner_id = w.owner_id AND e.contact_id = w.contact_id AND e.kind = 'sent' AND e.occurred_at > w.stage_changed_at) AS nudges,
        (SELECT count(*)::int FROM public.bot_messages m WHERE m.owner_id = w.owner_id AND m.contact_id = w.contact_id AND m.job = 'review') AS reviews,
        EXISTS (SELECT 1 FROM public.bot_messages m WHERE m.owner_id = w.owner_id AND m.contact_id = w.contact_id AND m.status IN ('waiting', 'approved', 'sending')) AS drafted,
        EXISTS (SELECT 1 FROM public.research_artifacts r WHERE r.owner_id = w.owner_id AND r.contact_id = w.contact_id AND r.status <> 'archived' AND r.created_at >= w.created_at - interval '1 day') AS brief
      FROM public.website_leads w WHERE w.owner_id = ${owner} AND w.stage <> 'lost' AND w.contact_id IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM public.bot_holds h WHERE h.owner_id = w.owner_id AND h.released_at IS NULL AND (h.contact_id = w.contact_id OR h.business = w.company))
        AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = w.owner_id AND s.contact_id = w.contact_id) LIMIT 300`,
    sql`SELECT e.contact_id, e.title, e.starts_at, c.company FROM public.calendar_events e JOIN public.contacts c ON c.id = e.contact_id AND c.owner_id = e.owner_id
      WHERE e.owner_id = ${owner} AND e.status = 'scheduled' AND e.event_type = 'meeting' AND e.starts_at > now() AND e.starts_at < now() + interval '36 hours'
        AND NOT EXISTS (SELECT 1 FROM public.research_artifacts r WHERE r.owner_id = e.owner_id AND r.calendar_event_id = e.id AND r.status <> 'archived') ORDER BY e.starts_at LIMIT 10`,
    sql`SELECT r.contact_id, r.title, r.due_date, c.company FROM public.revenue_entries r LEFT JOIN public.contacts c ON c.id = r.contact_id AND c.owner_id = r.owner_id
      WHERE r.owner_id = ${owner} AND r.invoice_sent_at IS NOT NULL AND r.paid_at IS NULL AND r.status NOT IN ('paid', 'void', 'cancelled', 'refunded') AND r.due_date < (now() AT TIME ZONE 'America/Denver')::date AND (r.reminded_at IS NULL OR r.reminded_at < now() - interval '3 days') LIMIT 10`,
    sql`SELECT count(*) FILTER (WHERE status NOT IN ('posted', 'skipped') AND week + day::int = (now() AT TIME ZONE 'America/Denver')::date)::int AS due,
        count(*) FILTER (WHERE status = 'posted' AND views IS NULL AND posted_at < now() - interval '3 days' AND posted_at > now() - interval '21 days')::int AS unmeasured FROM public.content_drafts WHERE owner_id = ${owner}`,
    sql`SELECT count(*)::int AS n FROM public.bot_messages WHERE owner_id = ${owner} AND status = 'approved'`,
    sql`SELECT count(*)::int AS n FROM public.contacts c WHERE c.owner_id = ${owner} AND c.status IN ('lead', 'prospect') AND coalesce(c.email, '') || coalesce(c.instagram, '') || coalesce(c.facebook, '') <> ''
      AND NOT EXISTS (SELECT 1 FROM public.bot_events e WHERE e.owner_id = c.owner_id AND e.contact_id = c.id)`,
  ]) as Row[][];

  // A workflow that's on for real already does these, so Grok isn't asked to do them a second time.
  const has = new Set((await sql`SELECT key FROM public.automations WHERE owner_id = ${owner} AND level IN ('approval', 'auto') AND key IN ('flagship_build', 'post_mockup', 'closed_won', 'post_launch')`.catch(() => []) as Row[]).map(r => String(r.key)));
  const out: Omit<WorkItem, "job">[] = [], now = Date.now(), day = 86_400_000;
  const t = (v: unknown) => (v ? new Date(String(v)).getTime() : 0), iso = (v: unknown) => (v ? new Date(String(v)).toISOString() : null);
  const add = (kind: Kind, contactId: unknown, business: unknown, detail: string, since: unknown = null, channel = "") => out.push({ kind, contactId: contactId ? String(contactId) : null, business: String(business ?? ""), channel, detail, since: iso(since) });
  const inPipeline = new Set((leads ?? []).map(l => String(l.contact_id)));
  let cold = 0;
  for (const p of people) {
    const name = p.business || String(p.pk).replace(/^[a-z_]+:/, ""), ch = String(p.channel);
    if (p.open_reply_at && t(p.open_reply_at) > t(p.sent_at)) add("answer_reply", p.cid, name, `They said: "${String(p.reply ?? "").slice(0, 300)}"`, p.open_reply_at, ch);
    else if (p.cid && inPipeline.has(String(p.cid))) continue; // the mockup rules below own these
    else if (p.reply_at ? Number(p.since_reply) <= 2 && now - t(p.sent_at) > 4 * day : Number(p.sent) <= 2) { if (cold++ < 40) add("follow_up", p.cid, name, p.reply_at ? "They replied before, then went quiet." : `Message ${Number(p.sent) + 1} of 3. No reply yet.`, p.sent_at, ch); }
  }
  const due = new Map((await launchedClients(sql, owner)).flatMap(c => { const s = c.post_launch_steps.find(x => x.due_now); return s ? [[c.leadId, s.step] as const] : []; }));
  for (const l of leads ?? []) {
    const who = l.company || l.name, quiet = Math.max(t(l.sent_at), t(l.stage_changed_at)), stage = String(l.stage);
    if (!l.brief && !has.has("flagship_build") && (stage === "booked" || stage === "in_progress")) add("mockup_materials", l.contact_id, who, l.mockup_due_at ? `Mockup due ${new Date(String(l.mockup_due_at)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/Denver" })}.` : "They want a mockup.", l.created_at);
    if (l.drafted || t(l.reply_at) > t(l.sent_at)) continue;
    if (stage === "sent" && !has.has("post_mockup") && l.viewed_at && t(l.viewed_at) > t(l.sent_at)) add("opened_mockup", l.contact_id, who, Number(l.opens) > 1 ? `They opened their mockup ${l.opens} times.` : "They opened their mockup.", l.viewed_at);
    // A mockup nobody answered is followed up by the CRM itself on days 1, 3, 7 and 14 (lib/quiet-followups.ts), so Grok doesn't write a second one.
    else if (stage === "approved" && !l.card_on_file_at && now - quiet > 3 * day && Number(l.nudges) <= 2) add("nudge_lead", l.contact_id, who, "They said yes but haven't paid.", new Date(quiet));
    else if (stage === "paid" && l.paid_at && t(l.sent_at) < t(l.paid_at) && !has.has("closed_won")) add("welcome_client", l.contact_id, who, "They paid.", l.paid_at);
    else if (stage === "paid" && now - quiet > 7 * day) add("client_update", l.contact_id, who, "A week since they last heard from you.", new Date(quiet));
    else if (stage === "live" && due.has(String(l.id))) add("post_launch", l.contact_id, who, `${due.get(String(l.id))} is due.`, l.live_at);
    else if (stage === "live" && now - t(l.sent_at) < 3 * day) continue; // they just heard from us
    else if (stage === "live" && l.live_at && Number(l.reviews) === 0 && !has.has("post_launch") && now - t(l.live_at) > 7 * day) add("review_request", l.contact_id, who, "Live for a week.", l.live_at);
    else if (stage === "live" && l.live_at && Number(l.reviews) === 1 && now - t(l.live_at) > 21 * day && now - t(l.sent_at) > 7 * day) add("referral_ask", l.contact_id, who, "Live for three weeks.", l.live_at);
  }
  for (const m of meetings ?? []) add("prep_meeting", m.contact_id, m.company, `${m.title}, ${new Date(String(m.starts_at)).toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit", timeZone: "America/Denver" })} Mountain`, m.starts_at);
  for (const r of late ?? []) add("late_payment", r.contact_id, r.company, `${r.title}, due ${String(iso(r.due_date)).slice(0, 10)}`, r.due_date);
  if (Number(outbox?.[0]?.n)) add("send_outbox", null, "", `${outbox[0].n} cleared to send.`);
  if (Number(content?.[0]?.due)) add("post_content", null, "", `${content[0].due} planned for today.`);
  if (Number(content?.[0]?.unmeasured)) add("record_content", null, "", `${content[0].unmeasured} posts with no numbers yet.`);
  if (Number(fresh?.[0]?.n) < 50) add("find_leads", null, "", `Only ${fresh?.[0]?.n ?? 0} leads you can message and haven't yet.`);
  return out;
}

/** Puts someone in the mockup pipeline, or moves them forward. Never backward, never past "sent". */
export async function saveLead(sql: Sql, owner: string, l: { contactId: string | null; business: string; email: string; stage: "booked" | "in_progress" | "sent"; mockupLink: string; note: string; track?: Partial<Track> }, dueHours: number): Promise<{ ok: true; id: string; stage: string; created: boolean } | { ok: false; error: string }> {
  const [c] = (l.contactId ? await sql`SELECT id, company, first_name, email, phone FROM public.contacts WHERE owner_id = ${owner} AND id = ${l.contactId}::uuid`
    : await sql`SELECT id, company, first_name, email, phone FROM public.contacts WHERE owner_id = ${owner} AND lower(trim(company)) = ${l.business.toLowerCase()} LIMIT 2`) as Row[];
  if (!c) return { ok: false, error: l.contactId ? "No contact with that id." : "They're not in the CRM yet. Log their reply first, and the CRM adds them." };
  const [cur] = await sql`SELECT id, stage, mockup_link FROM public.website_leads WHERE owner_id = ${owner} AND contact_id = ${String(c.id)}::uuid ORDER BY updated_at DESC LIMIT 1` as Row[];
  const order = ["booked", "in_progress", "sent"];
  if (l.stage === "sent" && !l.mockupLink && !cur?.mockup_link && !(cur && await previewLink(sql, owner, String(cur.id)))) return { ok: false, error: "Upload the preview (PUT /api/agent/preview) or add mockupLink before marking it sent." };
  if (cur) {
    const at = order.indexOf(String(cur.stage));
    if (at < 0) return { ok: false, error: `They're already at "${cur.stage}". Sam handles it from here.` };
    if (order.indexOf(l.stage) < at) return { ok: false, error: `They're already at "${cur.stage}". Leads only move forward.` };
    await sql`UPDATE public.website_leads SET stage = ${l.stage}, stage_changed_at = CASE WHEN stage = ${l.stage} THEN stage_changed_at ELSE now() END, mockup_link = CASE WHEN ${l.mockupLink}::text <> '' THEN ${l.mockupLink}::text ELSE mockup_link END,
        notes = CASE WHEN ${l.note}::text <> '' THEN trim(both from concat_ws(E'\n', notes, ${l.note}::text)) ELSE notes END, updated_at = now() WHERE id = ${String(cur.id)}::uuid AND owner_id = ${owner}`;
    if (l.track) await saveTrack(sql, owner, { contactId: String(c.id), leadId: String(cur.id) }, l.track);
    return { ok: true, id: String(cur.id), stage: l.stage, created: false };
  }
  const [n] = await sql`INSERT INTO public.website_leads (owner_id, contact_id, name, company, email, phone, source, stage, mockup_link, notes, mockup_due_at)
    VALUES (${owner}, ${String(c.id)}::uuid, ${String(c.first_name ?? "")}, ${String(c.company ?? "")}, ${String(c.email ?? "")}, ${String(c.phone ?? "")}, 'other', ${l.stage}, ${l.mockupLink}, ${l.note}, now() + ${`${dueHours} hours`}::interval) RETURNING id` as Row[];
  await sql`UPDATE public.website_leads w SET outreach_outcome = 'yes', lead_source = c.lead_source, source_channel = c.source_channel, script_version = c.script_version, niche_track = c.niche_track, campaign_id = c.campaign_id FROM public.contacts c WHERE w.id = ${String(n.id)}::uuid AND c.id = w.contact_id AND c.owner_id = ${owner}`;
  if (l.track) await saveTrack(sql, owner, { contactId: String(c.id), leadId: String(n.id) }, l.track);
  return { ok: true, id: String(n.id), stage: l.stage, created: true };
}
export async function listLeads(sql: Sql, owner: string) {
  return await sql`SELECT w.id, w.contact_id AS "contactId", coalesce(nullif(w.company, ''), w.name) AS business, w.stage, w.mockup_link AS "mockupLink", w.mockup_due_at AS "dueAt", w.stage_changed_at AS "stageSince", w.notes,
      (SELECT max(l.viewed_at) FROM public.website_lead_links l WHERE l.owner_id = w.owner_id AND l.lead_id = w.id) AS "openedAt"
    FROM public.website_leads w WHERE w.owner_id = ${owner} AND w.stage NOT IN ('lost') ORDER BY w.updated_at DESC LIMIT 100` as Row[];
}
