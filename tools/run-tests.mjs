// Runs every test-*.mjs at the repo root and reports all failures. The old `a && b && c` chain stopped at the first
// failure, so one outdated check hid every test after it.
import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

const helpers = new Set(["test-alias-hooks.mjs"]); // imported by tests, not a test
const only = process.argv.slice(2);
const files = readdirSync(".").filter(f => /^test-.*\.mjs$/.test(f) && !helpers.has(f) && (!only.length || only.some(o => f.includes(o)))).sort();
const failed = [];
for (const f of files) {
  const r = spawnSync(process.execPath, ["--experimental-strip-types", "--no-warnings", f], { encoding: "utf8", timeout: 120_000 });
  if (r.status === 0) continue;
  failed.push(f);
  console.error(`FAIL ${f}\n${(r.stderr || r.stdout || String(r.error ?? "timed out")).trim().split("\n").slice(0, 14).join("\n")}\n`);
}
console.log(`${files.length - failed.length} of ${files.length} test files passed${failed.length ? `. Failed: ${failed.join(", ")}` : ""}`);
process.exit(failed.length ? 1 : 0);
