// Run with: node --experimental-strip-types --no-warnings test-stripe-webhook.mjs
// Stripe payments: only a signed, exact-match payment ever marks a setup paid or a deal Paid.
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { verifyStripeSignature, paymentFromEvent, decidePayment } from "./lib/stripe-webhook.ts";
let n = 0; const ok = f => { f(); n++; };
const secret = "whsec_test_only", body = '{"id":"evt_1"}', t = 1_800_000_000;
const sign = (b, ts = t, s = secret) => `t=${ts},v1=${createHmac("sha256", s).update(`${ts}.${b}`).digest("hex")}`;
ok(() => assert.equal(verifyStripeSignature(body, sign(body), secret, t), true));
ok(() => assert.equal(verifyStripeSignature(body + " ", sign(body), secret, t), false, "body changed"));
ok(() => assert.equal(verifyStripeSignature(body, sign(body, t, "whsec_other"), secret, t), false, "wrong secret"));
ok(() => assert.equal(verifyStripeSignature(body, sign(body), secret, t + 301), false, "too old"));
ok(() => assert.equal(verifyStripeSignature(body, null, secret, t), false));
ok(() => assert.equal(verifyStripeSignature(body, "t=1,v1=zz", secret, t), false));
ok(() => assert.equal(verifyStripeSignature(body, `v1=deadbeef,${sign(body)}`, secret, t), true, "any valid v1 counts"));

const lead = "0b6c5f2a-1111-4222-8333-944455556666";
const ev = (o = {}, type = "checkout.session.completed") => ({ id: "evt_9", type, data: { object: { payment_status: "paid", amount_total: 100000, currency: "usd", metadata: { website_lead_id: lead }, payment_intent: "pi_1", customer_details: { email: "a@b.co" }, ...o } } });
ok(() => assert.deepEqual(paymentFromEvent(ev()), { eventId: "evt_9", type: "checkout.session.completed", leadId: lead, cents: 100000, currency: "usd", email: "a@b.co", ref: "pi_1" }));
ok(() => assert.equal(paymentFromEvent(ev({ payment_status: "unpaid" })), null, "bank payments still pending"));
ok(() => assert.ok(paymentFromEvent(ev({}, "checkout.session.async_payment_succeeded"))));
ok(() => assert.equal(paymentFromEvent(ev({}, "charge.refunded")), null));
ok(() => assert.equal(paymentFromEvent(ev({ metadata: { signing_request_id: lead } })), null, "agreement payments belong to the other webhook"));
ok(() => assert.equal(paymentFromEvent(ev({ metadata: { website_lead_id: "1; drop" } })), null));
ok(() => assert.equal(paymentFromEvent(ev({ amount_total: 0 })), null));

const usd = c => ({ cents: c, currency: "usd" });
ok(() => assert.equal(decidePayment(usd(100000), { stage: "approved", chosenSetup: 1000 }), "move_to_paid"));
ok(() => assert.equal(decidePayment(usd(99900), { stage: "approved", chosenSetup: 1000 }), "needs_check", "wrong amount changes nothing"));
ok(() => assert.equal(decidePayment(usd(100000), { stage: "approved", chosenSetup: null }), "needs_check", "no accepted close link, no move"));
ok(() => assert.equal(decidePayment(usd(100000), { stage: "paid", chosenSetup: 1000 }), "needs_check", "already paid: not counted again"));
ok(() => assert.equal(decidePayment(usd(100000), { stage: "lost", chosenSetup: 1000 }), "needs_check"));
ok(() => assert.equal(decidePayment({ cents: 100000, currency: "eur" }, { stage: "sent", chosenSetup: 1000 }), "needs_check"));
ok(() => assert.equal(decidePayment(usd(149950), { stage: "sent", chosenSetup: 1499.5 }), "move_to_paid"));

const route = readFileSync("app/api/webhooks/stripe/route.ts", "utf8");
ok(() => assert.match(route, /verifyStripeSignature\(raw/, "checks the signature on the raw body"));
ok(() => assert.ok(route.indexOf("verifyStripeSignature") < route.indexOf("JSON.parse"), "before reading it"));
ok(() => assert.equal((route.match(/stage = 'paid'/g) || []).length, 1, "only one place moves a lead to Paid"));
ok(() => assert.ok(route.indexOf("needs_check") < route.indexOf("stage = 'paid'"), "after the needs-check exit"));
ok(() => assert.match(route, /recordPayment\(sql, owner/, "payments go through the referral rules"));
ok(() => assert.match(route, /ON CONFLICT \(id\)/, "a resent event is counted once"));
ok(() => assert.doesNotMatch(route, /DELETE\b/i));
ok(() => assert.doesNotMatch(route, /(sk|rk|whsec)_(live|test)_[A-Za-z0-9]/, "no keys in code"));
const pay = readFileSync("lib/stripe-pay.ts", "utf8");
ok(() => assert.match(pay, /restrictions\[completed_sessions\]\[limit\]": "1",\n\s*"after_completion/, "a lead's setup link can be paid once"));
console.log(`Stripe payment checks passed (${n} assertions).`);
