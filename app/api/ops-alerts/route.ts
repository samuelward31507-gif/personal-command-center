import { neon } from "@neondatabase/serverless";
import { getAllowedSession } from "@/lib/auth/server";
import { allApproved, cleanMessages, guaranteeClock } from "@/lib/client-ops";
import { dueState } from "@/lib/compliance";
import { GO_LIVE_STEP } from "@/lib/deal-handoff";
import { WEBSITE_LAUNCH_STEP } from "@/lib/client-hub";
import { collectionQueue, nextMove, usd } from "@/lib/invoice";
import { openInvoiceEntries } from "@/lib/open-invoices";
import { monthlyRetainerPlan } from "@/lib/retainer-billing";
import { buildOpsAlerts } from "@/lib/ops-alerts";
import { lastMonth, periodLabel } from "@/lib/client-report";
import { todayIn } from "@/lib/workspace";
import { loadWorkspace } from "@/lib/workspace-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const day = (v: unknown) => (v == null ? null : v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 10));
const iso = (v: unknown) => (v == null ? null : v instanceof Date ? v.toISOString() : String(v));
async function currentUser() {
  const result = await getAllowedSession();
  return result?.data?.session && result?.data?.user?.id ? { id: String(result.data.user.id) } : null;
}
const dd = (a: string, b: string) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 86_400_000);

