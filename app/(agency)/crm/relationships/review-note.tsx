"use client";
import { useState } from "react";
import { acceptReview, suggest } from "./actions";

export default function ReviewNote({
  kind,
  id,
  notes,
}: {
  kind: string;
  id: string;
  notes: string;
}) {
  const [task, setTask] = useState(""),
    [recap, setRecap] = useState(""),
    [quote, setQuote] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [saved, setSaved] = useState(false),
    [key, setKey] = useState("");
  async function generate() {
    setBusy(true);
    setNotice("");
    try {
      const r = await suggest(kind, id);
      if (r.error) setNotice(r.error);
      else {
        setTask(r.task || "");
        setQuote(r.quote || "");
        setRecap(r.recap || "");
        setNotice(
          r.task
            ? "Review the suggestion below."
            : "No explicit commitment found in the source.",
        );
      }
    } catch {
      setNotice("Review unavailable. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="rel-review">
      <summary>Review next step</summary>
      <form
        action={async (data) => {
          const token = key || crypto.randomUUID();
          setKey(token);
          data.set("requestId", token);
          setBusy(true);
          try {
            const r = await acceptReview(data);
            setNotice(r.error || "Task saved to the contact.");
            setSaved(!!r.ok);
          } catch {
            setNotice("Save could not be confirmed. Retry to check.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="quote" value={quote} />
        <button
          type="button"
          disabled={busy || saved || !notes}
          onClick={generate}
        >
          Suggest from source notes
        </button>
        {quote && <blockquote>{quote}</blockquote>}
        <label>
          Recap
          <textarea
            name="recap"
            value={recap}
            onChange={(e) => setRecap(e.target.value)}
          />
        </label>
        <label>
          Next action
          <input
            name="task"
            required
            maxLength={240}
            value={task}
            onChange={(e) => setTask(e.target.value)}
          />
        </label>
        <label>
          Due date, if agreed
          <input type="date" name="due" />
        </label>
        {["meeting", "deal"].includes(kind) && (
          <label>
            <input type="checkbox" name="updateDeal" value="yes" /> Update the
            linked deal’s next step
          </label>
        )}
        <button disabled={busy || saved}>Create task</button>
        {notice && <p role="status">{notice}</p>}
      </form>
    </details>
  );
}
