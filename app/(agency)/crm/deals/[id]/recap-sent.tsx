"use client";
import React, { useEffect, useState } from "react";

/** "Mark recap sent": the only thing that starts the after-consultation follow-ups (loop 3). */
export default function RecapSent({ contactId }: { contactId: string }) {
  const [at, setAt] = useState<string | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  useEffect(() => { fetch(`/api/recap-sent?contactId=${contactId}`).then(r => r.json()).then(j => setAt(j.markedAt ?? null)).catch(() => setAt(null)); }, [contactId]);
  if (at === undefined) return null;
  if (at) return <p className="dw-hint" style={{ marginTop: 14 }}>Recap marked sent {new Date(at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}. Follow-ups go out 3, 7 and 14 days after, then weekly for 6 more, and stop the moment they reply.</p>;
  return (
    <p className="dw-hint" style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 10 }}>
      <button type="button" className="dw-btn" disabled={busy} onClick={async () => {
        if (!confirm("Mark the recap as sent? This starts the automatic follow-ups (3, 7 and 14 days from now, then weekly for 6 more). Any reply stops them.")) return;
        setBusy(true);
        const r = await fetch("/api/recap-sent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contactId }) }).then(x => x.json()).catch(() => ({}));
        setAt(r.markedAt ?? null); setBusy(false);
      }}>{busy ? "Saving…" : "Mark recap sent"}</button>Starts the follow-ups after the consultation.
    </p>
  );
}
