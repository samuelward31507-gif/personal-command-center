// Source-level regression guards for outreach outcome handling.
// Run with: node --experimental-strip-types test-outreach-outcomes.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const api = readFileSync("app/api/outreach/route.ts", "utf8");

assert.match(api, /"not_a_fit", "wrong_contact"/, "API accepts not-a-fit and wrong-contact outcomes");
assert.match(api, /const callbackRequested = outcome === "callback_requested"/, "callback requests have dedicated scheduling behavior");
assert.match(api, /nextDate\.setDate\(nextDate\.getDate\(\) \+ 1\)/, "callback requests are rescheduled for tomorrow");
assert.match(api, /const shouldHoldStep = finalStep \|\| stopForResponse \|\| callbackRequested \|\| notAFit \|\| wrongContact/, "callbacks and terminal outcomes do not advance the cadence");
assert.match(api, /notAFit \? "completed"/, "not-a-fit closes the sequence without using suppression");
assert.match(api, /wrongContact \? "parked"/, "wrong-contact parks the sequence for correction");
assert.match(api, /outcome === "do_not_contact"/, "explicit do-not-contact remains a distinct suppression path");

console.log("Outreach outcome regression checks passed (7 assertions).");
