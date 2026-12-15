// The onboarding chain against the database: load one signed deal's chain, and write the chaser drafts that are due.
// Writes only to onboarding_chasers and onboarding_received (migration 0116). Never sends anything.
import type { NeonQueryFunction } from "@neondatabase/serverless";
import { loadWorkspace } from "@/lib/workspace-data";
import { publicOrigin } from "@/lib/kickoff-link";
import { GO_LIVE_STEP } from "@/lib/deal-handoff";
import {
  chainSteps, currentStep, chaseSubjects, dueChasers, chaserDraft, missingItems,
  type ChainFacts, type KickoffTier,
} from "@/lib/onboarding-chain";

type Sql = NeonQueryFunction<false, false>;
const iso = (v: unknown) => (v ? new Date(String(v)).toISOString() : null);

/** Today in the workspace's time zone, YYYY-MM-DD. */
const todayIn = (tz: string) => new Intl.DateTimeFormat("en-CA", { timeZone: tz || "America/Denver", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export async function loadChain(sql: Sql, ownerId: string, dealId: string, requestUrl?: string) {
  const deals = await sql`SELECT d.id, d.proposal_status, d.proposal_sent_at, d.proposal_decided_at, d.setup_fee,
      c.first_name, c.email, trim(concat_ws(' ', c.first_name, c.last_name)) AS contact_name, c.company, d.title
    FROM public.deals d LEFT JOIN public.contacts c ON c.id = d.contact_id AND c.owner_id = d.owner_id
    WHERE d.id = ${dealId}::uuid AND d.owner_id = ${ownerId} LIMIT 1`;
  const d = deals[0];
  if (!d) return null;
  const [sign, kick, recv, chasers, portal] = await Promise.all([
    sql`SELECT created_at, status, signed_at, expires_at, setup_amount_cents, setup_paid_at, setup_payment_url
      FROM public.signing_requests WHERE owner_id = ${ownerId} AND deal_id = ${dealId}::uuid AND status <> 'void'
      ORDER BY created_at DESC LIMIT 1`,
    sql`SELECT id, tier, created_at, submitted_at, answers FROM public.kickoff_requests
      WHERE owner_id = ${ownerId} AND deal_id = ${dealId}::uuid AND status <> 'void' ORDER BY created_at DESC LIMIT 1`,
    sql`SELECT item_key, at FROM public.onboarding_received WHERE owner_id = ${ownerId} AND deal_id = ${dealId}::uuid`,
    sql`SELECT id, subject_key, attempt, channel, subject, body, status, due_on, sent_at FROM public.onboarding_chasers
      WHERE owner_id = ${ownerId} AND deal_id = ${dealId}::uuid ORDER BY due_on DESC, attempt DESC`,
    sql`SELECT o.portal_token FROM public.client_ops o JOIN public.projects p ON p.id = o.project_id AND p.owner_id = o.owner_id
      WHERE p.deal_id = ${dealId}::uuid AND p.owner_id = ${ownerId} AND o.portal_token IS NOT NULL LIMIT 1`.catch(() => []),
  ]);
  const s = sign[0], k = kick[0];
  const files = k ? (await sql`SELECT DISTINCT field FROM public.kickoff_files WHERE kickoff_id = ${String(k.id)}::uuid AND owner_id = ${ownerId}`).map(r => String(r.field)) : [];
  const received = Object.fromEntries(recv.map(r => [String(r.item_key), iso(r.at)!]));
  const setupCents = s?.setup_amount_cents ? Number(s.setup_amount_cents) : Number(d.setup_fee) > 0 ? Math.round(Number(d.setup_fee) * 100) : 0;
  const facts: ChainFacts = {
    proposal: { status: (String(d.proposal_status || "none") as ChainFacts["proposal"]["status"]), sentAt: iso(d.proposal_sent_at), decidedAt: iso(d.proposal_decided_at) },
    agreement: s ? { sentAt: iso(s.created_at), signedAt: s.status === "signed" ? iso(s.signed_at) : null, expiresAt: iso(s.expires_at) } : null,
    payment: setupCents > 0 ? { amountCents: setupCents, paidAt: iso(s?.setup_paid_at) } : null,
    intake: k ? { tier: String(k.tier) as KickoffTier, createdAt: iso(k.created_at)!, submittedAt: iso(k.submitted_at), answers: (k.answers ?? {}) as Record<string, string>, files } : null,
    kickoffCallAt: received.kickoff_call ?? null,
    received,
  };
  const ws = await loadWorkspace(ownerId);
  const origin = requestUrl ? publicOrigin(requestUrl) : process.env.CINDER_PUBLIC_ORIGIN?.trim().replace(/\/$/, "") || "";
  const steps = chainSteps(facts);
  return {
    dealId, client: String(d.company || d.contact_name || d.title), firstName: String(d.first_name || ""), email: d.email ? String(d.email) : "",
    facts, steps, current: currentStep(steps),
    missing: facts.intake?.submittedAt ? missingItems(facts.intake.tier, facts.intake.answers, files, received) : [],
    received,
    chasers: chasers.map(c => ({ id: String(c.id), subjectKey: String(c.subject_key), attempt: Number(c.attempt), channel: String(c.channel), subject: String(c.subject), body: String(c.body), status: String(c.status), dueOn: String(iso(c.due_on)).slice(0, 10), sentAt: iso(c.sent_at) })),
    today: todayIn(ws.timezone),
    fromName: `${ws.ownerFirstName}\n${ws.businessName}`,
    links: {
      portal: portal[0]?.portal_token && origin ? `${origin}/portal/${portal[0].portal_token}` : null,
      pay: s?.setup_payment_url ? String(s.setup_payment_url) : null,
      intake: null, // only the token's hash is stored; the draft asks them to reply for a fresh link instead
      kickoffBooking: process.env.CINDER_KICKOFF_BOOKING_URL?.trim() || null,
    },
  };
}

export type LoadedChain = NonNullable<Awaited<ReturnType<typeof loadChain>>>;

/** Write the chaser drafts that are due for one deal. Idempotent: a subject's attempt is drafted once. */
export async function draftDueChasers(sql: Sql, ownerId: string, chain: LoadedChain): Promise<number> {
  const drafted: Record<string, number> = {};
  for (const c of chain.chasers) drafted[c.subjectKey] = Math.max(drafted[c.subjectKey] ?? 0, c.attempt);
  const subjects = chaseSubjects(chain.facts);
  let n = 0;
  for (const due of dueChasers(subjects, chain.today, drafted)) {
    const subject = subjects.find(s => s.key === due.subjectKey)!;
    const draft = chaserDraft({ subject, attempt: due.attempt, escalate: due.escalate, firstName: chain.firstName, fromName: chain.fromName, links: chain.links });
    const rows = await sql`INSERT INTO public.onboarding_chasers (owner_id, deal_id, subject_key, attempt, channel, subject, body, due_on)
      VALUES (${ownerId}, ${chain.dealId}::uuid, ${due.subjectKey}, ${due.attempt}, ${draft.channel}, ${draft.subject}, ${draft.body}, ${due.dueOn}::date)
      ON CONFLICT (owner_id, deal_id, subject_key, attempt) DO NOTHING RETURNING id`;
    n += rows.length;
  }
  return n;
}

/** Every signed deal still onboarding (signed in the last 90 days, no go-live yet): draft what's due. For the cron. */
export async function draftAllDue(sql: Sql, ownerId: string): Promise<{ deals: number; drafted: number }> {
  const rows = await sql`SELECT d.id FROM public.deals d
    WHERE d.owner_id = ${ownerId} AND d.stage = 'won' AND d.signed_at > now() - interval '90 days'
      AND NOT EXISTS (SELECT 1 FROM public.projects p JOIN public.project_milestones m ON m.project_id = p.id AND m.owner_id = p.owner_id
        WHERE p.deal_id = d.id AND p.owner_id = d.owner_id AND m.title = ${GO_LIVE_STEP} AND m.status = 'done')
    LIMIT 50`;
  let drafted = 0;
  for (const r of rows) {
    const chain = await loadChain(sql, ownerId, String(r.id));
    if (chain) drafted += await draftDueChasers(sql, ownerId, chain);
  }
  return { deals: rows.length, drafted };
}
