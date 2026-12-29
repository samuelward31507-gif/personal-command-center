/* Flow diagrams: one shared component. A path starts at something real in the owner's day, runs through Cinder,
   and ends in a result in the owner's words. Monochrome. The detail inside is real: the words that get sent, the
   time on the clock. No screenshots, amounts, counts or stats, and no business name but "[Business]". */
const ICO = require('./phosphor.json');
const ph = n => { const d = ICO['r:' + n]; if (!d) throw Error('no icon ' + n); return `<svg class="ph" viewBox="0 0 256 256" aria-hidden="true">${d}</svg>`; };
/* a card is the wallpaper, or (plain) a hairline-bordered black panel; neighbours alternate */
const fig = (kind, label, inner, plain) => `<figure class="wp fxw${plain ? ' fxp' : ''}" role="img" aria-label="${label}"><div class="fx fx-${kind}" aria-hidden="true">${inner}</div></figure>`;
/* a node: [icon, label, time?, snippet?]. Only a source keeps its icon. A snippet is the real words, attached under the node:
   a string is a message, an array is a short list */
const snip = s => !s ? '' : `<div class="fx-s">${Array.isArray(s) ? `<ol>${s.map(x => `<li>${x}</li>`).join('')}</ol>` : `<p>${s}</p>`}</div>`;
const N = (n, kind = '') => `<div class="fx-i"><p class="fx-n${kind && kind !== 'src' ? ' ' + kind : ''}">${kind === 'src' && n[0] ? ph(n[0]) : ''}<span>${n[1]}</span></p>${n[2] ? `<time>${n[2]}</time>` : ''}${snip(n[3])}</div>`;
const LINE = '<i class="fx-l"></i>', HUB = '<div class="fx-i fx-h"><p class="fx-n hub"><span>Cinder</span><em>Done for you.</em></p></div>';
const band = mids => `<div class="fx-b"><small>Cinder &middot; Done for you.</small>${mids.map(m => N(m)).join(LINE)}</div>`;
let step = 0; const seq = html => { step = 0; return html.replace(/<i class="fx-l">/g, () => `<i class="fx-l" style="--s:${step++}">`); };

const chain = (label, start, mids, after, end, tail = [], plain) => { const n = 2 + mids.length + after.length + tail.length; return fig('chain' + (n >= 6 ? ' fx-long' : n === 5 ? ' fx-mid' : ''), label, seq([N(start, 'src'), band(mids), ...after.map(a => N(a)), N(end, 'out'), ...tail.map(t => N(t))].join(LINE)), plain); };
const col = (side, rows) => `<div class="fx-col ${side}">${rows.map(r => `<div class="fx-row">${r}</div>`).join('')}</div>`;
const fan = (label, ins, outs, cls = '', plain) => fig('fan' + (cls ? ' ' + cls : ''), label, seq(col('l', ins.map(i => N(i, 'src'))) + LINE + HUB + LINE + col('r', outs.map(o => o.map((n, i) => N(n, i === o.length - 1 ? 'out' : '')).join(LINE)))), plain);
const fork = (label, start, mids, rows, plain) => fig('fork', label, seq(N(start, 'src') + LINE + band(mids) + LINE + col('r', rows.map(r => r.map((n, i) => N(n, i === r.length - 1 && r.ok ? 'out' : '')).join(LINE)))), plain);
const loop = (label, n, words, plain) => fig('loop', label, `<i class="fx-ring"><b></b></i><i class="fx-a a1"></i><i class="fx-a a2"></i><i class="fx-a a3"></i><i class="fx-a a4"></i>${N(n[0], 'src')}${N(n[1])}${HUB}${N(n[3], 'out')}${N(n[2])}`, plain).replace('</figure>', `<div class="fx-s fx-sx" aria-hidden="true"><small>${words[0]}</small><p>${words[1]}</p></div></figure>`);
const split = (label, left, me, right, end) => `<figure class="wp fxw fxw-2 fxp" role="img" aria-label="${label}"><div class="fx fx-apart" aria-hidden="true"><small class="fx-t">Everyone else</small><div class="fx-g">${left.slice(0, 2).map(n => N(n, 'off')).join('')}${N(me, 'off me')}${left.slice(2).map(n => N(n, 'off')).join('')}</div></div><div class="fx fx-joined" aria-hidden="true"><small class="fx-t">With Cinder</small>${seq(`<div class="fx-g2">${right.map(n => N(n)).join('')}</div>${LINE}${HUB}${LINE}${N(end, 'out')}`)}</div></figure>`;

/* the hero: a live feed. Each moment comes in on the left, goes through Cinder, and lands on the right with what was done.
   [icon, where, what came in, what we did, how it ended] */
const feed = (label, rows) => `<figure class="wp fxw fdw" role="img" aria-label="${label}"><p class="fd-t" aria-hidden="true">While you were on a job.</p><div class="fd" aria-hidden="true"><div class="fd-c l">${rows.map((r, i) => `<div class="fd-r" style="--i:${i}"><p class="fd-in">${ph(r[0])}<span><small>${r[1]}</small><b>${r[2]}</b></span></p><i class="fd-l"></i></div>`).join('')}</div>${HUB}<div class="fd-c r">${rows.map((r, i) => `<div class="fd-r" style="--i:${i}"><i class="fd-l"></i><div class="fd-out"><p>${r[3]}</p><b>${r[4]}</b></div></div>`).join('')}</div></div></figure>`;

