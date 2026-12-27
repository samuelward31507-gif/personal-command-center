import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import type { Sql } from "@/lib/bots-db";
import { archiveBlueprint, loadDesk, saveBlueprint, tenant } from "@/lib/blueprints-db";
import { isLevel } from "@/lib/flows";
import { loadFlows } from "@/lib/flows-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } }), str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
async function open() { const s = await getAllowedSession(), o = s?.data?.session && s?.data?.user?.id ? String(s.data.user.id) : ""; return o && process.env.DATABASE_URL ? { o, sql: neon(process.env.DATABASE_URL) as unknown as Sql } : null; }

/** GET: the library, who has what, and what's waiting. ?client= narrows it to one client. ?known= gives what's already on file for a client's blanks. */
export async function GET(request: Request) {
  const me = await open(); if (!me) return json({ error: "Unauthorized" }, 401); const q = new URL(request.url).searchParams, client = q.get("client"), known = q.get("known");
  try {
    if (known !== null) { const t = await tenant(me.sql, me.o, known); return t ? json({ vars: await t.known() }) : json({ error: "They aren't a client yet." }, 404); }
    if (client !== null && !UUID.test(client)) return json({ error: "Which client?" }, 400); return json(await loadDesk(me.sql, me.o, client));
  } catch (e) { console.error("Blueprints failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load your blueprints. Try again in a minute." }, 500); }
}
/** POST { action }. Everything about one client names that client, and only reaches that client. */
export async function POST(request: Request) {
  const me = await open(); if (!me) return json({ error: "Unauthorized" }, 401); const b = await request.json().catch(() => null) as Record<string, unknown> | null; if (!b) return json({ error: "What should happen?" }, 400); const act = b.action, done = (r: object) => json(r, "error" in r ? 400 : 200);
  try {
    if (act === "from_flow") { const key = str(b.flow, 41), f = (await loadFlows(me.sql, me.o)).flows.find(x => x.key === key); return f ? done(await saveBlueprint(me.sql, me.o, key, str(b.name, 48), f)) : json({ error: "Which automation?" }, 400); }
    if (act === "archive_blueprint") return await archiveBlueprint(me.sql, me.o, str(b.id, 40)) ? json({ ok: true }) : json({ error: "The four starters stay." }, 400);
    const t = await tenant(me.sql, me.o, str(b.client, 40)); if (!t) return json({ error: "They aren't a client yet." }, 404); const id = str(b.id, 40);
    if (act === "deploy") return done(await t.deploy(id, b.vars)); if (act === "vars") return done(await t.setVars(id, b.vars));
    if (act === "level") return isLevel(b.level) ? done(await t.setLevel(id, b.level)) : json({ error: "Pick Off, Shadow, Approval or Auto." }, 400);
    if (act === "archive") return await t.archive(id) ? json({ ok: true }) : json({ error: "That workflow isn't here." }, 404);
    if (act === "approve" || act === "skip" || act === "posted") return done(await t.decide(id, act, typeof b.body === "string" ? b.body : undefined));
    return json({ error: "What should happen?" }, 400);
  } catch (e) { console.error("Blueprint action failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "That didn't save. Try again." }, 500); }
}
