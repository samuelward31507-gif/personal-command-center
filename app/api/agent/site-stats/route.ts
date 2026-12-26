import { isUuid } from "@/lib/agent-api";
import { agentGuard, agentJson } from "@/lib/agent-route";
import { launchedClients } from "@/lib/post-launch-db";
import { siteStats } from "@/lib/site-events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/agent/site-stats?contactId=&days=7|14|30: what a launched client's site really did. */
export async function GET(request: Request) {
  const g = await agentGuard(request); if (g instanceof Response) return g;
  const q = new URL(request.url).searchParams, id = q.get("contactId"), days = Number(q.get("days") ?? 30);
  if (!isUuid(id)) return agentJson({ error: "contactId must be a contact's id." }, 400);
  if (![7, 14, 30].includes(days)) return agentJson({ error: "days must be 7, 14 or 30." }, 400);
  try {
    const [c] = await launchedClients(g.sql, g.owner, { contactId: id as string }); if (!c) return agentJson({ error: "That client hasn't launched yet, so there's nothing to count." }, 404);
    const s = await siteStats(g.sql, g.owner, c.leadId, days);
    return agentJson({ business: c.business, launched_at: c.launched_at, live_url: c.live_url, days, counting: s.counting, counted_since: s.since, visits: s.visits, events: s.events,
      note: s.counting ? "These are counts of visits and taps, not of different people, and they don't say phone or computer. Say \"22 taps to call\", never \"22 people\". If counted_since is inside the window, say since that date. Leave out anything that's zero." : "Nothing has been counted. The line isn't on their site yet, so don't mention any numbers." });
  } catch (e) { console.error("Agent site stats failed", e instanceof Error ? e.message.slice(0, 200) : e); return agentJson({ error: "Could not load their numbers. Don't guess them." }, 500); }
}
