"use client";

import type { ReactNode } from "react";
import { autoOn } from "@/lib/automation-catalog";
import { Icon, fmtPhone, type Api } from "./parts";
import type { Data } from "./types";
import { WebsiteLinks } from "./website-links";
import { readNiche } from "@/lib/niche";

type Setup = Record<string, string>;
type Status = { label: string; tone?: "ready" | "attention" };
export type ConnectionSettings = "connections" | "tools";

export function setupConnectionStatus(data: Data, setup: Setup) {
  const replyReady = data.replyProvider === "external" || data.replyProvider === "anthropic";
  const approved = setup.a2p_status === "Approved";
  const answering = setup.agent_paused !== "yes" && autoOn(setup, "answering");
  const failedForm = data.failed?.includes("connections");
  const websiteReceived = data.wires?.sources.some(row => ["web form", "zapier"].includes(row.source) && row.last);
  const website: Status = failedForm ? { label: "Status unavailable", tone: "attention" }
    : websiteReceived ? { label: "Receiving leads", tone: "ready" } : { label: "Awaiting first lead" };
  const replies: Status = !data.number ? { label: "Needs a texting number" }
    : setup.a2p_status === "Rejected" ? { label: "Registration needs attention", tone: "attention" }
    : !approved ? { label: "Carrier approval needed" }
    : !answering ? { label: "Automatic replies paused" }
    : !replyReady ? { label: "Reply provider needed" } : { label: "Ready for automatic replies", tone: "ready" };
  const calendar: Status = data.calendar.connected ? { label: "Connected", tone: "ready" }
    : data.calendar.available ? { label: "Optional" } : { label: "Manual scheduling" };
  return { website, replies, calendar };
}

function Connection({ name, icon, status, open, children }: { name: string; icon: string; status: Status; open?: boolean; children: ReactNode }) {
  return <details className="ob-connection" open={open || undefined}>
    <summary>
      <span className="ob-connection-icon"><Icon name={icon} size={17} /></span>
      <h2>{name}</h2>
      <span className={"ob-status" + (status.tone ? " " + status.tone : "")}>{status.label}</span>
      <Icon name="down" size={16} />
    </summary>
    <div className="ob-connection-body">{children}</div>
  </details>;
}

