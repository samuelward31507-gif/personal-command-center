// Cold-call playbook by track (trades vs detailing), built on the current offer: a free audit call that finds where the
// business loses jobs, then a custom build priced to that business. Open, dig, pitch, what they get, price, objections. Pure: no I/O.
// Offer source of truth: site/index.html (plans).

export type Track = "trades" | "generator" | "detailing";
export type Objection = { id: string; label: string; key: string; say: string; then?: string };

/** The soft ask: assume the meeting, ask about logistics. Never "are you interested" or "would you be open to". */
export const CLOSE = "Easiest thing is a free 15-minute audit of your shop. You leave knowing where you're losing jobs, whether you work with me or not. Are you more of a morning or afternoon guy? ... Cool, tomorrow at 10 or Wednesday at 2?";

export const RISK = "The audit is free and the findings are yours either way. No contract on anything.";

/** Sam (Dec 2 2026): owners only, no time on receptionists. */
export const GATEKEEPER = "Owners only. If a receptionist or office person answers: \"Oh no worries, I'll catch him another time. Thanks!\" Hang up, log Gatekeeper, next dial.";

export const VOICEMAIL: Record<Track, string> = {
  generator: "Hey {first}, Sam with Cinder, about the calls that pile up after an outage. 205-837-0211. Again, 205-837-0211.",
  trades: "Hey {first}, Sam with Cinder, about the quotes that go quiet after you send them. 205-837-0211. Again, 205-837-0211.",
  detailing: "Hey {first}, Sam with Cinder. Quick one about getting your past customers back in without you chasing them. I'll shoot you a text. Talk soon.",
};


const SHARED: Objection[] = [
  { id: "busy", label: "Busy, call back", key: "b", say: "No worries. When's a better time to catch you, morning or afternoon?", then: "Log Busy, call back with the time they gave." },
  { id: "info", label: "Send me info", key: "i", say: "Happy to. Honestly though, a PDF can't tell you where your shop is losing jobs. The audit's free and takes 15 minutes. Tomorrow at 10 or Wednesday at 2?", then: "Send the info email from Call mode while you're on the line, then: \"If it looks useful, are you a morning or afternoon guy for the audit?\"" },
  { id: "not-interested", label: "Not interested", key: "x", say: "Totally fair, you didn't expect my call. Quick question before I go: when a call comes in while you're on a job, what happens to it?", then: "If they answer, go back to the script. If it's a real no: \"No worries at all. Mind if I check back in the spring?\" Next dial." },
  { id: "price", label: "How much?", key: "$", say: "{price}", then: "Ask: \"What's an average job worth to you?\" Log it, it's how you'll price the build. Then book the audit." },
  { id: "expensive", label: "Too expensive", key: "e", say: "The audit's free, so there's nothing to be expensive yet. If we find something worth fixing, I price it off what one extra job is worth to you, and you see the number before anything starts.", then: "Then the close." },
  { id: "software", label: "We use Jobber", key: "s", say: "Perfect, keep it. The audit looks at what happens around Jobber: the calls that never make it in, and the quotes that sit there after they go out.", then: "Let them answer. The gap is usually follow-up." },
  { id: "burned", label: "Got burned by agencies", key: "g", say: "That's fair, a lot of agencies sell leads and ads. We don't. The audit's free and you keep the findings, so worst case you get a free list of what to fix.", then: "Then the close." },
  { id: "catch", label: "What's the catch?", key: "r", say: "No catch. It's 15 minutes and you get the list either way. I only make money if you want something fixed, and that's your call after.", then: "Then the close." },
];

