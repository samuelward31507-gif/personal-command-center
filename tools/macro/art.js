/* Flow diagrams: one shared component. A path starts at something real in the owner's day, runs through Cinder,
   and ends in a result in the owner's words. Monochrome. No screenshots, phones, numbers, amounts or names. */
const ICO = require('./phosphor.json');
const ph = n => { const d = ICO['r:' + n]; if (!d) throw Error('no icon ' + n); return `<svg class="ph" viewBox="0 0 256 256" aria-hidden="true">${d}</svg>`; };
const fig = (kind, label, inner) => `<figure class="wp fxw" role="img" aria-label="${label}"><div class="fx fx-${kind}" aria-hidden="true">${inner}</div></figure>`;
/* a node: [icon, label, caption?]; kind '' | 'out' (a result: white) | 'off' (not connected) */
const N = (n, kind = '') => `<div class="fx-i"><p class="fx-n${kind ? ' ' + kind : ''}">${ph(n[0])}<span>${n[1]}</span></p>${n[2] ? `<small>${n[2]}</small>` : ''}</div>`;
const LINE = '<i class="fx-l"></i>', HUB = '<div class="fx-i"><p class="fx-n hub"><span>Cinder</span><em>Done for you.</em></p></div>';
const band = mids => `<div class="fx-b"><small>Cinder &middot; Done for you.</small>${mids.map(m => N(m)).join(LINE)}</div>`;
let step = 0; const seq = html => { step = 0; return html.replace(/<i class="fx-l">/g, () => `<i class="fx-l" style="--s:${step++}">`); };

/* start -> [what Cinder does] -> (more) -> result */
const chain = (label, start, mids, after, end) => fig('chain', label, seq([N(start), band(mids), ...after.map(a => N(a)), N(end, 'out')].join(LINE)));
/* many starts -> Cinder -> rows of results; each row is a short chain whose last node is the result */
const col = (side, rows) => `<div class="fx-col ${side}">${rows.map(r => `<div class="fx-row">${r}</div>`).join('')}</div>`;
const fan = (label, ins, outs, cls = '') => fig('fan' + (cls ? ' ' + cls : ''), label, seq(col('l', ins.map(i => N(i))) + LINE + HUB + LINE + col('r', outs.map(o => o.map((n, i) => N(n, i === o.length - 1 ? 'out' : '')).join(LINE)))));
/* a path that splits: start -> [Cinder] -> one of two ends */
const fork = (label, start, mids, rows) => fig('fork', label, seq(N(start) + LINE + band(mids) + LINE + col('r', rows.map(r => r.map((n, i) => N(n, i === r.length - 1 && r.ok ? 'out' : '')).join(LINE)))));
/* five separate vendors, then the same pieces joined through Cinder */
const split = (label, left, me, right, end) => `<figure class="wp fxw fxw-2" role="img" aria-label="${label}"><div class="fx fx-apart" aria-hidden="true"><small class="fx-t">Everyone else</small><div class="fx-g">${left.slice(0, 2).map(n => N(n, 'off')).join('')}${N(me, 'off me')}${left.slice(2).map(n => N(n, 'off')).join('')}</div></div><div class="fx fx-joined" aria-hidden="true"><small class="fx-t">With Cinder</small>${seq(`<div class="fx-g2">${right.map(n => N(n)).join('')}</div>${LINE}${HUB}${LINE}${N(end, 'out')}`)}</div></figure>`;

/* the one look inside: a plain list in the CRM's window. No numbers, amounts or names */
const desk = (label, rows) => `<figure class="wp ar" role="img" aria-label="${label}"><div class="ar-cd ar-dk" aria-hidden="true"><p class="mw"><i></i><i></i><i></i></p><p class="ar-hd"><b>Today</b><span>Sample</span></p><ul>${rows.map(r => `<li><i>${ph(r[0])}</i><div><b>${r[1]}</b><span>${r[2]}</span></div><em>${r[3]}</em></li>`).join('')}</ul></div></figure>`;