/* the one look inside: a plain list in the CRM's window. No numbers, amounts or names */
const desk = (label, rows) => `<figure class="wp ar" role="img" aria-label="${label}"><div class="ar-cd ar-dk" aria-hidden="true"><p class="mw"><i></i><i></i><i></i></p><p class="ar-hd"><b>Today</b><span>Sample</span></p><ul>${rows.map(r => `<li><i>${ph(r[0])}</i><div><b>${r[1]}</b><span>${r[2]}</span></div><em>${r[3]}</em></li>`).join('')}</ul></div></figure>`;

const ok = r => (r.ok = 1, r), HEY = '&ldquo;Hey, it&rsquo;s [Business]. Sorry we missed you. What can we help with?&rdquo;';
module.exports = {
  ph, HEY,
  homeFeed: feed('A live feed of one evening: a missed call, a Facebook message, a web form and an old quote each go through Cinder and end booked, answered or signed',
    [['phone-x', '9:42 PM &middot; Missed call', 'No voicemail left', `Texted back: ${HEY}`, 'Booked &middot; Thu 9:00 AM'],
      ['facebook-logo', 'Facebook', '&ldquo;Do you do driveways?&rdquo;', 'Answered in your words', 'Visit booked'],
      ['browser', 'Web form', 'Quote request', 'Replied with two open times', 'Estimate booked &middot; Fri 1:00 PM'],
      ['file-text', 'Last week&rsquo;s quote', 'No reply yet', 'Follow-up sent', 'Quote signed']]),
  calls: chain('A missed call gets a text back in seconds, questions answered and a time picked. The job is booked and a reminder goes out', ['phone-x', 'Missed call', '9:42 PM'], [['', 'Text back in seconds', '9:42 PM', HEY], ['', 'Questions answered', '9:44 PM'], ['', 'Time picked', '9:51 PM']], [], ['', 'Booked', 'Thu 9:00 AM'], [['', 'Reminder sent', 'Wed 6:00 PM']], 1),
  quotes: chain('A quote is followed up, questions are handled, a nudge goes out, and the quote is signed', ['file-text', 'Quote sent', 'Mon 4:10 PM'], [['', 'Follow-up', 'Wed 9:00 AM'], ['', 'Questions handled'], ['', 'Nudge', 'Fri 9:00 AM', '&ldquo;Just checking you got the quote. Any questions before we get you on the schedule?&rdquo;']], [], ['', 'Quote signed', 'Fri 2:15 PM']),
  reviews: chain('After the job is finished a thank-you text and a review ask go out, a five-star review comes in, and it shows on Google', ['check-square', 'Job finished', '3:30 PM'], [['', 'Thank-you text', '3:35 PM'], ['', 'Review ask', 'Next day, 10:00 AM', '&ldquo;Thanks again for having us out. If you&rsquo;ve got a minute, a quick review would mean a lot.&rdquo;']], [['', '5-star review']], ['', 'Shows on Google', '', '&ldquo;On time, clean work, and they texted me right back.&rdquo;'], [], 1),
  time: fan('Booking, reminders, invoices and follow-ups run through Cinder, and you just do the work', [['calendar-blank', 'Booking'], ['bell', 'Reminders'], ['receipt', 'Invoices'], ['arrows-clockwise', 'Follow-ups']], [[['', 'You just do the work']]]),
  apart: split('Left: a website guy, an answering service, a review app and an ads agency, none connected, with you in the middle holding it together. Right: the same pieces connected through Cinder',
    [['', 'Website guy'], ['', 'Answering service'], ['', 'Review app'], ['', 'Ads agency']], ['', 'You', 'Duct-taping it together'],
    [['', 'Website'], ['', 'Calls answered'], ['', 'Reviews'], ['', 'Follow-up']], ['', 'You just do the work']),
  desk: desk('The client view on a sample day: every call, message and booking, already handled', [['phone-incoming', 'Missed call', 'Texted back, visit booked', 'Booked'], ['chat-circle', 'Website message', 'Answered in your words', 'Answered'], ['file-text', 'Quote', 'Followed up until signed', 'Signed'], ['star', 'Job finished', 'Review request sent', 'Sent']]),
  leadMap: fan('Calls, forms, Facebook, Instagram and Google all run through Cinder, get answered and get booked', [['phone-incoming', 'Calls'], ['browser', 'Forms'], ['facebook-logo', 'Facebook'], ['instagram-logo', 'Instagram'], ['google-logo', 'Google']], [[['', 'Answered'], ['', 'Booked']]]),
  leadInbox: fan('Texts, Instagram, Facebook, Google and website chat all run into one inbox and get answered', [['chat-circle-text', 'Texts'], ['instagram-logo', 'Instagram'], ['facebook-logo', 'Facebook'], ['google-logo', 'Google'], ['chat-circle', 'Website chat']], [[['', 'One inbox'], ['', 'Answered', '', '&ldquo;Yes, we cover your area. Want a time this week?&rdquo;']]]),
  leadFit: fork('A new lead answers three intake questions. A good fit gets a booked visit, and anyone else is politely closed', ['user-plus', 'New lead', '8:15 AM'], [['', 'Three intake questions', '', ['What do you need done?', 'Where&rsquo;s the job?', 'When do you need it?']]], [ok([['', 'Good fit'], ['', 'Booked visit']]), [['', 'Not a fit'], ['', 'Politely closed']]], 1),
  leadBack: loop('A loop: a past customer gets a timed check-in, replies, books a repeat job, and becomes a past customer again', [['users-three', 'Past customer'], ['', 'Timed check-in'], ['', 'Reply'], ['', 'Repeat job']], ['The check-in', '&ldquo;Hi, it&rsquo;s [Business]. It&rsquo;s been a year since your last service. Want us to come by?&rdquo;'])
};
