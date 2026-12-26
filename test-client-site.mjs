// The client's own page: what it asks for, what they owe, how many changes are left, and which files are let in. Run: npm test
import assert from "node:assert/strict";
import { cleanSetup, setupProblem, whereIs, stepOf, owed, changesLeft, payNames, realType } from "./lib/client-site.ts";
let n = 0; const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };
eq(cleanSetup({ domain: "have", domainName: "https://www.Shop.com/home", password: "x", step: 9 }), { domain: "have", domainName: "shop.com" });
eq(setupProblem({ domain: "get", domainName: "my shop" }) !== "", true); eq(setupProblem({ domain: "later" }), "");
eq(whereIs({ stage: "paid", reviewAsked: false, approved: false }), "building"); eq(whereIs({ stage: "paid", reviewAsked: true, approved: false }), "review"); eq(whereIs({ stage: "paid", reviewAsked: true, approved: true }), "approved"); eq(whereIs({ stage: "live", reviewAsked: true, approved: true }), "live");
eq(["building", "review", "approved", "live"].map(stepOf), [1, 2, 2, 3]);
const deal = { name: "Full store", setup: 799, now: 399.5, monthly: 99, includes: [] };
eq(owed(deal, false), { rest: 399.5, monthly: 99, total: 498.5 }); eq(owed(deal, true), null); eq(owed(null, false), null); eq(owed({ name: "Site", setup: 700, monthly: 0, includes: [] }, false), null);
eq(changesLeft(2, 0, true), 2); eq(changesLeft(2, 5, true), 0); eq(changesLeft(2, 5, false), null); eq(changesLeft(null, 5, true), null);
eq(payNames([{ kind: "website" }, { kind: "monthly" }, { kind: "website" }], true), ["Launch balance", "Monthly", "Deposit"]); eq(payNames([{ kind: "website" }], true), ["Deposit"]); eq(payNames([{ kind: "website" }], false), ["Website"]);
const b = s => new TextEncoder().encode(s);
eq(realType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), "image/jpeg"); eq(realType(b("%PDF-1.7")), "application/pdf"); eq(realType(b("<svg onload=alert(1)>")), null); eq(realType(b("<script>")), null); eq(realType(new Uint8Array()), null);
console.log(`${n} client page checks passed`);
