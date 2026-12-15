// Onboarding chain checks: the five steps, what's missing after the checklist, when chasers are due, what the drafts
// say (and never say), and that nothing in the chain sends a message.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  chainSteps, currentStep, missingItems, chaseSubjects, dueChasers, chaserDraft, hasPlaceholder, addBusinessDays,
  EIN_LATER, SAM_TERMS, CHASE_AFTER_BUSINESS_DAYS,
} from "./lib/onboarding-chain.ts";
import { EIN_LATER as KICKOFF_EIN_LATER, KICKOFF_FIELDS } from "./lib/kickoff.ts";
import { addBusinessDays as paperworkAdd } from "./lib/paperwork.ts";

let n = 0; const ok = f => { f(); n++; };
const base = () => ({
  proposal: { status: "accepted", sentAt: "2026-12-01T15:00:00Z", decidedAt: "2026-12-02T15:00:00Z" },
  agreement: { sentAt: "2026-12-02T16:00:00Z", signedAt: "2026-12-03T16:00:00Z", expiresAt: "2027-01-01T16:00:00Z" },
  payment: { amountCents: 150000, paidAt: "2026-12-03T16:05:00Z" },
  intake: { tier: "tier2", createdAt: "2026-12-03T16:06:00Z", submittedAt: "2026-12-04T18:00:00Z", answers: { calendar: "Google Calendar", ein_status: "Yes, I’ll upload it" }, files: ["ein_letter"] },
  kickoffCallAt: null, received: {},
});

// Copies stay in step with their sources.
ok(() => assert.equal(EIN_LATER, KICKOFF_EIN_LATER, "EIN_LATER matches lib/kickoff.ts"));
ok(() => { for (const [d, k] of [["2026-12-04", 1], ["2026-12-04", 5], ["2026-12-11", 9]]) assert.equal(addBusinessDays(d, k), paperworkAdd(d, k)); });
ok(() => { const t2 = KICKOFF_FIELDS.filter(f => f.tier2).map(f => f.key); assert.ok(t2.includes("review_link") && t2.includes("quotes_file"), "review_link and quotes_file are still Tier 2 questions"); });

// Steps.
ok(() => { const s = chainSteps(base()); assert.deepEqual(s.map(x => x.key), ["proposal", "agreement", "payment", "intake", "kickoff"]); });
ok(() => { const s = chainSteps(base()); assert.deepEqual(s.map(x => x.state), ["done", "done", "done", "done", "waiting_client"]); assert.equal(currentStep(s).key, "kickoff"); });
ok(() => { const f = { ...base(), kickoffCallAt: "2026-12-08T17:00:00Z" }; assert.equal(currentStep(chainSteps(f)), null, "all done"); });
ok(() => { const f = { ...base(), payment: null }; assert.equal(chainSteps(f)[2].state, "not_needed", "no setup fee, no payment step"); });
ok(() => { const f = { ...base(), payment: { amountCents: 150000, paidAt: null } }; const s = chainSteps(f)[2]; assert.equal(s.state, "waiting_client"); assert.match(s.detail, /\$1,500 not paid/); });
ok(() => { const f = { ...base(), agreement: { sentAt: "2026-12-02T16:00:00Z", signedAt: null, expiresAt: null }, payment: { amountCents: 1, paidAt: null }, intake: null };
  const s = chainSteps(f); assert.equal(s[1].state, "waiting_client"); assert.equal(s[2].state, "locked"); assert.equal(s[3].state, "locked"); assert.equal(s[4].state, "locked"); });
ok(() => { const f = { ...base(), proposal: { status: "none", sentAt: null, decidedAt: null } }; assert.equal(chainSteps(f)[0].state, "not_needed", "signed without a tracked proposal"); });
ok(() => { const f = { ...base(), proposal: { status: "draft", sentAt: null, decidedAt: null }, agreement: null, intake: null };
  const s = chainSteps(f); assert.equal(s[0].state, "todo_sam"); assert.equal(s[1].state, "locked", "no agreement before the proposal is settled"); });
