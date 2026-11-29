# Phone agent, version 16. Own hero (a live call: the call on the left, the write-up filling in on the right),
# own transition (a flat line becomes a voice, and the voice fills the page), own drawings. White, grey, black, dotted.
# Classes start with vc-. Example business: Ridgeline Services. Sample data throughout, labelled.

_VCS = [  # who, time, list label, transcript [(side, text, step)], fields [(label, value, step)], outcome (text, kind, step), phone note (title, text)
    ('New number', '2:14 PM', 'Booked, Wed 2 PM',
     [('a', 'Thanks for calling Ridgeline Services. This is the assistant. How can I help?', 0), ('c', 'I need a quote on some work out back.', 1),
      ('a', 'Happy to set that up. What&rsquo;s the address?', 2), ('c', '14 Elm Ct, in Monument.', 3),
      ('a', 'I have Wednesday at 2 or Thursday at 11.', 4), ('c', 'Wednesday works.', 5)],
     [('Who', 'New caller', 0), ('Job', 'Quote, work out back', 1), ('Where', '14 Elm Ct, Monument', 3), ('When', 'Wed 2 PM', 5)],
     ('Estimate booked &middot; Wed 2 PM', 'b', 6), ('Estimate booked', 'Wed 2 PM, 14 Elm Ct. The summary is in your app.')),
    ('Dana R.', '3:05 PM', 'Rang through to you',
     [('a', 'Thanks for calling Ridgeline Services. This is the assistant.', 0), ('c', 'Hi, it&rsquo;s Dana. Can I talk to Alex about Friday?', 1),
      ('a', 'Of course. I&rsquo;ll put you through to Alex now.', 2)],
     [('Who', 'Dana R., a customer', 0), ('About', 'Friday&rsquo;s visit', 1), ('Asked for', 'Alex, by name', 1), ('Next', 'Ringing you', 3)],
     ('Ringing you &middot; asked for a person', 'p', 3), ('Incoming call', 'Dana R., a customer. Asked for you about Friday&rsquo;s visit.')),
    ('New number', '6:48 PM', 'Booked, Thu 11 AM',
     [('a', 'Thanks for calling Ridgeline Services. This is the assistant. How can I help?', 0), ('c', 'Roughly what would something like this cost?', 1),
      ('a', 'Alex prices every job once he&rsquo;s seen it. I can book a free estimate. Thursday at 11?', 2), ('c', 'Sure, Thursday.', 4)],
     [('Who', 'New caller', 0), ('Asked', 'A rough price', 1), ('Note', 'Price question, for Alex', 2), ('When', 'Thu 11 AM', 4)],
     ('Estimate booked &middot; question noted', 'b', 5), ('Estimate booked', 'Thu 11 AM. They asked about price, it&rsquo;s in the summary.')),
]


