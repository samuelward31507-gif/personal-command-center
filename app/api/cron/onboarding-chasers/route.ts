import { neon } from "@neondatabase/serverless";
import { draftAllDue } from "@/lib/onboarding-chain-run";
import { logRun } from "@/lib/pre-audit";
import { sanitizeForLog } from "@/lib/business-audit";
import { bearerMatches } from "@/lib/bearer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * GET /api/cron/onboarding-chasers — Vercel Cron, weekday mornings. Writes chaser DRAFTS for signed clients who owe
 * a signature, payment, checklist, kickoff booking, login invite or photo. Sends nothing: drafts wait on the deal's
 * Onboarding tab for Sam.
 */
export async function GET(request: Request) {
  const started = new Date();
  const secret = process.env.CRON_SECRET;
  const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
  if (!bearerMatches(request.headers.get("authorization"), secret)) {
    if (sql && /vercel-cron/i.test(request.headers.get("user-agent") ?? "")) await logRun(sql, "onboarding-chasers", "cron", "unauthorized", { reason: secret ? "authorization header did not match CRON_SECRET" : "CRON_SECRET is not set" }, started);
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const owner = process.env.CINDER_OWNER_ID?.trim();
  if (!owner || !sql) {
    if (sql) await logRun(sql, "onboarding-chasers", "cron", "error", { reason: "not configured", owner: !!owner }, started);
    return Response.json({ error: "Not configured" }, { status: 503 });
  }
  try {
    const result = await draftAllDue(sql, owner);
    await logRun(sql, "onboarding-chasers", "cron", "ok", result, started);
    return Response.json({ ok: true, ...result });
  } catch (error) {
    console.error("Onboarding chasers failed", { name: error instanceof Error ? error.name : typeof error, message: sanitizeForLog(error instanceof Error ? error.message : "") });
    await logRun(sql, "onboarding-chasers", "cron", "error", { reason: "exception" }, started);
    return Response.json({ error: "Onboarding chasers failed" }, { status: 500 });
  }
}
