# Follow-up, rebuilt on the kit. Signature: open quotes on a day counter; check-ins tick off on days 2 and 5, one says yes, one asks about price and comes to you. Prefix xf-.
AKNEW.add('follow-up')
_XF_Q = [('Jordan P.', 'Full install', 'y'), ('Dana R.', 'Repair', 'n'), ('Owen B.', 'Replacement', 'p'), ('Priya S.', 'Large install', 'w')]
def _xf_hero():
    rows = ''.join('<div class="xf-r q%d"><div class="xf-who"><i>%s</i><div><b>%s</b><span>%s</span></div></div><div class="xf-dots">%s</div><em class="ak-chip xf-st">Waiting</em></div>'
                   % (k, n[0], n, j, ''.join('<u class="d%d"></u>' % d for d in range(4))) for k, (n, j, s) in enumerate(_XF_Q))
    msgs = ('<div class="xf-ms"><p class="xf-m ak-h a1"><b>To Jordan &middot; Day 2</b>Any questions on the quote? Happy to walk you through it.</p>'
            '<p class="xf-m in ak-h a2"><b>Jordan</b>Let&rsquo;s do it.</p>'
            '<p class="xf-m in ak-h a3"><b>Owen &middot; Day 5</b>Bit more than we hoped to spend.</p>'
            '<p class="xf-m ak-h a4"><b>To Owen</b>No problem. Here is a smaller option, and financing if that helps.</p></div>')
    inner = ak_win('<div class="xf-hw"><div class="xf-l"><div class="xf-hd"><b>Open quotes</b><div class="xf-day">Day <span class="xf-n">0</span></div></div>%s'
                   '<div class="xf-ax"><span>Sent</span><span>Day 2</span><span>Day 5</span><span>Day 10</span></div></div>%s</div>' % (rows, msgs), who='Follow-up')
    st = lambda k, cls, txt: [['add', '.q%d .xf-st' % k, cls, 0], ['text', '.q%d .xf-st' % k, txt, 0]]
    steps = [['wait', 600], ['add', '.d0', 'on', 700], ['text', '.xf-n', '2', 0], ['add', '.q0 .d1', 'on', 120], ['add', '.q1 .d1', 'on', 120], ['add', '.q2 .d1', 'on', 120], ['add', '.q3 .d1', 'on', 300],
             ['add', '.a1', 'on', 1100], ['add', '.a2', 'on', 500]] + st(0, 'g', 'Accepted') + [['add', '.q0', 'done', 1100],
             ['text', '.xf-n', '5', 0], ['add', '.q1 .d2', 'on', 120], ['add', '.q2 .d2', 'on', 120], ['add', '.q3 .d2', 'on', 600],
             ['add', '.a3', 'on', 500]] + st(2, 'o', 'Needs you') + [['add', '.a4', 'on', 1200], ['text', '.xf-n', '10', 0], ['add', '.q1 .d3', 'on', 120], ['add', '.q3 .d3', 'on', 500]] + st(1, '', 'Said no') + [['add', '.q1', 'done', 3200]]
    return ak_play(inner, steps, cls='xf-pl')
def _xf_price():
    return ('<div class="xf-pv"><p class="xf-m in"><b>Customer</b>That&rsquo;s more than I wanted to spend.</p>'
            '<div class="xf-split"><div class="ak-card"><b>Answered for you</b><span>A smaller option, or your financing</span></div><div class="ak-card k"><b>Comes to you</b><span>Real price negotiation, with the thread so far</span></div></div></div>')

def _xf_story_vis():
    it = [('xfs-out', 'Mon', 'Here is your quote from Cinder Revenue for the full install.'), ('xfs-out', 'Day 2', 'Any questions on the quote? Happy to walk you through it.'),
          ('xfs-out', 'Day 5', 'Still happy to hold your date if you want it.'), ('xfs-in', 'Day 6', 'Sorry, crazy week. Let&rsquo;s do it.')]
    msgs = ''.join('<div class="xfs-m %s xfs-s%d"><em>%s</em><p>%s</p></div>' % (d, k, w, t) for k, (d, w, t) in enumerate(it))
    rail = ''.join('<i class="r%d"><span>%s</span></i>' % (k, w) for k, w in enumerate(['Sent', 'Day 2', 'Day 5', 'Answer']))
    return ('<div class="xfs"><div class="xfs-rail">%s</div><div class="xfs-th"><div class="xfs-hd"><b>Jordan P.</b><span>Full install quote</span><em class="ak-chip xfs-st"><span class="xfs-o">Open</span><span class="xfs-w">Won</span></em></div>%s'
            '<div class="xfs-won ak-card">%s<div><b>Won</b><span>The check-ins stopped on their own.</span></div></div></div></div>' % (rail, msgs, ak_ic('check', 'g')))
