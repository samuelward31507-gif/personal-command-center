"use client";

import { Suspense, ViewTransition } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import CinderSidebar from "../cinder-sidebar";
import BookingAlerts from "./booking-alerts";
import SectionTabs from "./section-tabs";
import Inspector from "./inspector";
import "./workspace-theme.css";
import "./dark-shell.css";
import "./stage.css";
import "./system.css";
import "./pro.css";
import "./rails.css";
import "./craft.css";

function pageTitle(pathname: string, view: string) {
  if (pathname.startsWith("/crm/leads")) return "Lead finder";
  if (pathname.startsWith("/crm/audits")) return "Audit report";
  if (pathname.startsWith("/crm/audit")) return "Business audit";
  if (pathname.startsWith("/crm/messages")) return "Messages";
  if (pathname.startsWith("/crm/numbers")) return "Numbers";
  if (pathname.startsWith("/crm/bots")) return "Bots";
  if (pathname.startsWith("/crm/calendar")) return "Calendar";
  if (pathname.startsWith("/crm/ask")) return "Ask Cinder";
  if (pathname.startsWith("/crm/needs-you")) return "Today";
  if (pathname.startsWith("/crm/hq")) return "HQ";
  if (pathname.startsWith("/crm/newsletter")) return "Newsletter";
  if (pathname.startsWith("/crm/automations")) return "Automations";
  if (pathname.startsWith("/crm/call")) return "Call";
  if (pathname.startsWith("/crm/outbound")) return "Outbound";
  if (pathname.startsWith("/crm/mailbox")) return "Email drafts";
  if (pathname.startsWith("/crm/email")) return "Email";
  if (pathname.startsWith("/crm/linkedin")) return "LinkedIn";
  if (pathname.startsWith("/crm/content")) return "Content";
  if (pathname.startsWith("/crm/practice")) return "Practice";
  if (pathname.startsWith("/crm/scoreboard") || pathname.startsWith("/crm/funnel")) return "Numbers";
  if (pathname.startsWith("/crm/tasks")) return "Tasks";
  if (pathname.startsWith("/crm/projects")) return "Delivery";
  if (pathname.startsWith("/crm/client-success")) return "Clients";
  if (pathname.startsWith("/crm/reports")) return "Client reports";
  if (pathname.startsWith("/crm/finance")) return "Money";
  if (pathname.startsWith("/crm/referrals/mockups")) return "Mockups";
  if (pathname.startsWith("/crm/referrals")) return "Referral program";
  if (pathname.startsWith("/crm/partners")) return "Business partners";
  if (pathname.startsWith("/crm/pipeline")) return "Deals";
  if (pathname.startsWith("/crm/deals")) return "Deal";
  if (pathname.startsWith("/crm/relationships")) return "Relationships";
  if (pathname === "/crm/outreach-desk") return "Outreach desk";
  if (pathname.startsWith("/crm/outreach")) return "Outreach";
  if (pathname.startsWith("/crm/preparation")) return "Research";
  if (pathname.startsWith("/crm/workforce") || view === "workforce") return "AI team";
  if (pathname.startsWith("/crm/intelligence") || view === "intelligence") return "Signals";
  if (pathname.startsWith("/crm/strategy") || view === "strategy") return "Strategy & memory";
  if (pathname.startsWith("/crm/speed")) return "Speed";
  if (pathname.startsWith("/crm/settings") || view === "settings") return "Settings";
  if (view === "schedule") return "My day";
  if (view === "needs-you") return "Today";
  if (pathname === "/crm") return "Prospects";
  return "Home";
}

function CrmLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const view = searchParams.get("view") || "";
  const title = pageTitle(pathname, view);
  return (
    <div className="app-shell crm-app-shell">
      <CinderSidebar activeKey={view} mode="crm" pathname={pathname} />
      <div className="px-main"><section className="main-panel crm-shell-main">
        <header className="topbar">
          <div className="breadcrumbs"><strong>{title}</strong></div>
          
        </header>
        <SectionTabs pathname={pathname} />
        <ViewTransition key={pathname} enter={{ "leave-hq": "none", tab: "none", default: "page" }} exit={{ "leave-hq": "none", tab: "none", default: "page" }} default="none"><div className="px-page">{children}</div></ViewTransition>
      </section></div>
      <Inspector />
      <BookingAlerts />
    </div>
  );
}


export default function CrmShell({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="crm-cold" aria-busy="true"><i /></div>}><CrmLayoutContent>{children}</CrmLayoutContent></Suspense>;
}
