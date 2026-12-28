// The work on Home: every mockup that's out, what's true about it right now, and which one to move first.
// It says only what's on file. A link the CRM can't see is "not tracked", never "not opened", and a no is shown as a no.
import type { HomeDeal } from "@/lib/home-db";
import { nudgeFor } from "@/lib/next-line";

const DAY = 86_400_000, ms = (v: string | null) => (v ? Date.parse(v) : 0), gap = (at: number, now: number) => { const d = Math.floor((now - at) / DAY); return d < 1 ? "today" : d === 1 ? "1 day" : `${d} days`; };
export type State = "wrote" | "opened" | "yes" | "quiet" | "fresh" | "making" | "wants" | "no";
export type Work = { d: HomeDeal; state: State; title: string; line: string; quote: string; text: string };

/** Where one deal really stands. */
export function workOf(d: HomeDeal, now: number): Work {
  const at = (state: State, title: string, line: string, o: { quote?: string; text?: string } = {}): Work => ({ d, state, title, line, quote: o.quote ?? "", text: o.text ?? "" });
  if (d.no) return at("no", "They said no.", "Said no", {});
  // They wrote last, so the ball is with Sam. Their words are shown; a canned line is never put under them.
  if (ms(d.saidAt) > ms(d.wroteAt) && (d.stage === "sent" || d.stage === "approved")) return at("wrote", "They wrote back.", "Waiting on you", { quote: d.said });
  if (d.stage === "approved") return at("yes", "They said yes.", "Hasn't signed", { text: nudgeFor(d).text });
  if (d.stage === "in_progress") return at("making", "On the desk.", "Being designed");
  if (d.stage === "booked") return at("wants", "They want one.", "Waiting for a mockup");
  if (d.opens && now - ms(d.openedAt) < 2 * DAY) return at("opened", "They're looking at it.", `Opened ${d.opens === 1 ? "once" : `${d.opens} times`}`);
  const last = Math.max(ms(d.since), ms(d.wroteAt)), days = gap(last, now);
  if (now - last < 2 * DAY) return at("fresh", "It's with them.", days === "today" ? "Sent today" : `Sent ${days} ago`);
  return at("quiet", "They've gone quiet.", `Quiet ${days}`, { text: nudgeFor(d).text });
}
const FIRST: State[] = ["wrote", "yes", "opened", "quiet", "wants", "making", "fresh", "no"];
/** The one to move first, then the rest. Longest wait wins a tie, and a no always goes last. */
export const workList = (deals: HomeDeal[], now: number) => deals.map(d => workOf(d, now)).sort((a, b) => FIRST.indexOf(a.state) - FIRST.indexOf(b.state) || ms(a.d.since) - ms(b.d.since));
/** What's still in play: everyone who hasn't said no. */
export const inPlay = (deals: HomeDeal[]) => { const l = deals.filter(d => !d.no && (d.stage === "sent" || d.stage === "approved")); return { count: l.length, total: l.reduce((a, d) => a + d.price, 0) }; };
