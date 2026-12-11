// The messages a prospect gets without Sam pressing send. Pure: no I/O, unit tested.
// Fixed wording only (no AI), no prices, no guarantees. The free consultation is the offer.

export type SeqInput = {
  firstName: string;     // "" when unknown
  company: string;
  me: string;            // "Sam"
  bookingLink: string;   // Cal.com link
  videoLink: string;     // the VSL, or the free consultation page until one is recorded
  startsAt?: string;     // ISO, booking sequence only
  joinUrl?: string;      // video link for the call, if Cal.com gave one
  timeZone: string;
};
export type QueuedMessage = { sequence: "booking" | "interested"; step: string; channel: "email" | "text"; sendAt: Date; subject?: string; body: string };

const hi = (n: string) => (n ? `Hey ${n}` : "Hey");
const sig = (me: string) => `${me}\nCinder Revenue Company\ncinderrevenue.com`;
export function whenText(iso: string, tz: string) {
  return new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(new Date(iso));
}
const BRING = "Bring rough numbers if you have them: leads a month, your average job, and roughly how many quotes you close. Rough is fine.";

/** Booked a call: confirmation now, reminder the day before. The 1-hour reminder is Cal.com's own (it runs to the minute). */
export function bookingSequence(i: SeqInput, now: Date, hasPhone: boolean, hasEmail: boolean): QueuedMessage[] {
  if (!i.startsAt) return [];
  const starts = new Date(i.startsAt);
  const when = whenText(i.startsAt, i.timeZone);
  const join = i.joinUrl ? `\n\nJoin here: ${i.joinUrl}` : "";
  const out: QueuedMessage[] = [];
  if (hasEmail) out.push({ sequence: "booking", step: "confirm", channel: "email", sendAt: now,
    subject: `You're booked: free consultation, ${when}`,
    body: `${hi(i.firstName)},\n\nYou're booked for your free consultation on ${when}. It's 15 minutes.${join}\n\nBefore we talk, here's a short look at what the consultation covers: ${i.videoLink}\n\nOn the call we'll walk your business from the first call to the last invoice, put a number on what's slipping, and you'll leave with what to fix first. You keep the plan either way.\n\n${BRING}\n\nNeed another time? ${i.bookingLink}\n\n${sig(i.me)}` });
  if (hasPhone) out.push({ sequence: "booking", step: "confirm", channel: "text", sendAt: now,
    body: `${hi(i.firstName)}, it's ${i.me} with Cinder. You're booked for your free consultation ${when}. Quick look at what we'll cover: ${i.videoLink}` });
  const dayBefore = new Date(starts.getTime() - 24 * 3600_000);
  if (dayBefore.getTime() - now.getTime() > 2 * 3600_000) {
    if (hasEmail) out.push({ sequence: "booking", step: "day_before", channel: "email", sendAt: dayBefore,
      subject: `Tomorrow: your free consultation`,
      body: `${hi(i.firstName)},\n\nQuick reminder: your free consultation is tomorrow, ${when}.${join}\n\nIf you get a minute before then, this is what we'll go through: ${i.videoLink}\n\n${BRING}\n\nIf the time stopped working, pick another here: ${i.bookingLink}\n\n${sig(i.me)}` });
    if (hasPhone) out.push({ sequence: "booking", step: "day_before", channel: "text", sendAt: dayBefore,
      body: `${hi(i.firstName)}, ${i.me} with Cinder. Talk tomorrow, ${when}. Need a new time? ${i.bookingLink}` });
  }
  return out;
}

/** Logged "Interested, send info": info now, nudges on day 2 and day 5. Booking a call cancels the rest. */
export function interestedSequence(i: SeqInput, now: Date, hasPhone: boolean, hasEmail: boolean): QueuedMessage[] {
  const co = i.company || "your business";
  const d = (days: number) => new Date(now.getTime() + days * 24 * 3600_000);
  const out: QueuedMessage[] = [];
  if (hasPhone) out.push({ sequence: "interested", step: "now", channel: "text", sendAt: now,
    body: `${hi(i.firstName)}, it's ${i.me} with Cinder, we just talked. Here's the short version of the free consultation: ${i.videoLink}\n\nGrab 15 minutes here: ${i.bookingLink}` });
  if (hasEmail) out.push({ sequence: "interested", step: "now", channel: "email", sendAt: now,
    subject: `The free consultation for ${co}`,
    body: `${hi(i.firstName)},\n\nThanks for taking my call. Here's what I mentioned.\n\nThe free consultation is a 15-minute call. We walk ${co} from the first call to the last invoice: missed calls, quotes nobody chased, invoices that sit, reviews nobody asked for, and the work done by hand. You get a number on each and what to fix first. You keep the plan whether or not we work together.\n\nShort look at it: ${i.videoLink}\n\nPick a time here: ${i.bookingLink}\n\n${sig(i.me)}` });
  if (hasPhone) out.push({ sequence: "interested", step: "day2", channel: "text", sendAt: d(2),
    body: `${hi(i.firstName)}, ${i.me} with Cinder. Still want that free consultation for ${co}? 15 minutes: ${i.bookingLink}` });
  else if (hasEmail) out.push({ sequence: "interested", step: "day2", channel: "email", sendAt: d(2), subject: `Still want the free consultation?`,
    body: `${hi(i.firstName)},\n\nFollowing up on the free consultation for ${co}. It's 15 minutes and you keep what we find.\n\n${i.bookingLink}\n\n${sig(i.me)}` });
  if (hasEmail) out.push({ sequence: "interested", step: "day5", channel: "email", sendAt: d(5), subject: `Last note on the consultation`,
    body: `${hi(i.firstName)},\n\nLast note from me on this. If finding out where ${co} loses jobs and hours is still useful, grab a time: ${i.bookingLink}\n\nIf now isn't the time, no problem at all.\n\n${sig(i.me)}` });
  else if (hasPhone) out.push({ sequence: "interested", step: "day5", channel: "text", sendAt: d(5),
    body: `${hi(i.firstName)}, last one from me. If the consultation's still useful: ${i.bookingLink}` });
  return out;
}

/** Texts only go out 8 AM to 8 PM in the prospect's time zone; anything earlier waits, anything later goes next morning. */
export function textWindow(at: Date, tz: string): Date {
  const h = Number(new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", hourCycle: "h23" }).format(at));
  if (h >= 8 && h < 20) return at;
  const add = h >= 20 ? 24 - h + 8 : 8 - h;
  return new Date(at.getTime() + add * 3600_000);
}
