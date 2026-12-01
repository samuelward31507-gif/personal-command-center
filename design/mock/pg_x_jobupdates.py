# Job updates, laid out like Attio's Architecture page: serif headlines with a typing underscore, drifting dot fields,
# soft pastel bands, a story told in chapters with a tab bar pinned to the bottom, giant grey words that light up,
# a dark section with isometric layers stacked in 3D, and a perspective floor at the end. Prefix xj-.
AKNEW.add('job-updates')


def _xj_dots(n, seed, w=100, h=100, cls=''):
    pr = random.Random(seed)
    return '<div class="xj-dots %s" aria-hidden="true">%s</div>' % (cls, ''.join(
        '<i style="left:%.1f%%;top:%.1f%%;--dx:%dpx;--dy:%dpx;--t:%.1fs;--d:-%.1fs;--s:%dpx"></i>' % (pr.random() * w, pr.random() * h, pr.randint(-18, 18), pr.randint(-14, 14), 5 + pr.random() * 5, pr.random() * 6, pr.choice([3, 4, 4, 5, 6]))
        for _ in range(n)))


def _xj_route():
    # scattered dots that gather into the crew's route as you scroll, then a marker drives it to the customer's door
    pr = random.Random(3)
    dots = ''.join('<rect class="rd" data-x="%.0f" data-y="%.0f" width="%d" height="%d"/>' % (pr.uniform(300, 900), pr.uniform(40, 200), sz, sz) for sz in [pr.choice([4, 5, 6, 7]) for _ in range(34)])
    return ('<svg class="xj-rt" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
            '<path class="rp" d="M130 640 C 330 560, 470 720, 640 640 S 930 560, 1070 620"/>%s'
            '<g class="tk"><rect x="-9" y="-9" width="18" height="18"/><g class="xj-tl"><rect x="14" y="-30" width="152" height="22" rx="2"/><text x="90" y="-15">SAM &middot; 20 MIN AWAY</text></g></g>'
            '<g class="pn"><circle cx="1070" cy="620" r="7"/><circle class="h" cx="1070" cy="620" r="16"/><rect x="1004" y="572" width="132" height="22" rx="2"/><text x="1070" y="587">14 OAK ST</text></g></svg>' % dots)


def _xj_iso(u, v, cx, cy, a=150, b=86):
    return cx + (u - v) * a, cy + (u + v) * b - b


