// Database side of the after-mockup follow-ups. Takes the sql handle, so tests can run it on a local Postgres.
import type { Sql } from "@/lib/bots-db";
import { CHANNELS, personKey, type BotMessage, type Channel } from "@/lib/bots";
import { firstOf, quietDraft, stepDue, type QuietStep } from "@/lib/quiet-followups";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], iso = (v: unknown) => new Date(v instanceof Date ? v.toISOString() : String(v)).toISOString();

/** They answered, approved or signed: whatever was still waiting for them is dropped, and none of the later steps are written. */
export async function cancelFollowups(sql: Sql, owner: string, who: { leadId?: string; contactId?: string }): Promise<number> {
  if (!who.leadId && !who.contactId) return 0;
  const f = rows(await sql`UPDATE public.mockup_followups f SET status = 'cancelled', at = now() FROM public.website_leads l
    WHERE l.id = f.lead_id AND l.owner_id = f.owner_id AND f.owner_id = ${owner} AND f.status = 'queued' AND (l.id = ${who.leadId ?? null}::uuid OR l.contact_id = ${who.contactId ?? null}::uuid) RETURNING f.message_id`);
  const ids = f.map(r => r.message_id).filter(Boolean).map(String); if (!ids.length) return 0;
  return rows(await sql`UPDATE public.bot_messages SET status = 'replaced', updated_at = now() WHERE owner_id = ${owner} AND id = ANY (${ids}::uuid[]) AND status IN ('waiting', 'approved') RETURNING id`).length;
}
/** They're looking at it right now, so a call beats a message. A draft Sam hasn't read yet is swapped for a call card; one he already approved is his. */
export async function swapForCall(sql: Sql, owner: string, leadId: string): Promise<boolean> {
  const m = rows(await sql`UPDATE public.bot_messages b SET status = 'replaced', updated_at = now() FROM public.mockup_followups f
    WHERE f.message_id = b.id AND f.owner_id = ${owner} AND b.owner_id = ${owner} AND f.lead_id = ${leadId}::uuid AND f.status = 'queued' AND b.status = 'waiting' RETURNING f.id`);
  if (!m.length) return false;
  await sql`UPDATE public.mockup_followups SET status = 'call_instead', at = now() WHERE owner_id = ${owner} AND id = ANY (${m.map(r => String(r.id))}::uuid[])`;
  return true;
}

