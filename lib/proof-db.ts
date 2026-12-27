// Database side of the proof bank. New mockups join by themselves; what Sam tags or hides stays the way he left it.
import type { Sql } from "@/lib/bots-db";
import { closest, DEMOS, guessNiche, isNiche, type Proof } from "@/lib/proof";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], s = (v: unknown) => (v == null ? "" : String(v)), row = (r: Row): Proof => ({ id: s(r.id), name: s(r.name), niche: s(r.niche), url: s(r.url), cover: s(r.cover), kind: r.kind as Proof["kind"], leadId: r.lead_id ? s(r.lead_id) : null, hidden: !!r.hidden_at });
export async function proofBank(sql: Sql, owner: string): Promise<Proof[]> {
  const fresh = rows(await sql`SELECT l.id, coalesce(nullif(l.company, ''), l.name) AS name, l.mockup_link, l.mockup_cover, l.stage, c.niche, k.site_url, p.id AS had, p.kind, p.url FROM public.website_leads l LEFT JOIN public.contacts c ON c.id = l.contact_id AND c.owner_id = l.owner_id LEFT JOIN public.client_sites k ON k.lead_id = l.id LEFT JOIN public.proof_sites p ON p.lead_id = l.id AND p.owner_id = l.owner_id WHERE l.owner_id = ${owner} AND l.stage <> 'lost' AND l.mockup_link LIKE 'https://%'`);
  for (const l of fresh) { const live = l.stage === "live", url = live && /^https:\/\//.test(s(l.site_url)) ? s(l.site_url) : s(l.mockup_link), kind = live ? "live" : "concept";
    if (!l.had) await sql`INSERT INTO public.proof_sites (owner_id, key, lead_id, name, niche, url, cover, kind) VALUES (${owner}, ${"lead:" + s(l.id)}, ${s(l.id)}::uuid, ${s(l.name)}, ${guessNiche(s(l.name), s(l.niche))}, ${url}, ${s(l.mockup_cover)}, ${kind}) ON CONFLICT (owner_id, key) DO NOTHING`; else if (l.kind !== kind || l.url !== url) await sql`UPDATE public.proof_sites SET kind = ${kind}, url = ${url}, cover = ${s(l.mockup_cover)}, updated_at = now() WHERE id = ${s(l.had)}::uuid AND owner_id = ${owner}`; }
  for (const d of DEMOS) await sql`INSERT INTO public.proof_sites (owner_id, key, name, niche, url, kind) SELECT ${owner}, ${d.key}, ${d.name}, ${d.niche}, ${d.url}, 'demo' WHERE NOT EXISTS (SELECT 1 FROM public.proof_sites WHERE owner_id = ${owner} AND key = ${d.key}) ON CONFLICT (owner_id, key) DO NOTHING`;
  return rows(await sql`SELECT p.* FROM public.proof_sites p LEFT JOIN public.website_leads l ON l.id = p.lead_id WHERE p.owner_id = ${owner} AND (l.id IS NULL OR l.stage <> 'lost') ORDER BY (p.hidden_at IS NOT NULL), (p.kind = 'live') DESC, p.name LIMIT 200`).map(row);
}
export async function tagProof(sql: Sql, owner: string, id: string, v: { niche?: unknown; hidden?: unknown }): Promise<boolean> {
  if (v.niche !== undefined && v.niche !== "" && !isNiche(v.niche)) return false; const niche = v.niche === undefined ? null : s(v.niche), hidden = typeof v.hidden === "boolean" ? v.hidden : null;
  return rows(await sql`UPDATE public.proof_sites SET niche = coalesce(${niche}::text, niche), hidden_at = CASE WHEN ${hidden}::boolean IS NULL THEN hidden_at WHEN ${hidden}::boolean THEN coalesce(hidden_at, now()) END, updated_at = now() WHERE id = ${id}::uuid AND owner_id = ${owner} RETURNING id`).length > 0;
}
/** The one to show this person. Never their own mockup. */
export async function proofFor(sql: Sql, owner: string, niche: string, leadId: string | null = null) { const list = async () => rows(await sql`SELECT p.* FROM public.proof_sites p LEFT JOIN public.website_leads l ON l.id = p.lead_id WHERE p.owner_id = ${owner} AND p.hidden_at IS NULL AND (l.id IS NULL OR l.stage <> 'lost')`).map(row); let all = await list(); if (!all.length) { await proofBank(sql, owner); all = await list(); } return closest(all, niche, leadId); }
