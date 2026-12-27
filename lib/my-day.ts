// Pure ranking rules for the My Day queue. The API route loads owner-scoped rows;
// this module decides what shows, in what order, and why. No I/O — unit tested.

export type QueueStatus = "overdue" | "today" | "blocked" | "upcoming";
export type QueueGroup = "revenue" | "prospects" | "meetings" | "deals" | "delivery" | "admin";

export type QueueItem = {
  id: string;
  group: QueueGroup;
  status: QueueStatus;
  title: string;
  why: string;
  lastActivity: string | null;
  due: string | null;
  href: string;
  contact: { id: string; name: string; company: string; phone: string; /** Their site, for the logo on a prospect. */ website?: string } | null;
  callable: boolean; // shows Call + one-tap outcome logging
  rank: number;
};

export const GROUP_LABELS: Record<QueueGroup, string> = {
  revenue: "Revenue follow-ups",
  prospects: "New prospects to call",
  meetings: "Meetings & prep",
  deals: "Deal next steps",
  delivery: "Client delivery & success",
  admin: "Money & admin",
};
const GROUP_ORDER: QueueGroup[] = ["revenue", "prospects", "meetings", "deals", "delivery", "admin"];

/** How many never-contacted prospects to put in front of the founder per day. */
export const DAILY_NEW_PROSPECTS = 15;
const STATUS_ORDER: Record<QueueStatus, number> = { blocked: 0, overdue: 1, today: 2, upcoming: 3 };

type ContactRef = { id: string; name: string; company: string; phone: string; lastOutcome: string | null; lastAt: string | null; verdict: string | null; niche?: string; grade?: string;
  /** Google review count from the lead notes, and whether we have the owner's name: both say how likely the owner picks up. */
  reviews?: number; ownerKnown?: boolean; callFirst?: boolean };
export type QueueInput = {
  today: string; // owner's local YYYY-MM-DD
  now: string; // ISO
  outreach: { id: string; step: number; nextActionAt: string; contact: ContactRef }[];
  activeOutreachContactIds: string[];
  followUps: { followUpAt: string; contact: ContactRef }[];
  meetings: { id: string; title: string; startsAt: string; type: string; hasPrep: boolean; contact: ContactRef | null; dealTitle: string | null }[];
  deals: { id: string; title: string; stage: string; closeDate: string | null; lastActivityAt: string | null; contact: ContactRef | null; nextStep?: string; nextStepAt?: string | null }[];
  delivery: { id: string; kind: "project" | "milestone"; title: string; project: string; status: string; due: string | null }[];
  receivables: { id: string; title: string; amount: number; status: string; due: string | null; client: string }[];
  tasks: { id: string; title: string; status: string; priority: string; dueAt: string | null; contactName: string | null; dealTitle: string | null }[];
  clients?: { id: string; client: string; status: string; health: number; renewal: string | null; nextReview: string | null; riskNotes: string }[];
  tickets?: { id: string; title: string; client: string; priority: string; status: string; due: string | null }[];
  approvals?: { id: string; title: string; actionType: string; createdAt: string | null }[];
  failedRuns?: { id: string; title: string; agent: string; at: string | null }[];
  /** Never-contacted, not suppressed, no follow-up, not in a sequence. */
  prospects?: { contact: ContactRef; location: string; website: string; createdAt: string }[];
  /** Prospects whose first-ever logged call happened today (counts against the daily cap). */
  firstTouchesToday?: number;
  dailyNewProspects?: number;
  /** Speed tests still waiting on a reply (asked in the last 3 days). */
  speedTests?: { contactId: string; company: string; at: string; via: "form" | "call" | "text" }[];
};

const NICHE = /\b(fence|fencing)\b/i;
const POOL = /\b(pool|pools|spa|spas)\b/i;

