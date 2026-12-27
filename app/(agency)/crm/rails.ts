// The ten places Sam works, and what's inside each one. The first sidebar shows the places, the second shows what's in the one he's in.
export type Row = { label: string; href: string; count?: string; need?: boolean };
export type Place = { key: string; label: string; icon: string; href: string; also: string[]; badge?: string; groups: { title?: string; rows: Row[] }[] };

export const PLACES: Place[] = [
  { key: "today", label: "Today", icon: "today", href: "/crm/needs-you", also: ["/crm/tasks", "/crm/operations", "/crm/ask", "/crm/calendar", "/crm/run"], groups: [
    { rows: [{ label: "5 Money Moves", href: "/crm/needs-you" }, { label: "Hot Mockup Opens", href: "/crm/needs-you?view=opens", count: "hot", need: true }, { label: "Approvals Waiting", href: "/crm/needs-you?view=approvals", count: "waiting", need: true }, { label: "Today's Calls", href: "/crm/needs-you?view=calls", count: "today" }, { label: "Yesterday's Funnel", href: "/crm/needs-you?view=funnel" }] },
    { title: "More", rows: [{ label: "Calendar", href: "/crm/calendar", count: "meetings" }, { label: "Tasks", href: "/crm/tasks" }, { label: "Problems", href: "/crm/operations" }, { label: "Ask Cinder", href: "/crm/ask" }] }] },
  { key: "messages", label: "Messages", icon: "chat", href: "/crm/messages", badge: "unread", also: ["/crm/mailbox", "/crm/email", "/crm/relationships", "/crm/outreach-desk"], groups: [
    { rows: [{ label: "All Messages", href: "/crm/messages", count: "messages" }, { label: "Unread", href: "/crm/messages?view=unread", count: "unread", need: true }, { label: "Approval Queue", href: "/crm/messages?view=approvals", count: "approvals", need: true }] },
    { title: "Channels", rows: [{ label: "Email", href: "/crm/messages?view=email", count: "email" }, { label: "Instagram", href: "/crm/messages?view=instagram", count: "instagram" }, { label: "Facebook", href: "/crm/messages?view=facebook", count: "facebook" }, { label: "SMS", href: "/crm/messages?view=text", count: "text" }] },
    { title: "More", rows: [{ label: "Held by Sam", href: "/crm/messages?view=held", count: "held" }, { label: "Email drafts", href: "/crm/mailbox" }, { label: "Follow-ups", href: "/crm/relationships" }, { label: "Write a message", href: "/crm/outreach-desk" }] }] },
  { key: "deals", label: "Deals", icon: "deals", href: "/crm/pipeline", also: ["/crm/deals", "/crm/client", "/crm/referrals", "/crm/partners"], groups: [
    { rows: [{ label: "All Deals", href: "/crm/pipeline", count: "deals" }, { label: "Mockup Sent", href: "/crm/pipeline?view=sent", count: "dealsSent" }, { label: "Opened Hot", href: "/crm/pipeline?view=hot", count: "hot", need: true }, { label: "Signed $0 Upfront", href: "/crm/pipeline?view=signed", count: "signed" }, { label: "Paid", href: "/crm/pipeline?view=paid", count: "paid" }, { label: "Lost", href: "/crm/pipeline?view=lost", count: "lost" }] },
    { title: "More", rows: [{ label: "Automation deals", href: "/crm/pipeline?view=automations" }, { label: "Referrals", href: "/crm/referrals" }, { label: "Partners", href: "/crm/partners" }] }] },
  { key: "calls", label: "Calls", icon: "phone", href: "/crm/call", also: ["/crm/practice", "/crm/leads", "/crm/preparation", "/crm/audit", "/crm/audits", "/crm/outbound", "/crm/outreach", "/crm/linkedin"], groups: [
    { rows: [{ label: "Call List", href: "/crm/call", count: "today" }, { label: "Practice", href: "/crm/practice" }, { label: "Call Report", href: "/crm/funnel" }] },
    { title: "Companies", rows: [{ label: "All companies", href: "/crm/flow" }, { label: "Call today", href: "/crm/flow?stage=call" }, { label: "Replied", href: "/crm/flow?stage=replied" }, { label: "Not started", href: "/crm/flow?stage=new" }, { label: "Full records", href: "/crm" }, { label: "Find leads", href: "/crm/leads" }, { label: "Research", href: "/crm/preparation" }, { label: "Channels", href: "/crm/outbound" }] }] },
  { key: "mockups", label: "Mockups", icon: "site", href: "/crm/referrals/mockups", badge: "hot", also: ["/crm/pipeline/compare", "/crm/proof"], groups: [
    { rows: [{ label: "All Mockups", href: "/crm/referrals/mockups" }, { label: "Opened in 24 Hours", href: "/crm/needs-you?view=opens", count: "hot", need: true }, { label: "Both Tracks", href: "/crm/pipeline/compare" }, { label: "Proof Bank", href: "/crm/proof" }] }] },
  { key: "newsletter", label: "Newsletter", icon: "news", href: "/crm/newsletter", also: [], groups: [
    { rows: [{ label: "Issues", href: "/crm/newsletter" }, { label: "Subscribers", href: "/crm/newsletter?view=subscribers" }, { label: "Lists", href: "/crm/newsletter?view=lists" }, { label: "Drips", href: "/crm/newsletter?view=drips" }, { label: "Analytics", href: "/crm/newsletter?view=analytics" }] }] },
  { key: "automations", label: "Automations", icon: "flow", href: "/crm/automations", also: ["/crm/sequences"], groups: [
    { rows: [{ label: "All", href: "/crm/automations" }, { label: "Active", href: "/crm/automations?view=active" }, { label: "Shadow", href: "/crm/automations?view=shadow" }, { label: "Run History", href: "/crm/automations?view=history" }] },
    { title: "Clients", rows: [{ label: "Blueprints", href: "/crm/automations?view=blueprints", count: "clientDrafts", need: true }] },
    { title: "More", rows: [{ label: "Sequences", href: "/crm/sequences" }] }] },
  { key: "clients", label: "Clients", icon: "clients", href: "/crm/client-success", badge: "changes", also: ["/crm/projects", "/crm/reports", "/crm/speed"], groups: [
    { rows: [{ label: "Client Success", href: "/crm/client-success" }, { label: "Onboarding", href: "/crm/client-success?view=onboarding", count: "onboarding" }, { label: "In Build", href: "/crm/client-success?view=build", count: "build" }, { label: "Live", href: "/crm/client-success?view=live", count: "live" }, { label: "Change Requests", href: "/crm/client-success?view=changes", count: "changes", need: true }, { label: "Watchdog", href: "/crm/client-success?view=watchdog", count: "watchdog" }, { label: "Churn Radar", href: "/crm/client-success?view=churn", count: "churn" }] },
    { title: "More", rows: [{ label: "All Clients", href: "/crm/client-success?view=all" }, { label: "Delivery", href: "/crm/projects" }, { label: "Reports", href: "/crm/reports" }, { label: "Speed", href: "/crm/speed" }] }] },
  { key: "numbers", label: "Numbers", icon: "num", href: "/crm/numbers", also: ["/crm/funnel", "/crm/scoreboard", "/crm/content", "/crm/groups", "/crm/finance"], groups: [
    { rows: [{ label: "Everything", href: "/crm/numbers" }, { label: "Automation P&L", href: "/crm/numbers/revenue" }, { label: "Outreach Lab", href: "/crm/numbers/revenue?view=lab" }, { label: "Money", href: "/crm/finance" }, { label: "Calls", href: "/crm/funnel" }, { label: "Content", href: "/crm/content" }, { label: "Scoreboard", href: "/crm/scoreboard" }] }] },
  { key: "bots", label: "Bots", icon: "bot", href: "/crm/bots", also: ["/crm/workforce", "/crm/intelligence", "/crm/strategy"], groups: [
    { rows: [{ label: "Bots", href: "/crm/bots" }, { label: "AI Team", href: "/crm/workforce" }, { label: "Signals", href: "/crm/intelligence" }, { label: "Memory", href: "/crm/strategy" }] }] },
];
const under = (p: string, h: string) => h === "/crm" ? p === "/crm" : p === h || p.startsWith(h + "/");
/** Which place a page belongs to. The place's own address wins, then the longest match. */
export function placeOf(path: string): Place | null {
  if (path === "/crm") return PLACES.find(p => p.key === "calls")!;
  if (under(path, "/crm/flow")) return PLACES.find(p => p.key === "calls")!;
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
