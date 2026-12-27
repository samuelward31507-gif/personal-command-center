// What Sam says to someone who got their mockup and went quiet: days 1, 3, 7 and 14. Pure dates and wording; no I/O.
// Every one of these is a draft that waits for him. Nobody who has seen their mockup ever gets a message he didn't OK.
import { denver } from "@/lib/post-launch";

export const QUIET = [["day_1", 1], ["day_3", 3], ["day_7", 7], ["day_14", 14]] as const;
export type QuietStep = (typeof QUIET)[number][0];
/** Days since the mockup went out, on Mountain time. */
export const quietDaysFrom = (sentAt: string, now: Date) => Math.round((Date.parse(denver(now) + "T12:00:00Z") - Date.parse(denver(new Date(sentAt)) + "T12:00:00Z")) / 86_400_000);
/** The one that's due. A day the job missed isn't made up later, so nobody gets day 1 and day 3 together, and nothing starts more than a week late. */
export function stepDue(sentAt: string, used: string[], now: Date): QuietStep | null {
  const d = quietDaysFrom(sentAt, now); if (d > 21) return null;
  const last = QUIET.filter(([, n]) => n <= d).at(-1); return last && !used.includes(last[0]) ? last[0] : null;
}
/** Only a first name that's really a name. "The Red Barn" isn't somebody. */
export const firstOf = (name: string, business: string) => { const f = name.trim().split(/\s+/)[0] ?? ""; return /^[\p{L}'’-]{2,20}$/u.test(f) && f.toLowerCase() !== "the" && !business.toLowerCase().startsWith(f.toLowerCase()) ? f.charAt(0).toUpperCase() + f.slice(1) : ""; };

/** Never says he saw them open it, never a price. */
export function quietDraft(step: QuietStep, p: { first: string; business: string }): { subject: string; body: string } {
  const hey = p.first ? `Hey ${p.first}, ` : "Hey, ", biz = p.business, subject = `Your ${biz} website`;
  const body = step === "day_1" ? `${hey}did you get a chance to look at the site I made for ${biz}? If anything's off just tell me and I'll change it.`
    : step === "day_3" ? `${hey}quick one on the ${biz} site. If you'd rather have different photos up there, send me a few and I'll swap them in.`
    : step === "day_7" ? `${hey}I still have the ${biz} site up for you. Want to go through it together? It's a free 15-minute consultation, and you can tell me what you'd change.`
    : `${hey}last one from me on this. Want me to keep the ${biz} site up, or take it down? Either way is fine.`;
  return { subject, body };
}
