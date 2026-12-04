import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (message: string, status: number) => Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });

/** GET /api/automations — every scheduled job's recent runs from cron_runs (read only). */
export async function GET() {
  try {
    const session = await getAllowedSession();
    const owner = session?.data?.session && session?.data?.user?.id ? String(session.data.user.id) : null;
    if (!owner) return fail("Unauthorized", 401);
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured.");
    const sql = neon(process.env.DATABASE_URL);
    const runs = await sql`SELECT job, trigger, status, finished_at, summary FROM public.cron_runs
      WHERE finished_at > now() - interval '14 days' ORDER BY finished_at DESC LIMIT 400`;
    return Response.json({ runs }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("automations GET failed", e instanceof Error ? e.name : typeof e);
    return fail("Could not load automations.", 500);
  }
}
