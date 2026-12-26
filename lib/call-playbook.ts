// Cold-call playbook by track (trades vs detailing), built on the current offer: a free consultation that finds where the
// business loses jobs, then a custom build priced to that business. Open, dig, pitch, what they get, price, objections. Pure: no I/O.
// Current offer: the free consultation and custom quote on site/pricing.html.

export type Track = "trades" | "generator" | "detailing" | "septic";
export type Objection = { id: string; label: string; key: string; say: string; then?: string };

/** The soft ask: assume the meeting, ask about logistics. Never "are you interested" or "would you be open to". */
export const CLOSE = "Easiest thing is a free 15-minute consultation. You leave knowing where you're losing jobs, whether you work with me or not. Are you more of a morning or afternoon guy? ... Cool, later today, or first thing tomorrow?";

export const RISK = "The consultation is free and the findings are yours either way. There’s no obligation to buy.";

/** Sam (Dec 2 2026): owners only, no time on receptionists. */
export const GATEKEEPER = "Owners only. If a receptionist or office person answers: \"Oh no worries, I'll catch him another time. Thanks!\" Hang up, log Gatekeeper, next dial.";

export const VOICEMAIL: Record<Track, string> = {
  septic: "Hey {first}, Sam with Cinder. Quick idea to get the scheduling and billing off your plate at night. 205-837-0211. Again, 205-837-0211.",
  generator: "Hey {first}, Sam with Cinder, about the calls that pile up after an outage. 205-837-0211. Again, 205-837-0211.",
  trades: "Hey {first}, Sam with Cinder, about the quotes that go quiet after you send them. 205-837-0211. Again, 205-837-0211.",
  detailing: "Hey {first}, Sam with Cinder. Quick one about getting your past customers back in without you chasing them. Give me a call at 205-837-0211. Talk soon.",
};
/** For leads hiring someone to answer phones. {role} is the job they posted. */
export const HIRING_VOICEMAIL = "Hey {first}, Sam with Cinder. Saw you're hiring a {role}. Quick idea to cover those calls before you fill the seat. Call or text me, 205-837-0211. Again, 205-837-0211.";

const SHARED: Objection[] = [
  { id: "busy", label: "Busy, call back", key: "b", say: "No worries. When's a better time to catch you, morning or afternoon?", then: "Log Busy, call back with the time they gave." },
  { id: "info", label: "Send me info", key: "i", say: "Happy to. Honestly though, a PDF can't tell you where your shop is losing jobs. The consultation's free and takes 15 minutes. Later today, or first thing tomorrow?", then: "Send the info email from Call mode while you're on the line, then: \"If it looks useful, are you a morning or afternoon guy for the consultation?\"" },
  { id: "not-interested", label: "Not interested", key: "x", say: "No worries. Just out of curiosity... is that because things are running tight already, or just bad timing?", then: "One try only. If it's a real no: \"All good, appreciate you, man.\" Next dial." },
  { id: "price", label: "How much?", key: "$", say: "{price}", then: "Ask: \"What's an average job worth to you?\" Log it, it's how you'll price the build. Then book the consultation." },
  { id: "expensive", label: "Too expensive", key: "e", say: "The consultation's free, so there's nothing to be expensive yet. If we find something worth fixing, I price it off what one extra job is worth to you, and you see the number before anything starts.", then: "Then the close." },
  { id: "software", label: "We use Jobber", key: "s", say: "Perfect, keep it. The consultation looks at what happens around Jobber: the calls that never make it in, and the quotes that sit there after they go out.", then: "Let them answer. The gap is usually follow-up." },
  { id: "burned", label: "Got burned by agencies", key: "g", say: "That's fair, a lot of agencies sell leads and ads. We don't. The consultation's free and you keep the findings, so worst case you get a free list of what to fix.", then: "Then the close." },
  { id: "catch", label: "What's the catch?", key: "r", say: "No catch. It's 15 minutes and you get the list either way. I only make money if you want something fixed, and that's your call after.", then: "Then the close." },
];

