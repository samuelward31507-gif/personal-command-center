// The automation engine's rules: the workflows, what a reply means, and when a message has to wait for Sam. Pure: no I/O.
import { namesMoney } from "@/lib/bots";

export const LEVELS = ["off", "shadow", "approval", "auto"] as const;
export type Level = (typeof LEVELS)[number];
export const LEVEL_NAME: Record<Level, string> = { off: "Off", shadow: "Shadow", approval: "Approval", auto: "Auto" };
export const LEVEL_SAYS: Record<Level, string> = { off: "Doesn't run.", shadow: "Runs on real events and writes down what it would do. Nothing goes out.", approval: "Does the work and puts every message in your queue.", auto: "Sends on its own when the rules allow it. Anything about price, or anyone who's seen their mockup, still waits for you." };
export const isLevel = (v: unknown): v is Level => (LEVELS as readonly unknown[]).includes(v);

export type FlowKey = "mockup_heat" | "reply_router" | "quiet_chase" | "vibe_check" | "consult_ended";
export type Trigger = "mockup_opened" | "reply" | "mockup_quiet" | "consult_ended";
/** What a step does. `send` is the only one that can reach a client, and it goes through the send check every time. */
export const KINDS = ["check", "classify", "vibe", "freeze", "alert", "bump", "snooze", "draft", "close_link", "send", "stop"] as const;
export type Kind = (typeof KINDS)[number];
export type Step = { kind: Kind; label: string; use?: string; next?: string; yes?: string; no?: string; cases?: Record<string, string> };
export type Definition = { start: string; steps: Record<string, Step> };
export type Flow = { key: FlowKey; name: string; about: string; trigger: Trigger; when: string; note?: string; version: number; def: Definition };

export const FLOWS: Flow[] = [
  { key: "vibe_check", name: "Vibe-Check Guardrail", about: "Freezes everything on a contact and emails you when a reply sounds annoyed, confused or sensitive.", trigger: "reply", when: "Someone replies", note: "Turn this one on first. In Approval or Auto it freezes them right away, because waiting would defeat the point.", version: 1,
    def: { start: "read", steps: { read: { kind: "vibe", label: "Does it sound off?", yes: "freeze", no: "fine" }, freeze: { kind: "freeze", label: "Leave them to you", next: "tell" }, tell: { kind: "alert", label: "Email you", use: "vibe" }, fine: { kind: "stop", label: "Sounds fine" } } } },
  { key: "mockup_heat", name: "Mockup Heat Alert", about: "Emails you and moves them up your call list when someone opens their mockup, comes back, opens it on a second device or stays 90 seconds.", trigger: "mockup_opened", when: "Someone opens their mockup", note: "Until you turn this on, the alerts you already get keep coming. After that, this one sends them.", version: 1,
    def: { start: "warm", steps: { warm: { kind: "check", label: "Worth a call?", use: "warm", yes: "bump", no: "cool" }, bump: { kind: "bump", label: "Move them up your call list", next: "tell" }, tell: { kind: "alert", label: "Email you", use: "heat" }, cool: { kind: "stop", label: "Not yet" } } } },
  { key: "reply_router", name: "Reply Intent Router", about: "Works out what a reply means and drafts an answer on the channel they used.", trigger: "reply", when: "Someone replies", version: 1,
    def: { start: "vibe", steps: { vibe: { kind: "vibe", label: "Does it sound off?", yes: "yours", no: "answered" }, answered: { kind: "check", label: "Still waiting on an answer?", use: "unanswered", yes: "sort", no: "done" }, sort: { kind: "classify", label: "What do they want?", cases: { interested: "draft", question: "draft", price: "draft", later: "snooze", partner: "partner", no: "leave", auto_reply: "ignore" } },
      snooze: { kind: "snooze", label: "Check back in 30 days", next: "draft" }, draft: { kind: "draft", label: "Write the answer", use: "reply", next: "send" }, send: { kind: "send", label: "Send it", use: "reply" }, partner: { kind: "alert", label: "Email you", use: "partner" }, yours: { kind: "stop", label: "Sounds off. Left to you" }, done: { kind: "stop", label: "Already answered" }, leave: { kind: "stop", label: "They said no. Left alone" }, ignore: { kind: "stop", label: "Automatic reply. Ignored" } } } },
  { key: "quiet_chase", name: "Quiet-After-Mockup Chase", about: "Follow-ups on days 1, 3, 7 and 14 after a mockup goes out. Stops the moment they reply.", trigger: "mockup_quiet", when: "Every morning", note: "Always waits for you, even on Auto. Until you turn this on, the follow-ups from Phase 1 keep writing the same drafts. After that, this one does.", version: 1,
    def: { start: "looking", steps: { looking: { kind: "check", label: "Looking at it right now?", use: "looked_today", yes: "bump", no: "draft" }, bump: { kind: "bump", label: "Call beats a message. Move them up your call list" }, draft: { kind: "draft", label: "Write the follow-up", use: "quiet", next: "send" }, send: { kind: "send", label: "Put it in your queue", use: "follow_up" } } } },
  { key: "consult_ended", name: "Consultation Ended", about: "Writes a recap with their own signing link after a free 15-minute consultation.", trigger: "consult_ended", when: "You mark a consultation Showed", note: "Always waits for you, because it carries a payment link.", version: 1,
    def: { start: "deal", steps: { deal: { kind: "check", label: "Is there an open website deal?", use: "open_deal", yes: "link", no: "draft" }, link: { kind: "close_link", label: "Make their signing link", next: "draft" }, draft: { kind: "draft", label: "Write the recap", use: "recap", next: "send" }, send: { kind: "send", label: "Put it in your queue", use: "follow_up" } } } },
];
export const flowOf = (k: unknown) => FLOWS.find(f => f.key === k);

