import { agentGuard, agentJson } from "@/lib/agent-route";
import { isUuid } from "@/lib/agent-api";
import { confirmSent } from "@/lib/bots-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/agent/sent: whether a message from the outbox went out. A failure puts it back in front of Sam. */
export async function POST(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  const b = (await request.json().catch(() => null) ?? {}) as Record<string, unknown>;
  if (!isUuid(b.id) || typeof b.ok !== "boolean") return agentJson({ error: "Send id and ok (true or false)." }, 400);
  try {
    const done = await confirmSent(g.sql, g.owner, b.id, b.ok, typeof b.account === "string" ? b.account.slice(0, 120) : "", typeof b.note === "string" ? b.note.slice(0, 250) : "");
    return done ? agentJson({ saved: true }) : agentJson({ error: "That message isn't out for sending." }, 409);
  } catch (e) {
    console.error("Agent sent failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return agentJson({ error: "Could not save that. Try again." }, 500);
  }
}
