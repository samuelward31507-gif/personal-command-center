# Answering, version 15. Own hero (two sides of one conversation: their phone, your inbox, the seconds between),
# own transition (a reply bubble grows until it is the page), own drawings. White, grey, black, dotted.
# Classes start with aw-. Example business: Cinder Revenue. Sample data throughout, labelled.

_AWS = [  # channel, who, time, thread [(side, text, step)], reply time, outcome
    ('Missed call', 'New number', '2:41 PM', [('sys', 'Missed call &middot; 2:41 PM', 0), ('me', 'Hi, it&rsquo;s Cinder Revenue. Sorry we missed your call. What do you need done?', 1),
                                             ('them', 'Need a quote for some repair work', 3), ('me', 'Happy to help. What&rsquo;s the address, and when suits a visit?', 4), ('them', '14 Elm Ct. Thursday?', 5), ('me', 'Booked: Thu 9 AM. See you then.', 6)], '0:04', 'Booked, Thu 9 AM'),
    ('Website form', 'Dana R.', '7:12 PM', [('sys', 'Form &middot; Quote request', 0), ('me', 'Thanks Dana, got your request. Is this for your home or a business?', 1),
                                           ('them', 'Home', 3), ('me', 'And roughly what budget did you have in mind?', 4), ('them', 'Around $8k', 5), ('me', 'That works. Fri 1 PM for the estimate?', 6)], '0:06', 'Booked, Fri 1 PM'),
    ('Facebook', 'Lee M.', '11:05 AM', [('sys', 'Facebook &middot; Lead ad', 0), ('me', 'Hi Lee, thanks for reaching out. What&rsquo;s the job?', 1),
                                        ('them', 'Small fix, maybe a few hundred', 3), ('me', 'Thanks Lee. That&rsquo;s smaller than the jobs we take on, so we won&rsquo;t keep you waiting.', 4)], '0:05', 'Outside your range'),
    ('Text', 'Ana W.', '6:30 PM', [('them', 'Hola, ¿pueden venir esta semana?', 0), ('me', 'Hola Ana, claro. ¿Le funciona el jueves a la 1?', 1),
                                   ('them', 'Sí, perfecto', 3), ('me', 'Listo: jueves 1 PM. Le enviamos la confirmación.', 4)], '0:04', 'Booked, Thu 1 PM &middot; Spanish'),
]


def _aw_hero():
    rows = ''.join('<div class="aw-lr" data-sc="%d"><span class="aw-chn">%s</span><b>%s</b><em>%s</em></div>' % (k, ch, who, out) for k, (ch, who, t, th, rt, out) in enumerate(_AWS))
    rows_static = ''.join('<div class="aw-lr aw-old"><span class="aw-chn">%s</span><b>%s</b><em>%s</em></div>' % x for x in
                          [('Thumbtack', 'Chris T.', 'Booked, Wed 3 PM'), ('Angi', 'Jordan P.', 'Still deciding'), ('Missed call', 'Kim A.', 'Booked, Tue 10 AM'), ('Website form', 'Maria L.', 'Booked, Mon 2 PM'), ('Text', 'Unknown', 'Outside your range')])
    phones, clocks = [], []
    for k, (ch, who, t, th, rt, out) in enumerate(_AWS):
        msgs = ''.join('<p class="aw-m aw-%s" data-at="%d">%s</p>' % (s, a, x) for s, x, a in th)
        phones.append('<div class="aw-sc" data-sc="%d"><p class="aw-pk">%s &middot; %s</p><p class="aw-pw">%s</p>%s</div>' % (k, ch, t, who, msgs))
        clocks.append('<div class="aw-tm" data-sc="%d"><b data-at="1">%s</b><span>to reply</span></div>' % (k, rt))
    return ('<section class="aw-h"><div class="w aw-ht"><a class="hm-p" href="/free-audit">Answering<i></i></a><h1>Every call gets an answer.</h1>'
            '<p class="sub">Missed calls and new leads get a text back from your business in seconds, even after hours and while you are on a job.</p><div class="cta">%s%s</div></div>'
            '<div class="w aw-stg" data-live="7,7,5,5" data-from="3,1"><div class="aw-phone"><div class="aw-pn"></div><div class="aw-ps">%s</div><p class="aw-pf">Their phone</p></div>'
            '<div class="aw-mid"><svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 H200"/><circle r="4" cy="20"><animate attributeName="cx" from="0" to="200" dur="1.4s" repeatCount="indefinite"/></circle></svg>%s</div>'
            '<div class="zz-win aw-win"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><span>Inbox &middot; All channels</span><em>%s</em></div>'
            '<div class="aw-inb"><p class="aw-ik">New leads</p>%s%s<div class="aw-sts"><div><b>9</b><span>Leads today</span></div><div><b>0:05</b><span>Typical reply</span></div><div><b>0</b><span>Left unanswered</span></div></div><p class="aw-if">Every thread lands here. A text report comes every Monday.</p></div></div></div>'
            '<p class="w aw-hx">One example business. Sample data.</p></section>'
            % (AUDITLINK, BOOK, ''.join(phones), ''.join(clocks), _MK, _EX, rows, rows_static))


