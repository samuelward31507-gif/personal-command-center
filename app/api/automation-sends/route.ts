import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/automation-sends: the "Sent automatically" log, newest first. */
export async function GET() {
  const r = await getAllowedSession();
  const o = r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
  if (!o || !process.env.DATABASE_URL) return Response.json({ error: "Sign in first." }, { status: 401 });
  const sql = neon(process.env.DATABASE_URL);
  const rows = await sql`SELECT a.id, a.loop, a.contact_id, a.to_email, a.subject, a.status, a.reason, a.created_at,
      trim(coalesce(c.first_name,'') || ' ' || coalesce(c.last_name,'')) AS name, c.company
    FROM public.automation_sends a LEFT JOIN public.contacts c ON c.id = a.contact_id AND c.owner_id = a.owner_id
    WHERE a.owner_id = ${o} ORDER BY a.created_at DESC LIMIT 200`.catch(() => []);
  return Response.json({ rows }, { headers: { "Cache-Control": "no-store" } });
}
