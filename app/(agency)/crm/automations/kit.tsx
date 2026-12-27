"use client";

// What the ledger and the canvas share: icons for each step, the four modes, and talking to the server.
import { LEVEL_NAME, LEVEL_SAYS, LEVELS, TRIGGER_SAYS, type Level, type Step, type Trigger } from "@/lib/flows";

export const ICON: Record<string, string> = { check: "branch", classify: "branch", vibe: "shield", freeze: "snow", alert: "mail", bump: "up", snooze: "clock", draft: "pen", close_link: "link", send: "send", stop: "stop", research: "find", score: "gauge", gate: "shield", approval: "seal", delay: "clock", wait_reply: "chat", split: "split" };
export const TRIGGER_ICON: Record<Trigger, string> = { reply: "chat", mockup_opened: "eye", mockup_quiet: "clock", consult_ended: "phone", signup: "person", went_live: "globe", change_request: "pen", payment_failed: "money" };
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
/** The one detail worth reading on a card without opening it. */
export const detailOf = (s: Step): string => s.kind === "delay" || s.kind === "wait_reply" ? `${s.days} ${s.days === 1 ? "day" : "days"}` : s.kind === "score" ? `${s.min} or more` : s.kind === "split" ? `${s.share}% A` : s.kind === "draft" ? (s.use === "text" ? "Fixed words" : s.use === "quiet" ? "Template" : "Draft") : s.kind === "classify" ? "Intent route" : s.kind === "vibe" ? "Vibe-Check" : s.kind === "gate" ? (s.use === "holds" ? "Holds" : "Send check") : s.kind === "approval" ? "Approvals" : s.kind === "send" ? "Checked first" : s.kind === "alert" ? "Email" : s.kind === "research" ? "Research" : s.kind === "check" ? "Condition" : "";

/** Four stops, least to most. The light one means it can touch real people. */
export function Mode({ name, level, onPick }: { name: string; level: Level; onPick: (l: Level) => void }) {
  const at = LEVELS.indexOf(level);
  return <div className="lg-s" role="radiogroup" aria-label={`How much ${name} can do`} onKeyDown={e => { const to = e.key === "ArrowRight" || e.key === "ArrowUp" ? at + 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? at - 1 : -1; if (to < 0 || to > 3) return; e.preventDefault(); onPick(LEVELS[to]); (e.currentTarget.children[to] as HTMLElement).focus(); }}>
    {LEVELS.map(l => <button key={l} type="button" role="radio" aria-checked={l === level} tabIndex={l === level ? 0 : -1} className={l === "approval" || l === "auto" ? "is-live" : ""} title={LEVEL_SAYS[l]} onClick={() => onPick(l)}>{LEVEL_NAME[l]}</button>)}</div>;
}
