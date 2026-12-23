import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { numbersView } from "@/lib/numbers-view";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
/** GET ?days=7|30|90: every outreach number for the Numbers page. */
export async function GET(request: Request) {
  const s = await getAllowedSession(), owner = s?.data?.session && s?.data?.user?.id ? String(s.data.user.id) : null;
  if (!owner) return json({ error: "Unauthorized." }, 401);
  const days = [7, 30, 90].includes(Number(new URL(request.url).searchParams.get("days"))) ? Number(new URL(request.url).searchParams.get("days")) : 30;
  try { return json(await numbersView(neon(process.env.DATABASE_URL!), owner, days)); }
  catch (e) { console.error("Numbers failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load your numbers. Try again in a minute." }, 500); }
}
