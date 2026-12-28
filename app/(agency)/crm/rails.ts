// The nine places Sam works, and what's inside each one. The first sidebar shows the places, the second shows what's in the one he's in.
export type Row = { label: string; href: string; count?: string; need?: boolean; icon?: string };
export type Place = { key: string; label: string; icon: string; href: string; also: string[]; badge?: string; groups: { title?: string; rows: Row[] }[] };

export const PLACES: Place[] = [
  { key: "today", label: "Today", icon: "today", href: "/crm/needs-you", also: ["/crm/tasks", "/crm/operations", "/crm/ask", "/crm/calendar", "/crm/run"], groups: [
    { rows: [{ label: "5 Money Moves", href: "/crm/needs-you" }, { label: "Hot Mockup Opens", href: "/crm/needs-you?view=opens", count: "hot", need: true }, { label: "Approvals Waiting", href: "/crm/needs-you?view=approvals", count: "waiting", need: true }, { label: "Today's Calls", href: "/crm/needs-you?view=calls", count: "today" }, { label: "Yesterday's Funnel", href: "/crm/needs-you?view=funnel" }] },
    { title: "More", rows: [{ label: "Calendar", href: "/crm/calendar", count: "meetings" }, { label: "Tasks", href: "/crm/tasks" }, { label: "Deadlines", href: "/crm/operations" }, { label: "Ask Cinder", href: "/crm/ask" }] }] },
  { key: "messages", label: "Messages", icon: "chat", href: "/crm/messages", badge: "unread", also: ["/crm/mailbox", "/crm/email"], groups: [
    { rows: [{ label: "All Messages", href: "/crm/messages", count: "messages" }, { label: "Unread", href: "/crm/messages?view=unread", count: "unread", need: true }, { label: "Approval Queue", href: "/crm/messages?view=approvals", count: "approvals", need: true }, { label: "Held by You", href: "/crm/messages?view=held", count: "held" }] },
    { title: "Channels", rows: [{ label: "Email", href: "/crm/messages?view=email", icon: "mail", count: "email" }, { label: "Instagram", href: "/crm/messages?view=instagram", icon: "instagram", count: "instagram" }, { label: "Facebook", href: "/crm/messages?view=facebook", icon: "facebook", count: "facebook" }, { label: "SMS", href: "/crm/messages?view=text", icon: "phone", count: "text" }] },
    { title: "Cold email", rows: [{ label: "Drafts", href: "/crm/mailbox" }, { label: "Send a batch", href: "/crm/email" }] }] },
  { key: "deals", label: "Deals", icon: "deals", href: "/crm/pipeline", badge: "hot", also: ["/crm/deals", "/crm/client", "/crm/referrals", "/crm/proof"], groups: [
    { rows: [{ label: "All Deals", href: "/crm/pipeline", count: "deals" }, { label: "Mockup Sent", href: "/crm/pipeline?view=sent", count: "dealsSent" }, { label: "Opened Hot", href: "/crm/pipeline?view=hot", count: "hot", need: true }, { label: "Sitting Too Long", href: "/crm/pipeline?view=slow", count: "slow", need: true }, { label: "Nurture / Resurface", href: "/crm/pipeline?view=nurture", count: "nurture" }, { label: "Signed $0 Upfront", href: "/crm/pipeline?view=signed", count: "signed" }, { label: "Paid", href: "/crm/pipeline?view=paid", count: "paid" }, { label: "Lost", href: "/crm/pipeline?view=lost", count: "lost" }] },
    { title: "More", rows: [{ label: "Automation Deals", href: "/crm/pipeline?view=automations" }, { label: "Referral Partners", href: "/crm/referrals" }, { label: "Proof Bank", href: "/crm/proof" }] }] },
  { key: "calls", label: "Companies", icon: "store", href: "/crm/call", also: ["/crm/practice", "/crm/leads", "/crm/preparation", "/crm/audit", "/crm/audits"], groups: [
    { rows: [{ label: "Call List", href: "/crm/call", count: "today" }, { label: "Practice", href: "/crm/practice" }] },
    { title: "Companies", rows: [{ label: "All Companies", href: "/crm" }, { label: "Call Today", href: "/crm?stage=call" }, { label: "Replied", href: "/crm?stage=replied" }, { label: "Not Started", href: "/crm?stage=new" }] },
    { title: "More", rows: [{ label: "Find Leads", href: "/crm/leads" }, { label: "Research", href: "/crm/preparation" }] }] },
  { key: "newsletter", label: "Newsletter", icon: "news", href: "/crm/newsletter", also: [], groups: [
    { rows: [{ label: "Issues", href: "/crm/newsletter" }, { label: "Subscribers", href: "/crm/newsletter?view=subscribers" }, { label: "Lists", href: "/crm/newsletter?view=lists" }, { label: "Drips", href: "/crm/newsletter?view=drips" }, { label: "Analytics", href: "/crm/newsletter?view=analytics" }] }] },
  { key: "automations", label: "Automations", icon: "flow", href: "/crm/automations", badge: "flowAsks", also: ["/crm/sequences"], groups: [
    { rows: [{ label: "All", href: "/crm/automations" }, { label: "Active", href: "/crm/automations?view=active" }, { label: "Shadow", href: "/crm/automations?view=shadow" }, { label: "Run History", href: "/crm/automations?view=history" }] },
    { title: "Clients", rows: [{ label: "Blueprints", href: "/crm/automations?view=blueprints", count: "clientDrafts", need: true }] },
    { title: "More", rows: [{ label: "Sequences", href: "/crm/sequences" }, { label: "What Went Out", href: "/crm/sequences/sent" }] }] },
  { key: "clients", label: "Clients", icon: "clients", href: "/crm/client-success", badge: "changes", also: ["/crm/projects", "/crm/reports", "/crm/speed"], groups: [
    { rows: [{ label: "Client Success", href: "/crm/client-success" }, { label: "Onboarding", href: "/crm/client-success?view=onboarding", count: "onboarding" }, { label: "In Build", href: "/crm/client-success?view=build", count: "build" }, { label: "Live", href: "/crm/client-success?view=live", count: "live" }, { label: "Change Requests", href: "/crm/client-success?view=changes", count: "changes", need: true }, { label: "Watchdog", href: "/crm/client-success?view=watchdog", count: "watchdog" }, { label: "Churn Radar", href: "/crm/client-success?view=churn", count: "churn" }] },
    { title: "Automation clients", rows: [{ label: "All Clients", href: "/crm/client-success?view=all" }, { label: "Delivery", href: "/crm/projects" }, { label: "Monthly Reports", href: "/crm/reports" }, { label: "Reply Speed", href: "/crm/speed" }] }] },
  { key: "numbers", label: "Numbers", icon: "num", href: "/crm/numbers", also: ["/crm/funnels", "/crm/funnel", "/crm/content", "/crm/finance"], groups: [
    { rows: [{ label: "Everything", href: "/crm/numbers" }, { label: "Funnels", href: "/crm/funnels" }, { label: "Money", href: "/crm/finance" }, { label: "Calls", href: "/crm/funnel" }, { label: "Content", href: "/crm/content" }, { label: "Automation P&L", href: "/crm/numbers/revenue" }, { label: "Outreach Lab", href: "/crm/numbers/revenue?view=lab" }] }] },
  { key: "bots", label: "Bots", icon: "bot", href: "/crm/bots", also: ["/crm/strategy"], groups: [
    { rows: [{ label: "Bots", href: "/crm/bots" }, { label: "Memory", href: "/crm/strategy" }] }] },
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
