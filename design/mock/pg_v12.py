# Dispatch and Job updates, version 12.
# Heroes are driven by the homepage's own player ([data-live] in light.js: scenes [data-sc], steps [data-at], typing [data-ty]),
# which plays whatever the visitor's motion setting is. Palette: Attio blue #266DF0, ink #1D1E20, amber and red as the homepage uses them.

def _A(s, k, extra=''):
    return ' data-at="%d"%s' % (k, extra)


# ======================================================== DISPATCH: the video in the window ========================================================
def _v_match():
    crews = [('Crew one', 'Alex, Dee', ('y', 'y', 'y'), ('6 min', '11:15')), ('Crew two', 'Marco, Kai', ('y', 'y', 'n'), ('22 min', '2:30')), ('Crew three', 'Ruth, Leo', ('n', 'y', 'n'), ('31 min', '9:00'))]
    head = '<div class="v-mh"><span></span><span>Skills</span><span>Nearby</span><span>Free</span></div>'
    rows = ''.join('<div class="v-mr%s"%s><div class="v-mc"><i class="av">%s</i><div><b>%s</b><span>%s</span></div></div>%s</div>'
                   % (' vw' if k == 0 else '', _A(0, 1), ''.join(w[0] for w in m.replace(',', '').split() if w != 'and'), n, m,
                      ''.join('<span class="v-ck %s"%s>%s%s</span>' % (c, _A(0, 2 + i), _OK if c == 'y' else _NO, ('<em>%s</em>' % x[i - 1]) if i else '') for i, c in enumerate(ck)))
                   for k, (n, m, ck, x) in enumerate(crews))
    return ('<div class="v-sc v-match" data-sc="0"><p class="v-cap">[01] A new job comes in</p>'
            '<div class="v-job"><span>New job &middot; 9:58 AM</span><b data-ty="Install, two people &middot; 2 Oak Way" data-at="0"></b><p>Needs a ladder and two people &middot; 2.5 hours &middot; Thursday</p></div>'
            '<svg class="v-wire" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 C40 50 50 18 100 18"%s/></svg>'
            '<div class="v-crews">%s%s<div class="v-placed"%s><i></i>Placed with crew one, Thursday 11:15</div></div></div>'
            % (_A(0, 5), head, rows, _A(0, 5)))


def _v_board(sc, cap, moving=False):
    bars = []
    for k, (ln, a, b, who, t) in enumerate(_DJ):
        at = (' data-at="%d"' % (k if k < 7 else 6)) if not moving else ''
        mv = ''
        if moving and k == 3:
            mv = '<s%s></s>' % _A(0, 1)
        bars.append('<div class="v-j %s v-k%d"%s style="--y:%d;--a:%.4f;--w:%.4f"><b>%s</b><span>%s</span>%s</div>' % (_bar(t), k, at, ln, _x(a), _x(b) - _x(a), who, t, mv))
    extra = ''
    if moving:
        extra = ('<i class="v-now"%s><u>10:12</u></i><i class="v-gh" style="--y:1;--a:%.4f;--w:%.4f"%s></i>' % (_A(0, 0), _x(14), _x(15) - _x(14), _A(0, 3)))
    side = ''
    if moving:
        log = [('10:12', 'Crew two is running 45 minutes long', 'zz-pr', 'Running long', 1), ('10:13', 'Patel moved to 11:15, told by text', 'zz-pb', 'Moved', 2),
               ('10:13', 'New number moved to crew three', 'zz-pb', 'Moved', 3), ('10:14', 'Day rebuilt. Nobody was called', 'zz-py', 'Done', 5)]
        side = '<div class="v-log"><p>Changes today</p>%s</div>' % ''.join('<div class="v-lr"%s><span>%s</span><p>%s</p><em class="zz-p %s">%s</em></div>' % (_A(0, s), t, x, c, pl) for t, x, c, pl, s in log)
    return ('<div class="v-sc v-board%s" data-sc="%d"><p class="v-cap">%s</p><div class="v-bw"><div class="v-bl"><span>Crew one</span><span>Crew two</span><span>Crew three</span></div>'
            '<div class="v-bt"><div class="zd-hd">%s</div><div class="v-tr">%s%s</div></div>%s</div></div>'
            % (' mv' if moving else '', sc, cap, _hrs(7, 17, 2, _x), ''.join(bars), extra, side))


