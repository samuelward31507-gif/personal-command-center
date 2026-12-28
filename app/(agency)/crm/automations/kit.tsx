"use client";

// What the ledger and the canvas share: icons for each step, the four modes, and talking to the server.
import { LEVEL_NAME, LEVEL_SAYS, LEVELS, TRIGGER_SAYS, type Level, type Step, type Trigger } from "@/lib/flows";

export const ICON: Record<string, string> = { check: "branch", classify: "branch", vibe: "shield", freeze: "snow", alert: "mail", bump: "up", snooze: "clock", draft: "pen", close_link: "link", send: "send", stop: "stop", research: "find", score: "gauge", gate: "shield", approval: "seal", delay: "clock", wait_reply: "chat", split: "split", job: "bot", ask: "hand", until: "hour", pin: "pin2", brief: "sun", enroll: "people" };
export const TRIGGER_ICON: Record<Trigger, string> = { reply: "chat", mockup_opened: "eye", mockup_quiet: "clock", consult_ended: "phone", signup: "person", went_live: "globe", change_request: "pen", payment_failed: "money", mockup_ask: "site", mockup_sent: "send", deal_stuck: "hour", deal_paid: "money", weekday: "sun" };
const OWN: Record<string, string> = { vibe_check: "snow" };
export const flowIcon = (key: string, t: Trigger) => OWN[key] ?? TRIGGER_ICON[t];
/** The morning run goes out at 14:10 UTC (vercel.json), so its clock time where he is moves with daylight saving. */
const morning = () => { const d = new Date(); d.setUTCHours(14, 10, 0, 0); return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); };
export const chipOf = (t: Trigger) => (t === "mockup_quiet" ? `${TRIGGER_SAYS[t][0]} ${morning()}` : TRIGGER_SAYS[t][0]);
export const cents = (n: number) => (n <= 0 ? "0¢" : n < 0.0005 ? "<0.1¢" : n < 1 ? `${(n * 100).toFixed(1)}¢` : `$${n.toFixed(2)}`);
export const when = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
export async function post<T>(body: Record<string, unknown>): Promise<T | { error: string }> { const r = await fetch("/api/flows", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null), j = await r?.json().catch(() => null) as T & { error?: string } | null; return r?.ok && j ? j : { error: j?.error || "That didn't go through. Try again." }; }
/** The same, for blueprints and clients' own workflows. */
export async function bp<T>(body: Record<string, unknown>): Promise<T | { error: string; field?: string }> { const r = await fetch("/api/blueprints", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null), j = await r?.json().catch(() => null) as T & { error?: string; field?: string } | null; return r?.ok && j ? j : { error: j?.error || "That didn't go through. Try again.", field: j?.field }; }
/** One press gives a client a copy in Shadow, filled in from what's on file. When something isn't on file, it says where to finish it. */
export async function deployNow(client: string, blueprint: string): Promise<{ ok: true } | { finish: string } | { error: string }> {
  const k = await fetch(`/api/blueprints?known=${client}`, { cache: "no-store" }).then(r => r.ok ? r.json() as Promise<{ vars: Record<string, string> }> : null).catch(() => null), r = await bp<{ id: string }>({ action: "deploy", client, id: blueprint, vars: k?.vars ?? {} });
  return "error" in r ? r.field ? { finish: `/crm/automations?view=blueprints&open=${blueprint}&client=${client}` } : { error: r.error } : { ok: true };
}
/** What kind of card it is. Six words, so a workflow can be read from across the room. */
export const typeOf = (s?: Step): string => !s ? "TRIGGER" : s.kind === "delay" || s.kind === "wait_reply" || s.kind === "until" ? "WAIT" : s.kind === "ask" || s.kind === "approval" ? "APPROVAL GATE" : ["check", "vibe", "score", "gate", "split", "classify"].includes(s.kind) ? "BRANCH" : s.kind === "stop" ? "END" : s.kind === "job" || s.kind === "research" || (s.kind === "draft" && ["reply", "write", "recap"].includes(s.use ?? "")) ? "AI STEP" : "ACTION";
const SAYS: Partial<Record<Trigger, string>> = { mockup_ask: "They said yes to one", mockup_sent: "The day you send it", deal_stuck: "48h sent, or 24h after a yes", deal_paid: "Stripe, or you marked it paid", went_live: "You put a client's site live", weekday: "Mountain time" };
export const sayOf = (t: Trigger) => { const w = SAYS[t] ?? TRIGGER_SAYS[t][1]; return w[0].toUpperCase() + w.slice(1); };
const DRAFTS: Record<string, string> = { quiet: "Your follow-up template", recap: "From your call notes", reply: "In your voice, from what they said", write: "AI writes it, with a fallback", taps: "Their first week, in real numbers" }, CHECKS: Record<string, string> = { warm: "Opens, devices and time on it", looked_today: "Opened in the last 24 hours", unanswered: "Nobody has written back yet", open_deal: "A website deal that isn't paid", bounce_high: "Each inbox, last 24 hours" }, ALERTS: Record<string, string> = { note: "Email to you", brief: "Calls, approvals and numbers", bounce: "Which inbox, and how bad", ready: "With a reply ready to send", vibe: "With what they wrote", heat: "With their phone number", partner: "With what they wrote" };
/** One line on what a card does, short enough to read without opening it. */
export const detailOf = (s: Step): string => { const d = `${s.days} ${s.days === 1 ? "day" : "days"}`; switch (s.kind) {
  case "delay": return `${d} after the step before`; case "wait_reply": return `${d}, or sooner if they reply`; case "until": return s.use === "live" ? "Carries on the minute it's live" : "The whole launch checklist"; case "score": return `Yes at ${s.min} out of 10 or more`; case "split": return `${s.share}% get version A`;
  case "draft": return s.use === "text" ? (s.text ?? "").replace(/\s+/g, " ").slice(0, 80) : DRAFTS[s.use ?? ""] ?? "Writes a message"; case "check": return CHECKS[s.use ?? ""] ?? "Yes or no"; case "alert": return s.use === "note" ? s.text || ALERTS.note : ALERTS[s.use ?? ""] ?? "Email to you"; case "classify": return "Sorts it into seven answers"; case "vibe": return "Annoyed, confused or serious"; case "gate": return s.use === "holds" ? "People you took over" : "Holds, stops and bounces";
  case "approval": return "Waits in Approvals"; case "ask": return "Stops and emails you"; case "send": return "Checked, then waits for your OK"; case "job": return "Grok does it, the run waits"; case "pin": return s.use === "tag" ? "Shows on the board and in Deals" : "Clears when the deal moves"; case "brief": return "Counted from your CRM"; case "enroll": return "Day 7, 21 and 45"; case "research": return "Only what's in the CRM"; case "freeze": return "Nothing automatic reaches them"; case "bump": return "Sets their follow-up to today"; case "snooze": return "30 days from now"; case "close_link": return "$0 upfront, $149 a month"; case "stop": return "Nothing more happens"; } return ""; };

/** Four stops, least to most. The light one means it can touch real people. */
export function Mode({ name, level, onPick }: { name: string; level: Level; onPick: (l: Level) => void }) {
  const at = LEVELS.indexOf(level);
  return <div className="lg-s" role="radiogroup" aria-label={`How much ${name} can do`} onKeyDown={e => { const to = e.key === "ArrowRight" || e.key === "ArrowUp" ? at + 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? at - 1 : -1; if (to < 0 || to > 3) return; e.preventDefault(); onPick(LEVELS[to]); (e.currentTarget.children[to] as HTMLElement).focus(); }}>
    {LEVELS.map(l => <button key={l} type="button" role="radio" aria-checked={l === level} tabIndex={l === level ? 0 : -1} className={l === "approval" || l === "auto" ? "is-live" : ""} title={LEVEL_SAYS[l]} onClick={() => onPick(l)}>{LEVEL_NAME[l]}</button>)}</div>;
}
