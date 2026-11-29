# After hours, rebuilt light and product-led (replaces the dark wireframe version Sam disliked). Prefix xh-.
# 1 split hero: a "Tonight" window, a 6 PM to 7 AM timeline that fills in as the night plays out
# 2 Reporting-style chart: enquiries by hour of day, the hours you're closed in blue; sourced numbers under it
# 3 three-up: answered, booked, urgent ones reach you
# 4 tabs: your rules for the night
# 5 split: wake up to a summary
# 6 questions
AKNEW.add('after-hours')
_XH_EV = [(9.7, 'msg', 'b', '9:41 PM', 'Jordan P.', 'Missed call, texted back', 'Booked Thu 2 PM', 'g'),
          (10.25, 'globe', 'p', '10:15 PM', 'Website visitor', 'Asked about weekend work', 'Answered', 'b'),
          (11.65, 'bolt', 'o', '11:40 PM', 'Dana R.', 'Water through the ceiling', 'Passed to you', 'o'),
          (13.4, 'phone', '', '1:22 AM', 'Unknown', 'Sales call', 'Screened out', ''),
          (17.95, 'cal', 'g', '5:58 AM', 'Owen B.', 'Asked to move Monday', 'Moved to Tue', 'g')]


def _xh_tonight():
    X = lambda h: (h - 6) / 13.0 * 100
    ticks = ''.join('<span style="left:%.2f%%">%s</span>' % (X(h), l) for h, l in [(6, '6 PM'), (9, '9 PM'), (12, '12 AM'), (15, '3 AM'), (18, '6 AM')])
    pins = ''.join('<i class="xh-pin ak-h e%d" style="left:%.2f%%">%s</i>' % (k, X(e[0]), ak_ic(e[1], e[2])) for k, e in enumerate(_XH_EV))
    rows = ''.join('<div class="xh-ev ak-h r%d"><em>%s</em>%s<div><b>%s</b><span>%s</span></div><u class="ak-chip %s">%s</u></div>' % (k, e[3], ak_ic(e[1], e[2]), e[4], e[5], e[7], e[6]) for k, e in enumerate(_XH_EV))
    body = ('<div class="xh-tw"><div class="xh-th"><div><p>Tonight</p><b>You&rsquo;re closed. It isn&rsquo;t.</b></div><div class="xh-k"><span><b class="kb">0</b>booked</span><span><b class="ku">0</b>urgent</span><span><b>0</b>missed</span></div></div>'
            '<div class="xh-tl"><div class="xh-sky"></div><i class="xh-now"></i>%s<div class="xh-tk">%s</div></div><div class="xh-evs">%s</div></div>' % (pins, ticks, rows))
    steps = [['wait', 600], ['style', '.xh-now', 'left', '%.2f%%' % X(9.7), 1300]]
    for k, e in enumerate(_XH_EV):
        steps += [['style', '.xh-now', 'left', '%.2f%%' % X(e[0]), 900], ['add', '.e%d' % k, 'on', 150], ['add', '.r%d' % k, 'on', 300]]
        if k == 0:
            steps += [['text', '.kb', '1', 500]]
        if k == 2:
            steps += [['text', '.ku', '1', 500]]
        if k == 4:
            steps += [['text', '.kb', '2', 500]]
    steps += [['style', '.xh-now', 'left', '100%', 1200], ['wait', 2600], ['cur', 120, 120, 0]]
    return ak_win(ak_play(body, steps, cls='xh-pl'), 'After hours')


def _xh_chart():
    pr = random.Random(11)
    bars = ''
    for h in range(24):
        v = 0.18 + 0.82 * math.exp(-((h - 12) / 4.0) ** 2) + 0.5 * math.exp(-((h - 20) / 2.0) ** 2) + (0.08 if h < 6 else 0)
        v = min(1, v * (0.85 + 0.25 * pr.random()))
        closed = h < 7 or h >= 18
        bars += '<div class="%s" style="--v:%.2f"><i></i><span>%s</span></div>' % ('c' if closed else '', v, ('%d%s' % ((h % 12) or 12, 'a' if h < 12 else 'p')) if h % 3 == 0 else '')
    nums = [('27%', 'of calls to home services businesses go unanswered, before counting nights and weekends.', 'invoca'),
            ('85%', 'of callers who reach nobody call the next company.', 'pmmag'), ('21&times;', 'better odds when the reply comes in the first 5 minutes.', 'mit')]
    ns = ''.join('<div><b>%s</b><p>%s</p><a href="%s" rel="nofollow noopener" target="_blank">%s</a></div>' % (a, b, _SRC[s][1], _SRC[s][0]) for a, b, s in nums)
    card = ('<div class="xh-cc ak-card"><div class="xh-cch"><div><p>Enquiries by hour</p><b>38%% arrive after you close</b></div><div class="xh-lg"><span><i class="o"></i>Open</span><span><i class="c"></i>Closed</span></div></div>'
            '<div class="xh-bars">%s</div><p class="xh-ex">%s</p></div>' % (bars, _EX))
    return ('<section class="xh-c"><div class="w xh-ci"><h2 class="ak-t c">Leads don&rsquo;t keep office hours. <span>A week of enquiries, hour by hour.</span></h2></div>'
            '<div class="w xh-cv">%s</div><div class="w xh-ns">%s</div></section>' % (card, ns))