/** Fit audits first, then the agency's Tier 1/2 niches (fence, pool), then everyone else. No-fit audits never appear. */
export function prospectScore(p: { contact: ContactRef; website: string }): number | null {
  const v = (p.contact.verdict ?? "").toLowerCase();
  if (/\bno fit\b/.test(v)) return null;
  let score = 0;
  if (/\bconditional fit\b/.test(v)) score += 40;
  else if (/\bfit\b/.test(v)) score += 50;
  // A target trade: fence/pool by name, or any lead the Sunday lead run tagged (fence, auto detailing).
  if (NICHE.test(p.contact.company) || POOL.test(p.contact.company) || (p.contact.niche ?? "").trim()) score += 20;
  if (p.website) score += 5;
  // Lister's grade (A: running ads or clearly busy and stretched; B: solid local shop): the best leads get called first.
  if (p.contact.grade === "A") score += 30;
  else if (p.contact.grade === "B") score += 15;
  else if (p.contact.grade === "C") score -= 10;
  // Small shops first: the fewer the reviews, the likelier the owner answers instead of a receptionist.
  const n = p.contact.reviews;
  if (n === undefined) score += 5;
  else if (n <= 10) score += 35;
  else if (n <= 25) score += 25;
  else if (n <= 40) score += 15;
  // Asking for the owner by name gets past whoever picks up.
  if (p.contact.ownerKnown) score += 10;
  // "Call first" in notes: a batch Sam wants dialed today goes to the top.
  if (p.contact.callFirst) score += 200;
  return score;
}

/** Names the way a person reads them: Unit 2 comes before Unit 10. */
export const natural = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" });

export function pickProspects(input: QueueInput): QueueInput["prospects"] {
  const cap = Math.max(0, (input.dailyNewProspects ?? DAILY_NEW_PROSPECTS) - (input.firstTouchesToday ?? 0));
  return (input.prospects ?? [])
    .filter(p => p.contact.phone)
    .map(p => ({ p, score: prospectScore(p) }))
    .filter((x): x is { p: NonNullable<QueueInput["prospects"]>[number]; score: number } => x.score !== null)
    .sort((a, b) => b.score - a.score || a.p.createdAt.localeCompare(b.p.createdAt) || natural(a.p.contact.company || a.p.contact.name, b.p.contact.company || b.p.contact.name))
    .slice(0, cap)
    .map(x => x.p);
}

const day = (iso: string | null) => (iso ? iso.slice(0, 10) : null);
function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 86400000);
}
function dateStatus(dueDay: string | null, today: string): QueueStatus {
  if (!dueDay) return "upcoming";
  return dueDay < today ? "overdue" : dueDay === today ? "today" : "upcoming";
}
function ago(dueDay: string, today: string) {
  const d = daysBetween(dueDay, today);
  return d <= 0 ? "due today" : d === 1 ? "1 day overdue" : `${d} days overdue`;
}
function lastTouch(c: ContactRef | null): string | null {
  if (!c?.lastOutcome || !c.lastAt) return null;
  return `${c.lastOutcome.replaceAll("_", " ")} · ${c.lastAt.slice(0, 10)}`;
}
const hot = (c: ContactRef) => c.lastOutcome === "interested" || c.lastOutcome === "callback_requested" || c.lastOutcome === "connected" || c.lastOutcome === "send_info";

