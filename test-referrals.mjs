// Referral program, Referral Partner Agreement v1.2: commission math, windows, installments, discounts,
// monthly plans, paid-is-final, codes and links. Run: node --experimental-strip-types --no-warnings test-referrals.mjs
import assert from "node:assert/strict";
const R = await import("./lib/referrals.ts");
const M = await import("./lib/mockups.ts");
const {
  TERMS, commissionsForPayment, commissionAmount, commissionBase, toCents, referralEligibility, secondLevelApplies, withinDays, withinMonths, addMonths,
  winningClaim, commissionsToVoid, isFinal, normalizeRef, refFromBooking, referrerNamedInBooking, makeCode, partnerLink, payoutDueBy,
  validateReferralPartner, validatePayout, accountNumberProblem, commissionTotals, payoutOverdue,
} = R;

let n = 0; const ok = (name, fn) => { fn(); n++; };
const pay = (amount, extra = {}) => ({ id: "pay1", kind: "website", amount, clearedAt: "2026-03-10T18:00:00Z", ...extra });
const direct = (extra = {}) => ({ partnerId: "p1", introducedAt: "2026-01-15", signedAt: "2026-02-20", ...extra });

ok("terms are v1.2", () => {
  assert.equal(TERMS.version, "1.2");
  assert.deepEqual([TERMS.directRate, TERMS.secondClientRate, TERMS.secondOriginalRate, TERMS.secondWindowMonths, TERMS.introWindowDays, TERMS.payoutDays], [15, 10, 5, 12, 90, 7]);
});

ok("direct referral: 15% of the Website Fee received, due 7 days after it clears", () => {
  assert.deepEqual(commissionsForPayment(pay(1000), direct()), [
    { partnerId: "p1", level: 1, rate: 15, base: 1000, amount: 150, dueOn: "2026-03-17", paymentId: "pay1" },
  ]);
  assert.equal(payoutDueBy("2026-12-28T15:00:00Z"), "2027-01-04");
});

// 12-month second-level window.
const upline = (clientSignedAt) => ({ partnerId: "orig", clientSignedAt });
ok("second level inside 12 months: referring client 10%, original partner 5%", () => {
  const a = direct({ partnerId: "client", upline: upline("2025-03-20"), introducedAt: "2026-02-01", signedAt: "2026-03-01" });
  assert.equal(secondLevelApplies(a), true);
  const lines = commissionsForPayment(pay(2400), a);
  assert.deepEqual(lines.map(l => [l.partnerId, l.level, l.rate, l.amount]), [["client", 1, 10, 240], ["orig", 2, 5, 120]]);
});
ok("second level on the 12-month anniversary still counts; the day after does not", () => {
  assert.equal(secondLevelApplies(direct({ partnerId: "client", upline: upline("2025-03-01"), signedAt: "2026-03-01" })), true);
  assert.equal(secondLevelApplies(direct({ partnerId: "client", upline: upline("2025-03-01"), signedAt: "2026-03-02" })), false);
  assert.equal(withinMonths("2025-01-31", "2026-01-31", 12), true);
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
});
ok("second level outside 12 months: the referring client is a direct referrer at 15%, the original partner earns nothing", () => {
  const lines = commissionsForPayment(pay(2400), direct({ partnerId: "client", upline: upline("2024-12-01"), introducedAt: "2026-02-01", signedAt: "2026-03-01" }));
  assert.deepEqual(lines.map(l => [l.partnerId, l.rate, l.amount]), [["client", 15, 360]]);
});
ok("second level needs the referring client's own signing date, and can't point at itself", () => {
  assert.equal(secondLevelApplies(direct({ partnerId: "client", upline: upline(null) })), false);
  assert.equal(secondLevelApplies(direct({ partnerId: "p1", upline: { partnerId: "p1", clientSignedAt: "2026-01-01" } })), false);
});

