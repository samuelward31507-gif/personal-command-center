import { agentGuard, agentJson } from "@/lib/agent-route";
import { voice } from "@/lib/grok-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/agent/voice: Grok's drafts next to what Sam really sent. */
export async function GET(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  try { return agentJson(await voice(g.sql, g.owner)); }
  catch (e) { console.error("Agent voice failed", e instanceof Error ? e.message.slice(0, 200) : e); return agentJson({ error: "Could not load Sam's edits." }, 500); }
}
