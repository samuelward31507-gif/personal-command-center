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
    tiles = ''.join(_xwz_tile(k, c) for k, c in enumerate(['Install &middot; Monument', 'Repair &middot; Fountain', 'Install &middot; Black Forest']))
    def reg(k, wire, real, extra=''):
        return '<div class="xwz-rg g%d %s"><div class="xwz-wi">%s</div><div class="xwz-re">%s</div><em class="xwz-nm">%d</em></div>' % (k, extra, wire, real, k + 1)
    nav = ('<div class="xwz-an-n"><b><i></i>Ridgeline Services</b><span>Services</span><span>Areas</span><span>Reviews</span>%s</div>'
           % reg(1, '<i class="xwz-gb"></i>', '<u class="xwz-sb">Book a time</u>', 'nb'))
    head = reg(0, '<i class="xwz-gl k"></i><i class="xwz-gl h"></i><i class="xwz-gl h2"></i>',
               '<p class="xwz-kk">Free estimates in Colorado Springs, Monument and Fountain</p><h4>Work done right.<br>Pick a time today.</h4>')
    cta = reg(1, '<i class="xwz-gb l"></i>', '<u class="xwz-cta">Book a free estimate</u>', 'cb')
    proof = reg(2, '<i class="xwz-gl"></i><i class="xwz-gl s"></i><i class="xwz-gl xs"></i>',
                '<div class="xwz-rv"><p>&#9733;&#9733;&#9733;&#9733;&#9733; <b>4.9</b> from 212 reviews</p><span>&ldquo;Booked online Sunday night, they were here Tuesday morning.&rdquo;</span></div>')
    work = reg(3, '<i class="xwz-gl s"></i><div class="xwz-g3"><i></i><i></i><i></i></div>', '<p class="xwz-rw">Recent work</p><div class="xwz-g3 r">%s</div>' % tiles)
    speed = '<div class="xwz-spd"><i></i><b>Loads in 0.9 s</b><span>on a phone, on 4G</span></div>'
    vis = ('<div class="xwz-av"><div class="xwz-asc"><div class="xwz-bb"><i></i><i></i><i></i><p class="xwz-url"><span>ridgelineservices.com</span></p></div>'
           '<div class="xwz-apg">%s<div class="xwz-ah"><div class="xwz-ahl">%s%s</div>%s</div>%s</div>%s</div></div>' % (nav, head, cta, proof, work, speed))
    return ak_story('Every part of the page has one job.', 'Get the right person to book.', _XWZ_ANAT, vis, cls='xwz-st2')
_XWZ_MAPJS = """<script>(function(){var sv=document.querySelector('.xwz-mp');if(!sv)return;var ln=sv.querySelectorAll('.ln path'),lf=sv.querySelectorAll('.lf'),nd=sv.querySelectorAll('.nd'),dot=sv.querySelector('.xwz-dot');
if(matchMedia('(prefers-reduced-motion: reduce)').matches){dot.style.display='none';return}
var seq=[],i,j;for(i=0;i<3;i++)for(j=0;j<3;j++)seq.push([i,j]);var n=0,on=false;
function leg(path,dur,done){var L=path.getTotalLength(),t0=null;function f(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/dur),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,p=path.getPointAtLength(e*L);dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);if(k<1)requestAnimationFrame(f);else done()}requestAnimationFrame(f)}
function run(){if(!on){setTimeout(run,400);return}var s=seq[n%9],a=ln[s[0]],b=ln[3+s[0]*3+s[1]];sv.querySelectorAll('.hit').forEach(function(x){x.classList.remove('hit')});a.classList.add('hit');
leg(a,800,function(){nd[s[0]+1].classList.add('hit');b.classList.add('hit');leg(b,800,function(){lf[s[0]*3+s[1]].classList.add('hit');n++;setTimeout(run,900)})})}
new IntersectionObserver(function(e){on=e[0].isIntersecting},{threshold:.2}).observe(sv);run()})();</script>"""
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
    svg = '<svg class="xwz-mp" viewBox="0 0 %d %d"><g class="ln">%s</g>%s%s<circle class="xwz-dot" r="6" cx="500" cy="62"/></svg>' % (W, H, lines, nodes, leaves)
    return ('<section class="xwz-dt"><div class="w xwz-dti"><p class="xcx-se">One site. <span>A page for every service, in every town you work.</span></p><div class="xwz-mw">%s<p class="xwz-cap c">Fig. 3 &nbsp;Nine pages, each one found by people searching for that job, in that town</p></div></div>%s</section>' % (svg, _XWZ_MAPJS))