// 90-day introduction window.
ok("signed within 90 days of the introduction counts; day 90 counts, day 91 does not", () => {
  assert.equal(withinDays("2026-01-01", "2026-04-01", 90), true);   // 90 days
  assert.equal(withinDays("2026-01-01", "2026-04-02", 90), false);  // 91 days
  assert.equal(commissionsForPayment(pay(1000), direct({ introducedAt: "2026-01-01", signedAt: "2026-04-01" })).length, 1);
  assert.deepEqual(commissionsForPayment(pay(1000), direct({ introducedAt: "2026-01-01", signedAt: "2026-04-02" })), []);
  assert.match(referralEligibility(direct({ introducedAt: "2026-01-01", signedAt: "2026-04-02" })).reason, /90 days/);
});
ok("signed before the introduction, or not signed yet: nothing", () => {
  assert.match(referralEligibility(direct({ introducedAt: "2026-03-01", signedAt: "2026-02-01" })).reason, /before the introduction/);
  assert.match(referralEligibility(direct({ signedAt: null })).reason, /Not signed/);
});
ok("existing clients, the partner's own business, and later agreements don't count", () => {
  assert.deepEqual(commissionsForPayment(pay(1000), direct({ existingClient: true })), []);
  assert.deepEqual(commissionsForPayment(pay(1000), direct({ ownBusiness: true })), []);
  assert.deepEqual(commissionsForPayment(pay(1000), direct({ priorAgreements: 1 })), []);
  assert.match(referralEligibility(direct({ priorAgreements: 2 })).reason, /first services agreement/);
});

// Installments.
ok("payment plan: commission on each installment as it clears", () => {
  const a = direct();
  const i1 = commissionsForPayment({ id: "i1", kind: "website", amount: 800, clearedAt: "2026-03-01T12:00:00Z" }, a);
  const i2 = commissionsForPayment({ id: "i2", kind: "website", amount: 800, clearedAt: "2026-04-01T12:00:00Z" }, a);
  const i3 = commissionsForPayment({ id: "i3", kind: "website", amount: 800, clearedAt: null }, a);
  assert.deepEqual(i1.map(l => [l.paymentId, l.amount, l.dueOn]), [["i1", 120, "2026-03-08"]]);
  assert.deepEqual(i2.map(l => [l.paymentId, l.amount, l.dueOn]), [["i2", 120, "2026-04-08"]]);
  assert.deepEqual(i3, [], "an installment that hasn't cleared owes nothing yet");
  assert.equal([...i1, ...i2].reduce((s, l) => s + l.amount, 0), 240);
});
ok("installments with a second level split each installment", () => {
  const a = direct({ partnerId: "client", upline: upline("2026-01-01"), introducedAt: "2026-02-01", signedAt: "2026-02-10" });
  const lines = commissionsForPayment({ id: "i1", kind: "website", amount: 1200, clearedAt: "2026-02-12" }, a);
  assert.deepEqual(lines.map(l => [l.partnerId, l.amount]), [["client", 120], ["orig", 60]]);
});

// Discounts.
ok("discounts reduce the base", () => {
  assert.equal(commissionBase({ amount: 2000, discount: 250 }), 1750);
  assert.deepEqual(commissionsForPayment(pay(2000, { discount: 250 }), direct()).map(l => [l.base, l.amount]), [[1750, 262.5]]);
  assert.equal(commissionBase({ amount: 500, discount: 900 }), 0);
  assert.deepEqual(commissionsForPayment(pay(500, { discount: 900 }), direct()), []);
  assert.deepEqual(commissionsForPayment(pay("$1,999.00", { discount: "199" }), direct()).map(l => l.amount), [270]);
});

// Monthly plans.
ok("no commission on monthly plans or recurring services", () => {
  assert.deepEqual(commissionsForPayment({ id: "m1", kind: "monthly", amount: 697, clearedAt: "2026-03-10" }, direct()), []);
  assert.deepEqual(commissionsForPayment({ id: "m2", kind: "monthly", amount: 1497, clearedAt: "2026-03-10" }, direct({ partnerId: "client", upline: upline("2026-01-01") })), []);
});

// Paid is final.
ok("paid is final: a bounced payment voids only unpaid commissions, never paid ones", () => {
  const rows = [
    { id: "k1", status: "paid", paymentId: "pay1" },
    { id: "k2", status: "approved", paymentId: "pay1" },
    { id: "k3", status: "approved", paymentId: "pay2" },
    { id: "k4", status: "approved", paymentId: "pay1", voidedAt: "2026-03-12" },
  ];
  assert.deepEqual(commissionsToVoid(rows, "pay1"), ["k2"]);
  assert.equal(isFinal(rows[0]), true);
  assert.equal(isFinal(rows[1]), false);
});
ok("totals: owed and paid; voided rows count toward neither", () => {
  assert.deepEqual(commissionTotals([{ amount: "150.00", status: "paid" }, { amount: 100, status: "approved" }, { amount: 50, status: "approved", voided_at: "2026-03-01" }]), { owedCents: 10000, paidCents: 15000 });
  assert.equal(payoutOverdue({ status: "approved", due_on: "2026-03-17" }, "2026-03-18"), true);
  assert.equal(payoutOverdue({ status: "paid", due_on: "2026-03-17" }, "2026-03-18"), false);
});

