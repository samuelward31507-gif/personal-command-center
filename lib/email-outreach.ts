// Cold email scripts with fill-ins. Pure: no I/O. Sent from the founder's own inbox.

export type EmailStep = "intro" | "follow_up" | "breakup";
export type EmailTemplate = { subject: string; body: string };
export type Merge = { first_name: string; company: string; city: string; my_name: string; business: string; booking_link: string; website: string; demo_link: string; signature?: string };

/** Days to wait after the previous email before the next step comes due. */
export const STEP_GAP_DAYS: Record<"follow_up" | "breakup", number> = { follow_up: 3, breakup: 4 };

/* Written to get a reply, not a click: short, plain text, one question at the end.
   The first email has no link on purpose. Links in a first cold email from a new inbox hurt delivery,
   and a one-word reply ("sure") is easier to get than a booking. The link comes in the follow-up. */
/* Dec 3 rewrite, from 2026 reply-rate research (Reply.io, lemlist, Gong, Saleshandy, Instantly):
   50–125 words with 50–75 replying best, 2–3 short paragraphs, a short specific subject (2–4 words, no selling),
   a first line about them, one easy yes/no ask, plain text, no link in email 1. The first email carries most replies. */
export const DEFAULT_TEMPLATES: Record<EmailStep, EmailTemplate> = {
  // Dec 8 2026 rewrite: lead with the pain they feel on a job site, put a dollar figure on it, one easy ask.
  // Subject unchanged so follow-ups stay in the same thread as intros already sent.
  intro: {
    subject: "{company} quotes",
    body: `Hi {first_name},

When a call comes into {company} while your crew is out on a job, what usually happens to it?

Most contractors I talk to lose 2 or 3 jobs a month that way, because homeowners don't leave voicemails, they call the next company. Add the quotes that go out and never get chased, and it's often $10k+ a month nobody sees.

I do a free 15-minute audit that shows where that's happening at {company} and what it's worth. You keep the numbers either way.

Worth a look?

{signature}`,
  },
  follow_up: {
    subject: "{company} quotes",
    body: `Hi {first_name},

Quick math most owners never run:

calls a week x % you miss x close rate x average job

For a typical 2-crew shop it lands around $10k to $15k a month going to the next company, before counting quotes nobody followed up on.

The audit runs that number with your real figures in 15 minutes. If it's small, great, now you know. If it isn't, you'll know exactly where to start.

Here's my calendar: {booking_link}

{signature}`,
  },
  breakup: {
    subject: "{company} quotes",
    body: `Hi {first_name},

I'll stop after this one.

If any of these sound familiar at {company}, the audit is worth 15 minutes:

- calls going to voicemail while you're on a job
- quotes sent with no follow-up
- paying per lead and still chasing people

Just reply "audit" and I'll send two times. If not, no worries, and good luck with the season.

{signature}`,
  },
};

/** Intro for a company with an open receptionist/CSR job (from the hiring finder): opens on their job post. */
export function hiringIntro(m: Merge, role: string): EmailTemplate {
  const r = (role || "receptionist").replace(/\s*\(posted[^)]*\)\s*/i, "").trim().slice(0, 60) || "receptionist";
  return {
    subject: fillTemplate(`your ${r.toLowerCase()} opening`, m),
    body: fillTemplate(`Hi {first_name},

Saw {company} is hiring a ${r.toLowerCase()}. Before you bring someone on, it's worth knowing which calls actually need a person and which ones are just callbacks and quote chasing that could run on their own.

I do a free 15-minute audit that maps that out. You'd know exactly what the new hire should own, and you keep the notes either way.

Worth a look before you hire?

{signature}`, m),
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

When you’ve got an empty bay on Thursday, is it worth paying for a new booking or reaching out to customers who are due back?

I offer a free audit for shops like {company}. On a 15-minute call we look at how customers book, what a detail is worth and how often people return. I’ll send you a short report with the numbers and the first change I’d make to fill those openings.

Want me to send my calendar?

{my_name}
{business}
{website}`,
  },
  follow_up: {
    subject: "past customers at {company}",
    body: `Hi {first_name},

One question I’d bring to the free audit: of the customers who had an interior detail last season, how many booked another one? Even a rough count and your usual ticket price help put a dollar figure on repeat work.

I’ll write up what I find and where I’d start. If that would help with planning the next slow week at {company}, pick a time for the free audit here: {booking_link}

{signature}`,
  },
  breakup: {
    subject: "past customers at {company}",
    body: `Hi {first_name},

I’ll leave the free audit offer with you. If you’re weighing a promotion to fill the bays, I can help you compare it with inviting past customers back. You’ll have a written recommendation based on your own bookings.

Reply here if you’d like to work through it together.

{signature}`,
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
    subject: "{company} quotes",
    body: `Hi {first_name},

Just tried calling {company}. Figured you were out on a job, which is actually why I called.

When nobody can pick up, most homeowners don't leave a voicemail. They call the next company. I'm {my_name} with {business}, and I do a free 15-minute audit that shows how many of those calls, and unanswered quotes, {company} is losing and what they're worth.

Want me to send a couple of times?

{signature}`,
  },
  detailing: {
    subject: "past customers at {company}",
    body: `Hi {first_name},

I just tried calling about a free audit for {company}. We look at where bookings come from, how customers rebook and how much time the shop spends filling openings by hand.

After a 15-minute call, I send you a short report with the first change I’d make and what it could be worth. Interested? Reply here and I’ll send my calendar.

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
    signature: [ws.ownerFirstName || "Sam", ws.businessName, ["205-837-0211", (ws.websiteUrl || "").replace(/^https?:\/\//, "").replace(/\/$/, "")].filter(Boolean).join(" · ")].filter(Boolean).join("\n"),
    demo_link: personalLink(ws.demoLink || ws.websiteUrl || "", greetName(c.name, c.company) === "there" ? "" : greetName(c.name, c.company), (c.company || "").trim()),
  };
}

/** Replace {fill_ins}. Unknown ones are left as typed so a typo is visible in the preview, not silently dropped. */
export function fillTemplate(text: string, m: Merge): string {
  return text.replace(/\{(\w+)\}/g, (all, k: string) => (k === "signature" && !m.signature ? `${m.my_name}\n${m.business}` : k in m ? String(m[k as keyof Merge]) : all)).replace(/\n{3,}/g, "\n\n").trim();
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
