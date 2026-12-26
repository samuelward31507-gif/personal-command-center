"use client";

import { useState } from "react";
import { createAuthClient } from "@neondatabase/auth/next";

const authClient = createAuthClient();

/** Owner sign-in. Cinder is a single-owner workspace, so there is no public sign-up. */
export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) throw new Error(result.error.message || "That email and password didn't match.");
      window.location.assign("/crm/hq");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="si-dark" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#000", color: "#f3f3f5", fontFamily: "inherit" }}>
    <style>{"html,html body{background:#000!important;color-scheme:dark}html body .si-dark input,html body .si-dark input:-webkit-autofill{background:#141416!important;color:#f3f3f5!important;border-color:#242428!important;caret-color:#f3f3f5;font-size:16px!important;-webkit-text-fill-color:#f3f3f5;box-shadow:0 0 0 40px #141416 inset!important}html body .si-dark input:focus{border-color:#93a9de!important}"}</style>
    <section style={{ width: "100%", maxWidth: 380, background: "#000", border: 0, borderRadius: 14, padding: "32px 28px" }}>
      <div style={{ fontSize: 13, letterSpacing: ".02em", fontWeight: 600, color: "#a3a3ab" }}>Cinder</div>
      <h1 style={{ fontSize: 24, fontWeight: 560, letterSpacing: "-0.02em", margin: "18px 0 6px", color: "#f3f3f5" }}>Sign in</h1>
      <div style={{ color: "#a3a3ab", fontSize: 14, marginBottom: 22 }}>Your agency workspace.</div>
      <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
        <label style={labelStyle}>Email<input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} /></label>
        <label style={labelStyle}>Password<input required minLength={8} type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} /></label>
        {error && <div role="alert" style={{ color: "#f08a84", fontSize: 13 }}>{error}</div>}
        <button disabled={busy} type="submit" data-variant="primary" style={{ border: 0, borderRadius: 9, padding: "11px 16px", background: "#f3f3f5", color: "#000", fontWeight: 600, fontSize: 14, cursor: busy ? "wait" : "pointer", marginTop: 4 }}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
      {process.env.NEXT_PUBLIC_VERCEL_ENV !== "production" && <div style={{ fontSize: 12, color: "#85858e", marginTop: 22 }}>Preview environment. Keep production data out of this workspace.</div>}
    </section>
  </div>;
}

const labelStyle: React.CSSProperties = { display: "grid", gap: 6, fontSize: 13, fontWeight: 500, color: "#a3a3ab" };
const inputStyle: React.CSSProperties = { width: "100%", boxSizing: "border-box", border: "1px solid #242428", borderRadius: 9, padding: "10px 12px", fontSize: 15, background: "#141416", color: "#f3f3f5", outlineOffset: 2 };
