// What the machine cannot decide: the parts every page shares, and small per-page fixes.
const fs = require('fs'), path = require('path');
const HOME = fs.readFileSync(path.resolve(__dirname, '../../site/index.html'), 'utf8');
const cut = (a, b) => { const i = HOME.indexOf(a); return HOME.slice(i, HOME.indexOf(b, i) + b.length); };
const CLOSE = cut('<section class="ld s-cl"', '</section>').replace('class="bd"', 'class="sc-d"').replace('class="cl"', 'class="sc-b"');
const NAV = HOME.slice(HOME.indexOf('id="bks"'), HOME.indexOf('</nav>', HOME.indexOf('id="bks"')));
const GROUP = {}; for (const m of NAV.matchAll(/<ul aria-label="([^"]+)">([\s\S]*?)<\/ul>/g)) for (const a of m[2].matchAll(/href="([^"#]+)"/g)) GROUP[a[1]] = m[1];
// each part of the business keeps the pearl it has on the homepage
const PEARL = { 'Front desk': '03-calls-sky-mist', Calendar: '04-calendar-lilac-silver', Quotes: '02-quotes-champagne-opal', Money: '05-money-celadon-pearl' };
module.exports = {
  PEARL, GROUP,
  before(m, c) {
    m = m.replace(/<section class="cl"[\s\S]*?<\/section>/, '<!--close-->');
    if (c.name === 'answering') { // the text-back card sits on the pearl, under the headline
      const i = m.indexOf('<div class="xa-mc'), j = m.indexOf('</section>'), card = m.slice(i, j).replace(/(<\/div>\s*){3}$/, '');
      m = m.slice(0, i) + '</div></div><div class="w ak-hcb">' + card + '</div>' + m.slice(j);
      m = m.replace(/<div class="xa-st"[\s\S]*?(?=<div class="ak-hct")/, '');
    }
    if (c.name === 'sites-index') { // centred words, then the concepts on the pearl
      const h = m.slice(m.indexOf('<section class="v-hero"'), m.indexOf('</section>') + 10), t = h.match(/<div class="v-hero-t">([\s\S]*?)<\/div>\s*<div class="v-hero-v"/)[1], s = h.match(/<div class="rot-s">[\s\S]*?<\/div>\s*(?=<div class="rot-t">)/)[0], b = h.match(/<div class="rot-t">[\s\S]*?<\/div>/)[0];
      const art = ['02-quotes-champagne-opal', '01-audit-pearl-opal', '03-calls-sky-mist'].map((f, i) => `<img${i ? ' loading="lazy"' : ' class="on" fetchpriority="high"'} src="/backdrops/${f}.webp" width="1280" height="720" alt="">`).join('');
      m = m.replace(h, `<section class="vh" aria-labelledby="hero-h"><div class="w vh-t">${t}</div><div class="w vh-w" data-rot role="group" aria-label="Three recent builds"><div class="bh-e" aria-hidden="true">${art}</div>${b}${s}</div></section>`);
    }
    m = m.replace(/<div class="pal">[\s\S]*?<\/div>/g, x => x.replace(/ style="/g, ' data-keep="')); // a client's own colours stay their own
    return m;
  },
  after(m, c) {
    m = m.replace(/data-theme="light"/g, 'data-theme="dark"');
    let n = 1; const g = GROUP[c.url];
    m = m.replace(/<section(?=[\s>])([^>]*)>/g, (x, a) => { if (n++ === 1) return `<section${a}>`; return `<section${a}><p class="lx" aria-hidden="true">${String(n - 1).padStart(2, '0')}</p>`; });
    m = m.replace(/ data-keep="/g, ' style="').replace('<!--close-->', CLOSE);
    m = m.replace(/<a class="btn"/g, '<a class="btn b1"').replace(/<a class="btn (q|g)"/g, '<a class="btn b2"').replace(/<button class="btn"/g, '<button class="btn b1"');
    if (!c.sites) m = m.replace(/<main id="main"/, `<main id="main" style="--pearl:url(/backdrops/${PEARL[g] || '01-audit-pearl-opal'}.webp)"`);
    if (g && !c.sites) m = m.replace(/<a class="hm-p" href="[^"]*">/, x => x + `<em>${g}</em>`);
    return m;
  },
  script: s => s.replace(/\/book\.js\?v=\w+/, '/book.js?v=o2').replace("b.forEach((e,k)=>e.setAttribute('aria-pressed',k===n));", "b.forEach((e,k)=>e.setAttribute('aria-pressed',k===n));r.querySelectorAll('.bh-e img').forEach((e,k)=>e.classList.toggle('on',k===n));"),
};
