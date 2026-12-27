// Call notes on a contact: read them, show Sam what was found, then save only what he ticks. Whatever it writes goes to Approvals and nowhere else.
import { claudeText } from "@/lib/ai-text";
import { copyProblem, type BotMessage } from "@/lib/bots";
import { saveMessage, type Sql } from "@/lib/bots-db";
import { FIELDS, isField, plainFollowUp, READ_PROMPT, readBack, withProposal, type Field, type Read } from "@/lib/call-sync";
import { reach } from "@/lib/client-care-db";
import { cleanOptions } from "@/lib/client-links";
import { hashToken, newSigningToken } from "@/lib/esign";
import { callCost } from "@/lib/flows";
import { siteOrigin } from "@/lib/newsletter-db";
import { versionOf } from "@/lib/website-agreement";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], s = (v: unknown) => (v == null ? "" : String(v));
export type Intel = Record<Field, string> & { at: string | null };
export type Sync = Read & { id: string; message: string; had: Intel; to: string; deal: { id: string; price: number | null; link: "open" | "none" } | null };
export async function intelOf(sql: Sql, owner: string, contactId: string): Promise<Intel> { const [r] = rows(await sql`SELECT * FROM public.contact_intel WHERE contact_id = ${contactId}::uuid AND owner_id = ${owner}`); return { decision_maker: s(r?.decision_maker), timeline: s(r?.timeline), budget: s(r?.budget), objections: s(r?.objections), at: r ? new Date(r.updated_at instanceof Date ? r.updated_at.toISOString() : s(r.updated_at)).toISOString() : null }; }
const dealOf = async (sql: Sql, owner: string, contactId: string) => rows(await sql`SELECT l.id, l.company, l.name, l.mockup_link, l.website_price, EXISTS (SELECT 1 FROM public.website_lead_links k WHERE k.lead_id = l.id AND k.owner_id = l.owner_id AND k.kind = 'close' AND k.status IN ('open', 'chosen') AND k.expires_at > now()) AS linked FROM public.website_leads l WHERE l.owner_id = ${owner} AND l.contact_id = ${contactId}::uuid AND l.stage NOT IN ('lost', 'paid', 'live') AND l.card_on_file_at IS NULL ORDER BY l.updated_at DESC LIMIT 1`)[0];
/** Reads the notes. The notes themselves are kept; nothing on their record changes yet. */
export async function readCall(sql: Sql, owner: string, contactId: string, notes: string): Promise<Sync | { error: string }> {
  const body = notes.trim().slice(0, 40_000); if (body.length < 12) return { error: "Paste the transcript or write a sentence or two." }; const key = process.env.ANTHROPIC_API_KEY?.trim(); if (!key) return { error: "AI isn't connected, so it can't read these." };
  const to = await reach(sql, owner, contactId); if (!to) return { error: "They aren't in the CRM." }; let cost = 0; const got = await claudeText({ apiKey: key, label: "call notes", system: READ_PROMPT, user: `Business: ${to.business}\nNotes:\n${body}`, maxTokens: 1200, timeoutMs: 45_000, onUsage: (i, o) => { cost += callCost(i, o); } }).catch(() => ""), read = readBack(got, body); if (!read) return { error: "AI couldn't read that. Try again in a minute." };
  const [n] = rows(await sql`INSERT INTO public.call_notes (owner_id, contact_id, body, found, cost) VALUES (${owner}, ${contactId}::uuid, ${body}, ${JSON.stringify(read)}::jsonb, ${cost}) RETURNING id`), l = await dealOf(sql, owner, contactId);
  return { ...read, id: s(n.id), message: read.next || plainFollowUp(to.first), had: await intelOf(sql, owner, contactId), to: to.key ? to.channel : "", deal: l ? { id: s(l.id), price: l.website_price == null ? null : Number(l.website_price), link: l.linked === true ? "open" : "none" } : null };
}
export type Apply = { fields: Record<string, unknown>; message: string; proposal: { name: string; setup: number; monthly: number } | null };
/** Saves the ticked facts, then puts the message, with the proposal in it if he wants one, in Approvals. Once per set of notes. */
export async function applyCall(sql: Sql, owner: string, noteId: string, a: Apply): Promise<{ ok: true; saved: number; queued: boolean; why: string } | { error: string }> {
  const fields = Object.entries(a.fields ?? {}).filter((x): x is [Field, string] => isField(x[0]) && typeof x[1] === "string" && !!x[1].trim()).map(([k, v]) => [k, v.replace(/\s+/g, " ").trim().slice(0, 200)] as const), text = a.message.trim().slice(0, 3000), bad = text ? copyProblem(text) : ""; if (bad) return { error: bad }; if (!fields.length && !text) return { error: "There's nothing to save." };
  const opts = a.proposal ? cleanOptions([{ name: a.proposal.name || "Website", setup: a.proposal.setup, monthly: a.proposal.monthly, includes: [] }]) : null; if (opts && "error" in opts) return { error: opts.error }; if (opts && !text) return { error: "The proposal goes out inside the message, so write one." };
  const [n] = rows(await sql`UPDATE public.call_notes SET applied_at = now(), applied = ${JSON.stringify({ fields: Object.fromEntries(fields), message: text, proposal: a.proposal })}::jsonb WHERE id = ${noteId}::uuid AND owner_id = ${owner} AND applied_at IS NULL RETURNING contact_id`); if (!n) return { error: "Those notes were already saved." }; const contact = s(n.contact_id), v = Object.fromEntries(fields) as Partial<Record<Field, string>>;
  if (fields.length) { await sql`INSERT INTO public.contact_intel AS x (contact_id, owner_id, decision_maker, timeline, budget, objections) VALUES (${contact}::uuid, ${owner}, ${v.decision_maker ?? ""}, ${v.timeline ?? ""}, ${v.budget ?? ""}, ${v.objections ?? ""}) ON CONFLICT (contact_id) DO UPDATE SET decision_maker = coalesce(nullif(excluded.decision_maker, ''), x.decision_maker), timeline = coalesce(nullif(excluded.timeline, ''), x.timeline), budget = coalesce(nullif(excluded.budget, ''), x.budget), objections = coalesce(nullif(excluded.objections, ''), x.objections), updated_at = now() WHERE x.owner_id = ${owner}`;
    await sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes) VALUES (${owner}, ${contact}::uuid, 'note', 'note', 'completed', ${`From the call. ${fields.map(([k, x]) => `${FIELDS[k]}: ${x}`).join(". ")}`})`; }
  if (!text) return { ok: true, saved: fields.length, queued: false, why: "" };
  const to = await reach(sql, owner, contact), stop = (why: string) => ({ ok: true as const, saved: fields.length, queued: false, why }); if (!to?.key) return stop("There's no email or DM for them, so the message wasn't queued."); let url = "", link = "";
  if (opts) { const l = await dealOf(sql, owner, contact); if (!l) return stop("They have no open deal, so there's nothing to put a proposal on."); if (l.linked) return stop("They already have a signing link. Making another would break it."); const token = newSigningToken(), site = s(l.mockup_link), [k] = rows(await sql`INSERT INTO public.website_lead_links (owner_id, lead_id, kind, token_hash, payload) VALUES (${owner}, ${s(l.id)}::uuid, 'close', ${hashToken(token)}, ${JSON.stringify({ business: s(l.company || l.name).slice(0, 120), options: opts.ok, agreement: versionOf(opts.ok[0]), mockupUrl: /^https:\/\//i.test(site) ? site : null })}::jsonb) RETURNING id`); link = s(k.id); url = `${siteOrigin()}/choose/${token}`; }
  const r = await saveMessage(sql, owner, { bot: "Cinder", job: opts ? "quote" : "follow_up", channel: to.channel, business: to.business, email: to.email, personKey: to.key, contactId: contact, subject: to.channel === "email" ? `Good talking with you, ${to.business}`.slice(0, 120) : "", body: withProposal(text, url), reason: opts ? "From your call, with a proposal in it" : "From your call", url: to.url, variant: "" } as BotMessage, { wait: true });
  // A signing link nobody will be sent is switched off again.
  if (!r.ok) { if (link) await sql`UPDATE public.website_lead_links SET status = 'void', updated_at = now() WHERE id = ${link}::uuid AND owner_id = ${owner} AND status = 'open'`; return stop(r.error); }
  await sql`UPDATE public.call_notes SET message_id = ${r.id}::uuid, link_id = ${link || null}::uuid WHERE id = ${noteId}::uuid AND owner_id = ${owner}`; return { ok: true, saved: fields.length, queued: true, why: "" };
}
