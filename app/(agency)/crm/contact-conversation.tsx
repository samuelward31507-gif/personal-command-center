"use client";

import { useState } from "react";

type Activity = { id: string; action: string; notes: string; outcome: string; occurred_at: string };
export type RecordBrief = {
  meeting: { title: string; starts_at: string } | null;
  reply: { notes: string; occurred_at: string } | null;
};

function describe(activity: Activity) {
  const { action, notes, outcome } = activity;
  const [first, ...rest] = (notes || "").split("\n");
  if (first.startsWith("Email reply:")) return { group: "Email", title: first.includes("(asked to stop)") ? "Requested no further emails" : "Email reply received", body: [first.slice(12), ...rest].join("\n"), icon: "↙" };
  if (first.startsWith("Email sent:") || first.startsWith("Email reply sent via Gmail")) {
    const reply = first.startsWith("Email reply sent");
    return { group: "Email", title: reply ? "Reply sent" : first.includes("intro ") ? "Introduction sent" : "Follow-up sent", body: reply ? rest.join("\n") : rest.filter(line => /^(Subject|From):/.test(line)).join("\n"), icon: "↗" };
  }
  if (/^Email (bounced|undeliverable):/.test(first)) return { group: "Email", title: "Email delivery issue", body: notes, icon: "!" };
  if (action === "outbound_call") return { group: "Calls", title: "Call · " + outcome.replaceAll("_"," "), body: notes, icon: "↗" };
  const label = action === "inbound_text" ? "Text received" : action === "outbound_text" ? "Text sent" : "Note";
  return { group: "Other", title: outcome && outcome !== "other" ? label + " · " + outcome.replaceAll("_", " ") : label, body: notes, icon: "·" };
}

export function RecordSummary({ brief }: { brief: RecordBrief }) {
  if (!brief.meeting && !brief.reply) return null;
  const starts = brief.meeting && new Date(brief.meeting.starts_at);
  return <section className="record-brief" aria-label="Conversation brief">
    {brief.meeting && starts && <div className="record-appointment">
      <time dateTime={brief.meeting.starts_at}><small>{starts.toLocaleDateString(undefined,{month:"short"})}</small><b>{starts.getDate()}</b></time>
      <div><small>Next meeting</small><h3>{brief.meeting.title}</h3><span>{starts.toLocaleString(undefined,{weekday:"long",hour:"numeric",minute:"2-digit",timeZoneName:"short"})}</span></div>
    </div>}
    {brief.reply && <div className="record-reply"><strong>Latest email reply</strong><time dateTime={brief.reply.occurred_at}>{new Date(brief.reply.occurred_at).toLocaleDateString(undefined,{month:"short",day:"numeric"})}</time><small>{brief.reply.notes.split("\n")[0].slice(12)}</small><p>{brief.reply.notes.split("\n").slice(1).join("\n")}</p></div>}
  </section>;
}

export function ConversationHistory({ activities }: { activities: Activity[] }) {
  const [group, setGroup] = useState("All");
  const items = activities.map(a => ({ ...a, ...describe(a) }));
  const visible = items.filter(a => group === "All" || a.group === group);
  return <section className="ct-sec record-history">
    <div className="record-section-head"><h3 className="u-h2">Conversation history</h3><span>{items.length}</span></div>
    {items.length > 0 && <div className="record-filters" aria-label="Filter contact activity" role="group">{["All","Email","Calls","Other"].map(key=><button key={key} type="button" aria-pressed={key===group} onClick={()=>setGroup(key)}>{key}</button>)}</div>}
    {visible.length ? <ol>{visible.map(a=><li key={a.id}>
      <i aria-hidden="true" data-group={a.group}>{a.icon}</i>
      <div><strong>{a.title}</strong><time dateTime={a.occurred_at}>{new Date(a.occurred_at).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}</time>{a.body && <p>{a.body}</p>}</div>
    </li>)}</ol> : <p className="u-note">{items.length ? "No entries in this view." : "No activity recorded yet."}</p>}
  </section>;
}
