# After hours, version 14. Own hero (one night plays, the window goes dark and comes back at 7 AM), own transition
# (sundown: the page darkens as the sun drops below a hairline horizon), own drawings. White, grey, black, dotted.
# Classes start with ah-. Sample data throughout, labelled.

_AHE = [  # time, channel, who, what they said, what happened, kind
    ('6:12 PM', 'Text', 'New number', 'Can someone come out this week for a quote?', 'Booked, Thu 9 AM', 'b'),
    ('9:40 PM', 'Call', 'Dana R.', 'Needs to move Friday&rsquo;s visit.', 'Moved to Mon 10 AM', 'b'),
    ('2:14 AM', 'Call', 'Lee M.', 'Gate stuck open, a customer is waiting.', 'Urgent &middot; first slot 7:30 AM', 'r'),
]
_AHT = [  # the thread shown on the right, per scene: (side, text, step)
    [('them', 'Can someone come out this week for a quote?', 0), ('me', 'Yes. Thu 9 AM or Fri 1 PM?', 1), ('them', 'Thu works', 3), ('me', 'Booked: Thu 9:00 AM. Confirmation sent.', 4)],
    [('note', 'Call &middot; 9:40 PM &middot; 1 min 52 s', 0), ('them', 'I need to move Friday&rsquo;s visit.', 1), ('me', 'Mon 10 AM or Tue 2 PM?', 2), ('them', 'Monday', 3), ('me', 'Moved to Mon 10:00 AM. Confirmation sent.', 4)],
    [('note', 'Call &middot; 2:14 AM &middot; 2 min 40 s', 0), ('them', 'The gate is stuck open and a customer is waiting.', 1), ('flag', 'Urgent, by your rules', 2), ('me', 'You are first on the list. Someone will be there at 7:30 AM.', 3), ('note', 'Nobody was called. It is top of the morning list.', 5)],
]


def _ah_scene(k):
    rows = []
    for i, (t, ch, who, said, res, kind) in enumerate(_AHE[:k + 1] if k < 3 else _AHE):
        live = (i == k)
        st = '<em class="ah-st ah-%s"%s>%s</em>' % (kind, ' data-at="4"' if live else '', res)
        rows.append('<div class="ah-row%s"><span class="ah-t">%s</span><span class="ah-ch">%s</span><b>%s</b><span class="ah-said">%s</span>%s</div>'
                    % (' on' if live else '', t, ch, who, said, st))
    if k < 3:
        th = ''.join('<p class="ah-m ah-%s" data-at="%d">%s</p>' % (s, a, x) for s, x, a in _AHT[k])
        right = '<div class="ah-th"><p class="ah-thk">%s &middot; %s</p>%s</div>' % (_AHE[k][2], _AHE[k][0], th)
    else:
        right = ('<div class="ah-sum"><p class="ah-thk">Overnight summary &middot; 7:00 AM</p><h4>3 handled while you were closed.</h4>'
                 '<p class="ah-sl ah-r" data-at="1"><i></i>1 urgent &middot; first slot 7:30 AM, top of your list</p>'
                 '<p class="ah-sl ah-b" data-at="2"><i></i>2 booked, confirmations sent</p><p class="ah-sl" data-at="3"><i></i>0 calls to you</p></div>')
    slots = [('Wed 7:30 AM', 2, 'r'), ('Thu 9 AM', 0, 'b'), ('Thu 1 PM', 9, ''), ('Fri 1 PM', 9, ''), ('Mon 10 AM', 1, 'b'), ('Tue 2 PM', 9, '')]
    sl = ''.join('<span class="ah-slot%s"%s>%s</span>' % ((' ah-tk ah-%s' % c) if t < k or (t == k and k == 3) else (' ah-tk ah-%s' % c if t == k else ''),
                 (' data-at="4"' if t == k and k < 3 else ''), n) if t <= k else '<span class="ah-slot">%s</span>' % n for n, t, c in slots)
    sl = ''.join(('<span class="ah-slot ah-tk ah-%s"%s>%s</span>' % (c, ' data-at="4"' if (t == k and k < 3) else '', n)) if t <= k or (k == 3 and t < 9) else '<span class="ah-slot">%s</span>' % n for n, t, c in slots)
    return '<div class="ah-sc" data-sc="%d"><div class="ah-list"><p class="ah-lk">Tonight</p>%s<div class="ah-slots"><p class="ah-lk">Open slots</p><div>%s</div></div></div>%s</div>' % (k, ''.join(rows), sl, right)


