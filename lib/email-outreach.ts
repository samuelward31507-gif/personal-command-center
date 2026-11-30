// Cold email scripts with fill-ins. Pure: no I/O. Sent from the founder's own inbox.

export type EmailStep = "intro" | "follow_up" | "breakup";
export type EmailTemplate = { subject: string; body: string };
export type Merge = { first_name: string; company: string; city: string; my_name: string; business: string; booking_link: string; website: string; demo_link: string };

/** Days to wait after the previous email before the next step comes due. */
export const STEP_GAP_DAYS: Record<"follow_up" | "breakup", number> = { follow_up: 3, breakup: 4 };

/* Written to get a reply, not a click: short, plain text, one question at the end.
   The first email has no link on purpose. Links in a first cold email from a new inbox hurt delivery,
   and a one-word reply ("sure") is easier to get than a booking. The link comes in the follow-up. */
export const DEFAULT_TEMPLATES: Record<EmailStep, EmailTemplate> = {
  intro: {
    subject: "missed calls at {company}",
    body: `Hi {first_name},

If a homeowner calls for an estimate while you're on a job, can they get on the calendar before you call back?

I set up a text that goes out when you miss the call. It asks what work they need and offers a time for an estimate. You get the job details before you pick up the phone.

Would you like to see the text I'd use for {company}?

{my_name}
{business}
{website}`,
  },
  follow_up: {
    subject: "missed calls at {company}",
    body: `Hi {first_name},

Here's the first text I'd try: “Sorry I missed you. What work did you have in mind, and what town is the job in?”

That gives you something to work with when you call back. If you'd like to see how the customer picks an estimate time, here's the walkthrough:

{demo_link}

{my_name}`,
  },
  breakup: {
    subject: "missed calls at {company}",
    body: `Hi {first_name},

I'll leave this with you. If you decide to change how {company} handles estimate calls after hours, I'd be happy to sketch out the first couple of texts.

{my_name}`,
  },
};

/** Intro for a company with an open receptionist/CSR job (from the hiring finder): opens on their job post. */
export function hiringIntro(m: Merge, role: string): EmailTemplate {
  const r = (role || "receptionist").replace(/\s*\(posted[^)]*\)\s*/i, "").trim().slice(0, 60) || "receptionist";
  return {
    subject: fillTemplate(`your ${r.toLowerCase()} opening`, m),
    body: fillTemplate(`Hi {first_name},

Saw {company} is hiring a ${r.toLowerCase()}. One part of the handoff I can help with is the call that comes in after the front desk closes.

I set up a text that asks the caller what they need. Whoever opens the next morning has a name, a number and a job to call back about.

Would an example be useful while you're hiring?

{my_name}
{business}
{website}`, m),
  };
}

