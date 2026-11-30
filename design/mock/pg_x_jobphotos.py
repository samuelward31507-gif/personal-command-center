# Job photos to posts, rebuilt on the kit. Hero: the crew snaps a finished job, a caption is written, it goes out to three places. Second moment: a three-year-old gallery refills with this week's work. Prefix xjp-.
AKNEW.add('job-photos')
def _xjp_pic(k=0):
    return '<i class="xjp-pic v%d"></i>' % (k % 4)
def _xjp_hero():
    cam = ('<div class="xjp-cam"><div class="xjp-vf">%s<i class="xjp-fl"></i></div><p class="xjp-by">From the crew &middot; 4:12 PM</p><button class="xjp-sh" type="button"></button></div>' % _xjp_pic(0))
    cap = '<div class="xjp-cap ak-h"><b>Caption</b><p class="xjp-ct"></p></div>'
    outs = ''.join('<div class="xjp-o ak-card ak-h o%d">%s<div><b>%s</b><span>%s</span></div></div>' % (k, _xjp_pic(0), t, x) for k, (t, x) in enumerate(
        [('Google profile', 'New install, finished today in Monument.'), ('Your site gallery', 'Full install &middot; Monument'), ('Facebook and Instagram', 'Another one done. Full install in Monument.')]))
    steps = [['wait', 700], ['move', '.xjp-sh', 800], ['click', '.xjp-sh'], ['add', '.xjp-cam', 'snap', 700], ['add', '.xjp-cap', 'on', 300],
             ['type', '.xjp-ct', 'New install, finished today in Monument. Cedar, black caps, gate on the side.', 22], ['add', '.o0', 'on', 400], ['add', '.o1', 'on', 400], ['add', '.o2', 'on', 3400]]
    return ak_play('<div class="xjp-hw"><div class="xjp-l">%s%s</div><div class="xjp-r">%s</div></div>' % (cam, cap, outs), steps, cls='xjp-pl')
def _xjp_gallery():
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Mon', 'Wed', 'Thu', 'Fri']
    tiles = ''.join('<div class="xjp-t t%d">%s<em class="old">2023</em><em class="new">%s</em></div>' % (k, _xjp_pic(k), d) for k, d in enumerate(days))
    steps = [['wait', 900]] + [['add', '.xjp-g .t%d' % k, 'f', 260] for k in range(9)] + [['add', '.xjp-gw', 'done', 3200]]
    return ak_play('<div class="xjp-gw"><div class="xjp-gh"><b>Your gallery</b><em class="xjp-gs"><i class="a">Last updated 2023</i><i class="b">Updated this week</i></em></div><div class="xjp-g">%s</div><p class="xjp-nt">Example business, sample data</p></div>' % tiles, steps, cls='xjp-gp')
def _xjz_ph(k, cap='', cls=''):
    return '<div class="xjz-ph v%d %s"><i class="xjz-sky"></i><i class="xjz-gr"></i><i class="xjz-bd"></i>%s</div>' % (k % 4, cls, ('<span>%s</span>' % cap) if cap else '')
def _xjz_hero():
    inbox = ''.join('<div class="xjz-in%s"><i class="xjz-ii">%s</i><div><b>%s</b><span class="xjz-sub">%s</span></div><em>%s</em></div>' % (' xjz-new' if k == 0 else '', ak_ic('cam', ''), t, x, d) for k, (t, x, d) in enumerate(
        [('Full install, Monument', 'From Mike T.', '4:12 PM'), ('Repair, Fountain', 'Posted to 3 places', 'Tue'), ('Install, Black Forest', 'Posted to 3 places', 'Mon')]))
    dests = ''.join('<div class="xjz-ds d%d"><i>%s</i><div><b>%s</b><span>%s</span></div><em class="xjz-st">Ready</em></div>' % (k, ak_ic(ic, ''), t, x) for k, (ic, t, x) in enumerate(
        [('pin', 'Google listing', 'Photo and a short post'), ('globe', 'Your website gallery', 'Added to Recent work'), ('heart', 'Facebook and Instagram', 'Post with the caption')]))
    chk = ''.join('<p class="xjz-ck c%d"><i></i>%s</p>' % (k, t) for k, t in enumerate(['Sharp, not blurry', 'Job looks finished', 'No house numbers or faces']))
    det = ('<div class="xjz-big xjz-det"><div class="xjz-dh"><i class="xjz-ii">%s</i><div><b>IMG_4821.jpg</b><span>Taken 4:12 PM by Mike T.</span></div></div>'
           '<div class="xjz-dg"><p><span>Job</span><b>Full install</b></p><p><span>Town</span><b>Monument</b></p><p><span>Street</span><b>Hidden</b></p></div><div class="xjz-cks">%s</div></div>' % (ak_ic('cam', ''), chk))
    main = ('<div class="xjz-mn">%s'
            '<p class="xcq-lb">Caption</p><div class="xjz-cap"><span class="xjz-ct"></span></div><p class="xcq-lb">Posting to</p>%s</div>' % (det, dests))
    body = '<div class="xjz-hg"><div class="xjz-il"><p class="xcq-lb">From the crew</p>%s</div>%s</div>' % (inbox, main)
    inner = aw('Job photos', 'Job photos <span>/</span> <b>Full install, Monument</b>', body, aw_chip('Auto-post on', 'g') + aw_btn('Hold for my OK'), frame='win')
    steps = [['wait', 700], ['add', '.xjz-in.xjz-new', 'xjz-on', 700], ['add', '.xjz-ck.c0', 'xjz-on', 450], ['add', '.xjz-ck.c1', 'xjz-on', 450], ['add', '.xjz-ck.c2', 'xjz-on', 700],
             ['type', '.xjz-ct', 'Another one done. New install in Monument this week, clean lines and a gate on the side.', 18],
             ['add', '.xjz-ds.d0', 'xjz-on', 0], ['text', '.xjz-ds.d0 .xjz-st', 'Posted', 600], ['add', '.xjz-ds.d1', 'xjz-on', 0], ['text', '.xjz-ds.d1 .xjz-st', 'Posted', 600],
             ['add', '.xjz-ds.d2', 'xjz-on', 0], ['text', '.xjz-ds.d2 .xjz-st', 'Posted', 0], ['text', '.xjz-in.xjz-new .xjz-sub', 'Posted to 3 places', 3800]]
    return ak_play(inner, steps, cls='xjz-pl')