def _xh_trio():
    v1 = ('<div class="xh-v1"><div class="ak-card">%s<b>Missed call</b><span>9:41 PM</span></div><div class="ak-card k">%s<b>Texted back</b><span>9:41 PM</span></div></div>' % (ak_ic('phone', 'o'), ak_ic('msg', 'b')))
    v2 = ('<div class="xh-v2 ak-card"><p>Tomorrow</p>%s</div>' % ''.join('<div class="%s"><em>%s</em><span>%s</span></div>' % x for x in [('', '8 AM', 'Cedar Ln &middot; repair'), ('k', '10 AM', 'Jordan P. &middot; booked last night'), ('', '1 PM', 'Pine Rd &middot; install')]))
    v3 = ('<div class="xh-v3 ak-card"><p>%s Text to Sam &middot; 11:40 PM</p><b>Urgent: Dana R., 22 Elm Ave</b><span>Water coming through the ceiling. Wants a call now.</span></div>' % ak_ic('bolt', 'o'))
    return ak_feature('Every night, handled.', 'Answers, bookings, and the calls that can&rsquo;t wait.',
                      [(v1, 'Answered in seconds.', 'Every call and message after you close gets a reply, in your words.'),
                       (v2, 'Booked into tomorrow.', 'Good jobs get a time from your calendar before they find someone else.'),
                       (v3, 'Urgent ones reach you.', 'You decide what counts. Only those ring your phone.')], cls='xh-f')


def _xh_tabs():
    def rules(rows):
        return '<div class="xh-rl ak-card">%s</div>' % ''.join('<div><span>%s</span><b class="ak-chip %s">%s</b></div>' % r for r in rows)
    tabs = [('Urgent calls', 'You decide what&rsquo;s urgent.', 'Your words, not ours. Anything that matches comes straight to your phone with a summary.',
             rules([('Water coming in', 'o', 'Ring me'), ('No heat', 'o', 'Ring me'), ('Price question', '', 'Morning'), ('New estimate', 'g', 'Book it')])),
            ('Quiet hours', 'Your phone stays quiet.', 'Replies still go out. Nothing rings unless it&rsquo;s urgent.',
             '<div class="xh-q ak-card"><span>Quiet hours</span><b>9:00 PM &rarr; 7:00 AM</b><div class="xh-tg"><i></i></div><em>Urgent calls still come through</em></div>'),
            ('Weekends', 'Weekends, your way.', 'Book Saturday mornings, or keep weekends closed and book Monday instead.',
             rules([('Saturday', 'g', '8 AM to 1 PM'), ('Sunday', '', 'Closed'), ('Weekend urgent calls', 'o', 'Ring me')])),
            ('Holidays', 'Holidays handled.', 'Closed days get a friendly reply and the next open time.',
             rules([('Thanksgiving', '', 'Closed'), ('Dec 24 to 26', '', 'Closed'), ('Reply', 'b', 'Next open: Dec 27')])),
            ('Morning summary', 'One message at breakfast.', 'Everything that happened overnight, in a few lines.',
             rules([('Sent to', 'b', 'Your phone'), ('At', '', '6:00 AM'), ('Includes', '', 'Calls, messages, bookings')]))]
    return ak_tabs('Your rules for the night.', tabs, cls='xh-tb', sub='Pick a rule to see how it works.')


def _xh_summary():
    rows = ''.join('<div class="xh-sr"><em>%s</em><b>%s</b><span>%s</span><u class="ak-chip %s">%s</u></div>' % (e[3], e[4], e[5], e[7], e[6]) for e in _XH_EV)
    vis = ('<div class="xh-sum ak-card"><div class="xh-sh"><p>%s Good morning, Sam</p><b>Last night: 5 things happened.</b><div><span class="ak-chip g">2 booked</span><span class="ak-chip o">1 urgent, handled</span><span class="ak-chip">0 missed</span></div></div>%s</div>'
           % (ak_ic('msg', 'b'), rows))
    return ak_bigsplit('Wake up to a summary.', 'Not a voicemail box.', [('Read it in a minute.', 'Who called, what they wanted and what happened.'), ('Nothing left hanging.', 'Every enquiry answered, booked or passed to you.'),
                                                                        ('On your phone at 6.', 'Or whenever you start your day.')], vis, cls='xh-b')


AFTER_HOURS = (ak_hero_split('After hours', 'Closed for the night. Still booking jobs.',
                             'Calls and messages after you close get answered and booked. The urgent ones reach you. Nobody gets woken up for the rest.',
                             '<div class="xh-hv">%s<p class="xh-ex2">%s</p></div>' % (_xh_tonight(), _EX), cls='xh-h')
               + _xh_chart() + _xh_trio() + _xh_tabs() + _xh_summary()
               + ak_faq('Questions.', [('Does it call people back at night?', 'No. It replies by text, so nobody gets a phone call at 10 PM.'),
                                       ('What counts as urgent?', 'Whatever you say. You list the words and jobs that should reach you.'),
                                       ('Can I turn it off for a night?', 'Yes. Switch it off any time, or set the hours it covers.')])
               + CL + ak_js())
