import { agentGuard, agentJson } from "@/lib/agent-route";
import { playbook } from "@/lib/playbook";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/agent/playbook?bot=Closer: the rules Grok works by. */
export async function GET(request: Request) {
  const g = await agentGuard(request);
  if (g instanceof Response) return g;
  return agentJson({ playbook: playbook(new URL(request.url).searchParams.get("bot") ?? "") });
}