// Sam's fence and generator scripts (Nov 19 2026). "busy" is shared.
const BUSY = SHARED[0];
const THINK: Objection = { id: "think", label: "Let me think about it", key: "t", say: "Of course. What's the one thing you'd want to be sure of first?", then: "Answer that one thing, then: \"The consultation's free and you keep the list. 15 minutes, later today or first thing tomorrow?\"" };
// Dec 2 2026: confused-tone script. Slow, low, a little unsure. Never excited.
const VENDOR_OBJECTIONS: Objection[] = [
  { id: "per-lead", label: "We pay per lead (Angi, Local Splash)", key: "l", say: "Got it. How much are you paying per lead... and how many of those turn out to be junk? ... So you're paying for calls you'd get anyway, plus time fighting the bad ones. I'd run alongside it for 30 days so you see the numbers before you cancel anything.", then: "Do the math out loud: leads a month x price. Then the close." },
  { id: "owner", label: "Need to ask the owner", key: "o", say: "Totally. Easier if they're on the 15 minutes, then you don't have to explain it. When are they free... later today or first thing tomorrow?", then: "Book it with both of them on the invite." },
  { id: "contract", label: "We're in a contract", key: "k", say: "Makes sense. When's it up? ... We can run side by side for 30 days, so you have real numbers before it renews.", then: "Log the renewal date in notes, then the close." },
];
const FENCE_OBJECTIONS: Objection[] = [
  BUSY,
  { id: "answer-all", label: "We answer every call", key: "a", say: "Oh nice, most guys don't. What about quotes, how many go quiet on you?", then: "Let them answer, then do the math out loud and go to the consultation ask." },
  { id: "busy-season", label: "We're busy", key: "w", say: "Yeah, that's usually when stuff slips the most. It's only 15 minutes. Would early, like 7 AM before you're on site, work better?" },
  { id: "catch", label: "What's the catch?", key: "r", say: "No catch. If I find something, I'll show you how I'd fix it. If you'd rather handle it yourself, you've got the list." },
  { id: "info", label: "Send me an email", key: "i", say: "Sure. Honestly though, it's easier to just do the 15 minutes. Would Thursday be any better?", then: "If they still want it, send the info email from Call mode while you're on the line." },
  { id: "not-interested", label: "Not interested", key: "x", say: "No worries. Just out of curiosity... is that because things are running tight already, or just bad timing?", then: "One try only. If it's a real no: \"All good, appreciate you, man.\" Next dial." },
  { id: "price", label: "How much?", key: "$", say: "{price} Would you be opposed to the 15 minutes first, so you know if there's even anything worth fixing?" },
  { id: "software", label: "We use Jobber", key: "s", say: "Oh good, keep it. The consultation just looks at what happens around it... calls that never make it in, and quotes that sit there after they go out." },
  ...VENDOR_OBJECTIONS,
  THINK,
];
const GENERATOR_OBJECTIONS: Objection[] = [
  BUSY,
  { id: "answer-all", label: "We answer every call", key: "a", say: "Even on the day after a storm, when 30 people call before lunch? That's exactly what the consultation checks. If you're catching every one, I'll tell you." },
  { id: "not-interested", label: "Not interested", key: "x", say: "Fair. Real quick: is it that you're not losing leads during outages, or just a bad time?", then: "Bad time: \"When's better, end of day or tomorrow morning?\" Otherwise: \"Respect. Appreciate your time.\" Next dial." },
  { id: "info", label: "Send me an email", key: "i", say: "Happy to. So I send the right thing, which is the bigger leak for you, the outage rush or quotes that go quiet?", then: "Send the info email from Call mode while you're on the line, then offer the free consultation." },
  { id: "price", label: "How much?", key: "$", say: "{price} Worth 15 minutes to find out where the leaks are?" },
  { id: "software", label: "We use Jobber", key: "s", say: "Good, keep it. The consultation looks at what happens around it: outage calls that never make it in, and install quotes that sit there after they go out." },
  { id: "enough-work", label: "We're booked out", key: "w", say: "Then follow-up matters most. Booked-out dealers lose big quotes to whoever checks in next. The consultation shows you how many." },
  { id: "catch", label: "What's the catch?", key: "r", say: "No catch. 15 minutes, you get the list either way. I only make money if you want something fixed, and that's your call after." },
  ...VENDOR_OBJECTIONS,
  THINK,
];

