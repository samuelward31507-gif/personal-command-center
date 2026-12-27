"use client";
import { I } from "../../../ui/icon-set";
import { useEffect, useState } from "react";
import Link from "next/link";
import { copyText } from "@/lib/copy";
import type { Channel } from "@/lib/outreach-desk";
import "../desk.css";

export default function Handoff({
  channel,
  contact,
  content,
  destination,
}: {
  channel: Channel;
  contact: string;
  content: string;
  destination?: string;
}) {
  const lines = content.split("\n"),
    hasSubject = channel === "email" && /^subject:\s*/i.test(lines[0]);
  const [subject, setSubject] = useState(
    hasSubject ? lines[0].replace(/^subject:\s*/i, "") : "",
  );
  const [body, setBody] = useState(
    hasSubject ? lines.slice(1).join("\n").trim() : content,
  );
  const [step, setStep] = useState("intro"),
    [connected, setConnected] = useState<boolean | null>(null),
    [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false),
    [notice, setNotice] = useState("");
  useEffect(() => {
    if (channel !== "email") return;
    const abort = new AbortController();
    fetch("/api/gmail", { signal: abort.signal })
      .then(async (r) => setConnected(r.ok && !!(await r.json()).connected))
      .catch(() => {
        if (!abort.signal.aborted) setConnected(false);
      });
    return () => abort.abort();
  }, [channel]);
  async function send() {
    setBusy(true);
    try {
      const response = await fetch("/api/gmail/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contactId: contact, step, subject, body }),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || "Send failed.");
      setSent(true);
      setNotice("Email sent.");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not confirm delivery.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="od-compose">
      {channel === "email" ? (
        <>
          <p>
            {connected === null
              ? "Checking Gmail…"
              : connected
                ? "Connected to Gmail"
                : "Gmail is disconnected. You can copy this draft or connect an inbox."}{" "}
            <Link href="/crm/email">Email workspace<I n="link" side="r" /></Link>
          </p>
          <label>
            Subject
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={200}
            />
          </label>
          <label>
            Email step
            <select value={step} onChange={(e) => setStep(e.target.value)}>
              <option value="intro">Introduction</option>
              <option value="follow_up">Follow-up</option>
              <option value="info">Requested information</option>
              <option value="breakup">Last follow-up</option>
            </select>
          </label>
        </>
      ) : (
        <p>Manual delivery · Log the result after the conversation.</p>
      )}
      <label>
        Message
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={8}
        />
      </label>
      <div className="od-actions">
        <button
          onClick={async () =>
            setNotice(
              (await copyText(body)) ? "Copied." : "Select the text to copy.",
            )
          }
        >
          Copy text
        </button>
        {channel === "email" && (
          <button
            disabled={
              !connected || !subject.trim() || !body.trim() || busy || sent
            }
            onClick={send}
          >
            Send email
          </button>
        )}
        {destination && (
          <a href={destination} target="_blank" rel="noreferrer">
            Open channel ↗
          </a>
        )}
        <Link
          href={"/crm/outreach-desk?contact=" + contact + "&channel=" + channel}
        >
          Log outcome →
        </Link>
      </div>
      <p role="status">{notice}</p>
    </section>
  );
}
