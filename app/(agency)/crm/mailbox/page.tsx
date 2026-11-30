"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import "./mailbox.css";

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
function Message({
  draft,
  refresh,
  onSave,
}: {
  draft: Draft;
  refresh: () => void;
  onSave: (d: Draft) => void;
}) {
  const [subject, S] = useState(draft.subject),
    [body, B] = useState(draft.body),
    [version, V] = useState(draft.version);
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
            "Return only the email body. Use the contact history and the existing intent: " +
            subject,
        });
        B(result.draft);
        N("Review the new wording and save your edits.");
      } else if (action === "send") {
        await post("/api/gmail/send", {
          contactId: draft.id,
          step: draft.step,
          subject,
          body,
        });
        refresh();
      } else {
        const result = await post("/api/email-drafts", {
          id: draft.id,
          step: draft.step,
          subject,
          body,
          version,
          action,
        });
        V(result.version);
        if (action === "dismiss") refresh();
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
      </header>
      <h2>{draft.company}</h2>
      <p className="mb-address">To {draft.email}</p>
      <fieldset disabled={busy}>
        <label>
          Subject
          <input
            value={subject}
            maxLength={200}
            onChange={(e) => S(e.target.value)}
          />
        </label>
        <label>
          Message
          <textarea
            rows={10}
            value={body}
            maxLength={10000}
            onChange={(e) => B(e.target.value)}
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
      <p role="status">{busy ? "Working…" : notice}</p>
      <Link href={"/crm?contact=" + draft.id}>Open contact history ↗</Link>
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
  useEffect(() => {
    let active = true;
    L(true);
    E("");
    post("/api/email-drafts", { action: "list", offset })
      .then((d) => {
        if (active) {
          setRows(d.rows);
          select("");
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
  }, [offset, rev]);
  const draft = rows.find((r) => r.id === selected) || rows[0];
  return (
    <main className="mb-page">
      <header className="mb-head">
        <div>
          <h1>Email drafts</h1>
          <p>
            Your introductions and due follow-ups are prepared automatically.
          </p>
        </div>
        <Link href="/crm/email#automation">Sending settings ↗</Link>
      </header>
      <div className="mb-window">
        <aside>
          <h2>
            Ready for review{" "}
            <span>{loading ? "…" : (rows[0]?.total ?? 0)}</span>
          </h2>
          {!loading &&
            !error &&
            rows.map((r) => (
              <button
                className="mb-row"
                key={r.id}
                aria-pressed={draft?.id === r.id}
                onClick={() => select(r.id)}
              >
                <i data-tone={r.company.charCodeAt(0) % 5}>
                  {(r.company || r.email).slice(0, 1).toUpperCase()}
                </i>
                <span>
                  <strong>{r.company || r.email}</strong>
                  <small>{r.subject}</small>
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
            onSave={(next) =>
              setRows((old) => old.map((r) => (r.id === next.id ? next : r)))
            }
            refresh={() => reload(rev + 1)}
          />
        ) : (
          <div className="mb-empty">
            <h2>You’re caught up</h2>
            <p>
              New prospects with email addresses and follow-ups that become due
              will appear here.
            </p>
            <Link href="/crm">View prospects →</Link>
          </div>
        )}
      </div>
    </main>
  );
}
