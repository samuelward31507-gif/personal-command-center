// Cold email scripts with fill-ins. Pure: no I/O. Sent from the founder's own inbox.

export type EmailStep = "intro" | "follow_up" | "breakup";
export type EmailTemplate = { subject: string; body: string };
export type Merge = { first_name: string; company: string; city: string; my_name: string; business: string; booking_link: string; website: string; demo_link: string; signature?: string; owners?: string; rating_line?: string; site_line?: string };

/** Days to wait after the previous email before the next step comes due. */
export const STEP_GAP_DAYS: Record<"follow_up" | "breakup", number> = { follow_up: 3, breakup: 4 };

/* Written to get a reply, not a click: short, plain text, one question at the end.
   The first email has no link on purpose. Links in a first cold email from a new inbox hurt delivery,
   and a one-word reply ("sure") is easier to get than a booking. The link comes in the follow-up. */
/* Dec 3 rewrite, from 2026 reply-rate research (Reply.io, lemlist, Gong, Saleshandy, Instantly):
   50–125 words with 50–75 replying best, 2–3 short paragraphs, a short specific subject (2–4 words, no selling),
   a first line about them, one easy yes/no ask, plain text, no link in email 1. The first email carries most replies. */
export const DEFAULT_TEMPLATES: Record<EmailStep, EmailTemplate> = {
  // Dec 8 2026 rewrite (cold email data, 10M+ sends): the first ask is something they can say yes to from
  // their inbox ("mind if I send it?"), not a call. Name their trade, use proof built from their own numbers,
  // then call everyone who says yes. The consultation is step two. Subject unchanged so threads hold.
  intro: {
    subject: "{company} quotes",
    body: `Hi {first_name},

I put together a quick breakdown for {company}: where you show up on Google in {city}, what happens when someone calls while your crew is on a job, and roughly what that's worth a month.

One study of 1,000 calls to home-service businesses found 34% went unanswered, while the owners guessed they answered almost all of them. Homeowners who can't get through usually call the next company.

Mind if I send it over? No call needed.

{signature}`,
  },
  follow_up: {
    subject: "{company} quotes",
    body: `Hi {first_name},

The breakdown for {company} comes down to one line:

calls a week x % missed x close rate x average job

Plug in your own numbers and it adds up fast, before counting quotes nobody followed up on.

Want me to send yours? Just reply "send it."

{signature}`,
  },
  breakup: {
    subject: "{company} quotes",
    body: `Hi {first_name},

Last one from me. If any of these happen at {company}, the breakdown is worth a look:

- calls going to voicemail while you're on a job
- quotes sent with no follow-up
- paying per lead and still chasing people

Reply "send it" and it's yours. If you'd rather talk it through, the free consultation is 15 minutes: {booking_link}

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

I put together a short breakdown that maps that out for {company}, so you'd know exactly what the new hire should own.

Mind if I send it over before you hire?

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

I offer a free consultation for shops like {company}. On a 15-minute call we look at how customers book, what a detail is worth and how often people return. I’ll send you a short report with the numbers and the first change I’d make to fill those openings.

Want me to send my calendar?

{my_name}
{business}
{website}`,
  },
  follow_up: {
    subject: "past customers at {company}",
    body: `Hi {first_name},

One question I’d bring to the free consultation: of the customers who had an interior detail last season, how many booked another one? Even a rough count and your usual ticket price help put a dollar figure on repeat work.

I’ll write up what I find and where I’d start. If that would help with planning the next slow week at {company}, pick a time for the free consultation here: {booking_link}

{signature}`,
  },
  breakup: {
    subject: "past customers at {company}",
    body: `Hi {first_name},

I’ll leave the free consultation offer with you. If you’re weighing a promotion to fill the bays, I can help you compare it with inviting past customers back. You’ll have a written recommendation based on your own bookings.

Reply here if you’d like to work through it together.

{signature}`,
  },
};

/** Which script a contact gets: detailers get the repeat-customer pitch, everyone else the contractor one. */
/* Dec 10 2026: partner and restaurant lists from Grok, as Sam approved them. They say "Cinder" (not the full name),
   offer the free consultation with the booking link in the first email, never state referral terms, never promise
   more stars or suggest asking only happy customers. The legal footer added by sendColdEmail still names the business. */
