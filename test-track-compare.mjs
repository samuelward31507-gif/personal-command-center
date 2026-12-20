// Run with: node --experimental-strip-types --no-warnings test-track-compare.mjs
import assert from "node:assert/strict";
import { compareTracks, summarizeTrack, median } from "./lib/offers.ts";
let n = 0; const ok = f => { f(); n++; };
const now = new Date("2026-12-19T12:00:00Z"), old = "2026-12-01T00:00:00Z", fresh = "2026-12-18T00:00:00Z";
const deals = [
  { stage: "messaged", track: "website", setupFee: 0, monthlyFee: 0, createdAt: fresh, updatedAt: old },
  { stage: "mockup_sent", track: "website", setupFee: 800, monthlyFee: 40, createdAt: "2026-11-02T00:00:00Z", updatedAt: fresh },
  { stage: "won", track: "website", setupFee: 1000, monthlyFee: 50, createdAt: "2026-12-01T18:00:00Z", signedAt: "2026-12-05T18:00:00Z", agreementStatus: "active" },
  { stage: "lost", track: "website", lostReason: "Too expensive " },
  { stage: "lost", track: "website", lostReason: "too  expensive" },
  { stage: "lost", track: "website", lostReason: "Has a nephew" },
  { stage: "nurture", track: "website" },
  { stage: "proposal", track: null, setupFee: 2000, monthlyFee: 300, updatedAt: fresh },
  { stage: "won", setupFee: 1500, monthlyFee: 297, agreementStatus: "ended", createdAt: "2026-10-01T00:00:00Z", signedAt: "2026-10-11T00:00:00Z" },
];
const w = summarizeTrack(deals, "website", now), c = summarizeTrack(deals, "contractor", now);
ok(() => assert.equal(w.open, 2, "won, lost and nurture are not open"));
ok(() => assert.equal(w.nurture, 1));
ok(() => assert.equal(w.stale, 1, "quiet 5+ days"));
ok(() => assert.equal(w.newThisMonth, 2));
ok(() => assert.deepEqual(w.stages.map(s => s.stage), ["new", "messaged", "mockup_sent", "options_sent"]));
ok(() => assert.equal(w.stages.find(s => s.stage === "mockup_sent").label, "Mockup sent"));
ok(() => assert.equal(w.winRate, 0.25));
ok(() => assert.equal(w.liveMrr, 50));
ok(() => assert.equal(w.medianDaysToSign, 4));
ok(() => assert.deepEqual(w.lostReasons[0], { reason: "Too expensive", count: 2 }, "reasons grouped ignoring case and spaces"));
ok(() => assert.equal(w.openSetup, 800));
ok(() => assert.equal(c.open, 1, "no track means contractor"));
ok(() => assert.equal(c.live, 0, "an ended agreement is not live"));
ok(() => assert.equal(c.liveMrr, 0));
ok(() => assert.equal(c.setupWon, 1500));
ok(() => assert.equal(c.winRate, 1));
ok(() => assert.equal(c.lostReasons.length, 0));
ok(() => assert.equal(summarizeTrack([], "website", now).winRate, null, "no closed deals: no made-up rate"));
ok(() => assert.equal(summarizeTrack([], "website", now).avgSetup, null));
ok(() => assert.equal(summarizeTrack([], "website", now).medianDaysToSign, null));
ok(() => assert.equal(median([3, 1, 10, 4]), 4));
const all = compareTracks(deals, now);
ok(() => assert.deepEqual(all.total, { open: 3, liveMrr: 50, setupWon: 2500, won: 2 }));
console.log(`Track comparison checks passed (${n} assertions).`);
