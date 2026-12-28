import { neon } from "@neondatabase/serverless";
import { bearerMatches } from "@/lib/bearer";
import { saveMessage } from "@/lib/bots-db";
import { chaseQuiet, sweepDeals, wakeRuns } from "@/lib/flows-db";
import { logRun } from "@/lib/pre-audit";
import { runQuietFollowups } from "@/lib/quiet-followups-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Once a morning: drafts for everyone who got their mockup and went quiet. It only ever writes drafts. Nothing here sends. */
export async function GET(request: Request) {
  if (!bearerMatches(request.headers.get("authorization"), process.env.CRON_SECRET)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const owner = process.env.CINDER_OWNER_ID?.trim(); if (!owner || !process.env.DATABASE_URL) return Response.json({ error: "Not configured" }, { status: 503 });
  const started = new Date(), sql = neon(process.env.DATABASE_URL);
  try {
    await sweepDeals(sql as never, owner); await wakeRuns(sql as never, owner).catch(() => 0);
    // The chase workflow goes first. In Shadow it only writes down what it would do; once it's on for real it writes the drafts and this job stands down.
    const chase = await chaseQuiet(sql as never, owner).catch(() => ({ on: false, looked: 0 }));
    if (chase.on) { await logRun(sql, "mockup-followups", "cron", "ok", { by: "workflow", looked: chase.looked }, started).catch(() => {}); return Response.json({ ok: true, by: "workflow", looked: chase.looked }); }
    const r = await runQuietFollowups(sql, owner, saveMessage);
    await logRun(sql, "mockup-followups", "cron", "ok", r as unknown as Record<string, unknown>, started).catch(() => {});
    return Response.json({ ok: true, drafted: r.drafted.length, call: r.call.length, skipped: r.skipped.length });
  } catch (e) {
    console.error("Mockup follow-ups failed", e instanceof Error ? e.message.slice(0, 200) : e);
    await logRun(sql, "mockup-followups", "cron", "error", {}, started).catch(() => {});
    return Response.json({ error: "Couldn't write the follow-ups." }, { status: 500 });
  }
}