/** Every path has to end, and every step has to be reachable. Checked before a version is ever saved or run. */
export function flowProblem(d: Definition): string {
  const outs = (s: Step) => [s.next, s.yes, s.no, ...Object.values(s.cases ?? {})].filter((x): x is string => !!x), done = new Set<string>(), path = new Set<string>(); let bad = "";
  const walk = (id: string) => { if (bad || done.has(id)) return; if (path.has(id)) { bad = `It goes in a circle at ${id}`; return; } const st = d.steps[id]; if (!st) { bad = `There's no step called ${id}`; return; } if (!(KINDS as readonly string[]).includes(st.kind)) { bad = `${id} isn't something it can do`; return; }
    if ((st.kind === "check" || st.kind === "vibe") && (!st.yes || !st.no)) { bad = `${id} needs a yes and a no`; return; } path.add(id); outs(st).forEach(walk); path.delete(id); done.add(id); };
  walk(d.start); return bad || (Object.keys(d.steps).find(k => !done.has(k)) ? `${Object.keys(d.steps).find(k => !done.has(k))} is never reached` : "");
}

export const INTENTS = ["interested", "question", "price", "later", "no", "partner", "auto_reply"] as const;
export type Intent = (typeof INTENTS)[number];
export const INTENT_NAME: Record<Intent, string> = { interested: "Interested", question: "Asked a question", price: "Asked about price", later: "Not right now", no: "Said no", partner: "Wants to partner", auto_reply: "Automatic reply" };
const clean = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
/** What a reply means, from the words alone. Null when it isn't clear, so it can be asked about instead of guessed. */
export function intentOf(text: string): Intent | null {
  const t = clean(text); if (!t) return null;
  if (/\b(out of (the )?office|automatic reply|auto-?reply|on vacation until|away from my (desk|email)|thanks? (you )?for (contacting|reaching out to|messaging)|we('ve| have) received your|(will|we'll) (get back|respond|reply) (to you )?(as soon as|within|shortly)|do not reply)\b/.test(t)) return "auto_reply";
  if (/\b(not interested|no,? thanks?|no thank you|pass on this)\b/.test(t) || /^(no|nope|nah)[.! ]*$/.test(t)) return "no";
  if (/\b(partner(ship)? with|refer(ral)?s?|white ?label|collab(orate|oration)?|i (also )?(build|design|do) websites)\b/.test(t)) return "partner";
  if (/\b(how much|what'?s (the|your) (price|cost|rate)|what (does|would|do) (it|you|this|they) (cost|charge)|price|pricing|cost|quote|rates?|afford|budget|expensive|charge)\b/.test(t)) return "price";
  if (/\b(already have (a (site|website|guy|person)|one|someone)|(we|i) don'?t need (a|one|it|any)\b(?! ?thing fancy))/.test(t) || /^(i'm|we're|we are|i am) (all )?(good|set)[.! ]*$/.test(t)) return "no";
  if (/\b(not (right )?now|maybe later|later (on|this)|next (week|month|year|season)|after (the )?(holidays|new year|season|summer|winter)|too busy|busy (right now|season)|circle back|check back|get back to you|let me (think|talk)|in (the )?(spring|summer|fall|winter|january|february|march)|down the road)\b/.test(t)) return "later";
  if (/\b(interested|sounds (good|great)|let'?s (do it|talk|go|chat)|send (it|me|that|them)|(i'?d|would) love|show me|for sure|love (it|this)|looks (good|great|awesome|amazing)|call me|sign me up|i'm in|absolutely|definitely)\b/.test(t) || /^(yes|yeah|yep|yup|sure|ok|okay)\b/.test(t)) return "interested";
  return /\?/.test(t) ? "question" : null;
}
/** Grok reads the whole conversation, so its answer wins when it gave one. */
export const fromMood = (m: string): Intent | null => ((INTENTS as readonly string[]).includes(m) ? m as Intent : null);

export type Vibe = "annoyed" | "confused" | "sensitive";
/** A reply a person should handle. Better to stop on a false one than to have a bot answer the wrong message. */
export function vibeOf(text: string, mood = ""): Vibe | null {
  const t = clean(text);
  if (/\b(passed away|died|death|funeral|cancer|hospital|surgery|stroke|heart attack|accident|in the er|divorce|lost (my|our) (wife|husband|son|daughter|mom|mother|dad|father|brother|sister|home|house|shop)|closing (down|the (business|shop|doors))|going out of business|bankrupt\w*|laid off)\b/.test(t)) return "sensitive";
  if (/\b(stop (messaging|texting|emailing|contacting|calling)|leave (me|us) alone|spam(ming|mer)?|scam(mer)?|annoying|harass\w*|lawyer|attorney|report(ing|ed)? (you|this)|block(ing|ed)? you|f+u+c+k\w*|bullshit|wtf|pissed|quit (messaging|texting|emailing|calling)|unprofessional|ridiculous|sick of|third time|remove (me|us))\b/.test(t) || /\?{3,}/.test(t)) return "annoyed"; // plenty of owners type in capitals, so shouting isn't a sign
  if (mood === "confused" || /\b(who (is|are) (this|you)|what is this|wrong (person|number|business)|do i know you|did i (order|sign up|ask)|i didn'?t (order|ask|sign up|request)|don'?t (understand|know what this)|confused|what are you talking about)\b/.test(t)) return "confused";
  return null;
}
export const VIBE_NAME: Record<Vibe, string> = { annoyed: "sounds annoyed", confused: "sounds confused", sensitive: "mentions something serious" };

const hey = (first: string) => (first ? `Hey ${first}, ` : "Hey, ");
/** An answer in Sam's voice. It never names a price, never promises a date, and never says he saw them open anything. */
export function replyDraft(intent: Intent, p: { first: string; business: string; seen: boolean; book: string }): string {
  const biz = p.business || "your business";
  if (intent === "interested") return p.seen ? `${hey(p.first)}glad you like it. What would you change before it goes live? If it's easier to talk it through, here's my calendar for a free 15-minute consultation: ${p.book}` : `${hey(p.first)}awesome. Is there anything you'd want on the ${biz} site for sure? Send me a few photos too if you have some you like.`;
  if (intent === "price") return `${hey(p.first)}fair question. It depends on what you need on it, so I'd rather not guess. Want to go through it on a free 15-minute consultation? ${p.book}`;
  if (intent === "later") return `${hey(p.first)}no problem at all. I'll check back in a few weeks. If you want to pick it up sooner, just message me here.`;
  return `${hey(p.first)}good question. Easiest is to go through it together, it's a free 15-minute consultation: ${p.book}`;
}
/** Sent after a consultation. His own notes never go in it word for word, since he writes those for himself. */
export function recapDraft(p: { first: string; business: string; link: string; points: string[]; hasLink: boolean }): { subject: string; body: string } {
  const points = p.points.length ? `\n\nWhat I took from it:\n${p.points.map(x => `- ${x}`).join("\n")}` : "";
  const next = p.link ? `\n\nHere's your page. It has your site, what's included and where you sign: ${p.link}` : p.hasLink ? "\n\nThe page I sent you still works whenever you're ready." : "\n\nI'll put the next step together and send it over.";
  return { subject: `Good talking today, ${p.business}`.slice(0, 120), body: `${hey(p.first)}good talking with you today.${points}${next}\n\nIf I got anything wrong, tell me and I'll fix it.` };
}

/** Why a message can't go out by itself, whatever the level says. */
export function mustWait(m: { text: string; intent?: Intent | null; seen: boolean; always?: string }): string[] {
  const why: string[] = [];
  if (m.seen) why.push("They've seen their mockup");
  if (namesMoney(m.text) || m.intent === "price") why.push("It's about price");
  if (/\/choose\/|signing link/i.test(m.text)) why.push("It has a payment link in it");
  if (m.always) why.push(m.always);
  return why;
}
/** The send check answers in one list. These two mean "ask Sam", not "never". */
export const splitGate = (why: string[]) => ({ ask: why.filter(w => w.endsWith("queue_message.")), block: why.filter(w => !w.endsWith("queue_message.")) });

/** What one AI call costs. Sonnet 5.5's list price in December 2026: $2 in and $10 out per million tokens, with room for it to think. */
export const AI = { inTokens: 700, outTokens: 600, inPrice: 2, outPrice: 10 };
export const aiCost = (calls: number) => Math.round(calls * (AI.inTokens * AI.inPrice + AI.outTokens * AI.outPrice) / 1e6 * 1e5) / 1e5;
