// Writes the homepage, the four parts, the 32 build pages and the company pages:  node tools/macro/build.js
// Titles and descriptions come from heads.json (kept from the last design). Everything else: home.js, build-pages.js, pages.js, kit.js, shell.js.
const fs = require('fs'), path = require('path'), M = require('./kit.js'), S = require('./shell.js'), { O, PIL, NAME } = require('./pages.js'), HEAD = require('./heads.json'), HOME = require('./home.js');
const SITE = M.ROOT + '/site', V = '?v=1'; Object.assign(O, require('./sites.js'));
const ROOMS = ['day', 'pricing', 'consultation', 'software', 'site-check'];
const names = ['index', ...Object.keys(O)], URL = 'https://www.cinderrevenue.com';
const js = (f, v) => `<script src="/assets/${f}.js?v=${v}" defer></script>`;
const NEWP = { 'every-call': { name: 'Every call answered', why: 'Every missed call gets a text back in seconds, day or night.' }, 'quotes-that-close': { name: 'Quotes that close', why: 'Follow-up runs until they say yes or no.' }, 'more-reviews': { name: 'More reviews', why: 'Reviews get asked for, and social gets posted for you.' }, 'time-back': { name: 'Your time back', why: 'Booking, invoices and reminders run themselves.' }, 'something-else': { name: 'Something else', why: 'Tell us on the call. If it eats your time, we can probably build it.' }, 'one-system': { name: 'One system, not five vendors', why: 'Every piece hands off to the next, and one person answers for all of it.' }, 'built-by-sam': { name: 'Built by Sam', why: 'Sam builds every system himself and watches it after it is live.' }, 'keeps-improving': { name: 'It keeps improving', why: 'We find the next weak spot and fix it, without you asking.' }, 'vs-agencies': { name: 'Cinder vs. agencies', why: 'Everyone else sells you one piece. We run the whole thing.' } };
function newHead(n) { // the four parts are new pages: they borrow /everything's head
  const p = PIL[n] || NEWP[n], t = M.strip(p.name).replace(/&amp;/g, '&') + ' | Cinder Revenue Company', d = p.why.replace(/&[a-z]+;/g, "'");
  return HEAD.everything.replace(/<title>[^<]*<\/title>/, `<title>${t.replace(/&/g, '&amp;')}</title>`).replace(/(<meta name="description" content=")[^"]*/, `$1${d}`).replace(/(property="og:title" content=")[^"]*/, `$1${t.replace(/&/g, '&amp;')}`).replace(/(property="og:description" content=")[^"]*/, `$1${d}`).replace(/\/everything/g, '/' + n).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', url: `${URL}/${n}`, name: t, publisher: { '@id': URL + '/#org' } }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: URL + '/' }, { '@type': 'ListItem', position: 2, name: M.strip(p.name).replace(/&amp;/g, '&'), item: `${URL}/${n}` }] }] })}</script>`);
}
// one color set per page, one angle per picture: no two pictures on a page share a backdrop until all six angles are used
const FEW = Object.fromEntries('amber paper forest graphite signal clay moss steel rosewood mint dusk'.split(' ').map(x => [x, 4])); // these have four angles, the rest six
const PAGE = { day: 'paper', pricing: 'cobalt', consultation: 'forest', software: 'graphite', 'site-check': 'amber', story: 'steel', 'who-its-for': 'moss', 'whats-new': 'mint', contact: 'graphite', data: 'steel', everything: 'cobalt', book: 'forest' }; // a page with a film wears the film's own color // pages with a color of their own
const SET = { online: 'mail', marketing: 'calls', sales: 'docs', operations: 'chat', sites: 'silver' }; // each matches the color baked into that page's film
/* which emblem a page wears, and the color of the wallpaper behind its windows */
const HUE = { website: 'cobalt', calls: 'signal', follow: 'chat', reviews: 'amber', social: 'rosewood', ops: 'tasks', ai: 'silver' };
function emblem(n) {
  if (n.startsWith('sites/') || n === 'websites' || n === 'local-search') return 'website'; if (n === 'job-photos') return 'social'; if (['custom-agents', 'integrations', 'custom-builds', 'everything'].includes(n)) return 'ai'; if (['campaigns', 'win-backs', 'maintenance-reminders'].includes(n)) return 'follow';
  const p = PIL[n] ? '/' + n : O[n] && O[n].parent; return { '/online-presence': 'reviews', '/marketing': 'calls', '/sales': 'follow', '/operations': 'ops' }[p] || '';
}
/* every smaller page has a colour scheme of its own: tools/macro/hues.py turns the pillar's backdrops to that page's hue */
const OWNHUE = require('./hues.json'); delete OWNHUE.software; delete OWNHUE.consultation; // their hero films carry their own colour, so the page keeps the film's scheme
function dress(n, main) { const hue = HUE[emblem(n)];
  const w = (main.match(/<main[^>]*class="[^"]*\bw-([a-z]+)/) || [])[1], set = PAGE[n] || SET[w] || 'home', turn = set in FEW ? FEW[set] : 6, own = !!PAGE[n] || n === 'index' || n.startsWith('sites/') || !!PIL[n]; let i = set === 'silver' ? 2 : own ? 0 : [...n].reduce((a, c) => a + c.charCodeAt(0), 0) % turn, k = 0;
  return main.replace(/<figure class="(wp|wfw|sx|px)([^"]*)"( style=")?/g, (m, t, c, st) => { if (n === 'index' && c.includes('wp-h')) return m; if (OWNHUE[n]) { const a = k % 4 + 1; k++; return `<figure class="${t}${c}" style="--b:url(/backdrops/petal-x-${n}-${a}.webp);--bm:url(/backdrops/petal-x-${n}-${a}-phone.webp)${st ? ';' : '"'}`; } const s = n === 'index' ? HOME.sets[k % HOME.sets.length] : set, lim = s in FEW ? FEW[s] : 6, a = (n === 'index' || n === 'pricing' ? k : i) % lim + 1; k++; i++; const b = `--b:url(/backdrops/petal-${s}-${a}.webp);--bm:url(/backdrops/petal-${s}-${a}-phone.webp)`; return `<figure class="${t}${c}" style="${b}${st ? ';' : '"'}`; });
}
/* the first time a page's own words mention another part of the site, that word is a link to it. Home and the website pages write theirs by hand */
const CROSS = [[/\bmissed calls?\b/i, '/marketing#calls', 'calls'], [/\bfollow(?:s|ed)? up\b|\bfollow-ups?\b|\bchecks? in on\b/i, '/sales#follow-up', 'follow'], [/\breviews?\b/i, '/online-presence#reviews', 'reviews'], [/\byour website\b/i, '/sites', 'website'], [/\bsocial (?:pages|media)\b|\bpost it\b/i, '/online-presence#posting', 'social'], [/\binvoices?\b|\bpaperwork\b|\bscheduling\b/i, '/operations', 'ops'], [/\bpric(?:es|ing)\b/i, '/pricing']];
function cross(n, main) {
  if (n === 'index' || /^(sites\/|questions|data|book|contact)/.test(n)) return main; const used = new Set();
  return main.replace(/(<section class="m-[rnsxb][^>]*>)([\s\S]*?)(?=<figure|<ol|<div class="ck-g|<form|<\/section>)/g, (m, open, x) => open + x.replace(/<p>((?:(?!<a |<\/p>)[\s\S])*)<\/p>/g, (p, words) => {
    for (const [r, u0, ek] of CROSS) { const u = u0 === '#book' && !/id="book"/.test(main) ? '/consultation' : u0, [pg, h] = u.split('#'); if (used.has(u0) || !r.test(words) || (pg === '/' + n && !h)) continue; const to = pg === '/' + n ? '#' + h : u; if (to[0] === '#' && open.includes(`id="${to.slice(1)}"`)) continue; let hit = 0; words = words.split(/(<[^>]+>[^<]*<\/[^>]+>)/).map(s => s[0] === '<' || hit ? s : s.replace(r, w => { hit = 1; return ek ? S.mention(ek, w, to) : `<a href="${to}">${w}</a>`; })).join(''); if (hit) used.add(u0); }
    return `<p>${words}</p>`; }));
}
/* every time the page says "consultation" in a sentence, that word goes to the booking section. Not in headings, buttons, links or the windows */
function consult(n, main) {
  if (n === 'book') return main; const shut = []; let fig = 0;
  return main.replace(/<(\/?)([a-z0-9]+)([^>]*)>|[^<]+/gi, (m, end, tag, at) => {
    if (!tag) return shut.length || fig ? m : m.replace(/\bconsultation\b/gi, w => `<a class="xl" href="#book">${w}</a>`);
    tag = tag.toLowerCase(); if (tag === 'figure') fig += end ? -1 : 1; if (/^(a|button|h1|h2|h3|summary|label|select|script|p)$/.test(tag)) { if (tag === 'p' && !end && !/class="(m-e|by|sm1|m-none|m-k)"/.test(at)) return m; if (end) { if (shut[shut.length - 1] === tag) shut.pop(); } else shut.push(tag); } return m; });
}
function write(n, main, toc) {
  if (n !== 'book' && !/id="book"/.test(main)) { main = main.replace('</main>', M.close() + '</main>'); toc = toc && [...toc, ['book', 'Free consultation']]; } main = consult(n, main);
  const ek = emblem(n); main = main.replace(/<p class="m-e">(?:\d\d &middot; )?([^<]*)<\/p>/, (m, x) => ek ? S.chip(ek) : `<p class="m-e">${x}</p>`); if (ek && !/class="m-e/.test(main)) main = main.replace('<h1>', S.chip(ek) + '<h1>');
  main = dress(n, main);
  const url = n === 'index' ? '/' : '/' + n.replace(/\/index$/, ''), co = /v-(sheetp|quarter|eight|sum|log|both|quiet|plan|papers|clock|hours|ship|jobs|who|biz|pad|life|tick)\b/.test(main);
  const css = ['black.css?v=35', 'visuals.css?v=39', ...(co ? ['company.css?v=39'] : []), 'craft.css?v=10', 'stone.css?v=13', 'cc.css?v=10', 'trade.css?v=5', 'look.css?v=4', 'system.css?v=82', ...(ROOMS.includes(n) ? ['rooms.css?v=1'] : [])].map(f => `<link rel="stylesheet" href="/assets/${f}">`).join('');
  const font = 'Geist-latin.woff2'; main = cross(n, main);
  let head = (HEAD[n] || newHead(n)).replace('</head>', `<meta name="theme-color" content="#000000"><link rel="preload" href="/assets/fonts/InterVariable-latin.woff2?v=3" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/RobotoSlab-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/${font}" as="font" type="font/woff2" crossorigin>${css}<script src="/config.js"></script></head>`);
  if (n === 'sites/work') head = head.replace('</head>', '<meta name="robots" content="noindex"></head>'); // waiting on live sites and testimonials: the file stays, nothing links to it
  fs.writeFileSync(`${SITE}/${n}.html`, `${head}<body>${S.shell(url === '/' ? '' : url, toc)}${main}${S.foot}${n === 'book' ? js('light', 'hz0312a') : ''}<script src="/book.js?v=o3" defer></script>${js('black', 48)}${js('demo', 4)}${/data-video-slot/.test(main) ? js('media-stage', 9) : ''}${js('stone', 16)}${n === 'site-check' ? '<script src="/site-check.js?v=3" defer></script>' : ''}<script src="/t.js" defer></script></body></html>\n`);
}
function run() {
  write('index', HOME.main, HOME.toc); for (const [n, p] of Object.entries(O)) write(n, p.main.replace('<!--follow-->', ''), p.toc);
  // the Ask palette knows every page by name
  const f = SITE + '/assets/cinder-ask.js', L = Object.entries(PIL).flatMap(([s, p]) => p.items.map(x => [x[0], x[1], p.name.replace('&amp;', '&')])).concat([['/everything', 'Everything we build', ''], ['/sites/work', 'Our work', 'Custom websites'], ['/sites/included', 'What you get', 'Custom websites'], ['/sites/pricing', 'Website prices', 'Custom websites'], ['/sites/how-it-works', 'How websites work', 'Custom websites']]);
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\/\*list\*\/.*\/\*end\*\//, `/*list*/${JSON.stringify(L)}/*end*/`)); console.log(names.length, 'pages from tools/macro');
}
module.exports = { names, run }; if (require.main === module) run();
