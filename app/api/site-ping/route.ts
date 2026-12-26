import { neon } from "@neondatabase/serverless";
import { countEvent } from "@/lib/site-events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const OLD = { visit: "visit", call: "call_click", lead: "form_submit" } as const;

/** The first version of the counter, kept for any browser still holding the old site.js. New visits go to /api/site-events. */
export async function POST(request: Request) {
  const q = new URL(request.url).searchParams, e = q.get("e") as keyof typeof OLD;
  if (Object.hasOwn(OLD, e ?? "") && process.env.DATABASE_URL) await countEvent(neon(process.env.DATABASE_URL), request, q.get("k") ?? "", OLD[e]);
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });
}
