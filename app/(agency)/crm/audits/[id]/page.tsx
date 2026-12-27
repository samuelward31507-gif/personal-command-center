"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { QuoteAction } from "../../audit/quote-action";
import { AuditReport, type AuditView } from "../../audit/audit-report";
import { Head } from "../../head";

type Artifact = { id: string; title: string; content: string; sourceUrls: string[]; confidence: string; contactId: string | null; dealId: string | null; company: string; contactName: string; createdAt: string; type: string };

/** One saved business audit, in the same structured layout as a fresh audit. */
export default function AuditViewPage() {
  const { id } = useParams<{ id: string }>();
  const [a, setA] = useState<Artifact | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch(`/api/research-artifacts?id=${id}`, { cache: "no-store" })
      .then(async r => { const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(r.status === 401 ? "Sign in to see this audit." : d.error || "Could not load this audit."); const x = (d.artifacts ?? [])[0]; if (!x) throw new Error("Audit not found."); setA(x); })
      .catch(e => setError(e instanceof Error ? e.message : "Could not load this audit."));
  }, [id]);
  if (error) return <main style={{ maxWidth: 980, margin: "0 auto", padding: "28px 24px" }}><p style={{ color: "var(--kx-a01717)" }}>{error}</p><Link href="/crm/preparation">Back to Research</Link></main>;
  if (!a) return <main style={{ maxWidth: 980, margin: "0 auto", padding: "28px 24px" }}><p style={{ color: "var(--u-muted)" }}>Loading audit…</p></main>;
  const view: AuditView = { id: a.id, title: a.title, companyName: a.company || a.title.replace(/^Business audit — /, ""), content: a.content, sourceUrls: a.sourceUrls, confidence: a.confidence, createdAt: a.createdAt };
  return <main className="u-page"><Head icon="find" back={["/crm/preparation", "Research"]} title={a.company || a.title.replace(/^Business audit — /, "")}>{a.contactId && <Link className="pbt" href={`/crm/client/${a.contactId}`}>Open company</Link>}{a.contactId && <Link className="pbt hide-s" href={`/crm/audit?contact=${a.contactId}`}>Run it again</Link>}<QuoteAction auditId={a.id} dealId={a.dealId} /></Head>
    <AuditReport audit={view} />
  </main>;
}