// Sam's fence and generator scripts (Nov 19 2026). "busy" is shared.
const BUSY = SHARED[0];
const THINK: Objection = { id: "think", label: "Let me think about it", key: "t", say: "Of course. What's the one thing you'd want to be sure of first?", then: "Answer that one thing, then: \"The audit's free and you keep the list. 15 minutes, tomorrow or Friday?\"" };
// Dec 2 2026: confused-tone script. Slow, low, a little unsure. Never excited.
const FENCE_OBJECTIONS: Objection[] = [
  BUSY,
  { id: "answer-all", label: "We answer every call", key: "a", say: "Oh nice, most guys don't. What about quotes, how many go quiet on you?", then: "Let them answer, then do the math out loud and go to the audit ask." },
  { id: "busy-season", label: "We're busy", key: "w", say: "Yeah, that's usually when stuff slips the most. It's only 15 minutes. Would early, like 7 AM before you're on site, work better?" },
  { id: "catch", label: "What's the catch?", key: "r", say: "No catch. If I find something, I'll show you how I'd fix it. If you'd rather handle it yourself, you've got the list." },
  { id: "info", label: "Send me an email", key: "i", say: "Sure. Honestly though, it's easier to just do the 15 minutes. Would Thursday be any better?", then: "If they still want it, send the info email from Call mode while you're on the line." },
  { id: "not-interested", label: "Not interested", key: "x", say: "No worries. Just out of curiosity... is that because things are running tight already, or just bad timing?", then: "One try only. If it's a real no: \"All good, appreciate you, man.\" Next dial." },
  { id: "price", label: "How much?", key: "$", say: "{price} Would you be opposed to the 15 minutes first, so you know if there's even anything worth fixing?" },
  { id: "software", label: "We use Jobber", key: "s", say: "Oh good, keep it. The audit just looks at what happens around it... calls that never make it in, and quotes that sit there after they go out." },
  THINK,
];
const GENERATOR_OBJECTIONS: Objection[] = [
  BUSY,
  { id: "answer-all", label: "We answer every call", key: "a", say: "Even on the day after a storm, when 30 people call before lunch? That's exactly what the audit checks. If you're catching every one, I'll tell you." },
  { id: "not-interested", label: "Not interested", key: "x", say: "Fair. Real quick: is it that you're not losing leads during outages, or just a bad time?", then: "Bad time: \"When's better, end of day or tomorrow morning?\" Otherwise: \"Respect. Appreciate your time.\" Next dial." },
  { id: "info", label: "Send me an email", key: "i", say: "Happy to. So I send the right thing, which is the bigger leak for you, the outage rush or quotes that go quiet?", then: "Send the info email from Call mode while you're on the line, then offer the free audit." },
  { id: "price", label: "How much?", key: "$", say: "{price} Worth 15 minutes to find out where the leaks are?" },
  { id: "software", label: "We use Jobber", key: "s", say: "Good, keep it. The audit looks at what happens around it: outage calls that never make it in, and install quotes that sit there after they go out." },
  { id: "enough-work", label: "We're booked out", key: "w", say: "Then follow-up matters most. Booked-out dealers lose big quotes to whoever checks in next. The audit shows you how many." },
  { id: "catch", label: "What's the catch?", key: "r", say: "No catch. 15 minutes, you get the list either way. I only make money if you want something fixed, and that's your call after." },
  THINK,
];

const DETAILING_ONLY: Objection[] = [
  { id: "regulars", label: "Customers come back anyway", key: "a", say: "The good ones do. How many from last year haven't been back in 6 months? Those are the ones we bring in, and we only text people who gave you their number.", then: "Then the close." },
  { id: "slammed", label: "No, we're booked out", key: "w", say: "Good spot to be in. Then it's not more cars, it's steadier money with less chasing. How many of your customers are on a maintenance plan? ... We offer a plan after every job, fill slow weeks from your own customer list, and get a review from every happy customer, without you texting anyone.", then: "Then the close. Lead with the Reactivation campaign here." },
];

/** One answer to the either/or question. probe: dig into it. mirror: repeat it back. fix: what the audit looks at for it. close: the audit ask. tier: where it's covered. */
export type Side = { id: "calls" | "quotes"; label: string; key: string; probe: string[]; mirror: string; fix: string; close: string; tier: string };

export type Script = { open: string; dig: string[]; pitch: string; sides?: [Side, Side]; close?: string; guarantee: string; price: string; objections: Objection[] };

