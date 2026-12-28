import { isUuid } from "@/lib/agent-api";
import { agentGuard, agentJson } from "@/lib/agent-route";
import type { Sql } from "@/lib/bots-db";
import { KINDS, MAX_FILE, previewLink, saveFile, type FileKind } from "@/lib/preview-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET ?lead=<id>: the deal's preview address, or "" when nothing has been uploaded. */
export async function GET(request: Request) {
  const g = await agentGuard(request); if (g instanceof Response) return g; const lead = new URL(request.url).searchParams.get("lead"); if (!isUuid(lead)) return agentJson({ error: "lead must be a deal's id from list_leads." }, 400);
  try { return agentJson({ previewUrl: await previewLink(g.sql as unknown as Sql, g.owner, lead as string) }); } catch (e) { console.error("Preview link failed", e instanceof Error ? e.message.slice(0, 200) : e); return agentJson({ error: "Couldn't make the link." }, 500); }
}
/** PUT ?lead=<id>&kind=video|desktop|mobile with the raw file. The CRM hosts it, so nothing is deployed anywhere. The newest file of each kind is the one shown. */
export async function PUT(request: Request) {
  const g = await agentGuard(request); if (g instanceof Response) return g; const q = new URL(request.url).searchParams, lead = q.get("lead"), kind = q.get("kind") ?? "";
  if (!isUuid(lead)) return agentJson({ error: "lead must be a deal's id from list_leads." }, 400); if (!(KINDS as readonly string[]).includes(kind)) return agentJson({ error: "kind must be video, desktop or mobile." }, 400);
  if (Number(request.headers.get("content-length")) > MAX_FILE) return agentJson({ error: "Keep each file under 4.3 MB." }, 413);
  try { const r = await saveFile(g.sql as unknown as Sql, g.owner, lead as string, kind as FileKind, new Uint8Array(await request.arrayBuffer())); return r.ok ? agentJson({ ok: true, previewUrl: r.url }, 201) : agentJson({ error: r.error }, r.status); }
  catch (e) { console.error("Preview upload failed", e instanceof Error ? e.message.slice(0, 200) : e); return agentJson({ error: "Couldn't save that file." }, 500); }
}
