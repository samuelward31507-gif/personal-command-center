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
/* What's inside each place, as the CRM's second sidebar shows it. 'n' takes the number waiting in that place. */
const SUB = {
  Today: [['Handled today', 'check-circle'], ['Needs you', 'hand-palm', 'n'], ['New leads', 'user-plus'], ['Online', 'globe'], ['Referrals', 'handshake'], ['Calendar', 'calendar-blank']],
  Calls: [['All calls', 'phone'], ['Needs you', 'hand-palm', 'n'], ['On now', 'pulse'], ['Good fits', 'funnel-simple'], ['Call review', 'chart-bar']],
  Quotes: [['Open quotes', 'file-text', 'n'], ['Following up', 'chats-circle'], ['Drafts', 'note-pencil'], ['Approved', 'seal-check'], ['Numbers', 'chart-bar']],
  Website: [['Overview', 'squares-four'], ['Pages', 'files'], ['Updates', 'note-pencil'], ['Forms', 'tray', 'n'], ['Uptime', 'heartbeat']],
  Reviews: [['All reviews', 'star'], ['Needs you', 'hand-palm', 'n'], ['Asked', 'paper-plane-tilt'], ['Search checks', 'magnifying-glass']],
  Social: [['Queue', 'calendar-blank'], ['Needs you', 'hand-palm', 'n'], ['Texted in', 'camera'], ['Posted', 'check-circle'], ['Messages', 'chats-circle']],
  Billing: [['Invoices', 'receipt'], ['Needs you', 'hand-palm', 'n'], ['Paid', 'currency-dollar'], ['Supplier bills', 'package']],
  Dispatch: [['Routes', 'path'], ['Running late', 'clock'], ['Techs', 'users-three']], Recalls: [['Due now', 'clock'], ['Booked', 'calendar-check'], ['Quiet', 'hourglass-medium']],
  Applicants: [['New', 'user-plus'], ['Interviews', 'calendar-check'], ['Hired', 'seal-check']], Inspections: [['Today', 'list-checks'], ['Sent', 'paper-plane-tilt'], ['Approved', 'seal-check']],
  Chairs: [['This week', 'calendar-blank'], ['Waitlist', 'hourglass-medium'], ['No-shows', 'prohibit']], Inbox: [['All messages', 'chats-circle'], ['Needs you', 'hand-palm'], ['Booked', 'calendar-check']],
  Playbook: [['Asked today', 'question'], ['Pages', 'files'], ['Answers', 'chats-circle']], Customers: [['Everyone', 'users-three'], ['Active jobs', 'wrench'], ['Quiet', 'hourglass-medium']], Bookings: [['This week', 'calendar-blank'], ['Requests', 'tray'], ['Past', 'clock-counter-clockwise']],
};
/* which line is lit, when it isn't the first */
const AT = [[/^New leads/, 'New leads'], [/^Online presence/, 'Online'], [/^Referrals/, 'Referrals'], [/^Live call/, 'On now'], [/^Good fits/, 'Good fits'], [/^Call review/, 'Call review'], [/^(This month)/, 'Numbers'], [/^Hank Ellis/, 'Following up'], [/^Quote #/, 'Drafts'], [/^Search checks/, 'Search checks'], [/^Texted in/, 'Texted in'], [/^Supplier/, 'Supplier bills']];
const side = (m, title = '', n = 0) => { const l = SUB[m] || [], x = AT.find(a => a[0].test(title) && l.some(r => r[0] === a[1])), at = x ? x[1] : (l[0] || [])[0]; return `<p class="cc-k">${m}</p><ul>${l.map(r => `<li${r[0] === at ? ' class="on"' : ''}>${ph(r[1])}<span>${r[0]}</span>${r[2] && n ? `<i>${n}</i>` : ''}</li>`).join('')}</ul>`; };
const FIND = `<p class="cc-f">${ph('magnifying-glass')}<span>Search</span><kbd>&#8984;K</kbd></p>`;
/* o: ws, on (module), title, live, body, cls, ws may be a ready list for a concept site. The window is the CRM's own: places in a narrow rail, what's inside the place beside it, then the page. */
/* the three dots of a Mac window. A plain window wears them in its own title bar; a CRM window has a slim bar above */
const MW = '<p class="mw" aria-hidden="true"><i></i><i></i><i></i></p>';
function cc(o) {
  const c = o.ws.concept, w = c ? [o.ws.n, o.ws.ini] : WS[o.ws], places = c ? ['Preview', 'Pages', 'Design', 'Bookings'] : SEVEN.concat(w[3]);
  const rail = `<div class="cc-1"><em>${w[1]}</em><ul>${places.map(m => `<li class="${m === o.on ? 'on' : ''}${!c && w[2][m] && m !== o.on ? ' dt' : ''}">${ph(MOD[m], m === o.on)}</li>`).join('')}</ul>${c ? '' : `<b>${w[5].replace('Dr. ', '')[0]}</b>`}</div>`;
  const name = `<span>${w[0]}</span>${c ? '' : '<i class="sm0">Sample</i>'}`;
  const words = `<div class="cc-2"><p class="cc-n">${w[0]}</p>${FIND}${c ? `<ul>${places.map(m => `<li${m === o.on ? ' class="on"' : ''}>${ph(MOD[m])}<span>${m}</span></li>`).join('')}</ul>` : side(o.on, o.title, w[2][o.on]) + `<p class="cc-k">Built for ${w[0].replace(/<s>.*<\/s>/, '').split(' ')[0]}</p><ul>${w[3].filter(m => m !== o.on).map(m => `<li>${ph(MOD[m])}<span>${m}</span></li>`).join('')}</ul>`}</div>`;
  return `<div class="cc${o.cls ? ' ' + o.cls : ''}">${/\bnr\b/.test(o.cls || '') ? '' : MW}<div class="cc-b">${/\bnr\b/.test(o.cls || '') ? MW : ''}<span class="cc-w"><em>${w[1]}</em>${name}</span><span class="cc-t">${ph(MOD[o.on] || 'squares-four')}<span>${o.on}</span>${ph('caret-right')}<b>${o.title}</b></span><span class="cc-l">${c ? '' : '<i class="sm0">Sample</i>'}<!--demo--><span>${ph(c ? 'pencil-simple' : 'pulse')}${o.live || '6 <span>agents</span> active'}</span></span></div><div class="cc-m"><div class="cc-r" aria-hidden="true">${rail}${words}</div><div class="cc-c">${o.body}</div></div></div>`;
}
/* the CRM's stage ring, full: it's done */
const DONE = '<svg class="pi sgm" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5"/><path d="m4.4 7.2 1.8 1.8 3.4-3.7" fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* a small grey icon in front of a column's name says what kind of thing it holds */
const COL = { Status: 'circle-dashed', Result: 'circle-dashed', 'What happened': 'circle-dashed', Stage: 'circle-dashed', Customer: 'user', Patient: 'user', Lead: 'user', Friend: 'handshake', Owner: 'user', Total: 'currency-dollar', Bill: 'currency-dollar', Budget: 'currency-dollar', Order: 'basket', Supplier: 'package', 'What came in': 'package', Job: 'wrench', 'Job &amp; value': 'wrench', Date: 'calendar-blank', Post: 'image-square', Page: 'files', 'No.': 'hash', Place: 'map-pin', Thursday: 'clock', Away: 'map-pin', Wants: 'tag', 'What people ask': 'magnifying-glass', Where: 'globe', 'Shows up': 'eye', Item: 'list-checks', 'How much': 'hash' };
const pill = (t, c = '') => `<span class="pl${c ? ' ' + c : ''}">${c === 'yes' ? DONE : ''}${t}</span>`;
const stats = l => `<div class="st n${l.length}">${l.map(x => `<p><b>${x[0]}</b><span>${x[1]}</span></p>`).join('')}</div>`;
const head = (t, r = '') => `<p class="hd"><b>${t}</b>${r ? `<span>${r}</span>` : ''}</p>`;
/* a line in a ledger: time, icon, who, what, result, c: 'on' marks the chosen one */
const led = l => `<div class="ld1">${l.map(r => `<p${r[5] ? ` class="${r[5]}"` : ''}><time>${r[0]}</time>${ph(r[1])}<b>${r[2]}</b><span>${r[3]}</span>${pill(r[4], r[6] === undefined ? 'yes' : r[6])}</p>`).join('')}</div>`;
const ask = (t, s, b = ['Approve', 'Edit']) => `<div class="ap"><p>${ph('hand-palm')}<span><b>${t}</b>${s}</span></p><p class="bt"><i class="y">${b[0]}</i>${b[1] ? `<i>${b[1]}</i>` : ''}</p></div>`;
/* a thread: '>' from the business, '<' from the customer, '#' a quiet line */
const th = l => `<div class="tm">${l.map(x => x[0] === '#' ? `<p class="q">${x.slice(1)}</p>` : x[0] === '[' ? x.slice(1) : `<p class="${x[0] === '>' ? 'me' : 'th'}">${x.slice(1).replace(/\|(.*)$/, '<small>$1</small>')}</p>`).join('')}</div>`;
const ev = (a, b, c = 'calendar-check') => `<div class="ev">${ph(c)}<p><b>${a}</b><span>${b}</span></p></div>`;
/* a table: widths, headings, rows. A cell with | shows its second half underneath. h: columns a phone leaves out */
const tbl = (w, h, rows, hide = []) => `<div class="tl1" role="presentation" style="--w:${w}">${[h].concat(rows).map((r, i) => `<div class="${i ? 'tr' : 'th0'}${r.on ? ' on' : ''}">${(r.c || r).map((c, k) => `<p class="c${k}${hide.includes(k) ? ' hm' : (k - hide.filter(x => x < k).length) % 2 ? ' ev1' : ''}">${!i && COL[c] ? ph(COL[c]) : ''}${String(c).includes('|') ? c.replace(/^(.*)\|(.*)$/, '<b>$1</b><span>$2</span>') : c}</p>`).join('')}</div>`).join('')}</div>`;
const card = (t, x, r, c = '') => `<section class="cd${c ? ' ' + c : ''}">${t ? head(t, r) : ''}${x}</section>`;
const kv = l => `<div class="kv">${l.map(r => `<p><span>${r[0]}</span><b>${r[1]}</b></p>`).join('')}</div>`;
const split = (a, b, c = '') => `<div class="sp ${c}"><div>${a}</div><div>${b}</div></div>`;
const ch = x => `<em class="chn">${x}</em>`; // the channel something came in on
module.exports = { MW, cc, ph, pill, stats, head, led, ask, th, ev, tbl, card, kv, split, ch, WS, site, side, FIND, DONE };