/** GET /api/ops-alerts — operations items that need you today: guarantee clocks, approvals, deadlines, billing, reports, report opens, renewals. Read-only. */
export async function GET() {
  const user = await currentUser();
  if (!user) return reply({ error: "Sign in to continue." }, 401);
  if (!process.env.DATABASE_URL) return reply({ error: "Database not configured." }, 503);
  const sql = neon(process.env.DATABASE_URL);
  const owner = user.id;
  const ws = await loadWorkspace(owner);
  const today = todayIn(ws.timezone);
  const period = lastMonth(new Date(today + "T12:00:00Z"));
  const [projects, opens, compliance, unanswered, quotes, delivery, kickoffs, billing, openInvoices, accountReviews] = await Promise.all([
    sql`SELECT p.id, COALESCE(NULLIF(c.company,''), p.client_name, p.name) AS client, p.deal_id, d.ended_at, d.agreement_status,
        (SELECT k.submitted_at FROM public.kickoff_requests k WHERE k.deal_id = p.deal_id AND k.owner_id = p.owner_id AND k.status = 'submitted' AND k.tier IN ('tier1','tier2') ORDER BY k.submitted_at DESC LIMIT 1) AS kickoff_at,
        (SELECT m.completed_at FROM public.project_milestones m WHERE m.project_id = p.id AND m.owner_id = p.owner_id AND m.title = ${GO_LIVE_STEP} AND m.status = 'done' LIMIT 1) AS go_live_at,
        (SELECT m.completed_at FROM public.project_milestones m WHERE m.project_id = p.id AND m.owner_id = p.owner_id AND m.title = ${WEBSITE_LAUNCH_STEP} AND m.status = 'done' LIMIT 1) AS website_launch_at,
        o.messages, o.approval_sent_at,
        EXISTS (SELECT 1 FROM public.client_reports r WHERE r.project_id = p.id AND r.owner_id = p.owner_id AND r.period = ${period} AND r.status = 'sent') AS report_sent
      FROM public.projects p LEFT JOIN public.contacts c ON c.id = p.contact_id AND c.owner_id = p.owner_id
      LEFT JOIN public.deals d ON d.id = p.deal_id AND d.owner_id = p.owner_id
      LEFT JOIN public.client_ops o ON o.project_id = p.id AND o.owner_id = p.owner_id
      WHERE p.owner_id = ${owner} AND p.status NOT IN ('completed','cancelled')` as Promise<Record<string, unknown>[]>,
    sql`SELECT r.contact_id, r.company, r.view_count, r.last_viewed_at,
        EXISTS (SELECT 1 FROM public.prospect_touches t WHERE t.contact_id = r.contact_id AND t.owner_id = r.owner_id AND t.at > r.last_viewed_at) AS touched
      FROM public.prospect_reports r WHERE r.owner_id = ${owner} AND r.view_count > 0 AND r.contact_id IS NOT NULL AND r.last_viewed_at > now() - interval '8 days'` as Promise<Record<string, unknown>[]>,
    sql`SELECT title, due_date, status FROM public.compliance_items WHERE owner_id = ${owner} AND status = 'open'` as Promise<Record<string, unknown>[]>,
    sql`SELECT p.id, COALESCE(NULLIF(p.client_name, ''), p.name) AS client, p.support_owner_name, count(*)::int AS count
      FROM public.projects p
      JOIN public.client_messages m ON m.project_id = p.id AND m.owner_id = p.owner_id
      WHERE p.owner_id = ${owner} AND m.author = 'client' AND m.resolved_at IS NULL
        AND NOT EXISTS (
          SELECT 1 FROM public.client_messages reply
          WHERE reply.project_id = m.project_id AND reply.owner_id = m.owner_id
            AND reply.author = 'owner' AND reply.created_at > m.created_at
        )
      GROUP BY p.id, p.client_name, p.name, p.support_owner_name
      ORDER BY min(m.created_at)` as Promise<Record<string, unknown>[]>,
    sql`SELECT d.id, COALESCE(NULLIF(c.company, ''), d.title) AS client, d.next_step_at, d.proposal_status, d.contract_status
      FROM public.deals d
      LEFT JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id
      WHERE d.owner_id = ${owner} AND d.stage NOT IN ('won','lost','nurture')
        AND d.next_step_at <= ${today}::date
        AND (d.contract_status = 'sent' OR (d.proposal_status IN ('sent','accepted') AND d.contract_status IN ('none','draft')))
      ORDER BY d.next_step_at ASC, d.id`,
    sql`SELECT m.id, m.project_id, m.status, COALESCE(c.title, m.title) AS title, c.id AS scope_change_id,
        COALESCE(c.delivery_date, (m.due_at AT TIME ZONE ${ws.timezone}::text)::date) AS delivery_date,
        COALESCE(NULLIF(p.client_name, ''), p.name) AS client
      FROM public.project_milestones m
      LEFT JOIN public.project_scope_changes c ON c.id = m.scope_change_id AND c.owner_id = m.owner_id AND c.project_id = m.project_id
      JOIN public.projects p ON p.id = m.project_id AND p.owner_id = m.owner_id
      WHERE m.owner_id = ${owner} AND m.status NOT IN ('done', 'cancelled') AND p.status <> 'cancelled'
        AND (c.id IS NOT NULL OR (m.status = 'blocked' AND p.status <> 'completed'))
      ORDER BY delivery_date NULLS LAST, m.id`,
    sql`SELECT d.id, COALESCE(NULLIF(c.company, ''), d.title) AS client, p.id AS project_id,
        k.status AS kickoff_status, (k.created_at AT TIME ZONE ${ws.timezone}::text)::date AS kickoff_date
      FROM public.deals d
      LEFT JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id
      LEFT JOIN public.projects p ON p.deal_id = d.id AND p.owner_id = d.owner_id
      LEFT JOIN LATERAL (
        SELECT status, created_at FROM public.kickoff_requests
        WHERE deal_id = d.id AND owner_id = d.owner_id AND status <> 'void'
        ORDER BY created_at DESC, id DESC LIMIT 1
      ) k ON true
      WHERE d.owner_id = ${owner} AND d.stage = 'won' AND d.contract_status = 'signed'
        AND d.agreement_status = 'active' AND (d.ended_at IS NULL OR d.ended_at > ${today}::date)
        AND (p.id IS NULL OR (
          p.status NOT IN ('completed', 'cancelled') AND k.status IS DISTINCT FROM 'submitted'
          AND NOT EXISTS (
            SELECT 1 FROM public.project_milestones m
            WHERE m.owner_id = p.owner_id AND m.project_id = p.id AND m.status = 'done'
              AND m.title IN (${GO_LIVE_STEP}, ${WEBSITE_LAUNCH_STEP})
          )
        ))
      ORDER BY d.signed_at ASC NULLS LAST, d.id`,
    monthlyRetainerPlan(sql, owner, ws.timezone, today),
    openInvoiceEntries(sql, owner),
    sql`WITH current_accounts AS (
        SELECT DISTINCT ON (COALESCE(project_id, id)) id, project_id, client_name, status, next_review_date
        FROM public.client_success WHERE owner_id = ${owner}
        ORDER BY COALESCE(project_id, id), updated_at DESC, id DESC
      )
      SELECT a.id, a.client_name, a.next_review_date
      FROM current_accounts a
      LEFT JOIN public.projects p ON p.id = a.project_id AND p.owner_id = ${owner}
      WHERE a.status IN ('onboarding', 'active', 'at_risk', 'renewal_due')
        AND a.next_review_date <= ${today}::date AND p.status IS DISTINCT FROM 'cancelled'
      ORDER BY a.next_review_date, a.id`,
  ]);
  const launched = projects.flatMap(project => {
    const timestamp = iso(project.website_launch_at ?? project.go_live_at);
    const ended = day(project.ended_at);
    if (!timestamp || project.agreement_status === "ended" || (ended && ended <= today)) return [];
    const launchDate = todayIn(ws.timezone, new Date(timestamp));
    return launchDate <= today ? [{ project, launchDate }] : [];
  });
  const alerts = buildOpsAlerts({
    today,
    accountReviews: accountReviews.map(row => ({
      accountId: String(row.id), client: String(row.client_name), dueDate: day(row.next_review_date)!,
    })),
    invoiceFollowUps: collectionQueue(openInvoices, today).map(invoice => ({
      id: invoice.id, client: invoice.client || invoice.title, action: nextMove(invoice, today), amount: usd(invoice.amount),
    })),
    kickoffActions: kickoffs.map(row => ({
      dealId: String(row.id), client: String(row.client), projectReady: Boolean(row.project_id),
      checklistDate: day(row.kickoff_date),
    })),
    deliveryMilestones: delivery.map(row => ({
      milestoneId: String(row.id), projectId: String(row.project_id), client: String(row.client), title: String(row.title), dueDate: day(row.delivery_date), blocked: row.status === "blocked",
    })),
    quoteActions: quotes.map(row => ({
      dealId: String(row.id), client: String(row.client), dueDate: day(row.next_step_at)!,
      accepted: row.proposal_status === "accepted", agreementSent: row.contract_status === "sent",
    })),
    unansweredMessages: unanswered.map(row => ({ projectId: String(row.id), client: String(row.client), count: Number(row.count), owner: String(row.support_owner_name || ws.ownerFirstName || "") })),
    clocks: projects.map(p => ({ projectId: String(p.id), client: String(p.client), ...guaranteeClock(iso(p.kickoff_at), iso(p.go_live_at), today) })),
    approvals: projects.filter(p => cleanMessages(p.messages).length).map(p => { const m = cleanMessages(p.messages); return { projectId: String(p.id), client: String(p.client), changes: m.filter(x => x.status === "changes").length, notes: m.filter(x => x.status === "changes" && x.clientNote).map(x => ({ key: x.key, body: x.body, label: x.label, note: x.clientNote! })), allApproved: allApproved(m), sentAt: iso(p.approval_sent_at) }; }),
    compliance: compliance.map(c => ({ title: String(c.title), dueDate: day(c.due_date), state: dueState(day(c.due_date), String(c.status), today) })),
    unbilled: billing.create.map(entry => ({ client: entry.client })),
    reportsDue: launched.filter(({ project, launchDate }) => launchDate.slice(0, 7) <= period && !project.report_sent).map(({ project }) => ({ projectId: String(project.id), client: String(project.client), period: periodLabel(period) })),
    reportOpens: opens.map(o => ({ contactId: String(o.contact_id), company: String(o.company), views: Number(o.view_count), lastViewedAt: iso(o.last_viewed_at)!, touchedSince: o.touched === true })),
    upsells: launched.map(({ project, launchDate }) => ({
      projectId: String(project.id), client: String(project.client), daysLive: dd(launchDate, today),
    })),
  });
  return reply({ today, alerts });
}
