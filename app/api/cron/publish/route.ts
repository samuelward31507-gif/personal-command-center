import { neon } from "@neondatabase/serverless";
import { logRun } from "@/lib/pre-audit";
import { bearerMatches } from "@/lib/bearer";
import { publishDue } from "@/lib/content-publish-run";
import { metaConfig } from "@/lib/meta-publish";
import { runDueTexts, runHandoffChecks, runLeadNudges, runOwnerReminders, sendMondayReports, sendMonthlyReports, sendReminders } from "@/lib/client-runtime-run";
import { loadWorkspace } from "@/lib/workspace-data";
import { runAutoReviews, runAutoWinbacks, runPaidReviews, runReferralAsks } from "@/lib/client-close-run";
import { runPlanReminders } from "@/lib/client-service-run";
import { runEveningTexts } from "@/lib/client-evening";
import { runInstallReminders } from "@/lib/client-parity-run";
import { runInvoiceReminders, runLateFees } from "@/lib/client-billing-run";
import { runAutomations } from "@/lib/client-automations-run";
import { runProspectMessages } from "@/lib/prospect-messages-run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * GET /api/cron/publish — Vercel Cron, five times a day. Posts whatever is queued to Facebook and Instagram.
 * The same runs send clients' day-before estimate reminders and, on Mondays, each owner's weekly text, but only
 * between 9 AM and 7 PM local time, inside texting quiet-hour rules. Every run also nudges new leads that went quiet.
 */
export async function GET(request: Request) {
  const started = new Date();
  const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
  if (!bearerMatches(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    if (sql && /vercel-cron/i.test(request.headers.get("user-agent") ?? "")) await logRun(sql, "publish", "cron", "unauthorized", { reason: "authorization header did not match CRON_SECRET" }, started);
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const o = process.env.CINDER_OWNER_ID?.trim();
  if (!o || !sql) return Response.json({ error: "Not configured" }, { status: 503 });
  const origin = process.env.CINDER_APP_URL?.trim().replace(/\/$/, "") || new URL(request.url).origin;
  try {
    const tz = (await loadWorkspace(o)).timezone || "America/Denver";
    const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", hourCycle: "h23" }).format(started));
    const weekday = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short" }).format(started);
    const texts: Record<string, unknown> = {};
    // Lead nudges check each client's own texting hours (8 AM to 8 PM their time), so they run on every pass.
    texts.prospects = await runProspectMessages(sql, o).catch(e => { console.error("Prospect messages failed", e); return null; });
    texts.nudges = await runLeadNudges(sql, started).catch(e => { console.error("Lead nudges failed", e); return null; });
    texts.due = await runDueTexts(sql, started).catch(e => { console.error("Due texts failed", e); return null; });
    texts.handoffs = await runHandoffChecks(sql, started).catch(e => { console.error("Handoff checks failed", e); return null; });
    texts.ownerReminders = await runOwnerReminders(sql).catch(e => { console.error("Owner reminders failed", e); return null; });
    // "While you worked": each owner who asked for it, once, between 6 and 8 PM in their own time zone.
    texts.automations = await runAutomations(sql).catch(e => { console.error("Follow-ups failed", e); return null; });
    texts.evening = await runEveningTexts(sql, started).catch(e => { console.error("Evening texts failed", e); return null; });
    if (hour >= 9 && hour < 19) {
      texts.reminders = await sendReminders(sql).catch(e => { console.error("Reminders failed", e); return null; });
      // The day after recorded completion: the Google review ask (each client's own hours are checked too).
      texts.reviews = await runAutoReviews(sql).catch(e => { console.error("Review asks failed", e); return null; });
      // Paid in full a couple of hours ago: the review ask, once per customer.
      texts.paidReviews = await runPaidReviews(sql).catch(e => { console.error("Paid review asks failed", e); return null; });
      // Win-backs, for owners who turned the switch on: past customers about a year after their job.
      texts.winbacks = await runAutoWinbacks(sql).catch(e => { console.error("Win-backs failed", e); return null; });
      // Referrals, for owners who turned the switch on: one ask, ten days after recorded completion.
      texts.referrals = await runReferralAsks(sql).catch(e => { console.error("Referral asks failed", e); return null; });
      // Service plans: the day-before reminder for tomorrow's visits.
      texts.planReminders = await runPlanReminders(sql).catch(e => { console.error("Plan reminders failed", e); return null; });
      // The day before an install: one reminder text.
      texts.installReminders = await runInstallReminders(sql).catch(e => { console.error("Install reminders failed", e); return null; });
      // Invoices past due: up to three friendly reminders, paused as soon as the customer replies or says they paid.
      texts.invoices = await runInvoiceReminders(sql).catch(e => { console.error("Invoice reminders failed", e); return null; });
      texts.lateFees = await runLateFees(sql).catch(e => { console.error("Late fees failed", e); return null; });
      const today = new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(started);
      if (weekday === "Mon") texts.mondayReports = await sendMondayReports(sql, origin, today).catch(e => { console.error("Monday reports failed", e); return null; });
      if (today.endsWith("-01")) texts.monthlyReports = await sendMonthlyReports(sql, origin, today).catch(e => { console.error("Monthly reports failed", e); return null; });
    }
    const r = metaConfig() ? await publishDue(sql, o, origin, 6) : { posted: 0, failed: 0, skipped: "Meta not connected" };
    await logRun(sql, "publish", "cron", "failed" in r && r.failed && !r.posted ? "error" : "ok", { ...r, ...texts }, started);
    return Response.json({ ok: true, ...r, ...texts });
  } catch (e) {
    console.error("Publish cron failed", e instanceof Error ? e.message : e);
    await logRun(sql, "publish", "cron", "error", { reason: "exception" }, started);
    return Response.json({ error: "Publish failed" }, { status: 500 });
  }
}
