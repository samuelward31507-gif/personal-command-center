# Messages and DMs, version 20. Own hero (a three-pane inbox: channels, conversations, the thread with a checklist
# of your questions filling in), own transition (a stack of notifications folds into one card, the card opens to
# black), own drawings (a week of messages as a grid you can flip, one conversation as a sequence diagram).
# Classes start with dm-, dg-, dn-, dq-, df-, dx-. Example business: Ridgeline Services. Sample data.

_DCH = {'fb': ('Facebook', '#266df0'), 'ig': ('Instagram', '#e5484e'), 'gg': ('Google', '#f0a001')}
_DMS = [  # name, channel, time, messages [(side, text, step, times)], checklist [(label, step)]
    ('Jordan P.', 'ig', '9:14 PM',
     [('c', 'Hi, do you do repairs? Ours took a hit in the storm.', 0, ()), ('o', 'We do. What needs fixing?', 1, ()),
      ('c', 'A section out back. 22 Ridge Rd.', 2, ()), ('o', 'Thanks. How soon do you need it?', 3, ()),
      ('c', 'This week if you can.', 4, ()), ('o', 'Thursday at 10 or Friday at 2?', 5, ('Thu 10 AM', 'Fri 2 PM'))],
     [('Job', 2), ('Address', 2), ('Timing', 4)]),
    ('Morgan L.', 'fb', '6:02 AM',
     [('c', 'How much for a replacement?', 0, ()), ('o', 'Most run $3,000 to $15,000, and the estimate is free. What&rsquo;s the address?', 1, ()),
      ('c', '48 Pine St.', 2, ()), ('o', 'Got it. Tuesday at 8 or Wednesday at 1?', 3, ('Tue 8 AM', 'Wed 1 PM')),
      ('c', 'Wednesday at 1.', 4, ()), ('o', 'Booked for Wednesday at 1. See you then.', 5, ())],
     [('Job', 0), ('Address', 2), ('Timing', 4)]),
    ('Riley K.', 'gg', '1:47 PM',
     [('c', 'Are you open Saturdays?', 0, ()), ('o', 'Yes, 7 to 6. What&rsquo;s the job?', 1, ()),
      ('c', 'Just need a quote on an install.', 2, ()), ('o', 'Happy to. What&rsquo;s the address?', 3, ())],
     [('Job', 2), ('Address', 4), ('Timing', 9)]),
]


def _dchip(ch):
    n, c = _DCH[ch]
    return '<span class="dm-cc" style="--c:%s"><i></i>%s</span>' % (c, n)


