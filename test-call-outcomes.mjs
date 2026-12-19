// Regression tests for one-tap call outcomes on a contact.
// Run with: node --experimental-strip-types test-call-outcomes.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CALL_OUTCOMES, isCallOutcome, followUpDate, sequenceStatusFor, dealChangeFor } from "./lib/call-outcomes.ts";
import { suggestOffer, suggestDeal, DEAL_STAGES, OFFERS } from "./lib/offers.ts";

let n = 0;
const ok = fn => { fn(); n++; };
const from = new Date("2026-10-28T15:00:00Z");

// Outcome set
ok(() => assert.deepEqual([...CALL_OUTCOMES].sort(), ["callback_requested", "connected", "do_not_contact", "gatekeeper", "interested", "meeting_booked", "no_answer", "not_a_fit", "not_interested", "send_info", "voicemail", "wrong_contact", "wrong_number"]));
// Attempts: the fifth no-contact try parks the lead for 30 days
ok(() => assert.equal(followUpDate("no_answer", from, null, 4), "2026-10-30"));
ok(() => assert.equal(followUpDate("voicemail", from, null, 5), "2026-11-27"));
ok(() => assert.equal(followUpDate("gatekeeper", from, null, 1), "2026-10-29"));
ok(() => assert.equal(followUpDate("not_interested", from), "2027-04-26"));
ok(() => assert.equal(followUpDate("wrong_number", from), null));
ok(() => assert.equal(followUpDate("send_info", from), "2026-10-29"));
ok(() => assert.deepEqual(dealChangeFor("not_interested", "contacted"), { stage: "lost", lostReason: "Not interested" }));
ok(() => assert.deepEqual(dealChangeFor("send_info", "contacted"), { stage: "interested" }));
ok(() => assert.equal(sequenceStatusFor("wrong_number"), "parked"));
ok(() => assert.equal(isCallOutcome("initiated"), false, "'initiated' is the launch marker, not an outcome"));
ok(() => assert.equal(isCallOutcome("drop table"), false));

// Follow-ups
ok(() => assert.equal(followUpDate("no_answer", from), "2026-10-30"));
ok(() => assert.equal(followUpDate("voicemail", from), "2026-10-30"));
ok(() => assert.equal(followUpDate("callback_requested", from), "2026-10-29"));
ok(() => assert.equal(followUpDate("connected", from), "2026-10-31"));
ok(() => assert.equal(followUpDate("interested", from), "2026-10-30"));
ok(() => assert.equal(followUpDate("callback_requested", from, "2026-11-04"), "2026-11-04", "user-chosen callback date wins"));
for (const o of ["meeting_booked", "not_a_fit", "wrong_contact", "do_not_contact"]) {
  ok(() => assert.equal(followUpDate(o, from, "2026-11-04"), null, `${o} clears the follow-up even with an override`));
}

// Sequences stop on replies, bookings, close-outs and opt-outs only
ok(() => assert.equal(sequenceStatusFor("meeting_booked"), "meeting_booked"));
ok(() => assert.equal(sequenceStatusFor("interested"), "interested"));
ok(() => assert.equal(sequenceStatusFor("not_a_fit"), "completed"));
ok(() => assert.equal(sequenceStatusFor("wrong_contact"), "parked"));
ok(() => assert.equal(sequenceStatusFor("do_not_contact"), "do_not_contact"));
for (const o of ["no_answer", "voicemail", "connected", "callback_requested"]) ok(() => assert.equal(sequenceStatusFor(o), null, `${o} keeps the cadence`));

// Agreed deal mapping (2026-10-28, new pipeline stages)
ok(() => assert.deepEqual(dealChangeFor("interested", "new"), { stage: "interested" }));
ok(() => assert.deepEqual(dealChangeFor("interested", "nurture"), { stage: "interested" }, "interest re-engages a nurture deal"));
ok(() => assert.deepEqual(dealChangeFor("meeting_booked", "new"), { stage: "meeting_booked" }));
ok(() => assert.deepEqual(dealChangeFor("meeting_booked", "contacted"), { stage: "meeting_booked" }));
ok(() => assert.equal(dealChangeFor("interested", "meeting_booked"), null, "deals never move backwards"));
ok(() => assert.equal(dealChangeFor("meeting_booked", "meeting_held"), null, "deals never move backwards"));
ok(() => assert.equal(dealChangeFor("meeting_booked", "proposal"), null, "deals never move backwards"));
ok(() => assert.deepEqual(dealChangeFor("interested", "qualified"), { stage: "interested" }, "qualified moves forward to interested"));
ok(() => assert.equal(dealChangeFor("interested", "negotiation"), null, "deals never move backwards"));
ok(() => assert.deepEqual(dealChangeFor("not_a_fit", "proposal"), { stage: "lost", lostReason: "Not a fit" }));
ok(() => assert.deepEqual(dealChangeFor("do_not_contact", "new"), { stage: "lost", lostReason: "Do not contact" }));
for (const o of ["no_answer", "callback_requested", "wrong_contact", "connected"]) ok(() => assert.equal(dealChangeFor(o, "new"), null, `${o} leaves the deal alone`));
ok(() => assert.deepEqual(dealChangeFor("voicemail", "new"), { stage: "contacted" }), "voicemail = Contacted - VM");
ok(() => assert.equal(dealChangeFor("voicemail", "interested"), null), "voicemail never moves a deal backward");
for (const s of ["won", "lost"]) ok(() => assert.equal(dealChangeFor("not_a_fit", s), null, `${s} deals are never touched`));
ok(() => assert.equal(dealChangeFor("interested", "bogus"), null));

