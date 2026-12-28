import { agentGuard, agentJson } from "@/lib/agent-route";
import { parseUpdate } from "@/lib/grok";
import { after } from "next/server";
import { wakeFor } from "@/lib/flows-db";
import { updateJob } from "@/lib/grok-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/agent/job: Grok starts or finishes a job Sam gave it. */
export async function POST(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  const p = parseUpdate(await request.json().catch(() => null));
  if ("error" in p) return agentJson({ error: p.error }, 400);
  try { const r = await updateJob(g.sql, g.owner, p.update); if (r.ok && p.update.status !== "working") after(() => wakeFor(g.sql, g.owner, { job: p.update.id })); return agentJson(r, r.ok ? 200 : 409); }
  catch (e) { console.error("Agent job failed", e instanceof Error ? e.message.slice(0, 200) : e); return agentJson({ error: "Could not save that. Try again shortly." }, 500); }
}
