// What happens by itself the moment a client pays or signs the $0 deal: their page is made, they join the client newsletter, and the onboarding link goes out from Sam's own domain.
// The link carries no price and no payment link. It never goes to someone Sam is holding, someone who opted out, or while all sending is stopped: then Sam gets the link to send himself.
import type { Sql } from "@/lib/bots-db";
import { ensureSite } from "@/lib/client-site-db";
import { customerEmailReady, sendCustomerEmail } from "@/lib/client-email";
import { holdFor, paused } from "@/lib/holds";
import { fromOk, isEmail } from "@/lib/newsletter";
import { addClients, siteOrigin } from "@/lib/newsletter-db";
import { sendAlert } from "@/lib/notify";
import { firstOf } from "@/lib/quiet-followups";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], s = (v: unknown) => (v == null ? "" : String(v));
export type OnboardStep = "first" | "24" | "72";
export const onboardText = (step: OnboardStep, p: { first: string; business: string }) => {
  const hey = p.first ? `Hey ${p.first},` : "Hey,";
  return step === "first" ? { subject: `${p.business}: six quick things for your website`, lines: [hey, `Thanks for going with me on the ${p.business} website. I need six quick things to build it. It takes about a minute, and you can do it on your phone.`, "Sam"] }
    : step === "24" ? { subject: `Quick reminder for the ${p.business} website`, lines: [hey, "I'm ready to start on your site. I just need those six things from you. It takes about a minute.", "Sam"] }
    : { subject: `Still need these for the ${p.business} website`, lines: [hey, "Your site is waiting on these six things. If something in there is confusing, reply here and I'll help.", "Sam"] };
};
/** Sends one of the three. Each is claimed before it goes, so two runs can't send it twice. */
export async function sendOnboard(sql: Sql, owner: string, leadId: string, step: OnboardStep): Promise<"sent" | "yours" | "no"> {
  const claim = step === "first" ? sql`UPDATE public.client_sites SET onboard_sent_at = now() WHERE lead_id = ${leadId}::uuid AND owner_id = ${owner} AND onboard_sent_at IS NULL AND onboard_done_at IS NULL RETURNING id, token` : step === "24" ? sql`UPDATE public.client_sites SET onboard_24_at = now() WHERE lead_id = ${leadId}::uuid AND owner_id = ${owner} AND onboard_24_at IS NULL AND onboard_done_at IS NULL RETURNING id, token` : sql`UPDATE public.client_sites SET onboard_72_at = now() WHERE lead_id = ${leadId}::uuid AND owner_id = ${owner} AND onboard_72_at IS NULL AND onboard_done_at IS NULL RETURNING id, token`;
  const [k] = rows(await claim); if (!k) return "no";
  const [l] = rows(await sql`SELECT coalesce(nullif(l.company, ''), l.name) AS name, l.name AS person, c.first_name, l.contact_id, lower(trim(coalesce(nullif((SELECT x.responses -> -1 ->> 'email' FROM public.website_lead_links x WHERE x.lead_id = l.id AND x.kind = 'close' AND x.status = 'chosen' ORDER BY x.responded_at DESC LIMIT 1), ''), nullif(l.email, ''), c.email, ''))) AS email,
      EXISTS (SELECT 1 FROM public.contact_suppressions z WHERE z.owner_id = l.owner_id AND (z.contact_id = l.contact_id OR (z.email_normalized <> '' AND z.email_normalized = lower(trim(coalesce(nullif(l.email, ''), c.email, '')))))) AS stopped FROM public.website_leads l LEFT JOIN public.contacts c ON c.id = l.contact_id AND c.owner_id = l.owner_id WHERE l.id = ${leadId}::uuid AND l.owner_id = ${owner}`);
  const name = s(l?.name) || "Your business", url = `${siteOrigin()}/onboard/${s(k.token)}`, from = process.env.CINDER_EMAIL_FROM?.trim() ?? "", email = s(l?.email), text = onboardText(step, { first: firstOf(s(l?.first_name) || s(l?.person), name), business: name });
  let why = !isEmail(email) ? "There's no email for them" : l?.stopped ? "They asked not to be contacted" : await holdFor(sql, owner, name, l?.contact_id ? s(l.contact_id) : null) ? "You're handling them" : await paused(sql, owner) ? "You stopped all sending" : !customerEmailReady() ? "Sending from cinderrevenue.com isn't set up yet" : !fromOk(`Sam <${from.replace(/^.*<|>.*$/g, "")}>`) ? "CINDER_EMAIL_FROM isn't on cinderrevenue.com" : "";
  if (!why) { const r = await sendCustomerEmail({ to: email, business: "Sam at Cinder", subject: text.subject, lines: text.lines, button: { label: "Fill it in", url }, foot: "Cinder Revenue Company", replyTo: isEmail(process.env.NEWSLETTER_REPLY_TO?.trim() ?? "") ? process.env.NEWSLETTER_REPLY_TO!.trim() : undefined }); if (!r.ok) why = r.error || "The email didn't go"; }
  await sql`UPDATE public.client_sites SET onboard_note = ${why ? `Not sent: ${why}` : `Sent to ${email}`}, updated_at = now() WHERE id = ${s(k.id)}::uuid`;
  if (why) await sendAlert({ subject: `Send ${name} their onboarding link`, lines: [`${why}, so it's yours to send.`, url], link: { label: "Open their record", path: l?.contact_id ? `/crm/client/${s(l.contact_id)}` : "/crm/client-success" } }).catch(() => false);
  return why ? "yours" : "sent";
}
/** Run after the money or the card is recorded. Never throws: a slow email can't undo a payment. */
export async function afterPaid(sql: Sql, owner: string, leadId: string): Promise<void> {
  const part = async (what: string, f: () => Promise<unknown>) => { try { await f(); } catch (e) { console.error(`After paid: ${what} failed`, e instanceof Error ? e.message.slice(0, 200) : e); } };
  await part("outcome", () => sql`UPDATE public.website_leads SET outreach_outcome = 'yes', mockup_outcome = 'yes_paid', nurture_status = '', resurface_at = NULL, pinned_at = NULL, stuck_at = NULL WHERE id = ${leadId}::uuid AND owner_id = ${owner}`);
  await part("page", () => ensureSite(sql, owner, leadId)); await part("newsletter", () => addClients(sql, owner)); await part("onboarding", () => sendOnboard(sql, owner, leadId, "first"));
}
