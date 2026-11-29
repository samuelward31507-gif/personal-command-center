# Website chat, version 19. Own hero (a browser at night with the chat answering and a card showing where each
# answer came from), own transition (the whole site shrinks into one chat button, then the button opens to black),
# own drawings. White, grey, black, dotted. Classes start with wt-. Example business: Ridgeline Services. Sample data.

_WTS = [  # time, messages [(side, text, step, source, times)], sources [(name, step)]
    ('10:04 PM', [('v', 'Do you work in Castle Rock?', 0, '', ()),
                  ('b', 'Yes, Castle Rock is inside our service area.', 1, 'Service area', ()),
                  ('b', 'Want a free estimate? These are the next open times.', 2, '', ('Thu 9 AM', 'Thu 1 PM', 'Fri 11 AM')),
                  ('v', 'Thu 9 AM', 3, '', ()),
                  ('b', 'Booked for Thursday at 9. A text is on its way to confirm.', 4, 'Your calendar', ())],
     [('Service area', 1), ('Your calendar', 4)]),
    ('11:20 PM', [('v', 'Roughly what does a job like mine cost?', 0, '', ()),
                  ('b', 'Most jobs land between $3,000 and $15,000. Alex gives you an exact price once he has seen it.', 1, 'Price guide', ()),
                  ('b', 'The estimate is free. Want a time?', 2, '', ('Sat 10 AM', 'Mon 8 AM')),
                  ('v', 'Mon 8 AM works', 3, '', ()),
                  ('b', 'Done. Monday at 8.', 4, 'Your calendar', ())],
     [('Price guide', 1), ('Your calendar', 4)]),
    ('9:48 PM', [('v', 'Can you beat a quote I already have?', 0, '', ()),
                 ('b', 'That one is for Alex. I&rsquo;ve sent him this conversation and your number.', 1, 'Sent to you', ()),
                 ('b', 'He&rsquo;ll text you in the morning. Anything else I can answer tonight?', 2, '', ()),
                 ('v', 'No, that&rsquo;s it. Thanks', 3, '', ())],
     [('Sent to you', 1)]),
]


def _wt_hero():
    chats, cards = [], []
    for k, (t, msgs, srcs) in enumerate(_WTS):
        m = []
        for side, txt, at, src, times in msgs:
            extra = ''
            if src:
                extra += '<span class="wt-src">%s</span>' % src
            if times:
                extra += '<span class="wt-tm">%s</span>' % ''.join('<b%s>%s</b>' % (' class="on"' if (k == 0 and i == 0) or (k == 1 and i == 1) else '', x) for i, x in enumerate(times))
            m.append('<div class="wt-m wt-%s" data-at="%d"><p>%s</p>%s</div>' % (side, at, txt, extra))
        chats.append('<div class="wt-cs" data-sc="%d"><p class="wt-day">Today &middot; %s</p>%s</div>' % (k, t, ''.join(m)))
        allsrc = ['Service area', 'Hours', 'Price guide', 'Your calendar', 'Sent to you']
        used = dict(srcs)
        rows = ''.join('<p class="%s"%s><i></i>%s</p>' % ('u' if n in used else '', ' data-at="%d"' % used[n] if n in used else '', n) for n in allsrc)
        cards.append('<div class="wt-sc" data-sc="%d"><p class="wt-sk">Answered from</p>%s<p class="wt-sf">Only what you gave it</p></div>' % (k, rows))
    site = ('<div class="wt-site" aria-hidden="true"><div class="wt-sn"><b><i></i>Ridgeline Services</b><span>Services</span><span>Area</span><span>About</span><em>Free estimate</em></div>'
            '<div class="wt-sh"><p>Free estimates in Colorado Springs</p><h3>Work done right.<br>Pick a time today.</h3><div class="wt-sl"><i></i><i></i></div>'
            '<div class="wt-sg"><i></i><i></i><i></i></div></div></div>')
    chat = ('<div class="wt-ch"><div class="wt-chh"><span class="wt-av">R</span><div><b>Ridgeline Services</b><em><i></i>Replies right away</em></div></div>'
            '<div class="wt-cm">%s</div><div class="wt-in"><span>Ask a question</span><i></i></div></div>' % ''.join(chats))
    return ('<section class="wt-h"><div class="w wt-ht"><a class="hm-p" href="/free-audit">Website chat<i></i></a><h1>Answers while they&rsquo;re still on your site.</h1>'
            '<p class="sub">A chat on your website answers from your own information, offers a time for a free estimate, and sends you anything it can&rsquo;t answer. At 10 PM too.</p>'
            '<div class="cta">%s%s</div></div>'
            '<div class="w wt-stg" data-live="6,6,5" data-from="4,2"><div class="zz-win wt-win"><div class="zz-bar"><i></i><i></i><i></i><span class="wt-url">ridgelineservices.com</span><em>Example business, sample data</em></div>'
            '<div class="wt-g">%s%s</div></div>%s</div></section>'
            % (BOOK, AUDITLINK, site, chat, ''.join(cards)))


