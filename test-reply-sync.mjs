// Reply checks must read each thread through the inbox that sent it, and cold email stays in business hours.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inSendWindow } from "./lib/autopilot.ts";
const src = readFileSync("lib/gmail-sync.ts", "utf8");
// A single backslash class (\S, \d, \w) inside sql`...` is eaten by JavaScript before Postgres sees it.
for (const [q] of src.matchAll(/sql`[^`]*`/g)) assert.ok(!/(^|[^\\])\\[sSdDwW]/.test(q), "unescaped regex class in SQL: " + q.slice(0, 80));
assert.match(src, /From: \(\[\^\[:space:\]\]\+@/);
assert.equal(inSendWindow(new Date("2026-12-10T05:50:00Z")), false, "10:50 PM Denver");
assert.equal(inSendWindow(new Date("2026-12-04T07:12:00Z")), false, "midnight Denver");
assert.equal(inSendWindow(new Date("2026-12-06T18:00:00Z")), false, "Sunday");
assert.equal(inSendWindow(new Date("2026-12-10T13:59:00Z")), false, "6:59 AM");
assert.equal(inSendWindow(new Date("2026-12-10T14:00:00Z")), true, "7 AM");
assert.equal(inSendWindow(new Date("2026-12-10T21:59:00Z")), true, "2:59 PM");
assert.equal(inSendWindow(new Date("2026-12-10T22:00:00Z")), false, "3 PM");
assert.equal(inSendWindow(new Date("2026-07-15T13:30:00Z")), true, "daylight time");
console.log("Reply sync and send window checks passed.");
