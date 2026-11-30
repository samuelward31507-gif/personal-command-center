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
    inbox = ''.join('<div class="xjz-in%s">%s<div><b>%s</b><span>%s</span></div><em>%s</em></div>' % (' xjz-new' if k == 0 else '', _xjz_ph(k), t, x, d) for k, (t, x, d) in enumerate(
        [('Full install, Monument', 'From Mike T.', '4:12 PM'), ('Repair, Fountain', 'Posted to 3 places', 'Tue'), ('Install, Black Forest', 'Posted to 3 places', 'Mon')]))
    dests = ''.join('<div class="xjz-ds d%d"><i>%s</i><div><b>%s</b><span>%s</span></div><em class="xjz-st">Ready</em></div>' % (k, ak_ic(ic, ''), t, x) for k, (ic, t, x) in enumerate(
        [('pin', 'Google listing', 'Photo and a short post'), ('globe', 'Your website gallery', 'Added to Recent work'), ('heart', 'Facebook and Instagram', 'Post with the caption')]))
    main = ('<div class="xjz-mn"><div class="xjz-big">%s<div class="xjz-meta"><b>Full install</b><span>Monument &middot; town only, never the street</span></div></div>'
            '<p class="xcq-lb">Caption</p><div class="xjz-cap"><span class="xjz-ct"></span></div><p class="xcq-lb">Posting to</p>%s</div>' % (_xjz_ph(0, cls='xjz-hp'), dests))
    body = '<div class="xjz-hg"><div class="xjz-il"><p class="xcq-lb">From the crew</p>%s</div>%s</div>' % (inbox, main)
    inner = aw('Job photos', 'Job photos <span>/</span> <b>Full install, Monument</b>', body, aw_chip('Auto-post on', 'g') + aw_btn('Hold for my OK'), frame='win')
    steps = [['wait', 700], ['add', '.xjz-in.xjz-new', 'xjz-on', 700], ['add', '.xjz-hp', 'xjz-on', 900],
             ['type', '.xjz-ct', 'Another one done. New install in Monument this week, clean lines and a gate on the side.', 18],
             ['add', '.xjz-ds.d0', 'xjz-on', 0], ['text', '.xjz-ds.d0 .xjz-st', 'Posted', 600], ['add', '.xjz-ds.d1', 'xjz-on', 0], ['text', '.xjz-ds.d1 .xjz-st', 'Posted', 600],
             ['add', '.xjz-ds.d2', 'xjz-on', 0], ['text', '.xjz-ds.d2 .xjz-st', 'Posted', 0], ['text', '.xjz-in.xjz-new span', 'Posted to 3 places', 3800]]
    return ak_play(inner, steps, cls='xjz-pl')
def _xjz_stat():
    c1 = '<div class="xjz-sc"><div class="xjz-sv">%s%s<i class="xjz-ok">%s</i></div><b>92%%</b><p>of homeowners are swayed by photos of past work.</p></div>' % (_xjz_ph(1), _xjz_ph(2), ak_ic('check', ''))
    c2 = '<div class="xjz-sc"><div class="xjz-sv xjz-pf"><div class="xjz-msg">Job&rsquo;s done. Here&rsquo;s how it came out.</div>%s</div><b>68%%</b><p>want photo or video proof the job was done.</p></div>' % _xjz_ph(3)
    return ('<section class="xjz-stt"><div class="w xjz-sti"><div class="xjz-stl">%s<p class="xwz-src">Housecall Pro, survey of more than 1,000 U.S. homeowners, 2025. '
            '<a href="https://www.housecallpro.com/resources/home-service-customer-service-report-trends-statistics/" rel="nofollow noopener" target="_blank">Source</a></p></div><div class="xjz-str">%s%s</div></div></section>'
            % (ak_h('People hire what they can see.', 'A finished job nobody sees does half the work.'), c1, c2))
def _xjz_fan():
    W, H = 1000, 420
    src = (130, 210); tg = [(760, 80), (760, 210), (760, 340)]
    paths = ''.join('<path id="xjzp%d" d="M%d,%d C%d,%d %d,%d %d,%d"/>' % (k, src[0] + 110, src[1], 470, src[1], 560, y, x - 20, y) for k, (x, y) in enumerate(tg))
    dots = ''.join('<circle r="4" class="xjz-dot"><animateMotion dur="2.6s" begin="%.1fs" repeatCount="indefinite"><mpath href="#xjzp%d"/></animateMotion></circle>' % (k * .5, k) for k in range(3))
    svg = '<svg class="xjz-fsv" viewBox="0 0 %d %d" preserveAspectRatio="xMidYMid meet"><g class="xjz-fl">%s</g>%s</svg>' % (W, H, paths, dots)
    srcc = '<div class="xjz-fsrc"><div class="xjz-fph">%s</div><b>One photo</b><span>From the crew, at the job</span></div>' % _xjz_ph(0)
    outs = ''.join('<div class="xjz-fo f%d"><i>%s</i><div><b>%s</b><span>%s</span></div></div>' % (k, ak_ic(ic, ''), t, x) for k, (ic, t, x) in enumerate(
        [('pin', 'Google listing', 'Keeps it looking active'), ('globe', 'Website gallery', 'Recent work, always recent'), ('heart', 'Social pages', 'A post with a real caption')]))
    return ('<section class="xjz-dk"><div class="xcx-fl t"></div><div class="w xjz-dki"><div class="xjz-dkh"><p class="ak-dk">Taken once</p><h2>One photo.<br>Three places it works.</h2>'
            '<p class="xwz-dks">The crew sends it the way they already would. It is captioned, checked and posted where people look before they call.</p></div>'
            '<div class="xjz-fw">%s%s<div class="xjz-fos">%s</div></div></div><div class="xcx-fl b"></div></section>' % (svg, srcc, outs))
def _xjz_gallery():
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Mon', 'Wed', 'Thu', 'Fri']
    tiles = ''.join('<div class="xjz-gt t%d">%s<em class="xjz-go">2023</em><em class="xjz-gn">%s</em></div>' % (k, _xjz_ph(k), d) for k, d in enumerate(days))
    steps = [['wait', 900]] + [['add', '.xjz-gg .t%d' % k, 'xjz-f', 260] for k in range(9)] + [['add', '.xjz-gw2', 'xjz-done', 3400]]
    g = ak_play('<div class="xjz-gw2"><div class="xjz-gh"><b>Your gallery</b><em class="xjz-gs"><i class="xjz-g1">Last updated 2023</i><i class="xjz-g2">Updated this week</i></em></div><div class="xjz-gg">%s</div><p class="xcx-nt">Example business, sample data</p></div>' % tiles, steps, cls='xjz-gpl')
    return ('<section class="xjz-gb"><div class="w xjz-gbi"><div class="xjz-gbh">%s</div><div class="xjz-gbw">%s</div></div></section>'
            % (ak_h('Your gallery was three years old.', 'Now it is last week.', cls='c'), g))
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
    rows = ''.join('<div class="xjz-q q%d %s">%s<div><b>%s</b><span>%s</span></div><div class="xjz-qa">%s</div></div>' % (k, c, _xjz_ph(v), t, x,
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
              + CL + ak_js())
