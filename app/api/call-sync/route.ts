import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import type { Sql } from "@/lib/bots-db";
import { applyCall, readCall } from "@/lib/call-sync-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } }), num = (v: unknown) => (typeof v === "number" ? v : Number(String(v ?? "").replace(/[$,\s]/g, "")));
/** POST { contact, notes } reads a call. POST { note, fields, message, proposal } saves what he kept. The message only ever goes to Approvals. */
export async function POST(request: Request) {
  const s = await getAllowedSession(), o = s?.data?.session && s?.data?.user?.id ? String(s.data.user.id) : ""; if (!o || !process.env.DATABASE_URL) return json({ error: "Unauthorized" }, 401); const b = await request.json().catch(() => null) as Record<string, unknown> | null, sql = neon(process.env.DATABASE_URL) as unknown as Sql;
  try {
    if (typeof b?.note === "string" && UUID.test(b.note)) { const p = b.proposal && typeof b.proposal === "object" ? b.proposal as Record<string, unknown> : null, r = await applyCall(sql, o, b.note, { fields: (b.fields && typeof b.fields === "object" ? b.fields : {}) as Record<string, unknown>, message: typeof b.message === "string" ? b.message : "", proposal: p ? { name: String(p.name ?? "").slice(0, 80), setup: num(p.setup), monthly: num(p.monthly) } : null }); return json(r, "error" in r ? 400 : 200); }
    if (typeof b?.contact === "string" && UUID.test(b.contact) && typeof b.notes === "string") { const r = await readCall(sql, o, b.contact, b.notes); return json(r, "error" in r ? 400 : 200); }
    return json({ error: "Which call?" }, 400);
  } catch (e) { console.error("Call notes failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "That didn't save. Try again." }, 500); }
}
