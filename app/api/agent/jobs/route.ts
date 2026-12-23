import { agentGuard, agentJson } from "@/lib/agent-route";
import { JOBS } from "@/lib/bots";
import { getModes } from "@/lib/bots-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/agent/jobs: what Grok may do on its own right now. */
export async function GET(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  try {
    const modes = await getModes(g.sql, g.owner);
    return agentJson({ jobs: JOBS.map(j => ({ job: j.key, what: j.label, mode: modes[j.key] })), meaning: { off: "Don't do it.", ask: "Write it with queue_message and wait.", auto: "Do it, then report it with log_events." }, always: "Anything naming a price waits for Sam." });
  } catch (e) {
    console.error("Agent jobs failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return agentJson({ error: "Could not read the jobs. Treat every job as ask." }, 500);
  }
}
