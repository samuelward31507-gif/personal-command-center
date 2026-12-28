import { neon } from "@neondatabase/serverless";
import { bearerMatches } from "@/lib/bearer";
import { runMorning, sweepDeals, wakeRuns } from "@/lib/flows-db";
import { logRun } from "@/lib/pre-audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Weekdays at 7:30 in Denver: the morning brief workflow, any deal that changed, and any wait that's over. It's scheduled once for each side of daylight saving, and only the 7:30 one writes a brief. */
export async function GET(request: Request) {
  if (!bearerMatches(request.headers.get("authorization"), process.env.CRON_SECRET)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const owner = process.env.CINDER_OWNER_ID?.trim(); if (!owner || !process.env.DATABASE_URL) return Response.json({ error: "Not configured" }, { status: 503 });
  const started = new Date(), sql = neon(process.env.DATABASE_URL), deals = await sweepDeals(sql as never, owner), woke = await wakeRuns(sql as never, owner).catch(() => 0), brief = await runMorning(sql as never, owner, started);
  await logRun(sql, "workflows", "cron", brief?.some(x => x.status === "failed") ? "error" : "ok", { deals, woke, brief: brief?.[0]?.outcome ?? null }, started).catch(() => {});
  return Response.json({ ok: true, deals, woke, brief: brief?.length ?? 0 });
}