def _dm_hero():
    side = ''.join('<p class="%s"><i style="background:%s"></i>%s<em>%d</em></p>' % ('on' if k == 'all' else '', c, n, v)
                   for k, n, c, v in [('all', 'All', '#1d1e20', 12), ('fb', 'Facebook', '#266df0', 5), ('ig', 'Instagram', '#e5484e', 4), ('gg', 'Google', '#f0a001', 3)])
    rows, threads = [], []
    for k, (nm, ch, t, msgs, chk) in enumerate(_DMS):
        last = msgs[0][1]
        rows.append('<div class="dm-r" data-sc="%d"><span class="dm-av">%s</span><div><p><b>%s</b><time>%s</time></p>%s<span class="dm-sn">%s</span></div></div>'
                    % (k, nm[0], nm, t, _dchip(ch), last))
        m = ''.join('<div class="dm-m dm-%s" data-at="%d"><p>%s</p>%s%s</div>'
                    % (s, a, x, '<span class="dm-tm">%s</span>' % ''.join('<b>%s</b>' % y for y in tm) if tm else '',
                       '<span class="dm-sp">Sent 0:04 later</span>' if (s == 'o' and a == 1) else '') for s, x, a, tm in msgs)
        cl = ''.join('<p data-at="%d"><i></i>%s</p>' % (a, l) for l, a in chk)
        threads.append('<div class="dm-th" data-sc="%d"><div class="dm-thh"><span class="dm-av">%s</span><div><b>%s</b><span>via %s</span></div>'
                       '<div class="dm-ck"><p class="dm-ckh">Your questions</p>%s</div></div><div class="dm-ms">%s</div></div>' % (k, nm[0], nm, _DCH[ch][0], cl, m))
    old = ''.join('<div class="dm-r dm-old"><span class="dm-av">%s</span><div><p><b>%s</b><time>%s</time></p>%s<span class="dm-sn">%s</span></div></div>'
                  % (n[0], n, t, _dchip(ch), s) for n, ch, t, s in [('Casey D.', 'fb', 'Yesterday', 'Booked, Mon 9 AM'), ('Taylor W.', 'ig', 'Yesterday', 'Booked, Tue 3 PM'),
                                                                       ('Avery S.', 'gg', 'Fri', 'Sent to you')])
    toasts = ''.join('<div class="dm-ts" style="--x:%d;--y:%d;--r:%d"><span class="dn-ic" style="background:%s"></span><div><b>%s</b><span>%s</span></div></div>'
                     % (x, y, r, _DCH[ch][1], nm, tx) for ch, nm, tx, x, y, r in [
                         ('ig', 'Jordan P.', 'Hi, do you do repairs?', -3, -4, -4), ('fb', 'Morgan L.', 'How much for a replacement?', 74, -6, 3),
                         ('gg', 'Riley K.', 'Are you open Saturdays?', 40, -9, 2)])
    hs = ('<script>(function(){var h=document.querySelector(".dm-h");if(!h||/[?&]motion=off/.test(location.search))return;var t=0;'
          'function f(){t=0;var p=Math.max(0,Math.min(1,scrollY/(innerHeight*.75)));h.style.setProperty("--hp",p.toFixed(3))}'
          'addEventListener("scroll",function(){if(!t){t=1;requestAnimationFrame(f)}},{passive:true});f()})();</script>')
    return ('<section class="dm-h dm-lt"><div class="w dm-ht"><div><a class="hm-p" href="/free-audit">Messages and DMs<i></i></a><h1>Messages turn into booked jobs.</h1></div>'
            '<div><p class="sub">Facebook, Instagram and Google messages get a reply in seconds, your questions asked and a time offered, at 10 PM too. You stop living in three apps.</p>'
            '<div class="cta">%s%s</div></div></div>'
            '<div class="w dm-stg" data-live="7,7,5" data-from="5,2"><div class="zz-win dm-win"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><span>Inbox</span><em>Example business, sample data</em></div>'
            '<div class="dm-g"><div class="dm-sd"><p class="dm-k">Inbox</p>%s<p class="dm-k">This week</p><p class="dm-rp"><b>0:04</b><span>Average first reply</span></p><p class="dm-rp dm-rp2"><b>9</b><span>Estimates booked from messages</span></p></div>'
            '<div class="dm-ls">%s%s</div><div class="dm-tw">%s</div></div></div></div>%s</section>'
            % (BOOK, AUDITLINK, _MK, side, ''.join(rows), old, ''.join(threads), hs))


