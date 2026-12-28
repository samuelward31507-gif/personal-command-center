import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import type { Sql } from "@/lib/bots-db";
import { isDate, isFunnelChannel, isStage } from "@/lib/funnels";
import { loadFunnels } from "@/lib/funnels-db";
import { isScript, isSource, isTrack } from "@/lib/track";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
/** GET ?date=&track=&source=&script= and, for the people behind one number, &channel=&stage= or &from=&what=. */
export async function GET(request: Request) {
  const u = await getAllowedSession(), owner = u?.data?.session && u?.data?.user?.id ? String(u.data.user.id) : ""; if (!owner) return reply({ error: "Unauthorized" }, 401); if (!process.env.DATABASE_URL) return reply({ error: "Database not configured." }, 503);
  const q = new URL(request.url).searchParams, g = (k: string) => q.get(k) ?? "", what = g("what");
  try {
    return reply(await loadFunnels(neon(process.env.DATABASE_URL) as unknown as Sql, owner, { date: isDate(g("date")) ? g("date") as "30" : "30", track: isTrack(g("track")) ? g("track") as "" : "", source: isSource(g("source")) || g("source") === "none" ? g("source") as "" : "", script: isScript(g("script")) || g("script") === "none" ? g("script") as "" : "" },
      isStage(g("stage")) ? { channel: isFunnelChannel(g("channel")) ? g("channel") as "all" : "all", stage: g("stage") as "sent" } : ["leads", "mockups", "clients"].includes(what) ? { source: isSource(g("from")) ? g("from") : "", what: what as "leads" } : undefined));
  } catch (e) { console.error("Funnels failed", e instanceof Error ? e.message.slice(0, 200) : e); return reply({ error: "Couldn't load the funnels. Try again." }, 500); }
}