const DETAILING_ONLY: Objection[] = [
  { id: "regulars", label: "Customers come back anyway", key: "a", say: "The good ones do. How many from last year haven't been back in 6 months? Those are the ones we bring in, and we only text people who gave you their number.", then: "Then the close." },
  { id: "slammed", label: "No, we're booked out", key: "w", say: "Good spot to be in. Then it's not more cars, it's steadier money with less chasing. How many of your customers are on a maintenance plan? ... We offer a plan after every job, fill slow weeks from your own customer list, and get a review from every happy customer, without you texting anyone.", then: "Then the close. Lead with the Reactivation campaign here." },
];

/** One answer to the either/or question. probe: dig into it. mirror: repeat it back. fix: what the consultation looks at for it. close: the consultation ask. tier: where it's covered. */
export type Side = { id: "calls" | "quotes"; label: string; key: string; probe: string[]; mirror: string; fix: string; close: string; tier: string };

export type Script = { open: string; dig: string[]; pitch: string; sides?: [Side, Side]; close?: string; guarantee: string; price: string; objections: Objection[] };

/** What the prospect gets from the call. Shown as "What they get" in Call mode. */
const AUDIT_GETS = "A free 15-minute consultation. We go through where their leads come in, how fast each one hears back, what happens after a quote, their reviews and their website, and name the two or three biggest leaks. They keep the findings either way. If they want it fixed, the build is custom and priced after the call.";
const AUDIT_PRICE = "There's no set price. The consultation's free. If there's something worth fixing, I price the build to your business and what we find, and you see the number before anything starts.";

const MIRROR = "Repeat it back in his words: \"So if I heard you right, ...\" Then: \"That's exactly what we fix.\"";
const QUOTES_SIDE = (what: string, demo: string): Side => ({
  id: "quotes", label: "Quotes going quiet", key: "q", tier: "the free consultation",
  probe: [
    "What happens right now after a quote goes out? Who follows up, and when?",
    `Roughly how many ${what} a month never hear back?`,
  ],
  mirror: MIRROR,
  fix: `That's what the consultation digs into. I go through what happens after ${demo} goes out: who follows up, when, and how many go cold. You leave with the number and what would fix it.`,
  close: "Easiest is a free 15-minute consultation. I go through how {company} follows up on quotes and you leave with the list, whether you work with me or not. Does tomorrow or Friday work better?",
});

// Sam, Dec 2 2026: every track uses the confused-tone script. Slow, low, a little unsure, trail off.
const CONFUSED_CLOSE = "Hm. I do a free 15-minute consultation that shows if anything's slipping. You keep the list either way. Would you be opposed to that... today, maybe at 2 or 4?";
const CONFUSED_DIG = [
  "\"Perfect. What's the best number to text you a reminder?\" Text the invite while you're still on the phone.",
  "\"And your email for the invite?\"",
  "\"Cool, I'll send that over now. Talk to you then.\" Log their volume and average job in the notes. It's how you'll price the build.",
];
function confused(o: { gaps: string; usual: string; callsLabel: string; callsQ: string[]; callsMath: string; quotesLabel?: string; quotesQ: string[]; quotesMath: string; objections: Objection[] }): Script {
  return {
    open: "Hey, uh... it's just Sam with Cinder. Could you possibly help me out for a moment?",
    dig: CONFUSED_DIG,
    pitch: `I'm not sure you're even the right person... but I'm trying to reach whoever handles ${o.gaps.split('...')[0].replace(/^how you guys handle /, 'the ').trim()} over there. Would that be you? ... (they say yes) Okay. Most owners I talk to are losing a couple of jobs a month and don't even know it... quick question, when a call comes in and you're out on a job, what usually happens to it?`,
    sides: [
      { id: "calls", label: o.callsLabel, key: "m", tier: "the free consultation", probe: o.callsQ, mirror: "Then do the math out loud, slowly: " + o.callsMath, fix: "That's what the consultation looks at. You keep the list either way.", close: CONFUSED_CLOSE },
      { id: "quotes", label: o.quotesLabel ?? "Quotes going quiet", key: "q", tier: "the free consultation", probe: o.quotesQ, mirror: "Then do the math out loud, slowly: " + o.quotesMath, fix: "That's what the consultation looks at. You keep the list either way.", close: CONFUSED_CLOSE },
    ],
    close: CONFUSED_CLOSE,
    guarantee: AUDIT_GETS,
    price: AUDIT_PRICE,
    objections: o.objections,
  };
}