def _dm_grid():
    # grey: one month's messages on a week grid. Flip between how they were answered, and with a reply in seconds.
    pr = random.Random(20)
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    hours = list(range(7, 23))
    cells, n, late, hrs, mins = [], 0, 0, 0, 0
    order = 0
    booked = 0
    for d in range(7):
        for h in hours:
            w = .11 + (.24 if h >= 18 else 0) + (.12 if d >= 5 else 0)
            if pr.random() < w:
                n += 1
                if h >= 17 or d >= 5:
                    k = 'r'; late += 1
                elif pr.random() < .35:
                    k = 'b'; mins += 1
                else:
                    k = 'a'; hrs += 1
                bk = ' bk' if (order % 4 == 1 and booked < 9) else ''
                booked += 1 if bk else 0
                cells.append('<i class="%s%s" style="grid-row:%d;grid-column:%d;--i:%d"></i>' % (k, bk, h - 6, d + 2, order)); order += 1
    lab = ''.join('<span class="dg-d" style="grid-row:17;grid-column:%d">%s</span>' % (d + 2, x) for d, x in enumerate(days))
    lab += ''.join('<span class="dg-hr" style="grid-row:%d;grid-column:1">%s</span>' % (h - 6, '%d %s' % (h % 12 or 12, 'AM' if h < 12 else 'PM')) for h in hours if h % 3 == 1)
    key_b = ('<p><i class="r"></i><b>%d</b> waited until the next day</p><p><i class="a"></i><b>%d</b> waited hours</p><p><i class="b"></i><b>%d</b> got a reply in minutes</p>' % (late, hrs, mins))
    key_a = ('<p><i class="b"></i><b>%d</b> of %d answered in seconds</p><p><i class="bk"></i><b>%d</b> became a booked estimate</p>'
             '<p class="dg-kx">The same week, the same messages. Only the reply time changed.</p>' % (n, n, booked))
    st = ('<div class="dg-n"><b>21<span>&times;</span></b><p>more likely to qualify a lead reached within 5 minutes than one reached at 30.</p><a href="%s" rel="nofollow noopener" target="_blank">%s</a></div>'
          '<div class="dg-n r"><b>11<span>h</span> 54<span>min</span></b><p>The average company&rsquo;s time to a personal reply, in a study of 114.</p><a href="%s" rel="nofollow noopener" target="_blank">%s</a></div>'
          % (_SRC['mit'][1], _SRC['mit'][0], _SRC['workato'][1], _SRC['workato'][0]))
    return ('<section class="dg"><input type="radio" name="dgt" id="dg0" checked><input type="radio" name="dgt" id="dg1">'
            '<div class="w dg-i"><div class="dg-h"><p class="fu-lab">The problem</p><h2>Most messages come in when you can&rsquo;t answer them.</h2>'
            '<p>Evenings and weekends, while you&rsquo;re working or off. By the time you reply, they&rsquo;ve asked someone else.</p></div>'
            '<div class="dg-v" data-in=".05"><div class="dg-tg"><label for="dg0">How they were answered</label><label for="dg1">With a reply in seconds</label></div>'
            '<div class="dg-c"><div class="dg-grid" style="--n:%d">%s%s</div><div class="dg-key"><div class="dg-kb">%s</div><div class="dg-ka">%s</div></div></div>'
            '<p class="figc"><span>fig. 01</span><b>[One week of messages]</b>Each dot is a message, placed by when it came in. Example business, sample data.</p></div>'
            '</div></section>' % (order, lab, ''.join(cells), key_b, key_a))


def _dm_stack():
    # transition: a stack of notifications folds into one card; the card opens to black
    N = [('ig', 'Jordan P.', 'Hi, do you do repairs?'), ('fb', 'Morgan L.', 'How much for a replacement?'), ('gg', 'Riley K.', 'Are you open Saturdays?'),
         ('ig', 'Casey D.', 'Can someone come this week?'), ('fb', 'Taylor W.', 'Do you work in Monument?'), ('gg', 'Avery S.', 'Need a quote, sending photos'),
         ('ig', 'Quinn R.', 'Still available Friday?'), ('fb', 'Drew M.', 'What do you charge to come out?')]
    cards = ''.join('<div class="dn-c" style="--i:%d;--o:%.1f"><span class="dn-ic" style="background:%s"></span><div><p><b>%s</b><time>%s</time></p><span>%s</span></div></div>'
                    % (k, k - (len(N) - 1) / 2, _DCH[ch][1], nm, ['now', '1m', '4m', '9m', '22m', '1h', '2h', '3h'][k], tx) for k, (ch, nm, tx) in enumerate(N))
    return ('<section class="dnt" data-sp="all"><div class="dn-p"><p class="dn-k">[Saturday, 9 PM]</p><div class="dn-st" aria-hidden="true">%s'
            '<div class="dn-one"><span class="dn-ic"></span><div><p><b>8 conversations</b><time>now</time></p><span>All answered. Three booked.</span></div></div></div>'
            '<div class="dn-o" aria-hidden="true"></div><div class="dn-t"><p>[While you were off]</p><h2>Answered while you were off.</h2></div></div></section>' % cards)


