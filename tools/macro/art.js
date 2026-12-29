/* Outcome pictures: what the owner and their customer actually see. A lock screen, a text thread, a week of jobs,
   a review. Monochrome, on the wallpaper. No dollar amounts, counts or stats: times, names and plain labels only. */
const ICO = require('./phosphor.json');
const ph = n => { const d = ICO['r:' + n]; if (!d) throw Error('no icon ' + n); return `<svg class="ph" viewBox="0 0 256 256" aria-hidden="true">${d}</svg>`; };
const fig = (kind, label, inner) => `<figure class="wp ar ar-${kind}" role="img" aria-label="${label}">${inner}</figure>`;
const DOTS = '<p class="mw" aria-hidden="true"><i></i><i></i><i></i></p>';
const phone = (inner, cls = '') => `<div class="ar-ph${cls ? ' ' + cls : ''}" aria-hidden="true"><i class="ar-isl"></i>${inner}</div>`;

/* a lock screen with a short stack of notifications: [icon, app, when, title, line] */
const lock = (label, notes, day = 'Thursday') => fig('lock', label, phone(`<p class="ar-day">${day}</p><p class="ar-clk">9:41</p><ul class="ar-nt">${notes.map(n => `<li><i>${ph(n[0])}</i><div><p><b>${n[1]}</b><time>${n[2]}</time></p><p class="t">${n[3]}</p><p>${n[4]}</p></div></li>`).join('')}</ul>`));

/* the text thread a customer gets: '>' from the business, '<' from the customer, '=' a centered note */
const sms = (label, name, lines) => fig('sms', label, phone(`<p class="ar-who"><i>${name[0]}</i><b>${name}</b></p><div class="ar-th">${lines.map(l => l[0] === '=' ? `<p class="n">${l.slice(1)}</p>` : `<p class="${l[0] === '>' ? 'o' : 'i'}">${l.slice(1)}</p>`).join('')}</div>`, 'ar-msg'));

/* a week filling with booked jobs: [[day, date, [[time, job] ...]] ...]; a job marked '+' was booked for them */
const week = (label, days) => fig('week', label, `<div class="ar-cd ar-wk" aria-hidden="true">${DOTS}<p class="ar-hd"><b>This week</b><span>Sample</span></p><div class="ar-wg">${days.map(d => `<div><p><b>${d[0]}</b><span>${d[1]}</span></p>${d[2].map(j => `<p class="j${j[2] ? ' new' : ''}"><time>${j[0]}</time><span>${j[1]}</span></p>`).join('')}</div>`).join('')}</div></div>`);

/* one review landing, and the reply waiting */
const review = (label, who, words, reply) => fig('review', label, `<div class="ar-cd ar-rv" aria-hidden="true"><p class="ar-src">${ph('google-logo')}<span>New review on Google</span><time>now</time></p><p class="ar-st">${ph('star').repeat(5)}</p><p class="ar-q">${words}</p><p class="ar-by">${who}</p><div class="ar-rp"><p><b>Your reply, drafted</b></p><p>${reply}</p><p class="ar-ok"><span>Post reply</span><span>Edit</span></p></div></div>`);

/* messages from every place people write, each one answered: [icon, place, who, what they asked, what happened] */
const inbox = (label, rows) => fig('inbox', label, `<ul class="ar-ib" aria-hidden="true">${rows.map(r => `<li><i>${ph(r[0])}</i><div><p><b>${r[2]}</b><span>${r[1]}</span></p><p>${r[3]}</p></div><em>${ph('check-circle')}${r[4]}</em></li>`).join('')}</ul>`);

/* a few questions asked before the owner is involved, and what came of it */
const intake = (label, who, qa, end) => fig('intake', label, `<div class="ar-cd ar-in" aria-hidden="true"><p class="ar-hd"><b>${who}</b><span>Asked before they reach you</span></p><dl>${qa.map(q => `<div><dt>${q[0]}</dt><dd>${q[1]}</dd></div>`).join('')}</dl><p class="ar-end">${ph('check-circle')}<b>${end[0]}</b><span>${end[1]}</span></p></div>`);

/* a short note to a past customer, and their answer */
const note = (label, to, subject, body, back) => fig('note', label, `<div class="ar-cd ar-nl" aria-hidden="true"><p class="ar-to"><span>To</span><b>${to}</b></p><p class="ar-to"><span>Subject</span><b>${subject}</b></p><div class="ar-bd">${body.map(b => `<p>${b}</p>`).join('')}</div><p class="ar-bk">${ph('arrow-bend-down-right')}<span><b>${back[0]}</b> ${back[1]}</span></p></div>`);

/* one quote, followed until it gets an answer: [when, what happened] */
const trail = (label, title, who, steps) => fig('trail', label, `<div class="ar-cd ar-tr" aria-hidden="true"><p class="ar-hd"><b>${title}</b><span>${who}</span></p><ol>${steps.map((s, i) => `<li${i === steps.length - 1 ? ' class="on"' : ''}><time>${s[0]}</time><p>${s[1]}</p></li>`).join('')}</ol></div>`);