/** The job title from a hiring-finder note ("Hiring: Receptionist / CSR (posted …) https://…"), or "". */
export function hiringRole(notes: string): string {
  return (/Hiring:\s*([^\n·]+?)(?:\s+\(posted|\s+https?:|\n|·|$)/.exec(notes || "")?.[1] ?? "").trim();
}

/** Detailers get a different pitch: their money is repeat customers, not missed quotes. */
export const DETAILING_TEMPLATES: Record<EmailStep, EmailTemplate> = {
  intro: {
    subject: "past customers at {company}",
    body: `Hi {first_name},

When a regular's car is due for another detail, does someone at {company} reach out, or do you wait for them to book again?

I help shops use the last service date to send a personal reminder to customers who've opted in. They can pick a time from the text.

Want me to send an example for an interior detail?

{my_name}
{business}
{website}`,
  },
  follow_up: {
    subject: "past customers at {company}",
    body: `Hi {first_name},

For someone who's already had an interior detail, I'd keep the reminder simple: “How's the interior holding up? If it's ready for another clean, I can send over a few times.”

Here's how booking from that text works:

{demo_link}

{my_name}`,
  },
  breakup: {
    subject: "past customers at {company}",
    body: `Hi {first_name},

I'll leave the reminder idea here. If you try it at {company}, I'd start with repeat customers who already book the same service. Their last visit gives you a reason to reach out.

{my_name}`,
  },
};

/** Which script a contact gets: detailers get the repeat-customer pitch, everyone else the contractor one. */
export type Track = "trades" | "detailing";
export const trackOf = (niche?: string): Track => (/detail/i.test(niche || "") ? "detailing" : "trades");
export const TEMPLATE_SETS: Record<Track, Record<EmailStep, EmailTemplate>> = { trades: DEFAULT_TEMPLATES, detailing: DETAILING_TEMPLATES };
export const TRACK_LABEL: Record<Track, string> = { trades: "Contractors", detailing: "Detailers" };

/** Sent right after a no-answer or voicemail in Call mode. It counts as the first email, so the
    normal follow-up and last try come after it in the same thread (the subject matches theirs). */
export const AFTER_CALL_TEMPLATES: Record<Track, EmailTemplate> = {
  trades: {
    subject: "missed calls at {company}",
    body: `Hi {first_name},

I just tried calling {company}. I wanted to ask how you handle estimate requests when everyone's out on a job.

I set up a text that asks missed callers for the job details, so your callback can start with the work they need. Would it help if I sent an example?

{my_name}
{business}
{website}`,
  },
  detailing: {
    subject: "past customers at {company}",
    body: `Hi {first_name},

I just tried calling {company} about repeat bookings. I help detailers send a reminder when a past customer is due for the same service again.

Would you like to see what that looks like from the customer's phone?

{my_name}
{business}
{website}`,
  },
};

/** Who is due a follow-up or last try right now, from the send log alone (replies and bounces excluded). Pure. */
export function dueContacts(sent: { contactId: string; step: string; at: string }[], heard: { contactId: string }[], now = Date.now()): { contactId: string; step: "follow_up" | "breakup"; lastAt: number }[] {
  const done = new Set(heard.map(h => h.contactId));
  const by = new Map<string, Record<string, number>>();
  for (const s of sent) { const m = by.get(s.contactId) ?? {}; m[s.step] = Math.max(m[s.step] ?? 0, Date.parse(s.at)); by.set(s.contactId, m); }
  const days = (t: number) => (now - t) / 86400000;
  const out: { contactId: string; step: "follow_up" | "breakup"; lastAt: number }[] = [];
  for (const [id, m] of by) {
    if (done.has(id)) continue;
    if (m.intro && !m.follow_up && !m.breakup && days(m.intro) >= STEP_GAP_DAYS.follow_up) out.push({ contactId: id, step: "follow_up", lastAt: m.intro });
    else if (m.follow_up && !m.breakup && days(m.follow_up) >= STEP_GAP_DAYS.breakup) out.push({ contactId: id, step: "breakup", lastAt: m.follow_up });
  }
  return out.sort((x, y) => x.lastAt - y.lastAt);
}

/** How many follow-ups and last tries are due (for the Today count). */
export function dueFollowUps(sent: { contactId: string; step: string; at: string }[], heard: { contactId: string }[], now = Date.now()): { follow_up: number; breakup: number } {
  const d = dueContacts(sent, heard, now);
  return { follow_up: d.filter(x => x.step === "follow_up").length, breakup: d.filter(x => x.step === "breakup").length };
}

const LEGAL = /\b(llc|inc|co|corp|company|ltd|fence|fencing|construction|services?)\b/i;

/** First name to greet with: the contact's first name when it's a person, "there" when the name is really the company. */
export function greetName(name: string, company: string): string {
  const n = (name || "").trim();
  if (!n || n.toLowerCase() === (company || "").trim().toLowerCase() || LEGAL.test(n) || /[@\d]/.test(n)) return "there";
  const first = n.split(/\s+/)[0].replace(/[^A-Za-z'-]/g, "");
  return first ? first.charAt(0).toUpperCase() + first.slice(1) : "there";
}

/** City from "City, ST" (or the whole thing when there's no comma). */
export const cityOf = (location = "") => location.split(",")[0].trim();

export function mergeFor(c: { name: string; company: string; location?: string }, ws: { ownerFirstName: string; businessName: string; bookingLink: string; websiteUrl?: string; demoLink?: string }): Merge {
  return {
    first_name: greetName(c.name, c.company),
    company: (c.company || c.name || "your company").trim(),
    city: cityOf(c.location) || "your area",
    my_name: ws.ownerFirstName || "Sam",
    business: ws.businessName,
    booking_link: ws.bookingLink,
    website: (ws.websiteUrl || "").replace(/^https?:\/\//, "").replace(/\/$/, ""),
    demo_link: personalLink(ws.demoLink || ws.websiteUrl || "", greetName(c.name, c.company) === "there" ? "" : greetName(c.name, c.company), (c.company || "").trim()),
  };
}

/** Replace {fill_ins}. Unknown ones are left as typed so a typo is visible in the preview, not silently dropped. */
export function fillTemplate(text: string, m: Merge): string {
  return text.replace(/\{(\w+)\}/g, (all, k: string) => (k in m ? String(m[k as keyof Merge]) : all)).replace(/\n{3,}/g, "\n\n").trim();
}

// Personal links: a cinderrevenue.com link carries ?n=&b= so Cinder alerts you when they open it (same as lib/sms-templates).
export function personalLink(link: string, firstName?: string, company?: string): string {
  if (!/^https:\/\/(www\.)?cinderrevenue\.com(\/|$|\?)/i.test(link || "")) return link;
  try {
    const u = new URL(link);
    if (firstName?.trim()) u.searchParams.set("n", firstName.trim());
    if (company?.trim()) u.searchParams.set("b", company.trim());
    return u.toString();
  } catch { return link; }
}