def _dm_seq():
    # black: one flat drawing that builds up. The thread card first, then the questions, a note for the next day, the calendar.
    lay = {0: [], 1: [], 2: [], 3: []}
    lay[0] += ['<rect class="gl-c" x="180" y="56" width="290" height="250" rx="16"/>',
               '<circle class="gl-a" cx="204" cy="80" r="8"/><rect class="gl-f" x="220" y="76" width="70" height="8" rx="4"/><path class="gl-a" d="M180 100 H470"/>',
               '<rect class="gl-a" x="198" y="114" width="150" height="26" rx="13"/><rect class="gl-f" x="302" y="150" width="150" height="26" rx="13"/>',
               '<path class="gl-l" d="M452 163 H520"/><text class="kn" x="526" y="166">REPLY &middot; 0:04</text>']
    for k, y in enumerate((196, 226, 256)):
        lay[1] += ['<rect class="gl-a" x="198" y="%d" width="254" height="22" rx="6"/><circle class="gl-f" cx="212" cy="%d" r="4.5"/><rect class="gl-f" x="224" y="%d" width="%d" height="5" rx="2.5"/>'
                   % (y, y + 11, y + 8.5, (110, 140, 90)[k])]
    lay[1] += ['<path class="gl-l" d="M452 237 H520"/><text class="kn" x="526" y="240">YOUR QUESTIONS</text>']
    lay[2] += ['<rect class="gl-c gl-d" x="410" y="44" width="150" height="74" rx="12"/><text class="kn" x="426" y="66">NEXT DAY &middot; NUDGE</text>',
               '<rect class="gl-a" x="426" y="78" width="118" height="24" rx="12"/>']
    cal = ''.join('<rect class="%s" x="%d" y="%d" width="26" height="18" rx="3"/>' % ('gl-f' if (c, r) == (2, 1) else 'gl-a', 112 + c * 34, 268 + r * 26) for c in range(4) for r in range(2))
    lay[3] += ['<rect class="gl-c" x="96" y="238" width="160" height="92" rx="12"/><text class="kn" x="112" y="258">BOOKED</text>' + cal]
    layers = ''.join('<g class="kL k%d">%s</g>' % (k, ''.join(v)) for k, v in lay.items())
    svg = '<svg viewBox="70 30 570 310" aria-hidden="true">%s</svg>' % layers
    steps = [('A reply in seconds', 'From your business account, in your words, before they open another tab.'),
             ('Your questions first', 'The job, the address and how soon. Asked the way you would ask them.'),
             ('A quiet thread gets a nudge', 'One the next day. One more later. Then it stops, so nobody gets pestered.'),
             ('A time, then booked', 'When they&rsquo;re ready, they pick from your open times and it lands on your calendar.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('How a conversation goes', 'One thread, built up step by step.', txt, svg, 'fig. 02', '[One conversation]', 'Each step adds one piece to the same thread.').replace('<section class="zk">', '<section class="zk dm-zk">', 1)


def _bk_bubbles():  # Messages: faint speech bubbles scattered behind the drawing
    pr = random.Random(7)
    o = []
    for _ in range(26):
        x, y, w = pr.randint(30, 760), pr.randint(96, 360), pr.randint(26, 64)
        o.append('<rect class="b0" x="%d" y="%d" width="%d" height="12" rx="6"/>' % (x, y, w))
    return o


def _dm_questions():
    # white: tick the questions you want asked; the conversation on the right follows
    Q = [('dq1', 'What kind of job is it?', 'A repair, out back.', True), ('dq2', 'What&rsquo;s the address?', '22 Ridge Rd.', True),
         ('dq3', 'How soon do you need it?', 'This week if you can.', True), ('dq4', 'Can you send a photo?', '[Photo]', False),
         ('dq5', 'Do you have a budget in mind?', 'Around $5k.', False)]
    boxes = ''.join('<input type="checkbox" id="%s"%s>' % (i, ' checked' if c else '') for i, _, _, c in Q)
    rows = ''.join('<label class="dq-o" for="%s"><i></i><span>%s</span></label>' % (i, q) for i, q, _, _ in Q)
    conv = ''.join('<div class="dq-m %s"><p class="o">%s</p><p class="c">%s</p></div>' % (i, q, a) for i, q, a, _ in Q)
    return ('<section class="dq dq-dk">%s<div class="w dq-i"><div class="dq-l"><p class="fu-lab">Your questions</p><h2>Asked your way, in your order, every time.</h2>'
            '<p>Tick what you want to know before anything books. The conversation follows.</p><div class="dq-ls">%s</div>'
            '<p class="dq-x">Example questions. You set your own, and change them by sending us a text.</p></div>'
            '<div class="dq-r"><div class="dq-ph"><div class="dq-pt"><span class="dm-av">J</span><div><b>Jordan P.</b><span>Instagram</span></div></div>'
            '<div class="dq-cv"><p class="c">Hi, do you do repairs?</p><p class="o">We do. Happy to help.</p>%s<p class="o dq-end">Thursday at 10 or Friday at 2?</p></div></div></div></div></section>'
            % (boxes, rows, conv))


def _dm_follow():
    # grey: a quiet thread, the nudges, and the stop
    S = [('9:14 PM', 'First reply', 'We do. What needs fixing?', 'b'), ('Next day, 10 AM', 'One nudge', 'Still want a time this week? Thursday at 10 is open.', 'a'),
         ('Day 3, 10 AM', 'Last nudge', 'Last check from us. Reply any time and we&rsquo;ll find a slot.', 'a'), ('After that', 'It stops', 'No more messages. The thread stays in your inbox.', 'k')]
    st = ''.join('<li class="df-%s"><i></i><time>%s</time><b>%s</b><p>%s</p></li>' % (c, t, h, m) for t, h, m, c in S)
    return ('<section class="df"><div class="w df-i"><div class="df-h"><p class="fu-lab">When it goes quiet</p><h2>Two nudges. <em>Then it stops.</em></h2>'
            '<p>People get busy. A short, polite follow-up gives them an easy way back, and nobody gets pestered.</p></div>'
            '<ol class="df-s" data-in=".1">%s</ol><p class="df-x">Example timing and wording. Yours is set with you.</p></div></section>' % st)


def _dm_end():
    steps = [('Connect your pages', 'Your Facebook page, Instagram account and Google profile. We walk you through it.'),
             ('Your questions and wording', 'What to ask, how you sound, and which messages should come to you.'),
             ('Live, and watched', 'We read the first weeks of conversations and adjust.')]
    qs = BY['social-messages']['faq'] + [('Will it reply to comments?', 'No. It answers messages sent to you, not public comments.'),
                                         ('What does the audit cost?', 'Nothing. It&rsquo;s free, and you keep the plan whether or not you work with us.')]
    return ('<section class="dxe"><div class="w dx-i"><div class="dx-a"><p class="fu-lab">Getting set up</p><h2>Three steps. You only do the first.</h2><div class="dx-s">%s</div></div>'
            '<div class="dx-q"><p class="fu-lab">Questions</p><div class="dx-g">%s</div></div></div></section>'
            % (''.join('<div><span>%d</span><b>%s</b><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps)),
               ''.join('<div class="dx-c"><h3>%s</h3><p>%s</p></div>' % (ap(a), ap(b)) for a, b in qs)))


def _dm_stream():
    # white: three apps on the left keep receiving; every message slides across into one inbox on the right
    F = {'fb': ['How much for a replacement?', 'Do you work in Monument?', 'What do you charge to come out?', 'Can you do Saturday?'],
         'ig': ['Hi, do you do repairs?', 'Still available Friday?', 'Can someone come this week?', 'Do you send photos after?'],
         'gg': ['Are you open Saturdays?', 'Need a quote, sending photos', 'How soon can you start?', 'Do you do installs?']}
    cols = ''.join('<div class="dj-col"><p class="dj-h"><i style="background:%s"></i>%s</p><div class="dj-run"><div class="dj-tr" style="--d:%ds">%s%s</div></div></div>'
                   % (_DCH[ch][1], _DCH[ch][0], dur, ''.join('<p class="dj-b">%s</p>' % m for m in F[ch]), ''.join('<p class="dj-b">%s</p>' % m for m in F[ch]))
                   for ch, dur in (('fb', 16), ('ig', 13), ('gg', 19)))
    merged = []
    for k in range(4):
        for ch in ('ig', 'fb', 'gg'):
            merged.append('<div class="dj-m"><i style="background:%s"></i><p>%s</p><em>Replied</em></div>' % (_DCH[ch][1], F[ch][k]))
    inbox = '<div class="dj-in"><p class="dj-h"><i style="background:#1d1e20"></i>Your inbox</p><div class="dj-run"><div class="dj-tr dj-trm" style="--d:22s">%s%s</div></div></div>' % (''.join(merged), ''.join(merged))
    wires = ('<svg class="dj-w" viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">'
             '<path d="M0 50 C55 50 45 150 100 150"/><path d="M0 150 H100"/><path d="M0 250 C55 250 45 150 100 150"/>'
             '<circle r="1.6"><animateMotion dur="2.4s" repeatCount="indefinite" path="M0 50 C55 50 45 150 100 150"/></circle>'
             '<circle r="1.6"><animateMotion dur="2.4s" begin=".8s" repeatCount="indefinite" path="M0 150 H100"/></circle>'
             '<circle r="1.6"><animateMotion dur="2.4s" begin="1.6s" repeatCount="indefinite" path="M0 250 C55 250 45 150 100 150"/></circle></svg>')
    return ('<section class="dj"><div class="w dj-i"><div class="dj-hd"><p class="fu-lab">One inbox</p><h2>Three apps keep ringing. <em>You check one place.</em></h2>'
            '<p>Facebook, Instagram and your Google profile all land in the same inbox, and every message there already has a reply.</p></div>'
            '<div class="dj-g" aria-hidden="true"><div class="dj-cols">%s</div>%s%s</div><p class="dj-x">Example messages.</p></div></section>' % (cols, wires, inbox))


def _dm_steps():
    # white: split screen. Words scroll on the left; the phone on the right stays put and changes with each step.
    S = [('A reply in seconds', 'From your business account, in your words, before they open another tab.',
          '<p class="c">Hi, do you do repairs? Ours took a hit in the storm.</p><p class="o">We do. What needs fixing?</p><span class="dw-meta">Sent 0:04 later</span>'),
         ('Your questions first', 'The job, the address and how soon. Asked the way you would ask them.',
          '<div class="dw-chk"><b class="y">Job</b><b class="y">Address</b><b class="y">Timing</b></div><p class="c">A section out back. 22 Ridge Rd.</p><p class="o">Thanks. How soon do you need it?</p><p class="c">This week if you can.</p>'),
         ('A quiet thread gets a nudge', 'They got busy. One short message the next day. One more later. Then it stops.',
          '<p class="o">Thursday at 10 or Friday at 2?</p><span class="dw-day">Next day &middot; 10:00 AM</span><p class="o">Still want a time this week? Thursday at 10 is open.</p>'),
         ('A time, then booked', 'They pick from your open times and it lands on your calendar, with everything they said.',
          '<p class="c">Friday works.</p><p class="o">Booked for Friday at 2. See you then.</p><div class="dw-cal"><span>Your calendar</span><b>Fri 2 PM &middot; Jordan P.</b><em>Repair, 22 Ridge Rd</em></div>')]
    txt = ''.join('<div class="dw-s" data-k="%d"><span>0%d</span><h3>%s</h3><p>%s</p></div>' % (k, k + 1, a, b) for k, (a, b, _) in enumerate(S))
    scr = ''.join('<div class="dw-sc" data-k="%d">%s</div>' % (k, c) for k, (_, _, c) in enumerate(S))
    js = ('<script>(function(){var w=document.querySelector(".dw");if(!w)return;var ss=w.querySelectorAll(".dw-s"),ph=w.querySelector(".dw-ph"),l=-1,t=0;'
          'function f(){t=0;var m=innerHeight*.55,i=0;for(var k=0;k<ss.length;k++)if(ss[k].getBoundingClientRect().top<m)i=k;if(i!==l){l=i;ph.setAttribute("data-st",i);'
          'for(var k=0;k<ss.length;k++)ss[k].classList.toggle("on",k===i)}}addEventListener("scroll",function(){if(!t){t=1;requestAnimationFrame(f)}},{passive:true});f()})();</script>')
    return ('<section class="dw"><div class="w dw-i"><div class="dw-tx"><p class="fu-lab">How a conversation goes</p><h2>Two days, one thread, one booking.</h2>%s</div>'
            '<div class="dw-sk"><div class="dw-ph" data-st="0"><div class="dw-top"><span class="dm-av">J</span><div><b>Jordan P.</b><span>Instagram</span></div></div><div class="dw-scr">%s</div>'
            '<div class="dw-bar">%s</div></div></div></div>%s</section>' % (txt, scr, ''.join('<i data-k="%d"></i>' % k for k in range(len(S))), js))


def _dm_typing():
    # dotted: the statement, and a thread that never sits on read
    return ('<section class="dv"><div class="w dv-i"><h2>Nothing sits <em>on read.</em></h2>'
            '<div class="dv-t" aria-hidden="true"><p class="c">Are you open Saturdays?</p><span class="dv-r">Read 9:14 PM</span><p class="dv-dots"><i></i><i></i><i></i></p>'
            '<p class="o">Yes, 7 to 6. What&rsquo;s the job?</p></div>'
            '<p class="dv-c">Every message gets a reply in seconds, and a quiet one gets a nudge the next day.</p></div></section>')


def _dm_settings():
    # grey: a desktop settings window. Tick the questions on the left; the live preview on the right follows.
    Q = [('dq1', 'What kind of job is it?', 'A repair, out back.', True), ('dq2', 'What&rsquo;s the address?', '22 Ridge Rd.', True),
         ('dq3', 'How soon do you need it?', 'This week if you can.', True), ('dq4', 'Can you send a photo?', '[Photo]', False),
         ('dq5', 'Do you have a budget in mind?', 'Around $5k.', False)]
    boxes = ''.join('<input type="checkbox" id="%s"%s>' % (i, ' checked' if c else '') for i, _, _, c in Q)
    rows = ''.join('<label class="dq-o" for="%s"><u></u><i></i><span>%s</span><em>%s</em></label>' % (i, q, 'Asked' if c else 'Off') for i, q, _, c in Q)
    conv = ''.join('<div class="dq-m %s"><p class="o">%s</p><p class="c">%s</p></div>' % (i, q, a) for i, q, a, _ in Q)
    return ('<section class="dq dq-win">%s<div class="w dq-i"><div class="dq-l"><p class="fu-lab">Your questions</p><h2>Asked your way, in your order, every time.</h2>'
            '<p>Tick what you want to know before anything books. The preview follows.</p></div>'
            '<div class="zz-win dq-w"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><span>Settings &middot; Messages</span><em>Example business, sample data</em></div>'
            '<div class="dq-g"><div class="dq-set"><p class="dq-k">Ask before anything books</p><div class="dq-ls">%s</div>'
            '<p class="dq-k">Then</p><div class="dq-then"><b>Offer two open times</b><span>From your calendar</span></div>'
            '<p class="dq-x">You set your own, and change them by sending us a text.</p></div>'
            '<div class="dq-pv"><p class="dq-k">Preview &middot; Instagram</p><div class="dq-cv"><p class="c">Hi, do you do repairs?</p><p class="o">We do. Happy to help.</p>%s'
            '<p class="o dq-end">Thursday at 10 or Friday at 2?</p></div></div></div></div></div></section>' % (boxes, _MK, rows, conv))


def _dm_why():
    import math
    X = lambda m: 70 + 860 * math.log10(1 + m) / math.log10(1 + 714)
    ticks = ''.join('<line class="dwm-tk" x1="%.0f" x2="%.0f" y1="296" y2="304"/><text class="dwm-tl%s" x="%.0f" y="326">%s</text>' % (X(m), X(m), ' dwm-x' if m in (60, 180) else '', X(m), t)
                    for m, t in [(0, '0'), (5, '5 min'), (30, '30 min'), (60, '1 h'), (180, '3 h'), (714, '12 h')])
    x5, x30, xa = X(5), X(30), X(714 * .999)
    svg = ('<svg viewBox="0 0 1000 350" role="img" aria-label="Reply time line: a lead reached within 5 minutes is 21 times more likely to qualify than one reached at 30 minutes; the average company replies after 11 hours 54 minutes">'
           '<line class="dwm-ax" x1="70" x2="930" y1="300" y2="300"/>%s'
           '<g class="dwm-b dwm-b1"><rect x="%.0f" y="110" width="46" height="190" rx="4"/></g><text class="dwm-v dwm-q1" x="%.0f" y="64" text-anchor="middle">21&times;</text>'
           '<text class="dwm-s dwm-q1" x="%.0f" y="92" text-anchor="middle"><tspan class="dwm-x">reached </tspan>within 5 min</text>'
           '<g class="dwm-b dwm-b2"><rect x="%.0f" y="291" width="46" height="9" rx="3"/></g><text class="dwm-v dwm-g dwm-q2" x="%.0f" y="246" text-anchor="middle">1&times;</text>'
           '<text class="dwm-s dwm-q2" x="%.0f" y="274" text-anchor="middle"><tspan class="dwm-x">reached </tspan>at 30 min</text>'
           '<g class="dwm-q3"><line class="dwm-av" x1="%.0f" x2="%.0f" y1="160" y2="300"/><circle class="dwm-ad" cx="%.0f" cy="300" r="6"/>'
           '<text class="dwm-v dwm-r" x="%.0f" y="114" text-anchor="end">11 h 54 min</text><text class="dwm-s" x="%.0f" y="142" text-anchor="end"><tspan class="dwm-x">the </tspan>average<tspan class="dwm-x"> first</tspan> reply</text></g>'
           '<g class="dwm-q0"><circle class="dwm-you" cx="70" cy="300" r="7"/><text class="dwm-s dwm-bl" x="62" y="274">0:04<tspan class="dwm-x">, every message</tspan></text></g></svg>'
           % (ticks, x5 - 23, x5, x5, x30 - 23, x30, x30, xa, xa, xa, xa + 4, xa + 4))
    src = ('<p class="dwm-src"><a href="%s" rel="nofollow noopener" target="_blank">%s</a><a href="%s" rel="nofollow noopener" target="_blank">%s</a></p>'
           % (_SRC['mit'][1], _SRC['mit'][0], _SRC['workato'][1], _SRC['workato'][0]))
    return ('<section class="dwm"><div class="w dwm-i"><div class="dwm-h"><p class="fu-lab">Why it matters</p><h2>Minutes decide it. <em>Most businesses take hours.</em></h2>'
            '<p>People message two or three businesses at once. In the research, a lead reached within 5 minutes was 21 times more likely to qualify than one reached at 30. The average company took almost 12 hours.</p></div>'
            '<div class="dwm-v0" data-in=".08">%s</div>%s</div></section>' % (svg, src))


def _dm_change():
    # dotted: what changes for you. The same week, before and after, in the owner's terms.
    rows = [('Time in your inbox', '3 h', 'a week, across three apps', '20 min', 'a week, reading what got booked'),
            ('Messages after 6 PM', 'Morning', 'when they finally get a reply', '0:04', 'to the first reply, every time'),
            ('From messages', '2', 'estimates booked', '9', 'estimates booked')]
    r = ''.join('<div class="dbf-r"><p class="dbf-l">%s</p><div class="dbf-b"><b>%s</b><span>%s</span></div><i aria-hidden="true"></i><div class="dbf-a"><b>%s</b><span>%s</span></div></div>' % x for x in rows)
    return ('<section class="dbf"><div class="w dbf-i"><div class="dbf-h"><p class="fu-lab">What changes for you</p><h2>Your evenings back. <em>The jobs booked anyway.</em></h2></div>'
            '<div class="dbf-t" data-in=".1"><div class="dbf-hd"><span></span><span>Before</span><i></i><span>With replies in seconds</span></div>%s</div>'
            '<p class="dbf-x">One example week at an example business, sample data. Your audit works out your own numbers.</p></div></section>' % r)


SOCIAL = (_dm_hero() + _dm_grid() + _dm_why() + _dm_stack() + _dm_seq()
          + _dm_stream() + _dm_change() + _dm_end() + CL + _zs_script())
