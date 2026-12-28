// The hourly look: what's stuck, who opened and got no answer, whose card failed, who hasn't filled in the form, and the Friday numbers. Sam is told each thing once.
// Nothing here messages a client except the two onboarding reminders. Card nudges are drafts in his queue.
import type { Sql } from "@/lib/bots-db";
import { queue, reach } from "@/lib/client-care-db";
import { FUNNEL_CHANNELS, pct, usd, type Funnel } from "@/lib/funnels";
import { loadFunnels } from "@/lib/funnels-db";
import { sendAlert, type Alert } from "@/lib/notify";
import { sendOnboard } from "@/lib/paid";
import { GRACE_DAYS } from "@/lib/website-agreement";

type Row = Record<string, unknown>;
const rows = (r: unknown) => r as Row[], s = (v: unknown) => (v == null ? "" : String(v)), n = (v: unknown) => Number(v) || 0, date = (v: unknown) => new Date(v instanceof Date ? v.toISOString() : s(v));
const clock = (now: Date) => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Denver", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(now).map(x => [x.type, x.value])); return { hour: Number(p.hour), day: p.weekday, date: now.toLocaleDateString("en-CA", { timeZone: "America/Denver" }) }; };
/** Claimed before it's sent and given back if it didn't go, so an outage doesn't swallow an alert. */
async function once(sql: Sql, owner: string, keys: string[], make: (fresh: string[]) => Alert): Promise<number> {
  if (!keys.length) return 0; const fresh = rows(await sql`INSERT INTO public.watch_alerts (owner_id, key) SELECT ${owner}, k FROM unnest(${keys}::text[]) k ON CONFLICT DO NOTHING RETURNING key`).map(r => s(r.key)); if (!fresh.length) return 0;
  const a = make(fresh), ok = await sendAlert(a).catch(() => false); if (ok) await sql`UPDATE public.watch_alerts SET subject = ${a.subject} WHERE owner_id = ${owner} AND key = ANY (${fresh})`; else await sql`DELETE FROM public.watch_alerts WHERE owner_id = ${owner} AND key = ANY (${fresh})`; return ok ? fresh.length : 0;
}
export const HOURS = { pick: 24, hot: 2 } as const;
/** Someone said yes to a mockup more than a day ago and no flagship has been picked. */
export const waitingPicks = async (sql: Sql, owner: string, now = new Date()) => rows(await sql`SELECT l.id, coalesce(nullif(l.company, ''), l.name) AS name, l.booked_at FROM public.website_leads l WHERE l.owner_id = ${owner} AND l.stage IN ('booked', 'in_progress') AND l.flagship_picked_at IS NULL AND l.mockup_link = '' AND l.mockup_cover = '' AND NOT EXISTS (SELECT 1 FROM public.preview_files f WHERE f.lead_id = l.id) AND l.booked_at < ${now.toISOString()}::timestamptz - make_interval(hours => ${HOURS.pick}::int) ORDER BY l.booked_at LIMIT 50`);
/** They opened their preview more than two hours ago and nobody has reached out since. */
export const coldHot = async (sql: Sql, owner: string, now = new Date()) => rows(await sql`SELECT l.id, coalesce(nullif(l.company, ''), l.name) AS name, l.preview_last_open_at AS at, l.preview_open_count AS opens, coalesce(nullif(c.phone, ''), l.phone, '') AS phone FROM public.website_leads l LEFT JOIN public.contacts c ON c.id = l.contact_id AND c.owner_id = l.owner_id WHERE l.owner_id = ${owner} AND l.stage IN ('sent', 'approved') AND l.card_on_file_at IS NULL
    AND l.preview_last_open_at BETWEEN ${now.toISOString()}::timestamptz - interval '48 hours' AND ${now.toISOString()}::timestamptz - make_interval(hours => ${HOURS.hot}::int)
    AND NOT EXISTS (SELECT 1 FROM public.bot_events e WHERE e.owner_id = l.owner_id AND e.contact_id = l.contact_id AND e.kind = 'sent' AND e.occurred_at > l.preview_last_open_at) AND NOT EXISTS (SELECT 1 FROM public.contact_activities a WHERE a.owner_id = l.owner_id AND a.contact_id = l.contact_id AND a.occurred_at > l.preview_last_open_at) ORDER BY l.preview_last_open_at LIMIT 50`);
