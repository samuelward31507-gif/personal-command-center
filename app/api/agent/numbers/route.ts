import { agentGuard, agentJson } from "@/lib/agent-route";
import { numbersView } from "@/lib/numbers-view";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/agent/numbers?days=30: the same numbers Sam sees. */
export async function GET(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  const days = Math.min(90, Math.max(1, Math.trunc(Number(new URL(request.url).searchParams.get("days") ?? 30)) || 30));
  try {
    return agentJson(await numbersView(g.sql, g.owner, days));
  } catch (e) {
    console.error("Agent numbers failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return agentJson({ error: "Could not load the numbers." }, 500);
  }
}
