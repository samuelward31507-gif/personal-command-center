// The client onboarding chain, the pure part: proposal → agreement → setup payment → intake checklist → kickoff call,
// what is still missing after the checklist (logins to be shared by invite, photos, documents), and which chaser is
// due. Modeled on how Dubsado / HoneyBook chain their steps and how Content Snare chases missing items.
//
// Chasers are DRAFTS. Nothing here sends anything: Sam reads each draft, sends it himself, then marks it sent.
// No legal or payment terms are written here. Where a draft would need Sam's own terms it carries a SAM_TERMS
// placeholder, and `hasPlaceholder` keeps that draft from being marked ready until he replaces it.
// No database here; tested in test-onboarding-chain.mjs.
// Self-contained on purpose (the tests load it straight into node): the two things it shares with other files are
// copied here and test-onboarding-chain.mjs checks they still match.
export type KickoffTier = "tier1" | "tier2" | "web" | "custom";
/** Same text as EIN_LATER in lib/kickoff.ts. */
export const EIN_LATER = "I can’t find it right now";

/** `n` business days after a date (weekends skipped), same as addBusinessDays in lib/paperwork.ts. */
export function addBusinessDays(ymd: string, n: number): string {
  const d = new Date(ymd + "T12:00:00Z");
  let left = n;
  while (left > 0) { d.setUTCDate(d.getUTCDate() + 1); const w = d.getUTCDay(); if (w !== 0 && w !== 6) left--; }
  return d.toISOString().slice(0, 10);
}

export type StepKey = "proposal" | "agreement" | "payment" | "intake" | "kickoff";
export type StepState = "done" | "waiting_client" | "todo_sam" | "not_needed" | "locked";
export type Step = { key: StepKey; label: string; state: StepState; since: string | null; detail: string };

export type ChainFacts = {
  proposal: { status: "none" | "draft" | "sent" | "accepted" | "declined"; sentAt: string | null; decidedAt: string | null };
  /** The latest signing request that isn't void. */
  agreement: { sentAt: string | null; signedAt: string | null; expiresAt: string | null } | null;
  /** The setup payment taken at signing. null when the deal has no setup fee. */
  payment: { amountCents: number; paidAt: string | null } | null;
  /** The latest kickoff checklist that isn't void. */
  intake: { tier: KickoffTier; createdAt: string; submittedAt: string | null; answers: Record<string, string>; files: string[] } | null;
  /** Set when Sam marks the kickoff call booked (or a booking tool reports it). */
  kickoffCallAt: string | null;
  /** Items Sam has marked received by hand, key → when. */
  received: Record<string, string>;
};

export const STEP_LABELS: Record<StepKey, string> = {
  proposal: "Proposal", agreement: "Agreement", payment: "Setup payment", intake: "Kickoff checklist", kickoff: "Kickoff call",
};