def _xwz_numbers():
    kp = ''.join('<div><span>%s</span><b class="%s">%s</b><em class="%s">%s</em></div>' % x for x in [('Visitors', 'v0', '1,942', '', 'last 30 days'), ('Booked from the site', 'v1', '38', 'g', '+14 on last month'), ('Calls from the site', 'v2', '51', '', 'tap to call'), ('Visitors who booked', 'v3', '2.0%', 'g', 'up from 0.6%')])
    fn = [('Visited', 1942, 100), ('Saw the booking times', 412, 21), ('Picked a time', 61, 3.1), ('Booked', 38, 2)]
    funnel = ''.join('<div class="xwz-fr"><span>%s</span><div class="xwz-fb"><i style="--w:%s%%"></i></div><b>%s</b></div>' % (t, max(w, 1.5), '{:,}'.format(n)) for t, n, w in fn)
    vals = [41, 52, 48, 60, 57, 66, 49, 58, 71, 64, 69, 75, 62, 70, 81, 77, 68, 84, 79, 88, 73, 85, 92, 80, 87, 95, 90, 98, 86, 101]
    W, H = 600, 110
    P = [(k * W / 29, H - 8 - (v - 30) * (H - 20) / 80) for k, v in enumerate(vals)]
    d = 'M%.1f,%.1f' % P[0]
    for i in range(len(P) - 1):
        p0 = P[i - 1] if i else P[i]; p1 = P[i]; p2 = P[i + 1]; p3 = P[i + 2] if i + 2 < len(P) else p2
        d += ' C%.1f,%.1f %.1f,%.1f %.1f,%.1f' % (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1])
    bk = ''.join('<circle cx="%.1f" cy="%.1f" r="3"/>' % P[k] for k in (3, 8, 11, 14, 17, 19, 22, 25, 27))
    spark = ('<div class="xcx-cb xwz-sk"><div class="xcx-chh"><b>Visitors per day</b><span class="xcx-lg"><i></i>Visitors <i class="s"></i>A booking came in</span></div>'
             '<svg class="xwz-sks" viewBox="0 0 %d %d" preserveAspectRatio="none"><path class="a" d="%s L%d,%d L0,%d Z"/><path class="l" d="%s"/><g>%s</g></svg></div>' % (W, H, d, W, H, H, d, bk))
    rows = [('Home', 'All towns', '864', '14'), ('Repair', 'Monument', '311', '9'), ('Install', 'Colorado Springs', '288', '7'), ('Upkeep', 'Fountain', '142', '4'), ('Install', 'Monument', '131', '4')]
    tbl = ('<div class="xcx-tr xwz-tr xcx-th"><span>Page</span><span>Town</span><span>Visitors</span><span>Booked</span></div>'
           + ''.join('<div class="xcx-tr xwz-tr r%d"><span><b>%s</b></span><span>%s</span><span>%s</span><span class="xcx-v">%s</span></div>' % ((k,) + r) for k, r in enumerate(rows)))
    toast = '<div class="xwz-nt2 ak-h">%s<div><b>New booking from your site</b><span>Repair &middot; Monument &middot; Thu 10:00 AM</span></div></div>' % ak_ic('cal', 'g')
    body = ('<div class="xwz-nb"><div class="xcx-kp">%s</div><div class="xwz-n2"><div class="xwz-nl"><div class="xcx-cb"><div class="xcx-chh"><b>From visit to booking</b><span class="xcx-lg">Last 30 days</span></div>%s</div>%s</div>'
            '<div class="xcx-tb">%s</div></div>%s</div>' % (kp, funnel, spark, tbl, toast))
    win = aw('Numbers', 'Numbers <span>/</span> <b>Website</b>', body, aw_btn('Last 30 days') + aw_btn('Export'), frame='win')
    steps = [['wait', 600], ['add', '.xwz-nb', 'gr', 1600], ['add', '.xwz-nb', 'sp', 1400], ['move', '.xwz-tr.r1', 900], ['add', '.xwz-tr.r1', 'sel', 900],
             ['add', '.xwz-nt2', 'on', 700], ['text', '.xwz-nb .v1', '39', 0], ['text', '.xwz-tr.r1 .xcx-v', '10', 0], ['add', '.xwz-tr.r1', 'fl', 3600]]
    return ('<section class="xwz-pk"><div class="w xwz-pki"><div class="xwz-pkh">%s<p class="xcx-nt">Example business, sample data</p></div>%s</div></section>'
            % (ak_h('You see what the site brings in.', 'Visits, calls and booked jobs, in the same app as everything else.', cls='c'), ak_play(win, steps, cls='xwz-npl')))
