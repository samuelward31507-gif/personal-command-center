// Phase 1: $0 upfront, mockup opens, quiet follow-ups and the two sidebars. Pure rules, plus checks that the safety rails are still wired in.
import assert from "node:assert/strict"; import { existsSync, readFileSync, readdirSync } from "node:fs"; import { register } from "node:module";
register("./test-alias-hooks.mjs", import.meta.url);
const read = f => readFileSync(f, "utf8"); let n = 0; const ok = f => { f(); n++; };
const C = await import("./lib/client-links.ts"), A = await import("./lib/website-agreement.ts"), W = await import("./lib/stripe-webhook.ts"), V = await import("./lib/mockup-views.ts"), Q = await import("./lib/quiet-followups.ts"), S = await import("./lib/short-link.ts"), R = await import("./app/(agency)/crm/rails.ts"), B = await import("./lib/bots.ts");

// $0 upfront
const opt = (setup, monthly, more = {}) => C.cleanOptions([{ name: "Website", setup, monthly, ...more }]);
ok(() => assert.deepEqual(opt(0, 149).ok[0], { name: "Website", setup: 0, monthly: 149, includes: [] })); ok(() => assert.deepEqual(opt("0", "149").ok[0].setup, 0));
for (const bad of [opt(0, 0), opt("", 149), opt(null, 149), opt(undefined, 149), opt(0.5, 149), opt(0, 0.5), opt(-1, 149)]) ok(() => assert.ok(bad.error));
ok(() => assert.deepEqual(opt(1000, 149, { now: 500 }).ok[0].now, 500)); ok(() => assert.ok(opt(1000, 149, { now: 0 }).error, "$0 today on a paid build is still an error"));
const zero = { name: "Website", setup: 0, monthly: 149, includes: ["Five pages"] }, text = A.agreementText("Lucky Donuts", zero);
ok(() => assert.match(text, /\$0 upfront\. \$149\/mo starts only once your site is live and approved\./)); ok(() => assert.match(A.agreementText("X", { ...zero, monthly: 199 }), /\$199\/mo starts only once/, "the numbers come from the option"));
ok(() => assert.doesNotMatch(text, /build price is paid/, "signing for $0 never hands the site over"));
ok(() => assert.match(text, /Cinder Revenue Company owns the custom website while you're on the \$149\/mo plan/)); ok(() => assert.match(text, /If you cancel before the website is yours, it comes down/)); ok(() => assert.match(text, /buy it anytime for \$1,000/)); ok(() => assert.match(text, /after 12 consecutive paid months, full ownership transfers to you automatically/));
ok(() => assert.match(text, /clears within 10 days of its due date counts as on time/)); ok(() => assert.match(text, /still unpaid after 10 days, the 12 months start over/));
ok(() => assert.doesNotMatch(A.agreementText("X", { ...zero, setup: 500 }), /consecutive paid months|\$1,000/, "the paid-build agreement is untouched")); ok(() => assert.equal(A.canUse([zero]), true, "Sam approved it Dec 26 2026")); ok(() => assert.notEqual(A.versionOf(zero), "website-zero-2026-12-26", "new wording, new version")); ok(() => assert.equal(A.canUse([{ ...zero, setup: 500 }]), true, "the approved one still works"));
const lead = "10000000-0000-4000-8000-000000000001", link = "20000000-0000-4000-8000-000000000001", session = o => ({ id: "evt_1", type: "checkout.session.completed", data: { object: { mode: "setup", status: "complete", payment_status: "no_payment_required", setup_intent: "seti_1", metadata: { website_lead_id: lead, link_id: link, step: "card_setup" }, ...o } } });
ok(() => assert.equal(W.cardFromEvent(session({})).setupIntent, "seti_1")); for (const o of [{ mode: "payment" }, { status: "open" }, { setup_intent: null }, { metadata: {} }]) ok(() => assert.equal(W.cardFromEvent(session(o)), null));
ok(() => assert.equal(W.paymentFromEvent(session({})), null, "a saved card is never a payment"));
ok(() => assert.equal(W.cardMatches({ stage: "approved", option: zero }), true)); for (const l of [{ stage: "paid", option: zero }, { stage: "lost", option: zero }, { stage: "approved", option: null }, { stage: "approved", option: { setup: 500, monthly: 149 } }]) ok(() => assert.equal(W.cardMatches(l), false));
const inv = (o = {}, step = "zero_start") => ({ id: "evt_2", type: "invoice.paid", data: { object: { id: "in_1", billing_reason: "subscription_create", amount_paid: 14900, currency: "usd", parent: { subscription_details: { subscription: "sub_1", metadata: { website_lead_id: lead, step } } }, ...o } } });
ok(() => assert.equal(W.firstMonthFromEvent(inv()).subscription, "sub_1")); ok(() => assert.equal(W.firstMonthFromEvent(inv({}, "launch")), null, "other plans keep their own path")); ok(() => assert.equal(W.firstMonthFromEvent(inv({ billing_reason: "subscription_cycle" })), null)); ok(() => assert.equal(W.renewalFromEvent(inv()), null, "never counted twice"));
const fm = (cents, x = {}) => W.firstMonthMatches({ cents, currency: "usd" }, { stage: "live", option: zero, done: false, ...x }); ok(() => assert.deepEqual([fm(14900), fm(100), fm(14900, { done: true }), fm(14900, { stage: "lost" })], [true, false, false, false]));

// the sign-in gate lets clients see their own homepage picture and nothing else
const gate = read("proxy.ts").match(/"\/crm\/(\(.*?)"\]/)[1].replaceAll("\\\\", "\\"), gated = p => new RegExp("^/crm/" + gate + "$").test(p);
for (const p of ["/crm/mockups/little-italy.jpg", "/crm/mockups/we-shine.mp4"]) ok(() => assert.equal(gated(p), false, p)); for (const p of ["/crm/call", "/crm/mockups", "/crm/mockups/", "/crm/mockups/x", "/crm/mockups/a.jpg/x", "/crm/mockups/../call", "/crm/client/1", "/crm/mockups/a.json"]) ok(() => assert.equal(gated(p), true, p));

// short links
ok(() => assert.match(S.newSlug("Little Italy & Sons' Pizza"), /^little-italy-and-sons-pizza-[2-9a-z]{7}$/)); ok(() => assert.match(S.newSlug("寿司"), /^site-[2-9a-z]{7}$/)); ok(() => assert.ok(S.isSlug(S.newSlug("A".repeat(200)))));
ok(() => assert.match(S.slugToken("a-2345678", "k".repeat(32)), /^[A-Za-z0-9_-]{43}$/)); ok(() => assert.notEqual(S.slugToken("a-2345678", "k".repeat(32)), S.slugToken("a-2345679", "k".repeat(32)))); ok(() => assert.throws(() => S.slugToken("a-2345678", "")));

// who counts as a person
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
for (const ua of [IPHONE, IPHONE + " Instagram 350.0.0.0", "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/480.0.0]", "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36", "Mozilla/5.0 (Linux; Android 14; CUBOT_X30) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36"]) ok(() => assert.equal(V.isPreviewBot(ua), false, ua));
for (const ua of ["", null, "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)", "WhatsApp/2.23.20.0 A", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_11_1) AppleWebKit/601.2.4 (KHTML, like Gecko) Version/9.0.1 Safari/601.2.4 facebookexternalhit/1.1 Facebot Twitterbot/1.0", "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)", "Mozilla/5.0 (compatible; Yahoo! Slurp; http://help.yahoo.com)", "YahooMailProxy; https://help.yahoo.com/kb/yahoo-mail-proxy-SLN28749.html", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 (Applebot/0.1)", "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/143.0 Safari/537.36"]) ok(() => assert.equal(V.isPreviewBot(ua), true, String(ua)));
ok(() => assert.equal(V.isPreviewBot(IPHONE, true), true, "an automated browser gives itself away"));
const seen = o => ({ opens: 1, devices: 1, dwell: 0, scroll: 0, chose: false, ...o });
ok(() => assert.deepEqual(V.alertsDue(seen({ opens: 0 })), [])); ok(() => assert.deepEqual(V.alertsDue(seen({})), ["first_open"])); ok(() => assert.ok(!V.alertsDue(seen({ dwell: 89, scroll: 74 })).includes("engaged"))); ok(() => assert.ok(V.alertsDue(seen({ dwell: 90 })).includes("engaged"))); ok(() => assert.ok(V.alertsDue(seen({ scroll: 75 })).includes("engaged")));
ok(() => assert.equal(V.strongest(["first_open", "second_open", "second_device"]), "second_device")); ok(() => assert.match(V.alertCopy("second_device", "X", seen({})).lines[0], /may have forwarded it/));
ok(() => assert.equal(V.parseBeat({ token: "t", session: "short" }), null)); ok(() => assert.equal(V.parseBeat({ token: "t", session: "a".repeat(20), scroll: 900 }).scroll, 100));

// quiet follow-ups
const sent = "2026-12-01T18:00:00Z", on = d => new Date(Date.parse(sent) + d * 864e5);
ok(() => assert.deepEqual([0, 1, 2, 3, 7, 14, 21, 22].map(d => Q.stepDue(sent, [], on(d))), [null, "day_1", "day_1", "day_3", "day_7", "day_14", "day_14", null])); ok(() => assert.equal(Q.stepDue(sent, ["day_3"], on(5)), null, "day 1 isn't made up after day 3"));
for (const [k] of Q.QUIET) for (const first of ["", "Maria"]) ok(() => { const d = Q.quietDraft(k, { first, business: "Lucky Donuts" }); assert.equal(B.copyProblem(d.body) || B.copyProblem(d.subject), ""); assert.equal(B.namesMoney(d.body), false); assert.doesNotMatch(d.body, /saw you|you opened|noticed you|audit|—/i); });
ok(() => assert.deepEqual([Q.firstOf("Maria Lopez", "Lucky Donuts"), Q.firstOf("The Red Barn", "Red Barn"), Q.firstOf("Lucky", "Lucky Donuts"), Q.firstOf("", "X")], ["Maria", "", "", ""]));

// the rails, as they were
const mig = read("db/migrations/0126_mockup_views.sql").replace(/--.*$/gm, ""); ok(() => assert.doesNotMatch(mig, /\bDROP\b|^\s*(DELETE|UPDATE|TRUNCATE)\b/im, "additive")); for (const col of ["lead_id", "session_id", "device_hash", "user_agent", "is_bot", "started_at", "last_ping_at", "dwell_seconds", "max_scroll_pct", "opened_choose"]) ok(() => assert.match(mig, new RegExp(`\\b${col}\\b`)));
const cron = read("app/api/cron/mockup-followups/route.ts"), qdb = read("lib/quiet-followups-db.ts"); ok(() => assert.match(cron, /bearerMatches/)); ok(() => assert.match(qdb, /save\(sql, owner, \{[\s\S]*\{ wait: true \}\)/, "drafts always wait")); ok(() => assert.doesNotMatch(cron + qdb, /gmail|resend|twilio|sendAlert|status = 'approved'/i, "it can't send"));
ok(() => assert.match(read("lib/bots-db.ts"), /const auto = !opts\.wait && mode === "auto" && !autoLock\(.+\)\.length && !\(await isSelling/)); ok(() => assert.match(read("lib/holds.ts"), /stage IN \('sent', 'approved'\)/));
for (const f of [cron, qdb, read("app/api/mockup-view/route.ts"), read("lib/shell-db.ts")]) ok(() => assert.doesNotMatch(f, /samuelward31507/));
const pay = read("app/api/mockups/[id]/client-link/route.ts"); for (const g of [/if \(!k\.approved_at\)/, /if \(k\.stage !== "live"\)/, /if \(p\.launch \|\| p\.launchPaid\)/]) ok(() => assert.match(pay, g, "never charged early or twice"));
const setup = read("lib/stripe-pay.ts").split("createCardSetup")[1].split("export async function savedCard")[0]; ok(() => assert.match(setup, /mode: "setup"/)); ok(() => assert.doesNotMatch(setup, /line_items|unit_amount/));

// the sidebars
ok(() => assert.deepEqual(R.PLACES.map(p => [p.label, p.href]), [["Today", "/crm/needs-you"], ["Messages", "/crm/messages"], ["Deals", "/crm/pipeline"], ["Calls", "/crm/call"], ["Mockups", "/crm/referrals/mockups"], ["Newsletter", "/crm/newsletter"], ["Automations", "/crm/automations"], ["Clients", "/crm/client-success"], ["Numbers", "/crm/numbers"], ["Bots", "/crm/bots"]]));
for (const p of R.PLACES) for (const r of p.groups.flatMap(g => g.rows)) ok(() => assert.ok(existsSync(`app/(agency)${r.href.split("?")[0]}/page.tsx`), r.href));
const spot = (p, q = "") => { const x = R.placeOf(p); return [x?.key, R.rowOf(x, p, new URLSearchParams(q))]; };
ok(() => assert.deepEqual(spot("/crm/pipeline", "view=hot"), ["deals", "/crm/pipeline?view=hot"])); ok(() => assert.deepEqual(spot("/crm/pipeline"), ["deals", "/crm/pipeline"])); ok(() => assert.equal(spot("/crm/referrals/mockups")[0], "mockups")); ok(() => assert.equal(spot("/crm/referrals")[0], "deals")); ok(() => assert.equal(spot("/crm")[0], "calls")); ok(() => assert.equal(spot("/crm/client/abc")[0], "deals")); ok(() => assert.equal(spot("/crm/client-success/abc")[0], "clients"));
// Nothing fell out of the menu: every page he had is still in one of the ten places, Home or Settings.
for (const d of readdirSync("app/(agency)/crm", { withFileTypes: true }).filter(x => x.isDirectory() && existsSync(`app/(agency)/crm/${x.name}/page.tsx`)).map(x => x.name).filter(x => !["hq", "settings"].includes(x))) ok(() => assert.ok(R.placeOf("/crm/" + d), d + " has no place in the menu"));
console.log(`phase 1: ${n} checks`);