/** What the prospect gets from the call. Shown as "What they get" in Call mode. */
const AUDIT_GETS = "A free 15-minute audit. We go through where their leads come in, how fast each one hears back, what happens after a quote, their reviews and their website, and name the two or three biggest leaks. They keep the findings either way. If they want it fixed, the build is custom and priced after the call.";
const AUDIT_PRICE = "There's no set price. The audit's free. If there's something worth fixing, I price the build to your business and what we find, and you see the number before anything starts.";

const MIRROR = "Repeat it back in his words: \"So if I heard you right, ...\" Then: \"That's exactly what we fix.\"";
const QUOTES_SIDE = (what: string, demo: string): Side => ({
  id: "quotes", label: "Quotes going quiet", key: "q", tier: "the free audit",
  probe: [
    "What happens right now after a quote goes out? Who follows up, and when?",
    `Roughly how many ${what} a month never hear back?`,
  ],
  mirror: MIRROR,
  fix: `That's what the audit digs into. I go through what happens after ${demo} goes out: who follows up, when, and how many go cold. You leave with the number and what would fix it.`,
  close: "Easiest is a free 15-minute audit. I go through how {company} follows up on quotes and you leave with the list, whether you work with me or not. Does tomorrow or Friday work better?",
});

export const SCRIPTS: Record<Track, Script> = {
  trades: {
    // Sam, Dec 2 2026: the confused-tone script. Slow, low, a little unsure, trail off. "just Sam", "possible", "could be", "opposed".
    open: "Hey, uh... it's just Sam with Cinder. I was wondering if you could possibly, um... help me out for a moment?",
    dig: [
      "\"Perfect. What's the best number to text you a reminder?\" Text the invite while you're still on the phone.",
      "\"And your email for the invite?\"",
      "\"Cool, I'll send that over now. Talk to you then.\" Log their quotes a month and average job in the notes. It's how you'll price the build.",
    ],
    pitch: "Well, and I'm not sure if you're even the right person... but I'm trying to reach whoever's responsible for, like, looking at any possible hidden gaps in how you guys handle calls and quotes... that could be causing you to lose jobs to other fence companies without even knowing it. Would that be you, or...? ... (let them talk, then) Okay, perfect. And sorry, who am I speaking with? ... (let them talk, then) Well, I'm not sure it even applies to you guys. But what we usually find is stuff like calls coming in while the crew's on a job and going to voicemail... or quotes going out and nobody ever following up, so the homeowner just goes with whoever got back to them first. How do you guys handle that right now?",
    sides: [
      { id: "calls", label: "Calls while on a job", key: "m", tier: "the free audit",
        probe: [
          "When you're on a job and the phone rings, what happens?",
          "How long before someone calls them back? Same day, next day?",
        ],
        mirror: "Then do the math out loud, slowly: \"Hm. So if even two of those callers went with someone else at around three grand each... that's like six grand a month just walking.\"",
        fix: "That's what the audit looks at: what happens to a call when you can't pick up, and how long people wait to hear back. You keep the list either way.",
        close: "Honestly, I'm not even sure there's a problem there... but I do a free 15-minute audit where I go through how your jobs come in, get quoted and get paid, and show you if anything's slipping. You keep the list either way. Would you be opposed to taking a look at that... maybe Tuesday at 10 or Wednesday at 2?",
      },
      { id: "quotes", label: "Quotes going quiet", key: "q", tier: "the free audit",
        probe: [
          "How many quotes go out in a month, roughly?",
          "And how many of those do you actually hear back on?",
        ],
        mirror: "Then do the math out loud, slowly: \"Hm. So if even two of those quiet quotes closed at around three grand each... that's like six grand a month just sitting there.\"",
        fix: "That's what the audit looks at: what happens after a quote goes out, who follows up and when. You keep the list either way.",
        close: "Honestly, I'm not even sure there's a problem there... but I do a free 15-minute audit where I go through how your jobs come in, get quoted and get paid, and show you if anything's slipping. You keep the list either way. Would you be opposed to taking a look at that... maybe Tuesday at 10 or Wednesday at 2?",
      },
    ],
    close: "Honestly, I'm not even sure there's a problem there... but I do a free 15-minute audit where I go through how your jobs come in, get quoted and get paid, and show you if anything's slipping. You keep the list either way. Would you be opposed to taking a look at that... maybe Tuesday at 10 or Wednesday at 2?",
    guarantee: AUDIT_GETS,
    price: AUDIT_PRICE,
    objections: FENCE_OBJECTIONS,
  },
  generator: {
    open: "Hey {first}, it's Sam with Cinder. I'll be honest, this is a cold call. I help standby generator dealers find where they're losing installs. Got 30 seconds?",
    dig: [
      "\"What's the best cell? I'll text you the invite so it's on your phone.\" Text it while you're still on the phone.",
      "\"Roughly how many leads do you get a week, and what's an average job?\" Log both in the notes. It's how you'll price the build.",
      "\"Anyone else, like a partner, who should be on that call?\"",
    ],
    pitch: "Most dealers I talk to lose jobs two ways. The outage rush, when calls pile up and whoever answers first wins, and big install quotes that go out and then get ghosted. Which one hits you harder, the outage rush or big quotes that go quiet?",
    sides: [
      { id: "calls", label: "Outage rush / missed calls", key: "m", tier: "the free audit",
        probe: [
          "Last big outage, what happened to the calls you couldn't get to?",
          "How long before those people heard back from you?",
        ],
        mirror: MIRROR,
        fix: "That's what the audit digs into. I look at what happens to the calls you can't get to on a big day and how long people wait to hear back. You leave with how many slip and what would fix it.",
        close: "Easiest is a free 15-minute audit. I go through how {company} handles the outage rush and you leave with the list, whether you work with me or not. Does tomorrow or Friday work better?",
      },
      QUOTES_SIDE("install quotes", "an install quote"),
    ],
    close: "Easiest is a free 15-minute audit. I go through how {company} gets and follows up on installs, and you leave with where you're losing them, whether you work with me or not. Does tomorrow or Friday work better?",
    guarantee: AUDIT_GETS,
    price: AUDIT_PRICE,
    objections: GENERATOR_OBJECTIONS,
  },
  detailing: {
    open: "Hey {first}, it's Sam with Cinder Revenue. I know I'm catching you out of the blue. Can I take 30 seconds to tell you why I called, and then you can tell me to get lost?",
    dig: [
      "\"Last thing before I let you go. Most detailers I talk to have one of three things going on: slow weeks, customers who never come back, or answering texts all night. Which one's biggest for you?\"",
      "\"Roughly how many customers did you do last year?\" That sizes the reactivation list.",
      "\"Anyone else who should be on that call?\" Then text the invite while you're still on the phone.",
    ],
    pitch: "Reason I'm calling: I work with detailers on getting past customers back in. Quick question: when's the last time you reached out to customers you haven't seen in a few months? ... (let them talk, then) Yeah, most shops never do, and those are the easiest bookings you'll get, because they already like your work. So I set it up so every past customer gets a text from you when they're due, and they book themselves back in. Anyone who calls while you're mid-detail gets a text back in seconds, and every happy customer gets asked for a review.",
    guarantee: AUDIT_GETS,
    price: AUDIT_PRICE,
    objections: [...SHARED, ...DETAILING_ONLY],
  },
};

/** Fill {first}, {price}, {owners} and {company} placeholders. Missing first name reads naturally ("Hey, is this the owner?"). */
export function fillLine(line: string, track: Track, first?: string | null, lead?: { niche?: string | null; company?: string | null }): string {
  const f = (first ?? "").trim();
  const owners = /generator/i.test(lead?.niche ?? "") ? "generator dealers" : /fenc/i.test(lead?.niche ?? "") ? "fence owners" : "contractors";
  return line
    .replace("is this {first}?", f ? `is this ${f}?` : "is this the owner?")
    .replace("Hey {first},", f ? `Hey ${f},` : "Hey,")
    .replace("is it {first} I'd ask for?", f ? `is it ${f} I'd ask for?` : "who should I ask for?")
    .replace(/\{first\}/g, f || "there")
    .replace(/\{owners\}/g, owners)
    .replace(/\{company\}/g, lead?.company?.trim() || "your business")
    .replace("{price}", SCRIPTS[track].price);
}
