/** When to send. Nothing is recommended until 100 people have answered, and never an hour a shop is asleep. */
export const ENOUGH_REPLIES = 100, DAY_FROM = 8, DAY_TO = 20;
export const tooFew = (got: number) => `${got} ${got === 1 ? "reply" : "replies"} so far. This starts recommending at ${ENOUGH_REPLIES}, so a lucky one can't decide it.`;
export function sendHour(hours: { at: number; sent: number; replies: number }[]): { at: number | null; why: string } {
  const got = hours.reduce((t, h) => t + h.replies, 0); if (got < ENOUGH_REPLIES) return { at: null, why: tooFew(got) };
  const best = hours.filter(h => h.at >= DAY_FROM && h.at < DAY_TO && h.sent >= 20 && h.replies > 0).sort((a, b) => b.replies / b.sent - a.replies / a.sent)[0];
  return best ? { at: best.at, why: `${Math.round(best.replies / best.sent * 100)}% of ${best.sent.toLocaleString("en-US")} messages got an answer. Only 8 AM to 8 PM is considered.` } : { at: null, why: "No daytime hour has 20 messages and a reply yet." };
}
