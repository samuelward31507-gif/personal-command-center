"use client";
import { I } from "../../../ui/icon-set";
import { useState } from "react";
import Link from "next/link";
import { openBeforeLaunch, recordedWebsiteLaunch, WEBSITE_LAUNCH_STEP } from "@/lib/client-hub";
import type { Hub } from "./page";
import type { ApprovalReview } from "@/lib/ops-alerts";
import type { Message } from "@/lib/client-ops";
import ApprovalInspector from "../../needs-you/approval-inspector";
import "../../needs-you/dashboard.css";
import "./engagement.css";

type Asset = { url: string; owner: string; version: string };
export type EngagementData = {
  name: string;
  legacyPlan?: boolean;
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

function MilestoneRow({
  step,
  refresh,
}: {
  step: Hub["milestones"][number];
  refresh: () => void;
}) {
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
  const title = step.title.split(" · ").pop();

  async function updateStatus(status: string) {
    setPending(status);
    setError("");
    try {
      const response = await fetch("/api/project-milestones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: step.id, status }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || "Couldn’t update the milestone.");
      }
      refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Couldn’t update the milestone.");
      setPending(null);
    }
  }

  const saving = pending !== null && pending !== step.status;
  return (
    <li className="eng-milestone" id={`milestone-${step.id}`}>
      <span>{title}</span>
      <select
        aria-label={`Status for ${title}`}
        value={saving ? pending : step.status}
        disabled={saving}
        onChange={(event) => void updateStatus(event.target.value)}
      >
        <option value="todo">To do</option>
        <option value="in_progress">In progress</option>
        <option value="blocked">Blocked</option>
        <option value="done">Done</option>
      </select>
      {error && <small role="alert">{error}</small>}
    </li>
  );
}

export function openMilestone(id: string) {
  const row = document.getElementById(`milestone-${id}`);
  const detail = row?.closest("details");
  if (detail) detail.open = true;
  row?.querySelector("select")?.focus();
}

function LaunchReadiness({
  milestones,
  messages,
  projectId,
  refresh,
}: {
  milestones: Hub["milestones"];
  messages: Message[];
  projectId: string;
  refresh: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function recordLaunch() {
    setSaving(true);
    setError("");
    try {
      const existing = milestones.find(step => step.title === WEBSITE_LAUNCH_STEP);
      const response = await fetch("/api/project-milestones", {
        method: existing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(existing
          ? { id: existing.id, status: "done" }
          : { projectId, title: WEBSITE_LAUNCH_STEP, status: "done" }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || "Couldn’t record the launch.");
      }
      refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Couldn’t record the launch.");
      setSaving(false);
    }
  }
  const open = openBeforeLaunch(milestones);
  const changes = messages.filter((message) => message.status === "changes");
  const awaiting = messages.filter((message) => message.status === "draft");
  const ready = open.length === 0 && changes.length === 0 && awaiting.length === 0;

  return (
    <section className="eng-launch" aria-labelledby="eng-launch-title">
      <h2 id="eng-launch-title">Launch readiness</h2>
      <div role="status">
        <strong>{ready ? "Ready for launch review" : "Open before launch"}</strong>
        {ready ? (
          <p>Delivery milestones and message reviews are complete.</p>
        ) : (
          <ul>
            {open.map((step) => (
              <li key={step.id}>
                <button type="button" className="eng-milestone-link" onClick={() => openMilestone(step.id)}>{step.title}</button>
                {step.status === "blocked" && <strong> · Blocked</strong>}
              </li>
            ))}
            {changes.map((message) => (
              <li key={message.key}>Changes requested · {message.label}</li>
            ))}
            {awaiting.map((message) => (
              <li key={message.key}>Review pending · {message.label}</li>
            ))}
          </ul>
        )}
      </div>
      {ready && (
        <div className="eng-tools">
          {confirming ? (
            <>
              <button type="button" disabled={saving} onClick={() => void recordLaunch()}>
                {saving ? "Recording…" : "Confirm production launch"}
              </button>
              <button type="button" disabled={saving} onClick={() => setConfirming(false)}>Cancel</button>
            </>
          ) : (
            <button type="button" onClick={() => setConfirming(true)}>Record launch</button>
          )}
        </div>
      )}
      {confirming && <p>Confirm once the website and chatbot are live. The client portal will show Live.</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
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
      <details className="deliverable-detail">
        <summary className="deliverable-line">
          <span className="deliverable-title">
            <span className="chevron" aria-hidden="true">
              ›
            </span>
            <span>
              <strong>{name}</strong>
              <small>
                {asset.version ||
                  (next ?? steps[steps.length - 1]).title.split(" · ").pop()}
              </small>
            </span>
          </span>
          <span className="deliverable-owner">
            {asset.owner || "Unassigned"}
          </span>
          <span className="eng-status" data-status={status}>
            {status}
          </span>
        </summary>
        <div className="deliverable-body">
          <p>
            {steps.filter((step) => step.status === "done").length} of{" "}
            {steps.length} milestones complete
          </p>
          <ul>
            {steps.map((step) => (
              <MilestoneRow key={step.id + step.status} step={step} refresh={refresh} />
            ))}
          </ul>
          <div className="eng-tools">
            {asset.url && (
              <a href={asset.url} target="_blank" rel="noreferrer">
                Open preview ↗
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setDraft({
                  ...asset,
                  url: asset.url
                    ? new URL(asset.url, window.location.origin).href
                    : "",
                });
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
                    onChange={(e) =>
                      setDraft({ ...draft, [key]: e.target.value })
                    }
                  />
                </label>
              ))}
              {error && <p role="alert">{error}</p>}
              <button disabled={busy}>Save details</button>
            </form>
          )}
        </div>
      </details>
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
  const phases = [
    ["signing", "Agreement"],
    ["kickoff", "Kickoff"],
    ["building", "Build"],
    ["live", "Live"],
  ];
  const phaseIndex = phases.findIndex(([key]) => key === hub.summary.stage.key);
  const { paid, owed, overdue } = hub.summary.money;
  const nextInvoice = hub.money
    .filter((item) => item.status === "expected" || item.status === "overdue")
    .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"))[0];
  const nextReview = hub.success?.nextReview;
  const meeting = e.meeting;
  const launchedAt = recordedWebsiteLaunch(hub.milestones)?.completedAt;
  const launchDate = launchedAt ?? e.target;
  const nextMilestone = hub.summary.delivery.next;
  const nextMilestoneRow = hub.milestones.find(step => step.title === nextMilestone?.title &&
    step.status !== "done" && step.status !== "cancelled");
  const kickoffPending = c.dealId && hub.summary.stage.key === "kickoff";
  const blocked = hub.milestones.filter(step => step.status === "blocked").length;
  const launchDateLabel = launchDate ? new Date(launchedAt ?? launchDate + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: launchedAt ? e.timezone || "UTC" : "UTC",
  }) : null;
  return (
    <section className="eng">
      <div className="eng-columns">
        <div className="eng-work">
          <header className="eng-project">
            <div>
              <span className="field-name">Project</span>
              <h2>{e.name}</h2>
            </div>
            {phaseIndex < 0 ? (
              <span className="stage-name">{hub.summary.stage.label}</span>
            ) : (
              hub.summary.delivery.total > 0 && (
                <span className="phase-progress">
                  {hub.summary.delivery.done}/{hub.summary.delivery.total}{" "}
                  milestones
                </span>
              )
            )}
          </header>
          {phaseIndex >= 0 && (
            <ol className="eng-phase" aria-label="Project stages">
              {phases.map(([key, label], index) => (
                <li
                  key={key}
                  className={index < phaseIndex ? "past" : undefined}
                  aria-current={index === phaseIndex ? "step" : undefined}
                >
                  {label}
                </li>
              ))}
            </ol>
          )}
          <dl className="eng-handoff" aria-label="Client handoff">
            <div>
              <dt>Next commitment</dt>
              {kickoffPending ? <dd>
                <Link href={`/crm/deals/${c.dealId}#kickoff`}>{hub.kickoff ? "Review kickoff status" : "Send kickoff checklist"}</Link>
                <small>{hub.kickoff ? "Waiting for client intake" : "Client intake has not been created"}</small>
              </dd> : meeting ? <dd>
                <Link href="/crm/calendar">{meeting.title}</Link>
                <time dateTime={meeting.at}>{new Date(meeting.at).toLocaleString("en-US", {
                  timeZone: e.timezone, month: "short", day: "numeric",
                  ...(meeting.allDay ? {} : { hour: "numeric", minute: "2-digit", timeZoneName: "short" }),
                })}{meeting.allDay && " · All day"}</time>
              </dd> : nextMilestone ? <dd>
                {nextMilestoneRow ? <button type="button" className="eng-milestone-link" onClick={() => openMilestone(nextMilestoneRow.id)}>{nextMilestone.title}</button> : nextMilestone.title}
                {nextMilestone.dueAt && <time dateTime={nextMilestone.dueAt}>{new Date(nextMilestone.dueAt.slice(0, 10) + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}</time>}
              </dd> : <dd>No commitment scheduled</dd>}
            </div>
            <div><dt>Workspace owner</dt><dd>{e.owner || "Unassigned"}</dd></div>
            <div>
              <dt>{launchedAt ? "Launch recorded" : "Target launch"}</dt>
              <dd>{launchDate && launchDateLabel ? <time dateTime={launchDate}>{launchDateLabel}</time> : "No target set"}</dd>
              {blocked > 0 && <dd className="eng-blocked">{blocked} blocked milestone{blocked === 1 ? "" : "s"}</dd>}
            </div>
          </dl>
          {notes.length > 0 && (
            <section className="eng-decision">
              <small className="revision-label">Changes requested</small>
              <h2>{notes[0].label}</h2>
              <blockquote>{notes[0].note}</blockquote>
              <button
                onClick={() =>
                  setReview({ client: c.name, projectId: c.id, notes })
                }
              >
                Review feedback <span aria-hidden="true"><I n="go" /></span>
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
          {(!e.legacyPlan || groups.has("Launch")) && hub.summary.stage.key === "building" && (
            <LaunchReadiness milestones={hub.milestones} messages={e.messages} projectId={c.id} refresh={refresh} />
          )}
          <div className="eng-sectionhead" id="deliverables">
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
          {groups.size > 0 && (
            <div className="deliverable-line column-head" aria-hidden="true">
              <span>Deliverable</span>
              <span>Owner</span>
              <span>Status</span>
            </div>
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
        <aside aria-label="Client details">
          <section>
            <h2>Account details</h2>
            <dl>
              {c.person && (
                <div>
                  <dt>Contact</dt>
                  <dd>{c.person}</dd>
                </div>
              )}
              {c.email && (
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${c.email}`}>{c.email}</a>
                  </dd>
                </div>
              )}
              {c.phone && (
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>
                      {c.phone}
                    </a>
                  </dd>
                </div>
              )}
              {c.website && (
                <div>
                  <dt>Website</dt>
                  <dd>
                    <a
                      target="_blank"
                      rel="noreferrer"
                      href={
                        /^https?:\/\//i.test(c.website)
                          ? c.website
                          : `https://${c.website}`
                      }
                    >
                      {c.website}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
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
            <dl>
              <div><dt>Paid to date</dt><dd>{money(paid)}</dd></div>
              <div><dt>Outstanding</dt><dd>{money(owed)}</dd></div>
              {overdue > 0 && <div><dt>Overdue</dt><dd>{money(overdue)}</dd></div>}
            </dl>
            {nextInvoice && (
              <>
                <h4>Next payment</h4>
                <p>
                  {nextInvoice.invoiceNumber != null ? `INV-${nextInvoice.invoiceNumber}` : nextInvoice.title}
                  {" · "}{money(nextInvoice.amount)}
                  {nextInvoice.dueDate && <> · Due <time dateTime={nextInvoice.dueDate}>{nextInvoice.dueDate}</time></>}
                </p>
              </>
            )}
            <Link href="/crm/finance">Open billing in Money</Link>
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
          {hub.summary.stage.key === "live" && (
            <section>
              <h2>Ongoing support</h2>
              <dl>
                <div><dt>Account owner</dt><dd>{e.owner || "Unassigned"}</dd></div>
                <div>
                  <dt>Next check-in</dt>
                  <dd>{nextReview ? <time dateTime={nextReview}>{nextReview}</time> : "Not scheduled"}</dd>
                </div>
              </dl>
              {e.portal && <Link href={e.portal}>Open client portal</Link>}
              <Link href={hub.success ? `/crm/client-success#review-${hub.success.id}` : "/crm/client-success"}>{hub.success ? "Update check-in" : "Open Client Success"}</Link>
            </section>
          )}
        </aside>
      </div>
    </section>
  );
}
