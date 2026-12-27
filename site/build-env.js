// Runs on Vercel at build time. NEXT_PUBLIC_DEMO_VIDEO_URL set: every page gets <html data-walkthrough="address">, which turns on "Request a demo" and its player.
// Not set, or not a real https address: the pages go out as they are and the button stays hidden.
const fs = require('fs'), path = require('path'), url = (process.env.NEXT_PUBLIC_DEMO_VIDEO_URL || '').trim();
let ok = false; try { ok = new URL(url).protocol === 'https:' && !/["'<>\s]/.test(url); } catch (e) { /* not an address */ }
if (!ok) { console.log(url ? 'NEXT_PUBLIC_DEMO_VIDEO_URL is not an https address: demo button hidden' : 'No demo video yet: demo button hidden'); process.exit(0); }
let n = 0; const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(f => {
  const p = path.join(d, f.name); if (f.name[0] === '.' || f.name === 'node_modules') return; if (f.isDirectory()) return walk(p); if (!/\.html$/.test(f.name)) return;
  const t = fs.readFileSync(p, 'utf8'); if (!t.includes('data-demo-open')) return; fs.writeFileSync(p, t.replace(/<html(?![^>]*\sdata-walkthrough)([^>]*)>/, `<html$1 data-walkthrough="${url.replace(/&/g, '&amp;')}">`)); n++;
}); walk(__dirname); console.log(`Demo button on: ${n} pages`);
