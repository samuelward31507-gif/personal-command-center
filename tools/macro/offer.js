// What Cinder sells in 2027. Every price on the site comes from this file: /sites, /sites/pricing and /pricing print it, nothing else types a number.
// The year-end banner is switched in site/config.js (YEAR_END_OFFER) and takes itself down on January 1, 2027.
const { cc, site, ph, pill, head } = require('./cc.js'), CAL = 'https://cal.com/audit-call/15min', BOOK = 'Book your free 15-minute consultation';
const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const UNTIL = '2027-01-01T07:00:00Z'; // midnight in Colorado
const NINETY = 'The monthly runs for at least 90 days from the day it starts, so the first 3 monthly payments are owed even if you stop sooner. After that it&rsquo;s month to month.';
/* every price in one Cinder window: icon, name, what it takes off the owner, minimum, price. The page tells, the call sells */
const LINE = (i, n, w, m, p, u, on) => `<div class="pz${on ? ' on' : ''}">${ph(i)}<p><b>${n}</b><span>${w}</span></p><p class="pz-m">${m}</p><p class="pz-p"><b>${p}</b><span>${u}</span></p></div>`;
const board = () => cc({ ws: site('Cinder', 'C'), on: 'Bookings', title: 'What it costs', live: '2027 prices', cls: 'nr pzw', body: `<div class="pzs">${head('Once', 'To get you online')}${LINE('browser', 'Your website, built for you', 'You see your homepage before paying a dollar', '', '$1,000', 'once')}
${head('Every month', 'Pick how much we take off you')}${LINE('check-circle', 'Care', 'Your website keeps bringing people in, and you never touch it', 'Month to month', '$149', 'a month')}${LINE('phone', 'Speed-to-Lead', 'Missed calls stop turning into lost jobs', pill('Recommended', 'hi') + '<i>90-day minimum</i>', '$499', 'a month', 1)}${LINE('file-text', 'Close', 'Quotes get chased, and you get your evenings back', '90-day minimum', '$899', 'a month')}
${head('Custom Full Office', 'Scoped with you on a live check-in call')}${LINE('list-checks', 'The whole desk, handled', 'Calls, quotes, scheduling, invoices and the paperwork', '$2,500&ndash;$7,500 to build', '$1,500&ndash;$3,000', 'a month')}</div>` });
const OWN = 'Pay the setup fee and the site is yours as soon as it&rsquo;s paid.', OWN0 = 'On the $0 year-end offer, it becomes yours after 12 consecutive paid months, or any time with a $1,000 buyout.';
const FINE = [['You see it first', 'You see your custom homepage preview before paying a dollar. Setup is paid once, and it&rsquo;s non-refundable.'], ['The website is yours', OWN + ' ' + OWN0], ['Care', 'Month to month, with no minimum.'], ['Speed-to-Lead and Close', NINETY]];
const fold = (s, x) => `<details class="sx" open><summary>${s}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6.2 4 4 4-4"/></svg></summary>${x}</details>`;
/* the banner is in the page and removes itself when the offer is off or over */
const promo = () => `<aside class="yo" data-promo data-ends="${UNTIL}"><p><b>Year-End Offer through Dec 31:</b> $0 upfront setup + $149/mo &mdash; paid only after your custom site is built and you love it.</p><a href="${CAL}" data-cta data-track="Year-end offer">${BOOK}</a></aside><script>(function(a){var c=window.CINDER||{};if(c.YEAR_END_OFFER===false||Date.now()>=Date.parse(a.dataset.ends))a.remove()})(document.currentScript.previousElementSibling)</script>`;
const fine = () => `<dl class="pn">${FINE.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>`;
const COST = 'Setup is $1,000, once. Then a monthly plan if you want one: Care is $149/mo, Speed-to-Lead is $499/mo and Close is $899/mo. You see your custom homepage preview before paying a dollar.';
const OWNF = 'Yes. ' + OWN + ' ' + OWN0, STOP = 'Care is month to month, so you can stop any time. On Speed-to-Lead and Close: ' + NINETY.charAt(0).toLowerCase() + NINETY.slice(1);
module.exports = { fold, UNTIL, FINE, COST, OWN: OWNF, STOP, NINETY, BOOK, CAL, promo, stack: () => `<figure class="wp">${board()}</figure>${fine()}` };