const CINDER_SIGN = "{my_name}\nCinder";
export const PARTNER_TEMPLATES: Record<EmailStep, EmailTemplate> = {
  intro: { subject: "Quick question about {company}", body: `Hi {first_name},

You talk to a lot of service business owners through {company}. I'm {my_name} with Cinder. I sit down with owners for a free 15-minute consultation, find where they're losing jobs, and quote a custom fix if one makes sense.

I'm looking for a few people who'd introduce owners to me, with a referral fee for anyone who signs. Worth a quick call to see if it fits?

{booking_link}

${CINDER_SIGN}` },
  follow_up: { subject: "Quick question about {company}", body: `Hi {first_name}, just bumping this. The consultation costs your owners nothing, and you'd be paid for any that sign. If you'd rather talk by phone, reply with a good time.

${CINDER_SIGN}` },
  breakup: { subject: "Quick question about {company}", body: `Hi {first_name}, last note from me. If a referral partnership isn't a fit, no problem. If it is, here's my calendar: {booking_link}

${CINDER_SIGN}` },
};
export const RESTAURANT_SITE_TEMPLATES: Record<EmailStep, EmailTemplate> = {
  intro: { subject: "{company}'s website", body: `Hi {first_name},

{site_line}

I'm {my_name} with Cinder. I'd be glad to walk through what could help in a free 15-minute consultation, no pressure either way.

{booking_link}

${CINDER_SIGN}` },
  follow_up: { subject: "{company}'s website", body: `Hi {first_name}, following up in case this got buried. Happy to look at it with you whenever suits: {booking_link}

${CINDER_SIGN}` },
  breakup: { subject: "{company}'s website", body: `Hi {first_name}, last note from me. If the timing's wrong, no problem. If you'd like to talk it through, grab a free consultation here: {booking_link}

${CINDER_SIGN}` },
};
export const RESTAURANT_REVIEW_TEMPLATES: Record<EmailStep, EmailTemplate> = {
  intro: { subject: "{company}'s Google reviews", body: `Hi {first_name},

I came across {company} on Google. {rating_line}

I'm {my_name} with Cinder. In a free 15-minute consultation, I can talk through honest ways to get more of your regular customers leaving reviews and to reply to the ones you have.

{booking_link}

${CINDER_SIGN}` },
  follow_up: { subject: "{company}'s Google reviews", body: `Hi {first_name}, just following up. Glad to walk through options whenever suits: {booking_link}

${CINDER_SIGN}` },
  breakup: { subject: "{company}'s Google reviews", body: `Hi {first_name}, last note from me. If you'd still like to talk it through, grab a free consultation here: {booking_link}

${CINDER_SIGN}` },
};

export type Track = "trades" | "detailing" | "partner" | "restaurant_site" | "restaurant_reviews";
/** Niches saved on contacts by add_email_leads. These leads are emailed only, never put on the call list. */
/** The current cold email campaign (Dec 11 2026): restaurants with a thin or no website only. The autopilot emails only these niches,
 *  and the Sequences page counts only these niches, from CAMPAIGN_START (midnight Dec 11, Denver). Nothing earlier is
 *  deleted: past sends stay on file so nobody is emailed twice. */
export const CAMPAIGN_NICHES = ["Restaurant website", "Fence", "Septic", "Standby generators", ""];
export const CAMPAIGN_START = "2026-12-11T07:00:00Z";
export const EMAIL_ONLY_NICHES = ["Partner", "Restaurant website", "Restaurant reviews"] as const;
export const trackOf = (niche?: string): Track => {
  const n = niche || "";
  if (/^partner$/i.test(n)) return "partner";
  if (/^restaurant reviews$/i.test(n)) return "restaurant_reviews";
  if (/^restaurant website$/i.test(n)) return "restaurant_site";
  return /detail/i.test(n) ? "detailing" : "trades";
};
/** Contractor-only extras (the AI first line, the website audit link) stay off these tracks. */
export const isEmailOnlyTrack = (t: Track) => t === "partner" || t === "restaurant_site" || t === "restaurant_reviews";
export const TEMPLATE_SETS: Record<Track, Record<EmailStep, EmailTemplate>> = { trades: DEFAULT_TEMPLATES, detailing: DETAILING_TEMPLATES,
  partner: PARTNER_TEMPLATES, restaurant_site: RESTAURANT_SITE_TEMPLATES, restaurant_reviews: RESTAURANT_REVIEW_TEMPLATES };