def _aw_race():
    # grey: a log time axis from 1 second to a day; where a reply lands decides who gets the job
    X = lambda s: 60 + (math.log10(s) / math.log10(86400)) * 1040
    ticks = [(1, '1 s'), (10, '10 s'), (60, '1 min'), (300, '5 min'), (3600, '1 h'), (86400, '1 day')]
    o = ['<defs><pattern id="awh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V6" stroke="#1d1e20" stroke-width="1"/></pattern></defs>',
         '<rect class="aw-rz" x="%.1f" y="150" width="%.1f" height="60" fill="url(#awh)"/>' % (X(3600), X(86400) - X(3600)),
         '<path class="aw-r0" pathLength="1" d="M60 180 H%.1f"/>' % X(86400)]
    for s, lab in ticks:
        o.append('<path class="aw-r1" d="M%.1f 172 V188"/><text class="aw-rl" x="%.1f" y="232">%s</text>' % (X(s), X(s), lab))
    marks = [(4, 'b', 'Cinder Revenue, 4 seconds', 'Example business. Sample data.', -1),
             (300, 'k', 'Only 3% of businesses reply this fast', 'Neil Patel, survey of 500 marketers', 1),
             (3600, 'r', 'Odds of qualifying drop sevenfold after this', 'Harvard Business Review, lead response study', -1)]
    src = {1: _SRC['np'][1], -1: _SRC['hbr'][1]}
    for k, (s, c, a, b, up) in enumerate(marks):
        x = X(s); y = 96 if up < 0 else 268
        o.append('<g class="aw-rm" style="--i:%d"><path class="aw-r2 aw-c%s" d="M%.1f 180 V%d"/><rect class="aw-rq aw-c%s" x="%.1f" y="175.5" width="9" height="9"/>'
                 '<text class="aw-rt" x="%.1f" y="%d"%s>%s</text><text class="aw-rs" x="%.1f" y="%d"%s>%s</text></g>' % (k, c, x, y + (14 if up < 0 else -18), c, x - 4.5,
                 x + (-10 if k == 2 else 10), y, ' text-anchor="end"' if k == 2 else '', a, x + (-10 if k == 2 else 10), y + 18, ' text-anchor="end"' if k == 2 else '', b))
    o.append('<text class="aw-rz2" x="%.1f" y="142">THE HOUR WHERE MOST LEADS GO COLD</text>' % (X(3600) + 12))
    svg = '<svg class="aw-rc" viewBox="0 60 1160 260" aria-hidden="true">%s</svg>' % ''.join(o)
    return ('<section class="aw-r"><div class="w aw-ri"><div class="aw-rh"><p class="fu-lab">The problem</p><h2>Most leads go to whoever answers first.</h2>'
            '<div class="aw-rn"><b>78<span>%%</span></b><p>of people have taken their business elsewhere after a company didn&rsquo;t pick up.<em>CallRail survey of 1,000 consumers, 2025</em></p></div></div>'
            '<div class="aw-rv" data-in=".06">%s<div class="aw-rli"><p><b class="b">4 s</b><span>Cinder Revenue, an example business. Sample data.</span></p><p><b>5 min</b><span>Only 3%% of businesses reply this fast. Neil Patel, survey of 500 marketers.</span></p><p><b class="r">1 h</b><span>After an hour, the odds of qualifying a lead drop sevenfold. Harvard Business Review.</span></p></div><p class="figc"><span>fig. 01</span><b>[How fast a reply lands]</b>Time on a log scale. Sources: <a href="%s" rel="nofollow noopener" target="_blank">Neil Patel</a>, '
            '<a href="%s" rel="nofollow noopener" target="_blank">HBR</a>.</p></div></div></section>' % (svg, _SRC['np'][1], _SRC['hbr'][1]))