// Route guards
const route = readFileSync("app/api/contacts/outcome/route.ts", "utf8");
ok(() => assert.match(route, /if \(!user\) return fail\("Unauthorized", 401\)/));
ok(() => assert.match(route, /FROM public\.contacts c WHERE c\.id = \$\{contactId\}::uuid AND c\.owner_id = \$\{user\.id\}/, "contact ownership checked"));
ok(() => assert.match(route, /sql\.transaction\(queries\)/, "all writes are one transaction"));
ok(() => assert.match(route, /AND stage = \$\{d\.from\}/, "deal update guarded against concurrent edits"));
ok(() => assert.match(route, /contact_suppressions[\s\S]*'call_outcome'/, "do-not-contact suppresses"));
ok(() => assert.match(route, /status <> 'do_not_contact'/, "do-not-contact stops every sequence"));
ok(() => assert.doesNotMatch(route, /\bfetch\(|twilio|sendSms|\bdial\(/i, "logging an outcome never sends or dials"));
const ui = readFileSync("app/(agency)/crm/page.tsx", "utf8");
ok(() => assert.match(ui, /\/api\/contacts\/outcome/, "contact detail logs outcomes"));
ok(() => assert.match(ui, /confirm\("Mark "\+contact\.name\+" do not contact\?/, "do-not-contact asks for confirmation"));
ok(() => assert.match(ui, /setCallFor\(contact\.id\)/, "placing a call prompts for its outcome"));
const callLogs = readFileSync("app/api/call-logs/route.ts", "utf8");
ok(() => assert.match(callLogs, /"not_a_fit", "wrong_contact"/, "call log accepts every outcome the UI offers"));
const migration = readFileSync("db/migrations/0017_activity_outcomes_not_a_fit_wrong_contact.sql", "utf8");
ok(() => assert.match(migration, /'not_a_fit','wrong_contact'/, "DB constraint allows not_a_fit and wrong_contact"));

// Offers and deal suggestions
ok(() => assert.deepEqual([...DEAL_STAGES], ["new", "qualified", "contacted", "interested", "meeting_booked", "meeting_held", "proposal", "negotiation", "messaged", "mockup_sent", "options_sent", "won", "lost", "nurture"]));
ok(() => assert.equal(suggestOffer("Acme Fence", "Conditional fit. Tier 2 (Revenue System)"), OFFERS.tier2, "audit tier wins over niche"));
ok(() => assert.equal(suggestOffer("Blue Pools", "Conditional fit — Tier 1"), OFFERS.tier1));
ok(() => assert.equal(suggestOffer("Blue Pools LLC", null), OFFERS.tier2, "Book & Close is the default plan"));
ok(() => assert.equal(suggestOffer("Peak Fence", null), OFFERS.tier2, "any trade defaults to Book & Close"));
ok(() => assert.equal(suggestOffer("Random Co", "Tier 3 front office"), OFFERS.tier2, "Full Front Office is quoted by hand, never auto-suggested"));
ok(() => {
  const d = suggestDeal({ name: "Sabrina", company: "Sabrina Layne Pools" }, "Conditional fit. Tier 2", "meeting_booked");
  assert.equal(d.title, "Sabrina Layne Pools — Book & Close");
  assert.equal(d.setupFee, 1997); assert.equal(d.monthlyFee, 1497); assert.equal(d.stage, "meeting_booked");
});
ok(() => assert.equal(suggestDeal({ name: "Bob", company: "" }, null, "interested").stage, "interested"));
ok(() => assert.match(route, /outcome === "interested" \|\| outcome === "meeting_booked"\) && openDeals\.length === 0/, "deal suggested only when no open deal exists"));
const deals = readFileSync("app/api/deals/route.ts", "utf8");
ok(() => assert.match(deals, /new Set<string>\(DEAL_STAGES\)/, "deals API uses the shared stage list"));
ok(() => assert.match(deals, /"tier1_speed_to_lead", "tier2_revenue_system"/));
const mig18 = readFileSync("db/migrations/0018_pipeline_stages.sql", "utf8");
ok(() => assert.match(mig18, /WHEN 'qualified' THEN 'contacted'[\s\S]*WHEN 'discovery' THEN 'meeting_booked'[\s\S]*WHEN 'negotiation' THEN 'proposal'/, "existing deals are remapped, not deleted"));
ok(() => assert.doesNotMatch(mig18, /DELETE\s+FROM|DROP\s+TABLE/i, "no data is deleted"));
const sd = readFileSync("app/(agency)/suggested-deal.tsx", "utf8");
ok(() => assert.match(sd, /fetch\("\/api\/deals"/, "Create deal goes through the owner-checked deals API"));

console.log(`Call outcome regression checks passed (${n} assertions).`);