// Earliest record wins.
ok("two people claim the same client: the earliest record wins", () => {
  const w = winningClaim([
    { partnerId: "late", claimedAt: "2026-02-10T10:00:00Z", createdAt: "2026-02-10T10:00:00Z" },
    { partnerId: "early", claimedAt: "2026-02-01T09:00:00Z", createdAt: "2026-02-11T09:00:00Z" },
  ]);
  assert.equal(w.partnerId, "early");
  assert.equal(winningClaim([{ partnerId: "a", claimedAt: "2026-02-01", createdAt: "2026-02-02" }, { partnerId: "b", claimedAt: "2026-02-01", createdAt: "2026-02-01" }]).partnerId, "b");
  assert.equal(winningClaim([]), null);
});

// Rounding.
ok("rounding is half-up to the cent with no float drift", () => {
  assert.equal(commissionAmount(999.99, 15), 150);
  assert.equal(commissionAmount(999.99, 5), 50);
  assert.equal(commissionAmount(1234.56, 15), 185.18);
  assert.equal(commissionAmount(0.1, 5), 0.01);
  assert.equal(toCents(1.005), 101);
  assert.equal(toCents("999.99"), 99999);
});

// Codes, links, booking.
ok("codes come from the first name, with a number on collisions", () => {
  assert.equal(makeCode("Demo Partner"), "demo");
  assert.equal(makeCode("Demo Partner", ["demo"]), "demo-2");
  assert.equal(makeCode("Demo Other", ["demo", "demo-2"]), "demo-3");
  assert.equal(makeCode("María López"), "maria");
  assert.equal(makeCode("Al Example"), "al-example");
  assert.equal(makeCode(""), "partner");
  assert.equal(normalizeRef(makeCode("Demo Partner", ["demo"])), "demo-2");
  assert.equal(partnerLink("demo"), "https://cinderrevenue.com/book?ref=demo");
});
ok("booking: ?ref= from metadata, and the 'Who referred you?' answer", () => {
  assert.equal(normalizeRef(" Demo-2 "), "demo-2");
  assert.equal(normalizeRef("<script>"), "");
  assert.equal(refFromBooking({ metadata: { ref: "demo" } }), "demo");
  assert.equal(refFromBooking({ responses: { ref: { value: "demo-2" } } }), "demo-2");
  assert.equal(referrerNamedInBooking({ responses: { "who-referred-you": { value: "  A friend from the gym " } } }), "A friend from the gym");
  assert.equal(referrerNamedInBooking({}), "");
});

// Partners and payouts: never full account numbers.
ok("partner form: payout method and handle, never full bank account numbers", () => {
  assert.deepEqual(validateReferralPartner({}), { error: "Add the partner's name." });
  assert.deepEqual(validateReferralPartner({ name: "X", email: "nope" }), { error: "That email doesn't look right." });
  const p = validateReferralPartner({ name: " Demo Partner ", email: "Partner@Example.com", payout_method: "venmo", payout_handle: "@demo-partner", notes: "Met at a demo" });
  assert.equal(p.name, "Demo Partner"); assert.equal(p.email, "partner@example.com"); assert.equal(p.payout_method, "venmo");
  assert.match(validateReferralPartner({ name: "X", payout_method: "ach", payout_handle: "acct 000123456789" }).error, /last 4/);
  assert.match(validateReferralPartner({ name: "X", payout_method: "ach", payout_handle: "routing 102000021" }).error, /last 4/);
  assert.equal(validateReferralPartner({ name: "X", payout_method: "ach", payout_handle: "Credit union ••1234" }).payout_handle, "Credit union ••1234");
  assert.equal(validateReferralPartner({ name: "X", payout_method: "zelle", payout_handle: "(303) 555-0100" }).payout_handle, "(303) 555-0100");
  assert.match(validateReferralPartner({ name: "X", payout_method: "paypal" }).error, /ACH, Zelle, Venmo/);
  assert.equal(accountNumberProblem("4111 1111 1111 1111", "venmo") !== "", true);
});
ok("mark paid: date, method and reference", () => {
  assert.deepEqual(validatePayout({ paid_on: "2026-03-15", method: "zelle", reference: "Conf ABC123" }, "2026-03-16"), { paid_on: "2026-03-15", method: "zelle", reference: "Conf ABC123" });
  assert.match(validatePayout({ paid_on: "2026-03-20", method: "zelle" }, "2026-03-16").error, /future/);
  assert.match(validatePayout({ paid_on: "2026-03-15", method: "cash" }, "2026-03-16").error, /how it was paid/);
  assert.match(validatePayout({ method: "ach" }, "2026-03-16").error, /date/);
});

