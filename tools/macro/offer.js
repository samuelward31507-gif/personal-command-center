// What Cinder sells in 2027. Every price on the site comes from this file: /sites, /sites/pricing and /pricing print it, nothing else types a number.
// The year-end banner is switched in site/config.js (YEAR_END_OFFER) and takes itself down on January 1, 2027.
const { ph } = require('./cc.js'), CAL = 'https://cal.com/audit-call/15min', BOOK = 'Book free 15-minute consultation';
const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', li = l => `<ul>${l.map(x => `<li>${tick}<span>${x}</span></li>`).join('')}</ul>`;
const UNTIL = '2027-01-01T07:00:00Z'; // midnight in Colorado
const SETUP = ['Website setup', '$1,000', 'flat, one time', ['The look of a $10k&ndash;$50k custom site', 'Designed from scratch, zero templates', 'Built for phones first', 'A free homepage preview before you pay']];
const PLANS = [
  ['Care', '$149', 'No minimum', 'Your site stays online, safe and current.', ['Hosting and security', 'Updates when something changes', 'A monthly report of who tapped, called and wrote']],
  ['Speed-to-Lead', '$499', '90-day minimum', 'Everyone who reaches out hears back in seconds.', ['Everything in Care', 'Missed calls texted back', 'Website and ad leads answered', 'Site visits booked on your calendar']],
  ['Close', '$899', '90-day minimum', 'The quotes you already sent get an answer.', ['Everything in Speed-to-Lead', 'Every quote followed up', 'A pipeline that moves itself', 'Reviews asked for and answered']]];
const FULL = ['Custom Full Office', '$2,500&ndash;$7,500', '$1,500&ndash;$3,000', 'Calls, quotes, scheduling, invoices and the paperwork behind them, built around how your office runs. Scoped on a live check-in call.'];
const FINE = [['See it before you pay', 'You see your custom homepage preview before paying a dollar.'], ['Who owns the site', 'Full site ownership transfers to you after 12 consecutive paid months (or via a $1,000 flat buyout anytime).'], ['Minimums', 'Care has none. Speed-to-Lead and Close start with 90 days.'], ['Setup fee', 'Paid once, and non-refundable.']];
/* the banner is in the page and removes itself when the offer is off or over */
const fold = (s, x) => `<details class="sx" open><summary>${s}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6.2 4 4 4-4"/></svg></summary>${x}</details>`;
const promo = () => `<aside class="yo" data-promo data-ends="${UNTIL}"><p><b>Year-End Offer through Dec 31:</b> $0 upfront setup + $149/mo &mdash; paid only after your custom site is built and you love it.</p><a href="${CAL}" data-cta data-track="Year-end offer">${BOOK}</a></aside><script>(function(a){var c=window.CINDER||{};if(c.YEAR_END_OFFER===false||Date.now()>=Date.parse(a.dataset.ends))a.remove()})(document.currentScript.previousElementSibling)</script>`;
const setup = () => `<article class="of-s"><div><h3>${SETUP[0]}</h3><p class="n"><b>${SETUP[1]}</b> ${SETUP[2]}</p></div>${li(SETUP[3])}</article>`;
const plans = () => `<div class="of-p">${PLANS.map(p => `<article><h3>${p[0]}</h3><p class="n"><b>${p[1]}</b>/mo</p><p class="t">${p[2]}</p><p class="d">${p[3]}</p>${fold('What&rsquo;s included', li(p[4]))}</article>`).join('')}</div>`;
const full = () => `<article class="of-f"><div><h3>${FULL[0]}</h3><p class="d">${FULL[3]}</p></div><p class="n"><b>${FULL[1]}</b> build</p><p class="n"><b>${FULL[2]}</b>/mo</p></article>`;
const fine = () => `<dl class="of-n">${FINE.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>`;
const COST = 'Setup is $1,000 flat. Then a monthly plan: Care is $149/mo, Speed-to-Lead is $499/mo and Close is $899/mo. You see your custom homepage preview before paying a dollar.';
const OWN = 'Full site ownership transfers to you after 12 consecutive paid months (or via a $1,000 flat buyout anytime).';
const STOP = 'Care has no minimum, so you can stop any month. Speed-to-Lead and Close start with 90 days. ' + OWN;
module.exports = { fold, UNTIL, SETUP, PLANS, FULL, FINE, COST, OWN, STOP, BOOK, CAL, promo, setup, plans, full, fine, li, stack: () => `<div class="of">${setup()}${plans()}${full()}${fine()}</div>` };
