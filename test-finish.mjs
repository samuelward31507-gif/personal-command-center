// The finish stays finished: one typeface in the CRM, no half-pixel text, no icon beside a page's title.
import assert from "node:assert/strict"; import { readFileSync, readdirSync } from "node:fs";
const root = "app/(agency)/crm", all = readdirSync(root, { recursive: true }).map(String); let n = 0;
for (const f of all.filter(f => f.endsWith(".css"))) { const t = readFileSync(`${root}/${f}`, "utf8"); assert.doesNotMatch(t, /"Cinder Inter/, `${f} brings back a second typeface`); assert.doesNotMatch(t, /(?<![\w-])(font|font-size)\s*:\s*[^;}]*?(?<![\d.])\d+\.5px/, `${f} has half-pixel text`); n++; }
for (const f of all.filter(f => f.endsWith(".tsx") && !f.endsWith("pro.tsx"))) assert.doesNotMatch(readFileSync(`${root}/${f}`, "utf8"), /<Badge n=[^>]*\/>\s*<h1/, `${f} has an icon beside its title`);
console.log(`finish ok: ${n} stylesheets`);
// A reply owed comes before any other next step, a total says who it leaves out, and nobody who said stop is shown as messageable.
const board = readFileSync(`${root}/pipeline/website-board.tsx`, "utf8");
assert.match(board, /owed\(m\) \? "They wrote, answer"/); assert.match(board, /said no \(left out\)/); assert.match(readFileSync("app/api/mockups/route.ts", "utf8"), /AS wrote_back/);
assert.match(readFileSync(`${root}/client/[id]/page.tsx`, "utf8"), /hold !== undefined && !no &&/);
