import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { loadShell } from "@/lib/shell-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
/** GET: the counts in the sidebar and everything behind Today's 5 money moves. */
export async function GET() {
  const r = await getAllowedSession(), o = r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : ""; if (!o) return json({ error: "Unauthorized." }, 401);
  try { return json(await loadShell(neon(process.env.DATABASE_URL!), o)); }
  catch (e) { console.error("Shell failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load this. Try again in a minute." }, 500); }
}