def _aw_bubble():
    # the screen starts full of what comes in: messages and channel tags from everywhere. Scrolling pulls them into one reply,
    # and that reply grows until it is the page.
    bits = [('m', 'Can you come Thursday?', 12, 22), ('c', 'Missed call &middot; 2:41 PM', 30, 13), ('m', 'Need a quote for some repair work', 64, 16),
            ('c', 'Form &middot; Quote request', 82, 28), ('m', 'How much for a visit?', 8, 46), ('c', 'Facebook &middot; Lead ad', 22, 66),
            ('m', 'Hola, ¿pueden venir esta semana?', 74, 44), ('c', 'Angi &middot; New request', 86, 62), ('m', 'Is anyone available tomorrow?', 40, 80),
            ('c', 'Thumbtack &middot; Quote', 62, 84), ('m', 'Calling about the estimate', 16, 84), ('c', 'Text &middot; 11:52 PM', 46, 26),
            ('m', 'Around $8k', 30, 40), ('c', 'Missed call &middot; 7:05 AM', 70, 70)]
    f = ''.join('<span class="aw-bi aw-b%s" style="left:%d%%;top:%d%%;--x:%d;--dx:%d;--dy:%d;--i:%d">%s</span>' % (k, x, y, x, 50 - x, 50 - y, i, t) for i, (k, t, x, y) in enumerate(bits))
    return ('<section class="aw-b" data-sp="all"><div class="aw-bp"><div class="aw-bf" aria-hidden="true">%s</div><div class="aw-bb"><span>Booked: Thu 9 AM.</span></div>'
            '<p class="aw-bk">[Everything that came in today]</p>'
            '<div class="aw-bt"><p>[Every channel]</p><h2>Wherever they reach you, the reply comes from you.</h2></div></div></section>' % f)


