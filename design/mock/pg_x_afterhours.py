# After hours, laid out like Attio's Developer Platform page: the whole page dark, a fine line grid, mono labels, wireframe drawings. Prefix xh-.
# 1 dark split hero: mono label, three-word headline, a wireframe moon and clock face
# 2 "Every night, handled": three numbered cells with line drawings
# 3 "Leads don't keep office hours": a pixel grid of a week by the hour, with sourced numbers
# 4 "Your rules for the night": three cells
# 5 "Wake up to a summary": a dark window with last night
# 6 ready for tonight: centred, floating cards
AKNEW.add('after-hours')


def _xh_moon():
    o = ['<circle class="r" cx="300" cy="230" r="%d"/>' % r for r in (70, 110, 150, 190)]
    o += ['<path class="t" d="M%.1f %.1f L%.1f %.1f"/>' % (300 + 150 * math.cos(a), 230 + 150 * math.sin(a), 300 + (162 if k % 5 == 0 else 156) * math.cos(a), 230 + (162 if k % 5 == 0 else 156) * math.sin(a))
          for k, a in enumerate([i * math.pi / 30 for i in range(60)])]
    o.append('<path class="m" d="M352 150 A92 92 0 1 0 352 310 A72 72 0 1 1 352 150 Z"/>')
    o += ['<path class="g" d="M%d 40 V420"/>' % x for x in range(60, 560, 40)] + ['<path class="g" d="M40 %d H560"/>' % y for y in range(50, 420, 40)]
    o.append('<path class="h" d="M300 230 L300 120"/><path class="h k" d="M300 230 L370 262"/><circle class="c" cx="300" cy="230" r="4"/>')
    for x, y, t in [(470, 96, '9:42 PM &middot; booked'), (78, 330, '11:40 PM &middot; urgent, passed on'), (430, 380, '6:00 AM &middot; summary sent')]:
        o.append('<g class="lb"><rect x="%d" y="%d" width="%d" height="22" rx="4"/><text x="%d" y="%d">%s</text></g>' % (x, y, len(t.replace('&middot;', '.')) * 6.4 + 16, x + 8, y + 15, t))
    return '<svg class="xh-moon" viewBox="0 0 600 460" aria-hidden="true">%s</svg>' % ''.join(o)


def _xh_hero():
    return ('<section class="xh-h"><div class="w xh-hi"><div class="xh-ht"><p class="xh-lab">[ AFTER HOURS ]</p><h1>Closed. Covered. Booked.</h1>'
            '<p>Calls and messages after you close get answered. The urgent ones reach you. Nobody gets woken up for the rest.</p>%s</div>'
            '<div class="xh-hv">%s</div></div></section>' % (ak_cta(), _xh_moon()))


def _xh_cells(a, b, cells, cls=''):
    cs = ''.join('<div class="xh-c"><p class="xh-lab">[%02d]</p><div class="xh-cv">%s</div><b>%s</b><p>%s</p></div>' % (k + 1, v, t, x) for k, (v, t, x) in enumerate(cells))
    return '<section class="xh-s %s"><div class="w xh-si"><h2 class="xh-t">%s <span>%s</span></h2></div><div class="w xh-cg">%s</div></section>' % (cls, a, b, cs)


def _xh_night():
    d1 = ('<svg viewBox="0 0 240 150" aria-hidden="true"><rect x="20" y="30" width="120" height="34" rx="8"/><text x="34" y="52">Missed call 9:41</text>'
          '<path d="M80 64 V86"/><rect class="k" x="70" y="86" width="150" height="40" rx="8"/><text x="84" y="111">Texted back 9:41</text></svg>')
    d2 = ('<svg viewBox="0 0 240 150" aria-hidden="true">%s<rect class="k" x="122" y="78" width="40" height="26" rx="4"/><text x="40" y="22">THU</text></svg>'
          % ''.join('<rect x="%d" y="%d" width="40" height="26" rx="4"/>' % (30 + c * 46, 30 + r * 32) for r in range(3) for c in range(4)))
    d3 = ('<svg viewBox="0 0 240 150" aria-hidden="true"><circle cx="70" cy="75" r="26"/><circle class="k" cx="180" cy="75" r="26"/><path d="M96 75 H154" stroke-dasharray="4 4"/>'
          '<text x="47" y="122">Urgent</text><text x="164" y="122">You</text><path class="k" d="M171 66 a9 9 0 0 1 18 0 v8 l3 4 h-24 l3 -4 z"/></svg>')
    return _xh_cells('Every night, handled.', 'Answers, bookings and the calls that can&rsquo;t wait.',
                     [(d1, 'Answered in seconds.', 'Every call and message after you close gets a reply, in your words.'),
                      (d2, 'Booked into tomorrow.', 'Good jobs get a time from your calendar before they find someone else.'),
                      (d3, 'Urgent ones reach you.', 'You decide what counts. Only those ring your phone.')])


