import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import type { Sql } from "@/lib/bots-db";
import { flowOf, isLevel } from "@/lib/flows";
import { loadFlows, loadRun, setLevel, testFlow } from "@/lib/flows-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
async function open() { const s = await getAllowedSession(), o = s?.data?.session && s?.data?.user?.id ? String(s.data.user.id) : ""; return o && process.env.DATABASE_URL ? { o, sql: neon(process.env.DATABASE_URL) as unknown as Sql } : null; }

/** GET: the workflows and their last 200 runs. ?run=id gives every step of one run. */
export async function GET(request: Request) {
  const me = await open(); if (!me) return json({ error: "Unauthorized" }, 401);
  try {
    const id = new URL(request.url).searchParams.get("run");
    if (id !== null) { const r = UUID.test(id) ? await loadRun(me.sql, me.o, id) : null; return r ? json(r) : json({ error: "That run isn't here." }, 404); }
    return json(await loadFlows(me.sql, me.o));
  } catch (e) { console.error("Automations failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load your automations. Try again in a minute." }, 500); }
}
/** POST { action: "level", key, level } or { action: "test", key }. A test only reads. */
export async function POST(request: Request) {
  const me = await open(); if (!me) return json({ error: "Unauthorized" }, 401);
  const b = await request.json().catch(() => null) as Record<string, unknown> | null, f = flowOf(b?.key); if (!f) return json({ error: "Which automation?" }, 400);
  try {
    if (b?.action === "level") return isLevel(b.level) && await setLevel(me.sql, me.o, f.key, b.level) ? json({ ok: true }) : json({ error: "Pick Off, Shadow, Approval or Auto." }, 400);
    if (b?.action === "test") return json(await testFlow(me.sql, me.o, f.key));
    return json({ error: "What should happen?" }, 400);
  } catch (e) { console.error("Automation action failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: b?.action === "test" ? "The test didn't finish. Try again." : "That didn't save. Try again." }, 500); }
}
