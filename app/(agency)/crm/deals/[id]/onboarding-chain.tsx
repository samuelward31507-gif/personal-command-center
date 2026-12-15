"use client";

// The onboarding chain on a deal: proposal → agreement → setup payment → kickoff checklist → kickoff call, what the
// client still owes (login invites, photos, documents), and the chaser drafts that are due. Nothing here sends a
// message: Sam copies a draft, sends it himself, then marks it sent.
import { useCallback, useEffect, useState } from "react";
import { copyText } from "@/lib/copy";

type StepState = "done" | "waiting_client" | "todo_sam" | "not_needed" | "locked";
type Step = { key: string; label: string; state: StepState; since: string | null; detail: string };
type Missing = { key: string; label: string; kind: string; ask: string };
type Chaser = { id: string; subjectKey: string; attempt: number; channel: string; subject: string; body: string; status: string; dueOn: string; sentAt: string | null };
type Chain = { steps: Step[]; current: Step | null; missing: Missing[]; chasers: Chaser[]; today: string; links: { kickoffBooking: string | null } };

const STATE_TEXT: Record<StepState, string> = { done: "Done", waiting_client: "Waiting on client", todo_sam: "Your move", not_needed: "Not needed", locked: "Later" };
const KIND_TEXT: Record<string, string> = { access: "Login invite", photo: "Photo", document: "Document", list: "List", link: "Link" };
const day = (ymd: string | null) => (ymd ? new Date(ymd + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }) : "");