def _ah_hero():
    clocks = ['6:12 PM', '9:40 PM', '2:14 AM', '7:00 AM']
    bar_t = ''.join('<span class="ah-clk" data-sc="%d">%s</span>' % (k, c) for k, c in enumerate(clocks))
    scenes = ''.join(_ah_scene(k) for k in range(4))
    phone = ('<div class="zz-fl ah-ph" data-sc="0"><p class="ah-phk">Your phone</p><p class="ah-dnd">Closed for the night</p><p class="ah-zero">Calls to you <b>0</b></p></div>'
             '<div class="zz-fl ah-ph" data-sc="1"><p class="ah-phk">Your phone</p><p class="ah-dnd">Closed for the night</p><p class="ah-zero">Calls to you <b>0</b></p></div>'
             '<div class="zz-fl ah-ph" data-sc="2"><p class="ah-phk">Your phone &middot; 2:14 AM</p><p class="ah-dnd">Asleep</p><p class="ah-zero">Calls to you <b>0</b></p></div>'
             '<div class="zz-fl ah-ph ah-ph7" data-sc="3"><p class="ah-phk">Your phone &middot; 7:00 AM</p><p class="ah-nt" data-at="1"><b>Cinder Revenue</b>Overnight: 1 urgent, first slot 7:30 AM. 2 booked.</p></div>')
    return ('<section class="ah-h"><div class="w ah-hi"><div class="ah-ht"><a class="hm-p" href="/free-audit">After hours<i></i></a><h1>Nights and weekends, covered.</h1>'
            '<p class="sub">Calls and messages that come in after you close get answered and handled, and nobody gets woken up.</p><div class="cta">%s%s</div>'
            '<p class="ah-hx">One night at an example business. Sample data.</p></div>'
            '<div class="ah-stg" data-live="6,6,7,5" data-from="4,2"><div class="zz-win ah-win"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><span>Overnight &middot; Tuesday</span><em>%s</em></div>'
            '<div class="ah-main">%s</div></div>%s</div></div></section>' % (AUDITLINK, BOOK, _MK, bar_t, scenes, phone))


def _ah_dial():
    # 24-hour dial: open hours a solid arc, closed hours hatched; incoming calls as dots around the ring
    cx, cy, R = 300, 300, 216
    ang = lambda h: math.radians(h / 24 * 360 - 90)
    pt = lambda h, r: (cx + r * math.cos(ang(h)), cy + r * math.sin(ang(h)))
    def arc(h0, h1, r):
        a = pt(h0, r); b = pt(h1, r); large = 1 if (h1 - h0) % 24 > 12 else 0
        return 'M%.1f %.1f A%d %d 0 %d 1 %.1f %.1f' % (a[0], a[1], r, r, large, b[0], b[1])
    Ro, Ri = R + 34, R - 34
    po, pi_ = pt(18, Ro), pt(7, Ro)
    qi, qo = pt(7, Ri), pt(18, Ri)
    band = 'M%.1f %.1f A%d %d 0 1 1 %.1f %.1f L%.1f %.1f A%d %d 0 1 0 %.1f %.1f Z' % (po[0], po[1], Ro, Ro, pi_[0], pi_[1], qi[0], qi[1], Ri, Ri, qo[0], qo[1])
    o = ['<defs><pattern id="ahh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V6" stroke="#1d1e20" stroke-width="1"/></pattern></defs>']
    o.append('<circle class="d0" cx="%d" cy="%d" r="%d"/><circle class="d0" cx="%d" cy="%d" r="%d"/>' % (cx, cy, Ro, cx, cy, Ri))
    o.append('<path class="dh" d="%s" fill="url(#ahh)"/>' % band)
    o.append('<path class="d1" pathLength="1" d="%s"/>' % arc(7, 18, R))
    for h in range(24):
        a, b = pt(h, R + 34), pt(h, R + (44 if h % 6 == 0 else 40))
        o.append('<path class="d0" d="M%.1f %.1f L%.1f %.1f"/>' % (a[0], a[1], b[0], b[1]))
    for h, lab in ((0, '12 AM'), (6, '6 AM'), (12, '12 PM'), (18, '6 PM')):
        x, y = pt(h, R + 62)
        o.append('<text class="dl" x="%.1f" y="%.1f">%s</text>' % (x, y + 4, lab))
    rnd = __import__('random').Random(7)
    for i in range(46):
        h = rnd.uniform(0, 24); r = R + rnd.uniform(-22, 22)
        x, y = pt(h, r); closed = not (7 <= h < 18)
        o.append('<circle class="dd%s" style="--i:%d" cx="%.1f" cy="%.1f" r="3"/>' % (' c' if closed else '', i, x, y))
    for h, lab in ((7, 'OPEN 7 AM'), (18, 'CLOSED 6 PM')):
        a, b = pt(h, R - 46), pt(h, R + 46)
        o.append('<path class="dm" d="M%.1f %.1f L%.1f %.1f"/>' % (a[0], a[1], b[0], b[1]))
    o.append('<g class="ah-hand"><path d="M300 136 V%d"/><circle cx="300" cy="%d" r="5"/></g>' % (cy - R - 30, cy - R))
    o.append('<text class="dc" x="300" y="292">13 of 24 hours</text><text class="dcs" x="300" y="318">nobody is there to pick up</text>')
    svg = '<svg class="ah-dl" viewBox="0 0 600 600" aria-hidden="true">%s</svg>' % ''.join(o)
    stats = [(27, '%', 'of calls to home services businesses go unanswered, before counting nights and weekends.', 'invoca'),
             (85, '%', 'of callers who reach nobody call the next company.', 'pmmag'),
             (21, '&times;', 'better odds of a reply turning into a job when it comes in the first 5 minutes.', 'mit')]
    st = ''.join('<div class="ah-sn"><b>%d<span>%s</span></b><p>%s</p><a href="%s" rel="nofollow noopener" target="_blank">%s</a></div>'
                 % (n, u, t, _SRC[s][1], _SRC[s][0]) for n, u, t, s in stats)
    return ('<section class="ah-d"><div class="w ah-di"><div class="ah-dt"><p class="fu-lab">The problem</p><h2>Closed is when the phone keeps ringing.</h2>'
            '<p>The same people call at 9 PM as at 9 AM. Most businesses are just not there to answer.</p>%s</div>'
            '<div class="ah-dv" data-in=".08">%s<p class="figc"><span>fig. 01</span><b>[A day of calls]</b>Dots are calls to an example business. Sample data.</p></div></div></section>' % (st, svg))


