// Business alerts for Today: the operations things that need you, ranked. Pure: no I/O.

export type ApprovalReview = { client: string; projectId: string; notes: { label: string; note: string; key?: string; body?: string }[] };
export type OpsAlert = { level: "urgent" | "soon" | "info"; kind: string; text: string; href: string; review?: ApprovalReview };
export type AlertInput = {
  today: string;
  accountReviews?: { accountId: string; client: string; dueDate: string }[];
  invoiceFollowUps?: { id: string; client: string; action: string; amount: string }[];
  kickoffActions?: { dealId: string; client: string; projectReady: boolean; checklistDate: string | null }[];
  deliveryMilestones?: { milestoneId: string; projectId: string; client: string; title: string; dueDate: string | null; blocked: boolean }[];
  quoteActions?: { dealId: string; client: string; dueDate: string; accepted: boolean; agreementSent?: boolean }[];
  unansweredMessages?: { projectId: string; client: string; count: number; owner?: string }[];
  reportOpens: { contactId: string; company: string; views: number; lastViewedAt: string; touchedSince: boolean }[];
  clocks: { projectId: string; client: string; state: string; label: string }[];
  compliance: { title: string; state: string; dueDate: string | null }[];
  reportsDue: { projectId: string; client: string; period: string }[];
  approvals: { projectId: string; client: string; changes: number; notes?: ApprovalReview["notes"]; allApproved: boolean; sentAt: string | null }[];
  upsells: { projectId: string; client: string; daysLive: number }[];
  unbilled: { client: string }[];
};

const daysAgo = (today: string, iso: string) => Math.round((Date.parse(today + "T12:00:00Z") - Date.parse(iso.slice(0, 10) + "T12:00:00Z")) / 86_400_000);

export function buildOpsAlerts(i: AlertInput): OpsAlert[] {
  const out: OpsAlert[] = [];
  for (const review of i.accountReviews ?? []) {
    if (review.dueDate > i.today) continue;
    const late = review.dueDate < i.today;
    out.push({
      level: late ? "urgent" : "soon",
      kind: "account_review",
      text: `Client check-in · ${review.client} · ${late ? `due ${review.dueDate}` : "due today"}`,
      href: `/crm/client-success#review-${review.accountId}`,
    });
  }
  for (const invoice of i.invoiceFollowUps ?? []) {
    out.push({
      level: "urgent",
      kind: "invoice_overdue",
      text: `${invoice.action} · ${invoice.client} · ${invoice.amount} overdue`,
      href: `/crm/finance#invoice-${invoice.id}`,
    });
  }
  for (const kickoff of i.kickoffActions ?? []) {
    if (kickoff.projectReady && kickoff.checklistDate && daysAgo(i.today, kickoff.checklistDate) < 2) continue;
    const action = !kickoff.projectReady ? "Retry onboarding" : kickoff.checklistDate ? "Follow up on kickoff" : "Create kickoff checklist";
    out.push({
      level: kickoff.projectReady ? "soon" : "urgent",
      kind: "kickoff",
      text: `${action} · ${kickoff.client}`,
      href: `/crm/deals/${kickoff.dealId}#kickoff`,
    });
  }
  for (const milestone of i.deliveryMilestones ?? []) {
    out.push({
      level: milestone.blocked || (milestone.dueDate && milestone.dueDate <= i.today) ? "urgent" : "soon",
      kind: milestone.blocked ? "delivery_blocker" : "scope_change",
      text: `${milestone.client} · ${milestone.title}${milestone.dueDate ? ` · due ${milestone.dueDate}` : ""}`,
      href: `/crm/client-success/${milestone.projectId}#milestone-${milestone.milestoneId}`,
    });
  }
  for (const quote of i.quoteActions ?? []) {
    if (quote.dueDate > i.today) continue;
    out.push({
      level: quote.dueDate < i.today ? "urgent" : "soon",
      kind: "quote_follow_up",
      text: `${quote.agreementSent ? "Follow up on the agreement" : quote.accepted ? "Send the agreement" : "Follow up on the quote"} · ${quote.client}`,
      href: `/crm/deals/${quote.dealId}#${quote.accepted || quote.agreementSent ? "agreement" : "proposal"}`,
    });
  }
  for (const thread of i.unansweredMessages ?? []) {
    out.push({
      level: "soon",
      kind: "client_message",
      text: `${thread.client} · ${thread.count} client message${thread.count === 1 ? "" : "s"} awaiting reply${thread.owner ? ` · ${thread.owner}` : ""}`,
      href: `/crm/client-success/${thread.projectId}#client-messages`,
    });
  }
  for (const c of i.clocks) {
    if (c.state === "overdue") out.push({ level: "urgent", kind: "guarantee", text: `${c.client}: ${c.label}. The setup-fee refund is at stake.`, href: `/crm/client-success/${c.projectId}` });
    else if (c.state === "at_risk") out.push({ level: "urgent", kind: "guarantee", text: `${c.client}: go-live guarantee at risk (${c.label}).`, href: `/crm/client-success/${c.projectId}` });
    else if (c.state === "watch") out.push({ level: "soon", kind: "guarantee", text: `${c.client}: ${c.label} on the go-live guarantee.`, href: `/crm/client-success/${c.projectId}` });
  }
  for (const a of i.approvals) {
    if (a.changes > 0) out.push({ level: "urgent", kind: "approval", review: { client: a.client, projectId: a.projectId, notes: a.notes ?? [] }, text: `${a.client} asked for ${a.changes} message change${a.changes === 1 ? "" : "s"}.`, href: `/crm/client-success/${a.projectId}` });
    else if (!a.allApproved && a.sentAt && daysAgo(i.today, a.sentAt) >= 2) out.push({ level: "soon", kind: "approval", review: { client: a.client, projectId: a.projectId, notes: a.notes ?? [] }, text: `${a.client} hasn't approved their messages (sent ${daysAgo(i.today, a.sentAt)} days ago). Nudge them.`, href: `/crm/client-success/${a.projectId}` });
  }
  for (const c of i.compliance) {
    if (c.state === "overdue") out.push({ level: "urgent", kind: "compliance", text: `Overdue: ${c.title}.`, href: "/crm/operations" });
    else if (c.state === "due_soon") out.push({ level: "soon", kind: "compliance", text: `${c.title} due ${c.dueDate}.`, href: "/crm/operations" });
  }
  for (const u of i.unbilled) out.push({ level: "soon", kind: "billing", text: `${u.client}'s retainer isn't billed this month.`, href: "/crm/finance" });
  for (const r of i.reportsDue) out.push({ level: "soon", kind: "report", text: `Send ${r.client} their ${r.period} report.`, href: `/crm/reports?project=${r.projectId}` });
  for (const o of i.reportOpens) {
    if (o.touchedSince) continue;
    const d = daysAgo(i.today, o.lastViewedAt);
    if (d <= 7) out.push({ level: d <= 1 ? "urgent" : "soon", kind: "report_open", text: `${o.company} opened your report${o.views > 1 ? ` ${o.views} times` : ""}${d === 0 ? " today" : d === 1 ? " yesterday" : ` ${d} days ago`}. Follow up while it's fresh.`, href: `/crm?contact=${o.contactId}` });
  }
  for (const u of i.upsells) {
    if (u.daysLive >= 45 && u.daysLive <= 75) out.push({ level: "info", kind: "upsell", text: `${u.client} has been live ${u.daysLive} days: good time to offer the next add-on.`, href: `/crm/client-success/${u.projectId}` });
  }
  const order = { urgent: 0, soon: 1, info: 2 };
  return out.sort((a, b) => order[a.level] - order[b.level]);
}