export default function OnboardingChain({ dealId }: { dealId: string }) {
  const [chain, setChain] = useState<Chain | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState("");
  const [callOn, setCallOn] = useState("");

  const fetchChain = useCallback(async (): Promise<{ chain: Chain } | { error: string }> => {
    try {
      const r = await fetch(`/api/onboarding-chain?dealId=${dealId}`, { cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      return r.ok ? { chain: d as Chain } : { error: d.error || "Could not load onboarding." };
    } catch { return { error: "Could not load onboarding." }; }
  }, [dealId]);
  const apply = (res: { chain: Chain } | { error: string }) => { if ("chain" in res) { setChain(res.chain); setError(""); } else setError(res.error); };
  const load = useCallback(async () => apply(await fetchChain()), [fetchChain]);
  useEffect(() => { let live = true; void fetchChain().then(res => { if (live) apply(res); }); return () => { live = false; }; }, [fetchChain]);

  async function act(action: string, extra: Record<string, unknown>, key: string, done: string) {
    setBusy(key); setNote("");
    try {
      const r = await fetch("/api/onboarding-chain", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dealId, action, ...extra }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "That didn't work.");
      setNote(action === "draft" ? (d.drafted ? `${d.drafted} new draft${d.drafted === 1 ? "" : "s"}.` : "Nothing is due yet.") : done);
      await load();
    } catch (e) { setNote(e instanceof Error ? e.message : "That didn't work."); }
    finally { setBusy(""); }
  }

  if (error) return <section className="u-sheet dw-box ob-chain"><p className="dw-muted" role="alert">{error}</p>
    <div className="dw-row"><button type="button" className="dw-btn" onClick={() => void load()}>Try again</button></div></section>;
  if (!chain) return <section className="u-sheet dw-box ob-chain" aria-busy="true"><div className="ob-skel" /><div className="ob-skel ob-skel-s" /></section>;

  const open = chain.chasers.filter(c => c.status === "draft");
  const kickoffDone = chain.steps.find(s => s.key === "kickoff")?.state === "done";
  const signed = chain.steps.find(s => s.key === "agreement")?.state === "done";
  return (
    <section className="u-sheet dw-box ob-chain" aria-labelledby="ob-h">
      <div className="u-sheet dw-boxhead"><h2 id="ob-h">Onboarding</h2>
        <span className={"dw-pill " + (chain.current ? "dw-pill-c-sent" : "dw-pill-c-signed")}>{chain.current ? `Next: ${chain.current.label}` : "All steps done"}</span></div>

      <ol className="ob-steps">
        {chain.steps.map((s, i) => <li key={s.key} data-state={s.state}>
          <span className="ob-dot" aria-hidden="true">{s.state === "done" ? "✓" : i + 1}</span>
          <span className="ob-txt"><b>{s.label}</b><small>{s.detail}{s.since && s.state !== "locked" ? ` · ${day(s.since)}` : ""}</small></span>
          <span className="ob-state">{STATE_TEXT[s.state]}</span>
        </li>)}
      </ol>

      {signed && !kickoffDone && <div className="dw-row ob-call">
        <label className="dw-muted dw-small" htmlFor="ob-call">Kickoff call booked for</label>
        <input id="ob-call" type="date" value={callOn} onChange={e => setCallOn(e.target.value)} />
        <button type="button" className="dw-btn" disabled={!callOn || !!busy} onClick={() => void act("received", { itemKey: "kickoff_call", at: callOn }, "call", "Kickoff call marked booked.")}>Mark booked</button>
        {!chain.links.kickoffBooking && <span className="dw-muted dw-small">Set <code>CINDER_KICKOFF_BOOKING_URL</code> to put your booking link in the drafts.</span>}
      </div>}

      <h3 className="ob-h3">Still missing from the client</h3>
      {chain.missing.length ? <ul className="ob-list">
        {chain.missing.map(m => <li key={m.key}>
          <span className="ob-kind">{KIND_TEXT[m.kind] ?? m.kind}</span><span className="ob-label">{m.label}</span>
          <button type="button" className="dw-btn" disabled={!!busy} onClick={() => void act("received", { itemKey: m.key }, m.key, `${m.label} marked received.`)}>{busy === m.key ? "Saving…" : "Received"}</button>
        </li>)}
      </ul> : <p className="dw-muted">{chain.steps.find(s => s.key === "intake")?.state === "done" ? "Nothing. Everything the build needs is in." : "Shows up once the kickoff checklist is submitted."}</p>}

      <div className="ob-headrow"><h3 className="ob-h3">Chaser drafts</h3>
        <button type="button" className="dw-btn" disabled={!!busy} onClick={() => void act("draft", {}, "draft", "")}>{busy === "draft" ? "Checking…" : "Draft what's due"}</button></div>
      <p className="dw-hint">Drafts appear 2, 5 and 9 business days after something starts waiting on the client, then a reminder to call. Nothing is sent from here.</p>
      {open.length ? <ul className="ob-drafts">
        {open.map(c => <li key={c.id}>
          <div className="ob-dhead"><b>{c.channel === "call" ? "Call: " : ""}{c.subject}</b><span className="dw-muted dw-small">Due {day(c.dueOn)} · #{c.attempt}</span></div>
          <pre className="ob-body">{c.body}</pre>
          {/\[SAM:/.test(c.body) && <p className="ob-warn">Has a [SAM: …] placeholder. Replace it with your own words before sending.</p>}
          <div className="dw-row">
            {c.channel === "email" && <button type="button" data-variant="primary" className="dw-btn" onClick={() => { void copyText(`${c.subject}\n\n${c.body}`); setCopied(c.id); }}>{copied === c.id ? "Copied" : "Copy"}</button>}
            <button type="button" className="dw-btn" disabled={!!busy} onClick={() => void act("sent", { chaserId: c.id }, c.id, "Marked sent.")}>{c.channel === "call" ? "I called" : "I sent it"}</button>
            <button type="button" className="dw-btn" disabled={!!busy} onClick={() => void act("dismiss", { chaserId: c.id }, c.id, "Dismissed.")}>Not needed</button>
          </div>
        </li>)}
      </ul> : <p className="dw-muted">No drafts waiting.</p>}
      {note && <p className="dw-muted dw-small" role="status">{note}</p>}
    </section>
  );
}
