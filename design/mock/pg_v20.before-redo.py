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
    return ('<section class="dm-h"><div class="w dm-ht"><div><a class="hm-p" href="/free-audit">Messages and DMs<i></i></a><h1>Every message gets a reply.</h1></div>'
            '<div><p class="sub">Facebook, Instagram and your Google profile land in one inbox. Each message gets a reply in seconds, your questions get asked, and a time gets offered.</p>'
            '<div class="cta">%s%s</div></div></div>'
            '<div class="w dm-stg" data-live="7,7,5" data-from="5,2"><div class="zz-win dm-win"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><span>Inbox</span><em>Example business, sample data</em></div>'
            '<div class="dm-g"><div class="dm-sd"><p class="dm-k">Inbox</p>%s<p class="dm-k">Replied</p><p class="dm-rp"><b>0:04</b><span>Average first reply</span></p></div>'
            '<div class="dm-ls">%s%s</div><div class="dm-tw">%s</div></div></div></div></section>'
            % (BOOK, AUDITLINK, _MK, side, ''.join(rows), old, ''.join(threads)))


def _dm_grid():
    # grey: one month's messages on a week grid. Flip between how they were answered, and with a reply in seconds.
    pr = random.Random(20)
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    hours = list(range(7, 23))
    cells, n, late, hrs, mins = [], 0, 0, 0, 0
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
                cells.append('<i class="%s" style="grid-row:%d;grid-column:%d"></i>' % (k, h - 6, d + 2))
    lab = ''.join('<span class="dg-d" style="grid-row:17;grid-column:%d">%s</span>' % (d + 2, x) for d, x in enumerate(days))
    lab += ''.join('<span class="dg-hr" style="grid-row:%d;grid-column:1">%s</span>' % (h - 6, '%d %s' % (h % 12 or 12, 'AM' if h < 12 else 'PM')) for h in hours if h % 3 == 1)
    key_b = ('<p><i class="r"></i><b>%d</b> waited until the next day</p><p><i class="a"></i><b>%d</b> waited hours</p><p><i class="b"></i><b>%d</b> got a reply in minutes</p>' % (late, hrs, mins))
    key_a = '<p><i class="b"></i><b>%d</b> of %d answered in seconds</p>' % (n, n)
    st = ('<div class="dg-n"><b>21<span>&times;</span></b><p>more likely to qualify a lead reached within 5 minutes than one reached at 30.</p><a href="%s" rel="nofollow noopener" target="_blank">%s</a></div>'
          '<div class="dg-n r"><b>11<span>h</span> 54<span>min</span></b><p>The average company&rsquo;s time to a personal reply, in a study of 114.</p><a href="%s" rel="nofollow noopener" target="_blank">%s</a></div>'
          % (_SRC['mit'][1], _SRC['mit'][0], _SRC['workato'][1], _SRC['workato'][0]))
    return ('<section class="dg"><input type="radio" name="dgt" id="dg0" checked><input type="radio" name="dgt" id="dg1">'
            '<div class="w dg-i"><div class="dg-h"><p class="fu-lab">The problem</p><h2>Most messages come in when you can&rsquo;t answer them.</h2>'
            '<p>Evenings and weekends, while you&rsquo;re working or off. By the time you reply, they&rsquo;ve asked someone else.</p></div>'
            '<div class="dg-v" data-in=".05"><div class="dg-tg"><label for="dg0">How they were answered</label><label for="dg1">With a reply in seconds</label></div>'
            '<div class="dg-c"><div class="dg-grid">%s%s</div><div class="dg-key"><div class="dg-kb">%s</div><div class="dg-ka">%s</div></div></div>'
            '<p class="figc"><span>fig. 01</span><b>[One week of messages]</b>Each dot is a message, placed by when it came in. Example business, sample data.</p></div>'
            '<div class="dg-ns">%s</div></div></section>' % (lab, ''.join(cells), key_b, key_a, st))


def _dm_stack():
    # transition: a stack of notifications folds into one card; the card opens to black
    N = [('ig', 'Jordan P.', 'Hi, do you do repairs?'), ('fb', 'Morgan L.', 'How much for a replacement?'), ('gg', 'Riley K.', 'Are you open Saturdays?'),
         ('ig', 'Casey D.', 'Can someone come this week?'), ('fb', 'Taylor W.', 'Do you work in Monument?'), ('gg', 'Avery S.', 'Need a quote, sending photos'),
         ('ig', 'Quinn R.', 'Still available Friday?'), ('fb', 'Drew M.', 'What do you charge to come out?')]
    cards = ''.join('<div class="dn-c" style="--i:%d;--o:%.1f"><span class="dn-ic" style="background:%s"></span><div><p><b>%s</b><time>%s</time></p><span>%s</span></div></div>'
                    % (k, k - (len(N) - 1) / 2, _DCH[ch][1], nm, ['now', '1m', '4m', '9m', '22m', '1h', '2h', '3h'][k], tx) for k, (ch, nm, tx) in enumerate(N))
    return ('<section class="dnt" data-sp="all"><div class="dn-p"><p class="dn-k">[Saturday, 9 PM]</p><div class="dn-st" aria-hidden="true">%s'
            '<div class="dn-one"><span class="dn-ic"></span><div><p><b>8 conversations</b><time>now</time></p><span>All answered. Three booked.</span></div></div></div>'
            '<div class="dn-o" aria-hidden="true"></div><div class="dn-t"><p>[While you were off]</p><h2>Every thread answered, in one place.</h2></div></div></section>' % cards)


