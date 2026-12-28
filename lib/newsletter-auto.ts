// Keeps the two newsletters full by itself, and says when the next issue is due.
// Every prospect whose address works goes on the prospect list. Only the ones who said yes are ever emailed from it: Resend closes accounts that mail people who never signed up.
import { randomBytes } from "node:crypto";
import type { Sql } from "@/lib/bots-db";
import { isEmail } from "@/lib/newsletter";
import { addClients, ensureNewsletter, join } from "@/lib/newsletter-db";
import { firstOf } from "@/lib/quiet-followups";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], s = (v: unknown) => (v == null ? "" : String(v)), n = (v: unknown) => Number(v) || 0;
export const EVERY = { weekly_ai: 14, clients: 28 } as const;

export async function enrollEveryone(sql: Sql, owner: string, dry = false): Promise<{ prospects: number; clients: number; say: string }> {
  await ensureNewsletter(sql, owner);
  const c = rows(await sql`SELECT DISTINCT ON (lower(trim(c.email))) c.id, lower(trim(c.email)) AS email, c.first_name, c.company FROM public.contacts c WHERE c.owner_id = ${owner} AND trim(coalesce(c.email, '')) <> '' AND c.status <> 'client'
      AND NOT EXISTS (SELECT 1 FROM public.newsletter_subscribers x WHERE x.owner_id = c.owner_id AND x.email = lower(trim(c.email)))
      AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions z WHERE z.owner_id = c.owner_id AND (z.contact_id = c.id OR z.email_normalized = lower(trim(c.email))))
      AND NOT EXISTS (SELECT 1 FROM public.bot_events e WHERE e.owner_id = c.owner_id AND e.contact_id = c.id AND (e.kind IN ('stop', 'bounce') OR e.mood = 'no'))
      AND NOT EXISTS (SELECT 1 FROM public.contact_activities a WHERE a.owner_id = c.owner_id AND a.contact_id = c.id AND (a.outcome IN ('do_not_contact', 'not_interested') OR a.notes LIKE 'Email bounced%' OR a.notes LIKE 'Email undeliverable%'))
      AND NOT EXISTS (SELECT 1 FROM public.website_leads l WHERE l.owner_id = c.owner_id AND l.contact_id = c.id AND (l.stage IN ('paid', 'live') OR l.card_on_file_at IS NOT NULL)) ORDER BY lower(trim(c.email)), c.created_at LIMIT 500`).filter(x => isEmail(s(x.email)));
  const p = rows(await sql`SELECT DISTINCT ON (lower(trim(p.email))) lower(trim(p.email)) AS email, p.name FROM public.referral_partners p WHERE p.owner_id = ${owner} AND trim(coalesce(p.email, '')) <> '' AND NOT EXISTS (SELECT 1 FROM public.newsletter_subscribers x LEFT JOIN public.newsletter_memberships m ON m.subscriber_id = x.id LEFT JOIN public.newsletter_lists l ON l.id = m.list_id WHERE x.owner_id = p.owner_id AND x.email = lower(trim(p.email)) AND (x.status <> 'active' OR l.key = 'clients')) LIMIT 200`).filter(x => isEmail(s(x.email)));
  let prospects = c.length, clients = p.length;
  if (!dry) {
    prospects = 0; clients = 0;
    for (const x of c) {
      const [r] = rows(await sql`INSERT INTO public.newsletter_subscribers (owner_id, email, first_name, contact_id, token, source) VALUES (${owner}, ${s(x.email)}, ${firstOf(s(x.first_name), s(x.company))}, ${s(x.id)}::uuid, ${randomBytes(24).toString("base64url")}, 'Prospect') ON CONFLICT (owner_id, email) DO NOTHING RETURNING id`); if (!r) continue;
      await sql`INSERT INTO public.newsletter_memberships (owner_id, subscriber_id, list_id, source) SELECT ${owner}, ${s(r.id)}::uuid, id, 'Prospect' FROM public.newsletter_lists WHERE owner_id = ${owner} AND key = 'cold_nurture' ON CONFLICT DO NOTHING`; prospects++;
    }
    for (const x of p) if ((await join(sql, owner, { email: s(x.email), first: s(x.name).split(" ")[0], list: "clients", source: "Partner", consent: "Referral partner of Cinder" }))?.joined) clients++;
    clients += await addClients(sql, owner);
  }
  const [t] = rows(await sql`SELECT count(DISTINCT x.id) FILTER (WHERE l.key IN ('weekly_ai', 'cold_nurture'))::int AS all, count(DISTINCT x.id) FILTER (WHERE l.key = 'weekly_ai' AND m.status = 'active' AND x.consent_at IS NOT NULL)::int AS yes FROM public.newsletter_subscribers x JOIN public.newsletter_memberships m ON m.subscriber_id = x.id JOIN public.newsletter_lists l ON l.id = m.list_id WHERE x.owner_id = ${owner} AND x.status = 'active'`);
  return { prospects, clients, say: `${n(t?.all)} prospects enrolled, ${n(t?.yes)} have said yes and can be emailed.` };
}
/** One line for each newsletter that's due and has somebody to get it. */
export async function issuesDue(sql: Sql, owner: string, now = new Date()): Promise<string[]> {
  const r = rows(await sql`SELECT l.key, (SELECT max(coalesce(i.sent_at, i.scheduled_at)) FROM public.newsletter_issues i WHERE i.list_id = l.id AND i.status IN ('sent', 'scheduled', 'sending')) AS last, (SELECT nullif(i.title, '') FROM public.newsletter_issues i WHERE i.list_id = l.id AND i.status = 'draft' ORDER BY i.created_at LIMIT 1) AS draft,
      (SELECT count(*)::int FROM public.newsletter_memberships m JOIN public.newsletter_subscribers x ON x.id = m.subscriber_id WHERE m.list_id = l.id AND m.status = 'active' AND x.status = 'active' AND x.consent_at IS NOT NULL) AS people FROM public.newsletter_lists l WHERE l.owner_id = ${owner} AND l.key IN ('weekly_ai', 'clients') ORDER BY l.key DESC`);
  return r.flatMap(x => { const last = x.last ? new Date(x.last instanceof Date ? x.last.toISOString() : s(x.last)) : null; if (!n(x.people) || (last && now.getTime() - last.getTime() < EVERY[x.key as "clients"] * 864e5 - 36e5)) return []; const name = x.key === "clients" ? "Client and partner newsletter" : "Prospect newsletter";
    return [`${name}: ${last ? `last one went out ${last.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/Denver" })}` : "nothing sent yet"}. ${n(x.people)} ${n(x.people) === 1 ? "person" : "people"} can get it. ${x.draft ? `Next draft: ${s(x.draft)}.` : "There's no draft yet."}`]; });
}
