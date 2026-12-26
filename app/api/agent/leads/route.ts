import { agentGuard, agentJson } from "@/lib/agent-route";
import { parseLead } from "@/lib/bots";
import { launchedClients } from "@/lib/post-launch-db";
import { listLeads, saveLead } from "@/lib/work-db";
import { loadWorkspace } from "@/lib/workspace-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/agent/leads: the mockup pipeline. */
export async function GET(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  try {
    const [leads, live] = await Promise.all([listLeads(g.sql, g.owner), launchedClients(g.sql, g.owner)]), by = new Map(live.map(l => [l.leadId, l]));
    // Launched clients carry their launch day, live address and seven check-ins. Nobody else has those fields.
    return agentJson({ leads: leads.map(l => { const x = by.get(String(l.id)); return x ? { ...l, launched_at: x.launched_at, live_url: x.live_url, post_launch_steps: x.post_launch_steps } : l; }) });
  } catch (e) {
    console.error("Agent leads failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return agentJson({ error: "Could not load the pipeline." }, 500);
  }
}

/** POST /api/agent/leads: start a mockup lead or move one forward, as far as "sent". */
export async function POST(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  const p = parseLead(await request.json().catch(() => null));
  if ("error" in p) return agentJson({ error: p.error }, 400);
  try {
    const r = await saveLead(g.sql, g.owner, p.lead, (await loadWorkspace(g.owner)).mockupDueHours);
    return r.ok ? agentJson({ id: r.id, stage: r.stage, created: r.created }, r.created ? 201 : 200) : agentJson({ error: r.error }, 409);
  } catch (e) {
    console.error("Agent lead save failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return agentJson({ error: "Could not save the lead." }, 500);
  }
}
