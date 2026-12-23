import { agentGuard, agentJson } from "@/lib/agent-route";
import { getHealth, getModes } from "@/lib/bots-db";
import { planWork } from "@/lib/work";
import { dueWork } from "@/lib/work-db";
import { openJobs, peopleContext, rundownDue, signal } from "@/lib/grok-db";
import { versions } from "@/lib/gate-db";
import { paused } from "@/lib/holds";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/agent/work: everything that needs doing now, most important first. */
export async function GET(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  const limit = Math.min(100, Math.max(1, Math.trunc(Number(new URL(request.url).searchParams.get("limit") ?? 40)) || 40));
  try {
    const [off, vers, items, jobs, rundown, modes, health] = await Promise.all([paused(g.sql, g.owner), versions(g.sql, g.owner), dueWork(g.sql, g.owner), openJobs(g.sql, g.owner), rundownDue(g.sql, g.owner), getModes(g.sql, g.owner), getHealth(g.sql, g.owner)]);
    if (rundown) items.push({ kind: "morning_rundown", contactId: null, business: "", channel: "", detail: "Today's rundown isn't written yet.", since: null });
    const plan = planWork([...jobs, ...items], modes, limit);
    const people = await peopleContext(g.sql, g.owner, [...new Set(plan.items.map(i => i.contactId).filter((x): x is string => !!x))].slice(0, 15));
    await signal(g.sql, g.owner, "check_in", "get_work").catch(() => {});
    return agentJson({ ...(off ? { stopped: "Sam stopped all sending. Research and drafts only. Send nothing." } : {}), ...plan, people, messageVersions: vers, resting: { channels: health.channels, inboxes: health.accounts, note: "Don't send from anything listed here." } });
  } catch (e) {
    console.error("Agent work failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return agentJson({ error: "Could not work out what's due." }, 500);
  }
}
