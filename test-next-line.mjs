// The ready-made answers: right kind for what they said, and nothing made up. Run: npm test
import { register } from "node:module";
import assert from "node:assert/strict";
register("./test-alias-hooks.mjs", import.meta.url);
const { answerFor, nudgeFor } = await import("./lib/next-line.ts"), { copyProblem, namesMoney } = await import("./lib/bots.ts");
const a = (said, x = {}, n = "Sample Shop") => answerFor(n, { said, ...x });
const is = (said, re, x, n) => assert.match(a(said, x, n).why + " | " + a(said, x, n).text, re, said);
is("Love that. Send it over", /They want one.*your menu/, {}, "Red Barn Tacos"); is("Love that. Send it over", /what you offer/, {}, "Fade Barbers");
is("Yeah for sure, what would it look like?", /see it first/); is("Yeah for sure. How much is something like that?", /before seeing/);
is("How much?", /\$1,000/, { stage: "sent", price: "1000" }); is("How much?", /before seeing/, { price: 1000, stage: "booked" });
is("Awesome. Let me talk to my wife", /talk it over/); is("We'll be closed for a couple of weeks for the holidays", /not a no/); is("Thanks, we already have a website", /already have/);
is("No thank you", /It's a no/); is("nope", /It's a no/); is("No I'm not interested", /It's a no/); is("Do you want to place an order?", /customer/); is("Is this legit?", /real/); is("Awesome", /like the one/, { stage: "sent" });
for (const s of ["My dad is in the hospital, can we do this later?", "Sorry, my grandma passed away", "stop messaging me", "please remove me", "", "🔥", "Que tal"]) assert.equal(a(s).text, "", s);
assert.match(a("My dad is in the hospital, yes later").why, /personal/);
assert.equal(nudgeFor({ said: "", stage: "in_progress" }).text, ""); assert.match(nudgeFor({ said: "", stage: "in_progress", link: "https://example.com/x" }).text, /example\.com\/x/); assert.ok(nudgeFor({ said: "", stage: "sent" }).text); assert.equal(nudgeFor({ said: "", stage: "paid" }).text, "");
const all = ["yes", "how much", "what would it look like", "let me ask my wife", "closed for holidays", "already have a website", "no thanks", "place an order", "is this a scam"].map(s => a(s).text);
for (const t of all) { assert.ok(t); assert.equal(copyProblem(t), "", t); assert.equal(namesMoney(t), false, "no price unless it's saved: " + t); assert.ok(!/—|\bAI\b/.test(t)); }
console.log("next line ok");
