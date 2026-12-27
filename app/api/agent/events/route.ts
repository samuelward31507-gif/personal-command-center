import { after } from "next/server";
import { agentGuard, agentJson } from "@/lib/agent-route";
import { parseEvents } from "@/lib/bots";
import { logEvents } from "@/lib/bots-db";
import { noteReplies } from "@/lib/client-care-db";
import { onReplies } from "@/lib/flows-db";
import { sendAlert } from "@/lib/notify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/agent/events: up to 200 things a bot did or saw. Replies also email Sam, in one alert per call. */
export async function POST(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  const p = parseEvents(await request.json().catch(() => null));
  if ("error" in p) return agentJson({ error: p.error }, 400);
  try {
    const r = await logEvents(g.sql, g.owner, p.events);
    if (r.replies.length) after(async () => { await onReplies(g.sql as never, g.owner, r.replies); await noteReplies(g.sql as never, g.owner, r.replies); });
    const fresh = r.replies.filter(e => Date.now() - Date.parse(e.at) < 86_400_000); // a backfill of old replies shouldn't email him
    if (fresh.length) {
      const who = (e: (typeof fresh)[number]) => e.business || e.personKey.replace(/^[a-z_]+:/, "");
      await sendAlert({ subject: fresh.length === 1 ? `${who(fresh[0])} replied` : `${fresh.length} new replies`, lines: fresh.slice(0, 8).map(e => `${who(e)}: "${e.body.slice(0, 200)}"`), link: { label: "Open Messages", path: "/crm/messages" } });
    }
    return agentJson({ added: r.added, alreadyHad: r.duplicates, rejected: p.rejected }, 201);
  } catch (e) {
    console.error("Agent events failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return agentJson({ error: "Could not save these. Send the same list again; repeats aren't counted twice." }, 500);
  }
}
