import { isUuid } from "@/lib/agent-api";
import { agentGuard, agentJson } from "@/lib/agent-route";
import { isStatus, isStep, STEPS } from "@/lib/post-launch";
import { markStep } from "@/lib/post-launch-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/agent/post-launch: where one check-in stands. Drafts written with post_launch_step keep themselves up to date. */
export async function POST(request: Request) {
  const g = await agentGuard(request); if (g instanceof Response) return g;
  const b = (await request.json().catch(() => null) ?? {}) as Record<string, unknown>;
  if (!isUuid(b.contactId)) return agentJson({ error: "contactId must be a contact's id." }, 400);
  if (!isStep(b.step)) return agentJson({ error: `step must be one of ${STEPS.map(([k]) => k).join(", ")}.` }, 400);
  if (!isStatus(b.status)) return agentJson({ error: "status must be pending, queued, sent or skipped." }, 400);
  try { const r = await markStep(g.sql, g.owner, b.contactId as string, b.step, b.status, typeof b.note === "string" ? b.note : ""); return r.ok ? agentJson({ post_launch_steps: r.client.post_launch_steps }) : agentJson({ error: r.error }, 409); }
  catch (e) { console.error("Agent post-launch failed", e instanceof Error ? e.message.slice(0, 200) : e); return agentJson({ error: "Could not save that. Try again." }, 500); }
}