def _dm_seq():
    # black: one conversation as a sequence diagram, them on the left, your inbox on the right
    TX, YX = 230, 590
    def arrow(y, frm, txt, cls=''):
        x0, x1 = (TX, YX) if frm == 't' else (YX, TX)
        d = 1 if x1 > x0 else -1
        return ('<path class="kp0%s" d="M%d %d H%d"/><path class="kp0%s" d="M%d %d l%d -4 M%d %d l%d 4"/><text class="kn c%s" x="410" y="%d">%s</text>'
                % (cls, x0, y, x1 - 4 * d, cls, x1, y, -7 * d, x1, y, -7 * d, ' w' if frm == 'y' else '', y - 6, txt))
    lay = {0: [], 1: [], 2: [], 3: []}
    lay[0] += [arrow(136, 't', '&ldquo;HI, DO YOU DO REPAIRS?&rdquo;'), '<text class="kn" x="150" y="140" text-anchor="end">9:14 PM</text>',
               arrow(162, 'y', '&ldquo;WE DO. WHAT NEEDS FIXING?&rdquo;'), '<text class="kn w" x="150" y="166" text-anchor="end">+0:04</text>']
    lay[1] += [arrow(194, 't', 'A SECTION OUT BACK'), arrow(214, 'y', 'AND THE ADDRESS?'), arrow(234, 't', '22 RIDGE RD'), arrow(254, 'y', 'THU 10 OR FRI 2?')]
    lay[2] += ['<path class="kp0" d="M%d 262 H%d M%d 262 V302 M%d 302 H%d"/><text class="kn" x="%d" y="286" text-anchor="end">QUIET</text>' % (TX - 14, TX - 6, TX - 10, TX - 14, TX - 6, TX - 18),
               '<text class="kn" x="150" y="306" text-anchor="end">NEXT DAY</text>', arrow(302, 'y', 'ONE NUDGE, 10 AM')]
    lay[3] += [arrow(334, 't', '&ldquo;FRIDAY WORKS&rdquo;'), '<rect class="kn0" x="612" y="318" width="132" height="34" rx="4"/><text class="kl c" x="678" y="339">BOOKED &middot; FRI 2 PM</text>']
    base = ('<text class="kl c" x="%d" y="108">THEM &middot; INSTAGRAM</text><text class="kl c" x="%d" y="108">YOUR INBOX</text>'
            '<path class="kt" d="M%d 118 V360 M%d 118 V360"/>' % (TX, YX, TX, YX))
    layers = ''.join('<g class="kL k%d">%s</g>' % (k, ''.join(v)) for k, v in lay.items())
    svg = '<svg viewBox="40 88 740 284" aria-hidden="true">%s%s</svg>' % (base, layers)
    steps = [('A reply in seconds', 'From your business account, in your words, before they open another tab.'),
             ('Your questions first', 'The job, the address and how soon. Asked the way you would ask them.'),
             ('A quiet thread gets a nudge', 'One the next day. One more later. Then it stops, so nobody gets pestered.'),
             ('A time, then booked', 'When they&rsquo;re ready, they pick from your open times and it lands on your calendar.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('How a conversation goes', 'Two days, one thread, one booking.', txt, svg, 'fig. 02', '[One conversation]', 'Them on the left, your inbox on the right, time running down.').replace('<section class="zk">', '<section class="zk dm-zk">', 1)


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
    return ('<section class="dq">%s<div class="w dq-i"><div class="dq-l"><p class="fu-lab">Your questions</p><h2>Asked your way, in your order, every time.</h2>'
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


SOCIAL = (_dm_hero() + _dm_grid() + _dm_stack() + _dm_seq()
          + _zz_dot('Nothing sits on read.', 'Every message gets a reply in seconds, and a quiet one gets a nudge the next day.', 'Cinder Revenue &middot; Messages and DMs')
          + _dm_questions() + _dm_follow() + _dm_end() + CL + _zs_script())
SOCIAL = _with_bk(SOCIAL, _bk_bubbles())
