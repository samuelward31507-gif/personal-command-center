# Referrals, rebuilt to the homepage standard. Prefix xrz-.
# Hero: one happy customer is asked, names a neighbour, the neighbour books, he is thanked. Then: trust graph, a street lighting up (split scroll),
# a serif beat on timing, what the neighbour sees, who sends you work, your rules, questions.
AKNEW.add('referrals')

def _xrz_hero():
    ready = [('Owen Brooks', '5-star review &middot; just now', 'xrz-new'), ('Dana Reyes', 'Job marked happy &middot; Tue', ''), ('Lena Kim', '5-star review &middot; Mon', ''),
             ('Chris Moore', 'Asked &middot; thanked', 'xrz-dn'), ('Ava Lund', 'Asked &middot; said not now', 'xrz-dn')]
    lst = ''.join('<div class="xrz-rw %s">%s<div><b>%s</b><span class="xrz-rs">%s</span></div></div>' % (c, aw_av(n, k), n, t) for k, (n, t, c) in enumerate(ready))
    thread = ('<div class="xrz-th"><div class="xrz-rv"><div class="xrz-rvh">%s<div><b>Owen Brooks</b><span class="xrz-stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span></div><em>Google review</em></div>'
              '<p>Great work start to finish. Crew was on time and left it spotless.</p></div>'
              '<p class="xrz-m o xrz-m1"><span class="xrz-t1"></span></p>'
              '<p class="xrz-m i xrz-m2">My neighbour Priya asked who did it, actually.</p>'
              '<p class="xrz-m o xrz-m3">Here is a link for her. She can pick a time and we will take it from there.<u>Booking link for Priya</u></p>'
              '<p class="xrz-m o xrz-m4">Priya booked for Thursday. Thank you, Owen. It means a lot.</p></div>' % aw_av('Owen Brooks', 0))
    prev = ''.join('<div class="xrz-pr">%s<div><b>%s</b><span>%s</span></div>%s</div>' % (aw_av(n, k), n, t, aw_chip(c, cc)) for n, k, t, c, cc in
                   [('Sam Torres', 2, 'From Lena Kim', 'Booked', 'g'), ('Ben Hart', 3, 'From Dana Reyes', 'Done', ''), ('Mia Cole', 1, 'From Chris Moore', 'Done', '')])
    side = ('<div class="xrz-sd"><p class="xcq-lb">Referred this year</p><p class="xrz-big"><b class="xrz-cnt">14</b><span>jobs</span></p>'
            '<p class="xcq-lb">Latest referrals</p><div class="xrz-ld"><div class="xrz-ldh">%s<div><b>Priya Shah</b><span>Referred by Owen Brooks</span></div></div>'
            '<p class="xrz-ldr"><span>Booked</span><b>Thu 10:00 AM</b></p><p class="xrz-ldr"><span>Source</span><b>Owen&rsquo;s link</b></p>%s</div>%s</div>'
            % (aw_av('Priya Shah', 4), aw_chip('New', 'g'), prev))
    body = ('<div class="xrz-hg"><div class="xrz-l"><p class="xcq-lb">Ready to ask</p>%s</div><div class="xrz-c">%s</div>%s</div>' % (lst, thread, side))
    inner = aw('Customers', 'Customers <span>/</span> <b>Referrals</b>', body, aw_chip('Asking on', 'g') + aw_btn('Settings'), frame='win')
    steps = [['wait', 700], ['add', '.xrz-rw.xrz-new', 'xrz-on', 600], ['add', '.xrz-th', 'xrz-on', 500], ['add', '.xrz-m1', 'xrz-on', 200],
             ['type', '.xrz-t1', 'Thanks for the kind words, Owen. If a neighbour ever needs the same work, we would love to help them too.', 16],
             ['text', '.xrz-new .xrz-rs', 'Asked &middot; just now', 1300], ['add', '.xrz-m2', 'xrz-on', 1100], ['add', '.xrz-m3', 'xrz-on', 1300],
             ['add', '.xrz-ld', 'xrz-on', 0], ['text', '.xrz-cnt', '15', 1300], ['add', '.xrz-m4', 'xrz-on', 0],
             ['text', '.xrz-new .xrz-rs', 'Referred Priya &middot; thanked', 4200]]
    return ak_play(inner, steps, cls='xrz-pl')

