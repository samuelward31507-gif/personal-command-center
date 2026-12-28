import { prepareEmailDrafts } from "@/lib/email-drafts";
import { neon } from "@neondatabase/serverless";
import { loadWorkspace } from "@/lib/workspace-data";
import { logRun } from "@/lib/pre-audit";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { runAutopilot } from "@/lib/autopilot-run";
import { checkBounceSpikes } from "@/lib/loops/bounce-pause";
import { sweepDeals, wakeRuns } from "@/lib/flows-db";
import { bearerMatches } from "@/lib/bearer";
const keys = createRemoteJWKSet(new URL("https://token.actions.githubusercontent.com/.well-known/jwks"));
async function authorized(request: Request) {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, keys, { algorithms: ["RS256"], issuer: "https://token.actions.githubusercontent.com", audience: "cinder-crm-hourly-outreach" });
    return payload.repository_id === "1406121021" && payload.ref === "refs/heads/main"
      && payload.workflow_ref === "samuelward31507-gif/personal-command-center/.github/workflows/crm-hourly-outreach.yml@refs/heads/main"
      && (payload.event_name === "schedule" || payload.event_name === "workflow_dispatch");
  } catch { return false; }
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(request: Request) {
  const started = new Date();
  const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
  // Vercel Cron (CRON_SECRET, the same check /api/cron/autopilot uses) or the GitHub Actions workflow (OIDC).
  if (!bearerMatches(request.headers.get("authorization"), process.env.CRON_SECRET) && !await authorized(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const o = process.env.CINDER_OWNER_ID?.trim();
  if (!o || !sql) return Response.json({ error: "Not configured" }, { status: 503 });
  await sweepDeals(sql as never, o); // deals that moved since the last look
  await wakeRuns(sql as never, o).catch(() => 0); // workflows whose wait is over
  const ws = await loadWorkspace(o);
  await prepareEmailDrafts(sql,o,ws).catch(() => console.error("Email draft preparation failed"));
  // Loop 8 runs first, so a spiking inbox is paused before this hour's cold email goes out.
  await checkBounceSpikes(sql, o).catch(e => console.error("Bounce spike check failed", e instanceof Error ? e.message : e));
  const r = await runAutopilot(sql, o, ws, { budgetMs: 240_000 });
  await logRun(sql, "autopilot", "cron", r.stopped === "Autopilot is off." ? "off" : r.stopped && !r.sent.length ? "error" : "ok", r as unknown as Record<string, unknown>, started).catch(() => {});
  return Response.json({ ok: true, sent: r.sent.length });
}