def _vc_hero():
    pr = random.Random(16)
    bars = ''.join('<i style="--h:%d;--d:-%.2fs"></i>' % (pr.randint(14, 100), pr.random() * 1.1) for _ in range(46))
    rows, calls, cards, notes = [], [], [], []
    for k, (who, t, lab, tx, fl, (out, kind, os_), (nt, nx)) in enumerate(_VCS):
        rows.append('<div class="vc-lr" data-sc="%d"><i></i><div><b>%s</b><span>%s</span></div><em>Live</em></div>' % (k, who, t))
        lines = ''.join('<p class="vc-t vc-%s" data-at="%d"><span>%s</span>%s</p>' % (s, a, 'Assistant' if s == 'a' else 'Caller', x) for s, x, a in tx)
        calls.append('<div class="vc-call" data-sc="%d"><div class="vc-ch"><span class="vc-live"><i></i>On the call</span><b>%s</b><time>%s</time></div>'
                     '<div class="vc-wv" aria-hidden="true">%s</div><div class="vc-tx">%s</div></div>' % (k, who, t, bars, lines))
        f = ''.join('<div class="vc-f" data-at="%d"><span>%s</span><b>%s</b></div>' % (a, l, v) for l, v, a in fl)
        cards.append('<div class="vc-card" data-sc="%d"><p class="vc-ck">Writing it up</p>%s<p class="vc-out vc-%s" data-at="%d"><i></i>%s</p></div>' % (k, f, kind, os_, out))
        notes.append('<div class="vc-nt" data-sc="%d"><div data-at="%d"><p><b>Cinder Revenue</b><time>now</time></p><h4>%s</h4><span>%s</span></div></div>' % (k, os_, nt, nx))
    old = ''.join('<div class="vc-lr vc-old"><i></i><div><b>%s</b><span>%s</span></div><em>%s</em></div>' % x for x in
                  [('Kim A.', '11:40 AM', 'Booked, Tue 10 AM'), ('Unknown', '9:12 AM', 'Rang through'), ('New number', '7:58 AM', 'Booked, Mon 2 PM')])
    return ('<section class="vc-h"><div class="w vc-ht"><div><a class="hm-p" href="/free-audit">Phone agent<i></i></a><h1>Every call gets picked up.</h1></div>'
            '<div><p class="sub">A voice assistant answers the calls you can&rsquo;t, takes the details and books the estimate. It says who it is, and it rings you when someone asks for a person.</p>'
            '<div class="cta">%s%s</div></div></div>'
            '<div class="w vc-stg" data-live="7,6,7" data-from="3,2"><div class="zz-win vc-win"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><span>Calls &middot; Today</span><em>%s</em></div>'
            '<div class="vc-g"><div class="vc-ls"><p class="vc-k">Calls today</p>%s%s<div class="vc-sum"><div><b>14</b><span>Calls</span></div><div><b>0</b><span>Missed</span></div><div><b>9</b><span>Booked</span></div></div></div>'
            '<div class="vc-mid">%s</div><div class="vc-rt">%s</div></div></div>%s</div>'
            '<p class="w vc-hx">One day at an example business. Sample data.</p></section>'
            % (BOOK, AUDITLINK, _MK, _EX, ''.join(rows), old, ''.join(calls), ''.join(cards), ''.join(notes)))


def _vc_day():
    # grey: one working day on a line. Hatched where your hands are full; every call that lands there is missed.
    X = lambda h: 60 + (h - 7) / 11 * 1080
    busy = [(7.5, 10.5, 'On a job'), (10.5, 11.17, 'Driving'), (11.17, 14.67, 'On a job'), (15, 16, 'With a customer'), (16, 16.6, 'Driving')]
    calls = [7.17, 8.08, 9.33, 10.67, 11.5, 12.25, 13.83, 14.83, 15.33, 16.75, 17.5]
    o = ['<defs><pattern id="vch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V6" stroke="#1d1e20" stroke-width="1"/></pattern></defs>',
         '<path class="vd0" pathLength="1" d="M60 200 H1140"/>']
    for a, b, lab in busy:
        o.append('<rect class="vdb" x="%.1f" y="176" width="%.1f" height="48" fill="url(#vch)"/><rect class="vdf" x="%.1f" y="176" width="%.1f" height="48"/>'
                 '<text class="vdl" x="%.1f" y="246">%s</text>' % (X(a), X(b) - X(a), X(a), X(b) - X(a), X(a) + 4, lab if b - a > .7 else ''))
    for h in range(7, 19):
        o.append('<path class="vd1" d="M%.1f 194 V206"/><text class="vdt" x="%.1f" y="296">%s</text>' % (X(h), X(h), '%d %s' % (h if h <= 12 else h - 12, 'AM' if h < 12 else 'PM')))
    miss = 0
    for i, c in enumerate(calls):
        m = any(a <= c < b for a, b, _ in busy); miss += m
        x = X(c); y = 108 if i % 2 else 132
        o.append('<g class="vdc %s" style="--i:%d"><path d="M%.1f %d V176"/><circle cx="%.1f" cy="%d" r="5"/>%s</g>'
                 % ('m' if m else 'a', i, x, y + 6, x, y, '<path class="x" d="M%.1f %d l6 6 M%.1f %d l-6 6"/>' % (x - 3, y - 3, x + 3, y - 3) if m else ''))
    o.append('<text class="vdk" x="60" y="84">[CALLS]</text><text class="vdk" x="60" y="170">[YOUR DAY]</text>')
    svg = '<svg class="vd-s" viewBox="0 60 1180 250" aria-hidden="true">%s</svg>' % ''.join(o)
    li = ''.join('<p><b>%s</b><span>%s</span></p>' % x for x in [('11', 'calls in one working day'), ('%d' % miss, 'landed while the hands were full'), ('%d' % (len(calls) - miss), 'picked up')])
    stats = [('97', 'What owners guess they answer', 'sd'), ('73', 'What home services businesses actually answer', 'invoca'), ('85', 'of unanswered callers ring the next company', 'pmmag')]
    st = ''.join('<div class="vd-n%s"><b>%s<span>%%</span></b><p>%s</p><a href="%s" rel="nofollow noopener" target="_blank">%s</a></div>' % (' r' if k == 2 else (' g' if k == 0 else ''), n, t, _SRC[s][1], _SRC[s][0]) for k, (n, t, s) in enumerate(stats))
    return ('<section class="vd"><div class="w vd-i"><div class="vd-h"><p class="fu-lab">The problem</p><h2>You answer fewer calls than you think.</h2>'
            '<p>Not because you ignore them. Because they ring while you&rsquo;re busy doing the work.</p></div>'
            '<div class="vd-v" data-in=".05">%s<div class="vd-m">%s</div><p class="figc"><span>fig. 01</span><b>[One working day]</b>Hatched: hands full. A cross: a call nobody picked up. Example business, sample data.</p></div>'
            '<div class="vd-ns">%s</div></div></section>' % (svg, li, st))


