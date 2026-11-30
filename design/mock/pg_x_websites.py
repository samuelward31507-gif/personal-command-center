# Websites, rebuilt on the kit. Hero: a visitor books an estimate on a phone. Second moment: a before/after you can slide. Prefix xwb-.
AKNEW.add('websites')
def _xwb_hero():
    times = ''.join('<u class="t%d">%s</u>' % (k, t) for k, t in enumerate(['Tue 9 AM', 'Wed 2 PM', 'Thu 11 AM', 'Fri 8 AM']))
    phone = ('<div class="xwb-ph"><div class="xwb-sc"><div class="xwb-nav"><b>Ridgeline Services</b><i></i></div><p class="xwb-k">Free estimates in Colorado Springs</p>'
             '<h4>Work done right. Pick a time today.</h4><button class="xwb-cta" type="button">Book a free estimate</button>'
             '<div class="xwb-form"><p class="xwb-l">What do you need?</p><div class="xwb-ops"><u class="o0">New install</u><u class="o1">Repair</u></div>'
             '<p class="xwb-l">Zip code</p><p class="xwb-in"><span class="xwb-z"></span></p><p class="xwb-l">Open this week</p><div class="xwb-ts">%s</div>'
             '<button class="xwb-bk" type="button">Book Wed, 2:00 PM</button></div></div></div>' % times)
    toast = '<div class="xwb-to ak-card ak-h">%s<div><b>New estimate booked</b><span>Wed 2:00 PM &middot; new install &middot; 80920</span></div></div>' % ak_ic('cal', 'g')
    steps = [['wait', 700], ['move', '.xwb-cta', 800], ['click', '.xwb-cta'], ['add', '.xwb-sc', 'open', 700], ['move', '.xwb-ops .o0', 600], ['click', '.xwb-ops .o0'], ['add', '.xwb-ops .o0', 'k', 300],
             ['type', '.xwb-z', '80920', 90], ['move', '.xwb-ts .t1', 700], ['click', '.xwb-ts .t1'], ['add', '.xwb-ts .t1', 'k', 300], ['move', '.xwb-bk', 600], ['click', '.xwb-bk'], ['add', '.xwb-bk', 'ok', 0],
             ['text', '.xwb-bk', 'Booked', 300], ['add', '.xwb-to', 'on', 3400]]
    return ak_play('<div class="xwb-hw">%s%s</div>' % (phone, toast), steps, cls='xwb-pl')
def _xwb_compare():
    before = ('<div class="xwb-b"><div class="xwb-bn"><span>yourbusiness.com</span><i>Home &middot; About Us &middot; Gallery &middot; Testimonials &middot; Blog &middot; FAQ &middot; Contact</i></div>'
              '<div class="xwb-bh"><b>Welcome to Our Website</b><p>Quality service you can trust.</p><u>Learn more</u></div>'
              '<div class="xwb-bf"><b>Contact Us</b><i>Name</i><i>Email</i><i>Message</i><u>Submit</u></div><p class="xwb-ck">This website uses cookies. <u>Accept</u></p></div>')
    after = ('<div class="xwb-a"><div class="xwb-an"><b>Ridgeline Services</b><span>Book a time</span></div><p class="xwb-k">Free estimates in Colorado Springs</p>'
             '<h4>Work done right.<br>Pick a time today.</h4><p class="xwb-sub">Colorado Springs, Monument and Fountain. Choose a time and it goes straight on our calendar.</p>'
             '<u class="xwb-go">Book a free estimate</u><div class="xwb-rv">&#9733;&#9733;&#9733;&#9733;&#9733; <span>Reviews from this month</span></div></div>')
    return ('<div class="xwb-cmp">%s<div class="xwb-top">%s</div><div class="xwb-tg"><button type="button" class="b" onclick="var c=this.closest(\'.xwb-cmp\');c.classList.add(\'held\');c.classList.remove(\'aft\')">Before</button>'
            '<button type="button" class="a" onclick="var c=this.closest(\'.xwb-cmp\');c.classList.add(\'held\');c.classList.add(\'aft\')">After</button><i></i></div></div>' % (before, after))
def _xwz_tile(k, cap):
    return '<div class="xwz-tl v%d"><i></i><span>%s</span></div>' % (k % 4, cap)