const ymd = (iso: string | null) => (iso ? iso.slice(0, 10) : null);
const short = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** The five steps, each with who it's waiting on. A step is locked until the one before it is done. */
export function chainSteps(f: ChainFacts): Step[] {
  const steps: Step[] = [];
  const p = f.proposal;
  steps.push(p.status === "accepted" ? { key: "proposal", label: STEP_LABELS.proposal, state: "done", since: ymd(p.decidedAt), detail: "Accepted" }
    : p.status === "sent" ? { key: "proposal", label: STEP_LABELS.proposal, state: "waiting_client", since: ymd(p.sentAt), detail: "Sent, waiting on their yes" }
    : p.status === "declined" ? { key: "proposal", label: STEP_LABELS.proposal, state: "todo_sam", since: ymd(p.decidedAt), detail: "Declined" }
    // Signed without a tracked proposal (a verbal yes, or a paper agreement): nothing to wait on.
    : f.agreement?.signedAt ? { key: "proposal", label: STEP_LABELS.proposal, state: "not_needed", since: null, detail: "Went straight to the agreement" }
    : { key: "proposal", label: STEP_LABELS.proposal, state: "todo_sam", since: null, detail: p.status === "draft" ? "Drafted, not sent" : "Not written yet" });

  const proposalOk = steps[0].state === "done" || steps[0].state === "not_needed";
  const a = f.agreement;
  steps.push(a?.signedAt ? { key: "agreement", label: STEP_LABELS.agreement, state: "done", since: ymd(a.signedAt), detail: "Signed" }
    : a?.sentAt ? { key: "agreement", label: STEP_LABELS.agreement, state: "waiting_client", since: ymd(a.sentAt), detail: a.expiresAt ? `Sent, link works until ${short(a.expiresAt)}` : "Sent, not signed" }
    : { key: "agreement", label: STEP_LABELS.agreement, state: proposalOk ? "todo_sam" : "locked", since: null, detail: "Not sent" });

  const signed = !!a?.signedAt;
  const pay = f.payment;
  steps.push(!pay ? { key: "payment", label: STEP_LABELS.payment, state: "not_needed", since: null, detail: "No setup fee on this deal" }
    : pay.paidAt ? { key: "payment", label: STEP_LABELS.payment, state: "done", since: ymd(pay.paidAt), detail: `Paid $${(pay.amountCents / 100).toLocaleString("en-US")}` }
    : signed ? { key: "payment", label: STEP_LABELS.payment, state: "waiting_client", since: ymd(a!.signedAt), detail: `$${(pay.amountCents / 100).toLocaleString("en-US")} not paid yet` }
    : { key: "payment", label: STEP_LABELS.payment, state: "locked", since: null, detail: "Comes with the signature" });

  const k = f.intake;
  steps.push(k?.submittedAt ? { key: "intake", label: STEP_LABELS.intake, state: "done", since: ymd(k.submittedAt), detail: "Submitted" }
    : k ? { key: "intake", label: STEP_LABELS.intake, state: "waiting_client", since: ymd(k.createdAt), detail: "Link sent, not submitted" }
    : { key: "intake", label: STEP_LABELS.intake, state: signed ? "todo_sam" : "locked", since: null, detail: "No checklist link yet" });

  steps.push(f.kickoffCallAt ? { key: "kickoff", label: STEP_LABELS.kickoff, state: "done", since: ymd(f.kickoffCallAt), detail: "Booked" }
    : k?.submittedAt ? { key: "kickoff", label: STEP_LABELS.kickoff, state: "waiting_client", since: ymd(k.submittedAt), detail: "Not booked yet" }
    : { key: "kickoff", label: STEP_LABELS.kickoff, state: signed ? "waiting_client" : "locked", since: signed ? ymd(a!.signedAt) : null, detail: signed ? "Not booked yet" : "After the signature" });
  return steps;
}

/** The first step that isn't done: what the chain is waiting on now. null when every step is done. */
export const currentStep = (steps: Step[]) => steps.find(s => s.state !== "done" && s.state !== "not_needed") ?? null;

// ---------- Missing items after the checklist ----------

export type ItemKind = "access" | "photo" | "document" | "list" | "link";
export type MissingItem = { key: string; label: string; kind: ItemKind; ask: string };

/**
 * What the client still owes after submitting the checklist: items they deferred ("I can't find it right now",
 * "Not yet"), optional uploads they skipped that the build needs, and access that is shared by invite. Passwords
 * are never asked for: access always means "add us as a user", never "send your login".
 */
