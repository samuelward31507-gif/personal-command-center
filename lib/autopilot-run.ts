// Autopilot run: check replies, then send today's personal intros across the rotating inboxes.
// Shared by the weekday crons and the "Run now" button on the Email page.
import type { NeonQueryFunction } from "@neondatabase/serverless";
import { inviteAuditReplies } from "@/lib/audit-invite-run";
import { auditLinkFor, withAuditLine } from "@/lib/auto-audit";
import { claudeText } from "@/lib/ai-text";
import { syncReplies } from "@/lib/gmail-sync";
import { sortNewMail } from "@/lib/gmail-inbox";
import { sendColdEmail } from "@/lib/gmail-send";
import { CAMPAIGN_NICHES, fillTemplate, hiringIntro, hiringRole, isEmailOnlyTrack, mergeFor, TEMPLATE_SETS, trackOf } from "@/lib/email-outreach";
import { fetchPage, htmlToText } from "@/lib/website-text";
import { findEmails } from "@/lib/find-emails-run";
import { insertLine, parseLines, personalPrompt, PERSONAL_SYSTEM, inSendWindow, runAllowance } from "@/lib/autopilot";
import type { WorkspaceSettings } from "@/lib/workspace";

type Sql = NeonQueryFunction<false, false>;
export type RunSummary = { at: string; sent: { company: string; email: string; personal: boolean }[]; skipped: number; stopped?: string; replies?: number; bookingInvites?: number; note?: string };

export async function autopilotSettings(sql: Sql, o: string): Promise<{ enabled: boolean; perDay: number; lastRun: RunSummary | null }> {
  const [a] = await sql`SELECT enabled, per_day, last_run FROM public.autopilot WHERE owner_id = ${o}` as { enabled: boolean; per_day: number; last_run: RunSummary | null }[];
  return { enabled: !!a?.enabled, perDay: a?.per_day ?? 40, lastRun: a?.last_run ?? null };
}

