"use client";

import Link from "next/link";
import "./section-tabs.css";

/**
 * Pages that belong together, shown as one place with tabs (Attio-style), so the sidebar stays short.
 * The first tab of each group is where its sidebar link goes. Paths match by prefix; the longest match wins.
 */
const GROUPS: { tabs: [label: string, href: string, also?: string[]][] }[] = [
  // Dec 3: Prospects + Outreach are one place, "Leads". The sequence view comes first.
  { tabs: [["Sequence", "/crm/flow"], ["All prospects", "/crm"], ["Email drafts", "/crm/mailbox", ["/crm/email"]], ["Follow-ups", "/crm/relationships"], ["Find leads", "/crm/leads"], ["Research", "/crm/preparation", ["/crm/audit"]], ["Channels", "/crm/outbound", ["/crm/linkedin", "/crm/outreach"]], ["Write a message", "/crm/outreach-desk"]] },
  { tabs: [["Clients", "/crm/client-success"], ["Delivery", "/crm/projects"], ["Reports", "/crm/reports"]] },
  { tabs: [["Everything", "/crm/numbers"], ["Calls", "/crm/funnel", ["/crm/scoreboard"]], ["Content", "/crm/content", ["/crm/groups"]]] },
  // Dec 16: the website referral program (partner links, commissions) next to strategic business partners.
  { tabs: [["Referral partners", "/crm/referrals"], ["Mockups", "/crm/referrals/mockups"], ["Business partners", "/crm/partners"]] },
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
  if (/^\/crm\/(deals|audits|flow|client-success\/.+)/.test(pathname)) return null;
  return <nav className="crm-tabs" aria-label="Section">
    {group.tabs.map(([label, href], i) => <Link key={href} href={href} className={"crm-tab" + (i === on ? " is-on" : "")} aria-current={i === on ? "page" : undefined}>{label}</Link>)}
  </nav>;
}