export function missingItems(tier: KickoffTier, answers: Record<string, string>, files: readonly string[], received: Record<string, string> = {}): MissingItem[] {
  const has = (key: string) => files.includes(key) || !!answers[key]?.trim();
  // review_link and quotes_file are Tier 2 questions in lib/kickoff.ts.
  const asked = new Set(tier === "tier2" ? ["review_link", "quotes_file"] : []);
  const out: MissingItem[] = [];
  const add = (it: MissingItem) => { if (!received[it.key]) out.push(it); };
  if (tier === "tier1" || tier === "tier2") {
    if (answers.ein_status === EIN_LATER && !files.includes("ein_letter"))
      add({ key: "ein_letter", label: "IRS EIN letter (CP 575 or 147C)", kind: "document", ask: "your IRS EIN letter (the CP 575, or a 147C copy from the IRS)" });
    if (asked.has("review_link") && !has("review_link"))
      add({ key: "review_link", label: "Google review link", kind: "link", ask: "your Google review link (on your Google Business Profile, tap “Ask for reviews” and copy it)" });
    if (asked.has("quotes_file") && !has("quotes_file"))
      add({ key: "quotes_file", label: "Open quotes from the last 6 months", kind: "list", ask: "a list or export of your open quotes from the last 6 months" });
    // Calendar access: by invite from their calendar or job software, never a password.
    if (answers.calendar && answers.calendar !== "Paper or my head")
      add({ key: "calendar_access", label: `${answers.calendar} access (by invite)`, kind: "access", ask: `an invite to your ${answers.calendar} so we can book estimates on it. You add us as a user; you never share a password` });
  }
  if (tier === "web") {
    if (!has("logo")) add({ key: "logo", label: "Logo", kind: "photo", ask: "your logo, the best version you have" });
    if (!has("owner_photo")) add({ key: "owner_photo", label: "Photo of the owner", kind: "photo", ask: "a photo of you, ideally next to a job you've done" });
    if (!has("photos_link")) add({ key: "photos_link", label: "Before and after photos", kind: "photo", ask: "a link to 3 to 6 before and after photo pairs" });
    if (answers.gbp_manager === "Not yet")
      add({ key: "gbp_manager", label: "Google Business Profile manager invite", kind: "access", ask: "a manager invite on your Google Business Profile. You stay the owner" });
    if (answers.domain_host)
      add({ key: "domain_access", label: `Website access at ${answers.domain_host} (by invite)`, kind: "access", ask: `access to your website at ${answers.domain_host}. We'll send the steps to add us; you never share a password` });
  }
  return out;
}

// ---------- Chasers ----------

/** Business days after something started waiting on the client when each chaser draft is due. After the last, Sam calls. */
export const CHASE_AFTER_BUSINESS_DAYS = [2, 5, 9] as const;

export type ChaseSubject = { key: string; kind: "step" | "item"; step?: StepKey; item?: MissingItem; since: string };
export type DueChaser = { subjectKey: string; attempt: number; dueOn: string; escalate: boolean };

/** What can be chased right now: the step waiting on the client, then (once the checklist is in) each missing item. */
export function chaseSubjects(f: ChainFacts): ChaseSubject[] {
  const steps = chainSteps(f);
  const out: ChaseSubject[] = [];
  for (const s of steps) {
    if (s.state !== "waiting_client" || !s.since) continue;
    // The proposal is chased by the existing sales follow-ups, not here.
    if (s.key === "proposal") continue;
    out.push({ key: `step:${s.key}`, kind: "step", step: s.key, since: s.since });
  }
  if (f.intake?.submittedAt) {
    const since = f.intake.submittedAt.slice(0, 10);
    for (const it of missingItems(f.intake.tier, f.intake.answers, f.intake.files, f.received)) out.push({ key: `item:${it.key}`, kind: "item", item: it, since });
  }
  return out;
}

/**
 * The chasers due today or earlier that haven't been drafted yet. `drafted` maps subject key → attempts already
 * drafted (any status). One chaser per subject at a time: the next one is due only after the one before it.
 * After the last scheduled draft, one "call them" escalation is due instead of another email.
 */
export function dueChasers(subjects: readonly ChaseSubject[], today: string, drafted: Record<string, number>): DueChaser[] {
  const out: DueChaser[] = [];
  for (const s of subjects) {
    const done = drafted[s.key] ?? 0;
    if (done > CHASE_AFTER_BUSINESS_DAYS.length) continue;
    const escalate = done === CHASE_AFTER_BUSINESS_DAYS.length;
    const offset = escalate ? CHASE_AFTER_BUSINESS_DAYS[CHASE_AFTER_BUSINESS_DAYS.length - 1] + 2 : CHASE_AFTER_BUSINESS_DAYS[done];
    const dueOn = addBusinessDays(s.since, offset);
    if (dueOn <= today) out.push({ subjectKey: s.key, attempt: done + 1, dueOn, escalate });
  }
  return out;
}

