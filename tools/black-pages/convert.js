// Turns the light pages into the black shell. Reads the light originals from git, so it can be run again at any time:
//   NODE_PATH=<modules> node tools/black-pages/convert.js
// needs: postcss postcss-value-parser postcss-selector-parser culori node-html-parser
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const postcss = require('postcss'), vp = require('postcss-value-parser'), sp = require('postcss-selector-parser'), { parse: color, converter } = require('culori'), { parse: html } = require('node-html-parser');
const oklch = converter('oklch'), rgb = converter('rgb');
const ROOT = path.resolve(__dirname, '../..'), SITE = ROOT + '/site', REF = 'b0a3a9eb'; // the live light site
const git = f => execSync(`git -C ${ROOT} show ${REF}:site/${f}`, { maxBuffer: 5e7 }).toString();
const V = '?v=39';
// one hairline: every border and 1px ring that was a shade off sits on rgb(255 255 255/.09), like the rest of the site. Hover states keep their own
const OFF = '(?:rgb\\(255 255 255\\s*/\\s*|rgba\\(255,\\s*255,\\s*255,\\s*)0?\\.(?:07\\d?|08\\d?|09\\d|1|10\\d|11\\d?|16)\\)', HL = 'rgb(255 255 255/.09)';
const hair = t => t.replace(/([^{}]*)\{([^{}]*)\}/g, (m, q, b) => /:(hover|focus)/.test(q) ? m : `${q}{${b.replace(/(^|;)(\s*(?:border[a-z-]*|--[a-z0-9-]*(?:ln|line|hair|hl)[a-z0-9-]*)\s*:)([^;]*)/g, (d, a, k, v) => a + k + v.replace(new RegExp(OFF, 'g'), HL)).replace(/(^|;)(\s*box-shadow\s*:)([^;]*)/g, (d, a, k, v) => a + k + v.replace(new RegExp('(0 0 0 1px )' + OFF, 'g'), '$1' + HL))}}`);
// one label on every booking button
// "Concept" is not a word on /sites/work and /sites/included: a badge says what it shows. Joseph's sentence is his, word for word, and stays
const preview = (n, t) => { if (!/^sites-(work|included)$/.test(n)) return t; let keep = ''; t = t.replace(/<p class="disc">[\s\S]*?<\/p>/, m => { keep = m; return '<!--jo-->'; }).replace(/<!--(?!jo-->)[^>]*concept[\s\S]*?-->/gi, '')
  .replace(/ &middot; Concept(?=<)/g, '').replace(/Concept &middot; /g, '').replace(/(<span class="tagc">)(?:Concept homepage|Concept design|Complimentary concept)(?=<)/g, '$1Homepage').replace(/on the Rueda Tacos concept/g, 'for Rueda Tacos'); if (/concept/i.test(t)) throw Error(n + ' still says concept: ' + t.match(/.{40}concept.{30}/i)[0]); return t.replace('<!--jo-->', keep); };
// the four older /sites pages open with a moving picture too
const OPEN = { 'sites-work': ['work', 'Homepages we designed, each playing its own opening'], 'sites-included': ['website', 'A sample bakery&rsquo;s website: where its leads come from, and what we changed this week', 'Website'], 'sites-pricing': ['siteD', 'A sample dental office&rsquo;s website, looked after week by week', 'Website'], 'sites-how-it-works': ['launch', 'A fifteen-minute call, then a homepage design, then a live website'] };
const opening = (n, t) => { const o = OPEN[n]; if (!o) return t; const fig = `<div class="w op0"><div class="pgm w-sites op1">${require('../macro/kit.js').film(...o).replace('<figure class="wp', '<figure style="--b:url(/backdrops/petal-silver-3.webp);--bm:url(/backdrops/petal-silver-3-phone.webp)" class="wp')}</div></div>`; let i = t.indexOf('</section>', t.indexOf('<main')); if (n === 'sites-work') t = t.replace(/<div class="w fan"[\s\S]*?(?=<\/section>)/, ''); i = t.indexOf('</section>', t.indexOf('<main')); return (t.slice(0, i) + fig + t.slice(i)).replace('<script src="/assets/black.js', '<script src="/assets/stone.js?v=6" defer></script><script src="/assets/black.js'); };
const label = t => t.replace(/(<a\b[^>]*>)Book (?:a|your) (?:free )?(?:consultation|call)(?=\s*<)/g, '$1Book consultation');