def _xwz_site(cls=''):
    tiles = ''.join(_xwz_tile(k, c) for k, c in enumerate(['Install &middot; Monument', 'Repair &middot; Fountain', 'Install &middot; Black Forest']))
    return ('<div class="xwz-site %s"><div class="xwz-sn"><b><i></i>Ridgeline Services</b><span>Services</span><span>Areas</span><span>Reviews</span><u class="xwz-sb">Book a time</u></div>'
            '<div class="xwz-sh"><div class="xwz-shl"><p class="xwz-kk">Free estimates in Colorado Springs, Monument and Fountain</p><h4>Work done right.<br>Pick a time today.</h4>'
            '<p class="xwz-sp">Choose a time online and it goes straight onto our calendar. No phone tag.</p><div class="xwz-ba"><u class="xwz-cta">Book a free estimate</u><span>&#9733;&#9733;&#9733;&#9733;&#9733; 4.9 from 212 reviews</span></div></div>'
            '<div class="xwz-rv"><p>&ldquo;Booked online Sunday night, they were here Tuesday morning.&rdquo;</p><span>Google review &middot; this month</span></div></div>'
            '<div class="xwz-tls"><p>Recent work</p><div>%s</div></div></div>' % (cls, tiles))
def _xwz_hero():
    times = ''.join('<u class="t%d">%s</u>' % (k, t) for k, t in enumerate(['Tue 9:00', 'Wed 2:00', 'Thu 11:00', 'Fri 8:00']))
    drawer = ('<div class="xwz-dr"><div class="xwz-dh"><b>Book a free estimate</b><span>Takes under a minute</span></div>'
              '<p class="xwz-l">What do you need?</p><div class="xwz-op"><u class="o0">New install</u><u class="o1">Repair</u><u class="o2">Not sure yet</u></div>'
              '<p class="xwz-l">Zip code</p><p class="xwz-in"><span class="xwz-z"></span></p><p class="xwz-l">Open this week</p><div class="xwz-ts">%s</div>'
              '<u class="xwz-bk">Book Wed, 2:00 PM</u><div class="xwz-ok"><i></i><b>You&rsquo;re booked</b><span>Wednesday at 2:00 PM. A reminder comes the night before.</span></div></div>' % times)
    browser = ('<div class="xwz-br"><div class="xwz-bb"><i></i><i></i><i></i><p class="xwz-url"><span>ridgelineservices.com</span></p></div><div class="xwz-bv">%s%s</div></div>' % (_xwz_site(), drawer))
    card = ('<div class="xwz-pop ak-h"><div class="xwz-ph">%s<b>Cinder Revenue</b><span>now</span></div><b>New estimate booked from your site</b>'
            '<p>Wed 2:00 PM &middot; New install &middot; 80920</p><div class="xwz-pc">%s%s</div></div>' % (_MK, aw_chip('On your calendar', 'g'), aw_chip('Reminder set', 'b')))
    steps = [['wait', 800], ['move', '.xwz-cta', 900], ['click', '.xwz-cta'], ['add', '.xwz-bv', 'open', 800], ['move', '.xwz-op .o0', 600], ['click', '.xwz-op .o0'], ['add', '.xwz-op .o0', 'k', 300],
             ['type', '.xwz-z', '80920', 110], ['move', '.xwz-ts .t1', 700], ['click', '.xwz-ts .t1'], ['add', '.xwz-ts .t1', 'k', 400], ['move', '.xwz-bk', 600], ['click', '.xwz-bk'], ['add', '.xwz-dr', 'done', 500],
             ['add', '.xwz-pop', 'on', 3600]]
    return ak_play('<div class="xwz-hw">%s%s</div>' % (browser, card), steps, cls='xwz-pl')
def _xwz_speed():
    W, H, L, R, T, B = 1000, 360, 60, 980, 30, 300
    xs = lambda t: L + (t - 1) * (R - L) / 9
    ys = lambda v: B - v * (B - T) / 140
    pts = [(1, 0), (2, 14), (3, 32), (4, 56), (5, 80), (6, 98), (7, 113), (8, 123), (9, 130), (10, 135)]
    P = [(xs(t), ys(v)) for t, v in pts]
    d = 'M%.1f,%.1f' % P[0]
    for i in range(len(P) - 1):
        p0 = P[i - 1] if i else P[i]; p1 = P[i]; p2 = P[i + 1]; p3 = P[i + 2] if i + 2 < len(P) else p2
        d += ' C%.1f,%.1f %.1f,%.1f %.1f,%.1f' % (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1])
    drops = ''.join('<line class="dr" x1="%.1f" x2="%.1f" y1="%.1f" y2="%d"/>' % (xs(t), xs(t), ys(v), B) for t, v in pts[1:])
    marks = ''.join('<g class="mk"><line x1="%.1f" x2="%.1f" y1="%.1f" y2="%d"/><circle cx="%.1f" cy="%.1f" r="6"/></g>' % (xs(t), xs(t), ys(v), B, xs(t), ys(v)) for t, v in [(3, 32), (7, 113)])
    ax = ''.join('<text x="%.1f" y="%d">%ds</text>' % (xs(t), B + 26, t) for t in range(1, 11))
    svg = ('<svg class="xwz-sv" viewBox="0 0 %d %d"><line class="bs" x1="%d" x2="%d" y1="%d" y2="%d"/>%s<path class="cv" d="%s"/>%s%s</svg>' % (W, H, L, R, B, B, drops, d, marks, ax))
    lab = ('<div class="xwz-sl a"><b>+32%%</b><span>more likely to leave<br>at 3 seconds than at 1</span></div><div class="xwz-sl b"><b>+113%%</b><span>more likely to leave<br>at 7 seconds than at 1</span></div>')
    return ('<section class="xwz-sp2"><div class="w xwz-spi"><div class="xwz-sph">%s<p class="xwz-src">Google/SOASTA Research, from Think with Google. Probability that a mobile visitor leaves, by page load time. '
            '<a href="https://thinkwithgoogle.com/data/page-load-time-statistics" rel="nofollow noopener" target="_blank">Source</a></p></div><div class="xwz-chw">%s%s<p class="xwz-cap">Fig. 1 &nbsp;Chance a visitor leaves, compared with a page that loads in 1 second</p></div></div></section>'
            % (ak_h('A slow site loses them before they read a word.', 'Most people find you on a phone, often on a weak signal.'), svg, lab.replace('%%', '%')))
