import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import type { Sql } from "@/lib/bots-db";
import { isLevel } from "@/lib/flows";
import { archiveFlow, compile, createFlow, loadFlows, loadRun, recompile, replayRun, rollback, saveFlow, setLevel, testFlow, versionsOf } from "@/lib/flows-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, KEY = /^[a-z][a-z0-9_]{2,40}$/, json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } }), str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
async function open() { const s = await getAllowedSession(), o = s?.data?.session && s?.data?.user?.id ? String(s.data.user.id) : ""; return o && process.env.DATABASE_URL ? { o, sql: neon(process.env.DATABASE_URL) as unknown as Sql } : null; }

/** GET: the workflows and their last 200 runs. ?run=id gives every step of one run. ?versions=key gives a workflow's history. */
export async function GET(request: Request) {
  const me = await open(); if (!me) return json({ error: "Unauthorized" }, 401);
  try {
    const q = new URL(request.url).searchParams, id = q.get("run"), key = q.get("versions");
    if (id !== null) { const r = UUID.test(id) ? await loadRun(me.sql, me.o, id) : null; return r ? json(r) : json({ error: "That run isn't here." }, 404); }
    if (key !== null) return json({ versions: KEY.test(key) ? await versionsOf(me.sql, me.o, key) : [] });
    return json(await loadFlows(me.sql, me.o));
  } catch (e) { console.error("Automations failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load your automations. Try again in a minute." }, 500); }
}
/** POST { action }. "test" and "compile" only read. "replay" runs one old event again in Shadow. "create", "save" and "rollback" each add a version and never change an old one. */
export async function POST(request: Request) {
  const me = await open(); if (!me) return json({ error: "Unauthorized" }, 401);
  const b = await request.json().catch(() => null) as Record<string, unknown> | null, action = b?.action; if (!b) return json({ error: "What should happen?" }, 400);
  try {
    if (action === "compile") { const r = await compile(str(b.text, 1000)); return json(r, "error" in r ? 400 : 200); }
    if (action === "create") { const r = await createFlow(me.sql, me.o, { name: str(b.name, 48), line: str(b.line, 80), trigger: b.trigger, def: b.def, ask: str(b.ask, 1000) }); return json(r, "error" in r ? 400 : 200); }
    if (action === "replay") { const id = str(b.run, 40), r = UUID.test(id) ? await replayRun(me.sql, me.o, id, str(b.step, 40), str(b.prompt, 1500)) : { error: "Which run?" }; return json(r, "error" in r ? 400 : 200); }
    const key = str(b.key, 41); if (!KEY.test(key) || !(await loadFlows(me.sql, me.o)).flows.some(f => f.key === key)) return json({ error: "Which automation?" }, 400);
    if (action === "level") return isLevel(b.level) && await setLevel(me.sql, me.o, key, b.level) ? json({ ok: true }) : json({ error: "Pick Off, Shadow, Approval or Auto." }, 400);
    if (action === "recompile") { const r = await recompile(me.sql, me.o, key, b.def, str(b.text, 1000)); return json(r, "error" in r ? 400 : 200); }
    if (action === "test") return json(await testFlow(me.sql, me.o, key));
    if (action === "save" || action === "rollback") { const r = action === "save" ? await saveFlow(me.sql, me.o, key, Number(b.version), b.def) : await rollback(me.sql, me.o, key, Number(b.version), Number(b.to)); return "error" in r ? json({ error: r.error }, r.status) : json(r); }
    if (action === "archive") return await archiveFlow(me.sql, me.o, key) ? json({ ok: true }) : json({ error: "The built-in five stay. Turn it off instead." }, 400);
    return json({ error: "What should happen?" }, 400);
  } catch (e) { console.error("Automation action failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: action === "test" ? "The test didn't finish. Try again." : "That didn't save. Try again." }, 500); }
}