def _ah_sundown():
    return ('<section class="ah-sd" data-sp><div class="ah-sdp"><svg class="ah-sdv" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
            '<defs><clipPath id="ahsk"><rect width="1440" height="520"/></clipPath></defs>'
            '<g clip-path="url(#ahsk)"><circle class="ah-sun" cx="720" cy="520" r="150"/>%s</g><path class="ah-hz" d="M0 520 H1440"/>%s</svg>'
            '<div class="ah-sdt"><p>[6:00 PM]</p><h2>Then you close for the night.</h2></div></div></section>'
            % (''.join('<circle class="ah-ring" cx="720" cy="520" r="%d"/>' % r for r in (210, 280, 350)),
               ''.join('<path class="ah-tk" d="M%d 520 v%d"/>' % (x, 12 if x % 240 == 0 else 7) for x in range(60, 1440, 60))))


def _ah_night():
    # black: the night along a 6 PM to 7 AM axis; three things come in and drop into lanes; your phone stays flat
    X = lambda h: 70 + (h - 18 if h >= 18 else h + 6) * 40   # 6 PM .. 7 AM over 520
    lanes = [('FIRST THING', 250), ('BOOKED', 300), ('YOUR PHONE', 370)]
    o = ['<path class="kr" d="M70 150 H590"/>']
    for h in (18, 21, 0, 3, 6):
        o.append('<path class="kt" d="M%d 146 v8"/><text class="kn c" x="%d" y="132">%s</text>' % (X(h), X(h), {18: '6 PM', 21: '9 PM', 0: '12 AM', 3: '3 AM', 6: '6 AM'}[h]))
    o.append('<path class="kt" d="M%d 140 V400"/><text class="kn w" x="%d" y="420" text-anchor="end">7 AM</text>' % (X(7), X(7) + 4))
    for lab, y in lanes:
        o.append('<path class="kt" d="M70 %d H%d"/><text class="kn" x="58" y="%d" text-anchor="end">%s</text>' % (y, X(7), y + 3, lab))
    ev = [(18.2, 'b', 1, 'TEXT &middot; 6:12 PM', 'BOOKED THU 9 AM'), (21.667, 'b', 1, 'CALL &middot; 9:40 PM', 'MOVED TO MON 10 AM'), (2.233, 'r', 0, 'CALL &middot; 2:14 AM', 'FIRST SLOT 7:30 AM')]
    layers = []
    for k, (h, c, lane, a, b) in enumerate(ev):
        x = X(h); y = lanes[lane][1]
        layers.append('<g class="kL k%d"><circle class="kd" cx="%d" cy="150" r="5"/><text class="kn w" x="%d" y="176">%s</text>'
                      '<path class="ah-dr ah-%s" d="M%d 158 V%d H%d"/><rect class="ah-q ah-%s" x="%d" y="%d" width="9" height="9"/><text class="kn" x="%d" y="%d">%s</text></g>'
                      % (k, x, x + 8, a, c, x, y, X(7), c, X(7) - 4.5, y - 4.5, X(7) + 12, y + ({0: -8, 1: 14}.get(k, 4)), b))
    layers.append('<g class="kL k3"><path class="ah-flat" d="M70 370 H%d"/><text class="kn w" x="%d" y="374">0 CALLS</text>'
                  '<rect class="ah-sum7" x="%d" y="200" width="150" height="66"/><text class="kn w" x="%d" y="222">7:00 AM SUMMARY</text>'
                  '<text class="kn" x="%d" y="242">1 URGENT &middot; 2 BOOKED</text><text class="kn" x="%d" y="258">0 CALLS TO YOU</text></g>'
                  % (X(7), X(7) + 12, X(7) + 12, X(7) + 22, X(7) + 22, X(7) + 22))
    svg = '<svg viewBox="-50 90 850 350" aria-hidden="true">%s%s</svg>' % (''.join(o), ''.join(layers))
    steps = [('6:12 PM, a text', 'A new number asks for a quote. It is answered in seconds and booked for Thursday at 9 AM, with a confirmation.'),
             ('9:40 PM, a call', 'Dana needs to move Friday. She picks Monday at 10 AM from real open slots. Your calendar updates.'),
             ('2:14 AM, something urgent', 'A gate stuck open with a customer waiting. That is urgent by your rules, so it takes the first slot and the top of your list. Nobody is called.'),
             ('7:00 AM, your morning', 'One summary of what came in and what was done with it. Your phone never rang.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('One night', 'Three things came in. You slept through all of them.', txt, svg, 'fig. 02', '[One night]', 'An example business. Sample data.').replace('<section class="zk">', '<section class="zk ah-zk">', 1)


def _bk_stars():
    rnd = __import__('random').Random(31)
    return ['<circle class="bs" cx="%.1f" cy="%.1f" r="%.1f"/>' % (rnd.uniform(-40, 800), rnd.uniform(92, 114), rnd.choice((.7, .9, 1.2))) for k in range(46)]


def _ah_sort():
    # white: one line in, three rails out. Example rules on the left, written the way you would say them.
    rails = [('r', 'Top of your list, first slot', 'Urgent, by your rules', 120), ('b', 'Next open slot, confirmation sent', 'Quotes, visits, reschedules', 230), ('g', 'In the morning summary', 'Everything else', 340)]
    o = ['<path class="s0" d="M20 230 H250"/><rect class="sq" x="245.5" y="225.5" width="9" height="9"/><text class="sk" x="20" y="214">EVERYTHING THAT COMES IN</text>']
    for k, (c, lab, sub, y) in enumerate(rails):
        o.append('<path class="s1 s-%s" d="M254 230 C330 230 330 %d 410 %d H640"/><rect class="sq s-%s" x="635.5" y="%.1f" width="9" height="9"/>'
                 '<text class="sl" x="410" y="%d">%s</text><text class="ss" x="410" y="%d">%s</text>' % (c, y, y, c, y - 4.5, y - 14, lab, y + 22, sub))
    for k, (c, dur, delay) in enumerate([('r', 4.6, 0), ('b', 4.6, 1.5), ('b', 4.6, 2.6), ('g', 4.6, 3.4)]):
        y = {'r': 120, 'b': 230, 'g': 340}[c]
        o.append('<circle class="sd s-%s" r="4"><animateMotion dur="%ss" begin="%ss" repeatCount="indefinite" path="M20 230 H254 C330 230 330 %d 410 %d H640"/></circle>' % (c, dur, delay, y, y))
    svg = '<svg class="ah-sv" viewBox="0 60 680 340" aria-hidden="true">%s</svg>' % ''.join(o)
    rules = [('Urgent means', 'Something is stuck, broken or leaking, or a customer is waiting on site.'),
             ('Book it', 'Quotes, visits and anyone moving an appointment.'),
             ('Just note it', 'Sales calls, questions that can wait, wrong numbers.')]
    card = ''.join('<div class="ah-rl"><b>%s</b><p>%s</p></div>' % (a, b) for a, b in rules)
    return ('<section class="ah-so"><div class="w ah-soi"><div class="ah-soh"><p class="fu-lab">How it decides</p><h2>Your rules, in plain words. It sorts every call by them.</h2></div>'
            '<div class="ah-sog"><div class="ah-rc"><p class="ah-rck">Your rules &middot; example</p>%s<p class="ah-rcx">We write yours with you on the first call.</p></div>'
            '<div class="ah-sov">%s</div></div></div></section>' % (card, svg))


def _ah_morning():
    # grey: the same morning two ways. Drag the line: voicemails to play back on one side, a summary of what was done on the other.
    before = ('<div class="ah-cv ah-cv0"><p class="ah-cvk">Without it &middot; 7:00 AM</p><h4>Voicemail &middot; 3 new</h4>'
              '<div class="ah-vr"><i></i><b>Unknown</b><span>6:12 PM</span><em>0:31</em></div>'
              '<div class="ah-vr"><i></i><b>Dana R.</b><span>9:40 PM</span><em>0:22</em></div>'
              '<div class="ah-vr"><i></i><b>Unknown</b><span>2:14 AM</span><em>1:04</em></div>'
              '<p class="ah-cvx">Three to play back, three to call back, and no way to tell which one could not wait.</p></div>')
    after = ('<div class="ah-cv ah-cv1"><p class="ah-cvk">With it &middot; 7:00 AM</p><h4>Overnight &middot; 3 handled</h4>'
             '<div class="ah-mr r"><b>Lee M.</b><span>Gate stuck open, 2:14 AM</span><em>First slot, 7:30 AM</em></div>'
             '<div class="ah-mr b"><b>New number</b><span>Quote request, 6:12 PM</span><em>Booked, Thu 9 AM</em></div>'
             '<div class="ah-mr b"><b>Dana R.</b><span>Moved her visit, 9:40 PM</span><em>Mon 10 AM</em></div>'
             '<p class="ah-cvx">Calls to you overnight <b>0</b></p></div>')
    js = ('<script>(function(){var c=document.currentScript.previousElementSibling,r=c.querySelector("input");'
          'function f(){c.style.setProperty("--x",r.value+"%")}r.addEventListener("input",f);f()})();</script>')
    return ('<section class="ah-mo"><div class="w ah-moi"><div class="ah-moh"><p class="fu-lab">Your morning</p><h2>You read what happened. You don&rsquo;t find out what you missed.</h2>'
            '<p>Drag the line. Same night, same three calls.</p></div>'
            '<div class="ah-cmp" style="--x:52%%">%s<div class="ah-cvc">%s</div><div class="ah-hdl" aria-hidden="true"><span></span></div>'
            '<input type="range" min="4" max="96" value="52" aria-label="Compare the morning without it and with it"></div>%s'
            '<p class="figc"><span>fig. 03</span><b>[Your morning]</b>An example business. Sample data.</p></div></section>' % (after, before, js))


def _ah_end():
    setup = [('Your hours, and what counts as urgent', 'Fifteen minutes on the free audit call.'), ('Your calendar and open slots', 'It books into the calendar you already use.'),
             ('Your words for every reply', 'Every message sounds like your business. You approve them first.')]
    qs = [('Will anyone get woken up?', 'No. Every call and message is handled, and urgent jobs are booked into the first slot.'),
          ('What counts as urgent?', 'Your rules. We write them with you.'),
          ('Does it work on the number I have?', 'Yes. Customers call and text the same number they always have.'),
          ('What about weekends and holidays?', 'Same rules, any hours you are closed.'),
          ('Can I change a rule later?', 'Yes. Tell us and it changes.'),
          ('What does the audit cost?', 'Nothing. It is free, and you keep the plan whether or not you work with us.')]
    s = ''.join('<li><span>%d</span><div><b>%s</b><p>%s</p></div></li>' % (k + 1, a, b) for k, (a, b) in enumerate(setup))
    q = ''.join('<details%s><summary>%s</summary><p>%s</p></details>' % (' open' if k == 0 else '', a, b) for k, (a, b) in enumerate(qs))
    return ('<section class="ah-e"><div class="w ah-ei"><div class="ah-es"><p class="fu-lab">Getting set up</p><h2>Three things from you. Then you close on time.</h2><ol>%s</ol></div>'
            '<div class="ah-eq"><p class="fu-lab">Questions</p>%s</div></div></section>' % (s, q))


AFTER_HOURS = (_ah_hero() + _ah_dial() + _ah_sundown() + _ah_night()
               + _zz_dot('Nobody gets woken up.', 'The urgent call at 2 AM gets the first slot. You still get your sleep.', 'Cinder Revenue &middot; After hours')
               + _ah_sort() + _ah_morning() + _ah_end() + CL + _zs_script())
AFTER_HOURS = _with_bk(AFTER_HOURS, _bk_stars())
PAGES_FIX = True