const ok = r => (r.ok = 1, r);
module.exports = {
  homeMap: fan('Everything that comes into the business runs through Cinder and comes out as booked jobs, closed quotes, reviews, repeat work and hours back',
    [['phone-incoming', 'Calls'], ['browser', 'Web forms'], ['chat-circle-text', 'Messages'], ['file-text', 'Quotes'], ['users-three', 'Past customers'], ['star', 'Reviews'], ['image', 'Social']],
    [[['calendar-check', 'More jobs booked']], [['check-circle', 'Quotes closed']], [['star', 'Reviews']], [['arrows-clockwise', 'Repeat work']], [['hourglass-medium', 'Hours back']]], 'map'),
  calls: chain('A missed call gets an instant text back, the questions are answered, and the job is booked', ['phone-x', 'Missed call'], [['chat-circle-text', 'Instant text back'], ['question', 'Questions answered']], [], ['calendar-check', 'Job booked']),
  quotes: chain('A quote is followed up on schedule, questions are handled, and the quote is signed', ['file-text', 'Quote sent'], [['clock', 'Follow-ups on schedule'], ['question', 'Questions handled']], [], ['pencil-simple', 'Quote signed']),
  reviews: chain('After the job is finished we ask for a review, a five-star review comes in, and it shows on Google', ['check-square', 'Job finished'], [['paper-plane-tilt', 'Review ask']], [['star', '5-star review']], ['google-logo', 'Shows on Google']),
  time: fan('Booking, reminders, invoices and follow-ups run through Cinder, and you just do the work', [['calendar-blank', 'Booking'], ['bell', 'Reminders'], ['receipt', 'Invoices'], ['arrows-clockwise', 'Follow-ups']], [[['wrench', 'You just do the work']]]),
  apart: split('Left: a website guy, an answering service, a review app and an ads agency, none connected, with you in the middle holding it together. Right: the same pieces connected through Cinder',
    [['globe', 'Website guy'], ['phone', 'Answering service'], ['star', 'Review app'], ['megaphone', 'Ads agency']], ['user', 'You', 'Duct-taping it together'],
    [['globe', 'Website'], ['phone-incoming', 'Calls answered'], ['star', 'Reviews'], ['arrows-clockwise', 'Follow-up']], ['wrench', 'You just do the work']),
  desk: desk('The client view on a sample day: every call, message and booking, already handled', [['phone-incoming', 'Missed call', 'Texted back, visit booked', 'Booked'], ['chat-circle', 'Website message', 'Answered in your words', 'Answered'], ['file-text', 'Quote', 'Followed up until signed', 'Signed'], ['star', 'Job finished', 'Review request sent', 'Sent']]),
  leadCall: chain('A missed call gets a text in seconds and ends in a booking', ['phone-x', 'Missed call'], [['chat-circle-text', 'Text in seconds']], [], ['calendar-check', 'Booked']),
  leadInbox: fan('Calls, forms, Facebook, Instagram and Google messages all run into one inbox and get answered', [['phone-incoming', 'Calls'], ['browser', 'Forms'], ['facebook-logo', 'Facebook'], ['instagram-logo', 'Instagram'], ['google-logo', 'Google']], [[['tray', 'One inbox'], ['check-circle', 'Answered']]]),
  leadFit: fork('A new lead answers three intake questions. A good fit gets a booked visit, and anyone else is politely closed', ['user-plus', 'New lead'], [['list-checks', 'Three intake questions']], [ok([['check', 'Good fit'], ['calendar-check', 'Booked visit']]), [['prohibit', 'Not a fit'], ['hand-palm', 'Politely closed']]]),
  leadBack: chain('A past customer gets a timed check-in, replies, and books a repeat job', ['users-three', 'Past customer'], [['clock', 'Timed check-in']], [['chat-circle', 'Reply']], ['arrows-clockwise', 'Repeat job'])
};
