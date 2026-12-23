import { neon } from "@neondatabase/serverless";
import { after } from "next/server";
import { getAllowedSession } from "@/lib/auth/server";
import { isUuid } from "@/lib/agent-api";
import { wakeGrok } from "@/lib/agent-ping";
import { linkState, parseAsk } from "@/lib/grok";
import { cancelJob, giveJob, linkFacts, listJobs } from "@/lib/grok-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (b: unknown, status = 200) => Response.json(b, { status, headers: { "Cache-Control": "no-store" } });
async function owner() {
  const r = await getAllowedSession();
  return r?.data?.session && r?.data?.user?.id ? String(r.data.user.id) : null;
}
const fail = (e: unknown) => { console.error("Grok jobs failed", e instanceof Error ? e.message.slice(0, 200) : e); return json({ error: "That didn't work. Try again in a minute." }, 500); };

/** GET: jobs Sam gave Grok, and whether Grok is reachable. */
export async function GET() {
  const o = await owner();
  if (!o) return json({ error: "Unauthorized." }, 401);
  try {
    const sql = neon(process.env.DATABASE_URL!), [jobs, facts] = await Promise.all([listJobs(sql, o), linkFacts(sql, o)]);
    return json({ jobs, link: linkState(facts), instant: Boolean(process.env.GROK_WAKE_WEBHOOK_URL && process.env.GROK_WAKE_WEBHOOK_KEY) });
  } catch (e) { return fail(e); }
}

/** POST {ask, contactId?}: hand Grok a job. POST {cancel: id}: take it back. */
export async function POST(request: Request) {
  const o = await owner();
  if (!o) return json({ error: "Unauthorized." }, 401);
  const b = await request.json().catch(() => null) as Record<string, unknown> | null;
  try {
    const sql = neon(process.env.DATABASE_URL!);
    if (isUuid(b?.cancel)) return (await cancelJob(sql, o, b!.cancel as string)) ? json({ ok: true }) : json({ error: "That one's already finished." }, 409);
    const p = parseAsk(b);
    if ("error" in p) return json({ error: p.error }, 400);
    const id = await giveJob(sql, o, p.ask, p.contactId);
    after(() => wakeGrok("job_given", "", o));
    return json({ ok: true, id }, 201);
  } catch (e) { return fail(e); }
}
