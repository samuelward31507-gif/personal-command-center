"use client";
import React, { useEffect, useState } from "react";
import { Head } from "../../head";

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
    <div className="u-page"><Head icon="flow" back={["/crm/sequences", "Sequences"]} title="What went out" />
      {paused.map(p => (
        <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", marginBottom: 20, border: "1px solid #fecaca", background: "#fcfcfc", borderRadius: 8, fontSize: 14 }}>
          <span style={{ flex: 1 }}><b>{p.email} is paused.</b> {p.reason}. Its cold email waits; your other inboxes keep sending.</span>
          <button onClick={async () => {
            if (!confirm(`Resume cold email from ${p.email}? Check the bounced addresses first.`)) return;
            const r = await fetch("/api/inbox-pauses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id }) });
            if (r.ok) setPaused(x => x.filter(y => y.id !== p.id));
          }} style={{ fontSize: 12, padding: "4px 10px", border: "1px solid #ececec", borderRadius: 6, background: "#fff", cursor: "pointer" }}>Resume inbox</button>
        </div>))}
      {rows === null ? <p style={{ color: "#818181" }}>Loading…</p> : rows.length === 0 ? (
        <p style={{ color: "#818181", fontSize: 14 }}>Nothing sent automatically yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead><tr style={{ textAlign: "left", color: "#818181", fontSize: 12 }}>
            <th style={{ padding: "8px 0" }}>When</th><th>Contact</th><th>Loop</th><th>Subject</th><th>Result</th><th></th></tr></thead>
          <tbody>{rows.map(r => (
            <tr key={r.id} style={{ borderTop: "1px solid #f5f5f5" }}>
              <td style={{ padding: "10px 0", whiteSpace: "nowrap" }}>{new Date(r.created_at).toLocaleString("en-US", { timeZone: "America/Denver", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</td>
              <td>{r.contact_id ? <a href={`/crm?contact=${r.contact_id}`} style={{ color: "inherit" }}>{r.name || r.to_email}</a> : r.to_email}{r.company ? <span style={{ color: "#818181" }}> · {r.company}</span> : null}</td>
              <td>{LOOP_NAMES[r.loop] ?? r.loop}</td>
              <td>{r.subject}</td>
              <td style={{ color: r.status === "sent" ? "#6f6f6f" : r.status === "failed" ? "#b91c1c" : "#818181" }}>{r.status === "sent" ? "Sent" : r.status === "failed" ? `Failed: ${r.reason}` : r.status === "paused" ? `Paused: ${r.reason}` : `Held: ${r.reason}`}</td>
              <td style={{ textAlign: "right" }}>{off[r.loop] ? <span style={{ fontSize: 12, color: "#818181" }}>Loop stopped</span> :
                <button onClick={() => stop(r.loop)} style={{ fontSize: 12, padding: "4px 10px", border: "1px solid #ececec", borderRadius: 6, background: "#fff", cursor: "pointer" }}>Stop this loop</button>}</td>
            </tr>))}</tbody>
        </table>
      )}
    </div>
  );
}
