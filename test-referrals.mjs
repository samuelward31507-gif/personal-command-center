// Referral program: commission math, codes and links. Run: node --experimental-strip-types --no-warnings test-referrals.mjs
import assert from "node:assert/strict";
const R = await import("./lib/referrals.ts");
const { commissionsForSale, commissionAmount, toCents, normalizeRef, refFromBooking, makeCode, partnerLink, payoutDueBy, validateReferralPartner, commissionTotals } = R;

// Level 1 only: a $1,000 site pays the partner $150.
assert.deepEqual(commissionsForSale(1000, { id: "p1", referredByPartnerId: null }), [
  { partnerId: "p1", level: 1, rate: 15, saleAmount: 1000, amount: 150 },
]);
assert.deepEqual(commissionsForSale("2400.00", { id: "p1", referredByPartnerId: null }).map(l => l.amount), [360]);

// Level 1 + level 2: the referred client earns 10%, the original partner another 5%. Total stays 15%.
const two = commissionsForSale(1000, { id: "client", referredByPartnerId: "orig" });
assert.deepEqual(two, [
  { partnerId: "client", level: 1, rate: 10, saleAmount: 1000, amount: 100 },
  { partnerId: "orig", level: 2, rate: 5, saleAmount: 1000, amount: 50 },
]);
assert.equal(two.reduce((s, l) => s + l.amount, 0), 150);

// Rounding: half-up to the cent, no float drift.
assert.equal(commissionAmount(999.99, 15), 150);      // 149.9985 → 150.00
assert.equal(commissionAmount(999.99, 10), 100);      // 99.999 → 100.00
assert.equal(commissionAmount(999.99, 5), 50);        // 49.9995 → 50.00
assert.equal(commissionAmount(1234.56, 15), 185.18);  // 185.184 → 185.18
assert.equal(commissionAmount(0.1, 5), 0.01);         // 0.005 → 0.01 (half up)
assert.equal(commissionAmount(1499.97, 15), 225);     // 224.9955 → 225.00
assert.equal(toCents(1.005), 101);
assert.equal(toCents("999.99"), 99999);

// Nothing earned: no partner, zero or bad sale, self-link can't double-dip.
assert.deepEqual(commissionsForSale(1000, null), []);
assert.deepEqual(commissionsForSale(0, { id: "p1", referredByPartnerId: null }), []);
assert.deepEqual(commissionsForSale(-5, { id: "p1", referredByPartnerId: null }), []);
assert.equal(commissionsForSale(1000, { id: "p1", referredByPartnerId: "p1" }).length, 1);

// Codes and links.
assert.equal(normalizeRef(" Maria-Lopez-7K2Q "), "maria-lopez-7k2q");
assert.equal(normalizeRef("<script>"), "");
assert.equal(normalizeRef("ab"), "");
assert.equal(refFromBooking({ metadata: { ref: "maria-lopez-7k2q" } }), "maria-lopez-7k2q");
assert.equal(refFromBooking({ responses: { ref: { value: "jo-abcd" } } }), "jo-abcd");
assert.equal(refFromBooking({}), "");
assert.match(makeCode("María López", () => 0), /^maria-lopez-aaaa$/);
assert.equal(makeCode("", () => 0), "partner-aaaa");
assert.equal(partnerLink("maria-lopez-7k2q"), "https://cinderrevenue.com/book?ref=maria-lopez-7k2q");
assert.equal(payoutDueBy("2026-12-01T15:00:00Z"), "2026-12-08");

// Partner validation and totals.
assert.deepEqual(validateReferralPartner({}), { error: "Add the partner's name." });
assert.deepEqual(validateReferralPartner({ name: "X", email: "nope" }), { error: "That email doesn't look right." });
assert.equal(validateReferralPartner({ name: " Demo Partner ", referred_by_contact_id: "bad" }).referred_by_contact_id, null);
assert.deepEqual(commissionTotals([{ amount: "150.00", status: "paid" }, { amount: 100, status: "pending" }, { amount: 50, status: "approved" }]), { owedCents: 15000, paidCents: 15000 });

console.log("Referral checks passed.");
