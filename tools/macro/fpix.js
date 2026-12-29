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
  invoicing: [null,
    L => tl(L, [['Friday, 4:12 PM', 'The invoice goes out', '$1,850, with the pay link.'], ['Monday, 9:00 AM', 'A quick reminder', 'Friendly, in your words.'], ['Their reply', '&ldquo;Paid, sorry about that!&rdquo;', 'It stops.'], ['Then', 'It says thanks', 'Nothing more is sent.']]),
    L => pl(L, [['Your pay link', 'The money goes from your customer to you.'], ['Reminders', 'Day 3 and day 7.'], ['Still unpaid', 'You&rsquo;re told, with the amount.']])],
  bookkeeping: [null,
    L => ti(L, [['camera', 'Harbor Roasters', 'Photo, $364.26. Matched'], ['envelope-simple', 'City Water', 'Email, $88.10. Matched'], ['file-pdf', 'PackRight', 'PDF, $142.00. Matched']], ['question', 'Oak St Market', 'Photo, $31.75. Which month?']),
    L => qa(L, 'Lunch for the crew', 'You, once', '$31.75 at Oak St Market on Tuesday. Shop supplies or lunch?', ['Asked once', 'Filed under team meals from now on'])],
  dispatch: [null,
    L => tl(L, [['Maya', '&ldquo;Lunch is running 45 over&rdquo;', 'One tap.'], ['The day shifts', 'Theo leaves at 2:15 now', 'He gets his part.'], ['The customer', 'The garden party knows', 'He&rsquo;ll be there at 2:40.'], ['You', 'Hear about it last', 'Nothing left to fix.']]),
    L => gt(L, [['Can they do it?', 'Maya and Priya can.'], ['Are they close?', 'Maya is nearby. Priya is across town.'], ['Do they have time?', 'Maya is free at 2. Theo is driving.']], ['Best fit: Maya', 'You can always overrule it.'], ['Backup: Priya', 'Theo is a no that day.'])],
  'job-updates': [null,
    L => tl(L, [['Checked in', '&ldquo;Your bike is in line.&rdquo;', 'We&rsquo;ll text when we start.'], ['On the stand', '&ldquo;We&rsquo;ve started on your bike.&rdquo;', 'Ready this afternoon.'], ['Done', '&ldquo;New brake cable, gears tuned.&rdquo;', 'Open until 6.'], ['Their reply', '&ldquo;On my way!&rdquo;', 'It lands in your inbox.']]),
    L => wk(L, 'What sends a text', ['Moved to the back shelf', 'No text. That one&rsquo;s just for you.'], [['Checked in', 'Yes'], ['On the stand', 'Yes'], ['Waiting on a part', 'Yes, with a new time'], ['Back shelf', 'No']])],
  hiring: [null,
    L => du(L, [['Within a minute', '&ldquo;Can you work weekends?&rdquo;', 'Tess: yes, both days.'], ['Next', '&ldquo;When could you start?&rdquo;', 'Monday.'], ['A fit', '&ldquo;Want to come in Wednesday at 3:00?&rdquo;', 'No forms and no logins.']]),
    L => gt(L, [['Works weekends', 'Must have.'], ['Experience', 'Nice to have.'], ['Said yes to everything', 'Offers a time.']], ['A fit', 'Picks an interview time.'], ['Close', 'Comes to you. You decide.'])],
  'team-assistant': [null,
    L => ak(L, 'What do we charge for a puppy first visit?', 'Asked by the front desk', ['$68. That covers the exam and the first vaccine.', 'It&rsquo;s on page 2 of your price list.', 'A second puppy is $50 on the same visit.'], 'It answers with the page it came from.'),
    L => pl(L, [['Prices, hours, policies', 'From your playbook.'], ['How we do things', 'From your playbook.'], ['Something new', 'It asks you, then keeps it.'], ['Anything about a person', 'Always you.']])],
  'field-notes': [null,
    L => tk(L, [['ruler', 'Living room, 18 ft', 'On the floor plan.'], ['list-checks', '2 linen samples', 'On the order list.'], ['calendar-check', 'Sofa by March 1', 'On your calendar.'], ['question', '&ldquo;Maybe a darker oak?&rdquo;', 'Comes back as a question.']]),
    L => du(L, [['From the crew', '&ldquo;El sof&aacute; llega el jueves&rdquo;', 'Spoken in Spanish.'], ['Filed as', 'Sofa arrives Thursday', 'In English.'], ['Kept', 'The recording', 'With the notes.']])],
  reports: [null,
    L => ak(L, 'What needs a decision?', 'Names, not charts', ['Priya S. asked if the price can move. 9 days.', 'Owen B. opened his quote twice this week. 6 days.', 'Elm Ave: two reminders, no reply. 30 days late.'], 'Who&rsquo;s waiting, how long, and what they asked.'),
    L => pp(L, 'Monday, 7:00 AM', 'Your report', 'Only what needs a decision.', [['When', 'Monday, 7:00 AM'], ['How', 'Text, with a link'], ['Who gets it', 'You and Dana'], ['A quiet week', 'Says so, in one line']], 'On the day and time you pick.')],
  'call-review': [null,
    L => tl(L, [['2:18 PM', '&ldquo;How much is the deposit?&rdquo;', 'Alicia N.'], ['The answer', '&ldquo;Nine hundred, non-refundable.&rdquo;', 'The exact line.'], ['Then', 'Eleven seconds of silence', 'Where the call turned.'], ['The end', '&ldquo;Let me think about it&rdquo;', 'With something to try.']]),
    L => gt(L, [['Callers told it&rsquo;s recorded', 'Always.'], ['Who can see calls', 'You choose.'], ['Went well', 'Filed quietly.']], ['Most calls', 'Filed quietly.'], ['Went badly', 'Flagged to you.'])],
  'custom-agents': [
    L => sx(L, 'One wholesale order', 'A line for every step', [['envelope-simple', 'Read the email', 'Juniper Cafe, 12 bags by Thursday', 'Done'], ['tag', 'Priced it', 'From their wholesale sheet', 'Done'], ['package', 'Checked stock', 'Enough house blend', 'Done'], ['hand-palm', 'Over $1,000', 'You said to ask', 'Asks you']]),
    L => gt(L, [['Read, sort, fill in', 'On its own.'], ['Replies you&rsquo;ve approved before', 'On its own.'], ['Spend or refund money', 'It stops.']], ['Inside your rules', 'It carries on.'], ['Something new', 'Stops and comes to you.']),
    L => tl(L, [['First', 'It runs on last month', 'Old work, before any new work.'], ['Order 41 of 60', '&ldquo;I got $212. You charged $205.&rdquo;', 'It asks which is right.'], ['You', '&ldquo;205, they get free delivery&rdquo;', 'One answer.'], ['From now on', 'Free delivery for Juniper', 'It remembers.']])],
  integrations: [
    L => ti(L, [['calendar-check', 'Calendar', 'Thursday, 6 PM'], ['book-open', 'Your books', 'Customer created'], ['envelope-simple', 'Email list', 'Joined as a trial'], ['bell', 'Reminder', 'Goes out Wednesday']], ['pencil-simple', 'One form', 'Nina B., trial class. Typed once.']),
    null,
    L => pl(L, [['Website form', 'To your calendar and your books.'], ['Phone and text', 'One customer record.'], ['Payments', 'Into your books.'], ['Something unusual', 'We check first, before you pay for anything.']])],
  'custom-builds': [null,
    L => pp(L, 'In writing', 'Scope, written with you', 'Your yes, before anything is built.', [['What it will do', 'Match each bill to its order'], ['What it won&rsquo;t do', 'Pay anything'], ['Timeline', 'Agreed before we start'], ['Cost', 'Agreed before we start']], 'One page of plain English.'),
    L => tl(L, [['You text us', 'A new supplier starts Monday', 'Northside.'], ['We ask', 'For one of their bills', 'To teach it the layout.'], ['You', 'Send one', 'That&rsquo;s all.'], ['Done', 'Tested on it', 'Reads fine.']])],
  websites: [null, X.wbr, X.wbc]
};

/* the page's own drawing (null) carries the colour backdrop. Where it is the first section, the second section goes first, so a diagram sits between the hero's colour and the next one */
const ORDER = {}; for (const [k, v] of Object.entries(P)) ORDER[k] = v[0] === null ? [1, 0, ...v.map((_, i) => i).slice(2)] : v.map((_, i) => i);
ORDER['after-hours'] = [0, 1, 2]; ORDER['lead-vetting'] = [1, 0, 2]; ORDER['win-backs'] = [1, 0, 2]; ORDER.campaigns = [1, 0, 2]; ORDER['local-search'] = [1, 0, 2, 3]; ORDER['job-photos'] = [0, 1, 2]; for (const k of ['phone-agent', 'website-chat', 'social-messages', 'estimates', 'proposals', 'follow-up', 'booking', 'reminders', 'reviews', 'review-replies', 'referrals']) ORDER[k] = [1, 0, 2]; ORDER['maintenance-reminders'] = [1, 0, 2];
module.exports = { P, ORDER };
