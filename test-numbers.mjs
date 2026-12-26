// The outreach numbers and the to-do list: sums, winners, ordering. Run: npm test
import assert from "node:assert/strict";
import { funnel, groupBy, compareVersions, readyForAuto, change } from "./lib/numbers.ts";
import { planWork } from "./lib/work.ts";
import { parseLead } from "./lib/bots.ts";
let n = 0; const ok = f => { f(); n++; };
const P = x => ({ k: "a", channel: "email", account: "", variant: "", niche: "", firstAt: "", replied: false, stopped: false, stage: null, won: false, cash: 0, ...x });
const people = [P({}), P({ replied: true }), P({ replied: true, stage: "booked" }), P({ replied: true, stage: "sent", channel: "facebook" }), P({ replied: true, stage: "live", won: true, cash: 750, channel: "facebook" }), P({ stage: "lost", replied: true })];
ok(() => assert.deepEqual(funnel(people).map(s => s.n), [6, 5, 4, 2, 1, 1]));
ok(() => assert.equal(funnel([])[1].ofPrevious, null));
ok(() => { const g = groupBy(people, "channel"); assert.equal(g[0].name, "facebook"); assert.equal(g[0].cash, 750); assert.equal(g[0].rate, 1); });
const G = (name, people, replied) => ({ name, people, replied, rate: replied / people, leads: 0, won: 0, cash: 0 });
ok(() => assert.equal(compareVersions([G("a", 200, 20), G("b", 200, 6)]).winner, "a"));
ok(() => assert.equal(compareVersions([G("a", 200, 12), G("b", 200, 9)]).winner, null));
ok(() => assert.equal(compareVersions([G("a", 60, 30), G("b", 60, 1)]).winner, null));
ok(() => assert.equal(compareVersions([]).winner, null));
const D = { job: "reply", auto: 0, approved: 20, edited: 0, skipped: 0, streak: 20 };
ok(() => assert.equal(readyForAuto(D, "ask", false), true)); ok(() => assert.equal(readyForAuto(D, "ask", true), false)); ok(() => assert.equal(readyForAuto({ ...D, streak: 19 }, "ask", false), false));
ok(() => assert.equal(change(3, 0), null));
const W = (kind, contactId, since = null) => ({ kind, contactId, business: "x", channel: "", detail: "", since });
const modes = { reply: "auto", follow_up: "ask", review: "off", payment: "ask", find_leads: "auto" };
ok(() => { const w = planWork([W("follow_up", "1"), W("answer_reply", "2"), W("find_leads", null), W("review_request", "3")], modes); assert.deepEqual(w.items.map(i => i.do), ["answer_reply", "follow_up", "find_leads"]); assert.equal(w.items[0].mode, "auto"); assert.equal(w.items[1].mode, "ask"); });
ok(() => assert.equal(planWork([W("follow_up", "1"), W("answer_reply", "1")], modes).total, 1));
ok(() => assert.equal(planWork(Array.from({ length: 60 }, (_, i) => W("follow_up", String(i))), modes, 10).items.length, 10));
ok(() => assert.ok("error" in parseLead({ business: "x", stage: "paid" }))); ok(() => assert.ok("lead" in parseLead({ business: "x", stage: "booked" })));
console.log(`${n} number checks passed`);
{ const { shopType } = await import("./lib/numbers.ts");
  for (const [a, b] of [["food_truck", "Food trucks"], ["Food truck / tacos", "Food trucks"], ["Food truck wrap shop", "Partners"], ["Hair Salon / Barber", "Barbers and salons"], ["Bakery & cafe", "Bakeries and sweets"], ["Specialty Cafe", "Coffee and cafes"], ["Tacos / Mexican", "Restaurants"], ["Independent bike shop", "Local shops"], ["Paint-your-own pottery & art studio", "Makers and studios"], ["zzz", "Other"], ["", ""]]) assert.equal(shopType(a), b, a);
  console.log("shop types: 11 checks passed"); }
