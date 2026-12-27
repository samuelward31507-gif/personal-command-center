"use client";
import { I } from "../../ui/icon-set";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import "./mailbox.css";
import "../outreach-surface.css";
import ConsultingWorkspace from "../needs-you/consulting-workspace";

type Draft = {
  id: string;
  step: string;
  subject: string;
  body: string;
  company: string;
  email: string;
  version: number;
  total: number;
};
type Edit = Pick<Draft, "subject" | "body" | "version">;
type Automation = { enabled: boolean; perDay: number };
const draftKey = (draft: Draft) => draft.id + "/" + draft.step;
const labels: Record<string, string> = {
  intro: "Introduction",
  follow_up: "Follow-up",
  breakup: "Final follow-up",
};
const reason: Record<string, string> = {
  intro: "First email to this prospect.",
  follow_up: "The introduction was sent at least three days ago.",
  breakup: "The last follow-up was sent at least four days ago.",
};
async function post(url: string, data: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await res.json().catch(() => ({}));
  if (!res.ok) throw Error(result.error || "Could not complete this action.");
  return result;
}
function Message({ draft, edit, onEdit, automation, refresh, onSave }: {
  draft: Draft;
  edit?: Edit;
  onEdit: (edit?: Edit) => void;
  automation: Automation | null;
  refresh: (notice: string) => void;
  onSave: (draft: Draft) => void;
}) {
  const { subject, body, version } = edit ?? draft;
  function update(changes: Partial<Pick<Edit, "subject" | "body">>) {
    const next = { subject, body, version, ...changes };
    onEdit(next.subject === draft.subject && next.body === draft.body ? undefined : next);
    N("");
  }
  const [busy, setBusy] = useState(false),
    [notice, N] = useState("");
  async function act(action: "rewrite" | "send" | "save" | "dismiss") {
    setBusy(true);
    N("");
    try {
      if (action === "rewrite") {
        const result = await post("/api/outreach-desk", {
          id: draft.id,
          channel: "email",
          goal: draft.step === "intro" ? "Start a conversation" : "Follow up",
          note:
            "Return only the email body. Offer the free 15-minute business audit. Explain one reason it matters to this contact, the written plan they keep, and invite a reply. Use only supported facts. Subject: " +
            subject,
        });
        update({ body: result.draft });
        N("Review the new wording and save your edits.");
      } else if (action === "send") {
        await post("/api/gmail/send", {
          contactId: draft.id,
          step: draft.step,
          subject,
          body,
        });
        onEdit();
        refresh("Email sent to " + draft.email + ".");
      } else {
        const result = await post("/api/email-drafts", {
          id: draft.id,
          step: draft.step,
          subject,
          body,
          version,
          action,
        });
        onEdit();
        if (action === "dismiss") refresh("Draft dismissed for " + draft.email + ".");
        else {
          onSave({ ...draft, subject, body, version: result.version });
          N("Edits saved.");
        }
      }
    } catch (e) {
      N(e instanceof Error ? e.message : "Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="mb-message">
      <header>
        <span className={"mb-pill " + draft.step}>{labels[draft.step]}</span>
        <p>{reason[draft.step]}</p>
        <div className="mb-delivery">{draft.step !== "intro"
          ? "Due follow-up · Sent during hourly Autopilot runs when enabled."
          : automation === null ? "Introduction · Sending settings unavailable."
          : automation.enabled ? `Autopilot on · Up to ${automation.perDay} introductions per day across your workspace.`
          : "Manual send · Autopilot for introductions is off."}</div>
      </header>
      <h2>{draft.company}</h2>
      <p className="mb-address">To {draft.email}</p>
      <fieldset disabled={busy}>
        <label>
          Subject
          <input
            value={subject}
            maxLength={200}
            onChange={(e) => update({ subject: e.target.value })}
          />
        </label>
        <label>
          Message
          <textarea
            rows={10}
            value={body}
            maxLength={10000}
            onChange={(e) => update({ body: e.target.value })}
          />
        </label>
        <div className="mb-tools">
          <button
            disabled={!body.trim() || !subject.trim()}
            onClick={() => act("send")}
          >
            Send email
          </button>
          <button onClick={() => act("save")}>Save edits</button>
          <button onClick={() => act("rewrite")}>Rewrite with AI</button>
          <button onClick={() => act("dismiss")}>Dismiss</button>
        </div>
      </fieldset>
      <p role="status">{busy ? "Working…" : notice || (edit ? "Unsaved edits · Save to update the outgoing email." : "")}</p>
      <Link href={"/crm?contact=" + draft.id}>Open contact history<I n="link" side="r" /></Link>
    </section>
  );
}
export default function DraftInbox() {
  const [rows, setRows] = useState<Draft[]>([]),
    [selected, select] = useState(""),
    [offset, setOffset] = useState(0),
    [rev, reload] = useState(0),
    [loading, L] = useState(true),
    [error, E] = useState("");
  const [step, setStep] = useState("");
  const [reading, setReading] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const back = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    function sync() {
      const id = location.hash.match(/^#draft-([a-z0-9-]+)$/i)?.[1];
      if (id) select(id);
      setReading(!!id);
      if (!id) requestAnimationFrame(() => trigger.current?.focus());
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    if (reading && !loading) back.current?.focus();
  }, [reading, loading]);
  function closeDraft() {
    if (trigger.current && location.hash.startsWith("#draft-")) {
      history.back();
      return;
    }
    history.replaceState(history.state, "", location.pathname + location.search);
    setReading(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [automation, setAutomation] = useState<Automation | null>(null);
  const [confirmation, setConfirmation] = useState("");
  useEffect(() => {
    let active = true;
    L(true);
    E("");
    post("/api/email-drafts", { action: "list", offset, step })
      .then((d) => {
        if (active) {
          setRows(d.rows);
          setAutomation(d.automation);
          if (!location.hash.startsWith("#draft-")) select("");
          if (!d.rows.length && offset) setOffset(0);
        }
      })
      .catch((e) => {
        if (active) E(e.message);
      })
      .finally(() => {
        if (active) L(false);
      });
    return () => {
      active = false;
    };
  }, [offset, rev, step]);
  const draft = rows.find((r) => r.id === selected) || (reading ? undefined : rows[0]);
  return (
    <main className="mb-page" data-reading={reading && !!draft && !loading && !error}>
      <header className="mb-head">
        <div>
          <h1>Email drafts</h1>
          <p>
            Review the next email, edit the wording, or let Autopilot send it.
          </p>
        </div>
        <div className="mb-tools">
          <a href="/api/gmail/connect">Add Gmail inbox</a>
        </div>
      </header>
      <ConsultingWorkspace onDraftsPage />
      {confirmation && <p className="mb-confirm" role="status">{confirmation}</p>}
      <button className="mb-back" ref={back} onClick={closeDraft}><I n="back" side="l" />Draft queue</button>
      <div className="mb-window">
        <aside>
          <h2>
            Draft queue{" "}
            <span>{loading ? "…" : (rows[0]?.total ?? 0)}</span>
          </h2>
          <label className="mb-filter">Show <select value={step} onChange={e => {setStep(e.target.value); setOffset(0);}}>
            <option value="">All drafts</option>{Object.entries(labels).map(([value,label])=><option key={value} value={value}>{label}</option>)}
          </select></label>
          {!loading &&
            !error &&
            rows.map((r) => (
              <button
                className="mb-row"
                key={r.id}
                aria-pressed={draft?.id === r.id}
                onClick={event => {
                  select(r.id);
                  if (window.matchMedia("(max-width: 740px)").matches) {
                    trigger.current = event.currentTarget;
                    location.hash = "draft-" + r.id;
                  }
                }}
              >
                <i data-tone={r.company.charCodeAt(0) % 5}>
                  {(r.company || r.email).slice(0, 1).toUpperCase()}
                </i>
                <span>
                  <strong>{r.company || r.email}</strong>
                  <em className={"mb-stage " + r.step}>{labels[r.step]}</em>
                  <small>{edits[draftKey(r)] ? "Unsaved · " + edits[draftKey(r)].subject : r.subject}</small>
                </span>
              </button>
            ))}
          {(offset > 0 || rows[0]?.total > offset + 50) && (
            <div className="mb-tools">
              <button
                disabled={!offset || loading}
                onClick={() => setOffset(offset - 50)}
              >
                Previous
              </button>
              <button
                disabled={loading || rows[0]?.total <= offset + 50}
                onClick={() => setOffset(offset + 50)}
              >
                Next
              </button>
            </div>
          )}
        </aside>
        {loading ? (
          <p className="mb-empty" role="status">
            Preparing drafts…
          </p>
        ) : error ? (
          <div className="mb-empty" role="alert">
            {error} <button onClick={() => reload(rev + 1)}>Retry</button>
          </div>
        ) : draft ? (
          <Message
            key={draft.id + draft.step}
            draft={draft}
            automation={automation}
            edit={edits[draftKey(draft)]}
            onEdit={(edit) => setEdits(old => {
              const next = { ...old };
              if (edit) next[draftKey(draft)] = edit;
              else delete next[draftKey(draft)];
              return next;
            })}
            onSave={(next) =>
              setRows((old) => old.map((r) => (r.id === next.id ? next : r)))
            }
            refresh={notice => { if (reading) closeDraft(); setConfirmation(notice); reload(n => n + 1); }}
          />
        ) : (
          <div className="mb-empty">
            {reading && <button onClick={closeDraft}>Return to draft queue</button>}
            <h2>{step ? "No drafts at this stage" : "You’re caught up"}</h2>
            <p>
              New prospects with email addresses and follow-ups that become due
              will appear here.
            </p>
            <Link href="/crm">View prospects<I n="go" side="r" /></Link>
          </div>
        )}
      </div>
    </main>
  );
}
