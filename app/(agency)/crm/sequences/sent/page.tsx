"use client";
import React, { useEffect, useState } from "react";

type Row = { id: number; loop: string; contact_id: string | null; to_email: string; subject: string; status: string; reason: string; created_at: string; name: string; company: string };
const LOOP_NAMES: Record<string, string> = { loop1: "Interested", loop2: "Re-engagement", loop3: "After the consultation", loop4: "Instant reply to form leads", loop5: "DM flags", loop6: "Loop 6", loop7: "Research brief", loop8: "Bounce-spike pause", loop9: "Referral ask" };

export default function SentAutomatically() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [off, setOff] = useState<Record<string, boolean>>({});
  const [paused, setPaused] = useState<{ id: number; email: string; reason: string; paused_at: string }[]>([]);
  useEffect(() => {
    fetch("/api/automation-sends").then(r => r.json()).then(j => setRows(j.rows ?? [])).catch(() => setRows([]));
    fetch("/api/inbox-pauses").then(r => r.json()).then(j => setPaused(j.paused ?? [])).catch(() => {});
    fetch("/api/sequences?days=7").then(r => r.json()).then(j => setOff(Object.fromEntries(Object.entries(j.switches ?? {}).map(([k, v]) => [k, !v])))).catch(() => {});
  }, []);
  async function stop(loop: string) {
    if (!confirm(`Stop "${LOOP_NAMES[loop] ?? loop}" for everyone? Nothing more goes out from this loop until you turn it back on.`)) return;
    const r = await fetch("/api/sequences", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: loop, enabled: false }) });
    if (r.ok) setOff(o => ({ ...o, [loop]: true }));
  }
  return (
    <div style={{ padding: "32px 40px", maxWidth: 1100, fontFamily: "inherit" }}>
      <a href="/crm/sequences" style={{ fontSize: 13, color: "#6b7280", textDecoration: "none" }}>Sequences</a>
      <h1 style={{ fontSize: 22, fontWeight: 600, margin: "6px 0 4px" }}>Sent automatically</h1>
      <p style={{ fontSize: 14, color: "#6b7280", margin: "0 0 24px" }}>Every message a loop sent or held back, newest first.</p>
      {paused.map(p => (
        <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", marginBottom: 20, border: "1px solid #fecaca", background: "#fef2f2", borderRadius: 8, fontSize: 14 }}>
          <span style={{ flex: 1 }}><b>{p.email} is paused.</b> {p.reason}. Its cold email waits; your other inboxes keep sending.</span>
          <button onClick={async () => {
            if (!confirm(`Resume cold email from ${p.email}? Check the bounced addresses first.`)) return;
            const r = await fetch("/api/inbox-pauses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id }) });
            if (r.ok) setPaused(x => x.filter(y => y.id !== p.id));
          }} style={{ fontSize: 12, padding: "4px 10px", border: "1px solid #e5e7eb", borderRadius: 6, background: "#fff", cursor: "pointer" }}>Resume inbox</button>
        </div>))}
      {rows === null ? <p style={{ color: "#6b7280" }}>Loading…</p> : rows.length === 0 ? (
        <p style={{ color: "#6b7280", fontSize: 14 }}>Nothing has gone out automatically yet. The first instant reply will show here when a form lead comes in.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead><tr style={{ textAlign: "left", color: "#6b7280", fontSize: 12 }}>
            <th style={{ padding: "8px 0" }}>When</th><th>Contact</th><th>Loop</th><th>Subject</th><th>Result</th><th></th></tr></thead>
          <tbody>{rows.map(r => (
            <tr key={r.id} style={{ borderTop: "1px solid #eef0f3" }}>
              <td style={{ padding: "10px 0", whiteSpace: "nowrap" }}>{new Date(r.created_at).toLocaleString("en-US", { timeZone: "America/Denver", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</td>
              <td>{r.contact_id ? <a href={`/crm?contact=${r.contact_id}`} style={{ color: "inherit" }}>{r.name || r.to_email}</a> : r.to_email}{r.company ? <span style={{ color: "#6b7280" }}> · {r.company}</span> : null}</td>
              <td>{LOOP_NAMES[r.loop] ?? r.loop}</td>
              <td>{r.subject}</td>
              <td style={{ color: r.status === "sent" ? "#15803d" : r.status === "failed" ? "#b91c1c" : "#6b7280" }}>{r.status === "sent" ? "Sent" : r.status === "failed" ? `Failed: ${r.reason}` : r.status === "paused" ? `Paused: ${r.reason}` : `Held: ${r.reason}`}</td>
              <td style={{ textAlign: "right" }}>{off[r.loop] ? <span style={{ fontSize: 12, color: "#6b7280" }}>Loop stopped</span> :
                <button onClick={() => stop(r.loop)} style={{ fontSize: 12, padding: "4px 10px", border: "1px solid #e5e7eb", borderRadius: 6, background: "#fff", cursor: "pointer" }}>Stop this loop</button>}</td>
            </tr>))}</tbody>
        </table>
      )}
    </div>
  );
}