def _xrz_trust():
    rows = [(83, 'Recommendations from people they know', 'g'), (70, 'Brand websites', ''), (66, 'Reviews from strangers online', ''), (56, 'Emails they signed up for', '')]
    bars = ''.join('<div class="xrz-br %s" style="--w:%d%%;--d:%dms"><div class="xrz-bh"><b>%d%%</b><span>%s</span></div><div class="xrz-bt"><i></i></div></div>' % (c, n, k * 140, n, t) for k, (n, t, c) in enumerate(rows))
    return ('<section class="xrz-tr"><div class="w xrz-tri"><div class="xrz-trl">%s<p class="xcx-src">Nielsen, Global Trust in Advertising, 2015. More than 30,000 people in 60 countries; share who completely or somewhat trust each. '
            '<a href="https://www.nielsen.com/insights/2015/global-trust-in-advertising/" rel="nofollow noopener" target="_blank">Read it</a></p></div>'
            '<div class="xrz-trr xjz-anim"><p class="xrz-trc">Share of people who trust it</p>%s</div></div></section>'
            % (ak_h('The ad people trust most is someone they know.', 'Your happy customers are that ad.'), bars))

def _xrz_street():
    # top-down street: lots on both sides of Hill St; houses fill and arcs draw as the story scrolls
    top = [(70, 'h0'), (170, 'h1'), (270, 'h5'), (370, ''), (470, 'h4')]
    bot = [(70, ''), (170, 'h2'), (270, 'h3'), (370, ''), (470, 'h6')]
    houses = ''.join('<g class="xrz-hs %s"><rect class="xrz-lot" x="%d" y="62" width="84" height="78" rx="6"/><rect class="xrz-ho" x="%d" y="74" width="48" height="40" rx="4"/><path class="xrz-dw" d="M%d 114 V150"/></g>'
                     % (c, x - 42, x - 24, x) for x, c in top)
    houses += ''.join('<g class="xrz-hs %s"><rect class="xrz-lot" x="%d" y="220" width="84" height="78" rx="6"/><rect class="xrz-ho" x="%d" y="246" width="48" height="40" rx="4"/><path class="xrz-dw" d="M%d 210 V246"/></g>'
                      % (c, x - 42, x - 24, x) for x, c in bot)
    arcs = [('a1', 'M70 94 C 70 190, 170 170, 170 266'), ('a6', 'M70 94 Q 120 40 170 94'), ('a2', 'M170 266 Q 220 320 270 266'),
            ('a3', 'M270 266 C 300 180, 440 190, 470 94'), ('a4', 'M470 94 Q 370 36 270 94'), ('a5', 'M470 94 C 530 160, 530 200, 470 266')]
    paths = ''.join('<path class="xrz-ar %s" pathLength="1" d="%s"/>' % x for x in arcs)
    tags = ''.join('<em class="xrz-tg %s" style="left:%.2f%%;top:%.2f%%">%s</em>' % (c, x * 100 / 560, y * 100 / 360, t) for c, x, y, t in
                   [('t0', 70, 40, 'Owen &middot; 5 stars'), ('t2', 150, 322, 'Priya &middot; sent by Owen'), ('t3', 300, 322, 'Marco &middot; sent by Priya'), ('t4', 470, 40, 'Jen &middot; sent by Marco')])
    svg = ('<svg class="xrz-map" viewBox="0 0 560 360" preserveAspectRatio="xMidYMid meet"><rect class="xrz-rd" x="0" y="150" width="560" height="60"/>'
           '<path class="xrz-cl" d="M0 180 H560"/><text class="xrz-sn" x="548" y="172">Hill St</text>%s%s'
           '<circle class="xrz-pu" cx="70" cy="94" r="44"/></svg>' % (houses, paths))
    count = '<div class="xrz-ct"><b><span class="c0">1</span><span class="c1">1</span><span class="c2">2</span><span class="c3">3</span><span class="c4">7</span></b><p>jobs on Hill St<br><span>from one first customer</span></p></div>'
    feed = ''.join('<p class="xrz-fd %s">%s<b>%s</b><span>%s</span><em>%s</em></p>' % (c, aw_av(n, k), n, t, w) for c, n, k, t, w in [
        ('xrz-f0', 'Owen Brooks', 0, 'Left five stars', 'Mon'), ('xrz-f1', 'Owen Brooks', 0, 'Asked, the same afternoon', 'Mon'), ('xrz-f2', 'Priya Shah', 4, 'Booked from Owen&rsquo;s link', 'Wed'),
        ('xrz-f3', 'Marco Diaz', 1, 'Booked from Priya&rsquo;s link', 'Week 3'), ('xrz-f4', 'Jen Park', 2, 'And three more on Hill St', 'Week 7')])
    return '<div class="xrz-sm">%s<div class="xrz-mw">%s%s</div><div class="xrz-fds">%s</div><p class="xrz-ex">Example business, sample data</p></div>' % (count, svg, tags, feed)

