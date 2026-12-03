"use client";

import Link from "next/link";
import "./section-tabs.css";

/**
 * Pages that belong together, shown as one place with tabs (Attio-style), so the sidebar stays short.
 * The first tab of each group is where its sidebar link goes. Paths match by prefix; the longest match wins.
 */
const GROUPS: { tabs: [label: string, href: string, also?: string[]][] }[] = [
  { tabs: [["Inbox", "/crm/mailbox", ["/crm/email"]], ["Channels", "/crm/outbound", ["/crm/linkedin", "/crm/outreach"]], ["Write a message", "/crm/outreach-desk"], ["Follow-ups", "/crm/relationships"]] },
  { tabs: [["Leads", "/crm"], ["Lead finder", "/crm/leads"], ["Research", "/crm/preparation", ["/crm/audit"]]] },
  { tabs: [["Clients", "/crm/client-success"], ["Delivery", "/crm/projects"], ["Reports", "/crm/reports"], ["Money", "/crm/finance"]] },
  { tabs: [["Analytics", "/crm/funnel", ["/crm/scoreboard"]], ["Content", "/crm/content", ["/crm/groups"]]] },
];

function matchLen(pathname: string, href: string): number {
  if (href === "/crm") return pathname === "/crm" ? 4 : -1;
  return pathname === href || pathname.startsWith(href + "/") ? href.length : -1;
}

export default function SectionTabs({ pathname }: { pathname: string }) {
  let best: { group: typeof GROUPS[number]; on: number; len: number } | null = null;
  for (const group of GROUPS) group.tabs.forEach(([, href, also], i) => {
    // "/crm/outreach-desk" must not count as "/crm/outreach", so prefixes only match at a path boundary.
    const len = Math.max(matchLen(pathname, href), ...(also ?? []).map(a => matchLen(pathname, a)));
    if (len > 0 && (!best || len > best.len)) best = { group, on: i, len };
  });
  if (!best) return null;
  const { group, on } = best as { group: typeof GROUPS[number]; on: number };
  // A deal or audit opened from a list keeps its own header; tabs show only on the list pages themselves.
  if (/^\/crm\/(deals|audits|client-success\/.+)/.test(pathname)) return null;
  return <nav className="crm-tabs" aria-label="Section">
    {group.tabs.map(([label, href], i) => <Link key={href} href={href} className={"crm-tab" + (i === on ? " is-on" : "")} aria-current={i === on ? "page" : undefined}>{label}</Link>)}
  </nav>;
}
