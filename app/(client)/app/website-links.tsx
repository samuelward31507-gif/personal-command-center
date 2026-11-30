"use client";

import { useState } from "react";
import { Icon, type Api } from "./parts";

export function WebsiteLinks({ project, origin, websiteKey, demo, bookingEnabled, api, onEnabled }: {
  project: string; origin?: string; websiteKey?: string; demo: boolean; bookingEnabled: boolean; api: Api; onEnabled?: () => void;
}) {
  const [enabledKey, setEnabledKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const base = origin || (typeof window === "undefined" ? "" : window.location.origin);
  const key = demo ? "example" : websiteKey || enabledKey;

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

  async function copy(label: string, url: string) {
    setNotice("");
    setError("");
    try { await navigator.clipboard.writeText(url); setNotice(`${label} link copied.`); }
    catch { setError("Clipboard unavailable. Open the page and copy its address."); }
  }

  const links = [
    { label: "Request a quote", path: "request", detail: "Capture requests in Jobs or Inbox." },
    ...(bookingEnabled ? [{ label: "Book an estimate", path: "b", detail: "Take estimate requests from your website." }] : []),
  ];
  return <div className="website-links">
    {key ? links.map(({ label, path, detail }) => {
      const url = `${base}/${path}/${encodeURIComponent(key)}`;
      return <div className="website-link" key={path}><div><b>{label}</b><small>{detail}</small></div>
        <div className="website-link-actions"><a className="btn sm" href={url} target="_blank" rel="noreferrer" aria-label={`Open ${label}`}><Icon name="expand" size={14} />Open</a><button type="button" className="btn sm" aria-label={`Copy ${label} link`} onClick={() => void copy(label, url)}>Copy link</button></div>
      </div>;
    }) : <button type="button" className="btn" disabled={busy} onClick={() => void enable()}>{busy ? "Enabling…" : "Enable website links"}</button>}
    {notice && <p className="fine" role="status">{notice}</p>}
    {error && <p className="err" role="alert">{error}</p>}
  </div>;
}