_XJZ_EYE = ('<svg class="xjz-dr" viewBox="0 0 240 130"><g class="xjz-ln">'
            '<rect x="18" y="14" width="118" height="92" rx="8"/><rect class="xjz-r1" x="28" y="24" width="30" height="22" rx="3"/><rect class="xjz-r2" x="62" y="24" width="30" height="22" rx="3"/><rect class="xjz-r3" x="96" y="24" width="30" height="22" rx="3"/>'
            '<rect class="xjz-r4" x="28" y="50" width="30" height="22" rx="3"/><rect class="xjz-r5" x="62" y="50" width="30" height="22" rx="3"/><rect class="xjz-r6" x="96" y="50" width="30" height="22" rx="3"/><path pathLength="1" class="xjz-dl" d="M28 84h60M28 94h40"/>'
            '<path class="xjz-eye" d="M150 66c12-18 26-27 38-27s26 9 38 27c-12 18-26 27-38 27s-26-9-38-27z"/><circle cx="188" cy="66" r="11"/><circle class="xjz-fill" cx="188" cy="66" r="4"/>'
            '<path class="xjz-dash" d="M136 60h12"/></g></svg>')
_XJZ_MSG = ('<svg class="xjz-dr" viewBox="0 0 220 130"><g class="xjz-ln">'
            '<path d="M22 22h120a10 10 0 0 1 10 10v36a10 10 0 0 1-10 10H60l-20 16V78H22a10 10 0 0 1-10-10V32a10 10 0 0 1 10-10z"/><path pathLength="1" class="xjz-dl" d="M30 40h90M30 52h70M30 64h50"/>'
            '<circle class="xjz-okc" cx="178" cy="86" r="24"/><path class="xjz-okp" pathLength="1" d="M167 86l8 8 15-16"/></g></svg>')
def _xjz_stat():
    c1 = '<div class="xjz-sc"><div class="xjz-dw">%s</div><b>92%%</b><p>of homeowners are swayed by photos of past work.</p></div>' % _XJZ_EYE
    c2 = '<div class="xjz-sc"><div class="xjz-dw">%s</div><b>68%%</b><p>want photo or video proof the job was done.</p></div>' % _XJZ_MSG
    return ('<section class="xjz-stt"><div class="w xjz-sti"><div class="xjz-stl">%s<p class="xwz-src">Housecall Pro, survey of more than 1,000 U.S. homeowners, 2025. '
            '<a href="https://www.housecallpro.com/resources/home-service-customer-service-report-trends-statistics/" rel="nofollow noopener" target="_blank">Source</a></p></div><div class="xjz-str xjz-anim">%s%s</div></div></section>'
            % (ak_h('People hire what they can see.', 'A finished job nobody sees does half the work.'), c1, c2))
