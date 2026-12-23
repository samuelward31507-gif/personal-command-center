// The two-way link with Grok: jobs Sam hands over, and whether the link is healthy. Pure rules, no I/O.
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseAsk(input: unknown): { ask: string; contactId: string | null } | { error: string } {
  const b = (input ?? {}) as Record<string, unknown>, ask = str(b.ask, 2000);
  if (ask.length < 3) return { error: "Say what you want Grok to do." };
  return { ask, contactId: UUID.test(str(b.contactId, 40)) ? str(b.contactId, 40) : null };
}

export type JobUpdate = { id: string; status: "working" | "done" | "failed"; bot: string; result: string; url: string };
/** What Grok may say about a job. A finished one needs a result, so "done" always comes with what was done. */
export function parseUpdate(input: unknown): { update: JobUpdate } | { error: string } {
  const b = (input ?? {}) as Record<string, unknown>, id = str(b.jobId, 40), status = str(b.status, 10), result = str(b.result, 4000), link = str(b.url, 500);
  if (!UUID.test(id)) return { error: "jobId is the job's id from get_work." };
  if (status !== "working" && status !== "done" && status !== "failed") return { error: "status is working, done or failed." };
  if (status !== "working" && !result) return { error: status === "done" ? "Say what you did in result." : "Say what stopped you in result." };
  return { update: { id, status, bot: str(b.bot, 40), result, url: /^https:\/\/\S+$/i.test(link) ? link : "" } };
}

export type Link = { state: "off" | "ok" | "quiet" | "broken"; say: string };
const ago = (ms: number) => { const m = Math.round(ms / 60_000); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} hr ago` : `${Math.round(m / 1440)} days ago`; };
/** One plain line about the link. Quiet only counts during the hours Grok is meant to be checking (8 AM to 8 PM Mountain). */
export function linkState(s: { lastSeen: string | null; lastWakeOk: boolean | null; lastWakeDetail: string; hour: number }, now = Date.now()): Link {
  if (!s.lastSeen) return { state: "off", say: "Grok hasn't connected yet." };
  const gap = now - new Date(s.lastSeen).getTime(), seen = `Grok checked in ${ago(gap)}.`;
  if (s.lastWakeOk === false && gap > 5 * 60_000) return { state: "broken", say: `The last wake-up didn't go through${s.lastWakeDetail ? ` (${s.lastWakeDetail})` : ""}. ${seen}` };
  if (s.hour >= 9 && s.hour < 20 && gap > 90 * 60_000) return { state: "quiet", say: `${seen} It should check every 30 minutes.` };
  return { state: "ok", say: seen };
}
/** What a refused wake-up means, in words Sam can act on. */
export function wakeProblem(status: number): string {
  if (status === 400) return "the routine is paused in Grok";
  if (status === 401 || status === 403) return "the key is wrong";
  if (status === 404) return "the address is wrong";
  if (status === 429) return "Grok says too many at once";
  return `Grok answered ${status}`;
}