export const TRACK_LABEL: Record<Track, string> = { trades: "Contractors", detailing: "Detailers", partner: "Partners", restaurant_site: "Restaurant website", restaurant_reviews: "Restaurant reviews" };

/** The website email's opening, from the mark add_email_leads writes in the notes: "Website: none" gets the
    no-website line, "Website: thin" the thin-website line, and no mark a line that claims neither. */
export function siteLine(notes = "", company = "your restaurant"): string {
  if (/^Website: none$/im.test(notes)) return `I was looking up ${company} online and couldn't find a website for you. A lot of people decide where to eat from their phone, so that can cost you tables before anyone calls.`;
  if (/^Website: thin$/im.test(notes)) return `I was looking up ${company} online, and there isn't much of a website to go on. A lot of people decide where to eat from their phone, so that can cost you tables before anyone calls.`;
  // Neither mark on file: say nothing about whether they have a site.
  return `I was looking up ${company} online to see how people find you. A lot of people decide where to eat from their phone, so what they find there can win or lose you tables before anyone calls.`;
}

/** "Google rating: 3.2 from 45 reviews" in the notes (written by add_email_leads), as the review email's line. */
export function ratingLine(notes = ""): string {
  const m = /Google rating:\s*(\d(?:\.\d)?)\s*from\s*(\d+)\s*reviews/i.exec(notes);
  return m ? `You're sitting at ${m[1]} stars from ${m[2]} reviews, and that's often the first thing new customers check before deciding where to eat.`
    : "Your Google reviews are often the first thing new customers check before deciding where to eat.";
}

/** Sent right after a no-answer or voicemail in Call mode. It counts as the first email, so the
    normal follow-up and last try come after it in the same thread (the subject matches theirs). */
export const AFTER_CALL_TEMPLATES: Record<Track, EmailTemplate> = {
  // Email-only lists aren't called; if one is, the after-call email is just their first email.
  partner: PARTNER_TEMPLATES.intro, restaurant_site: RESTAURANT_SITE_TEMPLATES.intro, restaurant_reviews: RESTAURANT_REVIEW_TEMPLATES.intro,
  trades: {
    subject: "{company} quotes",
    body: `Hi {first_name},

Just tried calling {company}. Figured you were out on a job, which is actually why I called.

When nobody can pick up, most homeowners don't leave a voicemail. They call the next company. I'm {my_name} with {business}, and I put together a short breakdown of how many of those calls, and unanswered quotes, {company} is likely losing and what they're worth.

Mind if I send it over?

{signature}`,
  },
  detailing: {
    subject: "past customers at {company}",
    body: `Hi {first_name},

I just tried calling about a free consultation for {company}. We look at where bookings come from, how customers rebook and how much time the shop spends filling openings by hand.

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

/** "fence company owners" etc. from the company name, so the email names their trade. */
export function ownersOf(company: string): string {
  const t = company.toLowerCase();
  const m: [RegExp, string][] = [[/generator|generac|standby/, "generator dealers"], [/septic|pumping|wastewater/, "septic companies"], [/fenc/, "fence company owners"], [/roof/, "roofers"], [/hvac|heating|\bair\b|cooling/, "HVAC owners"], [/plumb/, "plumbers"], [/landscap|lawn/, "landscapers"], [/concrete/, "concrete contractors"], [/pest/, "pest control owners"], [/electric/, "electricians"], [/paint/, "painters"], [/deck/, "deck builders"], [/pool/, "pool contractors"]];
  return m.find(([r]) => r.test(t))?.[1] ?? "contractors";
}

/** City from "City, ST" (or the whole thing when there's no comma). */
export const cityOf = (location = "") => location.split(",")[0].trim();

export function mergeFor(c: { name: string; company: string; location?: string; notes?: string | null }, ws: { ownerFirstName: string; businessName: string; bookingLink: string; websiteUrl?: string; demoLink?: string }): Merge {
  return {
    first_name: greetName(c.name, c.company),
    rating_line: ratingLine(c.notes ?? ""),
    site_line: siteLine(c.notes ?? "", (c.company || c.name || "your restaurant").trim()),
    company: (c.company || c.name || "your company").trim(),
    city: cityOf(c.location) || "your area",
    owners: ownersOf(c.company || c.name || ""),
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
