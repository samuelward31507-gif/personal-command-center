import ReviewNote from "./review-note";
import Link from "next/link";
import { workspace, views, type View } from "./data";
import { review, saveView } from "./actions";
import "./relationships.css";

type Params = {
  view?: string;
  q?: string;
  source?: string;
  page?: string;
  contact?: string;
  metric?: string;
  channel?: string;
  company?: string;
};
const money = (n: unknown) =>
  Number(n).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
const href = (params: Params) =>
  "/crm/relationships?" +
  new URLSearchParams(
    Object.entries(params).filter((p): p is [string, string] => !!p[1]),
  ).toString();
const metrics = ["reply", "meeting", "won", "signed", "invoiced", "collected"];
const destinations: Record<string, [string, string]> = {
  project: ["Open delivery", "/crm/projects"],
  milestone: ["Open delivery", "/crm/projects"],
  invoice: ["Open money", "/crm/finance"],
  revenue: ["Open money", "/crm/finance"],
  renewal: ["Open client success", "/crm/client-success"],
  approval: ["Review approval", "/crm/workforce"],
  meeting: ["Open calendar", "/crm/calendar"],
  task: ["Open tasks", "/crm/tasks"],
};
const KIND: Record<string, string> = { invoice: "Invoice", revenue: "Payment", deal: "Deal", renewal: "Renewal", task: "Task", approval: "Approval", milestone: "Milestone", project: "Project", meeting: "Meeting", activity: "Activity", email: "Email" };
/** "Overdue 13 days", "Due today", "Due in 9 days" against today's date. */
function dueLabel(due: string | null): [string, string] {
  if (!due) return ["", ""];
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const d = Math.round((Date.parse(due + "T00:00:00") - t.getTime()) / 86400000);
  if (Number.isNaN(d)) return ["", ""];
  if (d < 0) return [`Overdue ${-d} day${d === -1 ? "" : "s"}`, "is-late"];
  if (d === 0) return ["Due today", "is-today"];
  return [`Due in ${d} day${d === 1 ? "" : "s"}`, d <= 7 ? "is-soon" : ""];
}
export default async function Relationships({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const p = await searchParams;
  const view: View =
    p.view && Object.hasOwn(views, p.view) ? (p.view as View) : "attention";
  const q = (p.q || "").trim().slice(0, 120),
    page = Math.min(
      10000,
      Math.max(0, Number.parseInt(p.page || "0", 10) || 0),
    );
  const { owner, sql } = await workspace();
  const saved =
    await sql`SELECT name,filters FROM public.crm_saved_views WHERE owner_id=${owner} ORDER BY name`;
  const groups =
    view === "revenue"
      ? await sql`
    SELECT source,channel,count(*) filter(where reply) AS replies,count(*) filter(where meeting) AS meetings,
      count(*) filter(where won) AS wins, coalesce(sum(amount) filter(where signed),0) AS setup,
      coalesce(sum(amount) filter(where invoiced),0) AS invoiced,coalesce(sum(amount) filter(where collected),0) AS collected
    FROM public.consulting_attribution WHERE owner_id=${owner} GROUP BY source,channel ORDER BY collected DESC,source`
      : [];
  const rows =
    view === "revenue"
      ? []
      : await sql`
    SELECT h.*,to_char(h.happened,'Mon DD, YYYY') AS display_date,h.due::text AS due_date,h.happened::text AS revision, trim(concat_ws(' ',c.first_name,c.last_name)) AS person,c.company,
      (s.record_key IS NOT NULL AND (s.resume_at IS NULL OR s.resume_at>now())) AS hidden
    FROM public.consulting_history h LEFT JOIN public.contacts c ON c.owner_id=h.owner_id AND c.id=h.contact_id
    LEFT JOIN public.crm_review_state s ON s.owner_id=h.owner_id AND s.record_key=h.kind||':'||h.id::text AND s.revision=h.happened::text
    LEFT JOIN public.consulting_attribution attr ON ${!!(p.source || p.channel || p.metric)} AND attr.owner_id=h.owner_id AND attr.kind=h.kind AND attr.id=h.id
    WHERE h.owner_id=${owner}
      AND (${!p.contact} OR h.contact_id::text=${p.contact || ""})
      AND (${!p.company} OR lower(trim(c.company))=lower(trim(${p.company || ""})))
      AND (${!p.channel} OR attr.channel=${p.channel || ""})
      AND (${!p.source} OR attr.source=${p.source || ""})
      AND CASE ${p.metric || ""} WHEN 'reply' THEN attr.reply WHEN 'meeting' THEN attr.meeting WHEN 'won' THEN attr.won WHEN 'signed' THEN attr.signed WHEN 'invoiced' THEN attr.invoiced WHEN 'collected' THEN attr.collected ELSE true END
      AND strpos(lower(concat_ws(' ',h.title,h.detail,c.company,c.first_name,c.last_name)),lower(${q}))>0
      AND CASE ${view}
        WHEN 'proposals' THEN h.kind='deal' AND h.state IN ('proposal','negotiation')
        WHEN 'renewals' THEN h.kind='renewal' AND h.state<>'churned' AND date_trunc('month',h.due)=date_trunc('month',current_date)
        WHEN 'awaiting' THEN h.kind='activity' AND (h.state IN ('no_answer','voicemail') OR h.title='email' OR h.detail LIKE 'Email sent:%') AND h.state NOT IN ('reply_received','do_not_contact','meeting_booked') AND NOT EXISTS
          (SELECT 1 FROM public.contact_activities newer WHERE newer.owner_id=h.owner_id AND newer.contact_id=h.contact_id AND newer.occurred_at>h.happened)
        WHEN 'attention' THEN (s.record_key IS NULL OR s.resume_at<=now()) AND (
          (h.kind='deal' AND h.state NOT IN ('won','lost') AND (h.detail='' OR h.due<=current_date)) OR
          (h.kind IN ('task','milestone','project') AND h.state NOT IN ('done','completed','cancelled','on_hold') AND (h.state='blocked' OR h.due<=current_date)) OR
          (h.kind IN ('invoice','revenue') AND h.state IN ('expected','overdue') AND (h.state='overdue' OR h.due<current_date)) OR
          (h.kind='approval' AND h.state='pending') OR (h.kind='renewal' AND h.state<>'churned' AND h.due<=current_date+30))
        ELSE true END
    ORDER BY CASE WHEN ${view}='attention' THEN h.due END ASC NULLS LAST,h.happened DESC,h.kind,h.id LIMIT 41 OFFSET ${page * 40}`;
  return (
    <main className="rel-page">
      <header>
        <h1>Relationships</h1>
        <p>
          Follow a conversation from its first introduction to the work it
          brought in.
        </p>
      </header>
      <nav aria-label="Relationship views">
        {Object.entries(views).map(([key, title]) => (
          <Link
            key={key}
            aria-current={view === key ? "page" : undefined}
            href={href({ view: key })}
          >
            {title}
          </Link>
        ))}
      </nav>
      <details className="rel-review">
        <summary>Saved views</summary>
        {saved.map((v) => (
          <p key={v.name}>
            <Link href={href(v.filters)}>{v.name}</Link>
          </p>
        ))}
        <form action={saveView}>
          {Object.entries({ ...p, view }).map(([k, v]) => (
            <input type="hidden" key={k} name={k} value={v} />
          ))}
          <label>
            Save these filters as
            <input
              required
              maxLength={65}
              name="name"
              placeholder="My follow-ups"
            />
          </label>
          <button>Save view</button>
        </form>
      </details>
      <h2>{views[view]}</h2>
      {view === "revenue" ? (
        <>
          <p>
            Signed setup fees exclude recurring retainers. Invoiced totals use
            numbered invoices. Collections include recorded payments.
          </p>
          {groups.length > 0 && (() => {
            const top = Math.max(1, ...groups.map((g) => Number(g.invoiced) || 0), ...groups.map((g) => Number(g.collected) || 0));
            return (
              <div className="rel-chart" aria-label="Invoiced and collected by source">
                <div className="rel-legend"><span><i className="is-inv" />Invoiced</span><span><i className="is-col" />Collected</span><span>Meetings per reply</span></div>
                {groups.map((g) => (
                  <div key={g.source + g.channel} className="rel-bars">
                    <span className="rel-src">{g.source}<small>{g.channel}</small></span>
                    <span className="rel-track">
                      <i className="is-inv" style={{ width: `${((Number(g.invoiced) || 0) / top) * 100}%` }} />
                      <i className="is-col" style={{ width: `${((Number(g.collected) || 0) / top) * 100}%` }} />
                    </span>
                    <span className="rel-v">{money(g.collected)}</span>
                    <span className="rel-rate">{Number(g.replies) ? `${Math.round((Number(g.meetings) / Number(g.replies)) * 100)}%` : "—"}</span>
                  </div>
                ))}
              </div>
            );
          })()}
          <div className="rel-scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Source / first recorded channel",
                    "Replies",
                    "Meetings",
                    "Won",
                    "Signed setup fees",
                    "Invoiced",
                    "Collected",
                  ].map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {groups.map((g) => (
                  <tr key={g.source + g.channel}>
                    <th>
                      <Link
                        href={href({
                          view: "history",
                          source: g.source,
                          channel: g.channel,
                        })}
                      >
                        {g.source} · {g.channel}
                      </Link>
                    </th>
                    {[
                      g.replies,
                      g.meetings,
                      g.wins,
                      money(g.setup),
                      money(g.invoiced),
                      money(g.collected),
                    ].map((v, i) => (
                      <td key={i}>
                        <Link
                          href={href({
                            view: "history",
                            source: g.source,
                            channel: g.channel,
                            metric: metrics[i],
                          })}
                        >
                          {v}
                        </Link>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              {groups.length > 1 && (
                <tfoot>
                  <tr>
                    <th>Total</th>
                    {(["replies", "meetings", "wins"] as const).map((k) => <td key={k}>{groups.reduce((a, g) => a + (Number(g[k]) || 0), 0)}</td>)}
                    {(["setup", "invoiced", "collected"] as const).map((k) => <td key={k}>{money(groups.reduce((a, g) => a + (Number(g[k]) || 0), 0))}</td>)}
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
          {!groups.length && (
            <p>
              Source reporting starts when your first activity or deal is
              recorded.
            </p>
          )}
        </>
      ) : (
        <>
          <form className="rel-search">
            {Object.entries({
              view,
              company: p.company,
              contact: p.contact,
              source: p.source,
              channel: p.channel,
              metric: p.metric,
            }).map(
              ([k, v]) =>
                v && <input type="hidden" key={k} name={k} value={v} />,
            )}
            <input
              aria-label="Search relationships"
              name="q"
              defaultValue={q}
              placeholder="Search names, companies or notes"
            />
            <button>Search</button>
            {(q || p.company || p.contact || p.source) && (
              <Link href={href({ view })}>Clear filters</Link>
            )}
          </form>
          {p.source && (
            <p>{[p.source, p.channel, p.metric].filter(Boolean).join(" · ")}</p>
          )}
          {p.company && <p>Company · {p.company}</p>}
          {rows.slice(0, 40).map((r) => {
            const [due, dueTone] = dueLabel(r.due ? r.due_date : null);
            return (
            <article key={r.kind + r.id} className={"rel-row is-" + r.kind}>
              <span className="rel-kind"><i aria-hidden="true" />{KIND[r.kind] ?? r.kind}</span>
              <div className="rel-body">
                <h3>{r.title}</h3>
                <div className="rel-meta">
                  <span className="rel-state">{r.state.replaceAll("_", " ")}</span>
                  {r.person && (
                    <Link
                      href={href({ view: "history", contact: r.contact_id })}
                    >
                      {r.person}
                    </Link>
                  )}
                  {r.company && (
                    <Link href={href({ view: "history", company: r.company })}>
                      {r.company}
                    </Link>
                  )}
                  <small>Logged {r.display_date}</small>
                </div>
                {r.detail && (
                  <details>
                    <summary>Source notes</summary>
                    <p>{r.detail}</p>
                  </details>
                )}
                {r.contact_id &&
                  ["meeting", "deal", "activity", "email"].includes(r.kind) && (
                    <ReviewNote
                      kind={r.kind}
                      id={r.id}
                      notes={r.detail || ""}
                    />
                  )}{" "}
                {r.kind === "deal" && !r.detail && (
                  <p className="rel-missing">No next step recorded.</p>
                )}
              </div>
              <span className={"rel-due " + dueTone}>{due}</span>
              <b className="rel-amt">{["invoice", "revenue", "renewal", "deal"].includes(r.kind) ? money(r.amount) : ""}</b>
              <div className="rel-actions">
                {destinations[r.kind] && (
                  <Link href={destinations[r.kind][1]}>
                    {destinations[r.kind][0]}
                  </Link>
                )}
                {r.kind === "deal" && (
                  <Link href={"/crm/deals/" + r.id}>Open deal</Link>
                )}
                {r.contact_id && (
                  <Link href={"/crm/outreach-desk?contact=" + r.contact_id}>
                    Prepare follow-up
                  </Link>
                )}
                {(view === "attention" || r.hidden) && (
                  <form action={review}>
                    <input
                      type="hidden"
                      name="key"
                      value={r.kind + ":" + r.id}
                    />
                    <input type="hidden" name="revision" value={r.revision} />
                    {r.hidden ? (
                      <button name="mode" value="restore">
                        Restore
                      </button>
                    ) : (
                      <>
                        <button name="mode" value="snooze">
                          Snooze 24h
                        </button>
                        <button name="mode" value="dismiss">
                          Dismiss
                        </button>
                      </>
                    )}
                  </form>
                )}
              </div>
            </article>
            );
          })}
          {!rows.length && <p>No matching records in this view.</p>}
          <footer>
            {page > 0 && (
              <Link href={href({ ...p, page: String(page - 1) })}>
                Previous
              </Link>
            )}
            {rows.length > 40 && (
              <Link href={href({ ...p, page: String(page + 1) })}>
                Next 40 →
              </Link>
            )}
          </footer>
        </>
      )}
    </main>
  );
}
