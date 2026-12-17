import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function ctx() {
  const r = await getAllowedSession();
  const o = r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
  return o && process.env.DATABASE_URL ? { o, sql: neon(process.env.DATABASE_URL) } : null;
}

/** GET: inboxes paused right now. */
export async function GET() {
  const c = await ctx(); if (!c) return Response.json({ error: "Sign in first." }, { status: 401 });
  const rows = await c.sql`SELECT id, email, reason, paused_at FROM public.inbox_pauses WHERE owner_id = ${c.o} AND resumed_at IS NULL ORDER BY paused_at DESC`.catch(() => []);
  return Response.json({ paused: rows }, { headers: { "Cache-Control": "no-store" } });
}

/** POST {id}: Sam resumes a paused inbox. The row is kept as history. */
export async function POST(req: Request) {
  const c = await ctx(); if (!c) return Response.json({ error: "Sign in first." }, { status: 401 });
  const id = Number((await req.json().catch(() => ({})))?.id);
  if (!Number.isInteger(id)) return Response.json({ error: "No pause." }, { status: 400 });
  await c.sql`UPDATE public.inbox_pauses SET resumed_at = now() WHERE id = ${id} AND owner_id = ${c.o} AND resumed_at IS NULL`;
  return Response.json({ ok: true });
}
