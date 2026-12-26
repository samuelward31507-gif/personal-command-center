// A conversation becomes a deal, and a finished conversation can be put back. Takes the sql handle, so tests can run it on a local Postgres.
import { isStopped, type Sql } from "@/lib/bots-db";
import { mockupDueAt } from "@/lib/mockups";
import { isUuid } from "@/lib/agent-api";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[];
const WHERE: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", facebook_group: "Facebook", tiktok: "TikTok", email: "email", linkedin: "LinkedIn", text: "text" };

/** They want a mockup: one open deal per business, tied to the conversation it came from. Tapping twice gives the same deal. */
export async function dealFromChat(sql: Sql, owner: string, key: string, dueHours: number): Promise<{ ok: true; contactId: string; name: string; had: boolean } | { ok: false; error: string }> {
  const [t] = rows(await sql`SELECT channel, person_key, contact_id, business, body, kind FROM public.bot_events WHERE owner_id = ${owner} AND person_key <> '' AND kind IN ('sent', 'reply') AND coalesce(contact_id::text, person_key) = ${key} ORDER BY (kind = 'reply') DESC, occurred_at DESC LIMIT 1`);
  if (!t) return { ok: false, error: "There's no conversation here yet." };
  const pk = String(t.person_key), email = pk.startsWith("e:") ? pk.slice(2) : "";
  let id = isUuid(key) ? key : null, name = String(t.business || "").trim();
  if (await isStopped(sql, owner, { personKey: pk, contactId: id, email, business: name })) return { ok: false, error: "They asked not to be contacted." };
  if (id) {
    const [c] = rows(await sql`SELECT company, first_name, last_name FROM public.contacts WHERE owner_id = ${owner} AND id = ${id}::uuid`);
    if (!c) return { ok: false, error: "That contact is gone. Refresh and try again." };
    name = String(c.company || "").trim() || name || [c.first_name, c.last_name].filter(Boolean).join(" ");
  } else {
    name = name || email || pk.replace(/^[a-z_]+:/, "");
    const at = (p: string) => (pk.startsWith(p) ? pk.slice(p.length) : "");
    const [c] = rows(await sql`INSERT INTO public.contacts (owner_id, first_name, company, email, status, source, notes, instagram, facebook) VALUES (${owner}, '', ${name}, ${email}, 'prospect', ${"Grok: " + (WHERE[String(t.channel)] ?? "message")}, 'Added when you made them a deal.', ${at("instagram:")}, ${at("facebook:")}) RETURNING id`);
    id = String(c.id);
    await sql`UPDATE public.bot_events SET contact_id = ${id}::uuid WHERE owner_id = ${owner} AND person_key = ${pk} AND contact_id IS NULL`;
    await sql`UPDATE public.bot_messages SET contact_id = ${id}::uuid WHERE owner_id = ${owner} AND person_key = ${pk} AND contact_id IS NULL`;
  }
  const said = t.kind === "reply" && t.body ? `They wrote on ${WHERE[String(t.channel)] ?? "a message"}: "${String(t.body).replace(/\s+/g, " ").trim().slice(0, 400)}"` : "", now = new Date().toISOString();
  const made = rows(await sql`INSERT INTO public.website_leads (owner_id, contact_id, name, company, email, source, booked_at, mockup_due_at, notes)
    SELECT ${owner}, ${id}::uuid, '', ${name}, ${email}, 'other', ${now}::timestamptz, ${mockupDueAt(now, dueHours)}::timestamptz, ${said}
    WHERE NOT EXISTS (SELECT 1 FROM public.website_leads WHERE owner_id = ${owner} AND contact_id = ${id}::uuid AND stage <> 'lost') RETURNING id`);
  return { ok: true, contactId: id, name, had: !made.length };
}

/** "I handled it": their replies stop asking for him, and a draft that was waiting is set aside. Returns what changed so it can be undone. */
export async function finish(sql: Sql, owner: string, key: string): Promise<{ replies: string[]; drafts: string[] }> {
  const r = rows(await sql`UPDATE public.bot_events SET handled_at = now() WHERE owner_id = ${owner} AND kind = 'reply' AND handled_at IS NULL AND coalesce(contact_id::text, person_key) = ${key} RETURNING id`);
  const d = rows(await sql`UPDATE public.bot_messages SET status = 'replaced', updated_at = now() WHERE owner_id = ${owner} AND status = 'waiting' AND coalesce(contact_id::text, person_key) = ${key} RETURNING id`);
  return { replies: r.map(x => String(x.id)), drafts: d.map(x => String(x.id)) };
}
export async function unfinish(sql: Sql, owner: string, replies: string[], drafts: string[]) {
  const a = replies.filter(isUuid).slice(0, 200), b = drafts.filter(isUuid).slice(0, 50);
  if (a.length) await sql`UPDATE public.bot_events SET handled_at = NULL WHERE owner_id = ${owner} AND id = ANY (${a}::uuid[])`;
  if (b.length) await sql`UPDATE public.bot_messages SET status = 'waiting', updated_at = now() WHERE owner_id = ${owner} AND id = ANY (${b}::uuid[]) AND status = 'replaced'`;
}
/** Take back a message Grok hasn't picked up yet. It goes back to being a draft, so nothing he typed is lost. */
export async function takeBack(sql: Sql, owner: string, id: string): Promise<{ ok: boolean; error?: string }> {
  const r = rows(await sql`UPDATE public.bot_messages SET status = 'waiting', approved_by = '', decided_at = NULL, updated_at = now() WHERE owner_id = ${owner} AND id = ${id}::uuid AND status = 'approved' RETURNING id`);
  return r.length ? { ok: true } : { ok: false, error: "Too late, Grok already has it." };
}
