// Fails if two pages in one group share a hero skeleton or a diagram shape, if a page has more than one glass stage, or a frame is used twice.
// Writes docs/page-patterns.md. Run after convert.js:  node tools/check-patterns.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), PG = require('./black-pages/flagships.js'), bad = [];
const pages = PG.PG || PG, G = { 'Online presence': 'websites reviews local-search job-photos review-replies referrals', Marketing: 'phone-agent answering website-chat win-backs maintenance-reminders lead-vetting campaigns social-messages after-hours', Sales: 'estimates booking follow-up proposals reminders', Operations: 'reports invoicing hiring call-review integrations custom-agents job-updates custom-builds field-notes bookkeeping dispatch team-assistant' };
const NAME = { A: 'words left, stage right', B: 'full stage under centred words', C: 'drawing first, words below', D: 'three panels', E: 'before and after', F: 'four modules' };
// the shape of a drawing: who connects to whom, whatever the boxes are called
const shape = html => [...html.matchAll(/data-shape="([^"]*)"/g)].map(m => { const E = m[1].split(' ').filter(Boolean).map(x => x.split('>')), N = [...new Set(E.flat())]; let c = Object.fromEntries(N.map(n => [n, '0'])); for (let i = 0; i < 6; i++) c = Object.fromEntries(N.map(n => [n, require('crypto').createHash('md5').update(c[n] + '|' + E.filter(e => e[0] === n).map(e => c[e[1]]).sort() + '|' + E.filter(e => e[1] === n).map(e => c[e[0]]).sort()).digest('hex').slice(0, 8)])); return Object.values(c).sort().join(); });
let md = '# Page patterns\n\nWritten by `tools/check-patterns.js`. The number after a letter means that letter is used more than once in the group, each time built differently.\n';
for (const [g, l] of Object.entries(G)) { const seen = {}, sh = {}; md += `\n## ${g}\n\n| Page | Hero | Build | Backdrop |\n|---|---|---|---|\n`;
  for (const s of l.split(' ')) { const p = pages[s], h = fs.readFileSync(`${R}/site/${s}.html`, 'utf8'); if (!p || !p.pat) { bad.push(s + ': no pattern'); continue; }
    if (seen[p.pat]) bad.push(`${s} and ${seen[p.pat]} share ${p.pat}`); seen[p.pat] = s;
    for (const x of new Set(shape(h))) { if (sh[x]) bad.push(`${s} and ${sh[x]}: same drawing`); sh[x] = s; }
    const m = h.slice(h.indexOf('<main'), h.indexOf('</main>')), gl = (m.match(/backdrops\/glass-/g) || []).length; if (gl > 1) bad.push(`${s}: ${gl} glass stages`);
    if (s !== 'answering' && !/data-shape=/.test(h)) bad.push(s + ': no drawing');
    md += `| /${s} | ${p.pat[0]} | ${p.pat}, ${NAME[p.pat[0]]} | ${gl ? 'glass' : p.bd === 'glass' ? 'plain' : p.bd} |\n`; } }
fs.writeFileSync(R + '/docs/page-patterns.md', md); console.log(bad.length ? bad.join('\n') : 'no twins'); process.exitCode = bad.length ? 1 : 0;