def _xrz_when():
    svg = ('<svg class="xrz-wc xjz-anim" viewBox="0 0 640 220"><g class="xrz-wa"><path d="M40 190 H610"/><path d="M40 20 V190"/></g>'
           '<path class="xrz-wl" pathLength="1" d="M40 60 C 90 24, 120 22, 150 28 S 260 90, 330 130 S 500 176, 610 182"/>'
           '<g class="xrz-wk k1"><circle cx="128" cy="24" r="7"/><path d="M128 34 V190"/><text x="128" y="210">A few hours after</text></g>'
           '<g class="xrz-wk k2"><circle cx="560" cy="180" r="6"/><text x="560" y="210">A month later</text></g>'
           '<text class="xrz-wy" x="34" y="14">How pleased they are</text></svg>')
    labels = ('<div class="xrz-wt2"><p class="a"><b>Asked here.</b> The work is fresh and they are telling people about it anyway.</p>'
              '<p class="b"><b>Not here.</b> By now they have moved on, and so has the neighbour who asked.</p></div>')
    return ('<section class="xrz-dt"><div class="w xrz-dti"><p class="xcx-se">Happy customers would send a neighbour. <span>Almost none are asked. The moment passes while you are loading the truck.</span></p>'
            '<div class="xrz-ww">%s%s<p class="xrz-il">Illustration</p></div></div></section>' % (svg, labels))

def _xrz_qr():
    import random
    r = random.Random(7); out = ''
    def finder(x, y):
        return '<rect x="%d" y="%d" width="21" height="21" class="o"/><rect x="%d" y="%d" width="9" height="9"/>' % (x * 3 + 1.5, y * 3 + 1.5, x * 3 + 6, y * 3 + 6)
    for y in range(21):
        for x in range(21):
            if (x < 8 and y < 8) or (x > 12 and y < 8) or (x < 8 and y > 12):
                continue
            if r.random() < .45:
                out += '<rect x="%d" y="%d" width="3" height="3"/>' % (x * 3, y * 3)
    return out + finder(0, 0) + finder(14, 0) + finder(0, 14)

def _xrz_neighbour():
    card = ('<div class="xrz-cdw"><p class="xrz-cap">Or a card left after the job</p><svg class="xrz-cd" viewBox="0 0 300 170"><rect x="4" y="4" width="292" height="162" rx="10"/>'
            '<text class="t1" x="22" y="40">Thanks for having us.</text><text class="t2" x="22" y="62">Know someone who needs the same work?</text><text class="t2" x="22" y="78">Scan to book. They get looked after.</text>'
            '<text class="t3" x="22" y="140">Owen&rsquo;s code</text><text class="t4" x="22" y="156">OWEN-HILL</text>'
            '<g class="qr" transform="translate(222 92)">%s</g></svg></div>' % _xrz_qr())
    fwd = ('<div class="xrz-ph"><p class="xrz-cap">A link they forward</p><p class="xrz-pn">Owen &rarr; Priya</p><p class="xrz-pb">Here is who did ours. They were great, honestly.</p>'
           '<div class="xrz-lk"><i>%s</i><div><b>Book a free estimate</b><span>Sent by Owen Brooks</span></div></div><p class="xrz-pt">Delivered 6:42 PM</p></div>' % ak_ic('home', ''))
    slots = ''.join('<u class="xrz-sl xrz-q%d">%s</u>' % (k, t) for k, t in enumerate(['Wed 2:00 PM', 'Thu 10:00 AM', 'Thu 1:30 PM', 'Fri 9:00 AM']))
    page = ('<div class="ak-win xrz-bw"><div class="xrz-bb"><i></i><i></i><i></i><span class="xrz-url">example-business.com/book</span></div>'
            '<div class="xrz-bp"><p class="xrz-fr">%s<span>Owen Brooks sent you here</span></p><h4>Book a free estimate</h4><p class="xrz-bs">Pick a time that suits you. We come to you and write it up on the spot.</p>'
            '<p class="xcq-lb">Open times</p><div class="xrz-sls">%s</div><div class="xrz-fl"><p><span>Name</span><b class="xrz-nm"></b></p><p><span>Mobile</span><b class="xrz-mb"></b></p></div>'
            '<u class="xrz-go">Book Thursday 10:00 AM</u><p class="xrz-ok">%s Booked. Owen gets a thank-you.</p></div></div>' % (aw_av('Owen Brooks', 0), slots, ak_ic('check', 'g')))
    steps = [['wait', 900], ['move', '.xrz-sl.xrz-q1', 800], ['click', '.xrz-sl.xrz-q1'], ['add', '.xrz-sl.xrz-q1', 'xrz-on', 500], ['type', '.xrz-nm', 'Priya Shah', 50],
             ['type', '.xrz-mb', '(719) 555-0148', 40], ['move', '.xrz-go', 700], ['click', '.xrz-go'], ['add', '.xrz-bp', 'xrz-dn2', 3600]]
    return ('<section class="xrz-nb"><div class="w xrz-nbi"><div class="xrz-nbh">%s</div><div class="xrz-nbg"><div class="xrz-nbl">%s%s</div>%s</div></div></section>'
            % (ak_h('Easy to pass on.', 'A word from a friend, and a time that works.', cls='c'), fwd, card, ak_play(page, steps, cls='xrz-bpl')))

