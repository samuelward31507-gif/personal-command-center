import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/company?id= — one company's record: fields, every activity, research, deals and open tasks. */
export async function GET(req: Request) {
  const r = await getAllowedSession();
  const o = r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
  if (!o) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ error: "Bad id." }, { status: 400 });
  if (!process.env.DATABASE_URL) return Response.json({ error: "Database not configured." }, { status: 503 });
  const sql = neon(process.env.DATABASE_URL);
  const [c] = await sql`SELECT id, company, first_name, last_name, role, email, phone, website, location, niche, status, source, notes, follow_up_at, created_at,
      substring(notes from 'Lead grade:\\s*([ABC])') AS grade FROM public.contacts WHERE id = ${id}::uuid AND owner_id = ${o}`;
  if (!c) return Response.json({ error: "Not found." }, { status: 404 });
  const [acts, research, deals, tasks] = await Promise.all([
    sql`SELECT channel, action, outcome, notes, occurred_at FROM public.contact_activities WHERE owner_id = ${o} AND contact_id = ${id}::uuid ORDER BY occurred_at DESC LIMIT 200`,
    sql`SELECT artifact_type, left(content::text, 6000) AS content, updated_at FROM public.research_artifacts WHERE owner_id = ${o} AND contact_id = ${id}::uuid AND status <> 'archived' ORDER BY updated_at DESC LIMIT 3`.catch(() => []),
    sql`SELECT id, title, stage, monthly_fee, setup_fee, updated_at FROM public.deals WHERE owner_id = ${o} AND contact_id = ${id}::uuid ORDER BY updated_at DESC`,
    sql`SELECT id, title, description, priority, due_at FROM public.tasks WHERE owner_id = ${o} AND contact_id = ${id}::uuid AND status IN ('todo','in_progress') ORDER BY due_at NULLS LAST LIMIT 20`,
  ]);
  return Response.json({ contact: c, activities: acts, research, deals, tasks }, { headers: { "Cache-Control": "no-store" } });
}
