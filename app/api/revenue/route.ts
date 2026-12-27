import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import type { Sql } from "@/lib/bots-db";
import { loadBoard, loadLab } from "@/lib/revenue-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
/** GET ?days=30|90|365: what each workflow and channel earned and cost, and which first messages get answered. */
export async function GET(request: Request) {
  const s = await getAllowedSession(), o = s?.data?.session && s?.data?.user?.id ? String(s.data.user.id) : ""; if (!o || !process.env.DATABASE_URL) return json({ error: "Unauthorized" }, 401); const d = Number(new URL(request.url).searchParams.get("days")), days = [30, 90, 365].includes(d) ? d : 90, sql = neon(process.env.DATABASE_URL) as unknown as Sql;
  try { const [board, lab] = await Promise.all([loadBoard(sql, o, days), loadLab(sql, o, days)]); return json({ days, board, lab }); } catch (e) { console.error("Revenue failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load the numbers. Try again in a minute." }, 500); }
}
