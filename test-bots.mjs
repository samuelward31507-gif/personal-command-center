// Rules for the bot desk: modes, money, copy, and what a bot may report. Run: npm test
import assert from "node:assert/strict"; import { register } from "node:module";
register("./test-alias-hooks.mjs", import.meta.url);
const { modeOf, canSet, namesMoney, copyProblem, personKey, parseEvents, parseMessage, JOBS } = await import("./lib/bots.ts");
let n = 0; const ok = f => { f(); n++; };
ok(() => assert.equal(modeOf("cold_email", {}), "auto"));
ok(() => assert.equal(modeOf("mockup", {}), "ask"));
ok(() => assert.equal(modeOf("quote", { quote: "auto" }), "ask"));
ok(() => assert.equal(modeOf("payment", { payment: "off" }), "off"));
ok(() => assert.equal(modeOf("nope", {}), "ask"));
ok(() => assert.equal(canSet("quote", "auto"), false));
ok(() => assert.equal(canSet("reply", "auto"), true));
ok(() => assert.equal(canSet("reply", "always"), false));
for (const t of ["It's $750", "25% off", "750 bucks", "https://buy.stripe.com/x", "full refund"]) ok(() => assert.equal(namesMoney(t), true, t));
for (const t of ["Want me to send it over?", "We open at 7", "Room for 20 people"]) ok(() => assert.equal(namesMoney(t), false, t));
ok(() => assert.match(copyProblem("Want a free audit?"), /free consultation/));
ok(() => assert.match(copyProblem("Hey [Name], saw your page"), /blank/));
ok(() => assert.match(copyProblem("AI can help you"), /AI/));
ok(() => assert.equal(copyProblem("Hey, love the food. Aim high!"), ""));
ok(() => assert.equal(personKey({ email: " Joe@X.com " }), "e:joe@x.com"));
ok(() => assert.equal(personKey({ handle: "https://www.instagram.com/JoesTacos/?hl=en", channel: "instagram" }), "instagram:joestacos"));
for (const [h, ch, want] of [["https://www.instagram.com/direct/t/17843/", "instagram", "b:joes"], ["https://www.facebook.com/messages/t/100089", "facebook", "b:joes"], ["https://www.facebook.com/people/Joes-BBQ/61550012345/", "facebook", "facebook:61550012345"],
  ["facebook.com/profile.php?id=100012345&sk=about", "facebook", "facebook:100012345"], ["https://www.facebook.com/p/Joes-Barber-100063712345/", "facebook", "facebook:100063712345"], ["https://www.linkedin.com/in/joe-smith/", "linkedin", "linkedin:joe-smith"],
  ["https://www.instagram.com/p/Cx12ab/", "instagram", "b:joes"], ["https://m.facebook.com/JoesBBQ?mibextid=x", "facebook", "facebook:joesbbq"], ["@Joes.BBQ", "instagram", "instagram:joes.bbq"], ["https://www.tiktok.com/@joes/video/1", "tiktok", "tiktok:joes"]]) ok(() => assert.equal(personKey({ handle: h, business: "Joes", channel: ch }), want, h));
ok(() => assert.equal(personKey({ business: "Joe's Tacos & Co" }), "b:joe s tacos and co"));
ok(() => { const r = parseEvents({ bot: "Outreach", events: [{ id: "a", kind: "sent", channel: "email", email: "a@b.co", text: "hi" }, { id: "b", kind: "sent", channel: "email" }, { kind: "sent", channel: "email", email: "a@b.co" }, { id: "p", kind: "post", channel: "facebook_group", text: "x" }] }); assert.equal(r.events.length, 2); assert.equal(r.rejected.length, 2); });
ok(() => assert.ok("error" in parseEvents({ bot: "x", events: Array(201).fill({}) })));
const m = x => parseMessage({ bot: "Closer", job: "reply", channel: "instagram", handle: "@joe", text: "For sure!", ...x });
ok(() => assert.equal(m({}).message.job, "reply"));
ok(() => assert.equal(m({ text: "It's $149 a month" }).message.job, "quote"));
ok(() => assert.equal(m({ url: "javascript:alert(1)" }).message.url, ""));
ok(() => assert.ok("error" in m({ job: "find_leads" })));
ok(() => assert.ok("error" in m({ channel: "email", email: "a@b.co" })));
ok(() => assert.equal(new Set(JOBS.map(j => j.key)).size, JOBS.length));
ok(() => assert.ok("error" in m({ text: "I was trying to find [your menu / your prices] on my phone" })));
console.log(`${n} bot rule checks passed`);
