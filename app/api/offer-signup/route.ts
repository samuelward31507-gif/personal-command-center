import { after } from "next/server";
import { neon } from "@neondatabase/serverless";
import { sanitizeForLog } from "@/lib/business-audit";
import { sendDirectEmail } from "@/lib/gmail-send";
import { onContact } from "@/lib/flows-db";
import { join, syncOne } from "@/lib/newsletter-db";
import { sendAlert } from "@/lib/notify";
import { DEMO_TAG, DEMO_TEXT, OFFER_EMAIL_TEXT, OFFER_TAG, UPDATES_TAG, UPDATES_TEXT, offerEmail, offerNotes, samePhone, validateOffer } from "@/lib/offer-signup";
import { allowEvent, clientIp } from "@/lib/rate-limit";
import { loadWorkspace } from "@/lib/workspace-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const SAVE_ERROR = "That didn't save. Try again.";
const reply = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/**
 * POST /api/offer-signup — the 25% popup on cinderrevenue.com, and the "Updates" box (kind: "updates"), which only saves
 * the address and sends nothing. The popup: Saves the lead tagged offer-25 with the wording they saw,
 * the time and the page, then sends one confirmation email. Never sends a text. "emailed" says whether that email really
 * went out, so the popup never promises one that did not. "Request a demo" is an update with demo: true: it also keeps the
 * name, business and what describes them, on the lead itself, and never overwrites something Sam already typed.
 */