def _aw_lines():
    # black: five ways in converge on one thread; the reply goes out; your questions sort the lead; follow-ups, then it stops
    ins = [('MISSED CALL', 110), ('TEXT', 160), ('WEBSITE FORM', 210), ('FACEBOOK', 260), ('ANGI, THUMBTACK', 310)]
    o = ['<rect class="kn0" x="300" y="190" width="96" height="40" rx="4"/><text class="kl c" x="348" y="214">ONE THREAD</text>']
    lay = {0: [], 1: [], 2: [], 3: []}
    for i, (lab, y) in enumerate(ins):
        k = 0 if i < 2 else 1
        lay[k].append('<text class="kn" x="150" y="%d" text-anchor="end">%s</text><circle class="kd" cx="160" cy="%d" r="4"/><path class="kp0" d="M164 %d C230 %d 240 210 300 210"/>' % (y + 3, lab, y, y, y))
    lay[0].append('<path class="kp0" d="M396 210 H470"/><text class="kn w" x="402" y="200">REPLY</text><text class="kn w" x="402" y="226">0:04</text>')
    lay[2].append('<rect class="kn0" x="470" y="186" width="120" height="48" rx="4"/><text class="kl c" x="530" y="206">YOUR QUESTIONS</text><text class="kn c" x="530" y="222">PRICE RANGE</text>'
                  '<path class="kp0" d="M590 210 C625 210 625 150 660 150 H700"/><path class="kp0 aw-dim" d="M590 210 C625 210 625 270 660 270 H700"/>'
                  '<text class="kn w" x="706" y="154">BOOKED</text><text class="kn" x="706" y="274">POLITE NO</text>')
    lay[3].append('<path class="kt" d="M450 330 H700"/>' + ''.join('<circle class="kd" cx="%d" cy="330" r="4"/><text class="kn c" x="%d" y="352">%d</text>' % (480 + j * 70, 480 + j * 70, j + 1) for j in range(3))
                  + '<path class="kp0" d="M684 322 l12 16 M696 322 l-12 16"/><text class="kn" x="706" y="334">STOPS</text><text class="kn" x="450" y="316">NO REPLY? UP TO 3 FRIENDLY FOLLOW-UPS</text>')
    layers = ''.join('<g class="kL k%d">%s</g>' % (k, ''.join(v)) for k, v in lay.items())
    svg = '<svg viewBox="40 80 740 290" aria-hidden="true">%s%s</svg>' % (''.join(o), layers)
    steps = [('Calls and texts', 'A missed call gets a text back from your number in seconds. A text gets a reply, even while you are on a job.'),
             ('Forms and lead sites', 'Website forms, Facebook, Angi and Thumbtack land in the same thread, answered the same way.'),
             ('Your questions first', 'Your questions and your price range come before anything books, so you only see the serious ones.'),
             ('Follow-ups, then it stops', 'No reply? Up to 3 friendly follow-ups go out so the lead doesn&rsquo;t go cold. Then it stops.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('How it works', 'Five ways in. One reply, from you.', txt, svg, 'fig. 02', '[One thread]', 'Every channel answered the same way.').replace('<section class="zk">', '<section class="zk aw-zk">', 1)


def _bk_wave():
    o = []
    for j, (amp, y) in enumerate(((10, 100), (6, 360), (14, 378))):
        d = 'M-20 %d ' % y + ' '.join('Q%d %d %d %d' % (x + 15, y - amp if (x // 30) % 2 == 0 else y + amp, x + 30, y) for x in range(-20, 820, 30))
        o.append('<path class="b0" d="%s"/>' % d)
    return o


def _aw_fit():
    # white: your questions decide. Pick a lead and see what happens; no script needed, just two radios.
    qs = [('What&rsquo;s the job?', 'Repair work'), ('Where is it?', '14 Elm Ct'), ('When suits a visit?', 'This week'), ('Rough budget?', None)]
    def card(k, name, budget, fits):
        a = ''.join('<div class="aw-qa"><span>%s</span><b>%s</b></div>' % (q, budget if v is None else v) for q, v in qs)
        res = ('<p class="aw-res ok"><i></i>Inside your range. Booked: Thu 9 AM.</p>' if fits else
               '<p class="aw-res no"><i></i>Outside your range. A clear, polite answer. You never see it.</p>')
        return '<div class="aw-lead aw-l%d"><p class="aw-lk">%s &middot; Text &middot; 0:04</p>%s%s</div>' % (k, name, a, res)
    return ('<section class="aw-f"><div class="w aw-fi"><div class="aw-fh"><p class="fu-lab">Your questions</p><h2>You only hear about the jobs you want.</h2>'
            '<p>Your questions and your price range come before anything books. Pick a lead.</p>'
            '<div class="aw-rng"><span>Your range &middot; example</span><b>$3,000 to $15,000</b></div></div>'
            '<div class="aw-fv"><input type="radio" name="awl" id="awl0" checked><input type="radio" name="awl" id="awl1">'
            '<div class="aw-tabs"><label for="awl0">Kim A. &middot; around $8k</label><label for="awl1">Pat D. &middot; around $400</label></div>'
            '%s%s</div></div></section>' % (card(0, 'Kim A.', 'Around $8,000', True), card(1, 'Pat D.', 'Around $400', False)))


def _aw_week():
    # grey: the same answers in Spanish, and the Monday report
    th = [('them', 'Hola, ¿pueden venir esta semana?', 'Hi, can you come this week?'), ('me', 'Hola Ana, claro. ¿Le funciona el jueves a la 1?', 'Hi Ana, of course. Does Thursday at 1 work?'),
          ('them', 'Sí, perfecto', 'Yes, perfect'), ('me', 'Listo: jueves 1 PM. Le enviamos la confirmación.', 'Done: Thursday 1 PM. Confirmation on its way.')]
    t = ''.join('<div class="aw-es aw-%s"><p>%s</p><span>%s</span></div>' % x for x in th)
    rep = ('<div class="aw-mon"><p class="aw-mk">Monday 8:00 AM &middot; Text</p><div class="aw-mt"><b>Cinder Revenue &middot; last week</b>'
           '<p>23 new leads. Every one answered, most in under 10 seconds.</p><p>9 booked. 5 outside your range. 3 still deciding. 6 went quiet after 3 follow-ups.</p>'
           '<p>Every thread is in your app.</p></div><p class="aw-mx">Example business. Sample data.</p></div>')
    return ('<section class="aw-w"><div class="w aw-wi"><div class="aw-wc"><p class="fu-lab">English and Spanish</p><h2>Same answers, in their language.</h2>%s</div>'
            '<div class="aw-wc"><p class="fu-lab">Every Monday</p><h2>One text tells you how the week went.</h2>%s</div></div></section>' % (t, rep))


def _aw_end():
    qs = [('Which leads does it cover?', 'Missed calls, texts, website forms, and requests from Facebook, Angi and Thumbtack.'),
          ('What if the lead isn&rsquo;t a fit?', 'Your questions and your price range come before anything books, so you only see the serious ones.'),
          ('What if they don&rsquo;t reply?', 'Up to 3 friendly follow-ups go out, then it stops.'),
          ('Do I have to change how I work?', 'No. You answer the calls you can. Everything you miss gets handled.'),
          ('Where do I see it?', 'Every thread lands in your app, and a text report comes every Monday.'),
          ('What does the audit cost?', 'Nothing. It is free, and you keep the plan whether or not you work with us.')]
    steps = ['Your questions and your price range', 'The number and lead sites you already use', 'Your words for every reply']
    return ('<section class="aw-e"><div class="w aw-ei"><div class="aw-eh"><p class="fu-lab">Getting set up</p><h2>Set up around the number you already use.</h2>'
            '<ol>%s</ol></div><dl class="aw-eq">%s</dl></div></section>'
            % (''.join('<li><span>0%d</span>%s</li>' % (k + 1, s) for k, s in enumerate(steps)), ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % x for x in qs)))


ANSWERING = (_aw_hero() + _aw_race() + _aw_bubble() + _aw_lines()
             + _zz_dot('You answer the calls you can.', 'Everything you miss gets a reply from your number in seconds.', 'Cinder Revenue &middot; Answering')
             + _aw_fit() + _aw_week() + _aw_end() + CL + _zs_script())
ANSWERING = _with_bk(ANSWERING, _bk_wave())
