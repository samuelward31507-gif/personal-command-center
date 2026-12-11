import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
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
async function state(sql: NeonQueryFunction<false, false>, o: string, dealId: string) {
  const [r] = await sql`SELECT m.marked_at, c.id AS contact_id, coalesce(c.email,'') <> '' AS has_email
    FROM public.deals d LEFT JOIN public.recap_marks m ON m.deal_id = d.id AND m.owner_id = d.owner_id
    LEFT JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id
    WHERE d.id = ${dealId}::uuid AND d.owner_id = ${o}` as { marked_at: string | null; contact_id: string | null; has_email: boolean | null }[];
  return r ? { markedAt: r.marked_at, canSend: !!(r.contact_id && r.has_email), linked: !!r.contact_id } : null;
}

/** GET ?dealId=: whether the recap was marked sent, and whether follow-ups can actually reach anyone. */
export async function GET(req: Request) {
  const c = await ctx(); if (!c) return Response.json({ error: "Sign in first." }, { status: 401 });
  const id = uuid(new URL(req.url).searchParams.get("dealId")); if (!id) return Response.json({ error: "No deal." }, { status: 400 });
  const s = await state(c.sql, c.o, id); if (!s) return Response.json({ error: "Deal not found." }, { status: 404 });
  return Response.json(s, { headers: { "Cache-Control": "no-store" } });
}

/** POST {dealId}: Sam marks the recap as sent. This is what starts loop 3. Marking twice keeps the first date.
 *  Writes only the new mark (and a timeline note on a linked contact); never changes the deal or contact. */
export async function POST(req: Request) {
  const c = await ctx(); if (!c) return Response.json({ error: "Sign in first." }, { status: 401 });
  const id = uuid((await req.json().catch(() => ({})))?.dealId); if (!id) return Response.json({ error: "No deal." }, { status: 400 });
  const [d] = await c.sql`SELECT contact_id FROM public.deals WHERE id = ${id}::uuid AND owner_id = ${c.o}`;
  if (!d) return Response.json({ error: "Deal not found." }, { status: 404 });
  const ins = await c.sql`INSERT INTO public.recap_marks (owner_id, deal_id) VALUES (${c.o}, ${id}::uuid) ON CONFLICT DO NOTHING RETURNING marked_at`;
  if (ins.length && d.contact_id) await c.sql`INSERT INTO public.contact_activities (owner_id, contact_id, channel, action, outcome, notes)
    VALUES (${c.o}, ${d.contact_id}::uuid, 'note', 'note', 'other', ${RECAP_MARK})`.catch(() => {});
  return Response.json(await state(c.sql, c.o, id));
}
