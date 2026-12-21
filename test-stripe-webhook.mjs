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

const deal = "0b6c5f2a-1111-4222-8333-944455556666";
const ev = (o = {}, type = "checkout.session.completed") => ({ id: "evt_9", type, data: { object: { payment_status: "paid", amount_total: 100000, currency: "usd", metadata: { deal_id: deal }, payment_intent: "pi_1", customer_details: { email: "a@b.co" }, ...o } } });
ok(() => assert.deepEqual(paymentFromEvent(ev()), { eventId: "evt_9", type: "checkout.session.completed", dealId: deal, cents: 100000, currency: "usd", email: "a@b.co", ref: "pi_1" }));
ok(() => assert.equal(paymentFromEvent(ev({ payment_status: "unpaid" })), null, "bank payments still pending"));
ok(() => assert.ok(paymentFromEvent(ev({}, "checkout.session.async_payment_succeeded"))));
ok(() => assert.equal(paymentFromEvent(ev({}, "charge.refunded")), null));
ok(() => assert.equal(paymentFromEvent(ev({ metadata: {} })), null, "not one of our links"));
ok(() => assert.equal(paymentFromEvent(ev({ metadata: { deal_id: "1; drop" } })), null));
ok(() => assert.equal(paymentFromEvent(ev({ amount_total: 0 })), null));

const base = { stage: "options_sent", track: "website", setupFee: 1000, agreementStatus: "pending", hasExpectedSetup: false, expectedSetupAmount: null, closeChosen: true };
const usd = c => ({ cents: c, currency: "usd" });
ok(() => assert.equal(decidePayment(usd(100000), base), "close_and_mark_paid"));
ok(() => assert.equal(decidePayment(usd(99900), base), "record_unmatched", "wrong amount never closes a deal"));
ok(() => assert.equal(decidePayment(usd(100000), { ...base, closeChosen: false }), "record_unmatched", "no accepted agreement, no close"));
ok(() => assert.equal(decidePayment(usd(100000), { ...base, track: "contractor" }), "record_unmatched"));
ok(() => assert.equal(decidePayment(usd(100000), { ...base, stage: "lost" }), "record_unmatched"));
ok(() => assert.equal(decidePayment({ cents: 100000, currency: "eur" }, base), "record_unmatched"));
ok(() => assert.equal(decidePayment(usd(150000), { ...base, stage: "won", track: "contractor", hasExpectedSetup: true, expectedSetupAmount: 1500 }), "mark_setup_paid"));
ok(() => assert.equal(decidePayment(usd(150000), { ...base, hasExpectedSetup: true, expectedSetupAmount: 1499 }), "record_unmatched"));

const route = readFileSync("app/api/webhooks/stripe/route.ts", "utf8");
ok(() => assert.match(route, /verifyStripeSignature\(raw/, "checks the signature on the raw body"));
ok(() => assert.ok(route.indexOf("verifyStripeSignature") < route.indexOf("JSON.parse"), "before reading it"));
ok(() => assert.equal((route.match(/stage = 'won'/g) || []).length, 1, "only one place moves a deal to won"));
ok(() => assert.ok(route.lastIndexOf("close_and_mark_paid", route.indexOf("stage = 'won'")) > 0));
ok(() => assert.match(route, /ON CONFLICT \(id\)/, "a resent event is counted once"));
ok(() => assert.match(route, /abs\(amount - \$\{dollars\}\) < 0\.005/, "setup only marked paid on an exact amount"));
ok(() => assert.doesNotMatch(route, /DELETE\b/i));
ok(() => assert.doesNotMatch(route, /(sk|rk|whsec)_(live|test)_[A-Za-z0-9]/, "no keys in code"));
const mig = readFileSync("db/migrations/0102_stripe_events.sql", "utf8");
ok(() => assert.doesNotMatch(mig, /\bDROP\b|^\s*DELETE\b|^\s*UPDATE\b/im, "additive"));
console.log(`Stripe payment checks passed (${n} assertions).`);