def _xjz_fan():
    W, H = 1000, 420
    src = (130, 210); tg = [(760, 80), (760, 210), (760, 340)]
    paths = ''.join('<path id="xjzp%d" d="M%d,%d C%d,%d %d,%d %d,%d"/>' % (k, src[0] + 110, src[1], 470, src[1], 560, y, x - 20, y) for k, (x, y) in enumerate(tg))
    dots = ''.join('<circle r="4" class="xjz-dot"><animateMotion dur="2.6s" begin="%.1fs" repeatCount="indefinite"><mpath href="#xjzp%d"/></animateMotion></circle>' % (k * .5, k) for k in range(3))
    svg = '<svg class="xjz-fsv" viewBox="0 0 %d %d" preserveAspectRatio="xMidYMid meet"><g class="xjz-fl">%s</g>%s</svg>' % (W, H, paths, dots)
    cam = ('<svg class="xjz-cam" viewBox="0 0 160 110"><g><path d="M20 34h28l10-14h44l10 14h28a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8V42a8 8 0 0 1 8-8z"/>'
           '<circle cx="80" cy="66" r="24"/><circle cx="80" cy="66" r="13"/><path d="M126 46h8"/></g></svg>')
    srcc = '<div class="xjz-fsrc"><div class="xjz-fph">%s</div><b>One photo</b><span>From the crew, at the job</span></div>' % cam
    outs = ''.join('<div class="xjz-fo f%d"><i>%s</i><div><b>%s</b><span>%s</span></div></div>' % (k, ak_ic(ic, ''), t, x) for k, (ic, t, x) in enumerate(
        [('pin', 'Google listing', 'Keeps it looking active'), ('globe', 'Website gallery', 'Recent work, always recent'), ('heart', 'Social pages', 'A post with a real caption')]))
    return ('<section class="xjz-dk"><div class="xcx-fl t"></div><div class="w xjz-dki"><div class="xjz-dkh"><p class="ak-dk">Taken once</p><h2>One photo.<br>Three places it works.</h2>'
            '<p class="xwz-dks">The crew sends it the way they already would. It is captioned, checked and posted where people look before they call.</p></div>'
            '<div class="xjz-fw">%s%s<div class="xjz-fos">%s</div></div></div><div class="xcx-fl b"></div></section>' % (svg, srcc, outs))
def _xjz_gallery():
    W, H, L, R, T, B = 1000, 300, 70, 970, 30, 250
    import math
    # days since the newest photo on the site: climbing for years, then reset after every finished job
    pts = [(0, 1040), (8, 1096)]
    x = 9
    while x <= 26:
        pts += [(x, 1 + (x * 7) % 5), (x + .55, 4 + (x * 3) % 4)]
        x += 1
    ymax = 1150
    xs = lambda d: L + d * (R - L) / 26
    ys = lambda v: B - (math.log10(v + 1) / math.log10(ymax)) * (B - T)
    d = 'M%.1f,%.1f' % (xs(pts[0][0]), ys(pts[0][1])) + ''.join(' L%.1f,%.1f' % (xs(a), ys(v)) for a, v in pts[1:])
    grid = ''.join('<line x1="%d" x2="%d" y1="%.1f" y2="%.1f"/><text x="%d" y="%.1f">%s</text>' % (L, R, ys(v), ys(v), L - 10, ys(v) + 4, t) for v, t in [(1, '1 day'), (7, '1 week'), (30, '1 month'), (365, '1 year'), (1095, '3 years')])
    ax = ''.join('<text class="xjz-ax" x="%.1f" y="%d">%s</text>' % (xs(w), B + 26, t) for w, t in [(0, 'Week 1'), (9.6, 'Job photos on'), (17, 'Week 18'), (26, 'Week 27')])
    svg = ('<svg class="xjz-age" viewBox="0 0 %d %d"><g class="xjz-ag">%s</g><line class="xjz-on" x1="%.1f" x2="%.1f" y1="%d" y2="%d"/><path class="xjz-al" pathLength="1" d="%s"/></svg>'
           % (W, H + 20, grid, xs(8.5), xs(8.5), T - 10, B, d))
    svg = svg.replace('</svg>', ax + '</svg>')
    return ('<section class="xjz-gb"><div class="w xjz-gbi"><div class="xjz-gbh">%s</div><div class="xjz-gbw xjz-agw xjz-anim"><div class="xjz-agh"><b>Age of the newest photo on your site</b><span>Example business, sample data</span></div>%s</div></div></section>'
            % (ak_h('Your newest photo was three years old.', 'Now it is from this week, every week.', cls='c'), svg))
