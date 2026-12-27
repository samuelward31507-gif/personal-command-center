// Day 90: ask a happy client for a few words and for anyone else who needs a site. A draft for Sam, never sent by itself.
import type { Sql } from "@/lib/bots-db";
import { liveSites, queue, reach } from "@/lib/client-care-db";
import { newSigningToken } from "@/lib/esign";
import { listed } from "@/lib/client-care";
import { siteOrigin } from "@/lib/newsletter-db";
import { makeCode, partnerLink } from "@/lib/referrals";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], s = (v: unknown) => (v == null ? "" : String(v));
export const ASK_FROM = 90, ASK_UNTIL = 120;
/** Never names a rate. What a referral pays is in the partner agreement, and a $1,000 buyout or a monthly plan pays nothing. */
export const askText = (p: { first: string; business: string; words: string; link: string }) => `${p.first ? `Hey ${p.first}, ` : "Hey, "}the ${p.business} site has been live about 3 months now.${p.words ? ` If it's been good for you, would you leave me a couple of sentences here? ${p.words}` : ""}\n\nAnd if you know another owner who needs a site, send them this so I know it came from you: ${p.link}\n\nThere's a referral program too. Tell me if you want in and I'll send you how it works.`;
/** One ask per client, ever, between day 90 and day 120. Anyone who looks unhappy is left alone. Turned away by a hold or a waiting draft, it tries again tomorrow. */
export async function runReferralAsks(sql: Sql, owner: string): Promise<{ drafted: string[]; skipped: { name: string; why: string }[] }> {
  const out: Awaited<ReturnType<typeof runReferralAsks>> = { drafted: [], skipped: [] }, due = rows(await sql`SELECT l.id, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name, l.email, l.phone FROM public.website_leads l WHERE l.owner_id = ${owner} AND l.stage = 'live' AND l.contact_id IS NOT NULL AND l.live_at <= now() - make_interval(days => ${ASK_FROM}) AND l.live_at > now() - make_interval(days => ${ASK_UNTIL}) AND NOT EXISTS (SELECT 1 FROM public.referral_asks a WHERE a.lead_id = l.id) ORDER BY l.live_at LIMIT 20`); if (!due.length) return out;
  const worry = new Map((await liveSites(sql, owner)).map(x => [x.leadId, x.churn || x.problem]));
  for (const l of due) {
    const name = s(l.name), why = worry.get(s(l.id)); if (why) { out.skipped.push({ name, why }); continue; }
    const [mine] = rows(await sql`INSERT INTO public.referral_asks (owner_id, lead_id) VALUES (${owner}, ${s(l.id)}::uuid) ON CONFLICT (lead_id) DO NOTHING RETURNING id`); if (!mine) continue; const to = await reach(sql, owner, s(l.contact_id)), drop = async (w: string) => { await sql`DELETE FROM public.referral_asks WHERE id = ${s(mine.id)}::uuid AND status = 'claiming'`; out.skipped.push({ name, why: w }); }; if (!to?.key) { await drop("There's no email or DM for them"); continue; }
    // Their own partner record, so anyone they send is tied to them from the first booking.
    let [p] = rows(await sql`SELECT id, code FROM public.referral_partners WHERE owner_id = ${owner} AND (client_lead_id = ${s(l.id)}::uuid OR (${to.email}::text <> '' AND lower(email) = ${to.email})) ORDER BY (client_lead_id IS NOT NULL) DESC, created_at LIMIT 1`);
    if (!p) { const taken = rows(await sql`SELECT code FROM public.referral_partners`).map(x => s(x.code)); [p] = rows(await sql`INSERT INTO public.referral_partners (owner_id, name, email, phone, code, notes, client_lead_id) VALUES (${owner}, ${to.first ? `${to.first}, ${name}` : name}, ${to.email}, ${s(l.phone)}, ${makeCode(to.first || name, taken)}, 'A client. Added for their Day 90 ask. Send the partner agreement before paying them.', ${s(l.id)}::uuid) RETURNING id, code`); }
    let [t] = rows(await sql`SELECT token, status FROM public.testimonials WHERE owner_id = ${owner} AND lead_id = ${s(l.id)}::uuid ORDER BY (status = 'submitted') DESC, created_at LIMIT 1`); if (!t) [t] = rows(await sql`INSERT INTO public.testimonials (owner_id, lead_id, token) VALUES (${owner}, ${s(l.id)}::uuid, ${newSigningToken()}) RETURNING token, status`);
    const q = await queue(sql, owner, s(l.contact_id), { business: name, subject: `Quick favor, ${name}`.slice(0, 120), body: askText({ first: to.first, business: name, words: t.status === "submitted" ? "" : `${siteOrigin()}/testimonial/${s(t.token)}`, link: partnerLink(s(p.code)) }), reason: `Live ${ASK_FROM} days. ${listed([...(t.status === "submitted" ? [] : ["their words"]), "a referral"])}`.replace(/^(.)/, x => x.toUpperCase()) });
    if (!q.ok) { await drop(q.error); continue; } await sql`UPDATE public.referral_asks SET status = 'queued', message_id = ${q.id}::uuid, partner_id = ${s(p.id)}::uuid WHERE id = ${s(mine.id)}::uuid`; out.drafted.push(name);
  } return out;
}
