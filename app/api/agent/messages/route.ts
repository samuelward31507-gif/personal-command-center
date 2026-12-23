import { agentGuard, agentJson } from "@/lib/agent-route";
import { parseMessage } from "@/lib/bots";
import { saveMessage } from "@/lib/bots-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/agent/messages: a message a bot wants to send. Waits for Sam unless its job is on automatic. */
export async function POST(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  const p = parseMessage(await request.json().catch(() => null));
  if ("error" in p) return agentJson({ error: p.error }, 400);
  try {
    const r = await saveMessage(g.sql, g.owner, p.message);
    if (!r.ok) return agentJson({ error: r.error }, r.status);
    return agentJson({ id: r.id, job: p.message.job, status: r.status, next: r.status === "approved" ? "Cleared. Take it with get_outbox and send it." : "Waiting for Sam." }, 201);
  } catch (e) {
    console.error("Agent message failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return agentJson({ error: "Could not save the message." }, 500);
  }
}
