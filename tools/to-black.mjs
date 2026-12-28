// One pass over the CRM's own styles: every colour becomes a step from black to white. Red stays, because it only ever means something broke.
// Client-facing pages (sign, portal, invoice and so on) are never touched. Safe to run twice.
import { execSync } from "node:child_process"; import { readFileSync, writeFileSync } from "node:fs";
const STOPS = [[0, 0], [20, 0], [21, 10], [24, 13], [29, 18], [36, 24], [46, 32], [63, 46], [82, 88], [113, 128], [142, 146], [161, 163], [212, 212], [244, 250], [250, 255], [255, 255]];
const step = v => { for (let i = 1; i < STOPS.length; i++) { const [a, x] = STOPS[i - 1], [b, y] = STOPS[i]; if (v <= b) return Math.round(x + (y - x) * (v - a) / (b - a || 1)); } return 255; };
const isRed = (r, g, b) => { const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo; if (d < 40 || hi !== r) return false; const h = ((g - b) / d) * 60; return h > -28 && h < 14; };
const hex = v => v.toString(16).padStart(2, "0");
export const toBlack = (r, g, b) => { if (isRed(r, g, b)) return null; const l = Math.max(r, g, b) - Math.min(r, g, b) < 14 ? (r + g + b) / 3 : .2126 * r + .7152 * g + .0722 * b; return step(Math.round(l)); };
export const convert = s => s.replace(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b(?![-\w])/gi, (m, h) => { if (/^0+$/.test(h) || /^f+$/i.test(h)) return m; const f = h.length < 5 ? [...h].map(x => x + x).join("") : h, v = toBlack(parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)); return v === null ? m : v === 255 && f.length === 6 ? "#fff" : v === 0 && f.length === 6 ? "#000" : "#" + hex(v).repeat(3) + f.slice(6); })
  .replace(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(\s*[,/]\s*[\d.%]+)?\s*\)/g, (m, r, g, b, a = "") => { const v = toBlack(+r, +g, +b); return v === null ? m : a ? `rgb(${v} ${v} ${v} / ${a.replace(/[\s,/]/g, "")})` : `rgb(${v} ${v} ${v})`; });
if (process.argv[1]?.endsWith("to-black.mjs")) {
  const skip = /newsletter\/(paper|email)|\/(sign|portal|choose|kickoff|my|report|invoice)\//, files = execSync('git ls-files "app/(agency)/crm" "app/(agency)/ui" "app/(agency)/home-search.css" "app/(agency)/command-bar.css"', { encoding: "utf8" }).trim().split("\n").filter(f => f.endsWith(".css") && !skip.test(f));
  let n = 0; for (const f of files) { const a = readFileSync(f, "utf8"), b = convert(a); if (a !== b) { writeFileSync(f, b); n++; } } console.log(n, "files");
}
