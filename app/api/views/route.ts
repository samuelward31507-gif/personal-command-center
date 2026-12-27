import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { cleanView, viewKey } from "@/lib/table";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Table views he has named: which rows, which columns, in what order. One row each in crm_saved_views, named "companies:Pueblo cafes".
const reply = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
async function owner() { const r = await getAllowedSession(); return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null; }

export async function GET(req: Request) {
  const o = await owner(); if (!o) return reply({ error: "Unauthorized" }, 401);
  const of = new URL(req.url).searchParams.get("of") ?? ""; if (!viewKey(of, "x")) return reply({ error: "Which table?" }, 400);
  const sql = neon(process.env.DATABASE_URL!), rows = await sql`SELECT name, filters FROM public.crm_saved_views WHERE owner_id = ${o} AND starts_with(name, ${of + ":"}) ORDER BY name LIMIT 50`;
  return reply({ views: rows.map(r => ({ name: String(r.name).slice(of.length + 1), view: cleanView(r.filters) })) });
}
export async function POST(req: Request) {
  const o = await owner(); if (!o) return reply({ error: "Unauthorized" }, 401);
  const b = await req.json().catch(() => null) as { of?: string; name?: string; view?: unknown; remove?: boolean } | null, name = viewKey(b?.of ?? "", b?.name ?? "");
  if (!name) return reply({ error: "Give the view a name." }, 400);
  const sql = neon(process.env.DATABASE_URL!);
  if (b?.remove) { await sql`DELETE FROM public.crm_saved_views WHERE owner_id = ${o} AND name = ${name}`; return reply({ ok: true }); }
  await sql`INSERT INTO public.crm_saved_views (owner_id, name, filters) VALUES (${o}, ${name}, ${JSON.stringify(cleanView(b?.view))}::jsonb) ON CONFLICT (owner_id, name) DO UPDATE SET filters = EXCLUDED.filters`;
  return reply({ ok: true });
}
