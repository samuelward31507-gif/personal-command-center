"use client";

// Today's 5 money moves: the five numbers closest to cash, and the list behind each one.
import Link from "next/link";
import type { Shell } from "@/lib/shell-db";
import { heat, lasted } from "@/lib/mockup-views";
import { openInspector } from "../shell-data";
import { I, PLACE_NAME, Th } from "../pro";

export type MoveView = "opens" | "approvals" | "calls" | "funnel";
export const isMove = (v: string | null): v is MoveView => v === "opens" || v === "approvals" || v === "calls" || v === "funnel";
const ago = (iso: string) => { const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 1 ? "now" : m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; };
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US"), more = (names: string[]) => names.length ? names[0] + (names.length > 1 ? ` and ${names.length - 1} more` : "") : "";

export function Moves({ d, view }: { d: Shell | null; view: MoveView | null }) {
  const y = d?.yesterday, hot = d?.hot[0];
  const cards = [
    { k: "opens", href: "/crm/needs-you?view=opens", label: "Mockup opens", n: d?.counts.hot, say: hot ? `${hot.name}: ${heat(hot).toLowerCase()}, ${ago(hot.last) === "now" ? "right now" : ago(hot.last) + " ago"}` : "Nobody in the last day", on: !!hot },
    { k: "approvals", href: "/crm/needs-you?view=approvals", label: "Approvals", n: d?.counts.approvals, say: d?.drafts.length ? more(d.drafts.map(x => x.name)) : "Nothing to approve", on: !!d?.drafts.length },
    { k: "calls", href: "/crm/needs-you?view=calls", label: "Late callbacks", n: d?.counts.callbacks, say: d?.callbacks.length ? more(d.callbacks.map(x => x.name)) : "All caught up", on: !!d?.callbacks.length },
    { k: "unread", href: "/crm/messages?view=unread", label: "Unread replies", n: d?.counts.unread, say: d?.unread.length ? more(d.unread.map(x => x.name)) : "Everyone's answered", on: !!d?.unread.length },
    { k: "funnel", href: "/crm/needs-you?view=funnel", label: "Yesterday", n: y ? y.sent : undefined, unit: "sent", say: y ? `${y.replies} replied, ${y.opened} opened, ${y.calls} called, ${y.signed} signed` : "", on: false },
  ];
  return <section className="mv" aria-label="Today's 5 money moves" aria-busy={!d}><h2>Today&apos;s 5 Money Moves</h2><div>{cards.map(c => <Link key={c.k} href={c.href} className={(c.on ? "is-hot" : "") + (view === c.k ? " is-on" : "")} aria-current={view === c.k ? "true" : undefined}><span>{c.label}</span><b>{d ? c.n : ""}{d && c.unit && <small>{c.unit}</small>}</b><em>{c.say}</em></Link>)}</div></section>;
}

const TITLE: Record<MoveView, string> = { opens: "Opened their mockup in the last 24 hours", approvals: "Waiting for your OK", calls: "Overdue callbacks", funnel: "Yesterday's funnel" };
/** The list behind one move. A row opens the drawer, so the list stays where it is. */
export function MoveList({ d, view }: { d: Shell | null; view: MoveView }) {
  if (!d) return <div aria-busy="true" />;
  const none = (t: string, href: string, go: string) => <p className="pin pnone">{t} <Link href={href}>{go}</Link></p>;
  return <><h2 className="pgh">{TITLE[view]}<Link className="pbt r" href="/crm/needs-you">Back to today</Link></h2>
    {view === "opens" && (d.hot.length ? d.hot.map(h => <button key={h.leadId} type="button" className="prow is-move" onClick={() => openInspector({ contact: h.contactId, lead: h.leadId, name: h.name, prep: true })}><Th name={h.name} cover={h.cover} /><b>{h.name}</b><span className="k">{heat(h)}</span><span className="t">{[h.dwell ? `${lasted(h.dwell)} on the page` : "", h.scroll ? `scrolled ${h.scroll}%` : "", h.phone].filter(Boolean).join(", ")}</span><time>{ago(h.last)}</time></button>) : none("Nobody has opened a review link in the last day.", "/crm/referrals/mockups", "See your mockups"))}
    {view === "approvals" && (d.drafts.length ? d.drafts.map(m => <Link key={m.id} className="prow is-move" href={`/crm/messages?open=${encodeURIComponent(m.key)}`}><Th name={m.name} /><b>{m.name}</b><span className="k">{PLACE_NAME[m.channel] ?? "Message"}</span><span className="t">{m.body}</span><time>{ago(m.at)}</time></Link>) : none("Nothing is waiting for you.", "/crm/messages", "Open messages"))}
    {view === "calls" && (d.callbacks.length ? d.callbacks.map(c => <button key={c.contactId} type="button" className="prow is-move" onClick={() => openInspector({ contact: c.contactId, name: c.name, prep: true })}><span className="pth is-ic"><I n="phone" /></span><b>{c.name}</b><span className="k">{c.days} {c.days === 1 ? "day" : "days"} late</span><span className="t">{c.phone || "No phone number"}</span><time>{new Date(c.due + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}</time></button>) : none("No callbacks are overdue.", "/crm/call", "Start calling"))}
    {view === "funnel" && <Funnel d={d} />}
  </>;
}
function Funnel({ d }: { d: Shell }) {
  const y = d.yesterday, steps: [string, number][] = [["Messages sent", y.sent], ["People who replied", y.replies], ["New mockup requests", y.mockups], ["Mockups opened", y.opened], ["Calls made", y.calls], ["Real conversations", y.talked], ["Signed", y.signed]], top = Math.max(1, ...steps.map(([, n]) => n));
  return <div className="mv-f">{steps.map(([k, n]) => <div key={k}><span>{k}</span><i style={{ width: `${Math.max(n ? 1.5 : 0, n / top * 100)}%` }} /><b>{n.toLocaleString("en-US")}</b></div>)}<p>{y.cash ? `${usd(y.cash)} came in.` : "No money came in."} <Link href="/crm/numbers">See every number</Link></p></div>;
}
