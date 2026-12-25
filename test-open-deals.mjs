// Home and Deals must show the same number. Run: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { openDeals } from "./lib/open-deals.ts";
const list = [{ stage: "in_progress", price: "1312.00" }, { stage: "sent", price: 500 }, { stage: "sent", price: null }, { stage: "booked", price: "" }, { stage: "paid", price: 900 }, { stage: "live", price: 700 }, { stage: "lost", price: 400 }];
assert.deepEqual(openDeals(list), { count: 4, unpriced: 2, total: 1812 });
assert.deepEqual(openDeals([]), { count: 0, unpriced: 0, total: 0 });
assert.equal(openDeals([{ stage: "sent", price: 399.5 }, { stage: "approved", price: 0.1 }, { stage: "approved", price: 0.2 }]).total, 399.8);
// Neither page may go back to adding it up by itself.
for (const f of ["app/(agency)/crm/hq/page.tsx", "app/(agency)/crm/pipeline/website-board.tsx"]) assert.match(readFileSync(f, "utf8"), /openDeals\(/, f);
console.log("5 open deal checks passed");
