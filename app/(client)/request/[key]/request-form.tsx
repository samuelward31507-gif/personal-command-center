"use client";

import { useEffect, useState, type FormEvent } from "react";

export function RequestForm({ websiteKey }: { websiteKey: string }) {
  const demo = websiteKey === "example";
  const [business, setBusiness] = useState(demo ? "Ridgeline Fence Co." : "");
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const key = encodeURIComponent(websiteKey);

  useEffect(() => {
    if (demo) return;
    const controller = new AbortController();
    void fetch(`/api/client-chat?key=${key}`, { signal: controller.signal }).then(async response => {
      const data = await response.json();
      if (!response.ok || typeof data.business !== "string") throw new Error();
      setBusiness(data.business);
    }).catch(() => { if (!controller.signal.aborted) setLoadError("This quote request link is unavailable. Contact the business for a new link."); });
    return () => controller.abort();
  }, [demo, key]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setError("");
    const phone = form.phone.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
    if (!form.name.trim() || !form.message.trim()) { setError("Enter your name and tell us what you need."); return; }
    if (!form.email.trim() && !phone) { setError("Enter a phone number or email so we can reply."); return; }
    if (form.phone.trim() && phone.length !== 10) { setError("Enter a 10-digit US phone number, or leave it blank and use email."); return; }
    if (demo) { setSent(true); return; }
    setBusy(true);
    try {
      const response = await fetch(`/api/intake?key=${key}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "The request couldn't be saved. Try again.");
      setSent(true);
    } catch (e) { setError(e instanceof Error && e.message !== "Failed to fetch" ? e.message : "Couldn't reach the business. Try again."); }
    finally { setBusy(false); }
  }

  return <main className="request-page"><section className="request-card">
    {business && <p className="request-business"><span aria-hidden="true">{business.charAt(0)}</span>{business}</p>}
    <h1>{sent ? demo ? "Example request complete" : "Request received" : "Request a quote"}</h1>
    {loadError ? <p role="alert">{loadError}</p> : !business ? <p role="status">Loading the request form…</p> : sent ? <p role="status">{demo ? "This was a sample. Your information was not saved or sent." : `${business} has your request and can contact you about the job.`}</p> : <>
      <p>{demo ? "Try the form with sample information." : "Tell us about your project and how to reach you."}</p>
      <form onSubmit={e => void submit(e)}>
        <label>Name<input name="name" autoComplete="name" maxLength={80} required /></label>
        <div className="request-contact">
          <label>Phone<input name="phone" type="tel" autoComplete="tel" maxLength={32} /></label>
          <label>Email<input name="email" type="email" autoComplete="email" maxLength={120} /></label>
        </div>
        <label>Project location <small>optional</small><input name="address" autoComplete="street-address" maxLength={180} /></label>
        <label>What do you need done?<textarea name="message" rows={4} maxLength={650} required /></label>
        <input hidden aria-hidden="true" tabIndex={-1} name="website" autoComplete="off" />
        <p className="request-help">Enter at least one contact method. If you enter your phone number, the business may text you about this request.</p>
        {error && <p className="request-error" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>{busy ? "Sending…" : demo ? "Try sample request" : "Send request"}</button>
      </form>
    </>}
  </section></main>;
}
