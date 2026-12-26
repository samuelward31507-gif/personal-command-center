"use client";
import React, { useEffect, useState } from "react";

type S = { markedAt: string | null; canSend: boolean; linked: boolean };
const NO_REACH = (linked: boolean) => linked
  ? "This deal's contact has no email, so follow-ups can't go out until you add one."
  : "No contact is linked to this deal, so follow-ups can't go out until you link one with an email.";

/** "Mark recap sent": the only thing that starts the after-consultation follow-ups (loop 3). */
export default function RecapSent({ dealId }: { dealId: string }) {
  const [s, setS] = useState<S | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  useEffect(() => { fetch(`/api/recap-sent?dealId=${dealId}`).then(r => r.ok ? r.json() : null).then(setS).catch(() => setS(null)); }, [dealId]);
  if (!s) return null;
  if (s.markedAt) return <p className="dw-hint" style={{ marginTop: 14 }}>
    Recap marked sent {new Date(s.markedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}. {s.canSend
      ? "Follow-ups go out 3, 7 and 14 days after, then weekly for 6 more, and stop the moment they reply."
      : NO_REACH(s.linked)}
  </p>;
  return (
    <div style={{ marginTop: 14 }}>
      <p className="dw-hint" style={{ display: "flex", alignItems: "center", gap: 10, margin: 0 }}>
        <button type="button" className="dw-btn" disabled={busy} onClick={async () => {
          if (!confirm(s.canSend ? "Mark the recap as sent? This starts the automatic follow-ups (3, 7 and 14 days from now, then weekly for 6 more). Any reply stops them."
            : `Mark the recap as sent? ${NO_REACH(s.linked)}`)) return;
          setBusy(true);
          const r = await fetch("/api/recap-sent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dealId }) }).then(x => x.ok ? x.json() : null).catch(() => null);
          if (r) setS(r); setBusy(false);
        }}>{busy ? "Saving…" : "Mark recap sent"}</button>Starts the follow-ups after the consultation.
      </p>
      {!s.canSend && <p className="dw-hint" style={{ margin: "8px 0 0", color: "light-dark(#b45309, #eeb68b)" }}>{NO_REACH(s.linked)}</p>}
    </div>
  );
}
