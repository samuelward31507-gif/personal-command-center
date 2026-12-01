// Numbers dashboard: chart series from deals and revenue records.
import assert from "node:assert/strict";
import { lastMonths, monthLabel, collectedByMonth, pipelineByStage, sourceMix, lostReasons, newDealsByMonth, niceMax, niceAxis } from "./lib/numbers-dashboard.ts";
let n = 0; const ok = f => { f(); n++; };
const months = lastMonths("2026-12-01", 6);
ok(() => assert.deepEqual(months, ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]));
ok(() => assert.deepEqual(lastMonths("2026-02-15", 3), ["2025-12", "2026-01", "2026-02"], "crosses the year"));
ok(() => assert.equal(monthLabel("2026-11"), "Nov"));
const rev = [{ amount: 697, status: "paid", paid_at: "2026-11-02" }, { amount: 1497, status: "paid", paid_at: "2026-11-28T10:00:00Z" },
  { amount: 997, status: "expected", due_date: "2026-11-20" }, { amount: 697, status: "paid", paid_at: "2026-10-18" }, { amount: 50, status: "paid", paid_at: "2025-01-01" }];
ok(() => assert.deepEqual(collectedByMonth(rev, months), [0, 0, 0, 697, 2194, 0], "only paid, by paid month, inside the window"));
const T1 = "tier1_speed_to_lead", T2 = "tier2_revenue_system";
const deals = [{ stage: "contacted", serviceType: T1, monthlyFee: 697, setupFee: 997, source: "Cold call", createdAt: "2026-11-10" },
  { stage: "contacted", serviceType: T2, monthlyFee: 1497, setupFee: 1997, source: "cold call ", createdAt: "2026-11-12" },
  { stage: "proposal", serviceType: "custom_ai_implementation", monthlyFee: 500, setupFee: 0, source: "", createdAt: "2026-10-01" },
  { stage: "won", serviceType: T1, monthlyFee: 697, setupFee: 997, source: "Referral", createdAt: "2026-09-01" },
  { stage: "lost", serviceType: T1, monthlyFee: 697, setupFee: 997, source: "Cold call", lostReason: "No budget until spring", createdAt: "2026-08-03" },
  { stage: "lost", serviceType: T1, monthlyFee: 697, setupFee: 997, source: "Cold call", lostReason: "no budget until spring ", createdAt: "2026-08-04" },
  { stage: "lost", serviceType: T1, monthlyFee: 697, setupFee: 997, source: "Instagram", lostReason: "Went with Angi", createdAt: "2026-08-05" }];
const p = pipelineByStage(deals, T1, T2);
ok(() => assert.deepEqual(p.stages, ["contacted", "proposal"], "open stages with deals, in pipeline order"));
ok(() => assert.deepEqual([p.tier1, p.tier2, p.other], [[697, 0], [1497, 0], [0, 500]]));
ok(() => assert.deepEqual(p.labels, ["Contacted", "Proposal"]));
const mix = sourceMix(deals);
ok(() => assert.deepEqual(mix[0], { name: "Cold call", value: 4 }, "case and spaces merge, largest first"));
ok(() => assert.ok(mix.some(x => x.name === "Not set" && x.value === 1), "blank source counted as Not set"));
ok(() => assert.equal(sourceMix(deals, 2).at(-1).name, "Other", "long tail folds into Other"));
ok(() => assert.deepEqual(lostReasons(deals), [{ name: "No budget until spring", value: 2 }, { name: "Went with Angi", value: 1 }], "case and spaces merge"));
ok(() => assert.deepEqual(newDealsByMonth(deals, months), [0, 3, 1, 1, 2, 0]));
ok(() => assert.equal(niceMax(0), 1)); ok(() => assert.equal(niceMax(2194), 2500)); ok(() => assert.equal(niceMax(6385), 10000)); ok(() => assert.equal(niceMax(3), 5));
ok(() => assert.deepEqual(niceAxis(3691), { max: 4000, step: 1000 }));
ok(() => assert.deepEqual(niceAxis(5582), { max: 6000, step: 2000 }));
ok(() => assert.deepEqual(niceAxis(3), { max: 3, step: 1 }, "counts never step by fractions"));
ok(() => assert.deepEqual(niceAxis(0), { max: 4, step: 1 }));
console.log(`Numbers dashboard checks passed (${n} assertions).`);
