"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { BrandLogo } from "../../cinder-brand";
import type { CloseOption } from "@/lib/client-links";
import "../../client-link.css";

type View = { kind: "close"; status: "open" | "chosen"; business: string; mockupUrl: string; options: CloseOption[]; agreementUrl: string; chosen: string | null };
const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);

/** Public one-link close: pick an option, accept the agreement, then pay the setup on Stripe. No password. */
export default function ChoosePage() {
  const { token } = useParams<{ token: string }>();
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState("");
  const [pick, setPick] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", email: "", agree: false });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [formError, setFormError] = useState("");
  const [after, setAfter] = useState<{ payUrl: string | null; intakeUrl: string | null } | null>(null);

  useEffect(() => {
    fetch("/api/client-link?token=" + encodeURIComponent(token), { cache: "no-store" })
      .then(async r => { const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || "This link isn't valid."); setView(d); if (d.options?.length === 1) setPick(0); })
      .catch(e => setError(e instanceof Error ? e.message : "This link isn't valid."));
  }, [token]);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setFormError("");
    if (pick === null) { setFormError("Pick one of the options."); return; }
    setState("sending");
    try {
      const r = await fetch("/api/client-link", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, option: pick, ...form }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Something went wrong. Please try again.");
      setAfter({ payUrl: d.payUrl ?? null, intakeUrl: d.intakeUrl ?? null }); setState("done");
      if (d.payUrl) window.location.assign(d.payUrl);
    } catch (err) { setFormError(err instanceof Error ? err.message : "Something went wrong."); setState("idle"); }
  }

  const chosen = pick !== null && view ? view.options[pick] : null;
  return <div className="cl-page">
    <header className="cl-top"><BrandLogo mono className="cl-logo" title="Cinder Revenue Company" /></header>
    <main className="cl-main">
      {!view ? <p className="cl-muted">{error || "Loading…"}</p>
      : state === "done" ? <section className="cl-done">
          <h1>{after?.payUrl ? "Taking you to payment…" : "You're all set."}</h1>
          <p>{after?.payUrl ? "If it doesn't open, use the button below." : "Sam will send your payment link by text or email shortly."}</p>
          {after?.payUrl && <a className="cl-btn cl-go" href={after.payUrl}>Pay the setup</a>}
          {after?.intakeUrl && <p className="cl-muted" style={{ marginTop: 18 }}>Next, send us your photos, menu and hours: <a href={after.intakeUrl}>open the intake form</a>.</p>}
        </section>
      : view.status === "chosen" ? <section className="cl-done"><h1>You picked {view.chosen}.</h1><p>Thanks. If you haven&rsquo;t paid the setup yet, Sam will send you the payment link.</p></section>
      : <form onSubmit={submit} noValidate>
        <p className="cl-kicker">{view.business || "Your website"}</p>
        <h1>Pick your option</h1>
        <p className="cl-lead">The setup is paid once, up front. Revisions until you love it, and you see the site before it goes live.{view.mockupUrl && <> <a href={view.mockupUrl} target="_blank" rel="noopener noreferrer">See your preview again</a>.</>}</p>
        <div className="cl-opts" role="radiogroup" aria-label="Options">{view.options.map((o, i) => <button type="button" role="radio" aria-checked={pick === i} key={i} className={"cl-opt" + (pick === i ? " is-on" : "")} onClick={() => setPick(i)}>
          <span className="cl-opt-name">{o.name}</span>
          <span className="cl-opt-price"><b>{usd(o.setup)}</b> setup{o.monthly > 0 && <> + <b>{usd(o.monthly)}</b>/mo</>}</span>
          {o.includes.length > 0 && <ul>{o.includes.map((x, j) => <li key={j}>{x}</li>)}</ul>}
        </button>)}</div>
        <section className="cl-card">
          <div className="cl-row2">
            <label className="cl-lab">Your full name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoComplete="name" /></label>
            <label className="cl-lab">Email for your receipt<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} autoComplete="email" /></label>
          </div>
          <label className="cl-check"><input type="checkbox" checked={form.agree} onChange={e => setForm({ ...form, agree: e.target.checked })} /><span>I&rsquo;ve read and accept the <a href={view.agreementUrl} target="_blank" rel="noopener noreferrer">website agreement</a>. Typing my name above is my acceptance.</span></label>
          {formError && <p className="cl-err" role="alert">{formError}</p>}
          <button type="submit" className="cl-btn cl-go" disabled={state === "sending"}>{state === "sending" ? "One moment…" : chosen ? `Accept and pay ${usd(chosen.setup)} setup` : "Accept and continue to payment"}</button>
          <p className="cl-fine">Payment goes through Stripe, so card details never touch us. Your name, email, the time and the option you picked are saved as your acceptance.</p>
        </section>
      </form>}
    </main>
  </div>;
}
