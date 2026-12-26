import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { isUuid } from "@/lib/agent-api";
import { hold, listHolds, release, versions } from "@/lib/gate-db";
import { paused } from "@/lib/holds";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
async function owner() {
  const r = await getAllowedSession();
  return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
}
const fail = (e: unknown) => { console.error("Holds failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "That didn't work. Try again in a minute." }, 500); };

/** GET: who Sam is handling, how each message version is doing, and whether sending is stopped. */
export async function GET() {
  const o = await owner();
  if (!o) return json({ error: "Unauthorized." }, 401);
  try { const sql = neon(process.env.DATABASE_URL!), [holds, v, off] = await Promise.all([listHolds(sql, o), versions(sql, o), paused(sql, o)]); return json({ holds, versions: v, stopped: off }); } catch (e) { return fail(e); }
}
/** POST {business}: Sam takes them. POST {release: id}: the bots may write again. */
export async function POST(request: Request) {
  const o = await owner();
  if (!o) return json({ error: "Unauthorized." }, 401);
  const b = await request.json().catch(() => null) as { business?: unknown; release?: unknown } | null;
  try {
    const sql = neon(process.env.DATABASE_URL!);
    if (isUuid(b?.release)) return (await release(sql, o, b!.release as string)) ? json({ ok: true }) : json({ error: "That one's already released." }, 409);
    if (typeof b?.business !== "string" || b.business.trim().length < 2) return json({ error: "Type the business name." }, 400);
    return json(await hold(sql, o, b.business), 201);
  } catch (e) { return fail(e); }
}