export function buildQueue(input: QueueInput): QueueItem[] {
  const { today } = input;
  const items: QueueItem[] = [];
  const active = new Set(input.activeOutreachContactIds);
  const seenContacts = new Set<string>();

  // 1. Revenue: due outreach steps are the source of truth for contacts in a sequence.
  for (const o of input.outreach) {
    const dueDay = day(o.nextActionAt)!;
    if (dueDay > today) continue;
    seenContacts.add(o.contact.id);
    items.push({
      id: "outreach:" + o.id, group: "revenue", status: dateStatus(dueDay, today),
      title: `Call ${o.contact.name}${o.contact.company ? " · " + o.contact.company : ""}`,
      why: [`Outreach step ${o.step} of 6, ${ago(dueDay, today)}`, o.contact.verdict].filter(Boolean).join(" · "),
      lastActivity: lastTouch(o.contact), due: o.nextActionAt, href: "/crm/outreach",
      contact: o.contact, callable: Boolean(o.contact.phone),
      rank: hot(o.contact) ? 0 : 1,
    });
  }
  // Standalone follow-ups, never duplicating a contact already driven by an active sequence.
  for (const f of input.followUps) {
    if (f.followUpAt > today || active.has(f.contact.id) || seenContacts.has(f.contact.id)) continue;
    seenContacts.add(f.contact.id);
    const isHot = hot(f.contact);
    items.push({
      id: "followup:" + f.contact.id, group: "revenue", status: dateStatus(f.followUpAt, today),
      title: `${isHot ? "Follow up with" : "Call"} ${f.contact.name}${f.contact.company ? " · " + f.contact.company : ""}`,
      why: [isHot ? `Last call: ${f.contact.lastOutcome!.replaceAll("_", " ")}` : "Follow-up " + ago(f.followUpAt, today), f.contact.verdict].filter(Boolean).join(" · "),
      lastActivity: lastTouch(f.contact), due: f.followUpAt, href: "/crm",
      contact: f.contact, callable: Boolean(f.contact.phone), rank: isHot ? 0 : 1,
    });
  }

  // 1b. New prospects: a capped daily slice of never-contacted contacts, best fit first.
  (pickProspects(input) ?? []).forEach((p, i) => {
    if (seenContacts.has(p.contact.id)) return;
    seenContacts.add(p.contact.id);
    const niche = NICHE.test(p.contact.company) ? "Fence" : POOL.test(p.contact.company) ? "Pool" : null;
    items.push({
      id: "prospect:" + p.contact.id, group: "prospects", status: "today",
      title: `Call ${p.contact.name}${p.contact.company && p.contact.company !== p.contact.name ? " · " + p.contact.company : ""}`,
      why: [niche, p.location || null, p.contact.verdict ?? "No audit yet — run one first"].filter(Boolean).join(" · "),
      lastActivity: null, due: null, href: p.contact.verdict ? "/crm" : "/crm/audit",
      contact: { ...p.contact, ...(p.website ? { website: p.website } : {}) }, callable: true, rank: i,
    });
  });

  // 2. Meetings in the next ~36h; unprepared ones rank first.
  // Speed tests waiting on a reply: a quick check, not a call. Under 48 hours it's still running; past that it's a "no reply".
  const VIA = { form: "web form", call: "a call", text: "a text" } as const;
  for (const t of input.speedTests ?? []) {
    const hrs = Math.max(0, Math.round((Date.parse(input.now) - Date.parse(t.at)) / 3600000));
    const done = hrs >= 48;
    items.push({
      id: "speedtest:" + t.contactId, group: "revenue", status: done ? "today" : "upcoming",
      title: done ? `${t.company || "Prospect"} never replied to your quote request` : `Did ${t.company || "they"} reply to your quote request?`,
      why: done ? `Speed test by ${VIA[t.via]}, ${hrs} hours, no reply. That's your opener.` : `Speed test by ${VIA[t.via]}, ${hrs < 1 ? "under an hour" : hrs + "h"} ago. Tap They replied when they do.`,
      lastActivity: null, due: t.at, href: `/crm/call?contact=${t.contactId}`, contact: null, callable: false, rank: 50,
    });
  }

  for (const m of input.meetings) {
    const when = new Date(m.startsAt);
    const isToday = day(m.startsAt) === today;
    items.push({
      id: "meeting:" + m.id, group: "meetings", status: isToday ? "today" : "upcoming",
      title: m.title,
      why: [m.hasPrep ? "Prep brief ready" : "No prep brief yet", m.dealTitle].filter(Boolean).join(" · "),
      lastActivity: lastTouch(m.contact), due: when.toISOString(),
      href: m.hasPrep ? "/crm/preparation" : "/crm/preparation?event=" + encodeURIComponent(m.id) + "&type=meeting_brief",
      contact: m.contact, callable: false, rank: m.hasPrep ? 1 : 0,
    });
  }

  // 3. Deals that need a next step: past their close date, or no touch in 7+ days.
  for (const d of input.deals) {
    const closeDay = d.closeDate;
    const lastDay = day(d.lastActivityAt);
    const quiet = lastDay ? daysBetween(lastDay, today) : null;
    const pastClose = closeDay !== null && closeDay < today;
    // A dated next step is the strongest signal: surface it when due, and only then.
    if (d.nextStepAt) {
      if (d.nextStepAt > today) continue;
      items.push({
        id: "deal:" + d.id, group: "deals", status: d.nextStepAt < today ? "overdue" : "today",
        title: `${d.nextStep?.trim() || "Next step"}: ${d.title}`,
        why: [`Stage: ${d.stage.replaceAll("_", " ")}`, d.nextStepAt < today ? `next step was due ${d.nextStepAt}` : "next step due today"].join(" · "),
        lastActivity: lastTouch(d.contact), due: d.nextStepAt, href: "/crm/deals/" + d.id,
        contact: d.contact, callable: Boolean(d.contact?.phone), rank: 0,
      });
      continue;
    }
    // Nurture deals are parked on purpose: only an expected close date resurfaces them.
    const stale = d.stage !== "nurture" && (quiet === null || quiet >= 7);
    if (!pastClose && !stale) continue;
    items.push({
      id: "deal:" + d.id, group: "deals", status: pastClose ? "overdue" : "today",
      title: `Move “${d.title}” forward`,
      why: [`Stage: ${d.stage.replaceAll("_", " ")}`, pastClose ? `expected close ${closeDay} has passed` : quiet === null ? "no logged activity" : `no activity in ${quiet} days`].join(" · "),
      lastActivity: lastTouch(d.contact), due: closeDay, href: "/crm/deals/" + d.id,
      contact: d.contact, callable: Boolean(d.contact?.phone), rank: pastClose ? 0 : 1,
    });
  }

  // 4. Delivery: blocked first, then overdue / due today.
  for (const x of input.delivery) {
    const dueDay = day(x.due);
    const status: QueueStatus = x.status === "blocked" ? "blocked" : dateStatus(dueDay, today);
    if (status === "upcoming") continue;
    items.push({
      id: x.kind + ":" + x.id, group: "delivery", status,
      title: x.kind === "project" ? `${status === "blocked" ? "Unblock" : "Review deadline"}: ${x.title}` : `${x.title} · ${x.project}`,
      why: status === "blocked" ? "Blocked — client commitment at risk" : `Client delivery ${ago(dueDay!, today)}`,
      lastActivity: null, due: x.due, href: "/crm/projects", contact: null, callable: false, rank: 0,
    });
  }

  // 4b. Client success: at-risk accounts, renewals within 30 days, urgent/due support.
  for (const c of input.clients ?? []) {
    if (c.status === "churned" || c.status === "paused") continue;
    if (c.status === "at_risk" || c.health <= 2) {
      items.push({
        id: "client-risk:" + c.id, group: "delivery", status: "blocked", title: `Client at risk: ${c.client}`,
        why: [`Health ${c.health}/5`, c.riskNotes || null].filter(Boolean).join(" · "),
        lastActivity: null, due: c.nextReview, href: "/crm/client-success", contact: null, callable: false, rank: 0,
      });
    }
    if (c.renewal) {
      const days = daysBetween(today, c.renewal);
      if (days <= 30) items.push({
        id: "renewal:" + c.id, group: "delivery", status: days < 0 ? "overdue" : days === 0 ? "today" : "upcoming",
        title: `${days < 0 ? "Overdue renewal" : "Renewal coming up"}: ${c.client}`,
        why: days < 0 ? `Renewal date ${c.renewal} has passed` : `Renews in ${days} day${days === 1 ? "" : "s"} (${c.renewal})`,
        lastActivity: null, due: c.renewal, href: "/crm/client-success", contact: null, callable: false, rank: 1,
      });
    }
  }
  for (const t of input.tickets ?? []) {
    if (t.status === "resolved" || t.status === "closed") continue;
    const dueDay = day(t.due);
    const urgent = t.priority === "urgent" || t.priority === "high";
    if (!urgent && !(dueDay && dueDay <= today)) continue;
    items.push({
      id: "support:" + t.id, group: "delivery", status: dueDay && dueDay < today ? "overdue" : "today",
      title: `Support: ${t.title}`, why: [t.client, `${t.priority} priority`, dueDay ? `due ${dueDay}` : null].filter(Boolean).join(" · "),
      lastActivity: null, due: t.due, href: "/crm/client-success", contact: null, callable: false, rank: t.priority === "urgent" ? 0 : 1,
    });
  }

  // 5. Money (receivables) and tasks.
  for (const r of input.receivables) {
    if (r.status !== "overdue" && !(r.status === "expected" && r.due && r.due <= today)) continue;
    items.push({
      id: "receivable:" + r.id, group: "admin", status: r.status === "overdue" || (r.due !== null && r.due < today) ? "overdue" : "today",
      title: `Collect $${Math.round(r.amount).toLocaleString("en-US")} — ${r.title}`,
      why: [r.client, r.due ? `due ${r.due}` : null, "recorded manually; not payment-verified"].filter(Boolean).join(" · "),
      lastActivity: null, due: r.due, href: "/crm/finance", contact: null, callable: false, rank: 0,
    });
  }
  for (const t of input.tasks) {
    if (t.status === "done" || t.status === "cancelled") continue;
    const dueDay = day(t.dueAt);
    const status: QueueStatus = t.status === "blocked" ? "blocked" : dateStatus(dueDay, today);
    if (status === "upcoming" && t.priority !== "urgent") continue;
    items.push({
      id: "task:" + t.id, group: "admin", status: status === "upcoming" ? "today" : status,
      title: t.title,
      why: [t.status === "blocked" ? "Blocked" : t.priority === "urgent" ? "Urgent" : dueDay ? ago(dueDay, today) : null, t.contactName, t.dealTitle].filter(Boolean).join(" · "),
      lastActivity: null, due: t.dueAt, href: "/crm/tasks", contact: null, callable: false,
      rank: t.priority === "urgent" ? 0 : t.priority === "high" ? 1 : 2,
    });
  }

  // 6. AI team: approvals waiting on the founder and failed runs. Hermes never acts without approval.
  for (const a of input.approvals ?? []) items.push({
    id: "approval:" + a.id, group: "admin", status: "today", title: `Approval needed: ${a.title}`,
    why: [a.actionType.replaceAll("_", " "), "nothing happens until you decide"].filter(Boolean).join(" · "),
    lastActivity: null, due: a.createdAt, href: "/crm/workforce", contact: null, callable: false, rank: 0,
  });
  for (const r of input.failedRuns ?? []) items.push({
    id: "agent-run:" + r.id, group: "admin", status: "blocked", title: `Failed AI run: ${r.title}`,
    why: r.agent, lastActivity: null, due: r.at, href: "/crm/workforce", contact: null, callable: false, rank: 1,
  });

  return items.sort((a, b) =>
    GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group)
    || STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
    || a.rank - b.rank
    || String(a.due ?? "9999").localeCompare(String(b.due ?? "9999"))
    || (a.group === b.group && a.group !== "prospects" ? natural(a.contact?.company || a.contact?.name || a.title, b.contact?.company || b.contact?.name || b.title) : 0));
}
