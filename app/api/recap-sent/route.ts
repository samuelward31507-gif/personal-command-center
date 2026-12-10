import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { RECAP_MARK } from "@/lib/loops/post-consult";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function ctx() {
  const r = await getAllowedSession();
  const o = r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
  return o && process.env.DATABASE_URL ? { o, sql: neon(process.env.DATABASE_URL) } : null;
}
const uuid = (v: unknown) => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v) ? v : null;

/** GET ?contactId=: when the recap was marked sent, or null. */
export async function GET(req: Request) {
  const c = await ctx(); if (!c) return Response.json({ error: "Sign in first." }, { status: 401 });
  const id = uuid(new URL(req.url).searchParams.get("contactId")); if (!id) return Response.json({ markedAt: null });
  const [r] = await c.sql`SELECT max(occurred_at) AS at FROM public.contact_activities WHERE owner_id = ${c.o} AND contact_id = ${id}::uuid AND notes = ${RECAP_MARK}`;
  return Response.json({ markedAt: r?.at ?? null }, { headers: { "Cache-Control": "no-store" } });
}

/** POST {contactId}: Sam marks the recap as sent. This is what starts loop 3. Marking twice keeps the first date. */
export async function POST(req: Request) {
  const c = await ctx(); if (!c) return Response.json({ error: "Sign in first." }, { status: 401 });
  const id = uuid((await req.json().catch(() => ({})))?.contactId); if (!id) return Response.json({ error: "No contact." }, { status: 400 });
  const [owns] = await c.sql`SELECT 1 FROM public.contacts WHERE id = ${id}::uuid AND owner_id = ${c.o}`;
  if (!owns) return Response.json({ error: "Contact not found." }, { status: 404 });
  await c.sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes)
    SELECT ${c.o}, ${id}::uuid, 'note', 'note', 'other', ${RECAP_MARK}
    WHERE NOT EXISTS (SELECT 1 FROM public.contact_activities WHERE owner_id = ${c.o} AND contact_id = ${id}::uuid AND notes = ${RECAP_MARK})`;
  const [r] = await c.sql`SELECT max(occurred_at) AS at FROM public.contact_activities WHERE owner_id = ${c.o} AND contact_id = ${id}::uuid AND notes = ${RECAP_MARK}`;
  return Response.json({ markedAt: r?.at ?? null });
}
