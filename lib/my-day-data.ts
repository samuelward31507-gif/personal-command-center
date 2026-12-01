import type { NeonQueryFunction } from "@neondatabase/serverless";
import { blankIfPlaceholder } from "@/lib/contact-import";
import { buildQueue, type QueueInput } from "@/lib/my-day";
import { reportSection } from "@/lib/business-audit";

const iso = (v: unknown) => (v ? new Date(String(v)).toISOString() : null);
const dateOnly = (v: unknown) => {
  if (!v) return null;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  const s = String(v);
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : new Date(s).toISOString().slice(0, 10);
};
function shortVerdict(content: unknown): string | null {
  if (typeof content !== "string") return null;
  const section = reportSection(content, "Verdict") || reportSection(content, "1\\. Executive verdict");
  const v = section.replace(/\*\*/g, "").replace(/^[-*•]\s+/, "").split(/[.!]\s/)[0].trim();
  return v ? "Audit: " + v.slice(0, 90) : null;
}

/** Loads one owner's My Day inputs and returns the ranked queue. Shared by /api/my-day and Ask Cinder. */
export async function loadMyDay(sql: NeonQueryFunction<false, false>, owner: string, today: string, dayEnd: string, windowEnd: string, newProspects?: number) {

  const dayStart = new Date(Date.parse(dayEnd) - 86400000).toISOString();
  const [outreach, activeIds, followUps, meetings, deals, projects, milestones, receivables, tasks, prospects, firstTouches, clients, tickets, approvals, failedRuns] = await Promise.all([
    sql`SELECT id, contact_id, current_step, next_action_at FROM public.contact_outreach
      WHERE owner_id = ${owner} AND status = 'active' AND next_action_at < ${dayEnd}::timestamptz ORDER BY next_action_at LIMIT 100`,
    sql`SELECT DISTINCT contact_id FROM public.contact_outreach WHERE owner_id = ${owner} AND status = 'active'`,
    sql`SELECT id, follow_up_at FROM public.contacts c WHERE owner_id = ${owner} AND follow_up_at <= ${today}::date
      AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = c.owner_id AND s.contact_id = c.id)
      ORDER BY follow_up_at LIMIT 100`,
    sql`SELECT e.id, e.title, e.starts_at, e.event_type, e.contact_id, d.title AS deal_title,
        EXISTS (SELECT 1 FROM public.research_artifacts r WHERE r.owner_id = e.owner_id AND r.status <> 'archived'
          AND (r.calendar_event_id = e.id OR (e.contact_id IS NOT NULL AND r.contact_id = e.contact_id AND r.updated_at > now() - interval '30 days'))) AS has_prep
      FROM public.calendar_events e LEFT JOIN public.deals d ON d.id = e.deal_id AND d.owner_id = e.owner_id
      WHERE e.owner_id = ${owner} AND e.status = 'scheduled' AND e.event_type IN ('meeting','call')
        AND e.starts_at >= now() - interval '2 hours' AND e.starts_at < ${windowEnd}::timestamptz
      ORDER BY e.starts_at LIMIT 50`,
    sql`SELECT d.id, d.title, d.stage, d.expected_close_date, d.contact_id, d.next_step, d.next_step_at,
        (SELECT max(a.occurred_at) FROM public.contact_activities a WHERE a.owner_id = d.owner_id AND a.contact_id = d.contact_id) AS last_activity_at
      FROM public.deals d WHERE d.owner_id = ${owner} AND (d.stage NOT IN ('won','lost') OR (d.stage = 'won' AND d.next_step_at IS NOT NULL)) LIMIT 100`,
    sql`SELECT id, name, status, target_date FROM public.projects
      WHERE owner_id = ${owner} AND status NOT IN ('completed','cancelled','on_hold')
        AND (status = 'blocked' OR target_date <= ${today}::date) LIMIT 50`,
    sql`SELECT m.id, m.title, m.status, m.due_at, p.name AS project FROM public.project_milestones m
      JOIN public.projects p ON p.id = m.project_id AND p.owner_id = m.owner_id
      WHERE m.owner_id = ${owner} AND m.status NOT IN ('done','cancelled') AND p.status NOT IN ('completed','cancelled','on_hold')
        AND (m.status = 'blocked' OR m.due_at < ${dayEnd}::timestamptz) LIMIT 50`,
    sql`SELECT r.id, r.title, r.amount, r.status, r.due_date,
        coalesce(nullif(p.client_name,''), nullif(c.company,''), trim(concat_ws(' ', c.first_name, c.last_name))) AS client
      FROM public.revenue_entries r
      LEFT JOIN public.projects p ON p.id = r.project_id AND p.owner_id = r.owner_id
      LEFT JOIN public.contacts c ON c.id = r.contact_id AND c.owner_id = r.owner_id
      WHERE r.owner_id = ${owner} AND (r.status = 'overdue' OR (r.status = 'expected' AND r.due_date <= ${today}::date)) LIMIT 50`,
    sql`SELECT t.id, t.title, t.status, t.priority, t.due_at,
        trim(concat_ws(' ', c.first_name, c.last_name)) AS contact_name, d.title AS deal_title
      FROM public.tasks t
      LEFT JOIN public.contacts c ON c.id = t.contact_id AND c.owner_id = t.owner_id
      LEFT JOIN public.deals d ON d.id = t.deal_id AND d.owner_id = t.owner_id
      WHERE t.owner_id = ${owner} AND t.status NOT IN ('done','cancelled')
        AND (t.status = 'blocked' OR t.priority = 'urgent' OR t.due_at < ${dayEnd}::timestamptz) LIMIT 100`,
    // Never-contacted prospects: no logged call outcome, no follow-up, no sequence, not suppressed.
    sql`SELECT c.id, c.location, c.website, c.created_at FROM public.contacts c
      WHERE c.owner_id = ${owner} AND c.status IN ('lead','contact','prospect') AND c.phone <> '' AND c.follow_up_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM public.contact_activities a WHERE a.owner_id = c.owner_id AND a.contact_id = c.id
          -- A hiring-finder lead gets its intro email and text before the first call; those don't count as contact.
          AND (coalesce(c.notes, '') NOT LIKE '%Hiring:%' OR (a.action <> 'outbound_text' AND coalesce(a.notes, '') NOT LIKE 'Email sent: intro%')) AND a.outcome <> 'initiated')
        -- Call mode only gets shops where the owner most likely answers (Dec 2026): grade A or B with a Google review count
        -- of 60 or fewer on file, and never a hiring-for-the-phones lead, since that means a front desk. Old leads with no
        -- count were graded for running ads (bigger shops), so they stay out too. Nothing is deleted; they stay in Contacts.
        AND coalesce(c.notes, '') ~ 'Lead grade: [AB]'
        AND coalesce(c.notes, '') NOT LIKE '%Hiring:%'
        AND substring(coalesce(c.notes, '') from '([0-9]+) (Google )?reviews?')::int <= 60
        -- A hiring lead with an email waits for its intro email first; one with no email goes straight to the call
        -- list (most of their numbers are landlines, so it's never texted).
        AND (coalesce(c.notes, '') NOT LIKE '%Hiring:%' OR coalesce(trim(c.email), '') = '' OR EXISTS (SELECT 1 FROM public.contact_activities t WHERE t.owner_id = c.owner_id AND t.contact_id = c.id AND coalesce(t.notes, '') LIKE 'Email sent: intro%'))
        AND NOT EXISTS (SELECT 1 FROM public.contact_outreach o WHERE o.owner_id = c.owner_id AND o.contact_id = c.id)
        AND NOT EXISTS (SELECT 1 FROM public.contact_suppressions s WHERE s.owner_id = c.owner_id AND s.contact_id = c.id)
      ORDER BY c.created_at LIMIT 1500`,
    sql`SELECT count(*)::int AS n FROM (SELECT contact_id, min(occurred_at) AS first_at FROM public.contact_activities
        WHERE owner_id = ${owner} AND outcome <> 'initiated' GROUP BY contact_id) x WHERE x.first_at >= ${dayStart}::timestamptz`,
    sql`SELECT id, client_name, status, health_score, renewal_date, next_review_date, risk_notes FROM public.client_success
      WHERE owner_id = ${owner} AND status NOT IN ('churned','paused')
        AND (status = 'at_risk' OR health_score <= 2 OR renewal_date <= ${today}::date + 30) LIMIT 50`,
    sql`SELECT t.id, t.title, t.priority, t.status, t.due_date, coalesce(nullif(cs.client_name,''), trim(concat_ws(' ', c.first_name, c.last_name))) AS client
      FROM public.support_tickets t
      LEFT JOIN public.client_success cs ON cs.id = t.client_success_id AND cs.owner_id = t.owner_id
      LEFT JOIN public.contacts c ON c.id = t.contact_id AND c.owner_id = t.owner_id
      WHERE t.owner_id = ${owner} AND t.status NOT IN ('resolved','closed')
        AND (t.priority IN ('urgent','high') OR t.due_date <= ${today}::date) LIMIT 50`,
    sql`SELECT id, title, action_type, created_at FROM public.approval_requests WHERE owner_id = ${owner} AND status = 'pending' ORDER BY created_at LIMIT 50`,
    sql`SELECT id, task_title, agent_name, coalesce(finished_at, updated_at) AS at FROM public.agent_runs
      WHERE owner_id = ${owner} AND status = 'failed' AND coalesce(finished_at, updated_at) > now() - interval '14 days' LIMIT 20`,
  ]);

  // One lookup for every contact referenced: name, phone, last call outcome, latest audit verdict.
  const contactIds = [...new Set([
    ...outreach.map(r => r.contact_id), ...followUps.map(r => r.id),
    ...meetings.map(r => r.contact_id), ...deals.map(r => r.contact_id), ...prospects.map(r => r.id),
  ].filter(Boolean).map(String))];
  const refs = contactIds.length ? await sql`
    SELECT c.id, trim(concat_ws(' ', c.first_name, c.last_name)) AS name, c.company, c.phone, c.niche, substring(coalesce(c.notes, '') from 'Lead grade: ([ABC])') AS grade,
      substring(coalesce(c.notes, '') from '([0-9]+) (Google )?reviews?') AS reviews, coalesce(c.first_name, '') AS first_name,
      la.outcome AS last_outcome, la.occurred_at AS last_at, au.content AS audit
    FROM public.contacts c
    LEFT JOIN LATERAL (SELECT outcome, occurred_at FROM public.contact_activities a
      WHERE a.owner_id = c.owner_id AND a.contact_id = c.id AND a.outcome <> 'initiated' ORDER BY occurred_at DESC LIMIT 1) la ON true
    LEFT JOIN LATERAL (SELECT content FROM public.research_artifacts r
      WHERE r.owner_id = c.owner_id AND r.contact_id = c.id AND r.artifact_type = 'audit_prep' AND r.status <> 'archived'
      ORDER BY created_at DESC LIMIT 1) au ON true
    WHERE c.owner_id = ${owner} AND c.id = ANY(${contactIds}::uuid[])` : [];
  const byId = new Map(refs.map(r => [String(r.id), {
    id: String(r.id), name: String(r.name || r.company || "Unnamed contact"), company: String(r.company ?? ""),
    phone: String(r.phone ?? ""), lastOutcome: r.last_outcome ? String(r.last_outcome) : null,
    lastAt: iso(r.last_at), verdict: shortVerdict(r.audit), niche: String(r.niche ?? ""), grade: r.grade ? String(r.grade) : undefined,
    reviews: r.reviews != null && r.reviews !== "" ? Number(r.reviews) : undefined,
    ownerKnown: !!String(r.first_name ?? "").trim() && String(r.first_name).trim().toLowerCase() !== String(r.company ?? "").trim().toLowerCase(),
  }]));
  const ref = (id: unknown) => (id ? byId.get(String(id)) ?? null : null);

  const input: QueueInput = {
    today, now: new Date().toISOString(),
    outreach: outreach.filter(r => ref(r.contact_id)).map(r => ({ id: String(r.id), step: Number(r.current_step), nextActionAt: iso(r.next_action_at)!, contact: ref(r.contact_id)! })),
    activeOutreachContactIds: activeIds.map(r => String(r.contact_id)),
    followUps: followUps.filter(r => ref(r.id)).map(r => ({ followUpAt: dateOnly(r.follow_up_at)!, contact: ref(r.id)! })),
    meetings: meetings.map(r => ({ id: String(r.id), title: String(r.title), startsAt: iso(r.starts_at)!, type: String(r.event_type), hasPrep: r.has_prep === true, contact: ref(r.contact_id), dealTitle: r.deal_title ? String(r.deal_title) : null })),
    deals: deals.map(r => ({ id: String(r.id), title: String(r.title), stage: String(r.stage), closeDate: dateOnly(r.expected_close_date), lastActivityAt: iso(r.last_activity_at), contact: ref(r.contact_id), nextStep: String(r.next_step ?? ""), nextStepAt: dateOnly(r.next_step_at) })),
    delivery: [
      ...projects.map(r => ({ id: String(r.id), kind: "project" as const, title: String(r.name), project: String(r.name), status: String(r.status), due: dateOnly(r.target_date) })),
      ...milestones.map(r => ({ id: String(r.id), kind: "milestone" as const, title: String(r.title), project: String(r.project), status: String(r.status), due: iso(r.due_at) })),
    ],
    receivables: receivables.map(r => ({ id: String(r.id), title: String(r.title), amount: Number(r.amount), status: String(r.status), due: dateOnly(r.due_date), client: String(r.client ?? "") })),
    prospects: prospects.filter(r => ref(r.id)).map(r => ({ contact: ref(r.id)!, location: String(blankIfPlaceholder(r.location ?? "")), website: String(r.website ?? ""), createdAt: iso(r.created_at)! })),
    firstTouchesToday: Number(firstTouches[0]?.n ?? 0),
    ...(newProspects !== undefined ? { dailyNewProspects: newProspects } : {}),
    clients: clients.map(r => ({ id: String(r.id), client: String(r.client_name ?? "Client"), status: String(r.status), health: Number(r.health_score ?? 5), renewal: dateOnly(r.renewal_date), nextReview: dateOnly(r.next_review_date), riskNotes: String(r.risk_notes ?? "").slice(0, 140) })),
    tickets: tickets.map(r => ({ id: String(r.id), title: String(r.title), client: String(r.client ?? ""), priority: String(r.priority), status: String(r.status), due: dateOnly(r.due_date) })),
    approvals: approvals.map(r => ({ id: String(r.id), title: String(r.title), actionType: String(r.action_type ?? ""), createdAt: iso(r.created_at) })),
    failedRuns: failedRuns.map(r => ({ id: String(r.id), title: String(r.task_title || "Untitled task"), agent: String(r.agent_name ?? ""), at: iso(r.at) })),
    tasks: tasks.map(r => ({ id: String(r.id), title: String(r.title), status: String(r.status), priority: String(r.priority), dueAt: iso(r.due_at), contactName: r.contact_name ? String(r.contact_name) : null, dealTitle: r.deal_title ? String(r.deal_title) : null })),
  };
  // Speed tests waiting on a reply (column added in 0089; skip quietly if it isn't there yet).
  try {
    const st = await sql`SELECT id, company, speed_test FROM public.contacts WHERE owner_id = ${owner} AND speed_test IS NOT NULL
      AND speed_test->>'repliedAt' IS NULL AND (speed_test->>'at')::timestamptz > now() - interval '3 days' ORDER BY (speed_test->>'at') LIMIT 30`;
    input.speedTests = st.map(r => ({ contactId: String(r.id), company: String(r.company ?? ""), at: String((r.speed_test as Record<string, unknown>).at), via: (["form", "call", "text"].includes(String((r.speed_test as Record<string, unknown>).via)) ? String((r.speed_test as Record<string, unknown>).via) : "form") as "form" | "call" | "text" }));
  } catch { /* column missing: no speed tests */ }
  return { items: buildQueue(input), now: input.now };
}