export type QuietLead = { leadId: string; contactId: string; business: string; first: string; sentOn: string; email: string; channel: Channel; key: string; url: string; used: string[]; lookedToday: boolean };
/** Everyone whose mockup went out and who hasn't said a word since. Anyone who said stop, bounced, is on hold or already has something waiting is left out. */
export async function quietLeads(sql: Sql, owner: string, o: { all?: boolean } = {}): Promise<QuietLead[]> {
  const r = rows(await sql`SELECT l.id, l.contact_id, coalesce(nullif(l.company, ''), nullif(c.company, ''), l.name) AS business, coalesce(nullif(c.first_name, ''), l.name) AS person, l.stage_changed_at AS sent_on, lower(trim(coalesce(nullif(c.email, ''), l.email, ''))) AS email,
      t.channel, t.person_key, t.url, coalesce((SELECT array_agg(f.step) FROM public.mockup_followups f WHERE f.lead_id = l.id AND f.sent_on = l.stage_changed_at AND NOT (f.status = 'claiming' AND f.at < now() - interval '10 minutes')), '{}') AS used,
      EXISTS (SELECT 1 FROM public.mockup_views v WHERE v.lead_id = l.id AND NOT v.is_bot AND v.last_ping_at > now() - interval '24 hours') AS looked
    FROM public.website_leads l JOIN public.contacts c ON c.id = l.contact_id AND c.owner_id = l.owner_id
    LEFT JOIN LATERAL (SELECT CASE WHEN e.channel = 'facebook_group' THEN 'facebook' ELSE e.channel END AS channel, e.person_key, e.url FROM public.bot_events e WHERE e.owner_id = l.owner_id AND e.contact_id = l.contact_id AND e.kind IN ('sent', 'reply') AND e.person_key <> '' AND e.channel NOT IN ('linkedin', 'other')
      ORDER BY (e.kind = 'reply') DESC, e.occurred_at DESC LIMIT 1) t ON true
    WHERE l.owner_id = ${owner} AND l.stage = 'sent' AND l.stage_changed_at > now() - interval '22 days'
      AND NOT EXISTS (SELECT 1 FROM public.bot_events e WHERE e.owner_id = l.owner_id AND e.contact_id = l.contact_id AND ((e.kind = 'reply' AND e.occurred_at > l.stage_changed_at) OR e.kind = 'stop'))
      AND NOT EXISTS (SELECT 1 FROM public.website_lead_links k WHERE k.lead_id = l.id AND k.owner_id = l.owner_id AND k.status IN ('changes', 'approved', 'chosen') AND k.responded_at > l.stage_changed_at)
      AND NOT EXISTS (SELECT 1 FROM public.contact_activities a WHERE a.owner_id = l.owner_id AND a.contact_id = l.contact_id AND a.channel = 'call' AND a.occurred_at > now() - interval '20 hours' AND a.outcome NOT IN ('initiated', 'no_answer', 'voicemail'))
      AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = l.owner_id AND s.contact_id = l.contact_id)
      AND NOT EXISTS (SELECT 1 FROM public.bot_holds h WHERE h.owner_id = l.owner_id AND h.released_at IS NULL AND h.contact_id = l.contact_id)
      AND (${o.all === true} OR NOT EXISTS (SELECT 1 FROM public.bot_messages m WHERE m.owner_id = l.owner_id AND m.contact_id = l.contact_id AND m.status IN ('waiting', 'approved', 'sending')))
    ORDER BY l.stage_changed_at LIMIT 200`);
  return r.flatMap((x): QuietLead[] => {
    // Where they already talk to us, and only if there's a real address there. Otherwise email. Otherwise it's a call.
    const talk = x.channel && CHANNELS.includes(x.channel as Channel) && !String(x.person_key).startsWith("b:"), email = String(x.email), key = talk ? String(x.person_key) : personKey({ email }); if (!talk && !key.startsWith("e:")) return [];
    const business = String(x.business);
    return [{ leadId: String(x.id), contactId: String(x.contact_id), business, first: firstOf(String(x.person ?? ""), business), sentOn: iso(x.sent_on), email: key.startsWith("e:") ? key.slice(2) : "", channel: talk ? x.channel as Channel : "email", key, url: String(x.url ?? ""), used: (x.used as string[]) ?? [], lookedToday: x.looked === true }];
  });
}
type Save = (sql: Sql, owner: string, m: BotMessage, opts: { wait: true }) => Promise<{ ok: true; id: string } | { ok: false; error: string }>;
/** Writes one step for one person, once. Told to wait, so it lands in front of Sam whatever the job's setting is. An empty error means that step was already written. */
export async function writeQuiet(sql: Sql, owner: string, save: Save, l: QuietLead, step: QuietStep): Promise<{ ok: true } | { ok: false; error: string }> {
  // Claimed first, so two runs can't write it twice. A run that died leaves a claim that frees itself.
  const [c] = rows(await sql`INSERT INTO public.mockup_followups AS f (owner_id, lead_id, sent_on, step) SELECT ${owner}, id, stage_changed_at, ${step} FROM public.website_leads WHERE id = ${l.leadId}::uuid AND owner_id = ${owner} AND stage = 'sent'
    ON CONFLICT (lead_id, sent_on, step) DO UPDATE SET at = now() WHERE f.status = 'claiming' AND f.at < now() - interval '10 minutes' RETURNING id`);
  if (!c) return { ok: false, error: "" };
  const d = quietDraft(step, l), r = await save(sql, owner, { bot: "Cinder", job: "follow_up", channel: l.channel, business: l.business, email: l.email, personKey: l.key, contactId: l.contactId, subject: l.channel === "email" ? d.subject : "", body: d.body, reason: `Mockup sent ${step.replace("day_", "")} day${step === "day_1" ? "" : "s"} ago, no reply yet`, url: l.url, variant: "" }, { wait: true }).catch(e => ({ ok: false as const, error: e instanceof Error ? e.message.slice(0, 160) : "Couldn't save it." }));
  if (r.ok) { await sql`UPDATE public.mockup_followups SET status = 'queued', message_id = ${r.id}::uuid, at = now() WHERE id = ${String(c.id)}::uuid`; return { ok: true }; }
  await sql`DELETE FROM public.mockup_followups WHERE id = ${String(c.id)}::uuid AND status = 'claiming'`; return { ok: false, error: r.error || "Couldn't save it." };
}
/** Writes today's drafts, one per person at most. */
export async function runQuietFollowups(sql: Sql, owner: string, save: Save, now = new Date()): Promise<{ drafted: string[]; call: string[]; skipped: { who: string; why: string }[] }> {
  const out = { drafted: [] as string[], call: [] as string[], skipped: [] as { who: string; why: string }[] };
  for (const l of await quietLeads(sql, owner)) {
    const step = stepDue(l.sentOn, l.used, now) as QuietStep | null; if (!step) continue;
    if (l.lookedToday) { out.call.push(l.business); continue; } // they're on the call list instead; the step stays open for tomorrow
    const r = await writeQuiet(sql, owner, save, l, step); if (r.ok) out.drafted.push(l.business); else if (r.error) out.skipped.push({ who: l.business, why: r.error });
  }
  return out;
}