def _wt_visit():
    # grey: one visit on a line from 10 PM to 9 AM. Four minutes on the site, ten and a half hours to a reply.
    X = lambda h: 70 + (h - 22) / 11 * 1040   # 22:00 .. 09:00
    o = ['<defs><pattern id="wth" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V6" stroke="#1d1e20" stroke-width="1"/></pattern></defs>',
         '<path class="wv0" pathLength="1" d="M70 210 H1110"/>']
    for k, h in enumerate(range(22, 34)):
        hh = h % 24
        o.append('<path class="wv1" d="M%.1f 204 V216"/><text class="wvt" x="%.1f" y="240">%s</text>' % (X(h), X(h), '%d %s' % (hh % 12 or 12, 'PM' if 12 <= hh < 24 else 'AM')))
    v0, v1 = X(22 + 2 / 60), X(22 + 6 / 60)
    o.append('<rect class="wvv" x="%.1f" y="186" width="%.1f" height="48" rx="3"/>' % (v0, max(6, v1 - v0)))
    pages = ['Home', 'Services', 'Area', 'Contact form']
    for i, pname in enumerate(pages):
        y = 92 + i * 22
        o.append('<path class="wvp" d="M%.1f 186 V%d H%.1f"/><text class="wvl" x="%.1f" y="%d">%s</text>' % (v0 + 2 + i, y + 4, v0 + 30, v0 + 36, y + 8, pname))
    r = X(32 + 40 / 60)
    o.append('<rect class="wvg" x="%.1f" y="192" width="%.1f" height="36" fill="url(#wth)"/><rect class="wvgf" x="%.1f" y="192" width="%.1f" height="36"/>' % (v1, r - v1, v1, r - v1))
    o.append('<text class="wvm" x="%.1f" y="176">NOBODY THERE &middot; 10 H 34 MIN</text>' % ((v1 + r) / 2))
    o.append('<circle class="wvr" cx="%.1f" cy="210" r="6"/><path class="wvp r" d="M%.1f 204 V130"/><text class="wvl r" x="%.1f" y="112">8:40 AM</text><text class="wvl rs" x="%.1f" y="126">Reply sent. They&rsquo;d moved on.</text>' % (r, r, r - 8, r - 8))
    o.append('<text class="wvk" x="70" y="70">[ONE VISIT]</text>')
    svg = '<svg class="wv-s" viewBox="0 50 1180 210" aria-hidden="true">%s</svg>' % ''.join(o)
    m = ''.join('<p><b>%s</b><span>%s</span></p>' % x for x in [('10:02 PM', 'Lands on your site from a search'), ('10:06 PM', 'Sends the contact form, closes the tab'),
                                                               ('8:40 AM', 'Someone replies. They&rsquo;ve moved on.')])
    st = ('<div class="wv-n"><b>98<span>%%</span></b><p>of people search online before they hire a home services business.</p><a href="%s" rel="nofollow noopener" target="_blank">%s</a></div>'
          '<div class="wv-n"><b>4<span>min</span></b><p>How long the visit lasted.</p><a>Example business</a></div>'
          '<div class="wv-n r"><b>10<span>h</span> 34<span>min</span></b><p>From the form to the first reply.</p><a>Example business</a></div>') % (_SRC['callrail'][1], _SRC['callrail'][0])
    return ('<section class="wv"><div class="w wv-i"><div class="wv-h"><p class="fu-lab">The problem</p><h2>They decide on your website. Then they leave.</h2>'
            '<p>The visit takes minutes. A form waits for the morning. By then, someone else answered.</p></div>'
            '<div class="wv-v" data-in=".05">%s<div class="wv-m">%s</div><p class="figc"><span>fig. 01</span><b>[One visit]</b>Hatched: nobody there to answer. Example business, sample data.</p></div>'
            '<div class="wv-ns">%s</div></div></section>' % (svg, m, st))


def _wt_shrink():
    # transition: the whole site shrinks into one chat button; the button opens, and the page goes black
    return ('<section class="wt-t" data-sp="all"><div class="wt-tp"><div class="wt-tw" aria-hidden="true"><div class="wt-tx">'
            '<div class="wt-tn"><b></b><i></i><i></i><i></i><u></u></div><div class="wt-th"><i></i><i></i><i></i></div><div class="wt-tc"><i></i><i></i><i></i></div></div></div>'
            '<p class="wt-tk">[Your whole website]</p><span class="wt-tb" aria-hidden="true"><i></i>Ask a question</span><div class="wt-to" aria-hidden="true"></div>'
            '<div class="wt-tt"><p>[One question away]</p><h2>Everything on your site, answered in one place.</h2></div></div></section>')


