"use client";
import { useState } from "react";
import Link from "next/link";
import type { Hub } from "./page";
import type { ApprovalReview } from "@/lib/ops-alerts";
import type { Message } from "@/lib/client-ops";
import ApprovalInspector from "../../needs-you/approval-inspector";
import "../../needs-you/dashboard.css";
import "./engagement.css";

type Asset = { url: string; owner: string; version: string };
export type EngagementData = {
  name: string;
  owner: string;
  timezone: string;
  target: string | null;
  meeting: { title: string; at: string; allDay: boolean } | null;
  portal: string | null;
  scope: string | null;
  setupFee: number;
  monthlyFee: number;
  messages: Message[];
  assets: Record<string, Asset>;
  billingTrigger: string | null;
};
const money = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
const emptyAsset: Asset = { url: "", owner: "", version: "" };

async function saveDetails(
  project: string,
  action: string,
  fields: Record<string, string>,
) {
  const result = await fetch("/api/client-ops", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project, action, ...fields }),
  });
  if (!result.ok)
    throw new Error((await result.json()).error || "Couldn’t save details.");
}

function Deliverable({
  name,
  steps,
  asset,
  project,
  refresh,
}: {
  name: string;
  steps: Hub["milestones"];
  asset: Asset;
  project: string;
  refresh: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(asset);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const next =
    steps.find((s) => s.status === "blocked") ??
    steps.find((s) => s.status !== "done");
  const status =
    next?.status === "blocked"
      ? "Blocked"
      : !next
        ? "Complete"
        : steps.some((s) => ["in_progress", "done"].includes(s.status))
          ? "In progress"
          : "Planned";
  return (
    <article className="eng-deliverable">
      <div className="eng-row">
        <div>
          <h3>{name}</h3>
          <small>
            {asset.owner || "Unassigned"}
            {asset.version && " · " + asset.version}
          </small>
        </div>
        <span className="eng-status" data-status={status}>
          {status}
        </span>
      </div>
      <p>{(next ?? steps[steps.length - 1]).title.split(" · ").pop()}</p>
      <div className="eng-row">
        <details>
          <summary>
            {steps.filter((s) => s.status === "done").length} of {steps.length}{" "}
            milestones complete
          </summary>
          <ul>
            {steps.map((s) => (
              <li key={s.id}>
                {s.title.split(" · ").pop()}{" "}
                <small>{s.status.replaceAll("_", " ")}</small>
              </li>
            ))}
          </ul>
        </details>
      </div>
      <div className="eng-tools">
        {asset.url && (
          <a href={asset.url} target="_blank" rel="noreferrer">
            Open preview ↗
          </a>
        )}
        <button
          onClick={() => {
            setDraft({ ...asset, url: asset.url ? new URL(asset.url, window.location.origin).href : "" });
            setError("");
            setEditing(!editing);
          }}
        >
          {editing ? "Cancel" : "Edit details"}
        </button>
      </div>
      {editing && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await saveDetails(project, "engagement-asset", {
                group: name,
                ...draft,
              });
              refresh();
              setEditing(false);
            } catch (e) {
              setError(String(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          {(["owner", "version", "url"] as const).map((key) => (
            <label key={key}>
              {key === "url"
                ? "Preview URL"
                : key === "owner"
                  ? "Delivery owner"
                  : "Version"}
              <input
                type={key === "url" ? "url" : "text"}
                value={draft[key]}
                onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
              />
            </label>
          ))}
          {error && <p role="alert">{error}</p>}
          <button disabled={busy}>Save details</button>
        </form>
      )}
    </article>
  );
}

function NewMilestone({
  projectId,
  groups,
  onSaved,
}: {
  projectId: string;
  groups: string[];
  onSaved: () => void;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="eng-create"
      onSubmit={async (event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const group = String(fields.get("group")).trim();
        const milestone = String(fields.get("milestone")).trim();
        if (!group || !milestone || group.includes(" · ")) {
          setError("Enter a deliverable and milestone name.");
          return;
        }
        setBusy(true);
        setError("");
        try {
          const response = await fetch("/api/project-milestones", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              projectId,
              title: group + " · " + milestone,
              dueAt: fields.get("due") || null,
            }),
          });
          if (!response.ok)
            throw new Error(
              (await response.json()).error || "Couldn’t add the milestone.",
            );
          onSaved();
        } catch (error) {
          setError(
            error instanceof Error
              ? error.message
              : "Couldn’t add the milestone.",
          );
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        Deliverable
        <input
          autoFocus
          name="group"
          list="eng-groups"
          placeholder="e.g. Website"
          required
          maxLength={80}
        />
      </label>
      <datalist id="eng-groups">
        {groups.map((g) => (
          <option value={g} key={g} />
        ))}
      </datalist>
      <label>
        Milestone
        <input
          name="milestone"
          required
          placeholder="e.g. Approve the mobile layout"
          maxLength={150}
        />
      </label>
      <label>
        Due date
        <input type="date" name="due" />
      </label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>{busy ? "Saving…" : "Save milestone"}</button>
    </form>
  );
}

export default function Engagement({
  hub,
  refresh,
}: {
  hub: Hub;
  refresh: () => void;
}) {
  const e = hub.engagement,
    c = hub.client;
  const [review, setReview] = useState<ApprovalReview | null>(null);
  const [adding, setAdding] = useState(false);
  const [billing, setBilling] = useState(false);
  const [trigger, setTrigger] = useState(e.billingTrigger ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const notes = e.messages
    .filter((m) => m.status === "changes")
    .map((m) => ({
      key: m.key,
      label: m.label,
      body: m.body,
      note: m.clientNote || "A revision was requested.",
    }));
  const groups = new Map<string, Hub["milestones"]>();
  for (const step of hub.milestones.filter((m) => m.status !== "cancelled")) {
    const key = step.title.includes(" · ")
      ? step.title.split(" · ")[0]
      : "Project milestones";
    const list = groups.get(key) ?? [];
    list.push(step);
    groups.set(key, list);
  }
  const meeting = e.meeting;
  return (
    <section className="eng">
      <div className="eng-context">
        <span>{hub.summary.stage.label}</span>
        <strong>{e.name}</strong>
        <small>Workspace owner · {e.owner || "Unassigned"}</small>
      </div>
      <div className="eng-columns">
        <div>
          {notes.length > 0 && (
            <section className="eng-decision">
              <small>Client feedback</small>
              <h2>{notes[0].label}</h2>
              <p>{notes[0].note}</p>
              <button
                onClick={() =>
                  setReview({ client: c.name, projectId: c.id, notes })
                }
              >
                Review feedback →
              </button>
            </section>
          )}
          {!notes.length && e.messages.length > 0 && (
            <div className="eng-review-state" role="status">
              <strong>Message approval</strong>
              <span>
                {e.messages.every((m) => m.status === "approved")
                  ? "Client approved"
                  : "Awaiting client review"}
              </span>
            </div>
          )}
          {review && (
            <ApprovalInspector
              review={review}
              onClose={() => setReview(null)}
              onSaved={refresh}
            />
          )}
          <div className="eng-sectionhead">
            <h2>Deliverables</h2>
            <span>{groups.size}</span>
            <button
              className="eng-add"
              onClick={() => setAdding(!adding)}
              aria-expanded={adding}
            >
              {adding ? "Cancel" : "+ Add milestone"}
            </button>
          </div>
          {adding && (
            <NewMilestone
              projectId={c.id}
              groups={[...groups.keys()].filter(
                (key) => key !== "Project milestones",
              )}
              onSaved={() => {
                setAdding(false);
                refresh();
              }}
            />
          )}
          {Array.from(groups, ([name, steps]) => (
            <Deliverable
              key={name}
              name={name}
              steps={steps}
              asset={e.assets[name] ?? emptyAsset}
              project={c.id}
              refresh={refresh}
            />
          ))}
          {!groups.size && (
            <p>
              No milestones yet.{" "}
              <Link href={`/crm/projects?project=${c.id}`}>
                Open delivery plan
              </Link>
            </p>
          )}
        </div>
        <aside>
          <section>
            <h2>Next commitment</h2>
            <strong>
              {meeting?.title ||
                hub.summary.delivery.next?.title ||
                "No commitment scheduled"}
            </strong>
            {meeting && (
              <p>
                {new Date(meeting.at).toLocaleString("en-US", {
                  timeZone: e.timezone,
                  dateStyle: "medium",
                  ...(!meeting.allDay && { timeStyle: "short" }),
                })}{" "}
                · {e.timezone}
              </p>
            )}
            {e.target && (
              <p>
                Launch target ·{" "}
                {new Date(e.target + "T12:00:00").toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </p>
            )}
          </section>
          <section>
            <h2>Commercial terms</h2>
            <dl>
              <div>
                <dt>Setup fee</dt>
                <dd>{money(e.setupFee)}</dd>
              </div>
              <div>
                <dt>Monthly fee</dt>
                <dd>{money(e.monthlyFee)}</dd>
              </div>
            </dl>
            <h4>Billing starts</h4>
            <p>{e.billingTrigger || "Trigger not recorded"}</p>
            <button
              onClick={() => {
                setTrigger(e.billingTrigger ?? "");
                setError("");
                setBilling(!billing);
              }}
            >
              {billing ? "Cancel" : "Edit billing trigger"}
            </button>
            {billing && (
              <form
                onSubmit={async (ev) => {
                  ev.preventDefault();
                  setSaving(true);
                  try {
                    await saveDetails(c.id, "billing-trigger", { trigger });
                    refresh();
                    setBilling(false);
                    setError("");
                  } catch (e) {
                    setError(String(e));
                  } finally {
                    setSaving(false);
                  }
                }}
              >
                <label>
                  Agreed billing trigger
                  <input
                    value={trigger}
                    maxLength={300}
                    onChange={(ev) => setTrigger(ev.target.value)}
                  />
                </label>
                <button disabled={saving}>Save trigger</button>
                {error && <p role="alert">{error}</p>}
              </form>
            )}
            {e.scope ? (
              <details className="eng-scope">
                <summary>Read signed scope</summary>
                <pre>{e.scope}</pre>
              </details>
            ) : (
              c.dealId && (
                <Link href={`/crm/deals/${c.dealId}#agreement`}>
                  Open agreement
                </Link>
              )
            )}
          </section>
        </aside>
      </div>
    </section>
  );
}
