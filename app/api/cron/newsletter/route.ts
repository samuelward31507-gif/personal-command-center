import { neon } from "@neondatabase/serverless";
import { bearerMatches } from "@/lib/bearer";
import { saveMessage, type Sql } from "@/lib/bots-db";
import { sweepConsults, wakeRuns } from "@/lib/flows-db";
import { addClients, ensureNewsletter, recycle, runDrips, syncWaiting } from "@/lib/newsletter-db";
import { logRun } from "@/lib/pre-audit";
import { loadWorkspace } from "@/lib/workspace-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Once a morning: new clients go on their list, people who went quiet get an invite drafted for Sam, Resend's copy is brought up to date, and any follow-up emails he turned on go out. */
export async function GET(request: Request) {
  if (!bearerMatches(request.headers.get("authorization"), process.env.CRON_SECRET)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const owner = process.env.CINDER_OWNER_ID?.trim(); if (!owner || !process.env.DATABASE_URL) return Response.json({ error: "Not configured" }, { status: 503 });
  const started = new Date(), db = neon(process.env.DATABASE_URL), sql = db as unknown as Sql, out: Record<string, unknown> = {}, failed: string[] = [];
  // One part failing doesn't stop the others.
  const part = async (name: string, f: () => Promise<unknown>) => { try { out[name] = await f(); } catch (e) { failed.push(name); console.error("Newsletter job failed", { part: name, message: e instanceof Error ? e.message.slice(0, 200) : "" }); } };
  await part("lists", () => ensureNewsletter(sql, owner)); await part("clients", () => addClients(sql, owner)); await part("recycled", () => recycle(sql, owner, saveMessage)); await part("sync", () => syncWaiting(sql, owner)); await part("drips", async () => runDrips(sql, owner, (await loadWorkspace(owner)).address)); await part("consults", () => sweepConsults(sql, owner)); await part("waiting", () => wakeRuns(sql, owner));
  await logRun(db, "newsletter", "cron", failed.length ? "error" : "ok", { ...out, ...(failed.length ? { failed } : {}) }, started).catch(() => {});
  return Response.json({ ok: !failed.length, ...out, failed }, { status: failed.length ? 500 : 200 });
}
