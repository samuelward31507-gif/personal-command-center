// What needs doing right now, worked out by the CRM so Grok never has to guess. Pure ordering and wording; the queries are in work-db.ts.
import type { Mode } from "@/lib/bots";

export type Kind = "sam_asked" | "morning_rundown" | "answer_reply" | "send_outbox" | "welcome_client" | "opened_mockup" | "prep_meeting" | "nudge_lead" | "mockup_materials" | "follow_up" | "client_update" | "review_request" | "referral_ask" | "post_launch" | "late_payment" | "post_content" | "record_content" | "find_leads";
export type WorkItem = { kind: Kind; job: string; contactId: string | null; business: string; channel: string; detail: string; since: string | null; jobId?: string };

const RULES: Record<Kind, { rank: number; bot: string; job: string; how: string }> = {
  sam_asked: { rank: 0, bot: "Coach", job: "", how: "Sam asked for this himself. Call update_job with working, do it or hand it to the right bot, then update_job with done and what you did. If it means messaging someone, use queue_message. If you can't, say why with failed." },
  morning_rundown: { rank: 6.5, bot: "Coach", job: "", how: "Three things to do today, who's waiting on Sam, today's calls. Ten lines at most. Save it with log_run: agent Coach, task Morning rundown, the lines in summary." },
  answer_reply: { rank: 1, bot: "Closer", job: "reply", how: "Read the conversation, then answer with queue_message." },
  send_outbox: { rank: 2, bot: "Closer", job: "", how: "Call get_outbox, send each one, then confirm_sent." },
  welcome_client: { rank: 3, bot: "Client", job: "reply", how: "They paid. Write the welcome: what happens next, what you need from them, and a time for the kickoff call." },
  opened_mockup: { rank: 4, bot: "Closer", job: "follow_up", how: "They looked at their mockup. Ask what they think, without saying you saw them open it." },
  prep_meeting: { rank: 5, bot: "Coach", job: "", how: "Save a brief with save_brief: who they are, what's weak online, three questions, likely pushback." },
  late_payment: { rank: 6, bot: "Client", job: "payment", how: "Write a friendly reminder. It waits for Sam." },
  nudge_lead: { rank: 7, bot: "Closer", job: "follow_up", how: "They said yes and went quiet before paying. One short, new reason to finish." },
  mockup_materials: { rank: 8, bot: "Builder", job: "", how: "Collect photos, menu or services, prices, hours, reviews and links, with sources. Save them with save_brief." },
  follow_up: { rank: 9, bot: "Outreach", job: "follow_up", how: "Follow up with something new. Two follow-ups at most." },
  client_update: { rank: 10, bot: "Client", job: "reply", how: "Tell them what got done and what's next. Only what's true." },
  post_launch: { rank: 6.7, bot: "Client", job: "follow_up", how: "A check-in after launch. If you mention a number, get it from get_site_stats first and use only that. Then queue_message with contactId and post_launch_step." },
  review_request: { rank: 11, bot: "Client", job: "review", how: "Their site has been live a week. Ask how it's going, then for a review." },
  referral_ask: { rank: 12, bot: "Client", job: "review", how: "Ask who else they know that could use this." },
  post_content: { rank: 13, bot: "Outreach", job: "", how: "Get today's posts with get_content_queue, post them, then update_content." },
  record_content: { rank: 14, bot: "Outreach", job: "", how: "Record views, comments and leads with update_content." },
  find_leads: { rank: 15, bot: "Lister", job: "find_leads", how: "Not enough fresh leads for tomorrow. Find more with add_prospects or add_email_leads." },
};
export const ruleFor = (k: Kind) => RULES[k];

/** Orders the work, drops jobs Sam turned off, and says how each one should go out. One item per person: the most important. */
export function planWork(items: Omit<WorkItem, "job">[], modes: Record<string, Mode>, limit = 40) {
  const seen = new Set<string>();
  const list = items.map(i => ({ ...i, job: RULES[i.kind].job })).filter(i => !i.job || modes[i.job] !== "off")
    .sort((a, b) => RULES[a.kind].rank - RULES[b.kind].rank || (a.since ?? "").localeCompare(b.since ?? ""))
    .filter(i => { if (!i.contactId || i.kind === "prep_meeting" || i.kind === "mockup_materials" || i.kind === "sam_asked") return true; if (seen.has(i.contactId)) return false; seen.add(i.contactId); return true; });
  const counts: Record<string, number> = {};
  for (const i of list) counts[i.kind] = (counts[i.kind] ?? 0) + 1;
  return { total: list.length, counts, items: list.slice(0, limit).map(i => ({ do: i.kind, bot: RULES[i.kind].bot, ...(i.job ? { job: i.job, mode: modes[i.job] ?? "ask" } : {}), ...(i.jobId ? { jobId: i.jobId } : {}), contactId: i.contactId, business: i.business, channel: i.channel, detail: i.detail, since: i.since, how: RULES[i.kind].how })) };
}
