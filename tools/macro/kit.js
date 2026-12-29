// The page system: one shell, one stone backdrop, one dark window. page() puts a page together; the words live in build-pages.js, pages.js and home.js.
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..');
const PG = require('../black-pages/flagships.js'), K = PG.KIT, ic = K.ic, icon = K.icon, tick = ic.tick;
const CAL = 'https://cal.com/audit-call/15min', BOOK = 'Book your free 15-minute consultation';
const R = require('../black-pages/registry.js'); // every drawing by name
const FILMS = JSON.parse(fs.readFileSync(ROOT + '/site/assets/video/manifest.json')).slots;
let VIEW = 'Overview'; const view = t => { VIEW = t; }; // the title in a plain window: the name of the section it sits in
const bar = (t = VIEW) => `<p class="win-b"><i></i><i></i><i></i><span>${t}</span></p>`;
const win = (x, t, c = '') => `<div class="win${c ? ' ' + c : ''}">${bar(t)}<div class="win-c">${x}</div></div>`;
const frame = (x, c = '') => `<figure class="wp${c ? ' ' + c : ''}">${x}</figure>`;
/* the three everyday pictures: a text thread, a list, a sheet of settings */
const T = (n, l) => `<div class="vz m-t"><p class="n">${n}</p>${l.map(x => x[0] === '#' ? `<p class="d">${x.slice(1)}</p>` : `<p class="ms${x[0] === '>' ? ' z-me' : ''}">${x.slice(1)}</p>`).join('')}</div>`;
const L = (n, l) => `<div class="vz m-l"><p class="n">${n}</p>${l.map(r => `<div><p><b>${r[0]}</b><span>${r[1]}</span></p><em class="v-pl ${r[3]}">${r[3] === 'on' ? tick : ''}${r[2]}</em></div>`).join('')}</div>`;
const Q = (n, l) => `<div class="vz m-q"><p class="n">${n}</p>${l.map(r => `<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>`;
const CC = require('./screens.js'), CK = require('./cc.js');
function pic(v) {
  if (/^(tl|sx|tk|qa|pp|pl|cv|rg|ti|ak|wk|du|gt|yr):/.test(v)) { const a = require('./pix.js')[v]; if (!a) throw Error('no picture ' + v); return a; }
  if (v.startsWith('wfd:')) { const a = require('./wf.js')[v.slice(4)]; if (!a) throw Error('no workflow ' + v); return a.replace('class="wfw', 'class="wfw dk'); }
  if (v.startsWith('wf:')) { const a = require('./wf.js')[v.slice(3)]; if (!a) throw Error('no workflow ' + v); return a; }
  if (v.startsWith('art:')) { const a = require('./art.js')[v.slice(4)]; if (!a) throw Error('no picture ' + v); return a; }
  if (v.startsWith('cc:')) { const x = CC[v.slice(3)]; if (!x) throw Error('no screen ' + v); return frame(x); } if (v.startsWith('<div class="cc')) return frame(v);
  if (v.startsWith('<figure') || /^<ol class="(tl|px)/.test(v)) return v; if (v[0] === '<') return frame(win(v)); if (!R[v]) throw Error('no drawing called ' + v); return frame(win(R[v]));
}
/* the picture at the top of a build page: its own screen, with a quiet way to the short demo in the title bar */
function demo(name, slot, label) {
  const m = FILMS[slot]; if (!CC[name]) throw Error('no screen ' + name); const x = film(name, label, { old: 1 });
  return (m && slot !== 'local-search' && slot !== 'websites-hero' ? x.replace('<!--demo-->', `<button type="button" class="dm" data-demo="${slot}${m.v ? '?v=' + m.v : ''}"${m.mobile && m.mobile.w ? ' data-m' : ''}>${CK.ph('play', 1)}Watch demo</button>`) : x);
}
/* the moving picture at the top of a page. One file name per page and size in /media/hero: save a recorded film under the same names and it takes its place. No motion wanted: the picture stays still. */
const FV = 13, SIZES = fs.existsSync(__dirname + '/../hero/sizes.json') ? JSON.parse(fs.readFileSync(__dirname + '/../hero/sizes.json')) : {}, HC = () => require('../hero/clips.js');
const video = (clip, label) => { const [d, p] = ['desktop', 'phone'].map(k => SIZES[`${clip}-${k}`] || (k === 'desktop' ? [888, 560] : [354, 440])), f = k => `/media/hero/${clip}-${k}`; // one player, not two: the phone's file and still are put on it before anything is asked for
  return `<video class="mvf" autoplay muted loop playsinline width="${d[0]}" height="${d[1]}" data-pw="${p[0]}" data-ph="${p[1]}" poster="${f('desktop')}.webp?v=${FV}" data-pp="${f('phone')}.webp?v=${FV}" aria-label="${label}"><source src="${f('phone')}.mp4?v=${FV}" type="video/mp4" media="(prefers-reduced-motion:no-preference) and (max-width:760px)"><source src="${f('desktop')}.mp4?v=${FV}" type="video/mp4" media="(prefers-reduced-motion:no-preference)"></video><script>(function(v){if(matchMedia("(max-width:760px)").matches){v.poster=v.dataset.pp;v.width=v.dataset.pw;v.height=v.dataset.ph}})(document.currentScript.previousElementSibling)</script>`; };
/* clip: its name in tools/hero. Full clips fill the card. The others play inside a real window, under its real title bar */
const VO = JSON.parse(fs.readFileSync(__dirname + '/../hero/voice/manifest.json')), esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
/* one 16:9 film for every screen, phones too. A CRM film (tools/hero/crm): plays by itself without sound; the player in stone.js adds play, the scrubber and "Watch with sound". A stand-in voice only shows up in a preview build (PREVIEW_VOICE=1), and check.js stops it from going live */
function crm(clip, label) {
  const m0 = VO[clip], out = t => (m0.cut || []).reduce((n, [a, b]) => n - (t >= b ? b - a - .25 : t > a ? (t - a) * (1 - .25 / (b - a)) : 0), t), m = { ...m0, length: out(m0.length), beats: m0.beats.map(b => ({ ...b, start: out(b.start) })) }, f = k => `/media/film/${clip}-${k}`, has = k => fs.existsSync(`${ROOT}/site${f(k)}.mp4`), snd = m.ready || process.env.PREVIEW_VOICE, words = m.beats.map(b => b.say).join(' ');
  return `<figure class="wp wp-v wp-f"${snd ? ` data-voice="${m.voice}"` : ''} data-says="${esc(m.beats.map(b => b.pill).join('|'))}" data-marks="${m.beats.slice(1).map(b => (b.start / m.length * 100).toFixed(2)).join()}">${CK.MW}<video class="fpv" muted loop playsinline preload="none" width="1920" height="1080" poster="${f('desktop')}.webp?v=${clip === 'pricing' ? FV + 2 : FV}" aria-label="${label}. ${esc(words)}">${has('desktop') ? `<source src="${f('desktop')}.mp4?v=${clip === 'pricing' ? FV + 2 : FV}" type="video/mp4">` : ''}</video></figure>`;
}
function film(clip, label, bar0) {
  if (VO[clip] && !bar0?.old) return crm(clip, label);
  const { CLIPS, load, FULL, WHOLE } = HC(), v = video(clip, label); if (FULL.includes(clip)) return `<figure class="wp wp-v">${CK.MW}${v}</figure>`; if (WHOLE.includes(clip)) return frame(`<div class="cc cc-v">${CK.MW}${v}</div>`);
  const h = (load()[clip] || '').trim(); if (!h) throw Error('no clip ' + clip); if (h.startsWith('<div class="win')) return frame(`<div class="win">${bar(bar0)}<div class="win-v">${v}</div></div>`);
  return frame(h.slice(0, h.indexOf('<div class="cc-m">')).replace(/^<div class="cc( hx)?/, '<div class="cc cc-v') + v + '</div>');
}
const arrow = ic.arrow, slug = s => s.toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const strip = s => s.replace(/<[^>]+>/g, '');
const ARROW = '<svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg>';
/* the action row under a window: where to read more about what it shows */
const low = t => /^[A-Z][a-z]/.test(t) && !/^(Google|Facebook|Instagram|Cinder|Custom AI)/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
const act = (href, name, plain) => `<p class="m-ac"><a href="${href}"><span>${plain ? name : 'Learn about ' + low(name)}</span>${ARROW}</a></p>`;
const links = l => !l ? '' : `<p class="m-ac">${(Array.isArray(l[0]) ? l : [l]).map((x, i) => `<a href="${x[0]}"><span>${i ? x[1] : 'Learn about ' + low(x[1])}</span>${ARROW}</a>`).join('')}</p>`;
const row = r => (view(r[0]), `<section class="m-r" id="${slug(r[0])}"><h2>${r[1]}</h2><p>${r[2]}</p>${pic(r[3])}${links(r[4])}</section>`);
const note = n => `<section class="m-n" id="why" aria-label="A note from Sam">${n.map(p => `<p>${p}</p>`).join('')}<p class="by">Sam Ward, founder</p></section>`;
const strip3 = (s, id = 'at-a-glance', t = 'At a glance', vis) => `<section class="m-s${vis ? ' m-s1' : ''}" id="${id}"><h2${vis ? '' : ' class="vh0"'}>${t}</h2>${s.map(x => `<div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</section>`;
const cmp = (c, id = 'side-by-side', t = 'Side by side', sub = '') => `<section class="m-c" id="${id}"><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}<div class="tb" role="table" aria-label="${strip(c[0])} compared with ${strip(c[1])}"><p role="row"><span role="columnheader"></span><b role="columnheader">${c[0]}</b><b role="columnheader">${c[1]}</b></p>${c[2].map(r => `<p role="row"><span role="rowheader">${r[0]}</span><span role="cell" data-l="${strip(c[0])}">${r[1]}</span><strong role="cell" data-l="${strip(c[1])}">${r[2]}</strong></p>`).join('')}</div></section>`;
/* how the homepage and the main pages end */
const close = () => `<section class="m-b" id="book"><h2>Find out where jobs are slipping through.</h2><p>Fifteen minutes with Sam. It&rsquo;s free, and you keep the plan either way.</p><div class="m-cta"><a class="btn bk0" href="${CAL}" data-cta data-track="Closing">${BOOK}</a></div></section>`;
const faq = l => `<section class="m-f" id="faq"><h2>Questions</h2>${l.map(q => `<details><summary>${q[0]}<i></i></summary><p>${q[1]}</p></details>`).join('')}</section>`;
const cta = (a = BOOK, b) => `<div class="m-cta"><a class="btn b1" href="${CAL}" data-cta>${a}</a>${b ? `<a class="btn b2" href="${b[0]}">${b[1]}</a>` : ''}</div>`;
/* the founder video under the big window. The address lives in site/config.js. Empty: the section stays hidden (a preview or localhost shows it with ?vsl=test) */
const vsl = (key, poster, title) => `</section><section class="fdv" id="video" hidden data-vsl="${key}" data-poster="${poster}"><div class="fdv-b"><button type="button" class="fdv-p"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg></i>${title}<span>With Sam Ward, founder</span></button></div>`;
/* a row whose window folds away on phones */
const spec = (r, s) => row(r).replace(/(<figure class="wp[\s\S]*<\/figure>)/, `<details class="sx" open><summary>${s}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6.2 4 4 4-4"/></svg></summary>$1</details>`);
// a page: head { eye, h1, sub, cta, pic }, then ready-made sections; toc = [[id, name], ...]
function page(name, o) {
  const toc = o.toc.map(x => Array.isArray(x) ? x : [slug(x), x]);
  return { main: `<main id="main" class="pgm p-${name}${o.wall ? ' w-' + o.wall : ''}">${o.top || ''}<section class="m-h" id="top">${o.eye ? `<p class="m-e">${o.eye}</p>` : ''}<h1>${o.h1}</h1><p class="m-sub">${o.sub}</p>${o.cta === '' ? '' : o.cta || cta()}${o.pic || ''}</section>${o.body}</main>`, toc };
}
module.exports = { act, ARROW,  BOOK, vsl, spec, film, CC, CK, view, PG, K, R, ROOT, CAL, T, L, Q, win, bar, frame, pic, demo, row, note, strip3, cmp, faq, cta, close, page, slug, strip, ic, icon, tick, arrow };