ok(() => { const f = { ...base(), intake: null }; assert.equal(chainSteps(f)[3].state, "todo_sam", "signed with no checklist link: Sam's move"); });

// Missing items.
ok(() => { const m = missingItems("tier2", { calendar: "Google Calendar" }, []); assert.deepEqual(m.map(x => x.key).sort(), ["calendar_access", "quotes_file", "review_link"]); });
ok(() => { const m = missingItems("tier1", { calendar: "Google Calendar", ein_status: EIN_LATER }, []); assert.deepEqual(m.map(x => x.key).sort(), ["calendar_access", "ein_letter"], "Tier 1 never chases Tier 2 items"); });
ok(() => assert.equal(missingItems("tier1", { calendar: "Paper or my head" }, []).length, 0, "no calendar to share, nothing to chase"));
ok(() => { const m = missingItems("web", { gbp_manager: "Not yet", domain_host: "Wix" }, ["hero_photo"]); assert.deepEqual(m.map(x => x.key).sort(), ["domain_access", "gbp_manager", "logo", "owner_photo", "photos_link"]); });
ok(() => assert.equal(missingItems("web", { gbp_manager: "Yes", photos_link: "https://x.test/a" }, ["logo", "owner_photo"]).length, 0));
ok(() => assert.equal(missingItems("tier2", { calendar: "Outlook" }, [], { calendar_access: "2026-12-05", review_link: "2026-12-05", quotes_file: "2026-12-05" }).length, 0, "received items drop off"));
ok(() => { for (const it of missingItems("web", { gbp_manager: "Not yet", domain_host: "Wix", calendar: "x" }, [])) assert.doesNotMatch(it.ask, /send (us )?your (password|login)/i); });
ok(() => { for (const it of missingItems("tier2", { calendar: "Jobber" }, []).filter(i => i.kind === "access")) assert.match(it.ask, /never share a password/); });

// When chasers are due: 2, 5, 9 business days, one at a time, then one call.
ok(() => assert.deepEqual([...CHASE_AFTER_BUSINESS_DAYS], [2, 5, 9]));
const kickoffOnly = () => chaseSubjects({ ...base(), received: { calendar_access: "x", review_link: "x", quotes_file: "x" } });
ok(() => assert.deepEqual(kickoffOnly().map(s => s.key), ["step:kickoff"]));
ok(() => assert.equal(dueChasers(kickoffOnly(), "2026-12-07", {}).length, 0, "Fri submit: nothing due Monday"));
ok(() => { const d = dueChasers(kickoffOnly(), "2026-12-08", {}); assert.equal(d.length, 1); assert.equal(d[0].attempt, 1); assert.equal(d[0].dueOn, "2026-12-08"); assert.equal(d[0].escalate, false); });
ok(() => assert.equal(dueChasers(kickoffOnly(), "2026-12-10", { "step:kickoff": 1 }).length, 0, "second waits for day 5"));
ok(() => assert.equal(dueChasers(kickoffOnly(), "2026-12-11", { "step:kickoff": 1 })[0].attempt, 2));
ok(() => { const d = dueChasers(kickoffOnly(), "2026-12-31", { "step:kickoff": 3 }); assert.equal(d[0].escalate, true, "after three drafts, call them"); });
ok(() => assert.equal(dueChasers(kickoffOnly(), "2027-03-01", { "step:kickoff": 4 }).length, 0, "and then stop"));
ok(() => { const s = chaseSubjects({ ...base(), proposal: { status: "sent", sentAt: "2026-12-01T00:00:00Z", decidedAt: null }, agreement: null, intake: null });
  assert.ok(!s.some(x => x.key === "step:proposal"), "proposals are chased by the sales follow-ups, not here"); });
ok(() => { const s = chaseSubjects({ ...base(), intake: { ...base().intake, submittedAt: null } }); assert.ok(s.some(x => x.key === "step:intake")); assert.ok(!s.some(x => x.kind === "item"), "items wait for the checklist"); });