def _xwz_dark():
    return ('<section class="xwz-dk"><div class="xcx-fl t"></div><div class="w xwz-dki"><div class="xwz-dkh"><p class="ak-dk">The first screen</p><h2>Same business.<br>A different first screen.</h2>'
            '<p class="xwz-dks">Tap between them. One explains nothing and asks for an email. The other says the work and the town, and books the job.</p></div>%s</div><div class="xcx-fl b"></div></section>' % _xwb_compare())
_XWZ_ANAT = [('Says the work and the town', 'In the first line, so the right people stay and the wrong ones don&rsquo;t call.'), ('One button that books', 'Real open times from your calendar. No form that goes nowhere.'),
             ('Proof up top', 'Your rating and a recent review, before anyone scrolls.'), ('Recent work', 'Job photos from this month, posted as you finish jobs.'), ('Fast on a phone', 'Small pages, quick on a weak signal in a driveway.')]
def _xwz_anat():
    wf = ('<div class="xwz-wf"><div class="xwz-wn"><i class="xwz-lgo"></i><i class="ln s"></i><i class="ln s"></i><i class="ln s"></i><i class="bt"></i><em class="n n2b">2</em></div>'
          '<div class="xwz-wh"><div><i class="ln k"></i><i class="ln h1"></i><i class="ln h2"></i><em class="n n1">1</em><i class="ln p"></i><i class="ln p s"></i><div class="xwz-wr"><i class="bt l"></i><i class="ln st"></i><em class="n n3">3</em></div><em class="n n2">2</em></div>'
          '<div class="xwz-wq"><i class="ln"></i><i class="ln s"></i><i class="ln xs"></i></div></div>'
          '<div class="xwz-wg"><i class="ln s"></i><div><i class="im"></i><i class="im"></i><i class="im"></i></div><em class="n n4">4</em></div><em class="n n5">5</em><i class="xwz-sig"></i></div>')
    pts = ''.join('<li><em>%d</em><div><b>%s</b><p>%s</p></div></li>' % (k + 1, t, x) for k, (t, x) in enumerate(_XWZ_ANAT))
    return ('<section class="xwz-an"><div class="w xwz-ani"><div class="xwz-anl">%s<ol>%s</ol></div><div class="xwz-anr">%s<p class="xwz-cap">Fig. 2 &nbsp;What sits on the first screen, and why</p></div></div></section>'
            % (ak_h('Every part of the page has one job.', 'Get the right person to book.'), pts, wf))
def _xwz_map():
    towns = ['Colorado Springs', 'Monument', 'Fountain']
    svcs = ['Install', 'Repair', 'Upkeep']
    W, H = 1000, 380
    root = (500, 40); sx = [200, 500, 800]
    lines = ''.join('<path d="M500,62 C500,110 %d,100 %d,150"/>' % (x, x) for x in sx)
    nodes = '<g class="nd r"><rect x="420" y="18" width="160" height="44" rx="10"/><text x="500" y="45">Home</text></g>'
    nodes += ''.join('<g class="nd"><rect x="%d" y="150" width="140" height="40" rx="9"/><text x="%d" y="175">%s</text></g>' % (x - 70, x, s) for x, s in zip(sx, svcs))
    leaves = ''
    for x, s in zip(sx, svcs):
        for j, t in enumerate(towns):
            lx = x - 100 + j * 100
            lines += '<path d="M%d,190 C%d,230 %d,230 %d,272"/>' % (x, x, lx, lx)
            leaves += '<g class="lf"><circle cx="%d" cy="280" r="5"/><text x="%d" y="310">%s</text><text class="s" x="%d" y="328">%s</text></g>' % (lx, lx, {'Colorado Springs': 'Colo. Springs'}.get(t, t), lx, s)
    svg = '<svg class="xwz-mp" viewBox="0 0 %d %d"><g class="ln">%s</g>%s%s</svg>' % (W, H, lines, nodes, leaves)
    return ('<section class="xwz-dt"><div class="w xwz-dti"><p class="xcx-se">One site. <span>A page for every service, in every town you work.</span></p><div class="xwz-mw">%s<p class="xwz-cap c">Fig. 3 &nbsp;Nine pages, each one found by people searching for that job, in that town</p></div></div></section>' % svg)
