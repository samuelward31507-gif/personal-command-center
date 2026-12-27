// The 12-month count on $0 upfront deals: what counts, what starts it over, and what can't touch it.
import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { register } from "node:module";
register("./test-alias-hooks.mjs", import.meta.url);
const O = await import("./lib/ownership.ts"), A = await import("./lib/website-agreement.ts"); let n = 0; const ok = f => { f(); n++; };
const start = Date.parse("2026-01-05T18:00:00Z"), day = 864e5, at = d => new Date(start + d * day).toISOString();
/** Month m, due every 30 days, paid `late` days after it was due. null means it never cleared. */
const m = (i, late = 0, x = {}) => ({ dueAt: at(i * 30), paidAt: late === null ? null : at(i * 30 + late), failedAt: late !== 0 ? at(i * 30) : null, subscription: "sub_1", ...x }), run = k => Array.from({ length: k }, (_, i) => m(i));
const own = (rows, d = 0, owned = null) => O.ownership(rows, owned, new Date(start + d * day));

ok(() => assert.deepEqual([O.OWN_AFTER, O.GRACE_DAYS], [A.OWN_AFTER, A.GRACE_DAYS], "the count uses the agreement's own numbers")); ok(() => assert.match(A.agreementText("X", { name: "W", setup: 0, monthly: 149, includes: [] }), new RegExp(`after ${O.OWN_AFTER} consecutive paid months[\\s\\S]*within ${O.GRACE_DAYS} days`)));
ok(() => assert.equal(own([]).months, 0)); ok(() => assert.equal(own(run(4), 95).months, 4)); ok(() => assert.equal(O.monthLine(own(run(4), 95)), "Month 4 of 12"));
ok(() => assert.equal(own([m(0), m(1, 10), m(2)], 61).months, 3, "day 10 still counts")); ok(() => assert.equal(own([m(0), m(1, 11), m(2)], 61).months, 1, "day 11 starts over, and the late one doesn't count"));
ok(() => assert.equal(O.daysAfter("2026-03-02T01:00:00Z", "2026-03-12T05:30:00Z"), 10, "days are Mountain time days")); ok(() => assert.equal(O.daysAfter("2026-03-01T18:00:00Z", "2026-03-11T18:00:00Z"), 10, "the clocks changing doesn't matter"));
// the 10 days after a failed card
const failed = [...run(4), m(4, null)]; for (const [d, left] of [[120, 10], [123, 7], [130, 0]]) ok(() => { const o = own(failed, d); assert.deepEqual([o.months, o.grace?.daysLeft], [4, left]); });
ok(() => { const o = own(failed, 131); assert.deepEqual([o.months, o.grace, o.restartedAt], [0, null, at(120)]); }); ok(() => assert.equal(own([...run(4), m(4, 6)], 126).grace, null, "paid, so no alert")); ok(() => assert.deepEqual([own([...run(4), m(4, null), m(5)], 150).months], [1], "a skipped month then a good one is month 1"));
ok(() => assert.deepEqual([10, 1, 0].map(O.daysLeftLine), ["10 days left", "1 day left", "Last day"]));
// ownership
ok(() => assert.equal(own(run(11), 301).owned, false)); ok(() => assert.deepEqual([own(run(12), 331).owned, own(run(12), 331).months], [true, 12])); ok(() => assert.equal(own([...run(12), m(12, null)], 400).owned, true, "a missed payment later can't take it back")); ok(() => assert.equal(own([m(0, null)], 90, at(1)).owned, true, "once marked, it stays"));
ok(() => assert.equal(own([...run(12)].reverse(), 331).owned, true, "Stripe sending things out of order doesn't matter"));
ok(() => assert.equal(own([...run(5), m(9, 0, { subscription: "sub_2" })], 271).months, 1, "cancelled and came back isn't in a row")); ok(() => assert.equal(own([...run(5), m(5, 0, { subscription: "sub_2" })], 151).months, 6, "a new plan with no gap carries on"));
// reading Stripe
const lead = "10000000-0000-4000-8000-000000000001", sec = d => (start + d * day) / 1000, ev = (type, o = {}, meta = {}) => ({ id: "evt", type, created: sec(2), data: { object: { id: "in_1", created: sec(0), billing_reason: "subscription_cycle", amount_paid: 14900, amount_due: 14900, status_transitions: { paid_at: sec(1) }, parent: { subscription_details: { subscription: "sub_1", metadata: { website_lead_id: lead, step: "zero_start", ...meta } } }, ...o } } });
ok(() => assert.deepEqual(O.monthFromEvent(ev("invoice.paid")), { leadId: lead, invoice: "in_1", subscription: "sub_1", dueAt: at(0), paidAt: at(1), failedAt: null })); ok(() => assert.deepEqual([O.monthFromEvent(ev("invoice.payment_failed")).paidAt, O.monthFromEvent(ev("invoice.payment_failed")).failedAt], [null, at(2)])); ok(() => assert.equal(O.monthFromEvent(ev("invoice.paid", { due_date: sec(5) })).dueAt, at(5)));
ok(() => assert.ok(O.monthFromEvent(ev("invoice.paid", { billing_reason: "subscription_create" })), "the first month is month 1"));
for (const [why, e] of [["add-on", ev("invoice.paid", {}, { service_id: "x" })], ["paid build", ev("invoice.paid", {}, { step: "launch" })], ["mid-month change", ev("invoice.paid", { billing_reason: "subscription_update" })], ["$0 invoice", ev("invoice.paid", { amount_paid: 0 })], ["other event", ev("invoice.created")], ["bad lead", ev("invoice.paid", {}, { website_lead_id: "1" })]]) ok(() => assert.equal(O.monthFromEvent(e), null, why));
// additive, and saved before the money
const sql = readFileSync("db/migrations/0127_ownership_months.sql", "utf8").replace(/--.*$/gm, ""), hook = readFileSync("app/api/webhooks/stripe/route.ts", "utf8"); ok(() => assert.doesNotMatch(sql, /\bDROP\b|^\s*(DELETE|UPDATE|TRUNCATE)\b/im));
for (const f of ["firstMonth", "renew"]) ok(() => { const b = hook.split(`async function ${f}(`)[1].split("\nasync function ")[0]; assert.ok(b.indexOf("saveMonth(") > 0 && b.indexOf("saveMonth(") < b.indexOf("recordPayment("), f); });
// the $1,000 buyout
const S = await import("./lib/stripe-webhook.ts"), deal = { stage: "live", zero: true, owned: false }, pay = (o = {}) => ({ cents: 100000, currency: "usd", ...o });
ok(() => assert.equal(O.BUYOUT, A.BUYOUT, "the agreement's own price")); ok(() => assert.equal(O.buyoutMatches(pay(), deal), true)); ok(() => assert.equal(O.buyoutMatches(pay(), { ...deal, stage: "approved" }), true, "anytime, even before it's live"));
for (const [p, l] of [[pay({ cents: 99900 }), deal], [pay({ currency: "eur" }), deal], [pay(), { ...deal, owned: true }], [pay(), { ...deal, zero: false }], [pay(), { ...deal, stage: "lost" }]]) ok(() => assert.equal(O.buyoutMatches(p, l), false));
ok(() => { const o = O.ownership([...run(4), m(4, null)], at(121), new Date(start + 122 * day), "buyout"); assert.deepEqual([o.owned, o.how, o.months, o.grace, o.restartedAt], [true, "buyout", 4, null, null], "the clock stops where it was, and a failed card can't restart it"); }); ok(() => assert.equal(own(run(12), 331).how, "months")); ok(() => assert.equal(own(run(3), 61).how, null));
ok(() => { const e = { id: "evt", type: "checkout.session.completed", data: { object: { id: "cs", payment_status: "paid", amount_total: 100000, currency: "usd", metadata: { website_lead_id: lead, step: "buyout" } } } }; assert.equal(S.paymentFromEvent(e).step, "buyout"); });
const route = readFileSync("app/api/mockups/[id]/client-link/route.ts", "utf8"); ok(() => assert.match(route, /record_buyout"\) return body\.confirmed === true \?/)); ok(() => assert.match(readFileSync("lib/ownership-db.ts", "utf8").split("export async function markBoughtOut")[1], /owned_at IS NULL AND ownership_transferred_at IS NULL RETURNING/, "only once")); ok(() => assert.match(readFileSync("app/(agency)/crm/owning.tsx", "utf8"), /Owned by client/));
console.log(`ownership: ${n} checks`);
