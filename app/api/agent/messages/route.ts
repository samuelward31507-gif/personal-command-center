import { agentGuard, agentJson } from "@/lib/agent-route";
import { parseMessage } from "@/lib/bots";
import { saveMessage } from "@/lib/bots-db";
import { isStep, STEPS } from "@/lib/post-launch";
import { claimStep, settleStep } from "@/lib/post-launch-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/agent/messages: a message a bot wants to send. Waits for Sam unless its job is on automatic. */
export async function POST(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  const b = await request.json().catch(() => null) as Record<string, unknown> | null, step = b?.post_launch_step, p = parseMessage(b);
  if ("error" in p) return agentJson({ error: p.error }, 400);
  if (step !== undefined && step !== null && step !== "") {
    // A check-in after launch: written once, always with Sam's tap, and it marks itself queued, sent or skipped.
    if (!isStep(step)) return agentJson({ error: `post_launch_step must be one of ${STEPS.map(([k]) => k).join(", ")}.` }, 400);
    if (!p.message.contactId) return agentJson({ error: "A check-in needs contactId." }, 400);
    let lead = "";
    try {
      const c = await claimStep(g.sql, g.owner, p.message.contactId, step); if (!c.ok) return agentJson({ error: c.error }, 409); lead = c.leadId;
      const r = await saveMessage(g.sql, g.owner, p.message, { wait: true }); await settleStep(g.sql, g.owner, lead, step, r.ok ? r.id : null);
      return r.ok ? agentJson({ id: r.id, job: p.message.job, status: r.status, post_launch_step: step, next: "Waiting for Sam." }, 201) : agentJson({ error: r.error }, r.status);
    } catch (e) {
      if (lead) await settleStep(g.sql, g.owner, lead, step, null).catch(() => {});
      console.error("Agent check-in failed", e instanceof Error ? e.message.slice(0, 200) : e);
      return agentJson({ error: "Could not save the message." }, 500);
    }
  }
  try {
    const r = await saveMessage(g.sql, g.owner, p.message);
    if (!r.ok) return agentJson({ error: r.error }, r.status);
    return agentJson({ id: r.id, job: p.message.job, status: r.status, next: r.status === "approved" ? "Cleared. Take it with get_outbox and send it." : "Waiting for Sam." }, 201);
  } catch (e) {
    console.error("Agent message failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return agentJson({ error: "Could not save the message." }, 500);
  }
}
