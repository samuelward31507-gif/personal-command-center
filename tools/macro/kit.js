// The page system: one shell, one stone backdrop, one dark window. page() puts a page together; the words live in build-pages.js, pages.js and home.js.
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..');
const PG = require('../black-pages/flagships.js'), K = PG.KIT, ic = K.ic, icon = K.icon, tick = ic.tick;
const CAL = 'https://cal.com/audit-call/15min';
const R = require('../black-pages/registry.js'); // every drawing by name
const FILMS = JSON.parse(fs.readFileSync(ROOT + '/site/assets/video/manifest.json')).slots;
const bar = (t = 'Cinder &middot; Example business') => `<p class="win-b"><i></i><i></i><i></i><span>${t}</span></p>`;
const win = (x, t, c = '') => `<div class="win${c ? ' ' + c : ''}">${bar(t)}<div class="win-c">${x}</div></div>`;
const frame = (x, c = '') => `<figure class="wp${c ? ' ' + c : ''}">${x}</figure>`;
/* the three everyday pictures: a text thread, a list, a sheet of settings */
const T = (n, l) => `<div class="vz m-t"><p class="n">${n}</p>${l.map(x => x[0] === '#' ? `<p class="d">${x.slice(1)}</p>` : `<p class="ms${x[0] === '>' ? ' z-me' : ''}">${x.slice(1)}</p>`).join('')}</div>`;
const L = (n, l) => `<div class="vz m-l"><p class="n">${n}</p>${l.map(r => `<div><p><b>${r[0]}</b><span>${r[1]}</span></p><em class="v-pl ${r[3]}">${r[3] === 'on' ? tick : ''}${r[2]}</em></div>`).join('')}</div>`;
const Q = (n, l) => `<div class="vz m-q"><p class="n">${n}</p>${l.map(r => `<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>`;
const SITE = 'Little Italy Pizza &middot; Concept by Cinder';
const PHONES = `<div class="m-ph"><img loading="lazy" src="/media/sites/li-phone.webp" width="780" height="1672" alt="The Little Italy Pizza concept on a phone, with call and order buttons at the bottom"><img loading="lazy" src="/media/sites/rd2-map.webp" width="750" height="1608" alt="The Rueda Tacos concept on a phone, showing where the truck is today"><img loading="lazy" src="/media/sites/rd2-menu.webp" width="750" height="1608" alt="The Rueda Tacos concept on a phone, showing the menu with prices"></div>`;
function pic(v) {
  if (v === 'PH') return frame(PHONES, 'wp-ph');
  if (v.startsWith('IMG:')) { const [, n, a] = v.split(':'); return frame(win(`<img class="m-shot" loading="lazy" src="/media/sites/${n}.webp" width="1440" height="860" alt="${a}">`, SITE)); }
  if (v.startsWith('<figure')) return v; if (v[0] === '<') return frame(win(v)); if (!R[v]) throw Error('no drawing called ' + v); return frame(win(R[v]));
}
function film(slot) {
  const m = FILMS[slot]; if (!m || !m.w) throw Error('no film for ' + slot); const p = m.mobile && m.mobile.w ? m.mobile : null, q = m.v ? '?v=' + m.v : '', label = m.label || 'Example business, sample data.';
  return frame(`<div class="win win-f" style="--ar:${m.w}/${m.h};--n:${(m.w / m.h).toFixed(4)}${p ? `;--arm:${p.w}/${p.h}` : ''}">${slot === 'websites-hero' ? bar('Cinder &middot; Concept website') : bar()}<div class="win-v" data-video-slot="${slot}" data-film data-video-label="${label}"><picture>${p ? `<source media="(max-width:700px)" srcset="/assets/video/${slot}-mobile-cover.webp${q}" width="${p.w}" height="${p.h}">` : ''}<img src="/assets/video/${slot}-cover.webp${q}" width="${m.w}" height="${m.h}" alt="${label}" fetchpriority="high"></picture></div><span class="win-l">0:${String(Math.round(m.d || 12)).padStart(2, '0')} &middot; ${slot === 'websites-hero' ? 'Concept by Cinder' : 'Example business'}</span></div>`, 'wp-f');
}
const arrow = ic.arrow, slug = s => s.toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const strip = s => s.replace(/<[^>]+>/g, '');
const links = l => !l ? '' : `<p class="m-lk">${(Array.isArray(l[0]) ? l : [l]).map(x => `<a href="${x[0]}">${x[1]}</a>`).join('')}</p>`;
const row = r => `<section class="m-r" id="${slug(r[0])}"><h2>${r[1]}</h2><p>${r[2]}</p>${pic(r[3])}${links(r[4])}</section>`;
const note = n => `<section class="m-n" id="why" aria-label="A note from Sam">${n.map(p => `<p>${p}</p>`).join('')}<p class="by">Sam Ward, founder</p></section>`;
const strip3 = s => `<section class="m-s" id="at-a-glance"><h2 class="vh0">At a glance</h2>${s.map(x => `<div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</section>`;
const cmp = c => `<section class="m-c" id="side-by-side"><h2>Side by side</h2><div class="tb" role="table" aria-label="${strip(c[0])} compared with ${strip(c[1])}"><p role="row"><span role="columnheader"></span><b role="columnheader">${c[0]}</b><b role="columnheader">${c[1]}</b></p>${c[2].map(r => `<p role="row"><span role="rowheader">${r[0]}</span><span role="cell" data-l="${strip(c[0])}">${r[1]}</span><strong role="cell" data-l="${strip(c[1])}">${r[2]}</strong></p>`).join('')}</div></section>`;
const faq = l => `<section class="m-f" id="faq"><h2>Questions</h2>${l.map(q => `<details><summary>${q[0]}<i></i></summary><p>${q[1]}</p></details>`).join('')}</section>`;
const cta = (a = 'Book consultation', b) => `<div class="m-cta"><a class="btn b1" href="${CAL}" data-cta>${a}</a>${b ? `<a class="btn b2" href="${b[0]}">${b[1]}</a>` : ''}</div>`;
// a page: head { eye, h1, sub, cta, pic }, then ready-made sections; toc = [[id, name], ...]
function page(name, o) {
  const toc = o.toc.map(x => Array.isArray(x) ? x : [slug(x), x]);
  return { main: `<main id="main" class="pgm p-${name}"><section class="m-h" id="top"><p class="m-e">${o.eye}</p><h1>${o.h1}</h1><p class="m-sub">${o.sub}</p>${o.cta === '' ? '' : o.cta || cta()}${o.pic || ''}</section>${o.body}</main>`, toc };
}
module.exports = { PG, K, R, ROOT, CAL, T, L, Q, win, bar, frame, pic, film, row, note, strip3, cmp, faq, cta, page, slug, strip, ic, icon, tick, arrow, SITE };