def _xrz_cases():
    av = lambda n, k: aw_av(n, k)
    snip = [
        '<div class="xrz-sp"><p class="xrz-sr">%s<b>Owen B.</b><span class="xrz-stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span></p><p class="xrz-sb o">If a neighbour ever needs the same work, we would love to help.</p></div>' % av('Owen Brooks', 0),
        '<div class="xrz-sp"><p class="xrz-sb i">Who did your work? Looks great.</p><p class="xrz-sb o xrz-sbl">Booking link for Priya</p></div>',
        '<div class="xrz-sp"><p class="xrz-sb i">Not right now, thanks.</p><p class="xrz-sn2">Will not ask again until next year</p></div>',
        '<div class="xrz-sp"><p class="xrz-sr">%s<b>Priya Shah</b><em>Thu 10:00</em></p><p class="xrz-sk">Referred by Owen Brooks</p></div>' % av('Priya Shah', 4),
        '<div class="xrz-sp"><p class="xrz-sr">%s<b>Owen Brooks</b><em class="xrz-sg3">3 referrals</em></p><p class="xrz-dots3"><i></i><i></i><i></i></p></div>' % av('Owen Brooks', 0),
        '<div class="xrz-sp"><p class="xrz-sr">%s<b>Ava Lund</b><em class="xrz-so3">Complaint</em></p><p class="xrz-sk o">Ask held. Sent to you.</p></div>' % av('Ava Lund', 4)]
    cs = [('A customer loves the work', 'Asked once, a few hours later.'),
          ('A neighbour asks them who did it', 'They forward your link, or hand over the card.'),
          ('They say not now', 'Never asked again for a year.'),
          ('Their referral books', 'The lead shows who sent it. The thank-you goes out the same day.'),
          ('The same person sends three', 'Thanked every time, and top of your list.'),
          ('A complaint, not a review', 'No ask. It comes to you to sort out first.')]
    cells = ''.join('<div class="xrz-cs">%s<b>%s</b><i class="xrz-csl"></i><p class="xrz-cst">%s</p></div>' % (s, t, x) for s, (t, x) in zip(snip, cs))
    return ('<section class="xrz-ca"><div class="w xrz-cai"><div class="xrz-cah">%s</div><div class="xrz-cg">%s</div><p class="xrz-cex">Example business, sample data</p></div></section>'
            % (ak_h('Every situation, handled the same way.', 'You never have to remember who to ask or who to thank.'), cells))

def _xrz_change():
    rows = [('Referrals happen by luck.', 'Every happy customer is asked.'), ('No easy way to pass you on.', 'A link to forward, or a card left behind.'),
            ('You do not know who sent them.', 'It is on the lead.'), ('The thank-you gets forgotten.', 'It goes out the same day.')]
    body = ''.join('<div class="xrz-chr" style="--d:%dms"><p class="b">%s</p><i></i><p class="a">%s</p></div>' % (k * 120, a, b) for k, (a, b) in enumerate(rows))
    return ('<section class="xrz-cm"><div class="w xrz-cmi"><div class="xrz-cmh">%s<p class="xrz-cmd">What you do: approve the wording once and choose the thank-you. After that it runs on its own, and you see every referral in the app.</p></div>'
            '<div class="xrz-cmt xjz-anim"><div class="xrz-chr h"><p class="b">Before</p><i></i><p class="a">With it running</p></div>%s</div></div></section>'
            % (ak_h('What changes.', 'And what you do.'), body))

