"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function QuoteAction({ auditId, dealId }: { auditId: string; dealId?: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (dealId) return <Link className="u-btn" href={`/crm/deals/${dealId}#proposal`}>Open quote</Link>;

  async function openQuote() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/research-artifacts/quote", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ auditId }),
      });
      const result = await response.json();
      if (!response.ok || !result.dealId) throw new Error(result.error || "Couldn’t open the quote.");
      router.push(`/crm/deals/${result.dealId}#proposal`);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Couldn’t open the quote.");
      setBusy(false);
    }
  }

  return <>
    <button type="button" className="u-btn" disabled={busy} onClick={() => void openQuote()}>
      {busy ? "Opening…" : "Prepare quote"}
    </button>
    {error && <p role="alert">{error}</p>}
  </>;
}
