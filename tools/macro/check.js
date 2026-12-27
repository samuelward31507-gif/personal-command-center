// Fails when a page breaks a rule of the page system:  node tools/macro/check.js
const fs = require('fs'), path = require('path'), SITE = path.join(__dirname, '../../site'), { names } = require('./build.js'), bad = [], seen = {};
const all = [...names, ...fs.readdirSync(SITE + '/sites').filter(f => f.endsWith('.html')).map(f => 'sites/' + f.slice(0, -5)), 'audit', 'privacy', 'terms'];
for (const n of new Set(all)) {
  const t = fs.readFileSync(`${SITE}/${n}.html`, 'utf8'), no = (r, w) => { if (r.test(t)) bad.push(n + ': ' + w); }, yes = (r, w) => { if (!r.test(t)) bad.push(n + ': ' + w); };
  const side = t.slice(t.indexOf('<aside class="bks"'), t.indexOf('</aside>')); if (/class="(gb|gx|gp|cv)|aria-controls="gr|25%/.test(side)) bad.push(n + ': the side menu is not flat');
  no(/free audit/i, 'says free audit'); no(/autoplay/i, 'has autoplay'); no(/example business|your bakery|second street bread/i, 'has a placeholder name'); no(/backdrops\/(flute|stone|wave)|data-video-slot/, 'has an old backdrop or a play button over a picture'); if (names.includes(n) && n !== 'sites/index') { const pics = [...t.matchAll(/<figure class="wp[\s\S]*?<\/figure>/g)].map(m => m[0]).join(''); if (/<img|<video/.test(pics)) bad.push(n + ': a photo inside a window'); } no(/Therenpaid/i, 'links to the trading account'); yes(/data-demo-open/, 'no demo button'); yes(/assets\/demo\.js/, 'no demo script'); no(/undefined|\[object/, 'has a hole in it'); no(/class="(gls|tpb|bh-p)"/, 'has a part of the old design');
  yes(/<title>[^<]{8,}/, 'no title'); yes(/<meta name="description" content="[^"]{20,}/, 'no description'); if ((t.match(/<h1/g) || []).length !== 1) bad.push(n + ': needs one h1');
  const ids = new Set([...t.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])), dup = [...t.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]).filter((x, i, a) => a.indexOf(x) !== i); if (dup.length) bad.push(n + ': id used twice: ' + dup); for (const m of t.matchAll(/href="#([^"]+)"/g)) if (!ids.has(m[1])) bad.push(`${n}: #${m[1]} goes nowhere`);
  if (n !== 'index') yes(/<p>On this page<\/p>/, 'no page list in the right rail');
  if (names.includes(n) && n !== 'index') { const b = [...t.matchAll(/--b:url\(([^)]+)\)/g)].map(m => m[1]); if (b.length < 7 && new Set(b).size !== b.length) bad.push(n + ': two pictures share a backdrop'); for (const x of b) if (!fs.existsSync(SITE + x) || !fs.existsSync(SITE + x.replace('.webp', '-phone.webp'))) bad.push(n + ': no backdrop ' + x); }
  if (names.includes(n) && n !== 'questions') { no(/<div class="win"[^>]*>(?!<p class="win-b">)/, 'a window without its title bar'); yes(/<figure class="wp/, 'no stone card'); }
  const h = (t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]; if (seen[h]) bad.push(`${n} and ${seen[h]} share a headline`); seen[h] = n;
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log(new Set(all).size + ' pages pass');