async function stuck(sql: Sql, owner: string, now: Date): Promise<number> {
  const picks = await waitingPicks(sql, owner, now), hot = await coldHot(sql, owner, now), of = (f: string[], list: Row[]) => list.filter(l => f.some(k => k.includes(s(l.id))));
  return await once(sql, owner, picks.map(l => `pick:${s(l.id)}`), f => { const l = of(f, picks); return { subject: l.length === 1 ? `${s(l[0].name)} has waited a day for you to pick a direction` : `${l.length} mockups have waited a day for you to pick a direction`, lines: l.map(x => `${s(x.name)}: asked ${date(x.booked_at).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/Denver" })}`), link: { label: "Open Automations", path: "/crm/automations?flow=flagship_build" } }; })
    + await once(sql, owner, hot.map(l => `hot:${s(l.id)}:${date(l.at).toLocaleDateString("en-CA", { timeZone: "America/Denver" })}`), f => { const l = of(f, hot); return { subject: l.length === 1 ? `Call ${s(l[0].name)}. They opened it and nobody has reached out` : `${l.length} people opened their preview and nobody has reached out`, lines: l.map(x => `${s(x.name)}: ${n(x.opens)} ${n(x.opens) === 1 ? "open" : "opens"}${s(x.phone) ? `, ${s(x.phone)}` : ""}`), link: { label: "Open Opened Hot", path: "/crm/pipeline?view=hot" } }; });
}
export const GRACE_ON = [1, 5, 9] as const;
/** Which day of the ten they're on. The day the card failed is day 1. */
export const graceDay = (since: Date, now: Date) => Math.floor((now.getTime() - since.getTime()) / 864e5) + 1;
export const graceText = (day: number, p: { first: string; business: string }) => { const hey = p.first ? `Hey ${p.first}, ` : "Hey, "; return day < 5 ? `${hey}heads up, the card on file for the ${p.business} site didn't go through. It happens. It'll try again by itself, or tell me and I'll send you a way to update it.` : day < 9 ? `${hey}the card for the ${p.business} site still hasn't gone through. Want me to send you a way to put a new one on?` : `${hey}last heads up on the card for the ${p.business} site. If it doesn't clear by tomorrow your 12 months start over, and I'd hate for that to happen. Want me to send you a way to fix it?`; };
async function grace(sql: Sql, owner: string, now: Date): Promise<number> {
  let told = 0; const list = rows(await sql`SELECT l.id, l.contact_id, coalesce(nullif(l.company, ''), l.name) AS name, l.grace_started_at, l.grace_step, l.paid_months_count FROM public.website_leads l WHERE l.owner_id = ${owner} AND l.grace_started_at IS NOT NULL AND l.stage IN ('paid', 'live') AND l.grace_step < 4 ORDER BY l.grace_started_at LIMIT 100`);
  for (const l of list) {
    const day = graceDay(date(l.grace_started_at), now), step = day > GRACE_DAYS ? 4 : GRACE_ON.filter(d => d <= day).length; if (step <= n(l.grace_step)) continue;
    if (!rows(await sql`UPDATE public.website_leads SET grace_step = ${step} WHERE id = ${s(l.id)}::uuid AND grace_step = ${n(l.grace_step)} AND grace_started_at IS NOT NULL RETURNING id`).length) continue;
    const name = s(l.name), link = { label: "Open them", path: l.contact_id ? `/crm/client/${s(l.contact_id)}` : "/crm/client-success" }; told++;
    if (step === 4) { await sendAlert({ subject: `${name}'s ten days ran out`, lines: ["Their monthly still hasn't cleared, so their 12 months start over on the next payment.", "Call them before you do anything to their site."], link }); continue; }
    const r = l.contact_id ? await reach(sql, owner, s(l.contact_id)) : null, body = graceText(GRACE_ON[step - 1], { first: r?.first ?? "", business: name }), q = l.contact_id ? await queue(sql, owner, s(l.contact_id), { business: name, subject: `The card for your website`, body, reason: `Card failed. Day ${GRACE_ON[step - 1]} of ${GRACE_DAYS}` }) : { ok: false as const, error: "They have no contact" };
    await sendAlert({ subject: `${name}: day ${GRACE_ON[step - 1]} of ${GRACE_DAYS} on a failed card`, lines: [`${GRACE_DAYS - day + 1} ${GRACE_DAYS - day + 1 === 1 ? "day" : "days"} left before their 12 months start over. They're on month ${n(l.paid_months_count)}.`, q.ok ? "A note to them is waiting in your queue." : `No note was written: ${q.error}. Text them yourself.`], link });
  }
  return told;
}
async function onboarding(sql: Sql, owner: string): Promise<number> {
  const list = rows(await sql`SELECT k.lead_id, CASE WHEN k.onboard_sent_at < now() - interval '72 hours' THEN '72' ELSE '24' END AS step FROM public.client_sites k JOIN public.website_leads l ON l.id = k.lead_id WHERE k.owner_id = ${owner} AND k.onboard_done_at IS NULL AND l.stage NOT IN ('lost', 'live') AND k.onboard_sent_at > now() - interval '10 days' AND ((k.onboard_sent_at < now() - interval '24 hours' AND k.onboard_sent_at >= now() - interval '72 hours' AND k.onboard_24_at IS NULL) OR (k.onboard_sent_at < now() - interval '72 hours' AND k.onboard_72_at IS NULL)) LIMIT 50`); let k = 0;
  for (const l of list) if (await sendOnboard(sql, owner, s(l.lead_id), s(l.step) as "24") === "sent") k++; return k;
}
/** One line per channel, only the ones that did something. */
export function digestLines(f: Funnel[], x: { bounced: number; mailed: number }): string[] {
  const line = (c: Funnel) => [`${c.n.sent} reached`, c.seen === "none" ? "" : `${c.n.opened} opened`, `${c.n.replied} replied${c.rate.replied !== null ? ` (${pct(c.rate.replied)})` : ""}`, `${c.n.yes} yes, ${c.n.no} no`, `${c.n.mockup} ${c.n.mockup === 1 ? "mockup" : "mockups"}`, `${c.n.won} paying`, `${usd(c.setup)} setup`, `${usd(c.mrr)} a month`].filter(Boolean).join(", ");
  return [`All channels: ${line(f[0])}.`, ...f.slice(1).filter(c => c.n.sent).map(c => `${FUNNEL_CHANNELS.find(k => k[0] === c.channel)![1]}: ${line(c)}.`), x.mailed ? `Bounces: ${x.bounced} of ${x.mailed} emails (${pct(x.bounced / x.mailed)}).` : "No email went out this week."];
}
export async function friday(sql: Sql, owner: string, now = new Date()): Promise<Alert> {
  const v = await loadFunnels(sql, owner, { date: "7", track: "", source: "", script: "" }, undefined, now), [b] = rows(await sql`SELECT (SELECT count(*) FROM public.bot_events WHERE owner_id = ${owner} AND channel = 'email' AND kind = 'sent' AND occurred_at > now() - interval '7 days')::int + (SELECT count(*) FROM public.contact_activities WHERE owner_id = ${owner} AND notes LIKE 'Email sent:%' AND occurred_at > now() - interval '7 days')::int AS mailed, (SELECT count(*) FROM public.bot_events WHERE owner_id = ${owner} AND channel = 'email' AND kind = 'bounce' AND occurred_at > now() - interval '7 days')::int + (SELECT count(*) FROM public.contact_activities WHERE owner_id = ${owner} AND notes LIKE 'Email bounced:%' AND occurred_at > now() - interval '7 days')::int AS bounced`);
  return { subject: `Your week: ${v.funnels[0].n.sent} reached, ${v.funnels[0].n.replied} replied, ${v.funnels[0].n.won} paying`, lines: digestLines(v.funnels, { bounced: n(b?.bounced), mailed: n(b?.mailed) }), link: { label: "Open Funnels", path: "/crm/funnels?date=7" } };
}
/** Everything, once an hour. Alerts about work keep to 8 in the morning through 8 at night. */
export async function hourly(sql: Sql, owner: string, now = new Date()): Promise<{ out: Record<string, unknown>; failed: string[] }> {
  const out: Record<string, unknown> = {}, failed: string[] = [], t = clock(now), awake = t.hour >= 8 && t.hour < 21, part = async (name: string, f: () => Promise<unknown>) => { try { out[name] = await f(); } catch (e) { failed.push(name); console.error("Hourly look failed", { part: name, message: e instanceof Error ? e.message.slice(0, 200) : "" }); } };
  if (awake) { await part("stuck", () => stuck(sql, owner, now)); await part("grace", () => grace(sql, owner, now)); await part("onboarding", () => onboarding(sql, owner)); }
  if (t.day === "Fri" && t.hour >= 16) await part("friday", async () => { const a = await friday(sql, owner, now); return once(sql, owner, [`friday:${t.date}`], () => a); });
  return { out, failed };
}
