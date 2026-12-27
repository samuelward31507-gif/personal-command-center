"use client";

// Today's 5 money moves: the five numbers closest to cash, and the list behind each one.
import Link from "next/link";
import type { Shell } from "@/lib/shell-db";
import { heat, lasted } from "@/lib/mockup-views";
import { openInspector } from "../shell-data";
import { I, Pill, PLACE_NAME, Th } from "../pro";

export type MoveView = "opens" | "approvals" | "calls" | "funnel";
export const isMove = (v: string | null): v is MoveView => v === "opens" || v === "approvals" || v === "calls" || v === "funnel";
const ago = (iso: string) => { const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 1 ? "now" : m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; };
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

export function Moves({ d, view }: { d: Shell | null; view: MoveView | null }) {
  const y = d?.yesterday, c = d?.counts, n = (k: number | undefined, some: string, none: string) => k ? `${k} ${some}` : none;
  // The line under each number is short enough to never be cut off. Hovering shows the names.
  const cards = [
    { k: "opens", href: "/crm/needs-you?view=opens", label: "Mockup opens", n: c?.hot, say: n(c?.hot, c?.hot === 1 ? "hot open" : "hot opens", "None today"), who: d?.hot },
    { k: "approvals", href: "/crm/needs-you?view=approvals", label: "Approvals", n: c?.waiting, say: n(c?.waiting, "waiting", "All clear"), who: d && [...d.drafts, ...d.clientDrafts.map(x => ({ name: x.client }))] },
    { k: "calls", href: "/crm/needs-you?view=calls", label: "Late callbacks", n: c?.callbacks, say: n(c?.callbacks, "overdue", "All clear"), who: d?.callbacks },
    { k: "unread", href: "/crm/messages?view=unread", label: "Unread replies", n: c?.unread, say: n(c?.unread, "to answer", "All answered"), who: d?.unread },
    { k: "funnel", href: "/crm/needs-you?view=funnel", label: "Yesterday", n: y?.sent, unit: "sent", say: `${y?.replies ?? 0} replied`, who: undefined },
  ];
  return <section className="mv" aria-label="Today's 5 money moves" aria-busy={!d}><h2>Today&apos;s 5 Money Moves</h2><div>{cards.map(x => <Link key={x.k} href={x.href} title={x.who?.length ? x.who.map(w => w.name).join(", ") : undefined} className={(x.who?.length ? "is-hot" : "") + (view === x.k ? " is-on" : "")} aria-current={view === x.k ? "true" : undefined}><span>{x.label}</span><b>{d ? x.n : ""}{d && x.unit && <small>{x.unit}</small>}</b><em>{d ? x.say : ""}</em></Link>)}</div></section>;
}

const TITLE: Record<MoveView, string> = { opens: "Opened their mockup in the last 24 hours", approvals: "Waiting for your OK", calls: "Overdue callbacks", funnel: "Yesterday's funnel" };
/** The list behind one move. A row opens the drawer, so the list stays where it is. */
export function MoveList({ d, view }: { d: Shell | null; view: MoveView }) {
  if (!d) return <div aria-busy="true" />;
  const none = (t: string, href: string, go: string) => <p className="pin pnone">{t} <Link href={href}>{go}</Link></p>;
  return <><h2 className="pgh">{TITLE[view]}<Link className="pbt r" href="/crm/needs-you">Back to today</Link></h2>
    {view === "opens" && (d.hot.length ? d.hot.map(h => <button key={h.leadId} type="button" className="prow is-move" onClick={() => openInspector({ contact: h.contactId, lead: h.leadId, name: h.name, prep: true })}><Th name={h.name} cover={h.cover} /><b>{h.name}</b><Pill k="hot">{heat(h)}</Pill><span className="t">{[h.dwell ? `${lasted(h.dwell)} on the page` : "", h.scroll ? `scrolled ${h.scroll}%` : "", h.phone].filter(Boolean).join(", ")}</span><time>{ago(h.last)}</time></button>) : none("Nobody has opened a review link in the last day.", "/crm/referrals/mockups", "See your mockups"))}
    {view === "approvals" && (d.drafts.length + d.clientDrafts.length ? <>{d.drafts.map(m => <Link key={m.id} className="prow is-move" href={`/crm/messages?open=${encodeURIComponent(m.key)}`}><Th name={m.name} /><b>{m.name}</b><span className="k">{PLACE_NAME[m.channel] ?? "Message"}</span><span className="t">{m.body}</span><time>{ago(m.at)}</time></Link>)}{d.clientDrafts.map(m => <Link key={m.id} className="prow is-move" href="/crm/automations?view=blueprints"><Th name={m.client} /><b>{m.client}</b><span className="k">{m.flow}</span><span className="t">{m.body}</span><time>{ago(m.at)}</time></Link>)}</> : none("Nothing is waiting for you.", "/crm/messages", "Open messages"))}
    {view === "calls" && (d.callbacks.length ? d.callbacks.map(c => <button key={c.contactId} type="button" className="prow is-move" onClick={() => openInspector({ contact: c.contactId, name: c.name, prep: true })}><span className="pth is-ic"><I n="phone" /></span><b>{c.name}</b><Pill k="open">{c.days} {c.days === 1 ? "day" : "days"} late</Pill><span className="t">{c.phone || "No phone number"}</span><time>{new Date(c.due + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}</time></button>) : none("No callbacks are overdue.", "/crm/call", "Start calling"))}
    {view === "funnel" && <Funnel d={d} />}
  </>;
}
function Funnel({ d }: { d: Shell }) {
  const y = d.yesterday, steps: [string, number][] = [["Messages sent", y.sent], ["People who replied", y.replies], ["New mockup requests", y.mockups], ["Mockups opened", y.opened], ["Calls made", y.calls], ["Real conversations", y.talked], ["Signed", y.signed]], top = Math.max(1, ...steps.map(([, n]) => n));
  return <div className="mv-f">{steps.map(([k, n]) => <div key={k}><span>{k}</span><i style={{ width: `${Math.max(n ? 1.5 : 0, n / top * 100)}%` }} /><b>{n.toLocaleString("en-US")}</b></div>)}<p>{y.cash ? `${usd(y.cash)} came in.` : "No money came in."} <Link href="/crm/numbers">See every number</Link></p></div>;
}
