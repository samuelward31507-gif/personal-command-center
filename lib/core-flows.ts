// The six workflows Cinder runs on, in the order Sam works a deal. Pure: only definitions. The engine that runs them is lib/flows-db.ts.
import type { Definition, Flow, Step } from "@/lib/flows";

/** How long a deal can sit before it's rescued, in hours. */
export const RESCUE_HOURS = { sent: 48, approved: 24 } as const;
/** Two workflows that would write to the same person for the same reason. Only one of them can be on for real. */
export const RIVALS: Record<string, string[]> = { post_mockup: ["quiet_chase"], quiet_chase: ["post_mockup"] };

const REAL = "Only write what you can see for yourself. Never guess, and leave out what you can't find.";
/** Where each card starts out: column, row. Dragging one saves over it. */
type Spots = Record<string, [col: number, row: number]>;
const make = (start: string, steps: Record<string, Step>): Definition => ({ start, steps });

export const CORE: (Flow & { spots: Spots })[] = [
  { key: "flagship_build", name: "Opt-In to Mockup Build", line: "Scouts sites, builds and sends their mockup", trigger: "mockup_ask", when: "Someone wants a mockup", chip: "Wants a mockup", onAuto: "Still waits for you", version: 1,
    spots: { "@trigger": [0, 0], intake: [1, 0], scout: [2, 0], pick: [2, 1], again: [1, 1], pick2: [0, 1], yours: [0, 2], build: [2, 2], ok: [2, 3], write: [1, 3], send: [0, 3], redo: [2, 4] },
    def: make("intake", {
      intake: { kind: "job", label: "Gather their details", text: `Intake for {business}. Read their website if they have one, their Google reviews, hours and photos. In result put: what they do, what customers praise most, their hours, and links to real photos of theirs. ${REAL}`, next: "scout" },
      scout: { kind: "job", label: "Find 5 to 10 flagship sites", text: `Find 5 to 10 real websites in {business}'s line of work that look like $10,000 to $50,000 builds. Open each one. In result, one line each: the link, what makes it that good, and the one thing worth borrowing for {business}. ${REAL}`, next: "pick" },
      pick: { kind: "ask", label: "Pick a direction", yes: "build", no: "again" },
      again: { kind: "job", label: "Look again, different sites", text: `None of the first sites were right for {business}. Find 5 to 10 different ones and don't repeat any. Read what Sam said about the first set before you start. Same format: the link, what makes it that good, the one thing worth borrowing. ${REAL}`, next: "pick2" },
      pick2: { kind: "ask", label: "Any of these?", yes: "build", no: "yours" },
      yours: { kind: "stop", label: "None fit. Left to you" },
      build: { kind: "job", label: "Build their mockup", text: "Build a one-off homepage mockup for {business} in the direction Sam picked. Include a scroll video, a full-page picture and a preview Sam can open from the CRM. Use their real photos and never AI images. Don't start any Vercel deployments. Save the mockup link on their deal, and put it in url.", next: "ok" },
      ok: { kind: "ask", label: "OK the mockup", yes: "write", no: "redo" },
      redo: { kind: "stop", label: "Needs work. Left to you" },
      write: { kind: "draft", use: "text", label: "Write the note with it", text: "Hey {first}, here's the homepage I put together for {business}: {mockup}\n\nWhat would you change?", next: "send" },
      send: { kind: "send", use: "follow_up", label: "Send where they talk to you" } }) },
  { key: "post_mockup", name: "Post-Mockup Follow-Up", line: "Checks in, nudges, and answers when they reply", trigger: "mockup_sent", when: "A mockup is sent", chip: "Mockup sent", onAuto: "Still waits for you", version: 1,
    spots: { "@trigger": [1, 0], w1: [1, 1], d1: [2, 1], s1: [3, 1], w2: [1, 2], d2: [2, 2], s2: [3, 2], w3: [1, 3], d3: [2, 3], s3: [3, 3], tone: [0, 2], yours: [0, 1], want: [0, 3], close: [0, 4], answer: [1, 4], leave: [2, 4], tell: [0, 5], queue: [1, 5] },
    def: make("w1", {
      w1: { kind: "wait_reply", label: "Wait 1 day", days: 1, yes: "tone", no: "d1" },
      d1: { kind: "draft", use: "text", label: "Check-in", text: "Hey {first}, did you get a chance to look at the {business} site? Anything you'd change?", next: "s1" },
      s1: { kind: "send", use: "follow_up", label: "Send the check-in", next: "w2" },
      w2: { kind: "wait_reply", label: "Wait 3 days", days: 3, yes: "tone", no: "d2" },
      d2: { kind: "draft", use: "text", label: "Nudge", text: "Hey {first}, still happy to change anything on it. What would make it feel right for {business}?", next: "s2" },
      s2: { kind: "send", use: "follow_up", label: "Send the nudge", next: "w3" },
      w3: { kind: "wait_reply", label: "Wait 6 days", days: 6, yes: "tone", no: "d3" },
      d3: { kind: "draft", use: "text", label: "Final check", text: "Hey {first}, last one from me on this. Want me to keep the {business} site ready for you, or leave it for now?", next: "s3" },
      s3: { kind: "send", use: "follow_up", label: "Send the final check" },
      tone: { kind: "vibe", label: "Does it sound off?", yes: "yours", no: "want" },
      want: { kind: "classify", label: "What do they want?", cases: { interested: "close", price: "close", question: "answer", later: "answer", partner: "answer", no: "leave", auto_reply: "leave" } },
      close: { kind: "draft", use: "reply", label: "Write a close reply", next: "tell" },
      tell: { kind: "alert", use: "ready", label: "Tell you right away", next: "queue" },
      answer: { kind: "draft", use: "reply", label: "Answer the question", next: "queue" },
      queue: { kind: "send", use: "reply", label: "Put the reply in your queue" },
      yours: { kind: "stop", label: "Sounds off. Left to you" },
      leave: { kind: "stop", label: "Left alone" } }) },
  { key: "deal_rescue", name: "Sitting Too Long Deal Rescue", line: "Tags stuck deals and pins them on Today", trigger: "deal_stuck", when: "A deal stops moving", chip: "Deal idle", onAuto: "Tags and pins them", version: 1,
    spots: { "@trigger": [0, 0], tag: [1, 0], pin: [2, 0] },
    def: make("tag", { tag: { kind: "pin", use: "tag", label: "Tag Sitting Too Long", next: "pin" }, pin: { kind: "pin", use: "today", label: "Pin to Today and the brief" } }) },
  { key: "closed_won", name: "Closed-Won Site Build", line: "Builds the full site, launches it, says welcome", trigger: "deal_paid", when: "A deal is paid", chip: "Deal paid", onAuto: "Still waits for you", version: 1,
    spots: { "@trigger": [0, 0], build: [1, 0], list: [2, 0], live: [2, 1], write: [1, 1], send: [0, 1], enroll: [0, 2] },
    def: make("build", {
      build: { kind: "job", label: "Build the full site", days: 14, text: "{business} paid. Build their full multi-page website from the mockup they approved. Use what they sent on their client page, their real photos, and never AI images. Don't start any Vercel deployments: Sam puts it live. Say in result which pages are done and what's still missing from them.", next: "list" },
      list: { kind: "until", use: "checklist", label: "Domain, SSL and analytics", days: 60, next: "live" },
      live: { kind: "until", use: "live", label: "You put it live", days: 60, next: "write" },
      write: { kind: "draft", use: "text", label: "Write the welcome", text: "Hey {first}, {business} is live: {site}\n\nHave a look on your phone and tell me anything you want changed. Thanks for trusting me with it.", next: "send" },
      send: { kind: "send", use: "day_0", label: "Send the live site", next: "enroll" },
      enroll: { kind: "enroll", use: "post_launch", label: "Start their check-ins" } }) },
  { key: "post_launch", name: "Post-Launch Check-Ins", line: "Taps, a review ask, then speed to lead", trigger: "went_live", when: "A client's site goes live", chip: "Site live", onAuto: "Still waits for you", version: 1,
    spots: { "@trigger": [0, 0], w7: [1, 0], d7: [2, 0], s7: [2, 1], w21: [1, 1], d21: [0, 1], s21: [0, 2], w45: [1, 2], d45: [2, 2], s45: [2, 3] },
    def: make("w7", {
      w7: { kind: "delay", label: "Day 7", days: 7, next: "d7" },
      d7: { kind: "draft", use: "taps", label: "Tap stats check-in", next: "s7" },
      s7: { kind: "send", use: "day_7", label: "Put it in your queue", next: "w21" },
      w21: { kind: "delay", label: "Day 21", days: 14, next: "d21" },
      d21: { kind: "draft", use: "text", label: "Review and testimonial ask", text: "Hey {first}, how's the {business} site treating you? If you're happy with it, a quick Google review would help me out a lot. {review}\n\nAnd would you be ok with me quoting you on my own site?", next: "s21" },
      s21: { kind: "send", use: "follow_up", label: "Put it in your queue", next: "w45" },
      w45: { kind: "delay", label: "Day 45", days: 24, next: "d45" },
      d45: { kind: "draft", use: "text", label: "Speed to lead check-in", text: "Hey {first}, quick question. When someone messages {business} and you're busy, how long before they hear back? I set something up for that. Want me to show you?", next: "s45" },
      s45: { kind: "send", use: "follow_up", label: "Put it in your queue" } }) },
  { key: "morning_brief", name: "Morning Brief & Bounce Guard", line: "Weekdays at 7:30, your day in one email", trigger: "weekday", when: "Weekdays at 7:30 AM", chip: "Weekdays 7:30 AM", onAuto: "Emails you", version: 1,
    spots: { "@trigger": [0, 0], make: [1, 0], bounce: [2, 0], warn: [2, 1], send: [1, 1] },
    def: make("make", {
      make: { kind: "brief", label: "Put the morning together", next: "bounce" },
      bounce: { kind: "check", use: "bounce_high", label: "Bounces at 5% or more?", yes: "warn", no: "send" },
      warn: { kind: "alert", use: "bounce", label: "Warn you about the inbox", next: "send" },
      send: { kind: "alert", use: "brief", label: "Send you the brief" } }) },
];
export const spotsOf = (key: string): Spots | null => CORE.find(f => f.key === key)?.spots ?? null;
/** The morning run is asked for twice, once for each side of daylight saving. Only the one that lands at 7 in Denver counts. */
export function isBriefTime(now: Date): boolean {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Denver", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(now).map(x => [x.type, x.value])); return p.hour === "07" && !["Sat", "Sun"].includes(p.weekday);
}
/** Bounces worth stopping for: 5% or more of what that inbox sent, and at least 2, so one bad address out of ten isn't an alarm. */
export const BOUNCE_LINE = 0.05;
export const bounceHigh = (h: { sent: number; bounced: number }) => h.bounced >= 2 && h.bounced / Math.max(h.sent, 1) >= BOUNCE_LINE;
/** The week after launch, in their own numbers. No numbers go in when their site wasn't being counted. */
export function tapsText(p: { first: string; business: string; visits: number; taps: number; counted: boolean }): string {
  const hey = p.first ? `Hey ${p.first}, ` : "Hey, ", v = `${p.visits.toLocaleString("en-US")} ${p.visits === 1 ? "visit" : "visits"}`, t = `${p.taps.toLocaleString("en-US")} ${p.taps === 1 ? "tap" : "taps"} to call, get directions or order`;
  return p.counted && p.visits ? `${hey}first week on the ${p.business} site: ${v}${p.taps ? ` and ${t}` : ""}. Anything you want changed on it?` : `${hey}it's been a week since the ${p.business} site went live. How's it going? Anything you want changed on it?`;
}
