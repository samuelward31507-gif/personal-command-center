import { agentGuard, agentJson } from "@/lib/agent-route";
import { hold } from "@/lib/gate-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/agent/holds: businesses Sam is handling himself. Bots can add, never remove. */
export async function POST(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  const b = await request.json().catch(() => null) as { businesses?: unknown } | null;
  const names = Array.isArray(b?.businesses) ? b.businesses.filter((x): x is string => typeof x === "string" && x.trim().length > 1).slice(0, 50) : [];
  if (!names.length) return agentJson({ error: "Send businesses: a list of names." }, 400);
  try {
    const notInCrm: string[] = [];
    for (const n of names) { const r = await hold(g.sql, g.owner, n); if (!r.matched) notInCrm.push(n); }
    return agentJson({ held: names.length, notInCrm, note: notInCrm.length ? "Still protected by name. Use the exact name in every check_send." : "" }, 201);
  } catch (e) { console.error("Agent holds failed", e instanceof Error ? e.message.slice(0, 200) : e); return agentJson({ error: "Could not save these. Don't message them." }, 500); }
}