def _v_end():
    nums = [('Jobs done', '7<small>/8</small>'), ('Moved', '2'), ('Rebooked', '1'), ('Miles', '85')]
    bars = [('Crew one', 86, 'zz-cb', '6.9 h'), ('Crew two', 74, 'zz-ca', '5.9 h'), ('Crew three', 68, 'zz-ck', '5.4 h')]
    return ('<div class="v-sc v-end" data-sc="3"><p class="v-cap">[04] 5:30 PM, the day summed up</p><div class="v-nm">%s</div><div class="v-hb">%s</div></div>'
            % (''.join('<div%s><span>%s</span><b>%s</b></div>' % (_A(0, k), a, b) for k, (a, b) in enumerate(nums)),
               ''.join('<div class="v-hr"%s><span>%s</span><div><i class="%s" style="--w:%d"></i></div><em>%s</em></div>' % (_A(0, 4), n, c, w, h) for n, w, c, h in bars)))


def _zd12_hero():
    tabs = ['A new job comes in', 'The board fills', '10:12, a job runs long', 'End of the day']
    tb = ''.join('<div class="v-tab" data-sc="%d"><span>0%d</span>%s<i></i></div>' % (k, k + 1, t) for k, t in enumerate(tabs))
    sides = ('<div class="zz-fl v-fl v-fl-l" data-sc="0"><p class="zw-k">Customer call &middot; 9:56 AM</p><b>&ldquo;Can you do Thursday?&rdquo;</b><span>Booked on the phone, placed for you.</span></div>'
             '<div class="zz-fl v-fl v-fl-r" data-sc="2"><div class="zw-nt"><i class="zz-app">%s</i><div><span>Crew two &middot; now</span><b>Patel moved to 11:15</b><p>The job before is running long.</p></div></div></div>'
             '<div class="zz-fl v-fl v-fl-r2" data-sc="2"><p class="zw-k">Text to Patel &middot; 10:13</p><p class="zw-bub">Hi, it&rsquo;s Cinder Revenue. Your visit is now at 11:15. Reply here if that doesn&rsquo;t work.</p></div>'
             '<div class="zz-fl v-fl v-fl-r3" data-sc="3"><p class="zw-k">Text to you &middot; 5:30 PM</p><p class="zw-bub">Thursday: 7 of 8 jobs done, 2 moved, 1 rebooked. 85 miles. Nothing needs you.</p></div>' % _MK)
    return ('<section class="zd-h v-h"><div class="w hm-t"><a class="hm-p" href="/free-audit">Scheduling and dispatch<i></i></a><h1>The right crew on the right job.</h1>'
            '<p class="sub">Jobs are placed by who can do them, where they are and how long they take. When the day changes, it is rebuilt and everyone is told.</p><div class="cta">%s%s</div></div>'
            '<div class="w v-st" data-live="7,7,7,6" data-from="4,2"><div class="zz-win v-win"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><span>Schedule &middot; Thursday</span><em>%s</em></div>'
            '<div class="v-in"><div class="v-tabs"><p>Watch one day</p>%s</div><div class="v-main">%s%s%s%s</div></div></div>%s</div></section>'
            % (AUDITLINK, BOOK, _MK, _EX, tb, _v_match(), _v_board(1, '[02] The board fills, crew by crew'), _v_board(2, '[03] 10:12, a job runs long', True), _v_end(), sides))


DISPATCH = DISPATCH.replace(_zd11_hero(), _zd12_hero())


# ======================================================== JOB UPDATES ========================================================
_ORB = [  # label, detail, colour, ring, angle (deg)
    ('Booked', 'Mon 10:02 AM', 'k', 2, 195), ('On the way', 'Arriving about 2:10', 'b', 2, 245), ('Running late', 'New time 2:25', 'a', 2, 295),
    ('Kim replied', '&ldquo;Thanks for the heads-up&rdquo;', 'k', 2, 342), ('Started', 'Done around 4 PM', 'b', 2, 28), ('Done', 'Two photos sent', 'b', 2, 80),
    ('Ready to invoice', 'Closed when Alex tapped done', 'k', 2, 135)]


