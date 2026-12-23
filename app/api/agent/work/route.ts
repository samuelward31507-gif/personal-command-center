import { agentGuard, agentJson } from "@/lib/agent-route";
import { getHealth, getModes } from "@/lib/bots-db";
import { planWork } from "@/lib/work";
import { dueWork } from "@/lib/work-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/agent/work: everything that needs doing now, most important first. */
export async function GET(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  const limit = Math.min(100, Math.max(1, Math.trunc(Number(new URL(request.url).searchParams.get("limit") ?? 40)) || 40));
  try {
    const [items, modes, health] = await Promise.all([dueWork(g.sql, g.owner), getModes(g.sql, g.owner), getHealth(g.sql, g.owner)]);
    return agentJson({ ...planWork(items, modes, limit), resting: { channels: health.channels, inboxes: health.accounts, note: "Don't send from anything listed here." } });
  } catch (e) {
    console.error("Agent work failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return agentJson({ error: "Could not work out what's due." }, 500);
  }
}
