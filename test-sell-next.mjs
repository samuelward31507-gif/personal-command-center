// What to offer a client next: Sam's order, his timing, and never the same thing twice. Run: npm test
import { register } from "node:module";
import assert from "node:assert/strict";
register("./test-alias-hooks.mjs", import.meta.url);
const { sellNext, OFFERS } = await import("./lib/sell-next.ts");
const now = Date.parse("2026-12-24T20:00:00Z"), d = x => x == null ? null : new Date(now - x * 86400000).toISOString();
const go = (paid, live, has = [], name = "Sample Detailing") => sellNext({ name, paidAt: d(paid), liveAt: d(live), has: has.map(h => Array.isArray(h) ? { offer: h[0], status: h[1] } : { offer: h, status: "sold" }) }, now)?.offer ?? null;
assert.equal(go(null, null), null, "not a client"); assert.equal(go(0, null), "plan"); assert.equal(go(3, null, ["plan"]), null, "give them a minute"); assert.equal(go(15, null, ["plan"]), "booking");
assert.equal(go(15, 1, ["plan"], "Sample Taco Truck"), "chat"); assert.equal(go(40, 31, ["plan", "booking"]), "search"); assert.equal(go(60, 50, ["plan", "booking", "search"]), "chat"); assert.equal(go(90, 70, ["plan", "booking", "search", "chat"]), "crm"); assert.equal(go(90, 70, ["plan", "booking", "search", "chat", "crm"]), null);
assert.equal(go(20, null, [["plan", "passed"]]), "booking", "a no on the plan doesn't end it"); assert.equal(go(20, null, [["plan", "ended"]]), "plan", "a plan that ended can come back"); assert.equal(go(90, 70, ["plan", ["booking", "passed"], ["search", "passed"], ["chat", "passed"]]), null, "nobody gets a CRM pitch after three no's");
assert.match(sellNext({ name: "x", paidAt: d(40), liveAt: d(31), has: [{ offer: "plan", status: "sold" }, { offer: "booking", status: "sold" }] }, now).why, /live 31 days/); assert.ok(!Object.values(OFFERS).some(o => /\$/.test(o)));
console.log("sell next ok");
