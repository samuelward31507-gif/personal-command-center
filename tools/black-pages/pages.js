// What the machine cannot decide: the parts every page shares, and small per-page fixes.
const fs = require('fs'), path = require('path');
const HOME = fs.readFileSync(path.resolve(__dirname, '../../site/index.html'), 'utf8');
const cut = (a, b) => { const i = HOME.indexOf(a); return HOME.slice(i, HOME.indexOf(b, i) + b.length); };
const CLOSE = cut('<section class="ld s-cl"', '</section>').replace('class="bd"', 'class="sc-d"').replace('class="cl"', 'class="sc-b"');
const PIL = require('./pillars.js');
const GROUP = {}; PIL.P.forEach(p => p.items.forEach(x => { GROUP[x[0]] = p.short; }));
const MARK = /(<svg\b[^>]*?) viewBox="215\.26 155\.35 681\.30 681\.30"([^>]*)>[\s\S]*?<\/svg>/g;
const stage = x => `<div class="w ak-hcb">${x}</div>`, CTA = m => m.match(/<div class="cta[\s\S]*?<\/div>/)[0];
const first = (m, f) => { const i = m.indexOf('<section'), j = m.indexOf('</section>') + 10; return m.slice(0, i) + f(m.slice(i, j)) + m.slice(j); };
const words = h => { const i = h.indexOf('<div class="ak-hct">'); return h.slice(i, h.indexOf('</div>', h.indexOf('class="cta', i)) + 6) + '</div>'; };
const ledger = (rows, note) => `<div class="lg" aria-hidden="true">${rows.map(r => `<div><i>${r[0]}</i><b>${r[1]}</b>${r[2] ? `<span>${r[2]}</span>` : ''}</div>`).join('')}</div>${note ? `<p class="lg-n">${note}</p>` : ''}`;
// heroes that had no window of their own: words on the left, the page's own proof on the right
const HERO = {
  day: h => { return null; },
  estimates: h => { const i = h.indexOf('<div class="ak-pl xe-pa"'), card = h.slice(i, h.indexOf('</section>')).replace(/(<\/div>\s*){2}$/, ''); return `<section class="ak-hc xe-h"><div class="w ak-hci">${words(h)}</div>${stage(card)}</section>`; },
  invoicing: h => { const i = h.indexOf('<div class="xi-fc'), j = h.indexOf('<div class="ak-hct">'), note = h.match(/<p class="xi-ex">([^<]*)<\/p>/)[1]; return `<section class="ak-hc xi-h"><div class="w ak-hci">${words(h)}</div>${stage(`<div class="xi-gd">${h.slice(i, j)}</div><p class="lg-n">${note}</p>`)}</section>`; },
  'website-chat': h => { const q = h.match(/<div class="xw-sc"[\s\S]*?<\/div>/)[0].replace(/ style="left[^"]*"/g, ''); return `<section class="ak-hc xw-h"><div class="w ak-hci">${words(h)}</div>${stage(q)}</section>`; },
  story: h => `<section class="ak-hc xst-h"><div class="w ak-hci"><div class="ak-hct">${h.match(/<div class="w xst-hi">([\s\S]*?)<\/div>/)[1]}</div></div>${stage(ledger([['01', 'The story'], ['02', 'The approach'], ['03', 'The builds']]))}</section>`,
  'whats-new': h => { const st = [...h.matchAll(/<div><b>([^<]*)<\/b><span>([^<]*)<\/span><\/div>/g)]; return `<section class="ak-hc xwn-h"><div class="w ak-hci"><div class="ak-hct">${h.match(/<div class="w xwn-hi">([\s\S]*?)<div class="xwn-hs">/)[1]}</div></div>${stage(`<div class="lg big">${st.map(x => `<div><b>${x[1]}</b><span>${x[2]}</span></div>`).join('')}</div>`)}</section>`; },
  questions: h => { const a = h.indexOf('<label'), b = h.indexOf('</section>'); return `<section class="ak-hc xqa-h"><div class="w ak-hci"><div class="ak-hct">${h.slice(h.indexOf('xqa-hi">') + 8, a)}</div></div>${stage('<div class="xqa-st">' + h.slice(a, b).replace(/<\/div>\s*$/, '') + '</div>')}</section>`; },
};
// the pages with a design of their own
const FLAG = require('./flagships.js');
const SAY = 'Websites have set packages. Everything else is quoted for what you need.';
// the call is a free 15-minute consultation, everywhere
const WORDS = [["Every build Cinder makes for service businesses, in eight parts of the business.","Every build Cinder makes, for any business, in four parts: online presence, marketing, sales and operations."],
  ["We audit service businesses, then build what fixes them.","We find what&rsquo;s costing your business, then build what fixes it."],
  ["How the audit works","How the consultation works"],
  ["What does the audit cost?","What does the consultation cost?"],
  ["What happens in the audit?","What happens on the consultation?"],
  ["Cinder Revenue Company audits service businesses, then fixes what&rsquo;s costing them jobs.","Cinder Revenue Company finds what&rsquo;s costing service businesses jobs, then fixes it."],
  ["Cinder Revenue Company audits service businesses, then fixes what is costing them jobs.","Cinder Revenue Company finds what is costing service businesses jobs, then fixes it."],
  ["The audit finds each of these","The consultation finds each of these"],
  ["The audit is free either way.","The consultation is free either way."],
  ["Audit first.","Consultation first."],
  ["Run my audit","Check my site"],
  ["the person who does the audit","the person who takes your call"],
  ["From the audit to a tool in your app.","From a free call to a tool in your app."],
  ["The audit finds something","The consultation finds something"],
  ["You don&rsquo;t pick from this list. Your audit does.","You don&rsquo;t pick from this list. Your consultation does."],
  [">One audit<",">One consultation<"],
  ["The audit finds what to fix first.","The consultation finds what to fix first."],
  ["A full audit of your business, free.","A free 15-minute consultation for your business."],
  ["Audit findings","What we found"],
  ["scoped after the audit","scoped after the consultation"],
  ["The audit shows which makes sense for you.","The consultation shows which makes sense for you."],
  ["Ask on your audit call.","Ask on your consultation."],
  ["Found in the audit:","Found on the call:"],
  ["Audit notes","Call notes"],
  ["Is the audit really free?","Is the consultation really free?"],
  ["Do I have to buy anything after the audit?","Do I have to buy anything after the consultation?"],
  ["Maybe not. The audit will say.","Maybe not. The consultation will say."],
  ["We build what the audit calls for","We build what the consultation shows you need"],
  ["From the audit to a site that books.","From a free call to a site that books."],
  ["We write it from the audit and a short call.","We write it from your consultation and a short call."],
  ["The audit will show where it","The consultation will show where it"],
  ["what your audit calls for","what your consultation shows you need"],
  [">The audit<",">The consultation<"]];
// any business, any size, any niche. Runs last, on the finished page.
const ANY = [
  ['Built for businesses that quote jobs.', 'Built for any business.'],
  ['For owner-run service businesses that sell estimates and quotes. The leaks look the same in every one: missed calls, slow replies, quotes nobody chases.', 'Any size, any niche. The leaks look alike whatever you sell: missed calls and messages, slow replies, quiet quotes and busywork done by hand.'],
  ['For owner-run service businesses that sell estimates and quotes. It works for any business that quotes jobs.', 'Done-for-you systems for any business, any size, any niche. We build it, test it and maintain it for you.'],
  ['If you quote before you work, it fits.', 'If people contact your business, it fits.'], ['None of it depends on what you install or fix.', 'None of it depends on what you sell.'],
  ['You quote before you work.', 'People ask before they buy.'], ['An estimate or a proposal comes before the job.', 'A price, a table, an opening or a time.'],
  ['Invoices go out after the job.', 'Invoices go out late.'], ['Sometimes days after.', 'Sometimes days after the work is done.'],
  ['From the site visit to a signed quote.', 'One example: from a site visit to a signed quote.'],
  ['One system, whatever you install or fix.', 'One system, whatever you sell.'], ['If you quote jobs, it fits.', 'Any size, any niche. Fifteen minutes will tell you.'],
  ['finds what&rsquo;s costing service businesses jobs, then fixes it.', 'finds what&rsquo;s costing your business customers and hours, then fixes it. Any size, any niche.'],
  ['finds what is costing service businesses jobs, then fixes it.', 'finds what is costing a business customers and hours, then fixes it. Any size, any niche.'],
  ['Working with service businesses anywhere in the US.', 'Working with any business, any size, any niche, anywhere in the US.'], ['Most service businesses already get enough leads.', 'More leads won&rsquo;t fix a leak.'],
  ['Cinder works with service businesses anywhere in the US.', 'Cinder works with any business, any size, any niche, anywhere in the US.'],
  ['consultation of your service business.', 'consultation for any business, any size, any niche.'],
  ['Why service businesses lose work', 'Why businesses of every size lose work'], ['A service business has always been two jobs.', 'A business has always been two jobs.'], ['Most shops only have someone', 'Most only have someone'],
  // who runs the software: we do
  ['Every lead, estimate, quote and invoice, with what needs you at the top. On your phone or your desk.</p>', 'You never configure, manage or run software. We do. The app is optional, there on your phone if you ever want to glance at what Cinder did.</p>'],
  ['using your own price list. You check it and send it.</p>', 'using your own price list. We set up and run the software. You just OK the price before it goes out.</p>'],
  ['What we&rsquo;ve shipped to the app lately.', 'What we&rsquo;ve built lately.'], ['What we have shipped to the app lately.', 'What we have built lately.'], ['What is new | Cinder', 'Updates | Cinder'], ['"name":"What is new"', '"name":"Updates"'], ['"name":"What\u2019s new"', '"name":"Updates"'], ['<b>What&rsquo;s new</b>', '<b>Updates</b>'],
];
const FOLLOW = `<section class="upd"><div class="w upd-g"><h2>Follow what we&rsquo;re building <span>+ practical AI tips for your business.</span></h2><form class="upd-f" novalidate><label for="upd-e">Email</label><div><input id="upd-e" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="you@yourbusiness.com" required><button type="submit">Sign up</button></div><input class="upd-x" name="fax" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="upd-n" role="status">Occasional emails. Unsubscribe anytime. <a href="/privacy">Privacy</a></p></form></div><script src="/assets/updates.js?v=1" defer></script></section>`;
const packs = s => s.replace(/There are no packages\. We build what your audit calls for, only if you want it\./g, SAY + ' And only if you want it.').replace(/There are no packages\. We build what your audit calls for( and nothing else)?\./g, SAY)
    .replace(/there are no packages\. we build what your audit calls for( and nothing else)?\./g, SAY.toLowerCase())
    .replace('nothing else. No packages. Some', `nothing else. ${SAY} Some`).replace('<b>No packages</b><span>You get what your audit calls for.</span>', `<b>Clear pricing</b><span>${SAY}</span>`);
// /everything, by pillar
function everything(m) {
  const swap = (a, b, x) => { const i = m.indexOf(a), j = m.indexOf(b, i); if (i < 0 || j < 0) throw Error('everything lost: ' + a); m = m.slice(0, i) + x + m.slice(j); };
  const say = (a, b) => { if (!m.includes(a)) throw Error('everything lost: ' + a); m = m.split(a).join(b); };
  const old = n => { const i = m.indexOf(`<div class="mi ${n}`); if (i < 0) throw Error('no picture ' + n); let d = 0; for (const k of m.slice(i).matchAll(/<div\b|<\/div>/g)) { d += k[0] === '</div>' ? -1 : 1; if (!d) return m.slice(i, i + k.index + 6); } };
  const pic = { presence: old('mi-se').replace('service company near me', 'coffee shop near me').replace('Cinder Revenue', 'Your business').replace('Open now. Installs, repairs, service.', 'Open now. Order, book or call.') + old('mi-rv'),
    marketing: old('mi-th').replace('Looking for a quote? Pick a time that works.', 'What can we help with?') + '<div class="mi mi-th"><p>Website chat, 9:10 PM</p><p>Are you open Sunday?</p><p class="me">Yes, 10 to 4. Want me to hold a spot?</p></div>',
    sales: old('mi-doc').replace('Estimate, new install', 'Quote, new project') + old('mi-wk').replace(/>Estimate</g, '>Consult<').replace(/>Job</g, '>Booked<'),
    operations: old('mi-inv').replace('The day the job ends', 'The day the work is done') + old('mi-rp') };
  say('in eight parts of your business', 'in four parts of your business'); say('32 builds, eight parts', '32 builds, four parts'); say('Eight parts of a business.', 'Four parts of a business.');
  swap('<div class="bo-b">', '</div></div></div></section>', '<div class="bo-b">' + PIL.P.map(p => `<div class="bo-c"><div class="bo-h"><b>${p.name}</b><i>${p.items.length}</i></div>${p.items.map(x => PIL.link(x)).join('')}</div>`).join('') + '</div>');
  swap('<section class="pt pt-grid">', '<section class="bn">', ''); // said the same thing as the section under it
  const on = { '/answering': 1, '/follow-up': 1, '/invoicing': 1, '/reviews': 1 };
  swap('<div class="pk-b">', '<div class="pk-f">', '<div class="pk-b">' + PIL.P.map(p => `<div class="pk-r"><span>${p.name}</span><div>${p.items.map(x => on[x[0]] ? `<i class="on">${x[1]}</i>` : '<i></i>').join('')}</div></div>`).join('') + '</div>');
  swap('<div class="bn-g">', '</div></section>', '<div class="plr-g">' + PIL.P.map((p, i) => `<article class="plr" id="${p.id}"><p class="plr-w"><em>Why it matters for any business</em><span>${p.why}</span></p><div class="plr-t"><i>0${i + 1} / 04</i><h3>${p.name}</h3><nav aria-label="${p.name}">${p.items.map(x => PIL.link(x)).join('')}</nav></div><div class="plr-v" aria-hidden="true"><img class="gls" src="/backdrops/glass-${i + 1}.webp" width="1280" height="720" alt="" loading="lazy">${pic[p.id]}</div></article>`).join('') + '</div><p class="plr-n">Example businesses, sample data</p>');
  return m;
}
module.exports = {
  GROUP,
  // one answer about packages, on every page and in the search-engine copy of the questions
  say: s => ANY.reduce((x, [a, b]) => x.split(a).join(b), WORDS.reduce((x, [a, b]) => x.split(a).join(b), packs(s)).replace(/(<div class="pl9-c g[^"]*"><p><b>)Money</g, '$1Getting paid<')),
  logo: s => s.replace(MARK, '$1$2 viewBox="0 0 64 64"><image href="/assets/cinder-logo.svg?v=2" width="64" height="64"/></svg>'),
  head(h, c) {
    if (c.name === 'pricing') h = h.replace(/No packages and no price list\. A free consultation, then a written plan and a quote for only what your business needs\./g, 'Set prices for websites. For everything else, a free consultation, then a written plan and a quote for only what your business needs.');
    return h;
  },
  before(m, c) {
    // the four pillars, wherever a page lists what we build
    m = m.replace(/<div class="pl9-g">[\s\S]*?<\/a><\/div><\/div><\/div>(?=<\/div><\/section>)/, () => `<div class="pl9-g">${PIL.P.map(p => `<div class="pl9-c${p.items.some(x => x[0] === c.url) ? ' cur' : ''}"><p><b>${p.name}</b><em>${p.items.length}</em></p><div>${p.items.map(x => PIL.link(x, x[0] === c.url ? ' class="on"' : '')).join('')}</div></div>`).join('')}</div>`);
    if (c.name === 'everything') m = everything(m);
    if (FLAG[c.name] && !c.sites) { // its own three sections first, then only the old parts that still say something new
      const all = m.match(/<section[\s\S]*?<\/section>/g), F = FLAG[c.name];
      const old = F.keep.map(k => { const x = all.find(s => (s.match(/^<section class="([^"]*)"/) || [, ''])[1].concat(' ').startsWith(k)); if (!x) throw Error(c.name + ' has no section ' + k); return x; }).map(x => (F.swap || []).reduce((s, [a, b]) => { if (all.join('').indexOf(a) < 0) throw Error(c.name + ' lost: ' + a); return s.split(a).join(b); }, x));
      // the scripts that play the kept parts live beside the sections, not in them: bring them along
      const run = (m.replace(/<section[\s\S]*?<\/section>/g, '').match(/<script[\s\S]*?<\/script>/g) || []).join('');
      m = '<main id="main"><section class="fx0"></section><section class="fx fx2"><!--two--></section><section class="fx fx3"><!--three--></section>' + old.join('') + '<!--close-->' + run + '</main>';
    }
    m = m.replace(/<section class="cl"[\s\S]*?<\/section>/, '<!--close-->').replace(/(<h1[^>]*>)([\s\S]*?)(<\/h1>)/, (x, a, t, b) => a + t.replace(/<br>/g, ' <br>') + b);
    if (c.name === 'day') { const t = [...m.matchAll(/<div class="ak-sob"[^>]*><p class="ak-lab">\d+<\/p><h3>([^<]*)<\/h3><p>([^<]*)<\/p>/g)].map(x => [x[1], x[2]]); m = first(m, h => `<section class="ak-hc xdy-h"><div class="w ak-hci">${words(h)}</div>${stage(ledger(t).replace('class="lg"', 'class="lg tm"'))}</section>`); }
    else if (HERO[c.name] && !FLAG[c.name]) m = first(m, HERO[c.name]);
    if (c.name === 'job-updates') { // the drifting dots stay for the script; the words move out in front of them
      const msgs = [...m.matchAll(/<div class="xju-st \w"><i><\/i><p>([^<]*)<\/p><div class="xju-n">([\s\S]*?)<\/div>/g)].slice(0, 5);
      const i = m.indexOf('<section'), j = m.indexOf('</section>') + 10, h = m.slice(i, j), h1 = h.match(/<h1[\s\S]*?<\/h1>/)[0], sub = h.match(/<p class="xj-sub">([\s\S]*?)<\/p>/)[1], cta = CTA(h);
      const hero = `<section class="ak-hc xj-n"><div class="w ak-hci"><div class="ak-hct"><a class="hm-p" href="/everything">Job updates<i></i></a>${h1}<p>${sub}</p>${cta}</div></div>${stage(`<div class="tln" aria-hidden="true">${msgs.map(x => `<div><i></i><em>${x[1]}</em><p>${x[2]}</p></div>`).join('')}</div><p class="lg-n">Example business, sample data</p>`)}</section>`;
      const ghost = h.replace(h1, '').replace(/<p class="xj-sub">[\s\S]*?<\/p>/, '').replace(cta, '').replace('<section', '<div aria-hidden="true"').replace('xj-hero', 'xj-hero xj-gone').replace('</section>', '</div>');
      m = m.slice(0, i).replace('<div class="xj">', hero + '<div class="xj">') + ghost + m.slice(j);
    }
    if (c.name === 'privacy') { // Sam's exact line, Dec 25 2026
      const at = m.search(/<li>[^<]*<strong>[^<]*reply to you|<li>To reply to you/); const li = '<li>If you sign up for an offer, we&rsquo;ll email your confirmation and occasional updates about what we&rsquo;re building. You can unsubscribe anytime.</li>';
      const end = m.indexOf('</ul>', at); if (at < 0 || end < 0) throw Error('privacy list moved'); m = m.slice(0, end) + li + m.slice(end);
      m = m.replace('When you run the audit,', 'When you check your site,').replace('how often the audit can run', 'how often the check can run').replace('a short summary of the audit is', 'a short summary of the check is').replace('such as an audit summary', 'such as a summary of your consultation');
    }
    if (c.name === 'pricing') {
      m = m.replace(/<h1>[\s\S]*?<\/h1><p>[\s\S]*?<\/p>/, '<h1>A plan for your business.</h1><p>Websites have set prices. Everything else is scoped on a free 15-minute consultation, and the quote covers only what you need.</p>');
      const a = m.indexOf('<section class="xq-se"'), b = m.indexOf('<section class="ak-so');
      const row = (n, t, v) => `<div><i>${n}</i><b>${t}</b><span>${v}</span></div>`;
      const pc = `<section class="pc"><div class="w"><h2 class="ak-t">Set prices for websites. <span>A quote for everything else.</span></h2><div class="pc-g">
<article><p class="pc-k">Custom Websites</p><h3>Fixed packages, paid once.</h3><div class="pc-r">${row('01', 'Launch', '$1,000')}${row('02', 'Signature', '$1,750')}${row('03', 'Full Rig', '$2,500')}</div><p class="pc-n">One-time setup. Monthly plans start at $149/mo.</p><p class="pc-o" data-until="2027-01-01T07:00:00Z"><b>25% off</b> setup if you sign up by December 31.</p><a class="btn q" href="/sites">See websites</a></article>
<article><p class="pc-k">Agentic Systems &amp; Custom Builds</p><h3>Scoped and quoted on your free consultation.</h3><div class="pc-r">${row('01', 'Call volume', 'How much it handles')}${row('02', 'Channels', 'Phone, text, web, email')}${row('03', 'Integrations', 'The tools it connects to')}</div><p class="pc-n">You get the quote in writing before anything is built.</p><p class="pc-o" data-until="2027-01-01T07:00:00Z"><b>25% off</b> the one-time setup fee, same deadline. Monthly plans stay the same.</p><a class="btn" href="/book" data-cta>Book your free consultation</a></article></div></div></section>`;
      m = m.slice(0, a) + pc + m.slice(b);
      m = m.replace('Why are there no prices on the site?', 'How is a custom build priced?').replace('Every business needs something different. A price list would mean selling you a package, and we would rather build what the audit shows you need.', 'On your free consultation. We scope what your business needs, and the quote covers only that. Websites are different: those have set prices.');
    }
    if (c.name === 'answering' && !FLAG.answering) { // the text-back card sits on the pearl, under the headline
      const i = m.indexOf('<div class="xa-mc'), j = m.indexOf('</section>'), card = m.slice(i, j).replace(/(<\/div>\s*){3}$/, '');
      m = m.slice(0, i) + '</div></div><div class="w ak-hcb">' + card + '</div>' + m.slice(j);
      m = m.replace(/<div class="xa-st"[\s\S]*?(?=<div class="ak-hct")/, '');
    }
    if (c.name === 'sites-index') { // words left, three concepts in the gallery on the right
      const h = m.slice(m.indexOf('<section class="v-hero"'), m.indexOf('</section>') + 10), t = h.match(/<div class="v-hero-t">([\s\S]*?)<\/div>\s*<div class="v-hero-v"/)[1].replace(/(<\/span><\/span>)\s*(<span class="ln">)/g, '$1 $2');
      const X = [['li', 'Little Italy Pizza', 'Pizza', 'li-home', 'li-phone', 1672], ['rd', 'Rueda Tacos', 'Food truck', 'rd2-home', 'rd2-menu', 1672], ['pg', 'Petrified Giants', 'Tour company', 'pg-home', 'pg-phone', 1672]];
      const tabs = `<div class="rot-t">${X.map((x, i) => `<button type="button" aria-pressed="${!i}"><b>${x[1]}</b></button>`).join('')}</div>`;
      const panels = `<div class="rot-s">${X.map((x, i) => `<div class="rot${i ? '' : ' on'}"${i ? ' aria-hidden="true"' : ''}><div class="vf"><div class="vb"><i></i><i></i><i></i><em>${x[2]} &middot; Concept</em></div><div class="ph shot"><img src="/media/sites/${x[3]}.webp" alt="The ${x[1]} homepage on a computer" width="2880" height="1720"${i ? '' : ' fetchpriority="high"'}></div></div><div class="vc" aria-hidden="true"><i>0${i + 1} / 03</i><b>${x[1]}</b></div><div class="ph app"><img src="/media/sites/${x[4]}.webp" alt="The ${x[1]} site on a phone" width="780" height="${x[5]}"></div></div>`).join('')}</div>`;
      m = m.replace(h, `<section class="vh" aria-labelledby="hero-h"><div class="w vh-g"><div class="vh-t">${t}</div><div class="vh-w" data-rot role="group" aria-label="Three recent builds">${tabs}${panels}</div></div></section>`);
    }
    m = m.replace(/<div class="pal">[\s\S]*?<\/div>/g, x => x.replace(/ style="/g, ' data-keep="')); // a client's own colours stay their own
    return m;
  },
  after(m, c) {
    m = m.replace(/data-theme="light"/g, 'data-theme="dark"');
    let n = 1; const g = GROUP[c.url];
    m = m.replace(/<section(?=[\s>])([^>]*)>/g, (x, a) => { if (n++ === 1) return `<section${a}>`; return `<section${a}><p class="lx" aria-hidden="true">${String(n - 1).padStart(2, '0')}</p>`; });
    const SPLIT = /^(ak-so|ak-g4|ak-ch|ak-st)\b/; let last = 'R'; // the hero is words left, picture right
    m = m.replace(/<section(?: class="([^"]*)")?[^>]*>(?:(?!<\/section>)[\s\S])*/g, x => {
      const k = (x.match(/^<section class="([^"]*)"/) || [, ''])[1];
      if (/^ak-b\b/.test(k)) { const to = last === 'R' ? 'L' : 'R'; x = x.replace(/class="([^"]*\bak-bi\b)[^"]*"/, to === 'L' ? 'class="w ak-bi flip"' : 'class="w ak-bi"'); last = to; }
      else last = SPLIT.test(k) ? 'R' : ''; return x;
    });
    // a centred head over a panel never repeats: every second one moves to the left edge
    const LEFT = { campaigns: ['xcx-yr'], 'field-notes': ['xfn-st', 'xfn-lg'], hiring: ['xwz-dt'], 'job-photos': ['xjz-gb', 'xjz-apv'], 'local-search': ['xlz-nm'], 'team-assistant': ['xta-wk', 'xta-tr2', 'xta-gs'] }[c.name] || [];
    LEFT.forEach(k => { m = m.replace(new RegExp(`<section class="${k}([ "])`), `<section class="${k} hl$1`); });
    m = m.replace(/ data-keep="/g, ' style="').replace('<!--close-->', CLOSE);
    m = m.replace(/<a class="btn"/g, '<a class="btn b1"').replace(/<a class="btn (q|g)"/g, '<a class="btn b2"').replace(/<button class="btn"/g, '<button class="btn b1"');
    // one label, everywhere: where you are, never a link that looks like it goes somewhere
    m = m.replace(/<a class="hm-p" href="[^"]*">([\s\S]*?)<i><\/i><\/a>/g, (x, w) => `<p class="eb">${g && !c.sites ? `<em>${g}</em>` : ''}<b>${w}</b></p>`);
    m = m.replace(/<(p|span) class="(lb|ak-dk|xj-lab d|xrp-dk|x(?:ab|au|cy|ct|ag|cb|dl|sg|ib|ju|lm|qv|ot|mw|wf)-k)"/g, '<$1 class="$2 eb"');
    m = m.replace(/<nav class="crumb"/g, '<nav class="crumb eb"');
    m = m.replace(/window\.cinderChatOpen(&&|&amp;&amp;)(window\.)?cinderChatOpen\(\)/g, 'window.cinderAsk$1cinderAsk()').replace('>Open the chat<', '>Ask Cinder<');
    if (c.name === 'whats-new') m = m.replace('<section class="ld s-cl"', () => FOLLOW + '<section class="ld s-cl"');
    // the film slots outside the homepage
    if (c.name === 'follow-up') m = m.replace('<div class="ak-hsv"', '<div class="ak-hsv" data-video-slot="quote-followup" data-video-label="A quote being followed up. Example business, sample data."');
    if (c.name === 'sites-index') m = m.replace('<div class="vh-w" data-rot', '<div class="vh-w" data-video-slot="sites-reel" data-video-label="Three recent website concepts" data-rot');
    if (FLAG[c.name] && !c.sites) m = m.replace('<section class="fx0"></section>', () => FLAG[c.name].hero).replace('<!--two-->', () => FLAG[c.name].two).replace('<!--three-->', () => FLAG[c.name].three);
    return m;
  },
  script: s => s.replace("b.forEach((e,k)=>e.addEventListener('click',()=>{held=true;run();go(k)}));", "b.forEach((e,k)=>e.addEventListener('click',()=>{held=true;run();go(k)}));\n['pointerdown','keydown'].forEach(v=>addEventListener(v,()=>{if(!held){held=true;run()}},{capture:true,passive:true}));addEventListener('cinder:offer',()=>{if(!held){held=true;run()}});").replace(/\/book\.js\?v=\w+/, '/book.js?v=o2'),
};