/* the one look inside: a plain day, in the same window the CRM uses. No money, no counts */
const desk = (label, biz, rows) => fig('desk', label, `<div class="ar-cd ar-dk" aria-hidden="true">${DOTS}<p class="ar-hd"><b>${biz}</b><span>Sample</span><em>Today</em></p><ul>${rows.map(r => `<li><time>${r[0]}</time><i>${ph(r[1])}</i><div><b>${r[2]}</b><span>${r[3]}</span></div><em>${r[4]}</em></li>`).join('')}</ul></div>`);

const A = {
  homeLock: lock('A phone lock screen: a job booked, a five-star review and a quote accepted, all while the owner was working', [
    ['calendar-check', 'Cinder', 'now', 'New job booked: Thu 9:00 AM', 'Driveway gate install, Sarah M.'],
    ['star', 'Cinder', '12m ago', 'New 5-star review', 'From Devon P. on Google. Reply drafted.'],
    ['check-circle', 'Cinder', '1h ago', 'Quote accepted', 'Courtyard gate, Derek H.']]),
  leadLock: lock('A phone lock screen: a missed call answered, a message replied to and a visit booked', [
    ['phone-incoming', 'Cinder', 'now', 'Missed call answered', 'Sarah M. got a text back and picked a time.'],
    ['chats', 'Cinder', '20m ago', 'Instagram message answered', 'Asked about hours. Replied in your words.'],
    ['calendar-check', 'Cinder', '1h ago', 'New job booked: Fri 1:00 PM', 'Site visit, Kendra C.']]),
  callSms: sms('The text thread a customer gets right after a missed call, ending in a booked visit', 'Ironcrest', ['=Missed call, 2:14 PM', '>Hi, it&rsquo;s Ironcrest. Sorry we missed you, we&rsquo;re on a job. What can we help with?', '<I need a driveway gate installed', '>Happy to. For a site visit, Thu 9:00 AM or Fri 1:00 PM?', '<Thursday works', '=Booked, Thu 9:00 AM']),
  week: week('A week calendar filling with booked jobs', [
    ['Mon', '14', [['8:00 AM', 'Fence repair'], ['1:00 PM', 'Site visit', 1]]], ['Tue', '15', [['9:30 AM', 'Gate service', 1]]], ['Wed', '16', [['8:00 AM', 'Railing install'], ['3:00 PM', 'Site visit', 1]]],
    ['Thu', '17', [['9:00 AM', 'Driveway gate install', 1], ['2:00 PM', 'Estimate', 1]]], ['Fri', '18', [['1:00 PM', 'Site visit', 1]]]]),
  review: review('A new five-star Google review, with a reply already drafted', 'Devon P.', 'On time, clean work, and they texted me back right away.', 'Thanks, Devon. Glad the gate turned out the way you wanted.'),
  inbox: inbox('Messages from Instagram, Facebook, Google and the website, each one answered', [
    ['instagram-logo', 'Instagram', 'Tyrell M.', 'Do you work Saturdays?', 'Answered'], ['facebook-logo', 'Facebook', 'Ana W.', 'Can I get an estimate?', 'Booked'],
    ['google-logo', 'Google', 'Greg P.', 'Are you open today?', 'Answered'], ['chat-circle', 'Website chat', 'Site visitor', 'Do you service my area?', 'Answered']]),
  intake: intake('Three questions asked before the owner is involved, and a visit booked for a good fit', 'Hannah W.', [['What do you need?', 'A new gate for the driveway'], ['Where&rsquo;s the job?', 'Inside your service area'], ['When do you need it?', 'This month']], ['Good fit', 'Booked Thu 10:00 AM']),
  note: note('A short note to a past customer, and their reply asking to book', 'Ruth A.', 'Time for your yearly gate service?', ['Hi Ruth, it&rsquo;s Ironcrest. It&rsquo;s been about a year since we serviced your gate.', 'Want us to come by next week?'], ['Ruth replied:', 'Yes please, Tuesday morning.']),
  trail: trail('One quote followed up until the customer says yes', 'Courtyard gate quote', 'Derek H.', [['Mon', 'Quote sent the same day'], ['Wed', 'Checked in, in your words'], ['Fri', 'Answered his question about timing'], ['Mon', 'Quote accepted']]),
  desk: desk('One sample day in the client view: every call, message and booking, already handled', 'Ironcrest', [
    ['9:14 AM', 'phone-incoming', 'Sarah M.', 'Missed call', 'Visit booked'], ['9:52 AM', 'chat-circle', 'Devon P.', 'Website message', 'Answered'],
    ['10:42 AM', 'file-text', 'Derek H.', 'Courtyard gate quote', 'Accepted'], ['12:06 PM', 'star', 'Kendra C.', 'Review request', 'Sent']])
};
module.exports = A;
