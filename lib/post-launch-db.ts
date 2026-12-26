import type { Sql } from "@/lib/bots-db";
import { denver, stepStatus, stepsView, type Step, type StepStatus, type StepView } from "@/lib/post-launch";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], iso = (v: unknown) => (v == null ? null : new Date(v instanceof Date ? v.toISOString() : String(v)).toISOString());
export type Launched = { leadId: string; contactId: string | null; business: string; launched_at: string; live_url: string; post_launch_steps: StepView[] };

/** Every launched client with their check-ins, or one of them. */
export async function launchedClients(sql: Sql, owner: string, who: { contactId?: string; leadId?: string } = {}): Promise<Launched[]> {
  const leads = rows(await sql`SELECT l.id, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS business, l.live_at, coalesce(nullif(s.site_url, ''), '') AS url
    FROM public.website_leads l LEFT JOIN public.client_sites s ON s.lead_id = l.id AND s.owner_id = l.owner_id
    WHERE l.owner_id = ${owner} AND l.stage = 'live' AND l.live_at IS NOT NULL AND (${who.contactId ?? null}::uuid IS NULL OR l.contact_id = ${who.contactId ?? null}::uuid) AND (${who.leadId ?? null}::uuid IS NULL OR l.id = ${who.leadId ?? null}::uuid) ORDER BY l.live_at DESC LIMIT 200`);
  if (!leads.length) return [];
  const steps = rows(await sql`SELECT p.lead_id, p.step, p.status, p.at, p.note = 'claiming' AS claiming, m.status AS message, coalesce(m.sent_at, m.decided_at, p.at) AS moved FROM public.post_launch_steps p LEFT JOIN public.bot_messages m ON m.id = p.message_id AND m.owner_id = p.owner_id
    WHERE p.owner_id = ${owner} AND p.lead_id = ANY (${leads.map(l => String(l.id))}::uuid[])`), today = denver(new Date());
  return leads.map(l => { const at = iso(l.live_at)!, got: Partial<Record<Step, { status: StepStatus; at: string | null }>> = {};
    for (const s of steps) if (String(s.lead_id) === String(l.id)) got[s.step as Step] = { status: stepStatus({ status: String(s.status), message: s.message ? String(s.message) : null, claiming: s.claiming === true }), at: iso(s.message ? s.moved : s.at) };
    return { leadId: String(l.id), contactId: l.contact_id ? String(l.contact_id) : null, business: String(l.business), launched_at: at, live_url: String(l.url), post_launch_steps: stepsView(at, got, today) }; });
}

type Marked = { ok: true; client: Launched } | { ok: false; error: string };
const find = async (sql: Sql, owner: string, contactId: string) => (await launchedClients(sql, owner, { contactId }))[0];
/** Grok says what happened to a check-in it handled itself. A draft in Messages speaks for itself, so that can't be overruled here. */
export async function markStep(sql: Sql, owner: string, contactId: string, step: Step, status: StepStatus, note = ""): Promise<Marked> {
  const c = await find(sql, owner, contactId); if (!c) return { ok: false, error: "That client hasn't launched yet." };
  const now = c.post_launch_steps.find(s => s.step === step)!.status;
  if (now === status) return { ok: true, client: c };
  if (now === "sent") return { ok: false, error: `${step} was already sent.` };
  const [held] = rows(await sql`SELECT m.status FROM public.post_launch_steps p JOIN public.bot_messages m ON m.id = p.message_id WHERE p.owner_id = ${owner} AND p.lead_id = ${c.leadId}::uuid AND p.step = ${step} AND m.status IN ('waiting', 'approved', 'sending')`);
  if (held) return { ok: false, error: `The ${step} draft is in Sam's Messages. It updates by itself when he sends or skips it.` };
  await sql`INSERT INTO public.post_launch_steps (owner_id, lead_id, step, status, note) VALUES (${owner}, ${c.leadId}::uuid, ${step}, ${status}, ${note.slice(0, 300)})
    ON CONFLICT (lead_id, step) DO UPDATE SET status = excluded.status, note = excluded.note, message_id = NULL, at = now()`;
  return { ok: true, client: (await find(sql, owner, contactId))! };
}
/** One bot gets a check-in, once. Claimed before the draft is written, so two runs can't both write it. */
export async function claimStep(sql: Sql, owner: string, contactId: string, step: Step): Promise<{ ok: true; leadId: string } | { ok: false; error: string }> {
  const c = await find(sql, owner, contactId); if (!c) return { ok: false, error: "That client hasn't launched yet. Nothing saved." };
  const now = c.post_launch_steps.find(s => s.step === step)!.status;
  if (now !== "pending") return { ok: false, error: `${step} is already ${now} for ${c.business}. Nothing saved.` };
  const got = rows(await sql`INSERT INTO public.post_launch_steps (owner_id, lead_id, step, status, note) VALUES (${owner}, ${c.leadId}::uuid, ${step}, 'pending', 'claiming')
    ON CONFLICT (lead_id, step) DO UPDATE SET status = 'pending', note = 'claiming', message_id = NULL, at = now() WHERE post_launch_steps.note <> 'claiming' OR post_launch_steps.at < now() - interval '2 minutes' RETURNING id`);
  return got.length ? { ok: true, leadId: c.leadId } : { ok: false, error: `${step} is being written right now. Nothing saved.` };
}
export const settleStep = async (sql: Sql, owner: string, leadId: string, step: Step, messageId: string | null) => { await sql`UPDATE public.post_launch_steps SET status = ${messageId ? "queued" : "pending"}, message_id = ${messageId}::uuid, note = '', at = now() WHERE owner_id = ${owner} AND lead_id = ${leadId}::uuid AND step = ${step} AND note = 'claiming'`; };