export const SCRIPTS: Record<Track, Script> = {
  trades: {
    // Sam, Dec 2 2026: the confused-tone script. Slow, low, a little unsure, trail off. "just Sam", "possible", "could be", "opposed".
    open: "Hey, uh... it's just Sam with Cinder. Could you possibly help me out for a moment?",
    dig: [
      "\"Perfect. What's the best number to text you a reminder?\" Text the invite while you're still on the phone.",
      "\"And your email for the invite?\"",
      "\"Cool, I'll send that over now. Talk to you then.\" Log their quotes a month and average job in the notes. It's how you'll price the build.",
    ],
    // Dec 8 2026 audit: two-way question instead of yes/no, curiosity about THEIR company instead of a claim,
    // one number said once, and a close that offers what we found (calls, quotes, Google rank) instead of "a free consultation".
    // Dec 8 2026: "calls and quotes" made owners object; ask for the owner, open on Google reviews and where jobs come from.
    pitch: "I'm not sure you're even the right person... but I'm trying to reach the owner. Is that you, or someone else? ... (they say it's them) Okay. Honestly, the reason I'm calling... I help {owners} pick up a few more jobs a month and get hours back off the phone every week... without spending a dollar more on ads. Not sure it'd even fit you guys... how are most of your new jobs coming in right now... Google, referrals, something else? ... Referrals: \"Nice. When a referral calls and you're out on a job, who's catching it?\" Google: \"Got it. When someone finds you on Google and calls, who's picking up while you're on a job?\" Ads or Angi: \"How fast are you getting back to those? They're calling 3 other shops too.\"",
    sides: [
      { id: "calls", label: "Calls while on a job", key: "m", tier: "the free breakdown",
        probe: [
          "Do most of those people leave a voicemail, or just hang up?",
          "Roughly how many calls come in a week while you're on jobs?",
        ],
        mirror: "Then slow down. Let THEM give every answer: \"Hm... how long has that been going on?\" ... \"What do you think that's costing you, roughly, every month?\" (let them say the number, never give one) ... \"And if that kept going for another year... what would that mean for you?\" ... \"Do you feel like it's something you'd want to fix... or are you okay with it?\"",
        fix: "Only if they say they want it fixed. If they say they're okay with it: \"Fair enough... what would have to change for it to be worth fixing?\"",
        close: "Okay... would you be opposed to me walking you through how I'd fix that for {company}... 15 minutes, later today or first thing tomorrow?",
      },
      { id: "quotes", label: "Quotes going quiet", key: "q", tier: "the free breakdown",
        probe: [
          "How many quotes go out in a month, roughly?",
          "And how many of those do you actually hear back on?",
        ],
        mirror: "Then slow down. Let THEM give every answer: \"Hm... how long has that been going on?\" ... \"What do you think that's costing you, roughly, every month?\" (let them say the number, never give one) ... \"And if that kept going for another year... what would that mean for you?\" ... \"Do you feel like it's something you'd want to fix... or are you okay with it?\"",
        fix: "Only if they say they want it fixed. If they say they're okay with it: \"Fair enough... what would have to change for it to be worth fixing?\"",
        close: "Okay... would you be opposed to me walking you through how I'd fix that for {company}... 15 minutes, later today or first thing tomorrow?",
      },
    ],
    close: "Okay... would you be opposed to me walking you through how I'd fix that for {company}... 15 minutes, later today or first thing tomorrow?",
    guarantee: AUDIT_GETS,
    price: AUDIT_PRICE,
    objections: FENCE_OBJECTIONS,
  },
  generator: {
    // Dec 8 2026: same opener as trades; the money is big install quotes and the outage rush, not small missed jobs.
    open: "Hey, uh... it's just Sam with Cinder. Could you possibly help me out for a moment?",
    dig: CONFUSED_DIG,
    pitch: "I'm not sure you're even the right person... but I'm trying to reach the owner. Is that you, or someone else? ... (they say it's them) Okay. Honestly, the reason I'm calling... I help generator dealers close a few more installs a month and get hours back off the phone... without spending a dollar more on ads. Not sure it'd even fit you guys... quick question, when a storm hits and the phone blows up, what happens to the calls you can't get to that day? ... If they say they get to all of them: \"Nice. What about quotes? When someone gets a fifteen-grand install quote and says they need to think about it... who follows up, and how often?\"",
    sides: [
      { id: "calls", label: "Outage rush / missed calls", key: "m", tier: "the free consultation",
        probe: ["Last big outage, what happened to the calls you couldn't get to?", "How long before those people heard back from you?"],
        mirror: "Then the math, slowly: \"Hm. Whoever calls back first usually gets the install. So if even two of those went with another dealer at around twelve grand... that's twenty-four grand walking. Does that sound crazy, or about right?\"",
        fix: "That's exactly what I put together for {company}: what happens to the calls during a rush, what they're worth, and where you rank on Google against the top dealers near you.",
        close: "Would you be opposed to me walking you through what I found... 15 minutes, later today or first thing tomorrow? Worst case, you get a free breakdown of your business.",
      },
      { id: "quotes", label: "Install quotes going quiet", key: "q", tier: "the free consultation",
        probe: ["How many install quotes go out in a month, roughly?", "And how many of those do you actually hear back on?"],
        mirror: "Then the math, slowly: \"Hm. So if three of those quiet quotes a month closed at around twelve grand... that's thirty-six grand sitting there. Even catching one pays for everything. Crazy, or about right?\"",
        fix: "That's exactly what I put together for {company}: what happens after a quote goes out, what the quiet ones are worth, and how your maintenance renewals get handled.",
        close: "Would you be opposed to me walking you through what I found... 15 minutes, later today or first thing tomorrow? Worst case, you get a free breakdown of your business.",
      },
    ],
    close: "Would you be opposed to me walking you through what I found... 15 minutes, later today or first thing tomorrow? Worst case, you get a free breakdown of your business.",
    guarantee: AUDIT_GETS,
    price: AUDIT_PRICE,
    objections: GENERATOR_OBJECTIONS,
  },
  septic: {
    // Dec 8 2026 v3: owners don't care about missed calls or speed. What they feel is the office: scheduling, who's due,
    // invoices and paperwork done at night from memory or notecards. One easy question finds it; the ask is to SEE it.
    open: "Hey, uh... it's just Sam with Cinder. Could you possibly help me out for a moment?",
    dig: CONFUSED_DIG,
    pitch: "I'm not sure you're even the right person... but I'm trying to reach the owner. Is that you, or someone else? ... (they say it's them) Okay. Honestly, I'm not even sure I can help you guys... I've been calling around to septic owners trying to figure out what the most annoying part of running the business is. Not the work itself... everything around it. What would you say that is for you? ... (let them talk, then) Huh. How long's that been going on? ... And what's it costing you, time-wise or money-wise?",
    sides: [
      { id: "quotes", label: "Notebook / memory / spouse does it", key: "q", tier: "the free consultation",
        probe: ["Who ends up doing the office side... you, or your wife, or someone else?", "Roughly how many hours a week go into that... scheduling, calling people back, billing?"],
        mirror: "Then slowly: \"Hm. So that's like a whole extra day a week... at night, after you've been on the truck. And nobody's calling past customers when they're due, right? Does that sound about right?\"",
        fix: "That's what I set up for {company}: jobs book themselves into the calendar, past customers get a text when they're due and reply to book, and invoices go out from your phone when the job's done. I set it up and run it, you don't learn any software.",
        close: "Would you be opposed to me showing you what that'd look like with your actual customers... 15 minutes, later today or first thing tomorrow?",
      },
      { id: "calls", label: "Already has software", key: "m", tier: "the free consultation",
        probe: ["Oh nice, which one? ... How's it working?", "Is it actually texting people when they're due, or is that still on you?"],
        mirror: "Then slowly: \"Hm. Most guys I talk to pay for it and use like 20% of it, because nobody had time to set it up. Is that kind of you, or are you using all of it?\"",
        fix: "That's what I do for {company}: keep what you've got, and I set up the parts you're paying for and not using... the due-date texts, the follow-ups, the booking.",
        close: "Would you be opposed to me showing you what that'd look like... 15 minutes, later today or first thing tomorrow?",
      },
    ],
    close: "Okay... would you be opposed to me putting together how I'd take that off your plate, and walking you through it? 15 minutes, later today or first thing tomorrow?",
    guarantee: AUDIT_GETS,
    price: AUDIT_PRICE,
    objections: [
      ...FENCE_OBJECTIONS.filter(o => !["answer-all", "software"].includes(o.id)),
      { id: "booked", label: "We're booked out / plenty of work", key: "a", say: "Yeah, that's usually who I talk to. This isn't more work... it's less office time on the work you already have. How many nights a week are you doing paperwork?", then: "Let them answer, then the close." },
    ],
  },
  detailing: confused({
    gaps: "how you guys handle calls, texts and past customers... that could be causing you to lose bookings without even knowing it",
    usual: "calls and texts coming in while you're mid-detail and nobody getting back to them... or past customers who'd rebook but never get reminded, so they just go to whoever's in front of them",
    callsLabel: "Missed calls and texts", callsQ: ["When you're mid-detail and someone calls or texts, what happens?", "How long before they hear back?"],
    callsMath: "\"Hm. So if even five of those a month booked someone else at around two hundred each... that's a grand a month just walking.\"",
    quotesLabel: "Customers not coming back", quotesQ: ["Roughly how many customers did you do last year?", "And how many of them have rebooked without you reaching out?"],
    quotesMath: "\"Hm. So if even ten of those came back once at around two hundred... that's two grand just sitting in your phone.\"",
    objections: [...SHARED, ...DETAILING_ONLY],
  }),
};

