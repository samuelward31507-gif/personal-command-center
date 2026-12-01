import assert from "node:assert/strict";
const L = await import("./lib/lead-finder.ts");
assert.equal(L.cityState("1234 E Main St, Aurora, CO 80012, USA"), "Aurora, CO");
assert.equal(L.cityState("Fort Collins, CO, USA"), "Fort Collins, CO");

const good = { id: "a", displayName: { text: "Ridge Fence Co" }, formattedAddress: "1 A St, Denver, CO 80202, USA", nationalPhoneNumber: "(303) 555-0101", websiteUri: "https://ridgefence.com", rating: 4.8, userRatingCount: 30, businessStatus: "OPERATIONAL" };
const F = "fence company", G = "standby generator dealer";
const JUL = new Date("2026-07-15T12:00:00Z"), DEC = new Date("2026-12-10T12:00:00Z");
assert.ok(L.scorePlace(good, F, JUL).score >= 60, "an owner-run shop passes the 50 bar");
assert.ok(L.scorePlace({ ...good, userRatingCount: 12, websiteUri: "" }, F, JUL).score >= 85, "tiny shop with no site is the best call");
assert.match(L.scorePlace(good, F, JUL).why, /30 reviews, small owner-run shop/);
// closed a weekend day ranks higher (Sam's calls: 41% interested vs 22%)
const weekdays = { periods: [1,2,3,4,5].map(d => ({ open: { day: d, hour: 7 }, close: { day: d, hour: 17 } })) };
assert.ok(L.scorePlace({ ...good, regularOpeningHours: weekdays }, F, JUL).score > L.scorePlace(good, F, JUL).score);
assert.match(L.scorePlace({ ...good, regularOpeningHours: weekdays }, F, JUL).why, /closed Saturdays/);
assert.equal(L.openDays({ ...good, regularOpeningHours: { periods: [{ open: { day: 0, hour: 0 } }] } }).size, 7, "24/7");
assert.equal(L.openDays(good), null);
// cold-state fence in winter ranks lower; Sunbelt and generators don't
assert.ok(L.scorePlace(good, F, DEC).score < L.scorePlace(good, F, JUL).score, "Denver fence in December");
const tampa = { ...good, formattedAddress: "1 A St, Tampa, FL 33602, USA" };
assert.equal(L.scorePlace(tampa, F, DEC).score, L.scorePlace(tampa, F, JUL).score);
assert.equal(L.scorePlace(good, G, DEC).score, L.scorePlace(good, G, JUL).score);

// ICP (Dec 2026): small owner-run shops; front-desk-size ones are skipped
assert.ok(L.scorePlace({ ...good, userRatingCount: 6, rating: 4.4 }, F, JUL).score > L.scorePlace({ ...good, userRatingCount: 200 }, F, JUL).score, "small shop ranks above a big one");
assert.ok(L.scorePlace({ ...good, userRatingCount: 0, rating: 0 }, F, JUL).score > 0, "no reviews yet still passes");
assert.equal(L.scorePlace({ ...good, userRatingCount: 75 }, F).score, 0, "over 60 reviews: front-desk size, skipped");
assert.equal(L.scorePlace({ ...good, rating: 3.2, userRatingCount: 20 }, F).score, 0, "under 3.5");
assert.ok(L.scorePlace({ ...good, rating: 3.2, userRatingCount: 3 }, F).score > 0, "a few early reviews don't decide it");
assert.ok(L.scorePlace({ ...good, websiteUri: "" }, F, JUL).score > L.scorePlace(good, F, JUL).score, "no real website is a gap to fix, ranks higher");
assert.equal(L.scorePlace({ ...good, displayName: { text: "Superior Fence & Rail of Dayton" } }, F).score, 0, "franchise skipped");
assert.equal(L.scorePlace({ ...good, displayName: { text: "Generator Supercenter of Tampa" } }, G).score, 0, "generator franchise skipped");
assert.equal(L.scorePlace({ ...good, displayName: { text: "Ridge Fence Supply" } }, F).score, 0, "supply yard skipped");
assert.equal(L.scorePlace({ ...good, nationalPhoneNumber: "" }, F).score, 0);
assert.equal(L.scorePlace({ ...good, businessStatus: "CLOSED_PERMANENTLY" }, F).score, 0);
assert.equal(L.scorePlace({ ...good, displayName: { text: "The Home Depot" } }, F).score, 0);

assert.equal(L.nicheOf("fence contractor"), "Fence");
assert.equal(L.nicheOf("generac dealer"), "Standby generators");
assert.equal(L.nicheOf("plumber"), "");

const leads = L.pickLeads([good, { ...good, id: "b" }, { ...good, id: "c", nationalPhoneNumber: "303-555-0199", userRatingCount: 450, rating: 3.1 }, { ...good, id: "d", nationalPhoneNumber: "720 555 0100", displayName: { text: "Peak Pro Fence" } }], new Set(["7205550100"]), F);
assert.equal(leads.length, 1, "dedupes by phone, drops existing and weak");
assert.equal(leads[0].phone, "(303) 555-0101"); assert.equal(leads[0].location, "Denver, CO");
const note = L.noteFor(leads[0], F);
assert.match(note, /^Lead grade: B · Google Maps|^Lead grade: B · Found on Google Maps \(fence company\) · 4.8★ from 30 reviews/);
assert.match(note, /Lead grade: ([ABC])/, "my-day reads the grade");
console.log("lead finder ok");
