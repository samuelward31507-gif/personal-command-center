// The four pillars every build belongs to. The side menu, /everything, the "It works with the rest" block and the little label over
// each build page all come from this list. After changing it: node tools/black-pages/pillars.js (rewrites the menu in site/index.html), then convert.js.
const P = [
  { id: 'presence', name: 'Social &amp; online presence', short: 'Online presence', why: 'People look you up before they call, so what they find decides whether you hear from them at all.', items: [['/websites', 'Websites'], ['/local-search', 'Local search'], ['/job-photos', 'Job photos to posts'], ['/reviews', 'Reviews'], ['/review-replies', 'Review replies'], ['/referrals', 'Referrals']] },
  { id: 'marketing', name: 'Marketing &amp; lead capture', short: 'Marketing', why: 'Every call, message and past customer is a chance at new business, and most go cold because nobody got to them in time.', items: [['/answering', 'Answering'], ['/phone-agent', 'Phone agent'], ['/website-chat', 'Website chat'], ['/social-messages', 'Messages and DMs'], ['/lead-vetting', 'Lead vetting'], ['/after-hours', 'After hours'], ['/campaigns', 'Email and text campaigns'], ['/win-backs', 'Win-backs'], ['/maintenance-reminders', 'Service reminders']] },
  { id: 'sales', name: 'Sales &amp; follow-up', short: 'Sales', why: 'Interest fades when an answer takes days, so quick quotes, easy booking and steady follow-up win work you already earned a shot at.', items: [['/estimates', 'Estimates'], ['/proposals', 'Proposals'], ['/follow-up', 'Follow-up'], ['/booking', 'Booking'], ['/reminders', 'Reminders']] },
  { id: 'operations', name: 'Operations &amp; custom', short: 'Operations', why: 'The work behind the work eats the same hours every week, whatever you sell, and those are hours you could have back.', items: [['/invoicing', 'Invoices'], ['/bookkeeping', 'Bookkeeping prep'], ['/dispatch', 'Scheduling and dispatch'], ['/job-updates', 'Job updates'], ['/hiring', 'Hiring'], ['/team-assistant', 'Team assistant'], ['/field-notes', 'Field notes'], ['/reports', 'Reports'], ['/call-review', 'Call review'], ['/custom-agents', 'Custom agents'], ['/integrations', 'Tool connections'], ['/custom-builds', 'Custom builds']] },
];
const link = (x, c = '') => `<a href="${x[0]}"${c}>${x[1]}</a>`;
const nav = () => `<div class="k">${P.map((p, i) => `<button type="button" class="gb" aria-expanded="false" aria-controls="gr${i + 1}">${p.name}<svg class="cv" viewBox="0 0 16 16" aria-hidden="true"><path d="m6.2 4 4 4-4 4"/></svg></button><div class="gp" id="gr${i + 1}"><ul aria-label="${p.name}">${p.items.map(x => `<li>${link(x)}</li>`).join('')}</ul></div>`).join('')}</div>`;
module.exports = { P, link, nav };
if (require.main === module) {
  const fs = require('fs'), f = require('path').resolve(__dirname, '../../site/index.html'); let h = fs.readFileSync(f, 'utf8');
  const a = h.indexOf('<div class="k"><button'), b = h.indexOf('</li><li><a href="/sites">', a); if (a < 0 || b < 0) throw Error('menu moved');
  fs.writeFileSync(f, h.slice(0, a) + nav() + h.slice(b)); console.log(P.reduce((n, p) => n + p.items.length, 0), 'builds in the menu');
}