FOLLOW_UP = (ak_hero_center('Follow-up', 'Every quote gets chased.<br>Until it is a yes or a no.', 'Most people do not say no. They get busy, then book whoever checked in. This checks in for you.', below=_xf_hero(), cls='xf-h')
            + ak_vgrid('The schedule.', 'Days 2, 5 and 10. Then monthly. It stops the moment there is a yes, a no, or paid.', [
 (mc('Quote #1042', 'Sent', 'From you', mc_doc('New install, 14 Oak St', [90, 70, 50]), 'b'), 'Sent', 'The quote goes out from you.'),
 (mc('Day 2', 'Text', 'Questions?', mc_chat([('o', 'Hi Jordan, any questions on the quote?')]), 'b'), 'Day 2', 'Any questions on the quote?'),
 (mc('Day 5', 'Text', 'Hold the date', mc_chat([('o', 'Still happy to hold Thursday for you.')]), 'p'), 'Day 5', 'Still happy to hold your date.'),
 (mc('Day 10', 'Last check', 'Before quiet', mc_chat([('o', 'One last check before I close this out.'), ('i', 'Yes, go ahead.')]), 'o'), 'Day 10', 'One last check before it goes quiet.'),
 (mc('Monthly', 'Light', 'Until they answer', mc_steps([('Dec', 'Check-in', 1), ('Jan', 'Check-in', 1), ('Feb', 'Stopped: yes', 1)], 'g'), 'g'), 'Monthly', 'A light check-in until they answer.'),
 (mc('Stops', 'Automatically', 'On an answer', mc_toggles([('Yes', 1), ('No', 1), ('Paid', 1)]), 'r'), 'It stops', 'The moment there is a yes, a no, or paid.')], 3, dark=True)
            + ak_story('One quote, start to finish.', 'Usually it just needed asking.', [
                ('Monday: the quote goes out', 'Sent from you, in your words.'), ('Day 2: a light check-in', 'Any questions? Nothing pushy.'),
                ('Day 5: still holding the date', 'A reason to answer, not a reminder they owe you.'), ('Day 6: they answer', 'Jordan was never saying no. Just busy.'),
                ('Won, and it stops', 'The check-ins end the moment there is an answer.')], _xf_story_vis())
            + ak_bigsplit('Price talk comes to you.', 'Everything else is handled.', [
                ('Too expensive', 'They get your smaller option or your financing, if you offer it.'), ('Real negotiation', 'Comes to you with the whole thread, so you can step in.')], _xf_price())
            + ak_grid4('Invoices too.', 'The same chasing, for money owed.', [
                ('Sent', mc('Invoice #2041', 'Sent', '$1,850', mc_list([('Job marked done', '4:12 PM'), ('Invoice sent', '4:12 PM')]), 'b'), 'Sent when the job is done', 'The invoice goes out the same day.'), ('Link', mc('Pay link', 'Your account', '$1,850', mc_list([('Card or bank', 'Either'), ('Paid to', 'Example business')]) + '<u class="ak-mcbtn">Pay $1,850</u>', 'g'), 'Your own pay link', 'Paid to you, never to us.'),
                ('Reminders', mc('Reminders sent', 'Mon&ndash;Fri', '23 this week', mc_bars([8, 14, 9, 16, 12], 'o', ['M', 'T', 'W', 'T', 'F'], 3), 'o'), 'Reminded until paid', 'Polite, on a schedule, and it stops when it is paid.'), ('List', mc('Still owed', '2 invoices', '$1,240', mc_rows([('Elm Ave', '12 days', 90, 'r'), ('Oak St', '5 days', 38, 'o')]), 'r'), 'One list of what is owed', 'Nothing open without someone checking in.')])
            + ak_faq('Questions.', [
                ('Will it annoy my customers?', 'No. Three check-ins over ten days, then once a month, and it stops the moment they answer.'),
                ('Does it sound like me?', 'Yes. It uses your words and your name.'),
                ('Can I stop it for one customer?', 'Yes. Mark it won, lost or paused and the check-ins stop.'),
                ('Does it work with my quoting software?', 'Usually. We connect it to what you already use during the build.')])
            + CL + ak_js())