def _xwz_numbers():
    kp = ''.join('<div><span>%s</span><b>%s</b><em class="%s">%s</em></div>' % x for x in [('Visitors', '1,942', '', 'last 30 days'), ('Booked from the site', '38', 'g', '+14 on last month'), ('Calls from the site', '51', '', 'tap to call'), ('Visitors who booked', '2.0%', 'g', 'up from 0.6%')])
    fn = [('Visited', 1942, 100), ('Saw the booking times', 412, 21), ('Picked a time', 61, 3.1), ('Booked', 38, 2)]
    funnel = ''.join('<div class="xwz-fr"><span>%s</span><div class="xwz-fb"><i style="width:%s%%"></i></div><b>%s</b></div>' % (t, max(w, 1.5), '{:,}'.format(n)) for t, n, w in fn)
    rows = [('Home', 'All towns', '864', '14'), ('Repair', 'Monument', '311', '9'), ('Install', 'Colorado Springs', '288', '7'), ('Upkeep', 'Fountain', '142', '4'), ('Install', 'Monument', '131', '4')]
    tbl = ('<div class="xcx-tr xwz-tr xcx-th"><span>Page</span><span>Town</span><span>Visitors</span><span>Booked</span></div>'
           + ''.join('<div class="xcx-tr xwz-tr"><span><b>%s</b></span><span>%s</span><span>%s</span><span class="xcx-v">%s</span></div>' % r for r in rows))
    body = ('<div class="xwz-nb"><div class="xcx-kp">%s</div><div class="xwz-n2"><div class="xcx-cb"><div class="xcx-chh"><b>From visit to booking</b><span class="xcx-lg">Last 30 days</span></div>%s</div>'
            '<div class="xcx-tb">%s</div></div></div>' % (kp, funnel, tbl))
    win = aw('Numbers', 'Numbers <span>/</span> <b>Website</b>', body, aw_btn('Last 30 days') + aw_btn('Export'), frame='win')
    return ('<section class="xwz-pk"><div class="w xwz-pki"><div class="xwz-pkh">%s<p class="xcx-nt">Example business, sample data</p></div>%s</div></section>'
            % (ak_h('You see what the site brings in.', 'Visits, calls and booked jobs, in the same app as everything else.', cls='c'), win))
def _xwz_steps():
    st = [('search', 'Checked', 'We start from the free audit of the site you have now.'), ('doc', 'Written', 'From a short call. You read every word before it goes live.'),
          ('globe', 'Built', 'Fast pages for each service and town, on your own domain.'), ('cal', 'Booking', 'Connected to your calendar, so the button books real times.')]
    cells = ''.join('<div class="xwz-st"><div class="xwz-sti">%s</div><b>%s</b><p>%s</p></div>' % (ak_ic(i, ''), t, x) for i, t, x in st)
    return '<section class="xwz-ps"><div class="w xwz-psi">%s<div class="xwz-sg"><i class="xwz-rl"></i>%s</div></div></section>' % (ak_h('From the audit to a site that books.', 'You check it before anything goes live.'), cells)
_XWZ_Q = [('Do I need to write anything?', 'No. We write it from the audit and a short call. You check it before it goes live.'), ('Can I keep my domain?', 'Yes. Your domain stays yours.'),
          ('Who owns the site?', 'You do.'), ('Can I see how my current site does first?', 'Yes. Run the free <a href="/audit">site check</a> in about a minute.'),
          ('Does the booking button work with my calendar?', 'Yes. It offers the times you are actually free and books straight into your calendar.'), ('Can I change things later?', 'Yes. Ask by text and it is done.')]
def _xwz_faq():
    rows = ''.join('<div class="xwz-qr"><b>%s</b><p>%s</p></div>' % q for q in _XWZ_Q)
    return '<section class="xwz-fq"><div class="w xwz-fqi"><h2 class="ak-t">Questions.</h2><div class="xwz-ql">%s</div></div></section>' % rows
WEBSITES = (ak_hero_center('Websites', 'A website that books the job.', 'Written and built for your business. Fast on a phone, clear about what you do, and one button that puts the estimate on your calendar.', below=_xwz_hero(), cls='xwz-h')
            + _xwz_speed() + _xwz_dark() + _xwz_anat() + _xwz_map() + _xwz_numbers() + _xwz_steps() + _xwz_faq()
            + CL + ak_js())