def _xh_heat():
    pr = random.Random(11)
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    rows = ''
    for d in range(7):
        cells = ''
        for h in range(24):
            base = 0.15 + 0.85 * math.exp(-((h - 12) / 4.2) ** 2) + (0.45 * math.exp(-((h - 20) / 2.2) ** 2))
            if d >= 5: base = base * .8 + .15
            v = min(1, max(0, base * (0.55 + 0.6 * pr.random())))
            night = h < 7 or h >= 18
            cells += '<i class="%s" style="--v:%.2f"></i>' % ('n' if night else '', v)
        rows += '<div><span>%s</span>%s</div>' % (days[d], cells)
    hours = ''.join('<em>%s</em>' % (('%d%s' % ((h % 12) or 12, 'a' if h < 12 else 'p')) if h % 3 == 0 else '') for h in range(24))
    nums = [('27%', 'of calls to home services businesses go unanswered, before counting nights and weekends.', 'invoca'),
            ('85%', 'of callers who reach nobody call the next company.', 'pmmag'), ('21&times;', 'better odds when the reply comes in the first 5 minutes.', 'mit')]
    ns = ''.join('<div><b>%s</b><p>%s</p><a href="%s" rel="nofollow noopener" target="_blank">%s</a></div>' % (a, b, _SRC[s][1], _SRC[s][0]) for a, b, s in nums)
    return ('<section class="xh-s xh-hm"><div class="w xh-si"><h2 class="xh-t">Leads don&rsquo;t keep office hours. <span>A week of enquiries, hour by hour. Everything outside your hours is lit.</span></h2></div>'
            '<div class="w xh-hg"><div class="xh-grid">%s<div class="xh-hrs"><span></span>%s</div></div><p class="xh-ex">%s</p></div>'
            '<div class="w xh-ns">%s</div></section>' % (rows, hours, _EX, ns))


def _xh_rules():
    r1 = ('<div class="xh-rl"><div><span>Water coming in</span><b class="on">Urgent</b></div><div><span>No heat</span><b class="on">Urgent</b></div><div><span>Price question</span><b>Morning</b></div></div>')
    r2 = ('<div class="xh-q"><span>Quiet hours</span><b>9:00 PM &rarr; 7:00 AM</b><div class="xh-tg"><i></i></div></div>')
    r3 = ('<div class="xh-rl"><div><span>Summary to</span><b class="on">Your phone</b></div><div><span>Sent at</span><b>6:00 AM</b></div><div><span>Includes</span><b>Calls, messages, bookings</b></div></div>')
    return _xh_cells('Your rules for the night.', 'You choose what wakes you, and what waits.',
                     [(r1, 'Who counts as urgent.', 'Your words decide. Everything else waits for the morning.'),
                      (r2, 'Quiet hours.', 'Replies still go out. Your phone stays quiet.'),
                      (r3, 'A summary at breakfast.', 'One message with everything that happened overnight.')], cls='xh-r')


def _xh_summary():
    rows = [('9:41 PM', 'Jordan P.', 'Missed call &rarr; texted back &rarr; booked Thu 2 PM', 'g', 'Booked'), ('10:15 PM', 'Facebook', 'Question about weekend work, answered', 'b', 'Answered'),
            ('11:40 PM', 'Dana R.', 'Water coming through the ceiling, passed to you', 'o', 'Urgent'), ('1:22 AM', 'Unknown', 'Sales call, screened out', '', 'Screened'),
            ('5:58 AM', 'Owen B.', 'Asked to move Monday, picked Tuesday', 'g', 'Moved')]
    rs = ''.join('<div class="xh-sr"><em>%s</em><b>%s</b><span>%s</span><u class="ak-chip %s">%s</u></div>' % r for r in rows)
    win = ('<div class="xh-win"><div class="xh-wb"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><em>Overnight</em><u>%s</u></div>'
           '<div class="xh-wh"><div><p class="xh-lab">LAST NIGHT &middot; 6:00 PM TO 7:00 AM</p><h4>Good morning. 5 things happened.</h4></div><div class="xh-k"><span><b>2</b>booked</span><span><b>1</b>urgent</span><span><b>0</b>missed</span></div></div>%s</div>'
           % (_MK, _EX, rs))
    return ('<section class="xh-s xh-sm"><div class="w xh-si"><h2 class="xh-t">Wake up to a summary. <span>Not a voicemail box.</span></h2></div><div class="w xh-sw">%s</div></section>' % win)


def _xh_ready():
    c = [('l', '9:41 PM', 'Booked Thu 2 PM'), ('r', '11:40 PM', 'Urgent, passed to you'), ('l2', '6:00 AM', 'Summary sent')]
    cs = ''.join('<div class="xh-fl %s"><em>%s</em><b>%s</b></div>' % x for x in c)
    return ('<section class="xh-s xh-rd"><div class="w xh-rdi">%s<p class="xh-lab">[ TONIGHT ]</p><h2 class="xh-t c">Ready for tonight?</h2><p class="xh-rs">Find out how many calls you miss after you close. Free, in fifteen minutes.</p>%s</div></section>'
            % (cs, ak_cta()))


AFTER_HOURS = _xh_hero() + _xh_night() + _xh_heat() + _xh_rules() + _xh_summary() + _xh_ready() + CL + ak_js()