def _xj_stack():
    # three isometric planes, each a layer of the job: the crew taps, the job record, the customer's messages
    # top to bottom; it builds from the bottom up: the crew app first, then each layer drops on top
    layers = [('CUSTOMER', [(.35, .35, 'TEXT'), (.7, .7, 'INVOICE')]),
              ('JOB RECORD', [(.3, .5, 'PHOTOS'), (.75, .6, 'NOTES')]),
              ('CREW APP', [(.25, .3, 'ON THE WAY'), (.72, .35, 'ARRIVED'), (.5, .75, 'DONE')])]
    o = []
    cx = 300
    for li, (name, nodes) in enumerate(layers):
        cy = 120 + li * 150
        pts = [_xj_iso(u, v, cx, cy) for u, v in [(0, 0), (1, 0), (1, 1), (0, 1)]]
        g = ['<path class="pl" d="M%s Z"/>' % ' L'.join('%.1f %.1f' % p for p in pts)]
        for k in range(1, 6):
            p1, p2 = _xj_iso(k / 6.0, 0, cx, cy), _xj_iso(k / 6.0, 1, cx, cy)
            q1, q2 = _xj_iso(0, k / 6.0, cx, cy), _xj_iso(1, k / 6.0, cx, cy)
            g.append('<path class="gr" d="M%.1f %.1f L%.1f %.1f M%.1f %.1f L%.1f %.1f"/>' % (p1 + p2 + q1 + q2))
        for r in (0.18, 0.3):
            g.append('<ellipse class="rg" cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f"/>' % (_xj_iso(.5, .5, cx, cy) + (150 * r * 1.4, 86 * r * 1.4)))
        for ni, (u, v, lab) in enumerate(nodes):
            x, y = _xj_iso(u, v, cx, cy)
            d, h = .045, 18 + 8 * ((ni + li) % 3)
            P = [_xj_iso(u - d, v - d, cx, cy), _xj_iso(u + d, v - d, cx, cy), _xj_iso(u + d, v + d, cx, cy), _xj_iso(u - d, v + d, cx, cy)]
            U = lambda q: (q[0], q[1] - h)
            pp = lambda *q: ' '.join('%.1f,%.1f' % t for t in q)
            g.append('<polygon class="cl" points="%s"/><polygon class="cr" points="%s"/><polygon class="ct" points="%s"/>' % (pp(P[3], P[2], U(P[2]), U(P[3])), pp(P[2], P[1], U(P[1]), U(P[2])), pp(*map(U, P))))
            y -= h
            g.append('<g class="tg"><rect x="%.1f" y="%.1f" width="%.1f" height="16" rx="2"/><text x="%.1f" y="%.1f">%s</text></g>'
                     % (x - len(lab) * 3.4 - 6, y - 26, len(lab) * 6.8 + 12, x, y - 14.5, lab))
        lx, ly = _xj_iso(0, 1, cx, cy)
        g.append('<text class="ln" x="%.1f" y="%.1f">[%s]</text>' % (lx - 10, ly + 4, name))
        o.append('<g class="lb b%d"><g class="ly l%d">%s</g></g>' % (li, li, ''.join(g)))
    for u, v in [(.25, .3), (.5, .75), (.72, .35)]:
        x, y1 = _xj_iso(u, v, cx, 120); _, y2 = _xj_iso(u, v, cx, 420)
        o.append('<path class="cn" pathLength="1" d="M%.1f %.1f V%.1f"/>' % (x, y1, y2))
    return '<svg class="xj-iso" viewBox="0 0 600 640" aria-hidden="true">%s</svg>' % ''.join(o)


def _xj_floor():
    o = ''.join('<path d="M%.1f 0 L%d 200"/>' % (600 + (x - 600) * .18, x) for x in range(-600, 1801, 120))
    o += ''.join('<path d="M0 %.1f H1200"/>' % (200 * (k / 8.0) ** 1.8) for k in range(1, 9))
    sq = ''.join('<rect class="s" x="%d" y="%d" width="%d" height="%d"/>' % t for t in [(140, 150, 14, 14), (300, 110, 9, 9), (560, 40, 5, 5), (860, 110, 9, 9), (1030, 150, 14, 14), (600, 186, 10, 10)])
    return '<svg class="xj-floor" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">%s%s</svg>' % (o, sq)


def _xj_devs():
    # the crew's phone taps a status; the customer's phone gets the text. data-a on .xj-iso is 2,1,0 as the chapters pass
    btn = lambda k, t, ic: '<div class="xjd-b xjdk%d">%s<span>%s</span><em>Tap</em></div>' % (k, ak_ic(ic, 'b'), t)
    crew = ('<div class="xjd-ph xjd-cr"><div class="xjd-sb"><span>9:12</span><span>Crew app</span></div><div class="xjd-job"><p>Today &middot; 2 of 4</p><b>14 Oak St</b><span>Repair &middot; Jordan P.</span>'
            '<div class="xjd-map"><i class="r"></i><i class="t"></i><i class="h"></i></div></div>'
            + btn(0, 'On the way', 'truck') + btn(1, 'Arrived, starting', 'tool') + btn(2, 'Job done', 'check')
            + '<div class="xjd-cam">%s<span>3 photos added</span></div></div>' % ak_ic('cam', 'p'))
    m = lambda k, t, x, extra='': '<div class="xjd-m xjdm%d"><p>%s</p>%s<em>%s</em></div>' % (k, x, extra, t)
    cust = ('<div class="xjd-ph xjd-cu"><div class="xjd-sb"><span>9:12</span><span>Messages</span></div><div class="xjd-who"><i>C</i><b>Cinder Revenue</b></div>'
            + m(0, '9:12 AM', 'Hi Jordan, Sam is on the way. About 20 minutes.', '<div class="xjd-eta"><i></i><span>Sam &middot; 20 min away</span></div>')
            + m(1, '9:34 AM', 'Sam has arrived and is starting on the job now.')
            + m(2, '12:05 PM', 'All done. Photos of the finished work and your invoice are below.', '<div class="xjd-ph3"><i></i><i></i><i></i></div><div class="xjd-inv"><span>Invoice #2041</span><b>Pay $1,850</b></div>')
            + '<div class="xjd-rp">Great, thank you</div></div>')
    return '<div class="xj-iso xjd" data-a="2">%s<div class="xjd-arr"><i></i></div>%s<p class="xjd-ex">Example business, sample data</p></div>' % (crew, cust)



