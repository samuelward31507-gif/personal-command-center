import { isUuid } from "@/lib/agent-api";
import { agentGuard, agentJson } from "@/lib/agent-route";
import { CHANNELS, isJob } from "@/lib/bots";
import { checkSends, type Ask } from "@/lib/gate-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const str = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

/** POST /api/agent/check: may these go out? Nothing is saved. If this can't answer, the answer is no. */
export async function POST(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  const b = await request.json().catch(() => null) as { messages?: unknown } | null, list = Array.isArray(b?.messages) ? b.messages as Record<string, unknown>[] : [];
  if (!list.length || list.length > 100) return agentJson({ error: "Send messages: a list of 1 to 100." }, 400);
  const asks: Ask[] = [];
  for (const m of list) {
    if (!isJob(m?.job) || !(CHANNELS as readonly string[]).includes(str(m.channel, 20)) || !str(m.text, 4000)) return agentJson({ error: `Message ${asks.length} needs a job, a channel and the text.` }, 400);
    asks.push({ job: m.job, channel: str(m.channel, 20), account: str(m.account, 120), business: str(m.business, 160), email: str(m.email, 200).toLowerCase(), handle: str(m.handle, 200), contactId: isUuid(m.contactId) ? m.contactId : null, text: str(m.text, 4000), variant: str(m.variant, 60), subject: str(m.subject, 200) });
  }
  try {
    const r = await checkSends(g.sql, g.owner, asks);
    return agentJson({ ok: r.filter(x => x.ok).length, blocked: r.filter(x => !x.ok).length, results: r.map((x, index) => ({ index, business: asks[index].business, ...x })) });
  } catch (e) {
    console.error("Agent check failed", e instanceof Error ? e.message.slice(0, 200) : e);
    return agentJson({ error: "The check didn't run. Don't send any of these. Try again shortly." }, 500);
  }
}
