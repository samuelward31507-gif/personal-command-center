import { neon } from "@neondatabase/serverless";
import { bearerMatches } from "@/lib/bearer";
import type { Sql } from "@/lib/bots-db";
import { sweepDeals, wakeRuns } from "@/lib/flows-db";
import { logRun } from "@/lib/pre-audit";
import { hourly } from "@/lib/watch";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Every hour from 8 in the morning to 8 at night, all week (one daily job per hour, which is what the Vercel plan allows): stuck mockups, hot opens nobody answered, failed cards, onboarding reminders, quiet leads whose day has come, and the Friday numbers. */
export async function GET(request: Request) {
  if (!bearerMatches(request.headers.get("authorization"), process.env.CRON_SECRET)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const owner = process.env.CINDER_OWNER_ID?.trim(); if (!owner || !process.env.DATABASE_URL) return Response.json({ error: "Not configured" }, { status: 503 });
  const started = new Date(), db = neon(process.env.DATABASE_URL), sql = db as unknown as Sql, { out, failed } = await hourly(sql, owner, started);
  out.deals = await sweepDeals(sql, owner); out.woke = await wakeRuns(sql, owner).catch(() => { failed.push("waiting"); return 0; });
  await logRun(db, "watch", "cron", failed.length ? "error" : "ok", { ...out, ...(failed.length ? { failed } : {}) }, started).catch(() => {});
  return Response.json({ ok: !failed.length, ...out, failed }, { status: failed.length ? 500 : 200 });
}
