import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import type { Sql } from "@/lib/bots-db";
import { proofBank, tagProof } from "@/lib/proof-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
async function open() { const s = await getAllowedSession(), o = s?.data?.session && s?.data?.user?.id ? String(s.data.user.id) : ""; return o && process.env.DATABASE_URL ? { o, sql: neon(process.env.DATABASE_URL) as unknown as Sql } : null; }
/** GET: every homepage worth showing. POST { id, niche?, hidden? } tags or hides one. */
export async function GET() { const me = await open(); if (!me) return json({ error: "Unauthorized" }, 401); try { return json({ sites: await proofBank(me.sql, me.o) }); } catch (e) { console.error("Proof bank failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load these. Try again in a minute." }, 500); } }
export async function POST(request: Request) {
  const me = await open(); if (!me) return json({ error: "Unauthorized" }, 401); const b = await request.json().catch(() => null) as Record<string, unknown> | null; if (typeof b?.id !== "string" || !UUID.test(b.id)) return json({ error: "Which one?" }, 400);
  try { return await tagProof(me.sql, me.o, b.id, { niche: b.niche, hidden: b.hidden }) ? json({ ok: true }) : json({ error: "Pick a kind of business from the list." }, 400); } catch (e) { console.error("Proof tag failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "That didn't save. Try again." }, 500); }
}
