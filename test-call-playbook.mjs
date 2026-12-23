import assert from "node:assert/strict";
const { scriptBeats, SCRIPTS, fillLine, VOICEMAIL, GATEKEEPER, CLOSE } = await import("./lib/call-playbook.ts");
let n = 0; const ok = f => { f(); n++; };
for (const t of ["trades", "generator", "detailing"]) {
  const s = SCRIPTS[t];
  ok(() => assert.ok(s.open && s.pitch && s.guarantee && s.price && s.dig.length));
  const keys = s.objections.map(o => o.key);
  ok(() => assert.equal(new Set(keys).size, keys.length, `${t}: objection keys unique`));
  ok(() => assert.equal(new Set(s.objections.map(o => o.id)).size, s.objections.length));
  ok(() => assert.ok(!/\bAI\b/.test(s.open + s.pitch), `${t}: don't lead with AI`));
  ok(() => assert.ok(!keys.some(k => /^[0-9cnp]$/i.test(k)), `${t}: objection keys don't clash with call-mode keys`));
}
ok(() => assert.ok(fillLine(VOICEMAIL.trades, "trades", "Mark").startsWith("Hey Mark, Sam")));
ok(() => assert.ok(fillLine(VOICEMAIL.trades, "trades", "").startsWith("Hey, Sam")));
ok(() => assert.ok(fillLine(VOICEMAIL.trades, "trades", null).startsWith("Hey, Sam")));
ok(() => assert.ok(fillLine(GATEKEEPER, "trades", "").includes("log Gatekeeper, next dial")));
ok(() => assert.ok(fillLine("{price} x", "trades").includes("no set price"), "no fixed prices on calls"));
ok(() => assert.match(SCRIPTS.generator.pitch, /when a storm hits/));
ok(() => assert.ok(!/day 1, day 3/.test(SCRIPTS.trades.pitch + SCRIPTS.generator.pitch), "follow-up days match the offer"));
ok(() => assert.ok(!/\$\d/.test(fillLine("{price} x", "detailing")), "no dollar amounts quoted"));
ok(() => assert.ok(!/\{/.test(fillLine(CLOSE, "trades", "A"))));
for (const t of ["trades", "generator", "detailing"]) ok(() => assert.match(SCRIPTS[t].open, /help me out/, "permission-based opener"));
ok(() => assert.match(SCRIPTS.trades.close, /15 minutes, later today or first thing tomorrow/, "trades close books a time"));
ok(() => assert.doesNotMatch(CLOSE, /interested|open to/i, "soft ask only"));
ok(() => assert.match(CLOSE, /morning or afternoon/));
ok(() => assert.ok(SCRIPTS.trades.objections.some(o => o.key === "w" && /busy/.test(o.label))));
ok(() => assert.ok(SCRIPTS.detailing.objections.some(o => o.key === "w" && /booked out/.test(o.label))));
ok(() => assert.match(fillLine(SCRIPTS.trades.close, "trades", "Mark", { company: "Ridge Fence" }), /15 minutes/));
ok(() => assert.match(SCRIPTS.trades.open, /just Sam with Cinder/));
for (const [k, x] of Object.entries(SCRIPTS)) ok(() => { // the on-screen beats keep every word of the script
  const words = t => t.replace(/[^A-Za-z0-9']+/g, " ").trim().toLowerCase().split(" ");
  const said = scriptBeats(x.pitch).flatMap(b => words(b.text)), all = new Set(words(x.pitch));
  assert.ok(said.length > 20 && said.every(w => all.has(w)), k); assert.ok(said.length > words(x.pitch).length * .8, `${k}: nothing dropped`);
});
console.log(`Call playbook checks passed (${n} assertions).`);

// Each track offers two paths into the same free consultation.
for (const t of ["trades", "generator", "detailing"]) {
  const sides = SCRIPTS[t].sides;
  ok(() => assert.equal(sides?.length, 2, `${t}: two sides`));
  ok(() => assert.deepEqual(sides.map(x => x.id), ["calls", "quotes"]));
  ok(() => assert.deepEqual(sides.map(x => x.key), ["m", "q"]));
  for (const sd of sides) {
    ok(() => assert.ok(sd.probe.length && sd.fix && /15[ -]min|breakdown|consultation/.test(sd.close), `${t}/${sd.id} complete`));
    ok(() => assert.ok(!SCRIPTS[t].objections.some(o => o.key === sd.key), `${t}/${sd.id} key is free`));
  }
  ok(() => assert.match(sides[1].tier, /^the free (consultation|breakdown)$/));
  ok(() => assert.match(sides[1].close, /15[ -]min|breakdown|consultation/));
}
ok(() => assert.match(SCRIPTS.detailing.sides[1].label, /customers not coming back/i));