export async function runAutopilot(sql: Sql, o: string, ws: WorkspaceSettings, opts: { budgetMs: number; force?: boolean }): Promise<RunSummary> {
  const started = Date.now();
  const s = await autopilotSettings(sql, o);
  const out: RunSummary = { at: new Date().toISOString(), sent: [], skipped: 0 };
  const save = async () => { await sql`INSERT INTO public.autopilot (owner_id, last_run) VALUES (${o}, ${JSON.stringify(out)}::jsonb)
    ON CONFLICT (owner_id) DO UPDATE SET last_run = EXCLUDED.last_run, updated_at = now()`.catch(() => {}); return out; };
  if (!s.enabled && !opts.force) { out.stopped = "Autopilot is off."; return out; }
  if (!ws.address.trim()) { out.stopped = "Add your business mailing address in Settings. Every cold email needs it."; return save(); }

  // 1. Replies first, so nobody who answered gets another email.
  const sync = await syncReplies(sql, o).catch(() => null);
  if (!sync || sync.error || sync.connected === false) { out.stopped = sync?.error ?? "Couldn't check Gmail for replies, so nothing was sent."; return save(); }
  out.replies = (sync.replies ?? 0);
  await sortNewMail(sql, o).catch(() => null);

  out.bookingInvites = await inviteAuditReplies(sql, o, ws);

  // Scheduled cold email only goes out in business hours. Reply checks above still run around the clock.
  if (!opts.force && !inSendWindow(new Date())) { out.note = "Outside sending hours (weekdays, 7 AM to 3 PM Denver). Replies were checked."; return save(); }

  // Send due replies on their original threads before using capacity for new introductions.
  const due = await sql`SELECT v.*, c.website FROM public.crm_email_due v
    JOIN public.contacts c ON c.id=v.contact_id AND c.owner_id=v.owner_id
    LEFT JOIN public.crm_email_drafts d ON d.owner_id=v.owner_id AND d.contact_id=v.contact_id AND d.step=v.step
    WHERE v.owner_id=${o} AND v.step IN ('follow_up','breakup') AND NOT coalesce(d.dismissed,false)
      AND c.niche = ANY(${CAMPAIGN_NICHES}::text[]) AND (c.niche = 'Restaurant website' OR EXISTS (SELECT 1 FROM public.contact_activities ia WHERE ia.contact_id = v.contact_id AND ia.notes LIKE 'Email sent: intro%' AND ia.occurred_at >= '2026-12-15T21:00:00Z')) -- Dec 15: trades follow-ups only for intros sent from today; older contractor threads stay closed
    ORDER BY v.contact_id`;
  for (const row of due) {
    if (Date.now() - started >= opts.budgetMs * 0.4) break;
    const step = row.step as "follow_up" | "breakup";
    const contact = { id: row.contact_id, company: row.company, name: row.name, website: row.website, location: row.location, niche: row.niche };
    const template = TEMPLATE_SETS[trackOf(row.niche)][step];
    const merge = mergeFor(contact, ws);
    // The website audit link is a contractor report: never on partner or restaurant emails.
    const link = step === "follow_up" && !isEmailOnlyTrack(trackOf(row.niche)) ? await auditLinkFor(sql, o, contact).catch(() => null) : null;
    const body = fillTemplate(template.body, merge);
    const result = await sendColdEmail(sql, o, ws, { scheduled: true, contactId: contact.id, step,
      subject: fillTemplate(template.subject, merge), body: link ? withAuditLine(body, contact.company, link) : body });
    if (result.ok) {
      out.sent.push({ company: contact.company, email: row.email, personal: false });
      await new Promise(res => setTimeout(res, 3000 + Math.floor(Math.random() * 4000)));
    }
    else if (result.status >= 500) { out.stopped = result.error; return save(); }
    else out.skipped++;
  }
  // 2. How many intros today.
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM public.contact_activities WHERE owner_id = ${o} AND notes LIKE 'Email sent: intro%' AND occurred_at > now() - interval '24 hours'` as { n: number }[];
  let allowance = runAllowance(s.perDay, n);
  if (!allowance) { out.note = `Today's goal of ${s.perDay} intros is already met.`; return save(); }

  // 2b. Find emails for contacts that only have a website, so there is always someone new to email.
  await findEmails(sql, o, { limit: 20, budgetMs: opts.budgetMs * 0.15 }).catch(() => null);

  // 3. Who: a valid email, never emailed, never spoken to (anyone you've talked to is yours to follow up), not parked or suppressed.
  const rows = await sql`SELECT c.id, trim(concat_ws(' ', c.first_name, c.last_name)) AS name, c.company, c.location, c.niche, c.email, c.website, coalesce(c.notes, '') AS notes
    FROM public.crm_email_due v
    JOIN public.contacts c ON c.id=v.contact_id AND c.owner_id=v.owner_id
    WHERE v.owner_id = ${o} AND v.step='intro'
      AND c.niche = ANY(${CAMPAIGN_NICHES}::text[]) -- restaurant campaign only
      AND NOT EXISTS (SELECT 1 FROM public.crm_email_drafts d WHERE d.owner_id=v.owner_id AND d.contact_id=v.contact_id AND d.step=v.step AND d.dismissed)
    ORDER BY (coalesce(c.notes, '') LIKE '%Hiring:%') DESC, (coalesce(c.website, '') <> '') DESC, c.created_at DESC LIMIT ${Math.min(allowance, 60)}` as { id: string; name: string; company: string; location: string; niche: string; email: string; website: string | null; notes: string }[];
  if (!rows.length) { out.note = "Nobody new to email. Run Find emails, or import more contacts."; return save(); }

  // 4. Personal first lines, 10 businesses per Claude call.
  const lines = new Map<string, string>();
  if (process.env.ANTHROPIC_API_KEY) {
    for (let i = 0; i < rows.length && Date.now() - started < opts.budgetMs * 0.4; i += 10) {
      const chunk = rows.slice(i, i + 10).filter(c => !isEmailOnlyTrack(trackOf(c.niche)));
      if (!chunk.length) continue;
      const sites = await Promise.all(chunk.map(async c => c.website ? htmlToText(await fetchPage(/^https?:\/\//i.test(c.website) ? c.website : "https://" + c.website, 6000)) : ""));
      try {
        const text = await claudeText({ apiKey: process.env.ANTHROPIC_API_KEY, system: PERSONAL_SYSTEM, label: "Autopilot first lines", model: "claude-haiku-5-5", maxTokens: 900, timeoutMs: 30_000,
          user: personalPrompt(chunk.map((c, k) => ({ company: c.company || c.name, niche: c.niche, city: (c.location || "").split(",")[0]?.trim() ?? "", site: sites[k] }))) });
        parseLines(text, chunk.length).forEach((l, k) => { if (l) lines.set(chunk[k].id, l); });
      } catch (e) { console.error("Autopilot lines failed", e instanceof Error ? e.message : e); }
    }
  }

  // 5. Send, spaced out, until the goal, the inboxes or the time budget runs out.
  for (const c of rows) {
    if (!allowance || Date.now() - started > opts.budgetMs) break;
    const m = mergeFor(c, ws), role = hiringRole(c.notes);
    // Companies hiring for the phones get the job-post pitch (no AI first line: the job post is the personal part).
    const t = role ? hiringIntro(m, role) : TEMPLATE_SETS[trackOf(c.niche)].intro;
    // The AI first line is written for contractors: partner and restaurant emails go out exactly as approved.
    const line = role || isEmailOnlyTrack(trackOf(c.niche)) ? "" : lines.get(c.id) ?? "";
    const r = await sendColdEmail(sql, o, ws, { scheduled: true, contactId: c.id, step: "intro", subject: fillTemplate(t.subject, m), body: insertLine(fillTemplate(t.body, m), line) });
    if (r.ok) { out.sent.push({ company: c.company || c.name, email: c.email, personal: !!line }); allowance--; }
    else if (r.status === 429) { out.stopped = r.error; break; }
    else if (r.status === 400 || r.status >= 500) { out.stopped = r.error; break; }
    else { out.skipped++; continue; }
    await new Promise(res => setTimeout(res, 3000 + Math.floor(Math.random() * 4000)));
  }
  return save();
}
