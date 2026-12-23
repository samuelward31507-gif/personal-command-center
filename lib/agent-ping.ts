// Wakes a Grok Bot routine through its webhook when something happens in the command center (a meeting booked, a
// meeting ended). Off unless the URL and key are set. Never throws and never holds up the caller for long.
import { neon } from "@neondatabase/serverless";
import { webhookTarget } from "@/lib/agent-api";
import { wakeProblem } from "@/lib/grok";
import { newerApproval, signal } from "@/lib/grok-db";

export type PingEvent = { event: "meeting_booked" | "meeting_rescheduled" | "meeting_ended"; calendarEventId: string | null; prospectId: string | null; business: string; startsAt: string | null };

export async function pingGrok(which: "prep" | "closer", body: PingEvent, owner = ""): Promise<void> {
  const t = which === "prep"
    ? webhookTarget(process.env.GROK_PREP_WEBHOOK_URL, process.env.GROK_PREP_WEBHOOK_KEY)
    : webhookTarget(process.env.GROK_CLOSER_WEBHOOK_URL, process.env.GROK_CLOSER_WEBHOOK_KEY);
  if (!t) return wakeGrok(body.event, body.business, owner); // no routine of its own: the general one handles it
  try {
    await fetch(t.url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${t.key}` },
      body: JSON.stringify({ source: "cinder-command-center", ...body }), signal: AbortSignal.timeout(5000) });
  } catch (e) {
    console.error("Grok ping failed", which, e instanceof Error ? e.message.slice(0, 120) : e);
  }
}

export type Why = "message_approved" | "mockup_opened" | "client_paid" | "job_given" | PingEvent["event"];
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
/** The one general wake-up: something needs a bot now. It only says "look", so Grok reads the details with get_work. Off until the two settings exist.
 *  Tries twice, then records what happened, so a paused routine or a wrong key shows up on the Bots page. */
export async function wakeGrok(why: Why, business = "", owner = ""): Promise<void> {
  const t = webhookTarget(process.env.GROK_WAKE_WEBHOOK_URL, process.env.GROK_WAKE_WEBHOOK_KEY);
  if (!t) return;
  const sql = owner ? neon(process.env.DATABASE_URL!) : null;
  try {
    // Every wake-up is a run that uses Sam's allowance. Going through ten drafts should be one run, not ten.
    if (why === "message_approved" && sql) { const at = Date.now(); await wait(25_000); if (await newerApproval(sql, owner, at)) return; }
    let ok = false, detail = "";
    for (let n = 0; n < 2 && !ok; n++) {
      if (n) await wait(1500);
      try {
        const r = await fetch(t.url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${t.key}` }, body: JSON.stringify({ source: "cinder-command-center", event: why, business, next: "Call get_work." }), signal: AbortSignal.timeout(6000) });
        ok = r.ok; detail = ok ? "" : wakeProblem(r.status);
        if (!ok && r.status >= 400 && r.status < 500 && r.status !== 429) break;
      } catch { detail = "Grok didn't answer"; break; } // it may have started anyway, so a second try could run it twice
    }
    if (!ok) console.error("Grok wake failed", why, detail);
    if (sql) await signal(sql, owner, "wake", why, ok, detail);
  } catch (e) { console.error("Grok wake failed", why, e instanceof Error ? e.message.slice(0, 120) : e); }
}