// Drafts.
const links = { portal: "https://example.test/portal/x", pay: "https://example.test/pay/x", intake: null, kickoffBooking: null };
const draftFor = (key, attempt = 1, escalate = false, f = base()) => { const subject = chaseSubjects(f).find(s => s.key === key); return chaserDraft({ subject, attempt, escalate, firstName: "Dana", fromName: "Sam\nCinder Revenue Company", links }); };
const unpaid = { ...base(), payment: { amountCents: 150000, paidAt: null }, intake: null };
const unsubmitted = { ...base(), intake: { ...base().intake, submittedAt: null } };
const all = [draftFor("step:kickoff"), draftFor("item:review_link", 2), draftFor("item:calendar_access", 3), draftFor("step:payment", 1, false, unpaid), draftFor("step:intake", 1, false, unsubmitted)];
ok(() => { for (const d of all) { assert.equal(d.channel, "email"); assert.match(d.body, /^Hi Dana,/); assert.doesNotMatch(d.body, /^\s*AI\b/); assert.doesNotMatch(d.body + d.subject, /free audit/i); } });
ok(() => { for (const d of all.filter(x => !/Setup payment/.test(x.subject))) assert.doesNotMatch(d.body, /\$\d/, "no prices in chasers"); });
ok(() => { for (const d of all) assert.ok(d.body.split(/\s+/).length < 110, "short"); });
ok(() => assert.ok(hasPlaceholder(draftFor("step:kickoff").body), "no booking link set: Sam's placeholder, never an invented link"));
ok(() => { const subject = chaseSubjects(base()).find(s => s.key === "step:kickoff"); const d = chaserDraft({ subject, attempt: 1, escalate: false, firstName: "", fromName: "Sam", links: { ...links, kickoffBooking: "https://cal.example.test/sam/kickoff" } });
  assert.match(d.body, /cal\.example\.test/); assert.equal(hasPlaceholder(d.body), false); assert.match(d.body, /^Hi,/); });
ok(() => { const d = draftFor("step:payment", 1, false, unpaid); assert.ok(d.body.includes(SAM_TERMS.paymentTerms), "payment terms are Sam's, left as a placeholder"); assert.match(d.body, /example\.test\/pay/); });
ok(() => assert.match(draftFor("step:intake", 1, false, unsubmitted).body, /Reply and I'll send a fresh one/, "no stored link: ask them to reply"));
ok(() => assert.match(draftFor("item:calendar_access").body, /Never send a password/));
ok(() => { const d = draftFor("step:kickoff", 4, true); assert.equal(d.channel, "call"); assert.match(d.subject, /^Call Dana/); });

// Wiring: drafts only, additive SQL, owner-scoped.
const run = readFileSync("lib/onboarding-chain-run.ts", "utf8"), api = readFileSync("app/api/onboarding-chain/route.ts", "utf8"), cron = readFileSync("app/api/cron/onboarding-chasers/route.ts", "utf8");
const mig = readFileSync("db/migrations/0116_onboarding_chasers.sql", "utf8");
ok(() => { for (const src of [run, api, cron]) assert.doesNotMatch(src, /sendAlert|sendMail|gmail-send|twilio|sendSms|fetch\(\s*["'`]https/i, "the chain never sends"); });
ok(() => assert.doesNotMatch(mig.replace(/--.*$/gm, ""), /\b(DROP|DELETE FROM|TRUNCATE|ALTER TABLE|UPDATE\s+public)\b/i, "the migration only adds"));
ok(() => assert.match(run, /ON CONFLICT \(owner_id, deal_id, subject_key, attempt\) DO NOTHING/, "a chaser is drafted once"));
ok(() => assert.match(api, /hasPlaceholder\(/, "a draft with a [SAM: …] placeholder can't be marked sent"));
ok(() => { const ups = api.match(/UPDATE public\.onboarding_chasers[\s\S]*?(?=`)/g) ?? []; assert.ok(ups.length >= 2); for (const u of ups) assert.match(u, /owner_id = \$\{user\.id\}/); });
ok(() => assert.match(readFileSync("vercel.json", "utf8"), /\/api\/cron\/onboarding-chasers/));

console.log(`onboarding chain: ${n} checks passed`);
