// Outreach sequences, one per channel. Pure data: no I/O.
// Email sends on its own through the autopilot. The others are drafted for Sam to send by hand,
// because automated DMs on LinkedIn, Facebook, Instagram and X get accounts restricted.
// Copy rules: "free consultation" (never "audit"), no price, never open with AI, sign as Sam.

export type SeqStep = { day: number; action: string; text?: string };
export type ChannelSeq = { key: string; name: string; how: "auto" | "by hand"; who: string; cap: string; steps: SeqStep[] };

const BOOK = "{booking_link}";

export const CHANNEL_SEQUENCES: ChannelSeq[] = [
  { key: "email", name: "Email", how: "auto", who: "Prospects with an email address", cap: "40 a day per inbox",
    steps: [
      { day: 0, action: "First email", text: `Subject: missed calls at {company}\n\nHi {first_name},\n\nWhen you're on a job and someone calls {company}, what happens to that call?\n\nMost owners I talk to say voicemail, and most callers don't leave one. They call the next company.\n\nI set businesses up so every missed call and form gets a text back in seconds. Worth a free 15-minute consultation? ${BOOK}\n\nSam at Cinder Revenue Company` },
      { day: 3, action: "Short bump", text: `Hi {first_name}, floating this back up. If missed calls aren't an issue at {company}, just say so and I'll stop.\n\nSam` },
      { day: 7, action: "Proof angle", text: `Hi {first_name}, one number: if {company} misses 4 real calls a month and closes 1 in 3, that's more than a job a month going to someone else.\n\nHappy to walk through yours in 15 minutes, free: ${BOOK}\n\nSam` },
      { day: 14, action: "Breakup", text: `Hi {first_name}, I'll close this out. If it ever makes sense to look at what missed calls cost {company}, the link stays open: ${BOOK}\n\nSam` },
    ] },
  { key: "linkedin", name: "LinkedIn", how: "by hand", who: "Owners with a LinkedIn profile", cap: "under 100 requests a week",
    steps: [
      { day: 0, action: "Connection request, no note" },
      { day: 1, action: "Message after they accept", text: `Thanks for connecting, {first_name}. Quick question: when you're on a job and a customer calls {company}, who picks up?\n\nI help owners make sure every missed call gets a text back in seconds. Worth a free 15-minute consultation? ${BOOK}` },
      { day: 5, action: "Follow-up", text: `{first_name}, no pressure either way. If it'd help, I can show you what a missed call costs {company} in 15 minutes.` },
      { day: 12, action: "Engage", text: "Like or comment on one of their posts. No pitch." },
    ] },
  { key: "facebook", name: "Facebook", how: "by hand", who: "Business pages with Messenger on", cap: "about 20 a day",
    steps: [
      { day: 0, action: "Message the business page", text: `Hey! Sam here, I work with local businesses around {city}. Quick one: when someone messages or calls {company} after hours, does anyone get back to them that night?` },
      { day: 2, action: "If they reply", text: `Makes sense. I set up a text-back so nobody waits. Easiest is a free 15-minute call, I'll show you how it works: ${BOOK}` },
      { day: 6, action: "One nudge if no reply", text: `Hey, just bumping this in case it got buried. Happy to help either way.` },
    ] },
  { key: "instagram", name: "Instagram", how: "by hand", who: "Businesses posting in the last 30 days", cap: "about 20 a day",
    steps: [
      { day: 0, action: "Like 2 recent posts, then DM", text: `Love the work on that last post. Random question, when people DM {company} asking for a price, how fast do they usually hear back?` },
      { day: 2, action: "If they reply", text: `Got it. I set businesses up so every DM, call and form gets an answer in seconds. Free 15 min to show you? ${BOOK}` },
      { day: 7, action: "Story reply", text: "React to one story. No pitch." },
    ] },
  { key: "x", name: "X", how: "by hand", who: "Owners active on X", cap: "about 10 a day",
    steps: [
      { day: 0, action: "Reply to a recent post with something useful. No pitch." },
      { day: 2, action: "DM if DMs are open", text: `Hey {first_name}, liked your take on {topic}. I help service businesses stop losing jobs to missed calls. Open to a free 15-minute look? ${BOOK}` },
      { day: 7, action: "One follow-up", text: `No worries if not, just leaving the link here in case it's useful later: ${BOOK}` },
    ] },
  { key: "indeed", name: "Indeed", how: "by hand", who: "Businesses hiring a receptionist, dispatcher or office help", cap: "check daily",
    steps: [
      { day: 0, action: "Find the posting, note the role, then call the business", text: `Hey, saw you're hiring for the front desk. Before you fill that, a lot of owners use a text-back system to cover missed calls for a fraction of a hire. Want a free 15-minute look?` },
      { day: 0, action: "Same-day email", text: `Subject: your front desk opening\n\nHi {first_name},\n\nSaw {company} is hiring for the front desk. If the main job is catching calls and booking, I can cover the missed calls and booking around the clock while you hire, or instead of it.\n\nFree 15-minute consultation: ${BOOK}\n\nSam at Cinder Revenue Company` },
      { day: 4, action: "Follow-up call" },
    ] },
];