def _xju_prob():
    th = [('8:04', 'i', 'Hi, just checking you&rsquo;re still coming today?'), ('9:47', 'i', 'Any idea what time? I had to take the morning off.'), ('10:31', 'i', 'Hello?'), ('10:33', 'm', 'Missed call')]
    t = ''.join('<div class="xju-m %s"><span>%s</span><em>%s</em></div>' % (c, b, a) for a, c, b in th)
    return ('<section class="xj-s xju-prob" data-tab="0"><div class="w xju-pi"><div><p class="xju-k">The problem</p><h2>For years, the only update was the truck pulling up.</h2>'
            '<p>A window of &ldquo;sometime between 8 and 12&rdquo; means a morning off work, a dog shut in a room and a phone that never rings.</p>'
            '<p>So they call the office. Then they call again. Every one of those calls is someone in your business not doing their job.</p></div>'
            '<div class="xju-ph"><div class="xju-pt"><b>Office line</b><span>One customer, one morning</span></div>%s<p class="xju-ex">Example business, sample data</p></div></div></section>' % t)

def _xju_six():
    mm = [('On the way', 'Jordan is on the way. About 20 minutes out.', 'b'), ('Arrived', 'Jordan has arrived at 14 Oak St.', 'p'), ('Started', 'Work has started. We&rsquo;ll text when it&rsquo;s done.', 'o'),
          ('Photos', 'Here&rsquo;s how it&rsquo;s looking so far.', 'g'), ('Done', 'All done. Photos of the finished job attached.', 'b'), ('Paid', 'Thanks, your payment went through. Receipt attached.', 'g')]
    c = ''.join('<div class="xju-st %s"><i></i><p>%s</p><div class="xju-n"><b>Cinder Revenue</b><span>%s</span></div><u>Crew taps %s</u></div>' % (k, a, b, '&ldquo;%s&rdquo;' % a if a not in ('Photos', 'Paid') else ('the camera' if a == 'Photos' else 'nothing')) for a, b, k in mm)
    return ('<section class="xj-s xju-six" data-tab="1"><div class="w"><h2 class="ak-t">Six moments worth a message. <span>Each one goes out the second it happens.</span></h2>'
            '<div class="xju-rl">%s</div><p class="xju-ex c">Example business, sample data</p></div></section>' % c)