def _xrz_who():
    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    other = [14, 13, 18, 22, 24, 23, 21, 22, 19, 17, 15, 14]
    ref = [0, 1, 1, 2, 3, 4, 4, 5, 5, 6, 6, 7]
    mx = 32
    cols = ''.join('<div class="xrz-bc" style="--d:%dms"><div class="xrz-bs2"><i class="r" style="height:%.1f%%"></i><i class="o" style="height:%.1f%%"></i></div><span>%s</span></div>'
                   % (k * 60, r * 100 / mx, o * 100 / mx, m) for k, (m, o, r) in enumerate(zip(months, other, ref)))
    top = ''.join('<div class="xrz-tp">%s<div class="xrz-tpn"><b>%s</b><span>%s</span>%s</div><strong class="xrz-n">%d</strong></div>' % (aw_av(n, k), n, s, aw_chip(ch, cc), c) for k, (n, s, c, ch, cc) in enumerate(
        [('Owen Brooks', 'Hill St, Monument', 5, 'Thanked', 'g'), ('Dana Reyes', 'Ridge Rd, Monument', 3, 'Thanked', 'g'), ('Lena Kim', 'Palmer Lake', 2, 'Thanked', 'g'), ('Sam Torres', 'Woodmoor', 1, 'Thank-you due', 'o')]))
    body = ('<div class="xrz-wg"><div class="xrz-ch"><div class="xrz-chh"><div><p class="xcq-lb">Jobs by month</p><p class="xrz-lg"><span><i class="r"></i>Referred</span><span><i class="o"></i>Everything else</span></p></div>'
            '<div class="xrz-kp"><b>44</b><span>referred jobs this year</span></div></div><div class="xrz-cols xjz-anim">%s</div><div class="xrz-sx"><p><b>61</b><span>Customers asked</span></p><p><b>23</b><span>Sent someone</span></p><p><b>23</b><span>Thanked the same day</span></p><p><b>0</b><span>Asked twice</span></p></div></div>'
            '<div class="xrz-tps"><p class="xcq-lb">Who sends you work</p>%s</div></div>' % (cols, top))
    win = aw('Numbers', 'Numbers <span>/</span> <b>Referrals</b>', body, aw_btn('This year', True) + aw_btn('Export'), frame='win')
    return ('<section class="xrz-dk"><div class="xcx-fl t"></div><div class="w xrz-dki"><div class="xrz-dkh"><p class="ak-dk">Every lead shows who sent it</p><h2>See who sends you work.</h2>'
            '<p class="xwz-dks">Referred jobs climb month by month, and you know exactly who to thank.</p></div><div class="xrz-dkw">%s</div></div><div class="xcx-fl b"></div></section>' % win)