def _xwz_steps():
    v1 = ('<div class="xwz-v1"><div class="xwz-sc"><b>41</b><span>/100</span></div><div class="xwz-is">%s</div></div>'
          % ''.join('<p><i class="%s"></i>%s</p>' % x for x in [('r', 'No way to book online'), ('o', '6.2 s to load on a phone'), ('o', 'No page for each town')]))
    v2 = ('<div class="xwz-v2"><i class="xwz-dl"></i><i class="xwz-dl s"></i><p class="xwz-hl">Free estimates in Colorado Springs, Monument and Fountain.</p><i class="xwz-dl"></i><i class="xwz-dl xs"></i>'
          '<em class="xwz-ap">%s</em></div>' % aw_chip('Approved by you', 'g'))
    v3 = '<div class="xwz-v3">%s</div>' % ''.join('<i class="%s"><u></u></i>' % ('h' if k == 0 else '') for k in range(9))
    v4 = ('<div class="xwz-v4"><div class="xwz-cd">%s</div><div class="xwz-cg">%s</div></div>'
          % (''.join('<span>%s</span>' % d for d in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']), ''.join('<i class="%s">%s</i>' % (c, t) for c, t in
             [('b', ''), ('', ''), ('o', ''), ('', ''), ('b', ''), ('', ''), ('', ''), ('g', 'Booked from site'), ('', ''), ('o', '')])))
    st = [('Checked', 'We start from the free audit of the site you have now.', v1), ('Written', 'From a short call. You read every word before it goes live.', v2),
          ('Built', 'Fast pages for each service and town, on your own domain.', v3), ('Booking', 'Connected to your calendar, so the button books real times.', v4)]
    cells = ''.join('<div class="xwz-sc2"><div class="xwz-sv2">%s</div><div class="xwz-stx"><p class="ak-lab">%02d</p><b>%s</b><p>%s</p></div></div>' % (v, k + 1, t, x) for k, (t, x, v) in enumerate(st))
    return ('<section class="xwz-ps"><div class="w xwz-psi">%s<div class="xwz-sg2"><i class="xwz-rl2"></i>%s</div></div></section>'
            % (ak_h('From the audit to a site that books.', 'You check it before anything goes live.'), cells))
_XWZ_Q = [('Do I need to write anything?', 'No. We write it from the audit and a short call. You check it before it goes live.'), ('Can I keep my domain?', 'Yes. Your domain stays yours.'),
          ('Who owns the site?', 'You do.'), ('Can I see how my current site does first?', 'Yes. Run the free <a href="/audit">site check</a> in about a minute.'),
          ('Does the booking button work with my calendar?', 'Yes. It offers the times you are actually free and books straight into your calendar.'), ('Can I change things later?', 'Yes. Ask by text and it is done.')]
def _xwz_faq():
    rows = ''.join('<div class="xwz-qr"><b>%s</b><p>%s</p></div>' % q for q in _XWZ_Q)
    return '<section class="xwz-fq"><div class="w xwz-fqi"><h2 class="ak-t">Questions.</h2><div class="xwz-ql">%s</div></div></section>' % rows
WEBSITES = (ak_hero_center('Websites', 'A website that books the job.', 'Written and built for your business. Fast on a phone, clear about what you do, and one button that puts the estimate on your calendar.', below=_xwz_hero(), cls='xwz-h')
            + _xwz_speed() + _xwz_dark() + _xwz_anat() + _xwz_map() + _xwz_numbers() + _xwz_steps() + _xwz_faq()
            + CL + ak_js())
