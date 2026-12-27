import { agentGuard, agentJson } from "@/lib/agent-route";
import type { Sql } from "@/lib/bots-db";
import { KIND_SAYS, proofLine } from "@/lib/proof";
import { proofFor } from "@/lib/proof-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** GET /api/agent/proof?niche=: the closest homepage to show this kind of shop, or nothing when there isn't a close one. */
export async function GET(request: Request) {
  const g = await agentGuard(request); if (g instanceof Response) return g; const niche = (new URL(request.url).searchParams.get("niche") ?? "").slice(0, 80); if (!niche) return agentJson({ error: "Send niche: the type of shop." }, 400);
  try { const p = await proofFor(g.sql as unknown as Sql, g.owner, niche); return agentJson(p ? { name: p.site.name, url: p.site.url, niche: p.site.niche, sameKind: p.same, whatItIs: KIND_SAYS[p.site.kind], say: proofLine(p.site), note: p.site.kind === "live" ? "They're a client." : "Never call this a client. It's a homepage Cinder made as an example." } : { none: true, note: "Nothing close enough. Don't send an example from another kind of business." }); }
  catch (e) { console.error("Agent proof failed", e instanceof Error ? e.message.slice(0, 200) : e); return agentJson({ error: "Couldn't look that up. Send without an example." }, 500); }
}
