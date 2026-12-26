import assert from "node:assert/strict";
import { goalWords as g } from "./lib/money-plan.ts";
const o = { gap: 40626, months: 1, perMonthNeeded: 40626, goalBy: "2026-12-31" };
assert.equal(g(o, "2026-12-24"), "$40,626 to go, 7 days left.");
assert.equal(g(o, "2026-12-30"), "$40,626 to go, 1 day left.");
assert.equal(g(o, "2026-12-31"), "$40,626 to go, and today is the last day.");
assert.equal(g({ ...o, months: 3, perMonthNeeded: 13542, goalBy: "2027-02-28" }, "2026-12-24"), "That takes $13,542 a month for the next 3 months.");
assert.equal(g({ ...o, gap: 0 }, "2026-12-24"), "");
console.log("5 goal checks passed");
