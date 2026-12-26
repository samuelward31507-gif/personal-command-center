// Temporary one-shot: runs queued Google Maps searches for one trade until a target is added. Removed after use.
import { neon } from "@neondatabase/serverless";
import { runSearch } from "@/lib/lead-finder-run";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;
const OWNER = "06365bcd-0cae-4037-8ab7-6a12601617b8";
export async function GET(req: Request) {
  const u = new URL(req.url);
  if (u.searchParams.get("k") !== "da8f2507c36576f14e1352f714a5c73b") return new Response("no", { status: 404 });
  const trade = (u.searchParams.get("trade") || "").toLowerCase();
  const target = Math.min(Number(u.searchParams.get("target")) || 50, 200);
  const sql = neon(process.env.DATABASE_URL!);
  const qs = await sql`SELECT id, city FROM public.lead_searches WHERE owner_id = ${OWNER} AND status = 'queued' AND trade LIKE ${"%" + trade + "%"} ORDER BY created_at` as { id: string; city: string }[];
  let added = 0; const log: string[] = [];
  for (const q of qs) {
    if (added >= target) break;
    try { const r = await runSearch(sql, OWNER, q.id, 3); added += r.added; log.push(`${q.city}: +${r.added}`); }
    catch (e) { log.push(`${q.city}: ${e instanceof Error ? e.message : "failed"}`); break; }
  }
  return Response.json({ added, log });
}
