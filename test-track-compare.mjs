// Run with: node --experimental-strip-types --no-warnings test-track-compare.mjs
import assert from "node:assert/strict";
import { summarize, websiteRows, contractorRows, WEBSITE_SPEC, CONTRACTOR_SPEC, median } from "./lib/track-compare.ts";
let n = 0; const ok = f => { f(); n++; };
const now = new Date("2026-12-19T19:00:00Z");
const leads = [
  { stage: "booked", booked_at: "2026-12-18T18:00:00Z", stage_changed_at: "2026-12-18T18:00:00Z" },
  { stage: "sent", booked_at: "2026-11-20T18:00:00Z", stage_changed_at: "2026-12-01T18:00:00Z", website_price: 900 },
  { stage: "paid", booked_at: "2026-12-01T18:00:00Z", paid_at: "2026-12-05T18:00:00Z", received: 1000, website_price: 1000 },
  { stage: "live", booked_at: "2026-10-01T18:00:00Z", paid_at: "2026-10-11T18:00:00Z", received: "500.00" },
  { stage: "lost", lost_reason: "Price " }, { stage: "lost", lost_reason: "price" }, { stage: "lost", lost_reason: "No response" },
];
const w = summarize(websiteRows(leads), WEBSITE_SPEC, now);
ok(() => assert.equal(w.open, 2));
ok(() => assert.equal(w.stale, 1, "quiet 5+ days since the last stage change"));
ok(() => assert.equal(w.newThisMonth, 2));
ok(() => assert.deepEqual(w.stages.map(s => s.count), [1, 0, 1, 0]));
ok(() => assert.equal(w.openValue, 900));
ok(() => assert.equal(w.won, 2, "paid and live are won"));
ok(() => assert.equal(w.wonValue, 1500, "money received, not the asking price"));
ok(() => assert.equal(w.winRate, 0.4));
ok(() => assert.equal(w.live, 1));
ok(() => assert.equal(w.medianDaysToClose, 7));
ok(() => assert.deepEqual(w.lostReasons[0], { reason: "Price", count: 2 }));
const deals = [
  { stage: "proposal", setupFee: 2000, monthlyFee: 297, updatedAt: "2026-12-18T00:00:00Z", createdAt: "2026-11-01T00:00:00Z" },
  { stage: "nurture", updatedAt: "2026-11-01T00:00:00Z" },
  { stage: "won", setupFee: 1500, monthlyFee: 297, agreementStatus: "ended", createdAt: "2026-10-01T00:00:00Z", signedAt: "2026-10-11T00:00:00Z" },
  { stage: "won", setupFee: 1000, monthlyFee: 197, agreementStatus: "active", createdAt: "2026-10-01T00:00:00Z", signedAt: "2026-10-21T00:00:00Z" },
];
const c = summarize(contractorRows(deals), CONTRACTOR_SPEC, now);
ok(() => assert.equal(c.open, 1, "nurture is parked, not open"));
ok(() => assert.equal(c.parked, 1));
ok(() => assert.equal(c.stale, 0, "a parked deal is never 'needs a nudge'"));
ok(() => assert.equal(c.liveMonthly, 197, "only active agreements"));
ok(() => assert.equal(c.wonValue, 2500));
ok(() => assert.equal(c.medianDaysToClose, 15));
ok(() => assert.equal(c.winRate, 1));
const empty = summarize([], WEBSITE_SPEC, now);
ok(() => assert.equal(empty.winRate, null, "no closed leads: no made-up rate"));
ok(() => assert.equal(empty.avgWon, null));
ok(() => assert.equal(empty.medianDaysToClose, null));
ok(() => assert.equal(median([3, 1, 10, 4]), 4));
console.log(`Track comparison checks passed (${n} assertions).`);