def _zj12_hero():
    import math
    R = {1: 128, 2: 200}
    cx, cy = 280, 280
    lines, chips = [], []
    for k, (lab, det, c, ring, ang) in enumerate(_ORB):
        a = math.radians(ang); x = cx + R[ring] * math.cos(a); y = cy + R[ring] * math.sin(a)
        lines.append('<path class="o-ln o-%s" d="M%d %d L%.1f %.1f" pathLength="1"%s/>' % (c, cx, cy, x, y, _A(0, k + 1)))
        dx, dy = math.cos(a) * 260, math.sin(a) * 260
        chips.append('<div class="o-ch o-%s" style="left:%.2f%%;top:%.2f%%;--dx:%.0fpx;--dy:%.0fpx"%s><i></i><div><b>%s</b><span>%s</span></div></div>'
                     % (c, x / 5.6, y / 5.6, dx, dy, _A(0, k + 1), lab, det))
    svg = ('<svg viewBox="0 0 560 560" aria-hidden="true"><circle class="o-r" cx="280" cy="280" r="214"%s/><circle class="o-r" cx="280" cy="280" r="128"%s/>'
           '<circle class="o-r d" cx="280" cy="280" r="60"%s/>%s</svg>' % (_A(0, 0), _A(0, 0), _A(0, 0), ''.join(lines)))
    centre = '<div class="o-c"%s><span>Kim A. &middot; Thursday</span><b>1 to 3 PM</b><em>Calls to your office <u>0</u></em></div>' % _A(0, 0)
    return ('<section class="j12h"><div class="w j12h-i"><div class="j12h-t"><a class="hm-p" href="/free-audit">Job updates<i></i></a><h1>Customers know when you are coming.</h1>'
            '<p class="sub">They are told when the crew is on the way, when the job starts and when it is done, without anyone in your office sending a text.</p><div class="cta">%s%s</div>'
            '<p class="j12h-x">Every update around one visit, sent for you. Example business, sample data.</p></div>'
            '<div class="j12h-v" data-live="15"><div class="o-wash" data-sc="0">%s%s%s</div></div></div></section>'
            % (AUDITLINK, BOOK, svg, centre, ''.join(chips)))


def _zj12_afternoon():
    chart = re.search(r'<div class="zj-ch" data-zs="\.9">.*?<div class="zj-ax">.*?</div></div>', _zj_afternoon(), re.S).group(0)
    return ('<section class="j12a"><div class="w j12a-i"><div class="j12a-t"><span class="lb">One afternoon</span>'
            '<p class="st-t">Same visit, same delay. <span>The crew ran 15 minutes late both times. Without updates, Kim fills the silence by calling your office. With them, she never needs to.</span></p>'
            '<div class="j12a-n"><div><span>Calls, without updates</span><b class="r">2</b></div><div><span>Calls, with updates</span><b>0</b></div></div></div>'
            '<div class="j12a-f"><p class="j12a-k">Kim A., one Thursday afternoon &middot; sample data</p>%s</div></div></section>' % chart)


def _zj12_know():
    q = ['Where is the crew?', 'Are you still coming today?', 'Is it finished?', 'What time is the crew coming?']
    m = ['On the way, arriving 2:10', 'Running late, new time 2:25', 'Work has started', 'All done, photos below']
    def stack(items, kind):
        o = []
        for k, t in enumerate(items):
            y = 18 + k * 62
            if kind == 'c':
                o.append('<g class="kc%d"><rect class="s0" x="10" y="%d" width="300" height="46" rx="10"/><circle class="s1" cx="36" cy="%d" r="11"/><path class="s2" d="M31 %d l10 10 m0 -10 l-10 10"/>'
                         '<text class="t0" x="58" y="%d">%s</text><text class="t1" x="58" y="%d">CALL TO YOUR OFFICE</text></g>' % (k, y, y + 23, y + 18, y + 22, t, y + 36))
            else:
                o.append('<g><rect class="s0" x="10" y="%d" width="300" height="46" rx="10"/><circle class="s3" cx="36" cy="%d" r="11"/><path class="s4" d="M30 %d l4 4 l8 -8"/>'
                         '<text class="t0" x="58" y="%d">%s</text><text class="t1" x="58" y="%d">SENT FOR YOU</text></g>' % (y, y + 23, y + 23, y + 22, t, y + 36))
        return '<svg viewBox="0 0 320 270" aria-hidden="true">%s</svg>' % ''.join(o)
    return ('<section class="j12k"><div class="w j12k-i"><div class="j12k-c"><h3>How you&rsquo;d know.</h3><p>Count last week&rsquo;s calls asking where the crew was, whether you were still coming, or whether the job was done.</p>%s</div>'
            '<div class="j12k-c"><h3>What changes.</h3><p>Each of those questions is answered before anyone thinks to ask it. The calls stop because the waiting stops.</p>%s<p class="j12k-z">Calls asking where you are <b>0</b></p></div></div></section>'
            % (stack(q, 'c'), stack(m, 'm')))