def _wt_lines():
    S = [('SERVICES', 120), ('SERVICE AREA', 162), ('HOURS', 204), ('PRICE GUIDE', 246), ('PAST ANSWERS', 288)]
    lay = {0: [], 1: [], 2: [], 3: []}
    for n, y in S:
        lay[0].append('<text class="kn" x="150" y="%d" text-anchor="end">%s</text><circle class="kd" cx="162" cy="%d" r="3"/><path class="kp0" d="M166 %d C250 %d 250 210 320 210"/>' % (y + 3, n, y, y, y))
    lay[1].append('<rect class="kn0" x="320" y="186" width="130" height="48" rx="4"/><text class="kl c" x="385" y="206">ANSWER</text><text class="kn c w" x="385" y="222">+ WHERE IT CAME FROM</text>')
    lay[2].append('<path class="kp0" d="M450 210 C490 210 490 140 530 140"/><rect class="kn0" x="530" y="118" width="120" height="44" rx="4"/><text class="kl c" x="590" y="137">OFFERS A TIME</text>'
                  '<text class="kn c w" x="590" y="152">THU 9 AM</text><path class="kp0" d="M650 140 H690"/><rect class="kn0" x="690" y="118" width="90" height="44" rx="4"/>'
                  '<text class="kl c" x="735" y="137">CALENDAR</text><text class="kn c" x="735" y="152">BOOKED</text>')
    lay[3].append('<path class="kp0 kdash" d="M450 210 C490 210 490 280 530 280"/><rect class="kn0" x="530" y="258" width="120" height="44" rx="4"/><text class="kl c" x="590" y="277">NOT SURE</text>'
                  '<text class="kn c" x="590" y="292">IT DOESN&rsquo;T GUESS</text><path class="kp0" d="M650 280 H690"/><rect class="kn0" x="690" y="258" width="90" height="44" rx="4"/>'
                  '<text class="kl c" x="735" y="277">YOUR PHONE</text><text class="kn c w" x="735" y="292">WITH THE CHAT</text>')
    layers = ''.join('<g class="kL k%d">%s</g>' % (k, ''.join(v)) for k, v in lay.items())
    svg = '<svg viewBox="30 90 770 230" aria-hidden="true">%s</svg>' % layers
    steps = [('It reads only what you give it', 'Your services, your area, your hours, your price range. Nothing from the internet, nothing made up.'),
             ('Every answer shows where it came from', 'You see the source next to each answer, so you can check anything it said.'),
             ('It offers a time', 'When someone is ready, it shows your open times and books the free estimate.'),
             ('It sends you what it can&rsquo;t answer', 'Anything it isn&rsquo;t sure about goes to your phone with the whole chat attached.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('Where answers come from', 'Your information in. Booked estimates out.', txt, svg, 'fig. 02', '[One answer]', 'Five sources in, one answer out, then a time or your phone.').replace('<section class="zk">', '<section class="zk wt-zk">', 1)


def _bk_textlines():  # Website chat: faint lines of text, like a page seen from far away
    pr = random.Random(19)
    o = []
    for y in range(100, 330, 14):
        x = 36
        while x < 790:
            w = pr.randint(10, 46)
            o.append('<path class="b0" d="M%d %d H%d"/>' % (x, y, min(790, x + w)))
            x += w + pr.randint(5, 9)
            if pr.random() < .06:
                break
    return o


def _wt_info():
    # white: your information on the left; tap a line and the answers that use it light up
    F = [('qa', 'Services', 'Repairs, installs and replacements'), ('qb', 'Service area', 'Monument, Castle Rock, Colorado Springs'),
         ('qc', 'Hours', 'Monday to Saturday, 7 AM to 6 PM'), ('qd', 'Price range', '$3,000 to $15,000, priced on site')]
    Q = [('qb', 'Do you come out to Castle Rock?', 'Yes, Castle Rock is in our area.'),
         ('qc', 'Are you open Saturday?', 'Yes, Saturdays from 7 to 6.'),
         ('qa', 'Do you do replacements?', 'Yes. Want a time for a free estimate?'),
         ('qd', 'Ballpark price?', 'Most jobs are $3,000 to $15,000. Alex prices yours on site.'),
         ('qb qc', 'Can someone come Saturday, in Monument?', 'Yes. Saturday at 10 is open.'),
         ('qa qd', 'It&rsquo;s a small fix, maybe $300.', 'That&rsquo;s smaller than the jobs we take on, so we won&rsquo;t keep you waiting.')]
    radios = '<input type="radio" name="wtf" id="wtf0" checked>' + ''.join('<input type="radio" name="wtf" id="wtf-%s">' % f for f, _, _ in F)
    fl = ''.join('<label class="wt-f" for="wtf-%s"><span>%s</span><b>%s</b></label>' % (f, a, b) for f, a, b in F)
    ql = ''.join('<div class="wt-q %s"><p>%s</p><p class="a">%s</p><em>%s</em></div>' % (f, q, a, ' + '.join(x for k, x, _ in F if k in f.split())) for f, q, a in Q)
    return ('<section class="wi">%s<div class="w wi-i"><div class="wi-h"><p class="fu-lab">You write it once</p><h2>One page of your information. Every answer comes from it.</h2>'
            '<p>Tap a line to see which answers use it.</p></div>'
            '<div class="wi-g"><div class="wi-c"><div class="wi-ch"><b>Your information</b><label for="wtf0">Show all</label></div>%s<p class="wi-x">Example business, sample data. Change it by sending us a text.</p></div>'
            '<div class="wi-a"><p class="wi-k">What visitors asked this week</p>%s</div></div></div></section>' % (radios, fl, ql))


def _wt_week():
    # grey: when the questions come in, and what they are about
    bars = [(6, 0), (7, 1), (8, 2), (9, 2), (10, 1), (11, 2), (12, 2), (13, 1), (14, 1), (15, 2), (16, 1), (17, 1), (18, 3), (19, 4), (20, 6), (21, 7), (22, 5), (23, 2)]
    tot = sum(v for _, v in bars); night = sum(v for h, v in bars if h >= 18)
    bh = ''.join('<div class="wk-b%s" style="--v:%d"><i></i><span>%s</span></div>' % (' n' if h >= 18 else '', v, ('%d%s' % (h % 12 or 12, 'a' if h < 12 else 'p')) if h % 3 == 0 else '') for h, v in bars)
    top = [('Where you work', 14), ('Price', 11), ('Next open time', 9), ('Hours', 6), ('Sent to you', 3)]
    assert sum(v for _, v in top) == tot
    tl = ''.join('<div class="wk-t"><span>%s</span><i style="--w:%d"></i><b>%d</b></div>' % (a, v, v) for a, v in top)
    return ('<section class="wk"><div class="w wk-i"><div class="wk-h"><p class="fu-lab">One week of chats</p><h2>Most questions come in <em>after you close.</em></h2></div>'
            '<div class="zz-win wk-win" data-in=".1"><div class="zz-bar"><i></i><i></i><i></i><b>Cinder Revenue</b><span>Website chat &middot; This week</span><em>Example business, sample data</em></div>'
            '<div class="wk-g"><div class="wk-lf"><div class="wk-kp"><div><b>%d</b><span>Chats</span></div><div><b>12</b><span>Estimates booked</span></div><div><b>3</b><span>Sent to you</span></div></div>'
            '<p class="wk-k">Chats by hour</p><div class="wk-bars">%s</div><p class="wk-x"><i></i>%d of %d after 6 PM</p></div>'
            '<div class="wk-rt"><p class="wk-k">What they asked about</p>%s</div></div></div></div></section>' % (tot, bh, night, tot, tl))


def _wt_end():
    steps = [('Your information', 'Services, area, hours and price range. Rough is fine.'), ('Built and tested with you', 'You try to trip it up before a visitor ever sees it.'),
             ('Live, and watched', 'We read the first weeks of chats and tune the answers.')]
    qs = BY['website-chat']['faq'] + [('Does it replace my contact form?', 'No. The form stays. The chat is one more way in, for the people who want an answer now.'),
                                      ('What does the audit cost?', 'Nothing. It&rsquo;s free, and you keep the plan whether or not you work with us.')]
    return ('<section class="we"><div class="w we-i"><p class="fu-lab">Getting set up</p><h2>Three steps. You only do the first.</h2>'
            '<ol class="we-s">%s</ol><div class="we-q"><p class="fu-lab">Questions</p>%s</div></div></section>'
            % (''.join('<li><i></i><b>%s</b><p>%s</p></li>' % x for x in steps),
               ''.join('<div class="we-r"><h3>%s</h3><p>%s</p></div>' % (ap(a), ap(b)) for a, b in qs)))


WEBSITE_CHAT = (_wt_hero() + _wt_visit() + _wt_shrink() + _wt_lines()
                + _zz_dot('It doesn&rsquo;t guess.', 'If the answer isn&rsquo;t in your information, it says so and sends the chat to you.', 'Cinder Revenue &middot; Website chat')
                + _wt_info() + _wt_week() + _wt_end() + CL + _zs_script())
WEBSITE_CHAT = _with_bk(WEBSITE_CHAT, _bk_textlines())
