import { neon } from "@neondatabase/serverless";
import { isBot } from "@/lib/site-track";
import { allowEvent, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST ?k=&e=visit|call|lead from a client's live site. Counts only: nothing about the visitor is stored. Always 204, so their site never waits. */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204, headers: { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } }), q = new URL(request.url).searchParams, k = q.get("k") ?? "", e = q.get("e");
  if (!/^[0-9a-f]{18}$/.test(k) || !["visit", "call", "lead"].includes(e ?? "") || !process.env.DATABASE_URL || isBot(request.headers.get("user-agent") ?? "")) return done;
  try {
    if (!await allowEvent("site-ping", `${k}:${clientIp(request)}`, 40, 60)) return done;
    await neon(process.env.DATABASE_URL)`INSERT INTO public.client_site_days (site_id, day, visits, calls, leads)
      SELECT s.id, (now() AT TIME ZONE 'America/Denver')::date, ${e === "visit" ? 1 : 0}, ${e === "call" ? 1 : 0}, ${e === "lead" ? 1 : 0} FROM public.client_sites s JOIN public.website_leads l ON l.id = s.lead_id WHERE s.track_key = ${k} AND l.stage = 'live'
      ON CONFLICT (site_id, day) DO UPDATE SET visits = client_site_days.visits + excluded.visits, calls = client_site_days.calls + excluded.calls, leads = client_site_days.leads + excluded.leads`;
  } catch { /* counting never breaks their site */ }
  return done;
}