export function SetupConnections({ data, setup, project, demo, api, busy, onSetting, onChange }: {
  data: Data; setup: Setup; project: string; demo: boolean; api: Api; busy: boolean;
  onSetting: (destination: ConnectionSettings) => void; onChange: (field: string, value: string) => void;
}) {
  const status = setupConnectionStatus(data, setup);
  const sources = (setup.lead_sources || "").split(",").map(source => source.trim());
  const otherSources = sources.filter(source => !!source && !["Website form", "Phone calls", "Referrals"].includes(source));
  const speed = setup.priority === "speed";
  const websiteSuggested = speed || sources.includes("Website form") || !!setup.website;
  const moreStatus = { label: otherSources.length ? otherSources.length + " selected" : "Optional" };
  const tools = [{ name: "Jobber", integration: data.jobber }, { name: "QuickBooks", integration: data.quickbooks }]
    .filter(({ integration }) => integration?.available || integration?.connected);
  const toolsConnected = tools.filter(({ integration }) => integration?.connected).length + Number(setup.has_webhook === "yes");
  const settingsButton = (label: string, destination: ConnectionSettings) =>
    <button type="button" className="btn" disabled={busy} onClick={() => onSetting(destination)}>{label}</button>;

  return <div className="ob-connections">
    <Connection name="Website and quote requests" icon="link" status={status.website} open={websiteSuggested}>
      <p>Add Cinder’s quote or booking link to your site, or keep your existing form. New inquiries land in Inbox.</p>
      <WebsiteLinks project={project} origin={data.origin} websiteKey={data.key} demo={demo} bookingEnabled={setup.booking_page !== "no"} estimates={readNiche(setup).key === "trades"} api={api} showFormSetup />
    </Connection>

    <Connection name="Speed to lead" icon="chat" status={status.replies} open={speed || sources.includes("Phone calls")}>
      <p>{data.number ? <>Business texting number <strong>{fmtPhone(data.number)}</strong></> : "Cinder needs a business texting number and carrier approval before it can reply by text."}</p>
      <p>New leads still reach Inbox while automatic replies are being set up. You can reply manually using your existing channels.</p>
      {settingsButton("Open texting and reply settings", "tools")}
    </Connection>

    <Connection name="Booking and calendar" icon="cal" status={status.calendar} open={setup.priority === "calendar"}>
      <p>{data.calendar.connected ? <>Estimate booking uses {data.calendar.email || "your Google Calendar"}.</> : "Connect Google Calendar to offer available times. You can also take estimate requests and schedule them yourself."}</p>
      {!data.calendar.connected && data.calendar.available && data.calendar.connectUrl && !demo && <a className="btn" href={data.calendar.connectUrl} target="_blank" rel="noreferrer">Connect Google Calendar <Icon name="expand" size={13} /></a>}
      {!data.calendar.connected && !data.calendar.available && <p className="fine">A calendar connection is unavailable for this workspace right now.</p>}
    </Connection>

    <Connection name="Other lead sources" icon="send" status={moreStatus} open={otherSources.length > 0}>
      {otherSources.length > 0 && <p><strong>{otherSources.join(", ")}</strong></p>}
      <p>Get setup links for Facebook and Google ads, lead sites, website chat, and forwarded lead emails.</p>
      {data.mail?.address && <label className="field"><span>Lead forwarding address</span><input readOnly value={data.mail.address} onFocus={e => e.target.select()} /></label>}
      {settingsButton("Open lead connections", "connections")}
    </Connection>

    <Connection name="Customer portal and billing" icon="invoice" status={{ label: setup.pay_link ? "Payment link added" : "Optional", tone: setup.pay_link ? "ready" : undefined }} open={setup.priority === "quotes"}>
      <p>Each customer record has a private portal for quotes, invoices, upcoming visits, and completed work.</p>
      <div><a className="btn" href="/p/example" target="_blank" rel="noreferrer">Preview a customer portal <Icon name="expand" size={13} /></a></div>
      <label className="field"><span>Invoice payment link <em>optional</em></span><input inputMode="url" value={setup.pay_link || ""} onChange={e => onChange("pay_link", e.target.value)} placeholder="Your checkout link" /></label>
      <div className="ob-fields">
        <label className="field"><span>Sales tax %</span><input inputMode="decimal" value={setup.tax_rate || ""} onChange={e => onChange("tax_rate", e.target.value)} placeholder="0" /></label>
        <label className="field"><span>Invoice due</span><select className="input" value={setup.invoice_days || ""} onChange={e => onChange("invoice_days", e.target.value)}><option value="">Workspace default</option>{[0, 7, 14, 30].map(days => <option value={days} key={days}>{days ? days + " days" : "On receipt"}</option>)}</select></label>
      </div>
      <label className="field"><span>Google review link <em>optional</em></span><input inputMode="url" value={setup.review_link || ""} onChange={e => onChange("review_link", e.target.value)} placeholder="https://…" /></label>
    </Connection>

    <Connection name="Other tools and integrations" icon="gear" status={toolsConnected ? { label: toolsConnected + " connected", tone: "ready" } : { label: "Optional" }} open={setup.software === "Jobber"}>
      {tools.map(({ name, integration }) => integration && <div key={name} className="ob-tool-row">
        <b>{name}</b>
        {integration.connected ? <span className="ob-status ready">Connected</span> : !demo && integration.connectUrl && <a className="btn" href={integration.connectUrl} target="_blank" rel="noreferrer">Connect {name} <Icon name="expand" size={13} /></a>}
      </div>)}
      <p>Manage device notifications and the connections for your workspace, including events sent to your own tools.</p>
      {settingsButton("Open tools and integrations", "tools")}
    </Connection>
  </div>;
}
