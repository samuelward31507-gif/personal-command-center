import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { canSet, JOBS, type Mode } from "@/lib/bots";
import { botStats, getModes, needsCount, setMode } from "@/lib/bots-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
async function owner() {
  const r = await getAllowedSession();
  return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
}
const fail = (e: unknown) => { console.error("Bot desk failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load this. Try again in a minute." }, 500); };

/** GET: the Bots page. ?count=1 gives only how many conversations need Sam, for the menu badge. */
export async function GET(request: Request) {
  const o = await owner();
  if (!o) return json({ error: "Unauthorized." }, 401);
  try {
    const sql = neon(process.env.DATABASE_URL!);
    if (new URL(request.url).searchParams.get("count")) return json({ needs: await needsCount(sql, o) });
    const [modes, stats, needs] = await Promise.all([getModes(sql, o), botStats(sql, o), needsCount(sql, o)]);
    return json({ jobs: JOBS.map(j => ({ ...j, mode: modes[j.key] })), ...stats, needs });
  } catch (e) { return fail(e); }
}

/** POST {job, mode}: off, ask or auto for one job. */
export async function POST(request: Request) {
  const o = await owner();
  if (!o) return json({ error: "Unauthorized." }, 401);
  const b = await request.json().catch(() => null) as { job?: string; mode?: string } | null;
  if (!b?.job || !canSet(b.job, b.mode)) return json({ error: "That job can't be set to that." }, 400);
  try { await setMode(neon(process.env.DATABASE_URL!), o, b.job, b.mode as Mode); return json({ ok: true }); } catch (e) { return fail(e); }
}