def _xrz_rules():
    tg = lambda t, s, on: '<div class="xrz-tgl"><div><b>%s</b><span>%s</span></div><i class="xrz-sw%s"></i></div>' % (t, s, ' on' if on else '')
    left = ('<div class="xrz-set"><p class="xcq-lb">When to ask</p>%s%s<div class="xrz-tgl"><div><b>Wait before asking</b><span>Give them time to see the finished work</span></div><u class="xrz-sel">2 hours</u></div>'
            '<p class="xcq-lb">Who never gets asked</p>%s%s<p class="xcq-lb">How to thank them</p>'
            '<div class="xrz-opt xrz-o1 on"><i></i><div><b>A thank-you text</b><span>Sent the day their referral books</span></div></div>'
            '<div class="xrz-opt xrz-o2"><i></i><div><b>A text and a gift card</b><span>You pick the card and the amount</span></div></div></div>'
            % (tg('After a 5-star review', 'Asked once, a few hours after', True), tg('After a job marked happy', 'For customers who do not leave reviews', True),
               tg('Anyone with an open complaint', 'It comes to you instead', True), tg('Anyone asked in the last year', 'Never asked twice', True)))
    right = ('<div class="xrz-pv"><p class="xcq-lb">Preview: thank-you</p><div class="xrz-pvb"><p class="xrz-pvh">%s<b>Owen Brooks</b></p><p class="xrz-m i xrz-on">Sure, I sent Priya your way.</p><p class="xrz-pvs">Priya books Thursday</p><p class="xrz-m o xrz-on"><span class="xrz-pt2">Priya booked for Thursday. Thank you, Owen. It means a lot.</span></p></div>'
             '<p class="xrz-pvn">Sent from your business number</p></div>' % aw_av('Owen Brooks', 0))
    inner = aw('Customers', 'Customers <span>/</span> Referrals <span>/</span> <b>Settings</b>', '<div class="xrz-sg">%s%s</div>' % (left, right), '<u class="cxa-bt p xrz-sv">Save</u>', frame='win')
    steps = [['wait', 900], ['move', '.xrz-o2', 800], ['click', '.xrz-o2'], ['rm', '.xrz-o1', 'on', 0], ['add', '.xrz-o2', 'on', 500],
             ['type', '.xrz-pt2', 'Priya booked for Thursday. Thank you, Owen. A small thank-you gift card is on its way to you.', 16],
             ['move', '.xrz-sv', 800], ['click', '.xrz-sv'], ['text', '.xrz-sv', 'Saved', 3600]]
    return ('<section class="xrz-ru"><div class="w xrz-rui"><div class="xrz-ruh">%s<div class="xrz-rup">%s</div></div>%s</div></section>'
            % (ak_h('Your rules.', 'Asked once, at the right moment, and thanked your way.'),
               ''.join('<p><b>%s</b>%s</p>' % x for x in [('Only happy customers.', ' A complaint stops the ask and comes to you.'), ('Never nagged.', ' One ask. A no is remembered.')]),
               ak_play(inner, steps, cls='xrz-rpl')))

_XRZ_Q = [('Do I have to offer a reward?', 'No. A personal thank-you is enough for most people. If you want to add a gift card, you choose it and the amount.'),
          ('Will it ask unhappy customers?', 'No. It only asks after a 5-star review or a job you mark as happy. An open complaint stops the ask and comes to you.'),
          ('How do I know who referred whom?', 'Each referral comes in through that customer&rsquo;s own link, so the new lead shows who sent it.'),
          ('Will customers feel pestered?', 'They are asked once. If they say not now, they are not asked again for a year.'),
          ('What if the neighbour calls instead of using the link?', 'Ask who sent them, add the name to the lead, and the thank-you still goes out.'),
          ('Does it work with Reviews?', 'Yes. The ask goes out a few hours after a good review comes in.'),
          ('Can I change what the message says?', 'Yes. You approve the wording before anything goes out, and you can change it any time.'),
          ('What do I have to do day to day?', 'Nothing. Referrals land in the app as new leads, already marked with who sent them.'),
          ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.')]

def _xrz_faq():
    items = ''.join('<details class="xrz-q"%s><summary>%s<i></i></summary><p>%s</p></details>' % (' open' if k == 0 else '', q, a) for k, (q, a) in enumerate(_XRZ_Q))
    return ('<section class="xrz-fq"><div class="w xrz-fqi"><div class="xrz-fqh"><h2 class="ak-t">Questions.</h2><p>Something else on your mind?</p><button type="button" class="btn" onclick="window.cinderChatOpen&amp;&amp;window.cinderChatOpen()">Ask the assistant</button></div><div class="xrz-qs">%s</div></div></section>' % items)

REFERRALS = (ak_hero_center('Referrals', 'Happy customers send <br>you their neighbours.', 'Right after a good job, the customer is asked who else needs the same work. Every lead shows who sent it, and every sender is thanked.', below=_xrz_hero(), cls='xrz-h')
             + _xrz_trust() + _xrz_when()
             + ak_story('One customer becomes a street.', 'Each new customer is asked too.', [
                 ('The job is done.', 'Owen leaves five stars. He is pleased and he says so.'),
                 ('He is asked, the same day.', 'A short, personal text while the work is still fresh.'),
                 ('His neighbour books.', 'Priya books from the link Owen forwarded. The lead shows he sent her.'),
                 ('Then she is asked too.', 'Her job goes well, so the same thing happens again across the road.'),
                 ('A street of your work.', 'Seven jobs on one street, all traced back to the first one.')], _xrz_street(), cls='xrz-so')
             + _xrz_neighbour() + _xrz_cases() + _xrz_who() + _xrz_rules() + _xrz_change() + _xrz_faq()
             + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.35});document.querySelectorAll(".xjz-anim").forEach(function(e){io.observe(e)})})();</script>'
             + CL + ak_js())