def _xj_page():
    words = ['On the way', 'Arrived', 'Started', 'Photos', 'Done', 'Paid']
    giant = ''.join('<span class="xj-gw" data-k="%d">%s<sup>[%02d]</sup></span>' % (k, w, k + 1) for k, w in enumerate(words))
    squares = ''
    for k, (lab, calls, sent) in enumerate([('NO UPDATES', 5, 0), ('ON THE WAY', 3, 1), ('+ ARRIVED', 2, 2), ('EVERY UPDATE', 0, 4)]):
        rows = ''.join('<i class="c">%s Where are you?</i>' % ak_ic('phone') for _ in range(calls)) + ''.join('<i class="s">%s Update sent</i>' % ak_ic('check') for _ in range(sent))
        squares += '<div class="xj-sq%s"><p>[%s]</p><div class="xj-log">%s</div><b>%d call%s</b></div>' % (' on' if k == 3 else '', lab, rows, calls, '' if calls == 1 else 's')
    chapters = [('On the way', '01', 'The crew taps &ldquo;on the way&rdquo; in the app. The customer gets a text with who&rsquo;s coming and roughly when.'),
                ('On site', '02', 'Arriving and starting are a tap each. Photos taken on the job attach themselves to the record.'),
                ('Done', '03', 'Marking it done sends the finished message, then the invoice, then a review ask. Nobody types a thing.')]
    ch = ''.join('<div class="xj-c" data-c="%d"><h3>%s<sup>[%s]</sup></h3><p>%s</p></div>' % (k, a, n, b) for k, (a, n, b) in enumerate(chapters))
    # an arrival window on a clock face: someone will be there between 8 and 12, the hand keeps sweeping
    A = lambda h: math.radians(h * 30 - 90)
    ticks = ''.join('<path d="M%.1f %.1f L%.1f %.1f"/>' % (200 + 170 * math.cos(A(t / 5.0)), 200 + 170 * math.sin(A(t / 5.0)), 200 + (156 if t % 5 == 0 else 163) * math.cos(A(t / 5.0)), 200 + (156 if t % 5 == 0 else 163) * math.sin(A(t / 5.0))) for t in range(60))
    arc = 'M%.1f %.1f A140 140 0 0 1 %.1f %.1f' % (200 + 140 * math.cos(A(8)), 200 + 140 * math.sin(A(8)), 200 + 140 * math.cos(A(12)), 200 + 140 * math.sin(A(12)))
    globe = ('<circle cx="200" cy="200" r="178"/><circle cx="200" cy="200" r="120" class="in"/>%s<path class="wn" d="%s"/>'
             '<text x="200" y="300">8:00 &ndash; 12:00</text><text class="q" x="200" y="322">SOMEONE WILL BE THERE</text><g class="hd"><path d="M200 200 V70"/><circle cx="200" cy="200" r="5"/></g>' % (ticks, arc))
    return (
        '<div class="xj">'
        '<section class="xj-s xj-hero"><div class="xj-hs"><div class="w xj-in">%s<h1 class="xj-serif">They always know where the job is<i class="xj-u">_</i></h1>'
        '<p class="xj-sub">Customers get a text when you&rsquo;re on the way, when the work starts and when it&rsquo;s done. Nobody in your office types a thing.</p>%s</div></div></section>'
        '<section class="xj-s xj-globe" data-tab="0"><div class="w xj-in"><svg class="xj-gl" viewBox="0 0 400 400" aria-hidden="true">%s</svg>'
        '<h2 class="xj-serif xj-mid">Most customers are left guessing<i class="xj-u">_</i></h2></div></section>'
        '%s%s'
        '<section class="xj-s xj-dark" data-tab="1"><div class="w xj-in xj-dk"><div class="xj-dl"><p class="xj-lab d">[HOW IT WORKS]</p><h2 class="xj-serif">Every update comes from what the crew already does.</h2>%s</div>'
        '<div class="xj-dr"><div class="xj-stk">%s</div></div></div></section>'
        '<section class="xj-s xj-fact" data-tab="2"><div class="w xj-in xj-cols"><h3 class="xj-serif">61%% of homeowners want an &ldquo;on my way&rdquo; text before the crew arrives.</h3>'
        '<div><p>In its 2020 survey, Housecall Pro asked homeowners what they want to hear from the businesses they hire. A heads-up before the crew arrives was one of the top answers. Below, an example morning: the more updates go out, the fewer calls come in.</p>'
        '<a href="%s" rel="nofollow noopener" target="_blank">Housecall Pro, 2020 homeowner survey</a></div></div><div class="w xj-in xj-sqs">%s</div></section>'
        '<section class="xj-s xj-end" data-tab="2"><div class="w xj-in"><h2 class="xj-serif">Every job, told as it happens<i class="xj-u">_</i></h2>%s</div>%s</section>'
        '<nav class="xj-tabs" aria-label="Story"><a href="#" data-t="0">STORY <em>[01]</em></a><a href="#" data-t="1">UPDATES <em>[02]</em></a><a href="#" data-t="2">RESULT <em>[03]</em></a></nav>'
        '</div>'
        % (_xj_route(), ak_cta(), globe, _xju_prob(), _xju_six(), ch, _xj_devs(), _SRC['hcp'][1], squares, ak_cta(), _xj_floor()))