export async function POST(request: Request) {
  const owner = process.env.CINDER_OWNER_ID?.trim();
  if (!owner || !process.env.DATABASE_URL) { console.error("Offer signup rejected: not configured"); return reply({ error: SAVE_ERROR }, 503); }
  const o = validateOffer(await request.json().catch(() => null));
  if (o === "spam") return reply({ ok: true, emailed: false });
  if ("error" in o) return reply({ error: o.error, field: true }, 400);
  if (!(await allowEvent("offer-ip", clientIp(request), 6, 60)) || !(await allowEvent("offer-all", "all", 300, 24 * 60))) return reply({ error: "Too many tries. Wait a little and try again." }, 429);

  const demo = o.demo, updates = o.kind === "updates", tag = demo ? DEMO_TAG : updates ? UPDATES_TAG : OFFER_TAG, from = demo ? "Website demo" : updates ? "Website updates" : "Website offer";
  const sql = neon(process.env.DATABASE_URL), now = new Date();
  let id = "", fresh = true, repeat = false;
  try {
    const [had] = await sql`SELECT id, phone FROM public.contacts WHERE owner_id = ${owner} AND lower(email) = ${o.email} ORDER BY updated_at DESC LIMIT 1` as { id: string; phone: string }[];
    if (had) {
      fresh = false; id = had.id;
      const [before] = await sql`SELECT 1 FROM public.contact_activities WHERE owner_id = ${owner} AND contact_id = ${id}::uuid AND notes LIKE ${`%[${tag}]%`} LIMIT 1`; repeat = !!before;
      // Consent only counts for the number it was given for, so a different number on file is left alone and noted.
      const consent = o.smsConsent && (!had.phone.trim() || samePhone(had.phone, o.phone));
      await sql`UPDATE public.contacts SET
          phone = CASE WHEN coalesce(trim(phone), '') = '' THEN ${o.phone} ELSE phone END,
          source = CASE WHEN coalesce(source, '') = '' THEN ${`${from} · ${tag}`} WHEN source LIKE ${`%${tag}%`} THEN source ELSE left(source || ${` · ${tag}`}, 200) END,
          sms_consent = sms_consent OR ${consent},
          sms_consent_at = CASE WHEN ${consent} AND NOT sms_consent THEN now() ELSE sms_consent_at END,
          sms_consent_source = CASE WHEN ${consent} AND NOT sms_consent THEN 'offer_popup' ELSE sms_consent_source END,
          first_name = CASE WHEN ${!!demo} AND coalesce(trim(last_name), '') = '' AND (coalesce(trim(first_name), '') = '' OR lower(first_name) = lower(split_part(email, '@', 1))) THEN ${demo?.first ?? ""} ELSE first_name END,
          last_name = CASE WHEN ${!!demo} AND coalesce(trim(last_name), '') = '' AND (coalesce(trim(first_name), '') = '' OR lower(first_name) = lower(split_part(email, '@', 1)) OR lower(first_name) = lower(${demo?.first ?? ""})) THEN ${demo?.last ?? ""} ELSE last_name END,
          company = CASE WHEN coalesce(trim(company), '') = '' THEN ${demo?.business ?? ""} ELSE company END,
          role = CASE WHEN coalesce(trim(role), '') = '' THEN ${demo?.role ?? ""} ELSE role END,
          follow_up_at = CASE WHEN ${!!demo} THEN coalesce(follow_up_at, now()::date) ELSE follow_up_at END,
          updated_at = now()
        WHERE id = ${id}::uuid AND owner_id = ${owner}`;
    } else {
      // The niche keeps them out of the cold email campaign: they came to us.
      const [row] = await sql`INSERT INTO public.contacts (owner_id, first_name, last_name, company, role, email, phone, status, source, niche, notes, follow_up_at, sms_consent, sms_consent_at, sms_consent_source)
        VALUES (${owner}, ${demo?.first ?? o.email.split("@")[0].slice(0, 80)}, ${demo?.last ?? ""}, ${demo?.business ?? ""}, ${demo?.role ?? ""}, ${o.email}, ${o.phone}, 'lead', ${`${from} · ${tag}`}, ${demo ? "Demo request" : updates ? "Updates signup" : "Offer signup"}, ${offerNotes(o, now)}, ${updates && !demo ? null : now.toISOString().slice(0, 10)}::date,
          ${o.smsConsent}, ${o.smsConsent ? now.toISOString() : null}::timestamptz, ${o.smsConsent ? "offer_popup" : ""}) RETURNING id` as { id: string }[];
      id = row.id;
    }
    await sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes) VALUES (${owner}, ${id}::uuid, 'note', 'note', 'other', ${offerNotes(o, now)})`;
  } catch (e) {
    console.error("Offer signup failed", { name: e instanceof Error ? e.name : typeof e, message: sanitizeForLog(e instanceof Error ? e.message : "") });
    return reply({ error: SAVE_ERROR }, 500);
  }

  // Saved. Nothing below may turn that into a failure.
  if (!repeat) after(() => onContact(sql as never, owner, "signup", id, `${tag}:${id}`, `Signed up on ${o.page}${demo ? ` and asked for a demo. What describes them: ${demo.role}` : ""}.`));
  // The box they filled in said they'd get emails, so they go on the list with that wording kept as proof.
  const onList = async () => {
    try {
      const j = await join(sql as never, owner, { email: o.email, first: demo?.first, role: demo?.role, business: demo?.business, contactId: id, list: updates ? "weekly_ai" : "booking_funnel", source: from, consent: demo ? DEMO_TEXT : updates ? UPDATES_TEXT : OFFER_EMAIL_TEXT });
      if (!j?.joined) return "They're NOT on the newsletter: their address bounced or they marked you as spam before.";
      after(() => syncOne(sql as never, owner, j.id)); // Resend's copy. If it fails, the daily job tries again.
      return `They're on your ${updates ? "Weekly" : "Booking funnel"} list.`;
    } catch (e) { console.error("Newsletter signup failed", { message: sanitizeForLog(e instanceof Error ? e.message : "") }); return "They did NOT make it onto the newsletter. Add them in Newsletter, under Subscribers."; }
  };
  if (updates) {
    const list = await onList(); // every time: someone who unsubscribed and signs up again means it
    if (!repeat) {
      const who = demo ? `${[demo.first, demo.last].filter(Boolean).join(" ")} (${o.email})` : o.email;
      await sendAlert({ subject: demo ? `Demo request: ${demo.business || demo.first}` : `Updates signup: ${o.email}`, lines: [`${who} ${demo ? "requested a demo" : "signed up for updates"} on the website${fresh ? "" : " (already in your CRM)"}.`, ...(demo ? [`What describes them: ${demo.role}.`, demo.business ? `Business: ${demo.business}.` : "No business name given."] : []), list], link: { label: "Open in Cinder", path: `/crm?contact=${id}` } }).catch(() => false);
    }
    return reply({ ok: true, emailed: false });
  }
  let emailed = repeat;
  if (!repeat) {
    const send = async () => {
      const ws = await loadWorkspace(owner), m = offerEmail(ws.businessName, ws.address);
      const r = await sendDirectEmail(sql, owner, ws, { to: o.email, subject: m.subject, body: m.body, contactId: id, kind: "offer confirmation" });
      if (!r.ok) console.error("Offer confirmation not sent", { error: r.error });
      return r.ok;
    };
    const [sent, list] = await Promise.all([send().catch(() => false), onList()]);
    emailed = sent;
    await sendAlert({ subject: `25% offer signup: ${o.email}`, lines: [
      `${o.email} just locked in the 25% offer${fresh ? "" : " (already in your CRM)"}.`, o.phone ? `Mobile: ${o.phone}. ${o.smsConsent ? "They agreed to texts." : "No text consent: do not text."}` : "No mobile number.",
      sent ? "Their confirmation email went out." : "Their confirmation email did NOT go out. Email them yourself.", list, "They still need to book the call.",
    ], link: { label: "Open in Cinder", path: `/crm?contact=${id}` } }).catch(() => false);
  } else {
    await onList();
    // A second signup says "check your email" only if the first email really went.
    const [was] = await sql`SELECT 1 FROM public.contact_activities WHERE owner_id = ${owner} AND contact_id = ${id}::uuid AND notes LIKE 'Direct email (offer confirmation)%' LIMIT 1`.catch(() => []);
    emailed = !!was;
  }
  return reply({ ok: true, emailed });
}
