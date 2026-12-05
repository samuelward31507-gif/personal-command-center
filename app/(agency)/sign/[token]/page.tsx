"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { BrandLogo } from "../../cinder-brand";
import "./sign.css";
import { SetupPayment } from "./setup-payment";
import { agreementFacts, markdownToHtml } from "@/lib/print-doc";
import { usePublicBrand } from "../../use-workspace";

type Doc = {
  status: "open" | "signed" | "expired" | "changed"; client: string; provider: string; providerSigner: string; sentAt: string | null;
  content: string; signerName: string | null; signerTitle: string | null; signedAt: string | null; consent: string; docNo?: string; paidAt?: string | null; payUrl?: string | null;
  certificate?: { email: string | null; ip: string | null; hash: string } | null;
};

const fmt = (v: string | null) => (v ? new Date(v).toLocaleString("en-US", { month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" }) : "");
const fmtDay = (v: string | Date) => new Date(v).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

/** The agreement as HTML with an id on every section heading, plus the list of sections for the contents rail. */
function withSections(html: string) {
  const sections: { id: string; label: string }[] = [];
  const out = html.replace(/<h2>(.*?)<\/h2>/g, (_m, inner: string) => {
    const label = inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
    const id = "s-" + (sections.length + 1);
    sections.push({ id, label: label.replace(/^(\d+)\.\s*/, "$1  ") });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: out, sections };
}

/* Small inline icons, 16px, stroke follows the text colour. */
const Icon = {
  check: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>,
  download: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.5 7.5L8 11l3.5-3.5M3 13.5h10" /></svg>,
  lock: <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 015 0v2" /></svg>,
  alert: <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" /><path d="M8 5v3.5M8 10.75v.25" /></svg>,
  arrow: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>,
  shield: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.75l5 2v4c0 3.1-2.1 5.4-5 6.5-2.9-1.1-5-3.4-5-6.5v-4l5-2z" /><path d="M5.75 8l1.6 1.6 2.9-3.1" /></svg>,
};

/** Public signing page: the client reads the agreement, signs by typing their name, then pays the setup fee. */
export default function SignPage() {
  const brand = usePublicBrand();
  const { token } = useParams<{ token: string }>();
  const [doc, setDoc] = useState<Doc | null>(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", title: "", email: "", consent: false });
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");
  const [kickoffUrl, setKickoffUrl] = useState<string | null>(null);
  const [payUrl, setPayUrl] = useState<string | null>(null);
  const [activeId, setActiveId] = useState("");

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/sign?token=" + encodeURIComponent(token), { cache: "no-store" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "This signing link isn't valid.");
      setDoc(d);
    } catch (e) { setError(e instanceof Error ? e.message : "This signing link isn't valid."); }
  }, [token]);
  useEffect(() => { void load(); }, [load]);

  async function sign(e: FormEvent) {
    e.preventDefault(); setSending(true); setFormError("");
    try {
      const r = await fetch("/api/sign", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, ...form }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Couldn't record your signature.");
      if ("kickoffUrl" in d) setKickoffUrl(typeof d.kickoffUrl === "string" ? d.kickoffUrl : null);
      if (typeof d.payUrl === "string") setPayUrl(d.payUrl);
      await load();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) { setFormError(err instanceof Error ? err.message : "Couldn't record your signature."); }
    finally { setSending(false); }
  }

  const signed = doc?.status === "signed";
  const paid = signed && !!doc?.paidAt;
  const active = doc?.status === "open" || signed;
  const facts = doc ? agreementFacts(doc.content) : null;
  const client = facts?.company || doc?.client || "";
  const provider = doc?.provider || brand.businessName;
  const checkout = doc?.payUrl === undefined ? payUrl : doc.payUrl;
  const setup = facts?.setup || "";
  const monthly = facts?.monthly || "";
  const noSetupDue = signed && /^\$0(?:\.00)?$/.test(setup);
  // Steps: 0 sign, 1 pay, 2 kickoff. Everything before the current step is done.
  const step = paid || noSetupDue ? 2 : signed ? 1 : 0;
  const steps = ["Sign agreement", "Pay setup fee", "Kickoff"];
  const body = useMemo(() => withSections(doc ? markdownToHtml(doc.content.replace(/^# [^\n]*\n/, "")) : ""), [doc]);
  // Plain-English cancellation line, read from the agreement itself; nothing is invented here.
  const notice = doc ? /cancel at any time with \*\*(\d+) days'? notice\*\*/i.exec(doc.content)?.[1] : undefined;
  const cancel = notice ? `Any time, with ${notice} days' notice` : facts?.term || "See Section 4";
  const owner = facts?.owner ? `${facts.owner}${facts.ownerTitle ? `, ${facts.ownerTitle}` : ""}` : "";

  // Highlight the section being read in the contents rail.
  useEffect(() => {
    if (!body.sections.length) return;
    const heads = [...body.sections.map(s => s.id), "signature"].map(id => document.getElementById(id)).filter((h): h is HTMLElement => !!h);
    const io = new IntersectionObserver(entries => {
      const seen = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (seen) setActiveId(seen.target.id);
    }, { rootMargin: "-90px 0px -65% 0px" });
    heads.forEach(h => io.observe(h));
    return () => io.disconnect();
  }, [body]);

  return (
    <div className="sg-page" data-state={!doc || !active ? "notice" : paid ? "paid" : signed ? "signed" : "open"}>
      <header className="sg-top">
        <div className="sg-top-in">
          <BrandLogo mono className="sg-logo" title={brand.businessName} />
          {active && doc && <>
            <span className="sg-divider" aria-hidden="true" />
            <div className="sg-title">
              <span className="sg-title-main">Service agreement</span>
              <span className="sg-title-sub">{client}</span>
            </div>
            <span className="sg-pill" data-tone={signed ? "good" : "wait"}><i aria-hidden="true" />{paid ? "Signed and paid" : signed ? "Signed" : "Awaiting signature"}</span>
            <button type="button" className="sg-btn sg-btn-ghost sg-dl" onClick={() => { if (signed) window.location.assign(`/api/sign?token=${encodeURIComponent(token)}&download=pdf`); else window.print(); }} aria-label="Download PDF">{Icon.download}<span>Download PDF</span></button>
          </>}
        </div>
      </header>

      <main className="sg-main">
        {error ? (
          <section className="sg-notice" role="alert">
            <span className="sg-notice-icon">{Icon.alert}</span>
            <h1>This link isn&apos;t available</h1>
            <p>{error} Ask {doc?.providerSigner || "the person who sent it"} for a new signing link.</p>
          </section>
        ) : !doc ? (
          <section className="sg-loading" aria-busy="true" aria-label="Loading agreement">
            <span /><span /><span />
          </section>
        ) : !active ? (
          <section className="sg-notice">
            <span className="sg-notice-icon">{Icon.alert}</span>
            <h1>{doc.status === "expired" ? "This signing link has expired" : "This agreement was updated"}</h1>
            <p>{doc.status === "expired" ? "Links expire for your security." : "The terms changed after this link was sent, so it no longer works."} Reply to {doc.providerSigner || "Cinder"} and they&apos;ll send you a fresh link.</p>
          </section>
        ) : <>
          <ol className="sg-steps" aria-label="Progress">
            {steps.map((s, i) => (
              <li key={s} data-state={i < step ? "done" : i === step ? "current" : "todo"} aria-current={i === step ? "step" : undefined}>
                <span className="sg-step-dot">{i < step ? Icon.check : i + 1}</span>
                <span className="sg-step-label">{s}</span>
              </li>
            ))}
          </ol>

          {signed && (
            <section className="sg-handoff" aria-labelledby="sg-handoff-title">
              <div className="sg-handoff-head">
                <span className="sg-check">{Icon.check}</span>
                <div>
                  <p className="sg-eyebrow">Signed by {doc.signerName} · {fmt(doc.signedAt)}</p>
                  <h1 id="sg-handoff-title">{paid ? "You're all set" : "Agreement signed"}</h1>
                  <p className="sg-lede">{paid ? "Your setup payment is in. Here's what happens next." : checkout ? "One last step: pay the setup fee so we can start onboarding." : noSetupDue ? "No setup payment is due. You can start kickoff." : `${doc.providerSigner || "Cinder"} will send your setup payment details separately.`}</p>
                </div>
              </div>
              {paid ? (
                <ol className="sg-next">
                  <li><b>Kickoff call</b><span>We&apos;ll email you to schedule a short kickoff call.</span></li>
                  <li><b>Kickoff checklist</b><span>Complete your intake so we can confirm access and the next milestone.{kickoffUrl && <> <a href={kickoffUrl}>Open the checklist</a></>}</span></li>
                  <li><b>Build and launch</b><span>We build your system and walk you through it before it goes live.</span></li>
                </ol>
              ) : checkout ? (
                <div className="sg-pay" id="payment">
                  <div className="sg-pay-amount">
                    <span>Setup fee, due now</span>
                    <strong>{setup || "See Fees"}</strong>
                    {monthly && <small>Then {monthly} a month, as set out in Section 2.</small>}
                  </div>
                  <div className="sg-pay-action" style={checkout === "#payment" ? { width: "min(360px, 100%)" } : undefined}>
                    {checkout === "#payment"
                      ? <SetupPayment token={token} amount={setup || "setup fee"} refresh={load}>{Icon.arrow}</SetupPayment>
                      : <a className="sg-btn sg-btn-pri sg-btn-lg" href={checkout}>Pay {setup || "setup fee"}{Icon.arrow}</a>}
                    <small>{Icon.lock}Secure checkout by Stripe</small>
                  </div>
                </div>
              ) : null}
              {kickoffUrl && !paid && <p className="sg-handoff-foot"><a href={kickoffUrl}>Open the kickoff checklist</a></p>}
            </section>
          )}

          <div className="sg-columns">
            <article id="agreement" className="sg-sheet">
              <header className="sg-cover">
                <p className="sg-eyebrow">{doc.docNo || "Agreement number pending"} · {signed ? `Signed ${fmtDay(doc.signedAt || new Date())}` : "Effective on signature"}</p>
                <h1>Service agreement</h1>
                <div className="sg-parties">
                  <div><span>Provider</span><strong>{provider}</strong></div>
                  <div><span>Client</span><strong>{client}</strong>{owner && <small>Prepared for {owner}</small>}</div>
                </div>
              </header>

              <section className="sg-short" aria-labelledby="sg-short-title">
                <h2 id="sg-short-title">The short version</h2>
                <dl>
                  <div><dt>What you get</dt><dd>{facts?.plan || "The system in Schedule A"}<small>Built and run for you. Details in Schedule A.</small></dd></div>
                  <div><dt>Setup</dt><dd>{setup || "See Fees"}<small>One time, due when you sign.</small></dd></div>
                  <div><dt>Monthly</dt><dd>{monthly || "See Fees"}<small>Starts as set out in Schedule A.</small></dd></div>
                  <div><dt>Cancel</dt><dd>{cancel}{notice && <small>No minimum term.</small>}</dd></div>
                </dl>
                <p>A plain-English summary. If anything here differs from the terms below, the terms below control.</p>
              </section>

              <div className="sg-legal" dangerouslySetInnerHTML={{ __html: body.html }} />

              <section id="signature" className="sg-signature" aria-labelledby="sg-sign-title">
                <div className="sg-sign-head">
                  <h2 id="sg-sign-title">{signed ? `Signed for ${client}` : `Sign for ${client}`}</h2>
                  {!signed && <p>Type your full legal name. It becomes your electronic signature on this agreement.</p>}
                </div>
                {signed ? (<>
                  <div className="sg-sigbox" data-signed="true">
                    <span className="sg-sig-ink">{doc.signerName}</span>
                    <div className="sg-sig-cap"><span>{doc.signerName}{doc.signerTitle ? `, ${doc.signerTitle}` : ""}</span><span>{fmt(doc.signedAt)}</span></div>
                  </div>
                  <div className="sg-cert" aria-label="Signature certificate">
                    <h3>{Icon.shield}Signature certificate</h3>
                    <dl>
                      <div><dt>Document</dt><dd>{doc.docNo || "—"}</dd></div>
                      <div><dt>Signed by</dt><dd>{doc.signerName}{doc.signerTitle ? `, ${doc.signerTitle}` : ""}</dd></div>
                      {doc.certificate?.email && <div><dt>Email</dt><dd>{doc.certificate.email}</dd></div>}
                      <div><dt>Signed at</dt><dd>{fmt(doc.signedAt)}</dd></div>
                      {doc.certificate?.ip && <div><dt>IP address</dt><dd>{doc.certificate.ip}</dd></div>}
                      {doc.certificate?.hash && <div><dt>Fingerprint</dt><dd className="sg-mono" title={doc.certificate.hash}>SHA-256 {doc.certificate.hash.slice(0, 16)}…{doc.certificate.hash.slice(-8)}</dd></div>}
                    </dl>
                    <p>The fingerprint is calculated from the exact text signed. Any change to the agreement would change it.</p>
                  </div>
                </>) : (
                  <form onSubmit={sign} noValidate={false}>
                    <div className="sg-fields">
                      <label><span>Full legal name</span><input required autoComplete="name" placeholder="Jane Smith" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
                      <label><span>Title <em>Optional</em></span><input autoComplete="organization-title" placeholder="Owner" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
                      <label className="sg-wide"><span>Email <em>For your signed copy</em></span><input required type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
                    </div>
                    <div className="sg-sigbox" aria-label="Signature preview" data-empty={!form.name.trim()}>
                      <span className="sg-sig-ink">{form.name.trim() || "Your signature"}</span>
                      <div className="sg-sig-cap"><span>Signature</span><span>{fmtDay(new Date())}</span></div>
                    </div>
                    <label className="sg-consent">
                      <input type="checkbox" checked={form.consent} onChange={e => setForm({ ...form, consent: e.target.checked })} />
                      <span>{doc.consent}</span>
                    </label>
                    {formError && <p className="sg-error" role="alert">{Icon.alert}{formError}</p>}
                    <div className="sg-sign-actions">
                      <button className="sg-btn sg-btn-pri sg-btn-lg" disabled={sending || !form.consent}>{sending ? "Signing…" : "Sign agreement"}</button>
                      <small>{Icon.lock}Your name, the time, your IP address and browser are recorded with the exact text you signed.</small>
                    </div>
                  </form>
                )}
              </section>
            </article>

            <div className="sg-side">
            <aside className="sg-summary" aria-label="Agreement summary">
              <h2>Summary</h2>
              <dl>
                <div><dt>Client</dt><dd>{client}</dd></div>
                <div><dt>Scope</dt><dd>{facts?.plan || "See Schedule A"}</dd></div>
                <div><dt>Setup fee</dt><dd>{setup || "See Fees"}</dd></div>
                <div><dt>Monthly fee</dt><dd>{monthly || "See Fees"}</dd></div>
                <div><dt>Term</dt><dd>{facts?.term || (doc && /month to month/i.test(doc.content) ? "Month to month" : "See Section 4")}</dd></div>
                <div><dt>Included</dt><dd>{facts?.usage || (facts?.texts ? `${facts.texts} texts a month` : "See Usage")}</dd></div>
              </dl>
              <div className="sg-due"><span>{paid ? "Setup paid" : "Due today"}</span><strong>{setup || "See Fees"}</strong></div>
              {!signed && <a className="sg-btn sg-btn-pri sg-btn-block" href="#signature">Review and sign</a>}
              {signed && !paid && checkout && <a className="sg-btn sg-btn-pri sg-btn-block" href={checkout}>Pay {setup || "setup fee"}</a>}
              <p className="sg-secure">{Icon.lock}Secure electronic signature</p>
            </aside>
            {body.sections.length > 2 && (
              <nav className="sg-toc" aria-label="Sections">
                <h2>Contents</h2>
                <ol>
                  {body.sections.map(s => (
                    <li key={s.id}><a href={`#${s.id}`} aria-current={activeId === s.id ? "location" : undefined}>{s.label}</a></li>
                  ))}
                  <li><a href="#signature" aria-current={activeId === "signature" ? "location" : undefined}>{signed ? "Signature and certificate" : "Sign"}</a></li>
                </ol>
              </nav>
            )}
            </div>
          </div>

          {!signed && (
            <div className="sg-mobile">
              <div><span>Due today</span><strong>{setup || "See Fees"}</strong></div>
              <a className="sg-btn sg-btn-pri" href="#signature">Sign agreement</a>
            </div>
          )}
          {signed && !paid && checkout && (
            <div className="sg-mobile">
              <div><span>Setup fee</span><strong>{setup || "See Fees"}</strong></div>
              <a className="sg-btn sg-btn-pri" href={checkout}>Pay now</a>
            </div>
          )}
        </>}
      </main>
    </div>
  );
}
