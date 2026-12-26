import { neon } from "@neondatabase/serverless";
import { countEvent, isEvent } from "@/lib/site-events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST ?k=&e=page_view|call_click|directions_click|book_or_order_click|form_submit from a client's live site. &v=1 marks a new visit. Always 204. */
export async function POST(request: Request) {
  const q = new URL(request.url).searchParams, e = q.get("e");
  if (isEvent(e) && process.env.DATABASE_URL) await countEvent(neon(process.env.DATABASE_URL), request, q.get("k") ?? "", e, e === "page_view" && q.get("v") === "1");
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });
}
