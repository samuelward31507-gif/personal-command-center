// The Command Center: one window for every system we build. cc({...}) draws the window, the small builders under it fill it. Every screen is drawn in HTML and CSS: no photos, no renders. Everything shown is a sample client system.
const fs = require('fs'), ICO = require('./phosphor.json'); // Phosphor icons, regular and fill (MIT)
const ph = (n, f) => { const d = ICO[(f ? 'f:' : 'r:') + n]; if (!d) throw Error('no icon ' + n); return `<svg class="pi" viewBox="0 0 256 256" aria-hidden="true">${d}</svg>`; };
const MOD = { Today: 'sun-horizon', Calls: 'phone', Quotes: 'file-text', Website: 'browser', Reviews: 'star', Social: 'image-square', Billing: 'receipt',
  Orders: 'basket', Playbook: 'book-open-text', Dispatch: 'truck', Customers: 'address-book', Recalls: 'tooth', Applicants: 'users-three', Bays: 'wrench', Inspections: 'list-checks', Chairs: 'scissors', Inbox: 'chat-circle-text', Preview: 'browser', Pages: 'files', Design: 'palette', Bookings: 'calendar-dots',
  Fabrication: 'wrench', Visits: 'calendar-dots', Permits: 'files', Crews: 'truck' };
/* seven clients (the first two are the trades the homepage and /sites are built for). A name can carry a tail in <s>, which narrow windows drop: name, initials, how many wait in each module, the two modules built only for them, their agents, who runs it */
const SEVEN = ['Today', 'Calls', 'Quotes', 'Website', 'Reviews', 'Social', 'Billing'];
const WS = {
  iron: ['Ironcrest<s> Gates &amp; Ornamental Iron</s>', 'IG', { Today: 1, Quotes: 5 }, ['Fabrication', 'Visits'], [['Intake', '9s ago'], ['Follow-up', '3m ago']], 'Wade C.'],
  dock: ['Clearwater<s> Marine Docks &amp; Seawalls</s>', 'CM', { Today: 1, Quotes: 5, Billing: 1 }, ['Permits', 'Crews'], [['Intake', '7s ago'], ['Permits', '20m ago']], 'Nell B.'],
  bakery: ['Bramble Bakery', 'BB', { Today: 1, Social: 4 }, ['Orders', 'Playbook'], [['Orders', '40s ago'], ['Social', '22m ago']], 'June B.'],
  dental: ['Harbor Dental', 'HD', { Today: 1, Calls: 2 }, ['Recalls', 'Applicants'], [['Front desk', '9s ago'], ['Recalls', '3m ago']], 'Dr. Osei'],
  hvac: ['Mesa HVAC', 'MH', { Today: 1, Quotes: 7, Billing: 2 }, ['Dispatch', 'Customers'], [['Intake', '6s ago'], ['Dispatch', '2m ago']], 'Dana R.'],
  auto: ['Northstar Auto', 'NA', { Today: 1, Quotes: 6 }, ['Bays', 'Inspections'], [['Intake', '14s ago'], ['Follow-up', '4m ago']], 'Ravi N.'],
  barber: ['Oak &amp; Iron', 'OI', { Today: 1, Reviews: 1, Social: 3 }, ['Chairs', 'Inbox'], [['Front desk', '12s ago'], ['Reviews', '31m ago']], 'Theo K.'],
};
const site = (n, ini) => ({ n, ini, concept: 1 });
/* o: ws, on (module), title, live, body, cls, ws may be a ready list for a concept site */
function cc(o) {
  const c = o.ws.concept, w = c ? [o.ws.n, o.ws.ini] : WS[o.ws], li = (m, n) => `<li${m === o.on ? ' class="on"' : ''}>${ph(MOD[m], m === o.on)}<span>${m}</span>${n ? `<i>${n}</i>` : ''}</li>`;
  const rail = c ? `<ul>${['Preview', 'Pages', 'Design', 'Bookings'].map(m => li(m)).join('')}</ul><p class="cc-u"><b>C</b>Built by Cinder</p>`
    : `<ul>${SEVEN.map(m => li(m, w[2][m])).join('')}</ul><p class="cc-k">Built for ${w[0].replace(/<s>.*<\/s>/, '').split(' ')[0]}</p><ul>${w[3].map(m => li(m)).join('')}</ul><p class="cc-k">Agents</p><ul class="ag">${w[4].map(a => `<li>${ph('sparkle')}<span>${a[0]}</span><i>${a[1]}</i></li>`).join('')}</ul><p class="cc-u"><b>${w[5].replace('Dr. ', '')[0]}</b>${w[5]}</p>`;
  return `<div class="cc${o.cls ? ' ' + o.cls : ''}"><div class="cc-b"><span class="tl" aria-hidden="true"><i></i><i></i><i></i></span><span class="cc-w"><em>${w[1]}</em><span>${w[0]}</span>${c ? '' : '<i class="sm0">Sample</i>'}${ph('caret-down')}</span><span class="cc-t">${o.on}${ph('caret-right')}<b>${o.title}</b></span><span class="cc-l"><!--demo--><span>${ph(c ? 'pencil-simple' : 'pulse')}${o.live || '6 <span>agents</span> active'}</span></span></div><div class="cc-m"><div class="cc-r" aria-hidden="true">${rail}</div><div class="cc-c">${o.body}</div></div></div>`;
}
const pill = (t, c = '') => `<span class="pl${c ? ' ' + c : ''}">${c === 'yes' ? ph('check') : ''}${t}</span>`;
const stats = l => `<div class="st n${l.length}">${l.map(x => `<p><b>${x[0]}</b><span>${x[1]}</span></p>`).join('')}</div>`;
const head = (t, r = '') => `<p class="hd"><b>${t}</b>${r ? `<span>${r}</span>` : ''}</p>`;
/* a line in a ledger: time, icon, who, what, result, c: 'on' marks the chosen one */
const led = l => `<div class="ld1">${l.map(r => `<p${r[5] ? ` class="${r[5]}"` : ''}><time>${r[0]}</time>${ph(r[1])}<b>${r[2]}</b><span>${r[3]}</span>${pill(r[4], r[6] === undefined ? 'yes' : r[6])}</p>`).join('')}</div>`;
const ask = (t, s, b = ['Approve', 'Edit']) => `<div class="ap"><p>${ph('hand-palm')}<span><b>${t}</b>${s}</span></p><p class="bt"><i class="y">${b[0]}</i>${b[1] ? `<i>${b[1]}</i>` : ''}</p></div>`;
/* a thread: '>' from the business, '<' from the customer, '#' a quiet line */
const th = l => `<div class="tm">${l.map(x => x[0] === '#' ? `<p class="q">${x.slice(1)}</p>` : x[0] === '[' ? x.slice(1) : `<p class="${x[0] === '>' ? 'me' : 'th'}">${x.slice(1).replace(/\|(.*)$/, '<small>$1</small>')}</p>`).join('')}</div>`;
const ev = (a, b, c = 'calendar-check') => `<div class="ev">${ph(c)}<p><b>${a}</b><span>${b}</span></p></div>`;
/* a table: widths, headings, rows. A cell with | shows its second half underneath. h: columns a phone leaves out */
const tbl = (w, h, rows, hide = []) => `<div class="tl1" role="presentation" style="--w:${w}">${[h].concat(rows).map((r, i) => `<div class="${i ? 'tr' : 'th0'}${r.on ? ' on' : ''}">${(r.c || r).map((c, k) => `<p class="c${k}${hide.includes(k) ? ' hm' : (k - hide.filter(x => x < k).length) % 2 ? ' ev1' : ''}">${String(c).includes('|') ? c.replace(/^(.*)\|(.*)$/, '<b>$1</b><span>$2</span>') : c}</p>`).join('')}</div>`).join('')}</div>`;
const card = (t, x, r, c = '') => `<section class="cd${c ? ' ' + c : ''}">${t ? head(t, r) : ''}${x}</section>`;
const kv = l => `<div class="kv">${l.map(r => `<p><span>${r[0]}</span><b>${r[1]}</b></p>`).join('')}</div>`;
const split = (a, b, c = '') => `<div class="sp ${c}"><div>${a}</div><div>${b}</div></div>`;
const ch = x => `<em class="chn">${x}</em>`; // the channel something came in on
module.exports = { cc, ph, pill, stats, head, led, ask, th, ev, tbl, card, kv, split, ch, WS, site };