def _zj12_exceptions():
    tag = {'zz-pb': 'b', 'zz-py': 'k', 'zz-pr': 'r', 'zz-pa': 'a'}
    items = list(_jdh)
    lst = ''.join('<div class="x-li" data-sc="%d"><i class="x-%s"></i><b>%s</b><span>%s</span></div>' % (k, tag[_JTAG.get(a, ('zz-py', ''))[0]], ap(a), _JTAG.get(a, ('', 'Update'))[1]) for k, (a, b) in enumerate(items))
    msgs = ''.join('<div class="x-m" data-sc="%d"><p class="x-k">To the customer &middot; text message</p><p class="x-b" data-at="1">%s</p><p class="x-w" data-at="2">%s</p></div>'
                   % (k, ap(_jdm.get(a, b)), ap(b)) for k, (a, b) in enumerate(items))
    return ('<section class="j12x"><div class="w j12x-i"><div class="j12x-h"><p class="fu-lab">Every situation</p><h2>When the day doesn&rsquo;t go to plan.</h2>'
            '<p>Eight things that go sideways on a normal week. Each one gets its own message, sent the moment it happens. Here they are, one at a time.</p></div>'
            '<div class="j12x-g" data-live="%s"><div class="x-l">%s</div><div class="x-p">%s</div></div>'
            '<p class="figc"><span>fig. 03</span><b>[Eight exceptions]</b>Example messages. Your wording replaces these.</p></div></section>'
            % (','.join(['4'] * len(items)), lst, msgs))


def _zj12_control():
    sw = [('On the way', 1), ('Running late', 1), ('Started', 1), ('Done', 1), ('Photos', 1), ('Daily update', 1)]
    board = ''.join('<div class="c-sw"%s><i class="on"></i><span>%s</span></div>' % (_A(0, k), a) for k, (a, v) in enumerate(sw))
    return ('<section class="j12c"><div class="w j12c-i"><div class="j12c-t"><p class="fu-lab">You decide</p><h2>You make the calls. It follows them.</h2>'
            '<p>Which updates go out, what they say, and who approves the sensitive ones. Scope changes wait for the office. Everything is written in your voice before it is sent.</p></div>'
            '<div class="j12c-v" data-live="12"><div class="c-pn" data-sc="0"><p class="c-k">Updates that go out</p><div class="c-row">%s</div>'
            '<p class="c-k">What &ldquo;on the way&rdquo; says</p><div class="c-tpl">Hi <u>first name</u>, <u>crew</u> is on the way. Arriving about <u>arrival time</u>.</div>'
            '<p class="c-k">What Kim sees</p><p class="c-out"><span data-ty="Hi Kim, Alex is on the way. Arriving about 2:10." data-at="7"></span></p>'
            '<p class="c-note">Change any of these by sending us a text. Most changes are live the same day.</p></div></div></div></section>' % board)


def _zj12_setup():
    st = [('The free audit', 'Fifteen minutes, one call. We look at how customers hear from you now.'), ('Built and tested with you', 'Every message written in your voice and tried on a real week first.'),
          ('Live, and watched', 'Sam watches it and adjusts it over the first weeks.')]
    return ('<section class="j12s"><div class="w j12s-i"><p class="fu-lab">Getting set up</p><h2>Three steps. You only do the first one.</h2>'
            '<div class="j12s-l" data-in=".15"><i class="j12s-ln"></i>%s</div>'
            '<div class="j12s-two"><div><p>What we need from you</p><span>Your working hours and crews</span><span>How you like customers spoken to</span><span>Which updates you want sent</span></div>'
            '<div><p>What we take care of</p><span>Connect the calendar you already use</span><span>Write every message in your voice</span><span>Watch the first weeks and adjust</span></div></div></div></section>'
            % ''.join('<div class="j12s-n" style="--k:%d"><i></i><span>[0%d]</span><b>%s</b><p>%s</p></div>' % (k, k + 1, a, b) for k, (a, b) in enumerate(st)))


JOB_UPDATES = (_zj12_hero() + _zj12_afternoon() + _zj12_know() + JUBAR + _zj11_lines()
               + _zz_dot('Nobody in your office types a thing.', 'The updates go out on their own, in your words, at the moment they matter.', 'Cinder Revenue &middot; Job updates')
               + _zj12_exceptions() + _zj12_control() + _zj12_setup() + _zz_faq(_JQ) + CL + _zs_script())
