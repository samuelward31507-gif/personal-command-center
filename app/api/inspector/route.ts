import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { isUuid } from "@/lib/agent-api";
import { inspect } from "@/lib/shell-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
/** GET ?contact= or ?lead=: everything the side drawer shows about one person. */
export async function GET(request: Request) {
  const r = await getAllowedSession(), o = r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : ""; if (!o) return json({ error: "Unauthorized." }, 401);
  const q = new URL(request.url).searchParams, contact = q.get("contact"), lead = q.get("lead"); if (!isUuid(contact) && !isUuid(lead)) return json({ error: "Who?" }, 400);
  try { const d = await inspect(neon(process.env.DATABASE_URL!), o, { ...(isUuid(contact) ? { contactId: contact as string } : {}), ...(isUuid(lead) ? { leadId: lead as string } : {}) }); return d ? json(d) : json({ error: "They aren't in the CRM." }, 404); }
  catch (e) { console.error("Inspector failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "Couldn't load this. Try again in a minute." }, 500); }
}
