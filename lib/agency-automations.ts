// The jobs that run on their own, in plain words. Pure data: the Automations screen and its API both read it.
export type AutomationDef = {
  job: string;          // cron_runs.job
  name: string;
  what: string;         // one line, what it does for Sam
  when: string;         // human schedule (Denver time)
  href: string;         // where it's configured or where its output lands
  hrefLabel: string;
  sends: boolean;       // contacts people outside the business
};

export const AUTOMATIONS: AutomationDef[] = [
  { job: "pre-audit", name: "Lead finder", what: "Tops up your call list from saved searches and finds companies hiring someone to answer their phones.", when: "Every night", href: "/crm/leads", hrefLabel: "Lead finder", sends: false },
  { job: "brief", name: "Follow-up drafts", what: "Drafts the follow-ups that are due today, ready for your OK.", when: "Every morning, 4:47 AM", href: "/crm/needs-you", hrefLabel: "Today", sends: false },
  { job: "morning", name: "Morning run", what: "Checks every cold-email thread for replies and bounces, sends the follow-ups and last tries that are due, sorts new mail and emails you the morning brief.", when: "Every morning, 6 AM (sends on weekdays)", href: "/crm/email", hrefLabel: "Email", sends: true },
  { job: "autopilot", name: "Cold email autopilot", what: "Sends today's first emails with a personal line from each prospect's website, across your warmed-up inboxes.", when: "Weekdays, 4 times a day", href: "/crm/email", hrefLabel: "Email settings", sends: true },
  { job: "publish", name: "Posting and reminders", what: "Sends prospects' booking reminders and the Interested follow-ups on day 2 and day 5, posts queued content, sends clients' day-before estimate reminders, and nudges new leads that went quiet. Texts only 8 AM to 8 PM their time.", when: "5 times a day", href: "/crm/content", hrefLabel: "Content", sends: true },
  { job: "content", name: "Content drafts", what: "Writes next week's posts from this week's real numbers.", when: "Sundays", href: "/crm/content", hrefLabel: "Content", sends: false },
  { job: "weekly-review", name: "Weekly review", what: "Emails you the week's numbers and the top 5 moves for next week.", when: "Sundays", href: "/crm/funnel", hrefLabel: "Numbers", sends: false },
  { job: "client-reports", name: "Client reports", what: "Drafts last month's one-page report for every client. Drafts only, nothing is sent.", when: "1st of each month", href: "/crm/reports", hrefLabel: "Client reports", sends: false },
];

export type RunRow = { job: string; status: string; started_at: string; summary: unknown };
export type AutomationStatus = "ok" | "error" | "never" | "stale";

/** A job is stale when it hasn't run in well over its normal gap. */
const MAX_GAP_H: Record<string, number> = { "pre-audit": 30, brief: 30, morning: 30, autopilot: 80, publish: 12, content: 8 * 24, "weekly-review": 8 * 24, "client-reports": 33 * 24 };

export function automationStatus(job: string, last: RunRow | undefined, now = Date.now()): AutomationStatus {
  if (!last) return "never";
  if (last.status !== "ok") return "error";
  const gapH = (now - new Date(last.started_at).getTime()) / 3_600_000;
  return gapH > (MAX_GAP_H[job] ?? 48) ? "stale" : "ok";
}

/** One short human line from a run's summary JSON, never the raw object. */
export function runNote(summary: unknown): string {
  if (!summary || typeof summary !== "object") return "";
  const s = summary as Record<string, unknown>;
  for (const k of ["stopped", "note", "reason", "error"]) if (typeof s[k] === "string" && s[k]) return String(s[k]).slice(0, 220);
  if (Array.isArray(s.sent)) return `${s.sent.length} sent`;
  return "";
}
