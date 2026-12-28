// The nine places Sam works, and what's inside each one. The first sidebar shows the places, the second shows what's in the one he's in.
export type Row = { label: string; href: string; count?: string; need?: boolean; icon?: string };
export type Place = { key: string; label: string; icon: string; href: string; also: string[]; badge?: string; groups: { title?: string; rows: Row[] }[] };

export const PLACES: Place[] = [
  { key: "today", label: "Today", icon: "today", href: "/crm/needs-you", also: ["/crm/tasks", "/crm/operations", "/crm/ask", "/crm/calendar", "/crm/run"], groups: [
    { rows: [{ label: "5 Money Moves", href: "/crm/needs-you", icon: "checks" }, { label: "Hot Mockup Opens", href: "/crm/needs-you?view=opens", count: "hot", need: true, icon: "fire" }, { label: "Approvals Waiting", href: "/crm/needs-you?view=approvals", count: "waiting", need: true, icon: "ok" }, { label: "Today's Calls", href: "/crm/needs-you?view=calls", count: "today", icon: "phone" }, { label: "Yesterday's Funnel", href: "/crm/needs-you?view=funnel", icon: "filter" }] },
    { title: "More", rows: [{ label: "Calendar", href: "/crm/calendar", count: "meetings", icon: "cal" }, { label: "Tasks", href: "/crm/tasks", icon: "task" }, { label: "Deadlines", href: "/crm/operations", icon: "due" }, { label: "Ask Cinder", href: "/crm/ask", icon: "ai" }] }] },
  { key: "messages", label: "Messages", icon: "chat", href: "/crm/messages", badge: "unread", also: ["/crm/mailbox", "/crm/email"], groups: [
    { rows: [{ label: "All Messages", href: "/crm/messages", count: "messages", icon: "chats" }, { label: "Unread", href: "/crm/messages?view=unread", count: "unread", need: true, icon: "unread" }, { label: "Approval Queue", href: "/crm/messages?view=approvals", count: "approvals", need: true, icon: "ok" }, { label: "Held by You", href: "/crm/messages?view=held", count: "held", icon: "held" }] },
    { title: "Channels", rows: [{ label: "Email", href: "/crm/messages?view=email", icon: "mail", count: "email" }, { label: "Instagram", href: "/crm/messages?view=instagram", icon: "instagram", count: "instagram" }, { label: "Facebook", href: "/crm/messages?view=facebook", icon: "facebook", count: "facebook" }, { label: "SMS", href: "/crm/messages?view=text", icon: "phone", count: "text" }] },
    { title: "Cold email", rows: [{ label: "Drafts", href: "/crm/mailbox", icon: "pen" }, { label: "Send a batch", href: "/crm/email", icon: "send" }] }] },
  { key: "deals", label: "Deals", icon: "deals", href: "/crm/pipeline", badge: "hot", also: ["/crm/deals", "/crm/client", "/crm/referrals", "/crm/proof"], groups: [
    { rows: [{ label: "All Deals", href: "/crm/pipeline", count: "deals", icon: "deals" }, { label: "Mockup Sent", href: "/crm/pipeline?view=sent", count: "dealsSent", icon: "send" }, { label: "Opened Hot", href: "/crm/pipeline?view=hot", count: "hot", need: true, icon: "fire" }, { label: "Sitting Too Long", href: "/crm/pipeline?view=slow", count: "slow", need: true, icon: "hour" }, { label: "Nurture / Resurface", href: "/crm/pipeline?view=nurture", count: "nurture", icon: "retry" }, { label: "Signed $0 Upfront", href: "/crm/pipeline?view=signed", count: "signed", icon: "write" }, { label: "Paid", href: "/crm/pipeline?view=paid", count: "paid", icon: "money" }, { label: "Lost", href: "/crm/pipeline?view=lost", count: "lost", icon: "lost" }] },
    { title: "More", rows: [{ label: "Automation Deals", href: "/crm/pipeline?view=automations", icon: "flow" }, { label: "Referral Partners", href: "/crm/referrals", icon: "deal" }, { label: "Proof Bank", href: "/crm/proof", icon: "star" }] }] },
  { key: "calls", label: "Companies", icon: "store", href: "/crm/call", also: ["/crm/practice", "/crm/leads", "/crm/preparation", "/crm/audit", "/crm/audits"], groups: [
    { rows: [{ label: "Call List", href: "/crm/call", count: "today", icon: "phone" }, { label: "Practice", href: "/crm/practice", icon: "learn" }] },
    { title: "Companies", rows: [{ label: "All Companies", href: "/crm", icon: "company" }, { label: "Call Today", href: "/crm?stage=call", icon: "cal" }, { label: "Replied", href: "/crm?stage=replied", icon: "chat" }, { label: "Not Started", href: "/crm?stage=new", icon: "clock" }] },
    { title: "More", rows: [{ label: "Find Leads", href: "/crm/leads", icon: "search2" }, { label: "Research", href: "/crm/preparation", icon: "find" }] }] },
  { key: "newsletter", label: "Newsletter", icon: "news", href: "/crm/newsletter", also: [], groups: [
    { rows: [{ label: "Issues", href: "/crm/newsletter", icon: "news" }, { label: "Subscribers", href: "/crm/newsletter?view=subscribers", icon: "people" }, { label: "Lists", href: "/crm/newsletter?view=lists", icon: "list" }, { label: "Drips", href: "/crm/newsletter?view=drips", icon: "drip" }, { label: "Analytics", href: "/crm/newsletter?view=analytics", icon: "line" }] }] },
  { key: "automations", label: "Automations", icon: "flow", href: "/crm/automations", badge: "flowAsks", also: ["/crm/sequences"], groups: [
    { rows: [{ label: "All", href: "/crm/automations", icon: "list" }, { label: "Active", href: "/crm/automations?view=active", icon: "play" }, { label: "Shadow", href: "/crm/automations?view=shadow", icon: "eye" }, { label: "Run History", href: "/crm/automations?view=history", icon: "clock" }] },
    { title: "Clients", rows: [{ label: "Blueprints", href: "/crm/automations?view=blueprints", count: "clientDrafts", need: true, icon: "cols" }] },
    { title: "More", rows: [{ label: "Sequences", href: "/crm/sequences", icon: "path" }, { label: "What Went Out", href: "/crm/sequences/sent", icon: "send" }] }] },
  { key: "clients", label: "Clients", icon: "clients", href: "/crm/client-success", badge: "changes", also: ["/crm/projects", "/crm/reports", "/crm/speed"], groups: [
    { rows: [{ label: "Client Success", href: "/crm/client-success", icon: "pulse" }, { label: "Onboarding", href: "/crm/client-success?view=onboarding", count: "onboarding", icon: "join" }, { label: "In Build", href: "/crm/client-success?view=build", count: "build", icon: "build" }, { label: "Live", href: "/crm/client-success?view=live", count: "live", icon: "globe" }, { label: "Change Requests", href: "/crm/client-success?view=changes", count: "changes", need: true, icon: "pen" }, { label: "Watchdog", href: "/crm/client-success?view=watchdog", count: "watchdog", icon: "shield" }, { label: "Churn Radar", href: "/crm/client-success?view=churn", count: "churn", icon: "gauge" }] },
    { title: "Automation clients", rows: [{ label: "All Clients", href: "/crm/client-success?view=all", icon: "clients" }, { label: "Delivery", href: "/crm/projects", icon: "truck" }, { label: "Monthly Reports", href: "/crm/reports", icon: "doc" }, { label: "Reply Speed", href: "/crm/speed", icon: "timer" }] }] },
  { key: "numbers", label: "Numbers", icon: "num", href: "/crm/numbers", also: ["/crm/funnels", "/crm/funnel", "/crm/content", "/crm/finance"], groups: [
    { rows: [{ label: "Everything", href: "/crm/numbers", icon: "num" }, { label: "Funnels", href: "/crm/funnels", icon: "filter" }, { label: "Money", href: "/crm/finance", icon: "money" }, { label: "Calls", href: "/crm/funnel", icon: "phone" }, { label: "Content", href: "/crm/content", icon: "photo" }, { label: "Automation P&L", href: "/crm/numbers/revenue", icon: "coins" }, { label: "Outreach Lab", href: "/crm/numbers/revenue?view=lab", icon: "lab" }] }] },
  { key: "bots", label: "Bots", icon: "bot", href: "/crm/bots", also: ["/crm/strategy"], groups: [
    { rows: [{ label: "Bots", href: "/crm/bots", icon: "bot" }, { label: "Memory", href: "/crm/strategy", icon: "brain" }] }] },
];
const under = (p: string, h: string) => h === "/crm" ? p === "/crm" : p === h || p.startsWith(h + "/");
/** Which place a page belongs to. The place's own address wins, then the longest match. */
export function placeOf(path: string): Place | null {
  if (path === "/crm") return PLACES.find(p => p.key === "calls")!;
  let best: Place | null = null, n = 0;
  for (const p of PLACES) for (const h of [p.href, ...p.also]) if (under(path, h) && h.length > n) { n = h.length; best = p; }
  return best;
}
/** The one row that's lit. A filter in the address has to match exactly; a plain row is lit when no other row fits better. */
export function rowOf(place: Place | null, path: string, query: URLSearchParams): string {
  const rows = place?.groups.flatMap(g => g.rows) ?? [];
  const exact = rows.find(r => { const [h, q] = r.href.split("?"); if (!q || h !== path) return false; const [k, v] = q.split("="); return query.get(k) === v; }); if (exact) return exact.href;
  return rows.filter(r => !r.href.includes("?") && under(path, r.href)).sort((a, b) => b.href.length - a.href.length)[0]?.href ?? "";
}
