/* one picture per section of the smaller pages, drawn from that section's own sample. null keeps the page's own drawing (its one colour backdrop besides the hero) */
const { tl, sx, track: tk, qa, paper: pp, plates: pl, ring: rg, tiles: ti, frame, duo, gate: gt, ask: ak, week: wk } = require('./pix.js');
const X = require('./pix2.js');
const du = (L, items) => tl(L, items); /* three stops on the running line: the framed version sat on a second colour backdrop and crowded its labels */
const P = {
  'local-search': [X.lsm, X.lsa, X.lsw, X.lsc],
  'job-photos': [X.jpf, X.jpc, X.jpg],
  reviews: [X.rvc, X.rvd, X.rvm],
  'review-replies': [X.rrg, X.rrd, X.rrt],
  referrals: [X.rft, X.rfk, X.rfp],
  answering: [
    L => tl(L, [['2:14 PM', 'A missed call', 'You&rsquo;re on a job.'], ['Seconds later', 'A text from your number', '&ldquo;What can we help with?&rdquo;'], ['Their reply', 'An estimate, 14 Oak St', 'Any day this week.'], ['Offered', 'Wed 1, Thu 2 or Fri 8', 'Times you&rsquo;re really free.'], ['Booked', 'Thursday, 2:00 PM', 'On your calendar.']]),
    L => sx(L, 'While you were busy', 'All there when you put your tools down', [['calendar-check', 'Jordan P.', 'Estimate, 14 Oak St', 'Thu 2:00 PM'], ['chat-circle', 'Ana W.', 'Asked about Saturday hours', 'Answered'], ['phone-x', 'Unknown number', 'No reply to the text', 'Left alone']]),
    X.xwr],
  'phone-agent': [X.xst, X.pwv, X.xnt],
  'website-chat': [X.xve, X.pmp, X.prl],
  'social-messages': [X.xif, X.xsq, X.xtm],
  'lead-vetting': [X.psc, X.pdr, X.pfk],
  'after-hours': [X.arc, X.ntf, X.xhs],
  campaigns: [X.chs, X.cbr, X.ccn],
  'win-backs': [X.wls, X.wch, X.wct],
  'maintenance-reminders': [X.mar, X.mwk, X.mls],
  estimates: [X.eml, X.eed, X.ewh],
  proposals: [X.prd, X.psr, X.pbk],
  'follow-up': [X.fdr, X.ftr, X.fct],
  booking: [X.bly, X.bsb, X.brl],
  reminders: [X.rsw, X.rcp, X.rnm],
  invoicing: [X.oia, X.oib, X.oic],
  bookkeeping: [X.oba, X.obb, X.obc],
  dispatch: [X.oda, X.odb, X.odc],
  'job-updates': [X.oja, X.ojb, X.ojc],
  hiring: [X.oha, X.ohb, X.ohc],
  'team-assistant': [X.ota, X.otb, X.otc],
  'field-notes': [X.nfa, X.nfb, X.nfc],
  reports: [X.nra, X.nrb, X.nrc],
  'call-review': [X.nca, X.ncb, X.ncc],
  'custom-agents': [X.naa, X.nab, X.nac],
  integrations: [X.nia, X.nib, X.nic],
  'custom-builds': [X.nba, X.nbb, X.nbc],
  websites: [null, X.wbr, X.wbc]
};

/* the page's own drawing (null) carries the colour backdrop. Where it is the first section, the second section goes first, so a diagram sits between the hero's colour and the next one */
const ORDER = {}; for (const [k, v] of Object.entries(P)) ORDER[k] = v[0] === null ? [1, 0, ...v.map((_, i) => i).slice(2)] : v.map((_, i) => i);
ORDER['after-hours'] = [0, 1, 2]; ORDER['lead-vetting'] = [1, 0, 2]; ORDER['win-backs'] = [1, 0, 2]; ORDER.campaigns = [1, 0, 2]; ORDER['local-search'] = [1, 0, 2, 3]; ORDER['job-photos'] = [0, 1, 2]; ORDER.integrations = [0, 1, 2]; for (const k of ['phone-agent', 'website-chat', 'social-messages', 'estimates', 'proposals', 'follow-up', 'booking', 'reminders', 'reviews', 'review-replies', 'referrals', 'invoicing', 'bookkeeping', 'dispatch', 'job-updates', 'hiring', 'team-assistant', 'field-notes', 'reports', 'call-review', 'custom-agents', 'custom-builds']) ORDER[k] = [1, 0, 2]; ORDER['maintenance-reminders'] = [1, 0, 2];
module.exports = { P, ORDER };