/** Fill {first}, {price}, {owners} and {company} placeholders. Missing first name reads naturally ("Hey, is this the owner?"). */
export function fillLine(line: string, track: Track, first?: string | null, lead?: { niche?: string | null; company?: string | null }): string {
  const f = (first ?? "").trim();
  const owners = /generator/i.test(lead?.niche ?? "") ? "generator dealers" : /septic/i.test(lead?.niche ?? "") ? "septic companies" : /fenc/i.test(lead?.niche ?? "") ? "fence owners" : "contractors";
  return line
    .replace("is this {first}?", f ? `is this ${f}?` : "is this the owner?")
    .replace("Hey {first},", f ? `Hey ${f},` : "Hey,")
    .replace("is it {first} I'd ask for?", f ? `is it ${f} I'd ask for?` : "who should I ask for?")
    .replace(/\{first\}/g, f || "there")
    .replace(/\{owners\}/g, owners)
    .replace(/\{company\}/g, lead?.company?.trim() || "your business")
    .replace("{price}", SCRIPTS[track].price);
}

export type Beat = { cue: string; text: string; answer: boolean };
/** Breaks a pitch into what you say before each pause, and what you say to each answer, so it can be read mid-call. No words change. */
export function scriptBeats(pitch: string): Beat[] {
  const out: Beat[] = [];
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  pitch.split(/\s*\.\.\.\s*(?=\()/).forEach(chunk => {
    const m = /^\(([^)]+)\)\s*/.exec(chunk), cue = m ? cap(m[1].replace(/,?\s*then$/i, "").trim()) + "." : "";
    let rest = m ? chunk.slice(m[0].length) : chunk;
    const answers: Beat[] = [], re = /(?:^|\s)(?:\.\.\.\s*)?((?:If [^:"]{4,60})|(?:[A-Z][a-z]+(?: or [A-Z][a-z]+)?)):\s*"([^"]+)"/g;
    let first = -1, a: RegExpExecArray | null;
    while ((a = re.exec(rest))) { if (first < 0) first = a.index; answers.push({ cue: /^If /.test(a[1]) ? a[1] : `If they say ${a[1].charAt(0) === "G" ? a[1] : a[1].charAt(0).toLowerCase() + a[1].slice(1)}`, text: a[2], answer: true }); }
    if (first >= 0) rest = rest.slice(0, first);
    rest = rest.replace(/\s*\.\.\.\s*$/, "").trim();
    if (rest) out.push({ cue, text: rest, answer: false });
    out.push(...answers);
  });
  return out;
}
