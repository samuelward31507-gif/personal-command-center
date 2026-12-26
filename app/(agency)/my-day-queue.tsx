"use client";

import { useCallback, useEffect, useState } from "react";
import { CALL_OUTCOMES, OUTCOME_LABELS, type CallOutcome } from "@/lib/call-outcomes";
import type { QueueItem, QueueGroup, QueueStatus } from "@/lib/my-day";
import SuggestedDeal, { type SuggestedDealData } from "./suggested-deal";
import { quickActions } from "@/lib/crm-ux";

const STATUS: Record<QueueStatus, { label: string; color: string }> = {
  overdue: { label: "Overdue", color: "light-dark(#9e1a1a, #ec8d8d)" },
  blocked: { label: "Blocked", color: "light-dark(#2a2d32, #f1f1f3)" },
  today: { label: "Today", color: "light-dark(#353a41, #d6d6db)" },
  upcoming: { label: "Upcoming", color: "light-dark(#697381, #a6a6ae)" },
};

function localKey(d: Date) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function tomorrowAt9(): { iso: string; day: string } {
  const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0);
  return { iso: d.toISOString(), day: localKey(d) };
}

const ROW: React.CSSProperties = { background: "light-dark(#ffffff, #131314)", border: "1px solid light-dark(#e7e7e4, #242427)", borderRadius: 12, padding: "14px 16px" };
const PILL: React.CSSProperties = { flex: "0 0 auto", minWidth: 74, textAlign: "center", fontSize: 11, fontWeight: 700, letterSpacing: .4, border: "1px solid", borderRadius: 999, padding: "4px 10px", marginTop: 1 };
const BTN: React.CSSProperties = { display: "inline-flex", alignItems: "center", border: "1px solid light-dark(#dcddda, #33333a)", background: "light-dark(#dcddda, #33333a)", color: "light-dark(#1f2125, #f1f1f3)", borderRadius: 8, padding: "7px 12px", fontSize: 12.5, fontWeight: 600, cursor: "pointer", lineHeight: 1.2 };
const BTN_PRIMARY: React.CSSProperties = { ...BTN, background: "light-dark(#121417, #f1f1f3)", color: "light-dark(#ffffff, #111112)", borderColor: "light-dark(#121417, #f1f1f3)" };
const SALES: QueueGroup[] = ["revenue", "prospects", "meetings", "deals"];
const chip = (on: boolean): React.CSSProperties => ({ display: "inline-flex", alignItems: "center", gap: 6, border: "1px solid " + (on ? "#121417" : "#dcddda"), background: on ? "#121417" : "#ffffff", color: on ? "#ffffff" : "#2b2f35", borderRadius: 999, padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" });

export default function MyDayQueue({ showFilters = false, title = "Today’s queue" }: { showFilters?: boolean; title?: string }) {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [groups, setGroups] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [focus, setFocus] = useState<"all" | "sales" | "delivery" | "admin">("all");
  const [notice, setNotice] = useState<{ ok: boolean; text: string; deal?: SuggestedDealData | null } | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const now = new Date();
      const tomorrow = new Date(now); tomorrow.setHours(0, 0, 0, 0); tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date(tomorrow); dayAfter.setDate(dayAfter.getDate() + 1);
      const q = new URLSearchParams({ today: localKey(now), dayEnd: tomorrow.toISOString(), windowEnd: dayAfter.toISOString() });
      const r = await fetch("/api/my-day?" + q.toString(), { cache: "no-store" });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(r.status === 401 ? "Sign in to see today's queue." : data.error || "Could not load today's queue.");
      setItems(Array.isArray(data.items) ? data.items : []);
      setGroups(data.groups || {});
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load today's queue.");
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  function call(item: QueueItem) {
    if (!item.contact?.phone) return;
    // Record that a call was launched; the outcome the founder taps attaches to it.
    void fetch("/api/call-logs", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contactId: item.contact.id, channel: "call", action: "outbound_call", outcome: "initiated", notes: "Call launched from My Day." }) }).catch(() => {});
    setOpen(item.id);
    window.location.href = "tel:" + item.contact.phone.replace(/[^+\d]/g, "");
  }

  async function logOutcome(item: QueueItem, outcome: CallOutcome) {
    if (!item.contact) return;
    if (outcome === "do_not_contact" && !confirm(`Mark ${item.contact.name} do not contact? This stops all outreach and suppresses the number and email.`)) return;
    setBusy(item.id + outcome); setNotice(null);
    try {
      const r = await fetch("/api/contacts/outcome", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contactId: item.contact.id, outcome }) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "Could not log this outcome.");
      const parts = [`${item.contact.name}: ${data.label}`, data.nextFollowUp ? `next follow-up ${data.nextFollowUp}` : "follow-up cleared"];
      if (data.sequenceStopped) parts.push("sequence stopped");
      for (const d of data.deals || []) parts.push(`“${d.title}” → ${d.to}`);
      setNotice({ ok: true, text: parts.join(" · "), deal: data.suggestedDeal || null });
      setOpen(null);
      setItems(old => old.filter(i => i.id !== item.id)); // handled for today
    } catch (e) {
      setNotice({ ok: false, text: e instanceof Error ? e.message : "Could not log this outcome." });
    } finally { setBusy(null); }
  }

  async function quick(item: QueueItem, action: "done" | "snooze") {
    const [kind, recId] = item.id.split(":");
    const t = tomorrowAt9();
    const req = kind === "task" ? { url: "/api/tasks", body: action === "done" ? { id: recId, status: "done" } : { id: recId, dueAt: t.iso } }
      : kind === "milestone" ? { url: "/api/project-milestones", body: action === "done" ? { id: recId, status: "done" } : { id: recId, dueAt: t.iso } }
      : kind === "deal" && action === "snooze" ? { url: "/api/deal-workspace", body: { id: recId, nextStepAt: t.day } } : null;
    if (!req) return;
    setBusy(item.id + action); setNotice(null);
    try {
      const r = await fetch(req.url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req.body) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "Couldn't update it.");
      setItems(old => old.filter(i => i.id !== item.id));
      setNotice({ ok: true, text: action === "done" ? `Done: ${item.title}` : `Moved to tomorrow: ${item.title}` });
    } catch (e) { setNotice({ ok: false, text: e instanceof Error ? e.message : "Couldn't update it." }); }
    finally { setBusy(null); }
  }

  const visible = items.filter(i => focus === "all" || (focus === "sales" ? SALES.includes(i.group) : i.group === focus));
  const byGroup = visible.reduce<Record<string, QueueItem[]>>((acc, i) => { (acc[i.group] ||= []).push(i); return acc; }, {});
  const order: QueueGroup[] = ["revenue", "prospects", "meetings", "deals", "delivery", "admin"];
  const overdue = items.filter(i => i.status === "overdue" || i.status === "blocked").length;

  return <section className="surface-panel schedule-panel" aria-labelledby="queue-heading">
    <div className="panel-heading">
      <div>
        <h2 id="queue-heading">{title}</h2>
        <p>{loading ? "Building your queue…" : items.length ? `${items.length} item${items.length === 1 ? "" : "s"}${overdue ? ` · ${overdue} overdue or blocked` : ""}. Revenue first. Cinder prepares; you make the calls.` : "Nothing due. Prospect, or prep tomorrow."}</p>
      </div>
      <button className="text-action" onClick={() => void load()} disabled={loading}>{loading ? "Refreshing…" : "Refresh"}</button>
    </div>
    {showFilters && items.length > 0 && <div role="tablist" aria-label="Queue focus" style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "6px 0 2px" }}>
      {([["all", "All", items.length], ["sales", "Sales focus", items.filter(i => SALES.includes(i.group)).length], ["delivery", "Delivery", items.filter(i => i.group === "delivery").length], ["admin", "Money & admin", items.filter(i => i.group === "admin").length]] as const).map(([key, label, count]) =>
        <button key={key} type="button" role="tab" aria-selected={focus === key} style={chip(focus === key)} onClick={() => setFocus(key)}>{label} <span style={{ opacity: .6 }}>{count}</span></button>)}
    </div>}
    {error && <p className="local-note" role="alert">{error}</p>}
    {notice && <p className="local-note" role="status" style={{ color: notice.ok ? "var(--kx-181a1e)" : "var(--kx-a31414)" }}>{notice.text}</p>}
    {notice?.deal && <SuggestedDeal key={notice.text} deal={notice.deal} />}
    {order.filter(g => byGroup[g]?.length).map(g => <div key={g} style={{ marginTop: 14 }}>
      <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--kx-575f6b)", margin: "0 0 6px" }}>{groups[g] || g} · {byGroup[g].length}</div>
      <div style={{ display: "grid", gap: 8 }}>
        {byGroup[g].map(item => <div key={item.id} style={ROW}>
          <div style={{ display: "flex", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
            <span style={{ ...PILL, color: STATUS[item.status].color, borderColor: STATUS[item.status].color + "55" }}>{STATUS[item.status].label}</span>
            <div style={{ flex: "1 1 320px", minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 650, color: "var(--kx-121417)", lineHeight: 1.35 }}>{item.title}</div>
              <div style={{ fontSize: 12.5, color: "var(--kx-4c525c)", lineHeight: 1.55, marginTop: 3 }}>{item.why}</div>
              {item.lastActivity && <div style={{ fontSize: 12, color: "var(--kx-717b8b)", marginTop: 2 }}>Last touch: {item.lastActivity}</div>}
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginLeft: "auto" }}>
              {item.callable && <button type="button" style={BTN_PRIMARY} onClick={() => call(item)}>Call</button>}
              {item.contact && (item.group === "revenue" || item.group === "prospects" || item.group === "deals") && <button type="button" style={BTN} onClick={() => setOpen(open === item.id ? null : item.id)} aria-expanded={open === item.id}>Log outcome</button>}
              {quickActions(item.id).done && <button type="button" style={BTN} disabled={busy !== null} onClick={() => void quick(item, "done")}>{busy === item.id + "done" ? "Saving…" : "Done"}</button>}
              {quickActions(item.id).snooze && <button type="button" style={BTN} disabled={busy !== null} onClick={() => void quick(item, "snooze")} title="Push to tomorrow 9 AM">{busy === item.id + "snooze" ? "Saving…" : "Tomorrow"}</button>}
              <a style={{ ...BTN, textDecoration: "none" }} href={item.href}>Open source</a>
              {item.contact&&<a style={BTN} href={"/crm/relationships?view=history&contact="+item.contact.id}>Contact history</a>}
            </div>
          </div>
          {open === item.id && item.contact && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(130px,1fr))", gap: 6, marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--kx-e7e7e4)" }}>
            {CALL_OUTCOMES.map(o => <button key={o} type="button" disabled={busy !== null} onClick={() => void logOutcome(item, o)}
              style={{ ...BTN, justifyContent: "center", color: o === "do_not_contact" ? "var(--kx-a31414)" : o === "meeting_booked" || o === "interested" ? "var(--kx-181a1e)" : "var(--kx-1f2125)" }}>
              {busy === item.id + o ? "Saving…" : OUTCOME_LABELS[o]}
            </button>)}
          </div>}
        </div>)}
      </div>
    </div>)}
  </section>;
}
