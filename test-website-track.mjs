// Run with: node --experimental-strip-types --no-warnings test-website-track.mjs
// Two sales tracks: website stages, website lead details, the stage gates, stale flags and the website build playbook.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEAL_STAGES, STAGE_PROBABILITY, WEBSITE_STAGES, CONTRACTOR_STAGES, stagesFor, stageLabel, cleanWebsiteInfo, websiteGate, isStale, followUpDue, isTrack } from "./lib/offers.ts";
import { playbookFor, WEBSITE_PLAYBOOK } from "./lib/deal-handoff.ts";

let n = 0; const ok = f => { f(); n++; };
const day = 86400000, now = Date.parse("2026-12-20T12:00:00Z"), ago = d => new Date(now - d * day).toISOString();

// Stages
ok(() => assert.deepEqual([...WEBSITE_STAGES], ["new", "messaged", "mockup_sent", "options_sent", "won", "lost", "nurture"]));
ok(() => assert.ok(WEBSITE_STAGES.every(s => DEAL_STAGES.includes(s)) && CONTRACTOR_STAGES.every(s => DEAL_STAGES.includes(s))));
ok(() => assert.ok(DEAL_STAGES.every(s => s in STAGE_PROBABILITY)));
ok(() => assert.equal(stagesFor("contractor"), CONTRACTOR_STAGES));
ok(() => assert.ok(!CONTRACTOR_STAGES.includes("mockup_sent"), "contractor pipeline is unchanged"));
ok(() => assert.equal(stageLabel("won", "website"), "Paid"));
ok(() => assert.equal(stageLabel("won", "contractor"), "Won"));
ok(() => assert.ok(isTrack("website") && isTrack("contractor") && !isTrack("both") && !isTrack(undefined)));

// Website details are cleaned
const w = cleanWebsiteInfo({ niche: "  Food truck ", city: "Jonesboro, AR", googleRating: "4.66", reviewCount: "120", hasWebsite: "facebook_only", websiteUrl: "javascript:alert(1)", mockupUrl: "https://x.vercel.app", junk: "drop me", revisionRound: 2, phoneType: "pager" });
ok(() => assert.equal(w.niche, "Food truck"));
ok(() => assert.equal(w.googleRating, 4.7));
ok(() => assert.equal(w.reviewCount, 120));
ok(() => assert.equal(w.hasWebsite, "facebook_only"));
ok(() => assert.equal(w.websiteUrl, undefined, "non-http links are dropped"));
ok(() => assert.equal(w.mockupUrl, "https://x.vercel.app"));
ok(() => assert.equal(w.revisionRound, 2));
ok(() => assert.equal(w.phoneType, undefined));
ok(() => assert.ok(!("junk" in w)));
ok(() => assert.equal(cleanWebsiteInfo({ googleRating: 7 }).googleRating, undefined, "rating over 5 is dropped"));
ok(() => assert.deepEqual(cleanWebsiteInfo(null), {}));
ok(() => assert.deepEqual(cleanWebsiteInfo([1, 2]), {}));

// Gates
ok(() => assert.deepEqual(websiteGate("messaged", {}, ""), []));
ok(() => assert.deepEqual(websiteGate("mockup_sent", {}, ""), ["the mockup link"]));
ok(() => assert.deepEqual(websiteGate("options_sent", {}, ""), ["the owner's email on the contact", "the option they're choosing"]));
ok(() => assert.deepEqual(websiteGate("options_sent", { option: "Website" }, "a@b.co"), []));
ok(() => assert.deepEqual(websiteGate("won", { option: "Website" }, ""), ["the owner's email on the contact"]));

// Stale and follow-ups
ok(() => assert.equal(isStale({ stage: "messaged", updatedAt: ago(5) }, now), true));
ok(() => assert.equal(isStale({ stage: "messaged", updatedAt: ago(4) }, now), false));
ok(() => assert.equal(isStale({ stage: "won", updatedAt: ago(40) }, now), false));
ok(() => assert.equal(isStale({ stage: "nurture", updatedAt: ago(40) }, now), false));
ok(() => assert.equal(followUpDue({ stage: "messaged", updatedAt: ago(1) }, now), null));
ok(() => assert.equal(followUpDue({ stage: "messaged", updatedAt: ago(2) }, now), 2));
ok(() => assert.equal(followUpDue({ stage: "mockup_sent", updatedAt: ago(6) }, now), 5));
ok(() => assert.equal(followUpDue({ stage: "options_sent", updatedAt: ago(12) }, now), 10));
ok(() => assert.equal(followUpDue({ stage: "won", updatedAt: ago(12) }, now), null));

// Website build playbook: paid in full up front, revisions counted not capped, no launch before the monthly card
ok(() => assert.equal(playbookFor("website"), WEBSITE_PLAYBOOK));
const titles = WEBSITE_PLAYBOOK.map(s => s.title).join(" | ");
ok(() => assert.match(titles, /intake/i));
ok(() => assert.match(titles, /approval/i));
ok(() => assert.ok(WEBSITE_PLAYBOOK.findIndex(s => /monthly plan card/i.test(s.title)) < WEBSITE_PLAYBOOK.findIndex(s => /launch/i.test(s.title) && /domain/i.test(s.title)), "card is set up before launch"));
ok(() => assert.doesNotMatch(JSON.stringify(WEBSITE_PLAYBOOK), /max(imum)? 2|deposit|50%/i, "no revision cap, no deposit split"));
ok(() => assert.ok(WEBSITE_PLAYBOOK.every((s, i, a) => i === 0 || s.dueInDays >= a[i - 1].dueInDays)));

// Migration is additive and the API keeps track/details when an older screen doesn't send them
const mig = readFileSync("db/migrations/0100_website_track.sql", "utf8");
ok(() => assert.doesNotMatch(mig, /\bDELETE\b|\bDROP\s+(TABLE|COLUMN)\b|\bUPDATE\b/i, "additive only"));
ok(() => assert.match(mig, /ADD COLUMN IF NOT EXISTS track text NOT NULL DEFAULT 'contractor'/));
ok(() => assert.match(mig, /'messaged','mockup_sent','options_sent'/));
ok(() => assert.match(mig, /'tier1_speed_to_lead','tier2_revenue_system','website'/));
for (const st of ["new","qualified","contacted","interested","meeting_booked","meeting_held","proposal","negotiation","won","lost","nurture"]) ok(() => assert.match(mig, new RegExp(`'${st}'`), `stage ${st} still allowed`));
const api = readFileSync("app/api/deals/route.ts", "utf8");
ok(() => assert.match(api, /body\.track === undefined \? \(current\.track/, "PATCH keeps the stored track when none is sent"));
ok(() => assert.match(api, /body\.website === undefined \? current\.website/, "PATCH keeps the stored details when none are sent"));
ok(() => assert.match(api, /websiteCheck\(/));
const ui = readFileSync("app/(agency)/crm/pipeline/page.tsx", "utf8");
ok(() => assert.match(ui, /aria-label="Sales track"/));
ok(() => assert.match(ui, /trackDeals/));

console.log(`Website track checks passed (${n} assertions).`);
