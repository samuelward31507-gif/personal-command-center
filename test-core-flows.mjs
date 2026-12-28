// The seven core workflows: each one is sound, safe, and says only what it does.
import assert from "node:assert/strict"; import { register } from "node:module";
register("./test-alias-hooks.mjs", import.meta.url);
const F = await import("./lib/flows.ts"), K = await import("./lib/core-flows.ts"), C = await import("./lib/flow-compile.ts"), L = await import("./lib/flow-layout.ts"), M = await import("./lib/mockups.ts"), W = await import("./lib/workspace.ts");
let n = 0; const ok = f => { f(); n++; };
ok(() => assert.deepEqual(K.CORE.map(f => f.key), ["flagship_build", "post_mockup", "opened_hot", "no_lead_dies", "reply_triage", "post_launch", "newsletter_guard"]));
ok(() => assert.deepEqual(K.MORE.map(f => f.key), ["deal_rescue", "closed_won", "morning_brief"]));
for (const f of [...K.CORE, ...K.MORE]) {
  ok(() => assert.equal(C.defProblem(f.trigger, f.def), "", f.key));
  ok(() => assert.deepEqual(Object.keys(f.spots).sort(), ["@trigger", ...Object.keys(f.def.steps)].sort(), `${f.key}: every card has a place`));
  ok(() => assert.equal(new Set(Object.values(f.spots).map(String)).size, Object.keys(f.spots).length, `${f.key}: no two cards share a place`));
  ok(() => assert.deepEqual(C.cleanDef(f.def), f.def, `${f.key} survives a save untouched`));
  ok(() => { const all = JSON.stringify(f); assert.doesNotMatch(all, /free audit|phase \d|\$149|guarantee/i); for (const s of Object.values(f.def.steps)) if (s.kind === "draft" && s.text) assert.doesNotMatch(s.text, /\$|!|saw you|opened it/i, s.text); });
}
const by = k => [...K.CORE, ...K.MORE].find(f => f.key === k), kinds = k => Object.values(by(k).def.steps).map(s => s.kind);
ok(() => { const s = by("flagship_build").def.steps; assert.equal(s.pick.no, "again"); assert.equal(s.ok.kind, "ask"); assert.equal(s.ok.yes, "write"); assert.match(s.build.text, /Vercel/); assert.match(s.build.text, /never AI images/); });
ok(() => { const s = by("post_mockup").def.steps; let d = 0; assert.deepEqual(["w1", "w2", "w3"].map(k => d += s[k].days), [1, 3, 6], "days 1, 3 and 6"); assert.equal(s.w4.no, "rest"); assert.equal(s.rest.kind, "nurture"); for (const k of ["w1", "w2", "w3", "w4"]) assert.equal(s[k].yes, "tone", "any reply leaves the chase"); assert.equal(s.want.cases.price, "close"); assert.equal(s.want.cases.interested, "close"); });
ok(() => { const s = by("post_launch").def.steps; let d = 0; assert.deepEqual(["w7", "w21", "w45", "w75"].map(k => d += s[k].days), [7, 21, 45, 75]); });
ok(() => assert.deepEqual(K.RESCUE_HOURS, { sent: 48, approved: 24 }));
ok(() => assert.ok(!kinds("morning_brief").includes("send") && !kinds("deal_rescue").includes("send"), "neither can message anyone but Sam"));
// the clock: 7:30 in Denver on a weekday, either side of daylight saving
ok(() => { const t = s => K.isBriefTime(new Date(s)); assert.ok(t("2026-12-28T14:30:00Z")); assert.ok(!t("2026-12-28T13:30:00Z")); assert.ok(t("2026-07-06T13:30:00Z")); assert.ok(!t("2026-07-06T14:30:00Z")); assert.ok(!t("2026-12-27T14:30:00Z"), "Sunday"); });
ok(() => { assert.ok(K.bounceHigh({ sent: 40, bounced: 2 })); assert.ok(!K.bounceHigh({ sent: 41, bounced: 2 })); assert.ok(!K.bounceHigh({ sent: 10, bounced: 1 })); assert.ok(!K.bounceHigh({ sent: 0, bounced: 0 })); });
// numbers are never made up
ok(() => { const p = { first: "Maria", business: "Lucky Donuts", visits: 0, taps: 0, counted: false }; assert.doesNotMatch(K.tapsText(p), /\d/); assert.doesNotMatch(K.tapsText({ ...p, counted: true }), /\d/); assert.match(K.tapsText({ ...p, visits: 1204, taps: 1, counted: true }), /1,204 visits and 1 tap to call/); });
// a workflow on the clock has nobody to write to
ok(() => assert.match(F.flowFits("weekday", { start: "a", steps: { a: { kind: "draft", use: "text", label: "Say hi", text: "Hi" } } }), /needs a person/));
ok(() => assert.match(F.flowFits("mockup_sent", { start: "a", steps: { a: { kind: "classify", label: "Sort it", cases: { no: "b" } }, b: { kind: "stop", label: "End" } } }), /only works when someone replies/, "there's no reply to sort until one is waited for"));
ok(() => assert.match(F.flowProblem({ start: "a", steps: { a: { kind: "job", label: "Look" } } }), /what Look should do/)); ok(() => assert.match(F.flowProblem({ start: "a", steps: { a: { kind: "ask", label: "OK?" } } }), /yes and a no/));
ok(() => { assert.deepEqual(K.RIVALS.post_mockup, ["quiet_chase"]); assert.deepEqual(K.RIVALS.quiet_chase, ["post_mockup"]); });
// a rescued deal reads as slow until it moves
ok(() => { const l = W.stageDays({}), t = Date.parse("2026-12-27T12:00:00Z"), at = h => new Date(t - h * 36e5).toISOString(), m = { stage: "sent", stage_changed_at: at(50) }; assert.ok(!M.isSlow(m, l, t)); assert.ok(M.isSlow({ ...m, stuck_at: at(1) }, l, t)); assert.ok(!M.isSlow({ ...m, stage_changed_at: at(0.5), stuck_at: at(1) }, l, t)); assert.ok(!M.isSlow({ ...m, stage: "paid", stuck_at: at(1) }, l, t)); });
console.log(`core flows: ${n} checks passed`);