def _vc_wave():
    # transition: the line is flat; it starts to speak; the voice grows until it is the page, and the page is black
    pr = random.Random(5)
    env = []
    for k in range(72):
        e = .12 + .88 * abs(math.sin(k * .37)) * (.45 + .55 * pr.random()) * (1 - abs(k - 36) / 52)
        env.append('<i style="--e:%.3f"><u></u></i>' % e)
    return ('<section class="vc-w" data-sp="all"><div class="vc-wp"><p class="vc-wk">[Your line, while you&rsquo;re on a job]</p><div class="vc-wb" aria-hidden="true">%s</div>'
            '<div class="vc-wt"><p>[On every call]</p><h2>It picks up, so you can stay on the job.</h2></div></div></section>' % ''.join(env))


def _vc_lines():
    # black: one call drawn as two lanes over time, then where it goes
    CY, AY = 160, 220
    def seg(x0, x1, y, cls=''):
        return '<rect class="kn0 vz%s%s" x="%d" y="%d" width="%d" height="16" rx="8"/>' % (' a' if y == AY else '', cls, x0, y - 8, x1 - x0)
    lay = {0: [], 1: [], 2: [], 3: []}
    base = ('<text class="kn" x="108" y="%d" text-anchor="end">CALLER</text><text class="kn" x="108" y="%d" text-anchor="end">ASSISTANT</text>'
            '<path class="kt" d="M120 %d H500 M120 %d H500"/><path class="kt" d="M120 268 H500"/>' % (CY + 3, AY + 3, CY, AY)
            + ''.join('<path class="kt" d="M%d 264 V272"/><text class="kn c" x="%d" y="288">%s</text>' % (x, x, t) for x, t in [(120, '0:00'), (240, '0:30'), (360, '1:00'), (490, '1:32')]))
    lay[0].append(seg(120, 200, AY, ' on') + '<text class="kn w" x="120" y="%d">&ldquo;RIDGELINE SERVICES, THIS IS THE ASSISTANT&rdquo;</text>' % (AY + 30))
    for x0, x1, y in [(206, 262, CY), (268, 326, AY), (332, 380, CY), (386, 444, AY), (450, 482, CY)]:
        lay[1].append(seg(x0, x1, y))
    for x, t in [(234, 'JOB'), (356, 'WHERE'), (466, 'WHEN')]:
        lay[1].append('<path class="kp0" d="M%d 142 V124"/><text class="kn c w" x="%d" y="116">%s</text>' % (x, x, t))
    lay[2].append('<path class="kp0" d="M482 %d C530 %d 530 140 580 140"/><path class="kp0" d="M482 %d C530 %d 530 260 580 260"/><text class="kn c" x="540" y="204">OR</text>'
                  '<rect class="kn0" x="580" y="118" width="150" height="44" rx="4"/><text class="kl c" x="655" y="137">YOUR CALENDAR</text><text class="kn c w" x="655" y="152">ESTIMATE, WED 2 PM</text>'
                  '<rect class="kn0" x="580" y="238" width="150" height="44" rx="4"/><text class="kl c" x="655" y="257">YOUR PHONE</text><text class="kn c" x="655" y="272">RINGS THROUGH</text>' % (CY, CY, CY, CY))
    lay[3].append('<path class="kp0" d="M730 140 H756 V332 H730"/><path class="kp0" d="M655 282 V310"/>'
                  '<rect class="kn0" x="580" y="310" width="150" height="44" rx="4"/><text class="kl c" x="655" y="329">IN YOUR APP</text><text class="kn c w" x="655" y="344">SUMMARY, RECORDING</text>')
    layers = ''.join('<g class="kL k%d">%s</g>' % (k, ''.join(v)) for k, v in lay.items())
    svg = '<svg viewBox="40 96 740 270" aria-hidden="true">%s%s</svg>' % (base, layers)
    steps = [('It says who it is', 'Every call opens with your business name, and callers hear they&rsquo;re talking to the assistant.'),
             ('It asks your questions', 'The job, the address, how soon. Your questions, in your order, in a natural voice.'),
             ('It books, or it rings you', 'The estimate goes on your calendar. Someone asking for a person rings straight through to you.'),
             ('It writes it up', 'A short summary and the recording land in your app before you&rsquo;re back in the car.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('How a call goes', 'Ninety seconds, start to finish.', txt, svg, 'fig. 02', '[One call]', 'Two voices over time, then where the call goes.').replace('<section class="zk">', '<section class="zk vc-zk">', 1)


def _bk_spect():  # Phone agent: a faint spectrogram, rows of short ticks of varying height
    pr = random.Random(9)
    o = []
    for y in (110, 300, 370):
        for x in range(30, 790, 7):
            h = 2 + pr.random() ** 2 * (16 if y != 300 else 9)
            o.append('<path class="b0" d="M%d %.1f V%.1f"/>' % (x, y - h, y + h))
    return o


def _vc_rules():
    # white: switches. Each kind of call goes to your phone or your calendar, and you choose which.
    R = [('vr0', 'Someone asks for a person', 'Always rings you', True, True), ('vr1', 'It&rsquo;s urgent, in your words', 'Rings you', True, False),
         ('vr2', 'An existing customer', 'Rings you, or books like any other', False, False), ('vr3', 'A new estimate request', 'Books it on your calendar', False, False)]
    sw = ''.join('<label class="vc-sw" for="%s"><span><b>%s</b><em>%s</em></span><input type="checkbox" id="%s"%s%s><i></i></label>'
                 % (i, a, b, i, ' checked' if c else '', ' disabled' if d else '') for i, a, b, c, d in R)
    ys = [70, 150, 230, 310]
    o = ['<rect class="vrd p" x="440" y="62" width="150" height="56" rx="10"/><text class="vrt" x="515" y="86">Your phone</text><text class="vrs" x="515" y="104">Rings through</text>',
         '<rect class="vrd c" x="440" y="262" width="150" height="56" rx="10"/><text class="vrt" x="515" y="286">Your calendar</text><text class="vrs" x="515" y="304">Estimate booked</text>']
    for k, y in enumerate(ys):
        o.append('<text class="vrq" x="34" y="%d">%s</text>' % (y - 14, ['Asks for a person', 'Urgent', 'Existing customer', 'New estimate'][k]))
        o.append('<circle class="vrn" cx="40" cy="%d" r="5"/><path class="vrl rp r%d" d="M46 %d C250 %d 240 90 440 90"/><path class="vrl rc r%d" d="M46 %d C250 %d 240 290 440 290"/>' % (y, k, y, y, k, y, y))
    svg = '<svg class="vr-d" viewBox="20 40 590 300" aria-hidden="true">%s</svg>' % ''.join(o)
    return ('<section class="vr"><div class="w vr-i"><div class="vr-h"><p class="fu-lab">Your rules</p><h2>You decide what rings through.</h2>'
            '<p>Everything else gets booked or written up, so your phone only rings for the calls that need you. Try it.</p>%s</div>'
            '<div class="vr-v">%s<p class="vr-x">Example rules. You set your own, and change them by sending us a text.</p></div></div></section>' % (sw, svg))


def _vc_summary():
    # grey: the transcript, marked; the summary it becomes. Matching numbers tie them together.
    tx = [('a', 'Thanks for calling Ridgeline Services. This is the assistant. How can I help?'),
          ('c', 'I need a quote on <mark data-n="1">some work out back</mark>.'),
          ('a', 'Happy to set that up. What&rsquo;s the address?'),
          ('c', '<mark data-n="2">14 Elm Ct, in Monument</mark>.'),
          ('a', 'I have Wednesday at 2 or Thursday at 11.'),
          ('c', '<mark data-n="3">Wednesday works.</mark>')]
    sm = [('1', 'Job', 'Quote, work out back', 'New caller, first call'), ('2', 'Where', '14 Elm Ct, Monument', 'Inside your service area'),
          ('3', 'Next', 'Estimate booked', 'Wed 2 PM, on your calendar')]
    pr = random.Random(3)
    wv = ''.join('<i style="height:%d%%"></i>' % pr.randint(15, 100) for _ in range(54))
    return ('<section class="vy"><div class="w vy-i"><div class="vy-h"><p class="fu-lab">After the call</p><h2>Ninety seconds on the phone. <em>Ten seconds to read.</em></h2></div>'
            '<div class="vy-g" data-in=".1"><div class="vy-cd"><div class="vy-ch"><b>Call</b><span>New number &middot; 2:14 PM</span></div>%s'
            '<div class="vy-rec"><span class="vy-pl"></span><div>%s</div><time>1:32</time></div></div>'
            '<div class="vy-ar" aria-hidden="true"><svg viewBox="0 0 80 20"><path d="M0 10 H74 M68 4 L74 10 L68 16"/></svg></div>'
            '<div class="vy-s"><div class="vy-sh"><b>Call summary</b><span>%s</span></div>%s<p class="vy-sf">Recording attached &middot; sent to your app at 2:16 PM</p></div></div></div></section>'
            % (''.join('<p class="vy-t vy-%s"><span>%s</span><i class="vy-x">%s</i></p>' % (s, 'Assistant' if s == 'a' else 'Caller', t) for s, t in tx), wv, _EX,
               ''.join('<div class="vy-r"><i>%s</i><span>%s</span><b>%s</b><em>%s</em></div>' % x for x in sm)))


def _vc_end():
    need = ['Your hours and service area', 'The questions you ask a new caller', 'Which calls should ring you']
    take = ['Set it up around the way you already work', 'Test it with you before it takes a real call', 'Watch the first weeks and adjust']
    qs = BY['phone-agent']['faq'] + [('What does the audit cost?', 'Nothing. It&rsquo;s free, and you keep the plan whether or not you work with us.')]
    return ('<section class="ve"><div class="w ve-i"><div class="ve-a"><p class="fu-lab">Getting set up</p><h2>Three things from you. The rest is on us.</h2>'
            '<div class="ve-sp"><div class="ve-r ve-hd"><p>From you</p><i></i><p>From us</p></div>%s</div></div>'
            '<div class="ve-q"><p class="fu-lab">Questions</p>%s</div></div></section>'
            % (''.join('<div class="ve-r"><p>%s</p><i></i><p>%s</p></div>' % (a, b) for a, b in zip(need, take)),
               ''.join('<div class="ve-t"><p class="q"><span>You</span>%s</p><p class="a"><span>Us</span>%s</p></div>' % (ap(a), ap(b)) for a, b in qs)))


PHONE_AGENT = (_vc_hero() + _vc_day() + _vc_wave() + _vc_lines()
               + _zz_dot('It says who it is.', 'Callers hear your business name and that they&rsquo;re talking to the assistant. Ask for a person, and it rings you.', 'Cinder Revenue &middot; Phone agent')
               + _vc_rules() + _vc_summary() + _vc_end() + CL + _zs_script())
PHONE_AGENT = _with_bk(PHONE_AGENT, _bk_spect())