/** Sam's own terms. Claude writes none of these; each draft that needs one carries the placeholder until he fills it. */
export const SAM_TERMS = {
  paymentTerms: "[SAM: your payment terms, in your words, or delete this line]",
  kickoffLink: "[SAM: your kickoff booking link]",
} as const;
export const hasPlaceholder = (text: string) => /\[SAM:/.test(text);

export type DraftInput = {
  subject: ChaseSubject; attempt: number; escalate: boolean;
  firstName: string; fromName: string;
  /** Links the client can act on. Missing ones fall back to "reply to this email" or a placeholder. */
  links: { portal?: string | null; pay?: string | null; intake?: string | null; kickoffBooking?: string | null };
};
export type Draft = { channel: "email" | "call"; subject: string; body: string };

const hi = (name: string) => (name ? `Hi ${name},` : "Hi,");
const softer = (attempt: number) => (attempt === 1 ? "Quick nudge" : attempt === 2 ? "Following up" : "Last nudge from me");

/**
 * The chaser draft. Short, plain, one ask, no prices beyond the client's own invoice amount, never opens with "AI".
 * The escalation is a call note for Sam, not an email.
 */
export function chaserDraft(d: DraftInput): Draft {
  const s = d.subject;
  const what = s.kind === "item" ? s.item!.ask
    : s.step === "agreement" ? "your signature on the agreement"
    : s.step === "payment" ? "the setup payment"
    : s.step === "intake" ? "your kickoff checklist"
    : "a time for your kickoff call";
  if (d.escalate) {
    return { channel: "call", subject: `Call ${d.firstName || "them"} about ${s.kind === "item" ? s.item!.label.toLowerCase() : STEP_LABELS[s.step!].toLowerCase()}`,
      body: `Three emails haven't moved this. Call and ask what's in the way of ${what}. If it's a login, offer to walk them through adding you as a user on the call.` };
  }
  const link = s.step === "payment" ? d.links.pay
    : s.step === "intake" ? d.links.intake
    : s.step === "kickoff" ? (d.links.kickoffBooking || SAM_TERMS.kickoffLink)
    : s.kind === "item" ? d.links.portal : null;
  const lines = [hi(d.firstName), ""];
  if (s.step === "agreement") lines.push(`${softer(d.attempt)} on the agreement. Once it's signed we can start the build. If anything in it needs changing, reply and tell me what.`);
  else if (s.step === "payment") lines.push(`${softer(d.attempt)}: the setup payment is still open, and the build starts once it's in.`, "", SAM_TERMS.paymentTerms);
  else if (s.step === "intake") lines.push(`${softer(d.attempt)} on the kickoff checklist. It's what we build your system from.`, "If a question is holding you up, skip it and reply here. We can cover it on the kickoff call.", ...(d.links.intake ? [] : ["Can't find the link? Reply and I'll send a fresh one."]));
  else if (s.step === "kickoff") lines.push(`Thanks for the checklist. ${d.attempt === 1 ? "Next is a short kickoff call" : "We still need a time for the kickoff call"}: pick whatever time suits you.`);
  else lines.push(`${softer(d.attempt)}: we still need ${what}.`, s.item!.kind === "access" ? "Never send a password. An invite is all we need, and you can remove us at any time."
    : s.item!.kind === "photo" || s.item!.kind === "document" ? "A clear phone photo is fine." : "Just reply with it here.");
  if (link) lines.push("", link);
  lines.push("", d.fromName);
  const subject = s.kind === "item" ? `Still need: ${s.item!.label}`
    : s.step === "agreement" ? "Your agreement"
    : s.step === "payment" ? "Setup payment"
    : s.step === "intake" ? "Your kickoff checklist"
    : "Book your kickoff call";
  return { channel: "email", subject, body: lines.join("\n") };
}
