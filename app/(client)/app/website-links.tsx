"use client";

import { useState } from "react";
import { Icon, type Api } from "./parts";

export async function testIntake(address: string, body: Record<string, unknown>) {
  const url = new URL(address);
  url.searchParams.set("test", "1");
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const result = await r.json().catch(() => ({})) as { ok?: boolean; test?: boolean; error?: string; lead?: { name: string; phone: string; source: string } };
  if (!r.ok || !result.ok || !result.test) throw new Error(result.error || "Cinder could not confirm the test request.");
  return result.lead;
}

export function WebsiteLinks({ project, origin, websiteKey, demo, bookingEnabled, api, onEnabled, showFormSetup, estimates = true }: {
  project: string; origin?: string; websiteKey?: string; demo: boolean; bookingEnabled: boolean; api: Api; onEnabled?: () => void; showFormSetup?: boolean;
  /** A trade quotes and books estimates; a restaurant or a barbershop takes requests and bookings. */
  estimates?: boolean;
}) {
  const [enabledKey, setEnabledKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const base = origin || (typeof window === "undefined" ? "" : window.location.origin);
  const key = demo ? "example" : websiteKey || enabledKey;
  const intake = `${base}/api/intake?key=${encodeURIComponent(key || "")}`;

  async function enable() {
    setBusy(true);
    setError("");
    try {
      const result = await api<{ key: string }>("/api/app/act", { p: project, action: "intakekey" });
      setEnabledKey(result.key);
      onEnabled?.();
    } catch (e) { setError(e instanceof Error ? e.message : "The website links could not be enabled."); }
    finally { setBusy(false); }
  }

  async function copy(label: string, url: string, fallback = "Open the page and copy its address.") {
    setNotice("");
    setError("");
    try { await navigator.clipboard.writeText(url); setNotice(`${label} link copied.`); }
    catch { setError(`Clipboard unavailable. ${fallback}`); }
  }

  async function checkFormAddress() {
    setTesting(true);
    setNotice("");
    setError("");
    try {
      if (!demo) await testIntake(intake, { name: "Test Lead", phone: "7205550199", message: "Website setup test" });
      setNotice(demo ? "Example test passed. No lead was saved and no text was sent." : "Cinder accepted the test request. No lead was saved and no text was sent.");
    } catch (e) { setError(e instanceof Error ? e.message : "The test didn't go through."); }
    finally { setTesting(false); }
  }

  const links = [
    { label: estimates ? "Request a quote" : "Send a request", path: "request", detail: estimates ? "Capture requests in Jobs or Inbox." : "Capture requests in Inbox." },
    ...(bookingEnabled ? [{ label: estimates ? "Book an estimate" : "Book a time", path: "b", detail: estimates ? "Take estimate requests from your website." : "Take bookings from your website." }] : []),
  ];
  return <div className="website-links">
    {key ? links.map(({ label, path, detail }) => {
      const url = `${base}/${path}/${encodeURIComponent(key)}`;
      return <div className="website-link" key={path}><div><b>{label}</b><small>{detail}</small></div>
        <div className="website-link-actions"><a className="btn sm" href={url} target="_blank" rel="noreferrer" aria-label={`Open ${label}`}><Icon name="expand" size={14} />Open</a><button type="button" className="btn sm" aria-label={`Copy ${label} link`} onClick={() => void copy(label, url)}>Copy link</button></div>
      </div>;
    }) : <button type="button" className="btn" disabled={busy} onClick={() => void enable()}>{busy ? "Enabling…" : "Enable website links"}</button>}
    {key && showFormSetup && <details className="ob-panel ob-form-connect">
      <summary><b>Keep my existing website form</b></summary>
      <p>In your form builder, send submissions by POST to this webhook address. Include a phone number or email, plus the name and message fields.</p>
      <label className="field"><span>Form webhook address</span><input readOnly value={intake} onFocus={e => e.target.select()} /></label>
      <div className="website-link-actions">
        <button type="button" className="btn sm" onClick={() => void copy("Form webhook", intake, "Select and copy the address instead.")}>Copy webhook</button>
        <button type="button" className="btn sm" disabled={testing} onClick={() => void checkFormAddress()}>{testing ? "Testing…" : "Test webhook"}</button>
      </div>
      <p className="fine">This checks the Cinder address. After connecting your form, submit it on your website and look for the lead in Inbox.</p>
    </details>}
    {notice && <p className="fine" role="status">{notice}</p>}
    {error && <p className="err" role="alert">{error}</p>}
  </div>;
}
