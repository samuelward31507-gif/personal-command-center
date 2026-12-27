import { neon } from "@neondatabase/serverless";
import { bearerMatches } from "@/lib/bearer";
import { sweepClients } from "@/lib/blueprints-db";
import type { Sql } from "@/lib/bots-db";
import { runQuoteFollowUps } from "@/lib/client-runtime-run";
import { runPostConsult } from "@/lib/loops/post-consult";
import { runInterested } from "@/lib/loops/interested";
import { loadWorkspace } from "@/lib/workspace-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(request: Request) {
  const started = new Date();
  const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
  if (!bearerMatches(request.headers.get("authorization"), process.env.CRON_SECRET)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const o = process.env.CINDER_OWNER_ID?.trim();
  if (!o || !sql) return Response.json({ error: "Not configured" }, { status: 503 });
  const clients = await runQuoteFollowUps(sql, started.toISOString().slice(0, 10));
  // Each client's own workflows: quiet quotes, finished jobs, this week's photo, and waits that are over.
  const workflows = await sweepClients(sql as unknown as Sql, o, started).catch(e => ({ error: e instanceof Error ? e.message.slice(0, 200) : "failed" }));
  // Loop 3: follow-ups after the consultation. Its failures never stop the client follow-ups above.
  const ws = await loadWorkspace(o);
  const loop3 = await runPostConsult(sql, o, ws).catch(e => [{ status: "failed", reason: String(e) }]);
  // Loop 1: interested email replies get the booking link, then nudges until they book.
  const loop1 = await runInterested(sql, o, ws).catch(e => [{ status: "failed", reason: String(e) }]);
  return Response.json({ clients, workflows, loop3, loop1 });
}
