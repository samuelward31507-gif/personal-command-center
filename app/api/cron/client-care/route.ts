import { neon } from "@neondatabase/serverless";
import { bearerMatches } from "@/lib/bearer";
import type { Sql } from "@/lib/bots-db";
import { runNudges, runReports, watch } from "@/lib/client-care-db";
import { wakeRuns } from "@/lib/flows-db";
import { proofBank } from "@/lib/proof-db";
import { runReferralAsks } from "@/lib/referral-ask";
import { logRun } from "@/lib/pre-audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Once a morning: looks at every live site, drafts reminders for clients who still owe something, and in the first days of a month drafts last month's reports. Drafts only. */
export async function GET(request: Request) {
  if (!bearerMatches(request.headers.get("authorization"), process.env.CRON_SECRET)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const owner = process.env.CINDER_OWNER_ID?.trim(); if (!owner || !process.env.DATABASE_URL) return Response.json({ error: "Not configured" }, { status: 503 });
  const started = new Date(), db = neon(process.env.DATABASE_URL), sql = db as unknown as Sql, out: Record<string, unknown> = {}, failed: string[] = [];
  // One part failing doesn't stop the others.
  const part = async (name: string, f: () => Promise<unknown>) => { try { out[name] = await f(); } catch (e) { failed.push(name); console.error("Client care job failed", { part: name, message: e instanceof Error ? e.message.slice(0, 200) : "" }); } };
  await part("sites", () => watch(sql, owner)); await part("reminders", () => runNudges(sql, owner)); if (Number(started.toLocaleDateString("en-CA", { timeZone: "America/Denver" }).slice(8)) <= 5) await part("reports", () => runReports(sql, owner)); await part("waiting", () => wakeRuns(sql, owner)); await part("referrals", () => runReferralAsks(sql, owner)); await part("proof", async () => (await proofBank(sql, owner)).length);
  await logRun(db, "client-care", "cron", failed.length ? "error" : "ok", { ...out, ...(failed.length ? { failed } : {}) }, started).catch(() => {});
  return Response.json({ ok: !failed.length, ...out, failed }, { status: failed.length ? 500 : 200 });
}
