// Writes the homepage, the four parts, the 32 build pages and the company pages:  node tools/macro/build.js
// Titles and descriptions come from heads.json (kept from the last design). Everything else: home.js, build-pages.js, pages.js, kit.js, shell.js.
const fs = require('fs'), path = require('path'), M = require('./kit.js'), S = require('./shell.js'), { O, PIL, NAME } = require('./pages.js'), HEAD = require('./heads.json'), HOME = require('./home.js');
const SITE = M.ROOT + '/site', V = '?v=1'; Object.assign(O, require('./sites.js'));
const ROOMS = ['day', 'pricing', 'consultation', 'software', 'site-check'];
const names = ['index', ...Object.keys(O)], URL = 'https://www.cinderrevenue.com';
const js = (f, v) => `<script src="/assets/${f}.js?v=${v}" defer></script>`;
function newHead(n) { // the four parts are new pages: they borrow /everything's head
  const p = PIL[n], t = M.strip(p.name).replace(/&amp;/g, '&') + ' | Cinder Revenue Company', d = p.why.replace(/&[a-z]+;/g, "'");
  return HEAD.everything.replace(/<title>[^<]*<\/title>/, `<title>${t.replace(/&/g, '&amp;')}</title>`).replace(/(<meta name="description" content=")[^"]*/, `$1${d}`).replace(/(property="og:title" content=")[^"]*/, `$1${t.replace(/&/g, '&amp;')}`).replace(/(property="og:description" content=")[^"]*/, `$1${d}`).replace(/\/everything/g, '/' + n).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', url: `${URL}/${n}`, name: t, publisher: { '@id': URL + '/#org' } }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: URL + '/' }, { '@type': 'ListItem', position: 2, name: M.strip(p.name).replace(/&amp;/g, '&'), item: `${URL}/${n}` }] }] })}</script>`);
}
// one color set per page, one angle per picture: no two pictures on a page share a backdrop until all six angles are used
const FEW = Object.fromEntries('amber paper forest graphite signal clay moss steel rosewood mint dusk'.split(' ').map(x => [x, 4])); // these have four angles, the rest six
const PAGE = { day: 'amber', pricing: 'cobalt', consultation: 'forest', software: 'graphite', 'site-check': 'signal', story: 'clay', 'who-its-for': 'moss', 'whats-new': 'mint', contact: 'rosewood', data: 'steel', everything: 'cobalt', book: 'dusk' }; // pages with a color of their own
const SET = { online: 'mail', marketing: 'calls', sales: 'docs', operations: 'chat', sites: 'silver' };
function dress(n, main) {
  const w = (main.match(/<main[^>]*class="[^"]*\bw-([a-z]+)/) || [])[1], set = PAGE[n] || SET[w] || 'home', turn = set in FEW ? FEW[set] : 6, own = !!PAGE[n] || n === 'index' || n.startsWith('sites/') || !!PIL[n]; let i = set === 'silver' ? 2 : own ? 0 : [...n].reduce((a, c) => a + c.charCodeAt(0), 0) % turn, k = 0;
  return main.replace(/<figure class="wp([^"]*)"/g, (m, c) => { if (n === 'index' && c.includes('wp-h')) return m; const s = n === 'index' ? HOME.sets[k] : n === 'pricing' ? ['cobalt', 'cobalt', 'tasks', 'calls', 'docs', 'chat'][k] : set, a = n === 'index' || n === 'pricing' ? k + 1 : i % turn + 1; k++; i++; return `<figure class="wp${c}" style="--b:url(/backdrops/petal-${s}-${a}.webp);--bm:url(/backdrops/petal-${s}-${a}-phone.webp)"`; });
}
function write(n, main, toc) {
  main = dress(n, main);
  const url = n === 'index' ? '/' : '/' + n.replace(/\/index$/, ''), co = /v-(sheetp|quarter|eight|sum|log|both|quiet|plan|papers|clock|hours|ship|jobs|who|biz|pad|life|tick)\b/.test(main);
  const css = ['black.css?v=35', 'visuals.css?v=39', ...(co ? ['company.css?v=39'] : []), 'craft.css?v=10', 'stone.css?v=8', 'cc.css?v=9', 'trade.css?v=4', ...(/data-play=/.test(main) ? ['plays.css?v=1'] : []), ...(ROOMS.includes(n) ? ['rooms.css?v=1'] : [])].map(f => `<link rel="stylesheet" href="/assets/${f}">`).join('');
  const font = 'Geist-latin.woff2';
  const head = (HEAD[n] || newHead(n)).replace('</head>', `<meta name="theme-color" content="#000000"><link rel="preload" href="/assets/fonts/InterVariable-latin.woff2?v=3" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/${font}" as="font" type="font/woff2" crossorigin>${css}<script src="/config.js"></script></head>`);
  fs.writeFileSync(`${SITE}/${n}.html`, `${head}<body>${S.shell(url === '/' ? '' : url, toc)}${main}${S.foot}${n === 'book' || n.startsWith('sites/') ? (n === 'book' ? js('light', 'hz0312a') : '') + '<script src="/book.js?v=o3" defer></script>' : ''}${js('black', 39)}${js('cinder-ask', 4)}${js('demo', 3)}${/data-video-slot/.test(main) ? js('media-stage', 9) : ''}${js('stone', 8)}${/data-play=/.test(main) ? js('plays', 1) : ''}${n === 'whats-new' ? js('updates', 1) : ''}${n === 'site-check' ? '<script src="/site-check.js?v=3" defer></script>' : ''}<script src="/t.js" defer></script></body></html>\n`);
}
function run() {
  write('index', HOME.main, null); for (const [n, p] of Object.entries(O)) write(n, n === 'whats-new' ? p.main.replace('<!--follow-->', HEAD._follow) : p.main, p.toc);
  // the Ask palette knows every page by name
  const f = SITE + '/assets/cinder-ask.js', L = Object.entries(PIL).flatMap(([s, p]) => p.items.map(x => [x[0], x[1], p.name.replace('&amp;', '&')])).concat([['/everything', 'Everything we build', ''], ['/sites/work', 'Our work', 'Custom websites'], ['/sites/included', 'What you get', 'Custom websites'], ['/sites/pricing', 'Website prices', 'Custom websites'], ['/sites/how-it-works', 'How websites work', 'Custom websites']]);
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\/\*list\*\/.*\/\*end\*\//, `/*list*/${JSON.stringify(L)}/*end*/`)); console.log(names.length, 'pages from tools/macro');
}
module.exports = { names, run }; if (require.main === module) run();