def _xj_js():
    return ('<script>(function(){var R=document.querySelector(".xj");if(!R)return;var T=R.querySelectorAll(".xj-tabs a"),S=R.querySelectorAll("[data-tab]"),W=R.querySelectorAll(".xj-gw"),C=R.querySelectorAll(".xj-c"),st=R.querySelector(".xj-iso");'
            'var H=R.querySelector(".xj-hero"),rt=R.querySelector(".xj-rt"),rp=rt.querySelector(".rp"),L=rp.getTotalLength(),D=[].slice.call(rt.querySelectorAll(".rd")),tk=rt.querySelector(".tk"),pn=rt.querySelector(".pn");'
            'D.forEach(function(d,i){var q=rp.getPointAtLength(L*(i+.5)/D.length);d.tx=q.x;d.ty=q.y;d.sx=+d.dataset.x;d.sy=+d.dataset.y;d.w=+d.getAttribute("width")});'
            'var G=R.querySelector(".xj-globe"),B=R.querySelector(".xju-prob"),DK=R.querySelector(".xj-dark");'
            'T.forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();var t=R.querySelector("[data-tab=\\""+a.dataset.t+"\\"]");if(t)t.scrollIntoView({behavior:"smooth"})})});'
            'function cl(v){return v<0?0:v>1?1:v}function ez(v){return v<.5?2*v*v:1-Math.pow(-2*v+2,2)/2}'
            'function f(){var vh=innerHeight,m=vh*.5,t=-1;S.forEach(function(s){if(s.getBoundingClientRect().top<m)t=+s.dataset.tab});T.forEach(function(a){a.classList.toggle("on",+a.dataset.t==t)});'
            'var rb=R.getBoundingClientRect();R.classList.toggle("tb",rb.top<-vh*.5&&rb.bottom>vh*1.2);'
            # hero: gather the dots (first 45 percent), then drive the route
            'var hr=H.getBoundingClientRect(),p=cl(-hr.top/(hr.height-vh)),e=ez(cl(p/.45)),dr=cl((p-.42)/.5);'
            'D.forEach(function(d,i){var x=d.sx+(d.tx-d.sx)*e,y=d.sy+(d.ty-d.sy)*e;d.setAttribute("x",x-d.w/2);d.setAttribute("y",y-d.w/2);d.style.opacity=1-dr*.85*(d.tx<rp.getPointAtLength(L*dr).x?1:0)});'
            'rp.style.strokeDashoffset=1-e;var q=rp.getPointAtLength(L*dr);tk.setAttribute("transform","translate("+q.x+" "+q.y+")");tk.style.opacity=cl((p-.4)*10);'
            'tk.querySelector(".xj-tl").style.opacity=dr>.86?0:1;pn.classList.toggle("on",dr>.98);pn.querySelector("text").textContent=dr>.98?"ARRIVED \u00b7 14 OAK ST":"14 OAK ST";H.style.setProperty("--p",p);'
            # the band rises over the dial like a new page
            'if(B){var bt=B.getBoundingClientRect().top,c=cl(1-bt/vh);G.style.setProperty("--c",c);B.style.setProperty("--c",c)}'
            ''
            # the stack builds as you read the chapters
            'var dk=DK.getBoundingClientRect(),dp=cl((vh*.55-dk.top)/(dk.height*.62));if(st){st.style.setProperty("--b2",cl(dp*4.2));st.style.setProperty("--b1",cl(dp*4.2-1.3));st.style.setProperty("--b0",cl(dp*4.2-2.6));st.style.setProperty("--cn",cl(dp*4.2-2.9))}'
            'var a=0;C.forEach(function(c2,i){if(c2.getBoundingClientRect().top<vh*.55)a=i});C.forEach(function(c2,i){c2.classList.toggle("on",i==a)});if(st)st.setAttribute("data-a",2-a)}'
            'addEventListener("scroll",f,{passive:true});addEventListener("resize",f);f()})()</script>')


JOB_UPDATES = _xj_page() + CL + _xj_js()
