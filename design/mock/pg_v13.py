# Reminders, version 13. Own hero (a week that plays), own transition (the week's rows shutter to black),
# own drawings. All four themes: white, grey, black, dotted. Classes start with rr-.

def _rx(day, h):  # calendar: Mon..Fri, 8 AM .. 4 PM
    return day, (h - 8)


_RB = [  # id, day, start, hours, who, kind
    ('kim', 0, 9, 1.5, 'Kim A.', 'Estimate'), ('dana', 1, 11, 1.5, 'Dana R.', 'Site visit'), ('nn', 2, 14, 1.5, 'New number', 'Estimate'),
    ('maria', 3, 13, 1.5, 'Maria L.', 'Estimate'), ('chris', 4, 10, 2, 'Chris T.', 'Repair visit'), ('lee', 0, 13.5, 1.5, 'Lee', 'Estimate')]


def _rr_cal(scene):
    days = ''.join('<span>%s</span>' % d for d in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri'))
    hrs = ''.join('<span style="--r:%d">%s</span>' % (h - 8, _hr(h)) for h in range(8, 17))
    o = []
    for k, (bid, d, h, dur, who, kind) in enumerate(_RB):
        st = 'style="--d:%d;--t:%.2f;--h:%.2f"' % (d, h - 8, dur)
        cls = 'rr-b rr-%s' % bid
        inner = '<b>%s</b><span>%s</span>' % (who, kind)
        at = ''
        if scene == 0:
            at = ' data-at="%d"' % k
        elif scene == 1:
            inner += '<em class="rr-bell" data-at="%d">Reminder sent</em>' % k
        elif scene == 2:
            res = {'kim': ('ok', 'Confirmed', 1), 'dana': ('ok', 'Confirmed', 2), 'nn': ('mv', 'Moved to Thu 9 AM', 3), 'maria': ('cx', 'Cancelled', 4), 'chris': ('ok', 'Confirmed', 5), 'lee': ('ok', 'Confirmed', 6)}[bid]
            inner += '<em class="rr-st rr-%s" data-at="%d">%s</em>' % (res[0], res[2], res[1])
            if bid == 'nn':
                cls += ' rr-mover'; at = ' data-at="3"'
        else:
            res = {'nn': 'Moved to Thu 9 AM', 'maria': 'Cancelled'}.get(bid, 'Confirmed')
            if bid == 'nn':
                st = 'style="--d:3;--t:1;--h:1.5"'
            inner += '<em class="rr-st %s">%s</em>' % ({'Cancelled': 'rr-cx', 'Moved to Thu 9 AM': 'rr-mv'}.get(res, 'rr-ok'), res)
            if bid == 'maria':
                cls += ' rr-gone'
        o.append('<div class="%s" %s%s>%s</div>' % (cls, st, at, inner))
    if scene == 3:
        o.append('<div class="rr-offer" style="--d:3;--t:5" data-at="1">Offered to 3 people waiting</div>')
        o.append('<div class="rr-b rr-fill" style="--d:3;--t:5;--h:1.5" data-at="3"><b>Jordan P.</b><span>Estimate</span><em class="rr-st rr-ok">Slot refilled</em></div>')
    return ('<div class="rr-cal"><div class="rr-dh"><span></span>%s</div><div class="rr-cb"><div class="rr-hh">%s</div><div class="rr-gd">%s</div></div></div>' % (days, hrs, ''.join(o)))


def _rr_hero():
    caps = ['The week is booked', 'Reminders go out', 'Replies come back', 'A freed slot is filled']
    scenes = ''.join('<div class="rr-sc" data-sc="%d"><p class="rr-cap">[0%d] %s</p>%s</div>' % (k, k + 1, c, _rr_cal(k)) for k, c in enumerate(caps))
    tabs = ''.join('<span class="rr-tab" data-sc="%d">%s</span>' % (k, c) for k, c in enumerate(caps))
    phones = [
        ('Kim A. &middot; Mon 10:02 AM', [('me', 'Booked: Wed 2:00 PM, 14 Elm Ct. Here is what to expect.', 0)]),
        ('Kim A. &middot; Tue 2:00 PM', [('me', 'Reminder: tomorrow at 2 PM. Reply 1 to confirm, 2 to move it.', 1), ('them', '1', 3), ('me', 'Confirmed. See you tomorrow.', 4)]),
        ('New number &middot; Tue 2:05 PM', [('me', 'Reminder: tomorrow at 2 PM. Reply 1 to confirm, 2 to move it.', 0), ('them', '2', 2), ('me', 'No problem. Thu 9 AM or Fri 1 PM?', 3), ('them', 'Thu 9 works', 4)]),
        ('Jordan P. &middot; Tue 3:12 PM', [('me', 'A Thursday 1 PM slot just opened. Want it? Reply YES.', 1), ('them', 'YES', 2), ('me', 'Booked: Thu 1:00 PM. See you then.', 3)])]
    side = ''.join('<div class="zz-fl rr-ph" data-sc="%d"><p class="rr-phk">%s</p>%s</div>'
                   % (k, t, ''.join('<p class="rr-m %s" data-at="%d">%s</p>' % (w, a, m) for w, m, a in ms)) for k, (t, ms) in enumerate(phones))
    return ('<section class="rr-h"><div class="w rr-ht"><a class="hm-p" href="/free-audit">Reminders<i></i></a><h1>They remember, because they were reminded.</h1>'
            '<div class="rr-hs"><p class="sub">Every appointment gets a confirmation and reminders, and a customer who can&rsquo;t make it moves it without calling you.</p><div class="cta">%s%s</div></div></div>'
            '<div class="w rr-stg" data-live="6,7,7,6" data-from="5,3"><div class="zz-win rr-win"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><span>Calendar &middot; This week</span><em>%s</em></div>'
            '<div class="rr-tabs">%s</div><div class="rr-main">%s</div></div>%s</div></section>'
            % (AUDITLINK, BOOK, _MK, _EX, tabs, scenes, side))


def _rr_problem():
    return ('<section class="st st2"><div class="w st-i"><span class="lb">The problem</span><p class="st-t">A no-show costs you the drive and the slot. '
            '<span>People book an estimate, then life happens. Nobody reminds them, they forget or go with someone else, and you find out in their driveway.</span></p>'
            '<div class="rr-signs"><span>Driving to an empty house</span><span>Calling the day before, when you remember</span><span>Reschedules that turn into never</span></div></div></section>')


def _rr_rail():
    nodes = [('Booked', 'Mon 10:02 AM', 'Kim A. picks Wed 2 PM.', ''), ('Confirmation', 'Mon 10:02 AM', 'Booked: Wed 2:00 PM, 14 Elm Ct. Here is what to expect.', 'msg'),
             ('Day before', 'Tue 2:00 PM', 'Reminder: tomorrow at 2 PM. Reply 1 to confirm, 2 to move it.', 'msg'), ('Morning of', 'Wed 7:00 AM', 'See you at 2 PM today.', 'msg'),
             ('Visit', 'Wed 2:00 PM', 'Someone is home.', 'end')]
    gaps = ['4 s', '28 h', '17 h', '7 h']
    n = ''.join('<div class="rr-n %s" style="--k:%d"><i></i><p class="rr-nl">[%s]</p><p class="rr-nt">%s</p><p class="rr-nx">%s</p></div>' % (c, k, a, b, x) for k, (a, b, x, c) in enumerate(nodes))
    g = ''.join('<span style="--k:%d">%s</span>' % (k, t) for k, t in enumerate(gaps))
    return ('<section class="rr-rl"><div class="w rr-rli"><div class="rr-rh"><p class="fu-lab">How it works</p><h2>From booked to the knock on the door.</h2>'
            '<p>Four touches for every appointment. Nobody on your side has to remember any of them. An on-the-way text goes out when your crew leaves, if you want one.</p></div>'
            '<div class="rr-rb" data-in=".1"><div class="rr-line"><u></u></div><div class="rr-ns">%s</div><div class="rr-gp">%s</div>'
            '<div class="rr-fork"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 V60 Q0 100 40 100 H100"/></svg>'
            '<div class="rr-fc"><p class="rr-nl">[If they reply 2]</p><p>They pick a new time from real open slots, like Thu 9 AM. Your calendar updates, and Wed 2 PM is offered to the next person waiting.</p></div></div></div>'
            '<p class="figc"><span>fig. 01</span><b>[Booked to the door]</b>Four touches per appointment. Spans not to scale.</p></div></section>' % (n, g))


def _rr_slats():
    rows = ''.join('<i style="--k:%d"></i>' % k for k in range(7))
    return ('<section class="rr-sl" data-in=".02"><div class="rr-slr">%s</div><div class="rr-slt"><div class="w"><p>[One month]</p><h2>The people on your calendar show up.</h2></div></div></section>' % rows)


def _rr_month():
    # one stack of 84 visits, grouped, recoloured step by step. No crossings.
    x0, x1, pitch, gap = 200, 470, 3.6, 14
    groups = [('g0', 64), ('g1', 9), ('g2', 4), ('g3', 7)]
    y, spans, ls, n = 56, [], [], 0
    for cls, cnt in groups:
        top = y
        for k in range(cnt):
            ls.append('<path class="rk %s" style="--i:%d" d="M%d %.1f H%d"/>' % (cls, n, x0, y, x1)); y += pitch; n += 1
        spans.append((top - 2, y - pitch + 2)); y += gap
    T = lambda x, yy, t, cls='kn': '<text class="%s" x="%d" y="%.1f">%s</text>' % (cls, x, yy, t)
    def br(side, a, b):
        x = x0 - 14 if side == 'l' else x1 + 14
        d = -5 if side == 'l' else 5
        return '<path class="kbr" d="M%d %.1f h%d V%.1f h%d"/>' % (x - d, a, d, b, -d)
    def lab(side, a, b, name, num):
        m = (a + b) / 2
        if side == 'l':
            return br('l', a, b) + T(x0 - 26, m - 3, name, 'kn e') + T(x0 - 26, m + 13, num, 'kv e')
        return br('r', a, b) + T(x1 + 26, m - 3, name) + T(x1 + 26, m + 13, num, 'kv')
    k0 = T(x0, 38, 'ONE MONTH OF VISITS') + T(x1, 38, '84', 'kv e')
    k1 = lab('l', spans[0][0], spans[2][1], 'CONFIRMED BY TEXT', '77') + lab('l', spans[3][0], spans[3][1], 'NO REPLY, FLAGGED', '07')
    k2 = lab('r', spans[1][0], spans[1][1], 'MOVED BY TEXT', '09')
    k3 = lab('r', spans[2][0], spans[2][1], 'CANCELLED, REFILLED', '04') + '<path class="kbr" d="M%d %.1f H%d"/>' % (x0, y + 6, x1) + T(x0, y + 28, 'CALLS YOU MADE TO CONFIRM') + T(x1, y + 28, '00', 'kv e')
    svg = ('<svg class="rr-stack" viewBox="20 14 640 %d" aria-hidden="true">%s<g class="kL k0">%s</g><g class="kL k1">%s</g><g class="kL k2">%s</g><g class="kL k3">%s</g></svg>' % (y + 30, ''.join(ls), k0, k1, k2, k3))
    steps = [('84 on the calendar', 'One month at an example business: estimates and visits, booked from every channel.'),
             ('77 confirmed by text', 'One reply, and the reminders for that visit stop. The ones who never reply are flagged on your list that morning, before you drive out.'),
             ('9 moved by text', 'They picked a new time themselves from real open slots. Nobody called to reschedule.'),
             ('4 cancelled slots refilled', 'Each cancelled slot went to someone waiting for one. You made no calls to confirm anything.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('One month', 'Fewer empty driveways, and no calls to confirm.', txt, svg, 'fig. 02', '[One month]', 'An example business. Sample data.').replace('<section class="zk">', '<section class="zk rr-zk">', 1)


def _rr_freed():
    return ('<section class="rr-fs"><div class="w rr-fsi"><div class="rr-fsh"><p class="fu-lab">Freed slots</p><h2>One cancelled slot, offered and filled.</h2></div>'
            '<div class="rr-fd" data-in=".1"><svg viewBox="0 0 1000 340" aria-hidden="true">'
            '<path class="f0" pathLength="1" d="M190 170 H330"/><path class="f1 a" pathLength="1" d="M470 170 C540 170 560 70 640 70"/><path class="f1 b" pathLength="1" d="M470 170 H640"/><path class="f1 c" pathLength="1" d="M470 170 C540 170 560 270 640 270"/>'
            '<path class="f2" pathLength="1" d="M800 70 C860 70 860 170 900 170"/></svg>'
            '<div class="rr-fn n0"><p class="rr-nl">[Thu 1 PM]</p><b>Maria L. cancels</b><span>By text, two days ahead</span></div>'
            '<div class="rr-fn n1"><p class="rr-nl">[Offered]</p><b>To 3 people waiting</b><span>Same text, same minute</span></div>'
            '<div class="rr-fn n2 y"><b>Jordan P.</b><span>Waiting since Mon &middot; first yes</span></div><div class="rr-fn n3"><b>Chris T.</b><span>Waiting since Tue &middot; too late</span></div>'
            '<div class="rr-fn n4 d"><b>Ana W.</b><span>Waiting since Tue &middot; no reply</span></div>'
            '<div class="rr-fn n5 k"><p class="rr-nl">[Filled]</p><b>Thu 1 PM, Jordan P.</b><span>Confirmed, on your calendar</span></div></div>'
            '<p class="figc"><span>fig. 03</span><b>[Freed slot]</b>A cancellation, offered and filled. Sample data.</p></div></section>')


def _rr_details():
    dial = ('<svg viewBox="0 0 160 160" aria-hidden="true"><circle class="d0" cx="80" cy="80" r="62"/>'
            + ''.join('<path class="d1" d="M%.1f %.1f L%.1f %.1f"/>' % (80 + 62 * __import__('math').sin(a), 80 - 62 * __import__('math').cos(a), 80 + 55 * __import__('math').sin(a), 80 - 55 * __import__('math').cos(a))
                      for a in [i * __import__('math').pi / 12 for i in range(24)])
            + '<path class="d2" d="M%.1f %.1f A62 62 0 0 1 %.1f %.1f"/>' % (80 + 62 * __import__('math').sin(20 * __import__('math').pi / 12), 80 - 62 * __import__('math').cos(20 * __import__('math').pi / 12),
                                                                          80 + 62 * __import__('math').sin(8 * __import__('math').pi / 12), 80 - 62 * __import__('math').cos(8 * __import__('math').pi / 12))
            + '<text class="d3" x="80" y="16" text-anchor="middle">12 AM</text><text class="d3" x="80" y="152" text-anchor="middle">NOON</text><text class="d4" x="80" y="78" text-anchor="middle">8 PM TO 8 AM</text><text class="d3" x="80" y="94" text-anchor="middle">NOTHING GOES OUT</text></svg>')
    cards = [
        ('In your wording', 'Every message sounds like you, not like software.', '<p class="rr-bub">Hi Kim, it&rsquo;s Cinder Revenue. We&rsquo;re out at 2 tomorrow. Reply 1 to confirm or 2 to move it.</p>'),
        ('Quiet hours', 'Nobody gets a reminder at 6 in the morning.', dial),
        ('Text first', 'Email as well if you want it. Customers just reply: no app, no link to log in to.',
         '<div class="rr-ch"><span><i class="on"></i>Text</span><span><i></i>Email</span><span class="x">No app &middot; no login</span></div>'),
        ('Stops when they confirm', 'One reply and the reminders for that visit end.',
         '<div class="rr-stop"><i class="s"></i><i class="s"></i><b>1</b><i class="x"></i><i class="x"></i><em>Confirmed. No more reminders for this visit.</em></div>')]
    return ('<section class="rr-dt"><div class="w rr-dti"><div class="rr-dth"><p class="fu-lab">The details</p><h2>Set up once, around how you work.</h2></div>'
            '<div class="rr-dg">%s</div></div></section>'
            % ''.join('<div class="rr-dc"><div class="rr-dv">%s</div><h3>%s</h3><p>%s</p></div>' % (v, a, b) for a, b, v in cards))


_RSIT = [('They confirm', 'Marked confirmed on your calendar.'), ('They need to move it', 'They pick a new time from real open slots.'),
         ('They cancel', 'The slot goes to someone on the short list.'), ('They don&rsquo;t reply', 'One more nudge, and you&rsquo;re told before you drive out.'),
         ('There&rsquo;s a door code or a pet', 'Asked in the reminder and added to the job.'), ('You&rsquo;re running late', 'They&rsquo;re told with a new time, before they have to ask.'),
         ('It&rsquo;s a multi-day job', 'Reminders for each day, with what&rsquo;s happening.'), ('It&rsquo;s booked months ahead', 'A reminder a week out as well.')]


def _rr_sit():
    rows = ''.join('<div class="rr-ifr" style="--k:%d"><span>If</span><b>%s</b><span>then</span><p>%s</p></div>' % (k, a, b) for k, (a, b) in enumerate(_RSIT))
    return ('<section class="rr-if"><div class="w rr-ifi"><div class="rr-ifh"><p class="fu-lab">Every situation</p><h2>What it does when things aren&rsquo;t simple.</h2></div>'
            '<div class="rr-ifl" data-in=".1">%s</div></div></section>' % rows)


def _rr_numbers():
    hp = 'https://www.housecallpro.com/wp-content/uploads/2022/09/2020-consumer-survey-ebook.pdf'
    items = [('69', 'want a confirmation by text or email when they book', 'Housecall Pro, homeowner survey', hp),
             ('56', 'want a reminder the day before', 'Housecall Pro, homeowner survey', hp),
             ('61', 'want an &ldquo;on my way&rdquo; text', 'Housecall Pro, homeowner survey', hp),
             ('38', 'fewer missed appointments when patients got a text reminder, in one clinical study', 'BMC Ophthalmology, SMS reminder study', 'https://pubmed.ncbi.nlm.nih.gov/18513438/')]
    return ('<section class="rr-nm"><div class="w rr-nmi"><p class="fu-lab">The numbers</p><h2>People want to be reminded. It works.</h2><div class="rr-nr">%s</div>'
            '<p class="rr-nx2">Industry research, not results from our clients. Links open the source.</p></div></section>'
            % ''.join('<div class="%s"><b>%s<small>%%</small></b><p>%s</p><a href="%s" target="_blank" rel="noopener">%s</a></div>' % ('rr-big' if k == 3 else '', n, t, u, s) for k, (n, t, s, u) in enumerate(items)))


def _rr_decide():
    rows = [('When each message goes out', 'Day before, morning of'), ('What they say', 'Your words'), ('Whether they can move it themselves', 'Yes, from open slots'),
            ('What happens to cancelled slots', 'Offered to people waiting'), ('Which jobs get reminders', 'Estimates and visits')]
    qs = [('Will it text people too much?', 'No. One confirmation, one reminder, one on-the-way text, unless something changes.'),
          ('Can they reply to the texts?', 'Yes. Replies come back to you, or are handled if they&rsquo;re simple.'),
          ('Does it work with my calendar?', 'Yes. It reads the bookings you already have.'),
          ('What about customers without a mobile?', 'They get an email, or a short call if you want.'),
          ('What does the audit cost?', 'Nothing. It is free, and you keep the plan whether or not you work with us.'),
          ('Who builds it?', 'Sam does. He builds and watches every client&rsquo;s system himself, and takes on a few businesses at a time.')]
    steps = [('The free audit', 'Fifteen minutes, one call.'), ('Built and tested with you', 'Before it texts a real customer.'), ('Live, and watched', 'Adjusted over the first weeks.')]
    return ('<section class="rr-yd"><div class="w rr-ydi"><div class="rr-ydl"><p class="fu-lab">You decide</p><h2>You make the calls. It follows them.</h2>'
            '<div class="rr-set">%s</div><p class="rr-sn">Change any of these by sending us a text. Most changes are live the same day.</p>'
            '<div class="rr-go"><p class="fu-lab">Getting set up</p>%s<p class="rr-gw">We need your working hours, how long each kind of job takes and how much notice you need. We connect your calendar, write every message in your voice, and watch the first weeks.</p></div></div>'
            '<div class="rr-ydr"><h3>Questions</h3><dl>%s</dl></div></div></section>'
            % (''.join('<div><span>%s</span><b>%s</b></div>' % r for r in rows),
               ''.join('<div class="rr-g1"><b>%d</b><div><p>%s</p><span>%s</span></div></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps)),
               ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % q for q in qs)))


REMINDERS = (_rr_hero() + _rr_problem() + _rr_rail() + _rr_slats() + _rr_month()
             + _zz_dot('A cancellation becomes a booking.', 'The slot goes straight to the people waiting for one, and the first yes gets it.', 'Cinder Revenue &middot; Reminders')
             + _rr_freed() + _rr_details() + _rr_sit() + _rr_numbers() + _rr_decide() + CL + _zs_script())


# ---- Job updates hero, v13: headline over hairline rings, six real updates on the rings ----
_JH = [  # (kind, label, time, detail, left%, top%, step)
    ('b', 'Booked', 'Mon 10:42 AM', 'Thursday, 1 to 3 PM window', 7, 16, 1),
    ('b', 'On the way', 'Thu 1:48 PM', 'Arriving about 2:10', 4, 50, 3),
    ('a', 'Running late', 'Thu 2:02 PM', 'New time 2:25', 78, 13, 5),
    ('k', 'Kim replied', 'Thu 2:03 PM', '&ldquo;Thanks for the heads up&rdquo;', 78, 47, 7),
    ('b', 'Started', 'Thu 2:31 PM', 'Crew on site', 11, 80, 9),
    ('b', 'Done', 'Thu 3:54 PM', 'Four photos attached', 74, 77, 11),
]


def _zj13_hero():
    rings = ''.join('<circle cx="700" cy="400" r="%d"%s/>' % (r, ' class="d"' if k % 3 == 2 else '') for k, r in enumerate(range(150, 760, 68)))
    ticks = ''.join('<path d="M%.1f %.1f L%.1f %.1f"/>' % (700 + 696 * math.cos(math.radians(a)), 400 + 696 * math.sin(math.radians(a)),
                                                          700 + 708 * math.cos(math.radians(a)), 400 + 708 * math.sin(math.radians(a))) for a in range(0, 360, 6))
    svg = ('<svg class="jh-rg" viewBox="0 0 1400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
           '<g class="jh-sw"><path d="M700 400 L1460 400"/><circle cx="1084" cy="400" r="3.5"/></g><g class="jh-c">%s</g><g class="jh-t">%s</g></svg>' % (rings, ticks))
    cards = ''.join('<div class="jh-cd jh-%s" style="left:%d%%;top:%d%%" data-at="%d" data-to="%d"><p><i></i>%s<em>%s</em></p><span>%s</span></div>'
                    % (k, x, y, s, s + 4, lab, t, d) for k, lab, t, d, x, y, s in _JH)
    return ('<section class="jh3"><div class="w jh3-i" data-live="14" data-from="2,1">%s<div class="jh3-cds">%s</div>'
            '<div class="jh3-t"><a class="hm-p" href="/free-audit">Job updates<i></i></a><h1>Customers know when you are coming.</h1>'
            '<p class="sub">They are told when the crew is on the way, when the job starts and when it is done, without anyone in your office sending a text.</p>'
            '<div class="cta">%s%s</div><p class="jh3-x">Calls to your office about this visit <b>0</b> &middot; Example business, sample data</p></div></div>'
            '<script>(function(){var x=document.currentScript.parentNode;function f(){x.style.setProperty("--hs",Math.min(1,scrollY/900).toFixed(3));requestAnimationFrame(f)}requestAnimationFrame(f)})();</script></section>'
            % (svg, cards, AUDITLINK, BOOK))


JOB_UPDATES = JOB_UPDATES.replace(_zj12_hero(), _zj13_hero(), 1)


# ---- black-section backings: each drawing sits on its own fine texture, so the black is never empty ----
def _bk_streets():  # Dispatch: top-down street grid with hatched blocks and one main road
    o = ['<defs><pattern id="zkh" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V5" stroke="rgba(255,255,255,.16)" stroke-width="1"/></pattern></defs>']
    for x in range(-20, 720, 46):
        o.append('<path class="b0" d="M%d -40 V520"/>' % x)
    for y in range(-30, 520, 46):
        o.append('<path class="b0" d="M-40 %d H720"/>' % y)
    for (x, y, w, h) in [(26, 62, 92, 46), (164, 292, 138, 92), (440, 338, 92, 46), (578, 62, 46, 138), (302, 16, 92, 46), (26, 338, 46, 92)]:
        o.append('<rect class="bh" x="%d" y="%d" width="%d" height="%d" fill="url(#zkh)"/>' % (x + 3, y + 3, w - 6, h - 6))
    o.append('<path class="b1" d="M-40 470 L720 120"/>')
    return o


def _bk_rings():  # Job updates: distance rings around the home, dotted, with a road band
    o = ['<circle class="b0 d" cx="540" cy="150" r="%d"/>' % r for r in range(44, 520, 34)]
    o += ['<path class="b0" d="M%d 20 V470"/>' % x for x in (110, 260, 410)]
    o.append('<path class="b1" d="M60 196 C230 116 420 276 600 196"/><path class="b1" d="M60 104 C230 24 420 184 600 104"/>')
    return o


def _bk_week():  # Reminders: a month of weeks behind the stack
    o = []
    for k in range(6):
        x = 30 + k * 108
        o.append('<path class="b0" d="M%d 20 V470"/>' % x)
    for k in range(9):
        y = 40 + k * 52
        o.append('<path class="b0 d" d="M20 %d H680"/>' % y)
    return o


def _with_bk(html, parts):
    def crop(vb):
        x, y, w, h = [float(v) for v in vb.split()]
        m = []
        for cx, cy in ((x + 6, y + 6), (x + w - 6, y + 6), (x + 6, y + h - 6), (x + w - 6, y + h - 6)):
            m.append('<path class="bc" d="M%.1f %.1f h10 M%.1f %.1f v10"/>' % (cx - 5, cy, cx, cy - 5))
        return ''.join(m)
    def rep(m):
        vb = re.search(r'viewBox="([^"]+)"', m.group(0)).group(1)
        return m.group(0) + '<g class="bk" aria-hidden="true"><clipPath id="bkc%d"><rect x="%s" y="%s" width="%s" height="%s"/></clipPath><g clip-path="url(#bkc%d)">%s</g>%s</g>' % (
            len(parts), *vb.split(), len(parts), ''.join(parts), crop(vb))
    return re.sub(r'<div class="zk-v" data-st="-1"><svg[^>]*>', rep, html, count=1)


DISPATCH = _with_bk(DISPATCH, _bk_streets())
JOB_UPDATES = _with_bk(JOB_UPDATES, _bk_rings())
REMINDERS = _with_bk(REMINDERS, _bk_week())


# ---- Homepage: "Three leaks" as a hairline drawing instead of the bars portal ----
def _hl3():
    # one flow line of a month's money; three leaks drop off it into hatched pools; a bracket totals them
    L = [('Quotes', '13 quotes never followed up', '$3,100', 'a month', 230, 3100), ('Front desk', '8 calls missed after hours', '$2,400', 'a month', 560, 2400),
         ('Calendar', 'Scheduling and reminders by hand', '11 h', 'a week', 890, 1500)]
    o = ['<defs><pattern id="hlh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V6" stroke="#1d1e20" stroke-width="1"/></pattern></defs>',
         '<path class="h0" pathLength="1" d="M40 120 H1180"/>',
         '<text class="hk" x="40" y="96">[ONE MONTH OF WORK, AS IT COMES IN]</text><rect class="hq" x="36.5" y="116.5" width="7" height="7"/>']
    for k, (n, d, amt, per, x, v) in enumerate(L):
        h = 40 + v / 3100 * 150
        o.append('<g class="hg" style="--i:%d"><path class="h1" pathLength="1" d="M%d 120 V%d"/><rect class="hq" x="%.1f" y="116.5" width="7" height="7"/>'
                 '<rect class="hp" x="%d" y="%d" width="150" height="%d" fill="url(#hlh)"/><rect class="hb" x="%d" y="%d" width="150" height="%d"/>'
                 '<text class="hn" x="%d" y="%d">%s</text><text class="hd" x="%d" y="%d">%s</text><text class="hv" x="%d" y="%d">%s<tspan> %s</tspan></text></g>'
                 % (k, x, 400 - h, x - 3.5, x - 75, 400 - h, h, x - 75, 400 - h, h, x - 75, 432, n, x - 75, 452, d, x + 14, 400 - h - 22, amt, per))
    o.append('<path class="h2" d="M155 480 V494 H965 V480 M560 494 V510"/><text class="ht" x="560" y="540" text-anchor="middle">$5,500 a month and 11 hours a week</text>')
    svg = '<svg class="hl3-d" viewBox="0 60 1220 500" aria-hidden="true">%s</svg>' % ''.join(o)
    return ('<section class="hl3"><div class="w hl3-i"><div class="hl3-h"><p>[One example business]</p><h2>Three leaks. <span>It adds up.</span></h2></div>'
            '<div class="hl3-v" data-in=".05">%s</div><div class="hl3-m">%s</div><p class="hl3-c">Example business, sample data. The free audit finds your own numbers.</p></div></section>'
            '<section class="hl3b"><div class="w"><h2>That is what an audit finds.</h2></div></section>'
            % (svg, ''.join('<p><b>%s</b><span>%s</span><em>%s %s</em></p>' % (n, d, amt, per) for n, d, amt, per, x, v in L) + '<p class="t"><b>Together</b><em>$5,500 a month and 11 hours a week</em></p>'))


# restored the bars transition (user asked to bring it back): _home = H.HOME.replace(H.WHAT, _hl3() + H.WHAT)