def _xjz_year():
    import random
    rnd = random.Random(3)
    def grid(rate, cls):
        cells = ''.join('<i class="%s"></i>' % ('p%d' % (1 + int(rnd.random() * 3)) if rnd.random() < rate else '') for _ in range(52 * 7))
        return '<div class="xjz-yg %s">%s</div>' % (cls, cells)
    months = ''.join('<span>%s</span>' % m for m in ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'])
    return ('<section class="xwz-dt xjz-yr"><div class="w xwz-dti"><p class="xcx-se">Every finished job is a reason to call you. <span>Most of them are never shown.</span></p>'
            '<div class="xjz-yw"><div class="xjz-yrow"><p><b>Before</b><span>4 posts this year</span></p>%s</div><div class="xjz-yrow"><p><b>With job photos</b><span>186 posts this year</span></p>%s</div>'
            '<div class="xjz-ym">%s</div><p class="xjz-yl"><i></i>No post <i class="p1"></i>1 <i class="p2"></i>2 <i class="p3"></i>3 or more &nbsp;&middot;&nbsp; Example business, sample data</p></div></div></section>'
            % (grid(.012, 'xjz-old'), grid(.5, 'xjz-new2'), months))
def _xjz_approve():
    items = [('Full install, Monument', 'Clean lines and a gate on the side.', 'ok', 0), ('Repair, Fountain', 'Two posts replaced, matched the old stain.', 'ok', 1), ('Install, Palmer Lake', 'Photo is blurry. Held back.', 'blur', 2), ('Install, Woodmoor', 'House number visible. Cropped out.', 'crop', 3)]
    ico = {'ok': ak_ic('cam', ''), 'blur': ak_ic('moon', ''), 'crop': ak_ic('filter', '')}
    rows = ''.join('<div class="xjz-q q%d %s"><i class="xjz-qi">%s</i><div><b>%s</b><span>%s</span></div><div class="xjz-qa">%s</div></div>' % (k, c, ico[c], t, x,
               aw_chip('Held back', 'o') if c == 'blur' else (aw_chip('Cropped', 'b') if c == 'crop' else '<u class="cxa-bt p xjz-ap">Approve</u>')) for k, (t, x, c, v) in enumerate(items))
    side = ('<div class="xjz-rl"><p class="xcq-lb">Rules</p>%s</div>' % ''.join('<p class="xjz-rr"><i></i>%s</p>' % t for t in
            ['Town only, never the street', 'Blurry or unfinished shots held back', 'House numbers and faces cropped', 'Posts at most once a day']))
    body = '<div class="xjz-ab"><div class="xjz-ql"><p class="xcq-lb">Waiting for your OK &middot; 4</p>%s</div>%s</div>' % (rows, side)
    win = aw('Job photos', 'Job photos <span>/</span> <b>To approve</b>', body, aw_chip('Hold for my OK', 'b') + aw_btn('Approve all good ones', True), frame='win')
    steps = [['wait', 900], ['move', '.xjz-q.q0 .xjz-ap', 900], ['click', '.xjz-q.q0 .xjz-ap'], ['add', '.xjz-q.q0', 'xjz-done', 0], ['text', '.xjz-q.q0 .xjz-qa', aw_chip('Posted', 'g'), 900],
             ['move', '.xjz-q.q1 .xjz-ap', 800], ['click', '.xjz-q.q1 .xjz-ap'], ['add', '.xjz-q.q1', 'xjz-done', 0], ['text', '.xjz-q.q1 .xjz-qa', aw_chip('Posted', 'g'), 3600]]
    return ('<section class="xjz-apv"><div class="w xwz-pki"><div class="xwz-pkh">%s<p class="xcx-nt">Example business, sample data</p></div>%s</div></section>'
            % (ak_h('Nothing goes up you would not post.', 'Approve each one, or let the good ones go on their own.', cls='c'), ak_play(win, steps, cls='xjz-apl')))
_XJZ_Q = [('Does the crew need a new app?', 'No. They send the photo the way they already would, by text or the shared album.'),
          ('Will it post a bad photo?', 'Not if you approve first. Blurry or unfinished shots are held back either way.'),
          ('Does it show customers&rsquo; addresses?', 'No. Only the town, never the street. House numbers are cropped out.'),
          ('Does it work with Local search?', 'Yes. The same photos keep your Google listing fresh.')]
def _xjz_faq():
    chat = ''.join('<div class="xjz-cq"><p>%s</p></div><div class="xjz-ca"><p>%s</p></div>' % q for q in _XJZ_Q)
    return ('<section class="xjz-fq"><div class="w xjz-fqi"><div class="xjz-fql"><h2 class="ak-t">Questions.</h2><p class="xjz-fqs">The ones owners ask first.</p></div>'
            '<div class="xjz-chat"><div class="xjz-chh">%s<b>Cinder Revenue</b><span>Usually replies in minutes</span></div>%s</div></div></section>' % (_MK, chat))
JOB_PHOTOS = (ak_hero_split('Job photos to posts', 'Finished jobs turn into posts.', 'The crew takes a photo when the job is done. It becomes a post on your listing, your website and your social pages, with a caption written for you.', _xjz_hero(), cls='xjz-hs')
              + _xjz_stat() + _xjz_fan() + _xjz_gallery() + _xjz_year() + _xjz_approve() + _xjz_faq()
              + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.35});document.querySelectorAll(".xjz-anim").forEach(function(e){io.observe(e)})})();</script>'
              + CL + ak_js())