// Mockup pipeline.
ok("mockup due 48 hours after booking by default, or Sam's setting", () => {
  assert.equal(M.mockupDueAt("2026-03-10T15:00:00Z"), "2026-03-12T15:00:00.000Z");
  assert.equal(M.mockupDueAt("2026-03-10T15:00:00Z", 24), "2026-03-11T15:00:00.000Z");
  assert.equal(M.cleanDueHours("72"), 72); assert.equal(M.cleanDueHours(0), 48); assert.equal(M.cleanDueHours(999), 48);
});
ok("overdue badge only while the mockup is still owed", () => {
  const now = Date.parse("2026-03-13T00:00:00Z");
  assert.equal(M.isOverdue({ stage: "booked", mockup_due_at: "2026-03-12T15:00:00Z" }, now), true);
  assert.equal(M.isOverdue({ stage: "in_progress", mockup_due_at: "2026-03-14T15:00:00Z" }, now), false);
  assert.equal(M.isOverdue({ stage: "sent", mockup_due_at: "2026-03-12T15:00:00Z" }, now), false);
  assert.equal(M.dueLabel("2026-03-12T19:00:00Z", now), "Overdue by 5h");
  assert.equal(M.dueLabel("2026-03-13T20:00:00Z", now), "Due in 20h");
  const due = M.mockupsDue([{ id: "a", stage: "booked", mockup_due_at: "2026-03-14T00:00:00Z" }, { id: "b", stage: "sent", mockup_due_at: "2026-03-01T00:00:00Z" }, { id: "c", stage: "in_progress", mockup_due_at: "2026-03-12T00:00:00Z" }], now);
  assert.deepEqual(due.map(l => l.id), ["c", "a"]);
});
ok("moving to Paid needs the amount; Lost needs a reason", () => {
  assert.match(M.moveProblem("paid", {}), /amount/);
  assert.equal(M.moveProblem("paid", { saleAmount: "2,400" }), "");
  assert.match(M.moveProblem("lost", { lostReason: " " }), /reason/);
  assert.equal(M.moveProblem("lost", { lostReason: "Price" }), "");
  assert.equal(M.moveProblem("nope", {}), "Pick a stage.");
  assert.equal(M.cleanLink("http://x.com"), null); assert.equal(M.cleanLink("https://example.com/m"), "https://example.com/m");
});

// Public "Become a partner" form.
ok("partner signup: required fields, honeypot, notes, no account numbers", () => {
  const v = R.validatePartnerSignup;
  assert.equal(v({ name: "Demo", email: "d@example.com", phone: "555 010 0100", website: "x" }), "spam");
  assert.deepEqual(v({ email: "d@example.com", phone: "5550100100" }), { error: "Add your name." });
  assert.deepEqual(v({ name: "Demo", phone: "5550100100" }), { error: "Add your email." });
  assert.deepEqual(v({ name: "Demo", email: "bad", phone: "5550100100" }), { error: "That email doesn't look right." });
  assert.deepEqual(v({ name: "Demo", email: "d@example.com" }), { error: "Add a 10-digit phone number." });
  assert.deepEqual(v({ name: "Demo", email: "d@example.com", phone: "12345" }), { error: "Add a 10-digit phone number." });
  assert.deepEqual(v({ name: "Demo", email: "d@example.com", phone: "5550100100", how: "acct 123456789012345" }), { error: "Please leave account numbers out of the form." });
  const s = v({ name: " Demo Person ", email: "D@Example.com", phone: "(555) 010-0100", how: "I do  bookkeeping\nfor shops" });
  assert.deepEqual(s, { name: "Demo Person", email: "d@example.com", phone: "(555) 010-0100", how: "I do bookkeeping for shops",
    notes: "Signed up on cinderrevenue.com/referral. How they meet business owners: I do bookkeeping for shops", payout_method: "" });
  assert.equal(v({ name: "Demo", email: "d@example.com", phone: "5550100100", payout: "zelle" }).payout_method, "zelle");
  assert.equal(v({ name: "Demo", email: "d@example.com", phone: "5550100100", payout: "cash" }).payout_method, "");
});

console.log(`Referral checks passed (${n}).`);