/* ---------- colour: every light colour has one dark, monochrome answer, chosen by what it paints ---------- */
const BONE = [250, 250, 250], WARM = [161, 161, 170];
const lerp = (P, x) => { for (let i = 1; i < P.length; i++) if (x >= P[i][0]) { const [a, A] = P[i - 1], [b, B] = P[i], t = (x - b) / (a - b); return A.map((v, k) => Math.round(B[k] + (v - B[k]) * t)); } return P[P.length - 1][1]; };
const PANEL = [[1, [17, 17, 19]], [.975, [17, 17, 19]], [.96, [24, 24, 27]], [.92, [24, 24, 27]], [.85, [39, 39, 42]], [.7, [52, 52, 58]], [.45, [45, 45, 50]], [.3, [39, 39, 42]], [0, [17, 17, 19]]];
const MARK = [[1, [17, 17, 19]], [.975, [24, 24, 27]], [.93, [39, 39, 42]], [.85, [63, 63, 70]], [.7, [113, 113, 122]], [.5, [161, 161, 170]], [.3, [228, 228, 231]], [0, BONE]];
const css = (c, a) => a >= .995 ? '#' + c.map(v => v.toString(16).padStart(2, '0')).join('') : `rgb(${c.join(' ')}/${+a.toFixed(3)})`;
function info(s) { let c; try { c = color(s); } catch (e) { } if (!c) return null; const o = oklch(c), a = c.alpha ?? 1; return { L: o.l, C: o.c || 0, H: o.h || 0, a, sat: (o.c || 0) > .045 }; }
function paint(s, use) {
  const i = info(s); if (!i || i.a === 0 && use !== 'panel' && use !== 'mark' && use !== 'page') return s;
  const { L, a, sat } = i;
  if (use === 'text') {
    if (sat) return css(L > .86 ? WARM : BONE, a < .6 ? .6 : 1);
    if (a < 1) return css(BONE, Math.max(L > .6 ? a * 1.15 : a, .55) > 1 ? 1 : Math.max(a, .55));
    return css(L < .47 || L > .93 ? BONE : L < .62 ? WARM : [113, 113, 122], 1);
  }
  if (use === 'line') {
    if (sat) return `rgb(250 250 250/${L > .85 ? .16 : +(.34 * a).toFixed(2)})`;
    if (L > .985 && a > .5) return '#111113';
    if (L < .45 && a < .5) return `rgb(255 255 255/${+Math.min(.3, Math.max(.07, a * 1.15)).toFixed(3)})`;
    if (L > .5 && a < .5) return `rgb(255 255 255/${+a.toFixed(3)})`;
    return `rgb(255 255 255/${L > .9 ? .08 : L > .8 ? .13 : L > .6 ? .2 : .28})`;
  }
  if (use === 'stroke') { if (!sat && L > .8 && L < .985) return `rgb(255 255 255/.16)`; return paint(s, 'text'); }
  if (use === 'shadow') { if (sat || L < .6) return `rgb(0 0 0/${+Math.min(.7, a * 2.6).toFixed(2)})`; return `rgb(0 0 0/${+(a * .5).toFixed(2)})`; }
  if (use === 'page') return css([0, 0, 0], a);
  // panel and mark
  if (!sat && L < .45 && a < .4) return `rgb(255 255 255/${+(a * 1.2).toFixed(3)})`;
  if (L > .9 && a < .45) return `rgb(255 255 255/${+(a * (a > .2 ? .4 : 1)).toFixed(3)})`;
  if (use === 'mark') { if (sat) return css(L > .86 ? [39, 39, 42] : L > .75 ? [113, 113, 122] : L > .66 ? BONE : L > .5 ? [212, 212, 216] : [161, 161, 170], a); return css(lerp(MARK, L), a); }
  if (sat) return css(L > .86 ? [24, 24, 27] : [39, 39, 42], a);
  return css(lerp(PANEL, L), a);
}
const COLOR = /^(#[0-9a-f]{3,8}|rgba?|hsla?|white|black)$/i, isColor = n => n.type === 'word' ? /^#[0-9a-f]{3,8}$/i.test(n.value) || /^(white|black|red|green|blue|orange)$/i.test(n.value) : n.type === 'function' && /^(rgba?|hsla?)$/i.test(n.value);
const SUF = { text: '', stroke: '', shadow: '', line: '-l', panel: '-p', mark: '-m', page: '-g' };
let VARS = new Set();
function recolor(value, use) {
  if (/^(none|inherit|transparent|currentColor|initial)$/i.test(value)) return value;
  const v = vp(value);
  v.walk(n => {
    if (n.type === 'function' && n.value === 'url') { // little inline icons carry their own colours
      const t = n.nodes[0]; if (t && /^data:image\/svg/.test(t.value)) t.value = t.value.replace(/(stroke|fill)='(%23[0-9a-f]{3,6})'/gi, (m, k, c) => `${k}='%23${k === 'stroke' ? 'fafafa' : '27272a'}'`); return false;
    }
    if (n.type === 'function' && /^(calc|min|max|clamp)$/.test(n.value)) return false; // a number with a colour's name
    if (n.type === 'function' && n.value === 'var') { const k = n.nodes[0]; if (k && VARS.has(k.value) && SUF[use]) k.value += SUF[use]; if (n.nodes[2]) n.nodes.slice(2).forEach(x => { if (isColor(x)) { x.value = paint(vp.stringify(x), use); x.type = 'word'; x.nodes = undefined; } }); return false; }
    if (isColor(n)) { n.value = paint(vp.stringify(n), use); n.type = 'word'; n.nodes = undefined; return false; }
  });
  return v.toString();
}
function shadow(value) {
  if (value === 'none' || /^var\(/.test(value)) return value;
  return postcss.list.comma(value).map(l => { const len = (l.replace(/(rgba?|hsla?)\([^)]*\)|#[0-9a-f]{3,8}/gi, '').match(/-?[\d.]+(px|em|rem)?(?=\s|$)/g) || []).map(parseFloat); const ring = len.length >= 3 ? Math.abs(len[2]) <= 0 : true; return recolor(l, ring ? 'line' : 'shadow'); }).join(',');
}
const useOf = (prop, ctx) => /^(color|caret-color|text-decoration(-color)?|-webkit-text-fill-color|-webkit-text-stroke(-color)?)$/.test(prop) ? 'text' : /^(border|outline|column-rule)/.test(prop) ? 'line' : prop === 'stroke' ? 'stroke' : prop === 'fill' ? (ctx.svgText ? 'text' : ctx.label ? 'panel' : 'mark') : /^background(-color|-image)?$/.test(prop) ? ctx.bg : null;
function decl(prop, value, ctx) { if (/^(box-shadow|text-shadow)$/.test(prop)) return shadow(value); const u = useOf(prop, ctx); return u ? recolor(value, u) : value; }

/* ---------- stylesheet: keep what the page uses, scope it to <main>, move the breakpoints by the side menu ---------- */
const sheets = {};
const sheet = f => sheets[f] ||= postcss.parse(git('assets/' + f));
const plain = s => { try { return sp(r => { r.walkPseudos(p => { if (/^:(is|where|not|has)$/.test(p.value)) return; p.remove(); }); }).processSync(s).replace(/\s+/g, ' ').trim(); } catch (e) { return ''; } };
function build(files, inline, dom, words, name) {
  const root = postcss.root(); files.forEach(f => sheet(f).each(n => { root.append(n.clone()); })); inline.forEach(s => root.append(postcss.parse(s)));
  const main = dom.querySelector('main'), used = new Set(words), out = postcss.root(), cache = {};
  root.walkDecls(/^--/, d => { if (/#[0-9a-f]{3,8}\b|rgba?\(/i.test(d.value) && !/gradient|url|\dpx/.test(d.value)) VARS.add(d.prop); });
  function match(s) { if (s in cache) return cache[s]; let r = []; try { r = s ? main.querySelectorAll(s) : []; } catch (e) { } return cache[s] = r; }
  function context(sel) {
    let els = [], pseudo = /::(before|after)/.test(sel);
    const s = plain(sel).replace(/^(body|html)( main)? /, ''); els = match(s);
    if (!els.length) { const t = s.replace(/\.(on|sel|lit|in|cur|run|live|sp-live|play|go|act|open|done|was)(?![\w-])/g, ''); if (t !== s) els = match(t); }
    const n = els[0], tag = n && n.rawTagName;
    if (/^\s*(body|html|main)\s*$/.test(plain(sel)) || els.length && els.every(e => e.rawTagName === 'section' || e.parentNode && e.parentNode.rawTagName === 'section' && /(^| )w( |$)/.test(e.getAttribute('class') || ''))) return { bg: 'page' };
    const text = els.some(e => e.text.trim() || e.querySelector && e.querySelector('svg,img'));
    if (/^(rect|circle|path)$/.test(tag || '') && els.some(e => e.parentNode.querySelector && e.parentNode.rawTagName === 'g' && e.parentNode.childNodes.length < 6 && e.parentNode.querySelector('text'))) return { bg: 'panel', label: true };
    return { bg: pseudo ? 'mark' : !els.length || text ? 'panel' : 'mark', svgText: tag === 'text' || tag === 'tspan' };
  }
  function keep(sel) { let ok = true; try { sp(r => r.walkClasses(c => { let p = c.parent; while (p) { if (p.type === 'pseudo' && p.value === ':not') return; p = p.parent; } if (!used.has(c.value)) ok = false; })).processSync(sel); sp(r => r.walkIds(c => { if (!used.has(c.value)) ok = false; })).processSync(sel); } catch (e) { } return ok; }
  const scope = s => {
    s = s.trim(); if (/^(::view-transition|:root|html|body)/.test(s)) { if (/^::/.test(s)) return null; s = s.replace(/^(:root|html|body)(?![\w-])/, 'main').replace(/^main\s*>?\s*(body|main)(?![\w-])/, 'main'); return s; }
    if (/(^|[\s>])main(?![\w-])/.test(s)) return s;
    return ':where(main) ' + s;
  };
  // The page is narrower than the window by the side menu. Wide breakpoints move with it.
  const move = (p, by) => p.replace(/(max|min)-width:\s*(\d+)px/g, (m, k, n) => +n >= 944 && +n < 1600 ? `${k}-width:${+n + by}px` : m), wide = p => /(max|min)-width:\s*(9[4-9]\d|1[0-5]\d\d)px/.test(p);
  const shift = p => p.split(',').map(q => wide(q) ? move(q.trim(), 236) : q.trim()).join(',');
  const frames = new Set();
  function rule(n, into) {
    const sels = n.selectors.filter(keep).filter(s => !/^(body|html)?\s*\.?(top|nav|fo|mnu|drw|skip)(?![\w-])/.test(s)); if (!sels.length) return;
    const groups = {}; sels.forEach(s => { const c = context(s); (groups[c.bg + (c.svgText ? 't' : '')] ||= { c, s: [] }).s.push(s); });
    Object.values(groups).forEach(g => {
      const ss = g.s.map(scope).filter(Boolean); if (!ss.length) return; const r = postcss.rule({ selectors: ss });
      n.each(d => {
        if (d.type !== 'decl') return; let { prop, value } = d;
        if (VARS.has(prop)) { for (const [u, x] of [['text', ''], ['line', '-l'], ['panel', '-p'], ['mark', '-m'], ['page', '-g']]) r.append({ prop: prop + x, value: recolor(value, u) }); return; }
        if (prop.startsWith('--')) { value = /inset|\d+px.*(rgba?|#)/.test(value) ? shadow(value) : /gradient/.test(value) ? recolor(value, g.c.bg) : value; }
        else value = decl(prop, value, g.c);
        if (/^animation(-name)?$/.test(prop)) value.split(/[\s,]+/).forEach(w => frames.add(w));
        if (prop === 'color-scheme') value = 'dark';
        if (/^font/.test(prop)) value = value.replace(/("?(Instrument Serif|Newsreader|Tiempos[^",]*|Source Serif[^",]*|Playfair[^",]*)"?\s*,\s*)+/gi, '"Newsreader Cinder",').replace(/"InterDisplay",\s*/g, '');
        value = value.replace(/\b100vw\b/g, value.trim() === '100vw' ? 'calc(100vw - var(--sdw) - var(--rr,0px))' : '(100vw - var(--sdw) - var(--rr,0px))');
        r.append({ prop, value, important: d.important });
      });
      // a card catches light on its top edge
      if (r.nodes?.length) { const g = k => r.nodes.filter(d => d.prop === k).pop(), bg = g('background') || g('background-color'), rad = g('border-radius'), sh = g('box-shadow'), bd = g('border');
        if (bg && /^#(11|12|14|15|16|18)[0-9a-f]{4}$/.test(bg.value) && rad && parseFloat(rad.value) >= 10 && !/999|50%/.test(rad.value)) { if (sh && sh.value !== 'none' && !/inset/.test(sh.value) && !/var\(/.test(sh.value)) sh.value += ',inset 0 1px rgb(255 255 255/.08)'; else if (!sh && bd && !/^(0|none)/.test(bd.value)) r.append({ prop: 'box-shadow', value: 'inset 0 1px rgb(255 255 255/.08)' }); }
        into.append(r); }
    });
  }
  const walk = (from, into) => from.each(n => {
    if (n.type === 'rule') rule(n, into);
    else if (n.type === 'atrule') {
      if (n.name === 'keyframes') { const k = n.clone(); k.walkDecls(d => { d.value = decl(d.prop, d.value, { bg: 'panel' }); }); into.append(k); }
      else if (/^(media|supports|container|layer)$/.test(n.name) && n.nodes) { const a = postcss.atRule({ name: n.name, params: n.name === 'media' ? shift(n.params) : n.params, nodes: [] }); walk(n, a); if (a.nodes.length) into.append(a); }
      else if (n.name === 'property') { const k = n.clone(); k.walkDecls('initial-value', d => { d.value = recolor(d.value, 'text'); }); into.append(k); }
      else if (n.name === 'font-face') { if (/Tiempos|Source|Serif/i.test(n.toString()) && !/url\((")?http/.test(n.toString())) into.append(n.clone()); }
    }
  });
  walk(root, out); out.walkAtRules('keyframes', k => { if (!frames.has(k.params)) k.remove(); });
  let t = out.toString().replace(/\s*\n\s*/g, '').replace(/;\s*}/g, '}').replace(/\/\*.*?\*\//g, '');
  fs.mkdirSync(SITE + '/assets/p', { recursive: true }); fs.writeFileSync(`${SITE}/assets/p/${name}.css`, hair(t)); return t.length;
}

/* ---------- pages ---------- */
const MAC = require('../macro/shell.js'), BUILT = require('../macro/build.js').names; // the shell, and the pages tools/macro makes
const FOOT = MAC.foot;
// "On this page" is read from the page's own headlines
function toc(main) {
  const l = []; let n = 0;
  main = main.replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/g, (m, a, x) => { const t = x.replace(/<span[\s\S]*$/, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().replace(/[.:]$/, ''); if (!t || /vh0|sr-only/.test(a)) return m; const id = (a.match(/\bid="([^"]+)"/) || [])[1] || 'part-' + ++n; if (l.length < 12) l.push([id, t.length > 44 ? t.slice(0, 40).replace(/\s\S*$/, '') + '&hellip;' : t]); return /\bid="/.test(a) ? m : `<h2${a} id="${id}">${x}</h2>`; });
  return [main, l];
}
const SVGA = /\s(fill|stroke|stop-color)="(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)|white|black|var\([^)]*\))"/g;
function inlineColors(h) {
  h = h.replace(/<(text|tspan)\b[^>]*>/g, m => m.replace(/\sfill="([^"]+)"/g, (x, v) => ` fill="${recolor(v, 'text')}"`).replace(/ fill="/, ' data-xf fill="'));
  h = h.replace(/<(?!text|tspan)[a-z][^>]*>/gi, m => m.replace(SVGA, (x, k, v) => ` ${k}="${recolor(v, k === 'stroke' ? 'stroke' : 'mark')}"`)).replace(/ data-xf/g, '');
  return h.replace(/<([a-z][a-z0-9]*)\b([^>]*?)\sstyle="([^"]*)"([^>]*)>(?=(\s*<)?)/gi, (m, tag, a, st, b, empty) => {
    const o = postcss.parse(st.replace(/&quot;/g, "'")), add = []; const bg = empty && /^(i|u|s|em|span|div)$/i.test(tag) ? 'mark' : 'panel';
    o.walkDecls(d => { if (VARS.has(d.prop)) { const v = d.value; d.value = recolor(v, 'text'); for (const [u, x] of [['line', '-l'], ['panel', '-p'], ['mark', '-m'], ['page', '-g']]) add.push(`${d.prop}${x}:${recolor(v, u)}`); } else d.value = decl(d.prop, d.value, { bg, svgText: /text|tspan/.test(tag) }); });
    return `<${tag}${a} style="${[o.toString().replace(/"/g, "'"), ...add].join(';')}"${b}>`;
  });
}
const jsWords = ['light.js', 'sites.js', 'sites-mp.js', 'sites-x.js'].map(f => git('assets/' + f)).join(' ') + git('book.js') + git('audit.js');
const PATCH = require('./pages.js');
function page(f) {
  let h = git(f); const url = '/' + f.replace(/\.html$/, '').replace(/(^|\/)index$/, ''), sites = f.startsWith('sites/'), name = sites ? 'sites-' + path.basename(f, '.html') : path.basename(f, '.html');
  const files = [...h.matchAll(/href="\/?(?:assets\/)?([\w-]+\.css)[^"]*"/g)].map(m => m[1]).filter(x => x !== 'motion.css' && x !== 'css2');
  const inline = [...h.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]);
  let main = h.slice(h.indexOf('<main'), h.indexOf('</main>') + 7).replace(/<style[^>]*>[\s\S]*?<\/style>/g, '');
  const tail = h.slice(h.indexOf('</footer>') + 9).replace(/<a id="stickybook"[\s\S]*?<\/a>/, '').replace(/<\/body>[\s\S]*/, '');
  let scripts = [...tail.matchAll(/<script[\s\S]*?<\/script>/g)].map(m => m[0]).filter(s => !/autoplay\.js|cinder-chat|cinder-offer|\/t\.js/.test(s));
  if (!sites && PATCH.fresh(name)) scripts = [];
  VARS = new Set(); const ctx = { url, name, sites, f };
  main = PATCH.before(main, ctx); 
  const dom = html(main), words = new Set((main + scripts.join(' ') + jsWords).match(/[\w-]+/g));
  const size = build(files, inline, dom, words, name);
  // colours first, but never inside scripts or JSON played by the demos
  main = main.split(/(<script[\s\S]*?<\/script>)/).map(p => p.startsWith('<script') ? PATCH.script(p, recolor) : inlineColors(p)).join('');
  main = PATCH.after(main, ctx).replace('<main id="main"', `<main id="main" class="sb${sites ? ' st' : ''} p-${name}"`);
  let head = h.slice(0, h.indexOf('<body')).replace(/<style[^>]*>[\s\S]*?<\/style>/g, '').replace(/<link[^>]*(fonts\.googleapis|fonts\.gstatic|rel="stylesheet"|as="font"|as="style")[^>]*>\s*/g, '').replace(/<noscript>\s*<\/noscript>/g, '').replace(/<meta name="(theme-color|color-scheme)"[^>]*>/g, '');
  head = head.replace('</head>', `<meta name="theme-color" content="#000000"><link rel="preload" href="/assets/fonts/InterVariable-latin.woff2?v=3" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/Geist-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/black.css?v=35"><link rel="stylesheet" href="/assets/p/${name}.css${V}"><link rel="stylesheet" href="/assets/sub.css${V}">${/class="fx /.test(main) ? `<link rel="stylesheet" href="/assets/build.css${V}">` : ""}${/class="fx /.test(main) ? `<link rel="stylesheet" href="/assets/pages.css${V}"><link rel="stylesheet" href="/assets/heroes.css${V}"><link rel="stylesheet" href="/assets/surfaces.css${V}"><link rel="stylesheet" href="/assets/diagrams.css${V}">` : ""}${/class="vz /.test(main) ? `<link rel="stylesheet" href="/assets/visuals.css${V}">` : ""}${/class="(fx[^"]* cx|xqa-one|aud-ex|[^"]* cx-s)/.test(main) ? `<link rel="stylesheet" href="/assets/company.css${V}">` : ""}<link rel="stylesheet" href="/assets/craft.css?v=10"><link rel="stylesheet" href="/assets/stone.css?v=6"><link rel="stylesheet" href="/assets/cc.css?v=6"></head>`);
  head = head.replace(/<html([^>]*)>/, '<html lang="en">');
  head = PATCH.head(head, ctx).replace(/\/assets\/favicon\.svg/g, '/icon/favicon.svg?v=2').replace('/favicon.ico"', '/favicon.ico?v=2"').replace('/icon/apple-touch-icon.png"', '/icon/apple-touch-icon.png?v=2"').replace(/\/og\.jpg"/g, '/og.jpg?v=2"');
  main = PATCH.logo(main); scripts = scripts.map(PATCH.logo);
  if (name === 'sites-how-it-works') { const i = main.indexOf('sl-f'), a = main.lastIndexOf('<section', i), z = main.indexOf('</section>', i) + 10; if (i > 0) main = main.slice(0, a) + main.slice(z); }
  const [main2, l] = toc(main); main = main2; const out = `${head}<body class="old">${MAC.shell(url, l)}${main}${FOOT}${scripts.map(s => PATCH.script(s, recolor)).join('')}<script src="/assets/black.js?v=38" defer></script><script src="/assets/cinder-ask.js?v=3" defer></script><script src="/assets/demo.js?v=2" defer></script>${/data-video-slot/.test(main) ? '<script src="/assets/media-stage.js?v=9" defer></script>' : ''}${/class="fx /.test(main) ? `<script src="/assets/build.js${V}" defer></script>` : ""}<script src="/t.js" defer></script><script src="/assets/cinder-offer.js?v=19" defer></script></body></html>\n`;
  fs.writeFileSync(`${SITE}/${f}`, preview(name, opening(name, label(PATCH.say(out))))); return [name, size, out.length];
}
require('../macro/build.js').run();
const list = execSync(`git -C ${ROOT} ls-tree -r --name-only ${REF} site`).toString().split('\n').map(x => x.slice(5)).filter(x => /^(sites\/)?[a-z0-9-]+\.html$/.test(x) && !/^(index|patterns)\.html$/.test(x) && !BUILT.includes(x.replace(/\.html$/, '')));
const only = process.argv.slice(2); let tot = 0; for (const f of list) { if (only.length && !only.includes(f)) continue; const r = page(f); tot += r[1]; if (only.length) console.log(r.join(' ')); } console.log(list.length, 'pages, css', (tot / 1024 | 0) + ' KB in all');
