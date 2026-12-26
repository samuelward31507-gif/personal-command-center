import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { loadHome } from "@/lib/home-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });

/** GET: the home screen. Cash that cleared today and this month against last month, open deals, and what to sell each client next. */
export async function GET() {
  const r = await getAllowedSession(), o = r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
  if (!o) return json({ error: "Unauthorized." }, 401);
  try { return json(await loadHome(neon(process.env.DATABASE_URL!), o)); }
  catch (e) { console.error("Home failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load this. Try again in a minute." }, 500); }
}
