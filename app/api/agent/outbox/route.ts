import { agentGuard, agentJson } from "@/lib/agent-route";
import { claimOutbox } from "@/lib/bots-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/agent/outbox: hands over messages cleared to send. Each is handed out once. */
export async function POST(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  const b = await request.json().catch(() => ({})) as { limit?: unknown } | null;
  const limit = Math.min(50, Math.max(1, Math.trunc(Number(b?.limit ?? 20)) || 20));
  try {
    return agentJson({ messages: await claimOutbox(g.sql, g.owner, limit) });
  } catch (e) {
    console.error("Agent outbox failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return agentJson({ error: "Could not read the outbox." }, 500);
  }
}
