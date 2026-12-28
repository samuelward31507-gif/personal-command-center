// The seven core workflows Cinder runs on, in the order Sam works a deal, and three more he already asked for. Pure: only definitions. The engine that runs them is lib/flows-db.ts.
import type { Definition, Flow, Step } from "@/lib/flows";

/** How long a deal can sit before it's rescued, in hours. */
export const RESCUE_HOURS = { sent: 48, approved: 24 } as const;
/** Two workflows that would write to the same person for the same reason. Only one of them can be on for real. */
export const RIVALS: Record<string, string[]> = { post_mockup: ["quiet_chase"], quiet_chase: ["post_mockup"], opened_hot: ["mockup_heat"], mockup_heat: ["opened_hot"], reply_triage: ["reply_router"], reply_router: ["reply_triage"] };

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
      build: { kind: "job", label: "Build their mockup", text: "Build a one-off homepage mockup for {business} in the direction Sam picked. Make a scroll video, a full-page desktop picture and a phone picture, and upload all three to their preview page in the CRM. Use their real photos and never AI images. Don't start any Vercel deployments. Put the preview address the CRM gives you in url.", next: "ok" },
      ok: { kind: "ask", label: "OK the mockup", yes: "write", no: "redo" },
      redo: { kind: "stop", label: "Needs work. Left to you" },
      write: { kind: "draft", use: "text", label: "Write the note with it", text: "Hey {first}, here's the homepage I put together for {business}: {mockup}\n\nWhat would you change?", next: "send" },
      send: { kind: "send", use: "follow_up", label: "Send where they talk to you" } }) },
  { key: "post_mockup", name: "Post-Mockup Follow-Up", line: "Days 1, 3 and 6, stops on replies", trigger: "mockup_sent", when: "A mockup is sent", chip: "Mockup sent", onAuto: "Still waits for you", version: 1,
    spots: { "@trigger": [1, 0], w1: [1, 1], d1: [2, 1], s1: [3, 1], w2: [1, 2], d2: [2, 2], s2: [3, 2], w3: [1, 3], d3: [2, 3], s3: [3, 3], w4: [1, 4], rest: [2, 4], tone: [0, 4], yours: [0, 3], want: [3, 5], close: [5, 5], answer: [3, 6], leave: [1, 5], tell: [5, 6], queue: [4, 6] },
    def: make("w1", {
      w1: { kind: "wait_reply", label: "Day 1", days: 1, yes: "tone", no: "d1" },
      d1: { kind: "draft", use: "text", label: "Check-in", text: "Hey {first}, did you get a chance to look at the {business} site? Anything you'd change?", next: "s1" },
      s1: { kind: "send", use: "follow_up", label: "Send the check-in", next: "w2" },
      w2: { kind: "wait_reply", label: "Day 3", days: 2, yes: "tone", no: "d2" },
      d2: { kind: "draft", use: "text", label: "Nudge", text: "Hey {first}, still happy to change anything on it. What would make it feel right for {business}?", next: "s2" },
      s2: { kind: "send", use: "follow_up", label: "Send the nudge", next: "w3" },
      w3: { kind: "wait_reply", label: "Day 6", days: 3, yes: "tone", no: "d3" },
      d3: { kind: "draft", use: "text", label: "Final check", text: "Hey {first}, last one from me on this. Want me to keep the {business} site ready for you, or leave it for now?", next: "s3" },
      s3: { kind: "send", use: "follow_up", label: "Send the final check", next: "w4" },
      w4: { kind: "wait_reply", label: "One more day", days: 1, yes: "tone", no: "rest" },
      rest: { kind: "nurture", use: "rest", label: "Move to Nurture / Resurface" },
      tone: { kind: "vibe", label: "Does it sound off?", yes: "yours", no: "want" },
      want: { kind: "classify", label: "What do they want?", cases: { interested: "close", price: "close", question: "answer", later: "answer", partner: "answer", no: "leave", auto_reply: "leave" } },
      close: { kind: "draft", use: "reply", label: "Write a close reply", next: "tell" },
      tell: { kind: "alert", use: "ready", label: "Tell you right away", next: "queue" },
      answer: { kind: "draft", use: "reply", label: "Answer the question", next: "queue" },
      queue: { kind: "send", use: "reply", label: "Put the reply in your queue" },
      yours: { kind: "stop", label: "Sounds off. Left to you" },
      leave: { kind: "stop", label: "Left alone" } }) },
  { key: "opened_hot", name: "Opened Hot", line: "Pins the deal and tells you", trigger: "mockup_opened", when: "Someone opens their preview", chip: "Preview opened", onAuto: "Emails you", version: 1,
    spots: { "@trigger": [0, 0], hot: [1, 0], up: [2, 0], tell: [2, 1] },
    def: make("hot", { hot: { kind: "pin", use: "hot", label: "Pin to Opened Hot", next: "up" }, up: { kind: "bump", label: "Put them on today's call list", next: "tell" }, tell: { kind: "alert", use: "heat", label: "Tell you right away" } }) },
  { key: "no_lead_dies", name: "No Lead Dies", line: "Comes back on day 90 and day 180", trigger: "resurface", when: "A quiet lead's day comes round", chip: "Day 90 or 180", onAuto: "Still waits for you", version: 1,
    spots: { "@trigger": [0, 0], later: [1, 0], look: [1, 1], can: [1, 2], fresh: [1, 3], write: [2, 3], send: [3, 3], again: [3, 4], ask: [2, 0], asksend: [3, 0], done: [4, 0], tag: [2, 1], out: [2, 2] },
    def: make("later", {
      later: { kind: "check", use: "upsell_due", label: "Tagged Future Speed-to-Lead?", yes: "ask", no: "look" },
      ask: { kind: "draft", use: "text", label: "Speed to lead check-in", text: "Hey {first}, how's the new site working out for {business}? Quick question. When a lead comes in and you're on a job, how long before they hear back?", next: "asksend" },
      asksend: { kind: "send", use: "follow_up", label: "Put it in your queue", next: "done" },
      done: { kind: "nurture", use: "done", label: "Back to the newsletter only" },
      look: { kind: "check", use: "rebuilt", label: "Did they rebuild their site?", yes: "tag", no: "can" },
      tag: { kind: "nurture", use: "upsell", label: "Tag Future Speed-to-Lead" },
      can: { kind: "gate", use: "sends", label: "Can you still message them?", yes: "fresh", no: "out" },
      out: { kind: "stop", label: "Opted out. Left alone" },
      fresh: { kind: "job", label: "Refresh their mockup", text: `Refresh the mockup you made for {business}. Check their hours, services and photos are still right and fix what changed. Upload the new scroll video and pictures to the same preview page. Say in result exactly what you changed. ${REAL}`, next: "write" },
      write: { kind: "draft", use: "text", label: "Refresh bump", text: "Hey {first}, I went back over the {business} homepage I made you and freshened it up: {mockup}\n\nStill want it, or should I leave it be?", next: "send" },
      send: { kind: "send", use: "follow_up", label: "Put it in your queue", next: "again" },
      again: { kind: "nurture", use: "again", label: "Set the next one" } }) },
  { key: "reply_triage", name: "Fast Reply Triage", line: "Suggests answers, skips anyone you're handling", trigger: "reply", when: "Someone replies", chip: "Inbound reply", onAuto: "Still waits for you", version: 1,
    spots: { "@trigger": [0, 0], mine: [1, 0], off: [2, 0], tone: [2, 1], yours: [1, 1], open: [2, 2], done: [3, 2], sort: [2, 3], later: [1, 3], leave: [4, 3], write: [2, 4], hold: [3, 5], queue: [4, 5] },
    def: make("mine", {
      mine: { kind: "gate", use: "holds", label: "Are you handling them?", yes: "tone", no: "off" },
      off: { kind: "stop", label: "You have them. Nothing automatic" },
      tone: { kind: "vibe", label: "Does it sound off?", yes: "yours", no: "open" },
      yours: { kind: "stop", label: "Sounds off. Left to you" },
      open: { kind: "check", use: "unanswered", label: "Still waiting on an answer?", yes: "sort", no: "done" },
      done: { kind: "stop", label: "Already answered" },
      sort: { kind: "classify", label: "What do they want?", cases: { interested: "write", question: "write", price: "write", partner: "write", later: "later", no: "leave", auto_reply: "leave" } },
      later: { kind: "snooze", label: "Check back in 30 days", next: "write" },
      leave: { kind: "stop", label: "Left alone" },
      write: { kind: "draft", use: "reply", label: "Write the answer", next: "hold" },
      hold: { kind: "approval", label: "Hold it for your OK", next: "queue" },
      queue: { kind: "send", use: "reply", label: "Put it in your queue" } }) },
  { key: "post_launch", name: "Post-Launch & Upsells", line: "Taps, review ask, Speed-to-Lead, then Close", trigger: "went_live", when: "A client's site goes live", chip: "Site live", onAuto: "Still waits for you", version: 1,
    spots: { "@trigger": [0, 0], w7: [1, 0], d7: [2, 0], s7: [2, 1], w21: [1, 1], d21: [0, 1], s21: [0, 2], w45: [1, 2], d45: [2, 2], s45: [2, 3], w75: [1, 3], d75: [0, 3], s75: [0, 4] },
    def: make("w7", {
      w7: { kind: "delay", label: "Day 7", days: 7, next: "d7" },
      d7: { kind: "draft", use: "taps", label: "Tap stats check-in", next: "s7" },
      s7: { kind: "send", use: "day_7", label: "Put it in your queue", next: "w21" },
      w21: { kind: "delay", label: "Day 21", days: 14, next: "d21" },
      d21: { kind: "draft", use: "text", label: "Review and testimonial ask", text: "Hey {first}, how's the {business} site treating you? If you're happy with it, a quick Google review would help me out a lot. {review}\n\nAnd would you be ok with me quoting you on my own site?", next: "s21" },
      s21: { kind: "send", use: "follow_up", label: "Put it in your queue", next: "w45" },
      w45: { kind: "delay", label: "Day 45", days: 24, next: "d45" },
      d45: { kind: "draft", use: "text", label: "Speed to lead check-in", text: "Hey {first}, quick question. When someone messages {business} and you're busy, how long before they hear back? I set something up for that. Want me to show you?", next: "s45" },
      s45: { kind: "send", use: "follow_up", label: "Put it in your queue", next: "w75" },
      w75: { kind: "delay", label: "Day 75", days: 30, next: "d75" },
      d75: { kind: "draft", use: "text", label: "Close check-in", text: "Hey {first}, how many of the quotes {business} sent out last month went quiet? I can follow up on those for you and ask your happy customers for reviews. Want to see how it works?", next: "s75" },
      s75: { kind: "send", use: "follow_up", label: "Put it in your queue" } }) },
  { key: "newsletter_guard", name: "Newsletter & 5% Guard", line: "Fills the lists, rests a bouncing inbox", trigger: "weekday", when: "Weekdays at 7:30 AM", chip: "Weekdays 7:30 AM", onAuto: "Enrolls, pauses and emails you", version: 1,
    spots: { "@trigger": [0, 0], add: [1, 0], bounce: [2, 0], rest: [2, 1], warn: [1, 1], due: [1, 2], tell: [2, 2], fine: [0, 2] },
    def: make("add", {
      add: { kind: "newsletter", use: "enroll", label: "Add everyone to their list", next: "bounce" },
      bounce: { kind: "check", use: "bounce_high", label: "Bounces at 5% or more?", yes: "rest", no: "due" },
      rest: { kind: "newsletter", use: "pause", label: "Pause that inbox", next: "warn" },
      warn: { kind: "alert", use: "bounce", label: "Tell you which one", next: "due" },
      due: { kind: "check", use: "issue_due", label: "Is a newsletter due?", yes: "tell", no: "fine" },
      tell: { kind: "alert", use: "issue", label: "Tell you it's time" },
      fine: { kind: "stop", label: "Nothing due" } }) },
];
/** The three beside the core seven. They clean up after a deal and start Sam's day. */
export const MORE: (Flow & { spots: Spots })[] = [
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
  { key: "morning_brief", name: "Morning Brief & Bounce Guard", line: "Weekdays at 7:30, your day in one email", trigger: "weekday", when: "Weekdays at 7:30 AM", chip: "Weekdays 7:30 AM", onAuto: "Emails you", version: 1,
    spots: { "@trigger": [0, 0], make: [1, 0], bounce: [2, 0], warn: [2, 1], send: [1, 1] },
    def: make("make", {
      make: { kind: "brief", label: "Put the morning together", next: "bounce" },
      bounce: { kind: "check", use: "bounce_high", label: "Bounces at 5% or more?", yes: "warn", no: "send" },
      warn: { kind: "alert", use: "bounce", label: "Warn you about the inbox", next: "send" },
      send: { kind: "alert", use: "brief", label: "Send you the brief" } }) },
];
export const spotsOf = (key: string): Spots | null => [...CORE, ...MORE].find(f => f.key === key)?.spots ?? null;
export const isCore = (key: string) => CORE.some(f => f.key === key);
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
