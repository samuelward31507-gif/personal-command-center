// Run with: node --experimental-strip-types --no-warnings test-client-links.mjs
// Mockup review and one-link close: input checks, and the server rules that protect money and approvals.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cleanOptions, cleanNotes, checkReview, checkClose, dueAtLaunch, dueNow, httpsUrl, REVIEW_SECTIONS } from "./lib/client-links.ts";
import { agreementText } from "./lib/website-agreement.ts";

let n = 0; const ok = f => { f(); n++; };

// Options are Sam's own: no price is ever made up
ok(() => assert.deepEqual(cleanOptions([]), { error: "Add at least one option with a name and a setup price." }));
ok(() => assert.match(cleanOptions([{ name: "Website", setup: "" }]).error, /setup price/));
ok(() => assert.match(cleanOptions([{ name: "Website", setup: 0 }]).error, /setup price/));
const o = cleanOptions([{ name: " Website ", setup: "997", monthly: "", includes: "Site\n\nGoogle info" }, { name: "", setup: 5 }, { name: "B", setup: 1, monthly: 49 }, { name: "C", setup: 2 }, { name: "D", setup: 3 }]);
ok(() => assert.equal(o.ok.length, 3, "at most 3, blank names skipped"));
ok(() => assert.deepEqual(o.ok[0], { name: "Website", setup: 997, monthly: 0, includes: ["Site", "Google info"] }));
ok(() => assert.match(cleanOptions([{ name: "X", setup: 10, monthly: "abc" }]).error, /monthly/));
ok(() => assert.match(cleanOptions([{ name: "X", setup: 200000 }]).error, /setup price/));
ok(() => assert.match(cleanOptions("nope").error, /at least one/));

// Notes
ok(() => assert.deepEqual(cleanNotes([{ section: "Photos", text: " swap " }, { section: "Hack", text: "x" }, { text: "" }]), [{ section: "Photos", text: "swap" }, { section: "Anything else", text: "x" }]));
ok(() => assert.equal(cleanNotes(Array.from({ length: 30 }, () => ({ text: "a" }))).length, 20));
ok(() => assert.ok(REVIEW_SECTIONS.includes("Anything else")));

// Review: changes need a note, approval needs a name
ok(() => assert.match(checkReview({ action: "changes", notes: [] }).error, /at least one/));
ok(() => assert.match(checkReview({ action: "approve", name: "" }).error, /name/));
ok(() => assert.equal(checkReview({ action: "approve", name: "Dana Hale" }).ok.action, "approve"));
ok(() => assert.match(checkReview({ action: "delete" }).error, /approve or request/));

// Close: valid option, name, email, ticked box
ok(() => assert.match(checkClose({ option: 3, name: "A B", email: "a@b.co", agree: true }, 2).error, /Pick/));
ok(() => assert.match(checkClose({ option: 0, name: "A", email: "a@b.co", agree: true }, 2).error, /name/));
ok(() => assert.match(checkClose({ option: 0, name: "Al B", email: "nope", agree: true }, 2).error, /email/));
ok(() => assert.match(checkClose({ option: 0, name: "Al B", email: "a@b.co", agree: "yes" }, 2).error, /Tick/));
ok(() => assert.deepEqual(checkClose({ option: 1, name: " Al B ", email: "a@b.co", agree: true }, 2).ok, { index: 1, name: "Al B", email: "a@b.co" }));

// Links
ok(() => assert.equal(httpsUrl("http://x.com"), "", "https only"));
ok(() => assert.equal(httpsUrl("https://x.com/a"), "https://x.com/a"));
ok(() => assert.equal(httpsUrl("https://x.com/\"><script>"), ""));

// Server rules
const pub = readFileSync("app/api/client-link/route.ts", "utf8");
ok(() => assert.doesNotMatch(pub, /stage = 'paid'|'live'\s*,?\s*stage_changed/, "the public links never move a lead to Paid or Live"));
ok(() => assert.match(pub, /stripeReady\(\)/, "no Stripe, no payment link"));
ok(() => assert.match(pub, /hashToken\(token\)/, "links are looked up by hash"));
ok(() => assert.match(pub, /status === "approved"\) return reply/, "an approved mockup can't be changed by the link"));
ok(() => assert.match(pub, /stage IN \('booked','in_progress','sent'\)/, "approval only moves a lead forward, never back"));
ok(() => assert.match(pub, /row\.stage === "lost"/, "a lost lead's links are closed"));
ok(() => assert.doesNotMatch(pub, /DELETE\b/i));
const own = readFileSync("app/api/mockups/[id]/client-link/route.ts", "utf8");
ok(() => assert.match(own, /getAllowedSession/, "only Sam can make links"));
ok(() => assert.match(own, /status = 'void'/, "a new link replaces the old one"));
ok(() => assert.match(own, /agreementUrl/, "the close link needs Sam's own agreement"));
ok(() => assert.match(own, /owner_id = \$\{me\}/, "only his own leads"));
const mig = readFileSync("db/migrations/0118_website_lead_links.sql", "utf8");
ok(() => assert.doesNotMatch(mig, /\bDROP\b|^\s*DELETE\b|^\s*UPDATE\b/im, "additive"));
ok(() => assert.match(mig, /token_hash text NOT NULL/));

// Half now, half at launch, and what the agreement says about it
const half = cleanOptions([{ name: "Full store", setup: 799, now: 399.5, monthly: 99, includes: ["Shop"] }]).ok[0];
ok(() => assert.equal(dueNow(half), 399.5)); ok(() => assert.equal(dueAtLaunch(half), 399.5));
ok(() => assert.equal(dueAtLaunch(cleanOptions([{ name: "W", setup: 700 }]).ok[0]), 0, "all of it today when Sam doesn't split it"));
ok(() => assert.match(cleanOptions([{ name: "W", setup: 700, now: 900 }]).error, /between/));
ok(() => assert.match(cleanOptions([{ name: "W", setup: 700, now: 0 }]).error, /between/));
ok(() => assert.match(agreementText("Shop", half), /\$799 to build it\. \$399\.50 today, and \$399\.50 when it's ready to go live\. Then \$99 a month/));
ok(() => assert.doesNotMatch(agreementText("Shop", { ...half, monthly: 0 }), /a month|month to month/, "no monthly, no monthly terms"));
ok(() => assert.match(own, /!agreementUrl && !APPROVED/, "no link goes out on wording Sam hasn't approved"));
ok(() => assert.match(pub, /AND status = 'open' RETURNING id/, "a deal is signed once"));
ok(() => assert.match(pub, /const o = signed\?\.option/, "the signed option decides the amount, never the browser"));

console.log(`Client link checks passed (${n} assertions).`);
