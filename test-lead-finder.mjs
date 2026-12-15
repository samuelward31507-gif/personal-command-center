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

// Restaurants: their own review ceiling instead of the 60 cap (fake businesses only)
const R = "restaurant";
const diner = { id: "r1", displayName: { text: "Zzyzx Test Kitchen" }, formattedAddress: "1 A St, Denver, CO 80202, USA", nationalPhoneNumber: "(303) 555-0142", websiteUri: "https://zzyzx-test-kitchen.example", rating: 4.5, userRatingCount: 400, businessStatus: "OPERATIONAL", types: ["mexican_restaurant", "restaurant", "food"], primaryType: "mexican_restaurant" };
const r400 = L.scorePlace(diner, R, JUL);
assert.ok(r400.score >= 50, "restaurant with 400 reviews passes");
assert.match(r400.why, /400 reviews, busy independent restaurant, owner may still answer/);
assert.equal(L.scorePlace({ ...good, userRatingCount: 400 }, F, JUL).score, 0, "fence company with 400 reviews still rejected");
assert.match(L.scorePlace({ ...good, userRatingCount: 400 }, F, JUL).why, /too big \(likely a front desk\)/);
assert.equal(L.scorePlace({ ...good, userRatingCount: 400, types: ["restaurant"] }, F, JUL).score, 0, "a fence search never uses the restaurant rule, even if Google types it as food");
assert.equal(L.scorePlace({ ...good, userRatingCount: 400 }, "septic service", JUL).score, 0, "septic keeps the 60 cap");
// ceiling
assert.ok(L.scorePlace({ ...diner, userRatingCount: L.RESTAURANT_MAX_REVIEWS }, R, JUL).score >= 50, "at the ceiling passes");
const over = L.scorePlace({ ...diner, userRatingCount: L.RESTAURANT_MAX_REVIEWS + 1 }, R, JUL);
assert.equal(over.score, 0, "just above the restaurant ceiling rejected");
assert.match(over.why, /too big for a restaurant/);
// chains and suppliers
assert.equal(L.scorePlace({ ...diner, displayName: { text: "Olive Garden Italian Kitchen" } }, R, JUL).score, 0, "restaurant chain rejected");
assert.match(L.scorePlace({ ...diner, displayName: { text: "Chili's Grill & Bar" } }, R, JUL).why, /restaurant chain, not an independent/);
assert.equal(L.scorePlace({ ...diner, displayName: { text: "Zzyzx Tacos #214" } }, R, JUL).score, 0, "store number means a chain location");
assert.equal(L.scorePlace({ ...diner, displayName: { text: "Zzyzx Restaurant Supply" }, types: ["restaurant"] }, R, JUL).score, 0, "restaurant supplier rejected");
assert.ok(L.scorePlace({ ...diner, displayName: { text: "Zzyzx Taco Depot" } }, R, JUL).score >= 50, "\"depot\" in a restaurant name is not a supply yard");
assert.equal(L.scorePlace({ ...diner, rating: 3.1 }, R, JUL).score, 0, "restaurants keep the 3.5 floor");
// small independents rank above busy ones
assert.ok(L.scorePlace({ ...diner, userRatingCount: 40 }, R, JUL).score > r400.score);
assert.ok(r400.score > L.scorePlace({ ...diner, userRatingCount: 800 }, R, JUL).score);
// detection: search words + Google types
assert.ok(L.isRestaurantSearch("restaurant") && L.isRestaurantSearch("bar & grill") && L.isRestaurantSearch("bar and grill") && L.isRestaurantSearch("pizzeria"));
assert.ok(!L.isRestaurantSearch("barbershop") && !L.isRestaurantSearch("pole barn builder") && !L.isRestaurantSearch("fence company") && !L.isRestaurantSearch("septic service"));
assert.equal(L.nicheOf("bar & grill"), "Restaurants"); assert.equal(L.nicheOf("barbershop"), "");
assert.equal(L.isRestaurant(diner, "bar & grill"), true, "bar & grill search + restaurant type");
assert.equal(L.isRestaurant({ ...diner, types: ["bar_and_grill"], primaryType: "bar_and_grill" }, R), true, "bar_and_grill type counts");
assert.equal(L.isRestaurant({ ...diner, types: undefined, primaryType: undefined }, R), true, "no types from Google: the search words decide");
assert.equal(L.isRestaurant({ ...diner, types: ["plumber"], primaryType: "plumber" }, R), false, "a plumber in a restaurant search keeps the normal rules");
assert.equal(L.scorePlace({ ...diner, types: ["plumber"], primaryType: "plumber" }, R, JUL).score, 0, "...so 400 reviews is too big");
assert.equal(L.isRestaurant(diner, F), false, "fence search: never a restaurant");
const grillName = { ...good, displayName: { text: "Zzyzx Grill Fence Co" }, userRatingCount: 400 };
assert.equal(L.scorePlace(grillName, F, JUL).score, 0, "\"grill\" in a fence company's name changes nothing");
assert.equal(L.scorePlace({ ...good, displayName: { text: "Zzyzx Fence Co" }, userRatingCount: 400, types: ["fence_contractor"] }, "bar & grill", JUL).score, 0, "a fence company in a bar & grill search: not food, 60 cap");
console.log("lead finder ok");
