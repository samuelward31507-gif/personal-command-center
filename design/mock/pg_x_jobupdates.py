# Job updates, laid out like Attio's Architecture page: serif headlines with a typing underscore, drifting dot fields,
# soft pastel bands, a story told in chapters with a tab bar pinned to the bottom, giant grey words that light up,
# a dark section with isometric layers stacked in 3D, and a perspective floor at the end. Prefix xj-.
AKNEW.add('job-updates')


def _xj_dots(n, seed, w=100, h=100, cls=''):
    pr = random.Random(seed)
    return '<div class="xj-dots %s" aria-hidden="true">%s</div>' % (cls, ''.join(
        '<i style="left:%.1f%%;top:%.1f%%;--dx:%dpx;--dy:%dpx;--t:%.1fs;--d:-%.1fs;--s:%dpx"></i>' % (pr.random() * w, pr.random() * h, pr.randint(-18, 18), pr.randint(-14, 14), 5 + pr.random() * 5, pr.random() * 6, pr.choice([3, 4, 4, 5, 6]))
        for _ in range(n)))


def _xj_iso(u, v, cx, cy, a=150, b=86):
    return cx + (u - v) * a, cy + (u + v) * b - b


def _xj_stack():
    # three isometric planes, each a layer of the job: the crew taps, the job record, the customer's messages
    layers = [('CREW APP', [(.25, .3, 'ON THE WAY'), (.72, .35, 'ARRIVED'), (.5, .75, 'DONE')]),
              ('JOB RECORD', [(.3, .5, 'PHOTOS'), (.75, .6, 'NOTES')]),
              ('CUSTOMER', [(.35, .35, 'TEXT'), (.7, .7, 'INVOICE')])]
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
        o.append('<g class="ly l%d">%s</g>' % (li, ''.join(g)))
    for u, v in [(.25, .3), (.5, .75), (.72, .35)]:
        x, y1 = _xj_iso(u, v, cx, 120); _, y2 = _xj_iso(u, v, cx, 420)
        o.append('<path class="cn" d="M%.1f %.1f V%.1f"/>' % (x, y1, y2))
    return '<svg class="xj-iso" viewBox="0 0 600 640" aria-hidden="true">%s</svg>' % ''.join(o)


def _xj_floor():
    o = ''.join('<path d="M%.1f 0 L%d 200"/>' % (600 + (x - 600) * .18, x) for x in range(-600, 1801, 120))
    o += ''.join('<path d="M0 %.1f H1200"/>' % (200 * (k / 8.0) ** 1.8) for k in range(1, 9))
    sq = ''.join('<rect class="s" x="%d" y="%d" width="%d" height="%d"/>' % t for t in [(140, 150, 14, 14), (300, 110, 9, 9), (560, 40, 5, 5), (860, 110, 9, 9), (1030, 150, 14, 14), (600, 186, 10, 10)])
    return '<svg class="xj-floor" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">%s%s</svg>' % (o, sq)


def _xj_page():
    words = ['On the way', 'Arrived', 'Started', 'Photos', 'Done', 'Paid']
    giant = ''.join('<span class="xj-gw" data-k="%d">%s<sup>[%02d]</sup></span>' % (k, w, k + 1) for k, w in enumerate(words))
    squares = ''
    for k, (lab, n) in enumerate([('JOB 1', 2), ('JOB 10', 4), ('JOB 100', 8), ('EVERY JOB', 0)]):
        if n:
            squares += '<div class="xj-sq"><p>[%s]</p><div class="xj-sg" style="--n:%d">%s</div></div>' % (lab, n, '<i></i>' * (n * n))
        else:
            squares += '<div class="xj-sq on"><p>[%s]</p><div class="xj-sc"></div></div>' % lab
    chapters = [('On the way', '01', 'The crew taps &ldquo;on the way&rdquo; in the app. The customer gets a text with who&rsquo;s coming and roughly when.'),
                ('On site', '02', 'Arriving and starting are a tap each. Photos taken on the job attach themselves to the record.'),
                ('Done', '03', 'Marking it done sends the finished message, then the invoice, then a review ask. Nobody types a thing.')]
    ch = ''.join('<div class="xj-c" data-c="%d"><h3>%s<sup>[%s]</sup></h3><p>%s</p></div>' % (k, a, n, b) for k, (a, n, b) in enumerate(chapters))
    globe = ''.join('<ellipse cx="200" cy="200" rx="%d" ry="180"/>' % rx for rx in (180, 140, 95, 45)) + ''.join('<ellipse cx="200" cy="200" rx="180" ry="%d"/>' % ry for ry in (140, 90, 40))
    return (
        '<div class="xj">'
        '<section class="xj-s xj-hero"><div class="w xj-in">%s<h1 class="xj-serif">They always know where the job is<i class="xj-u">_</i></h1>'
        '<p class="xj-sub">Customers get a text when you&rsquo;re on the way, when the work starts and when it&rsquo;s done. Nobody in your office types a thing.</p>%s</div></section>'
        '<section class="xj-s xj-globe" data-tab="0"><div class="w xj-in"><svg class="xj-gl" viewBox="0 0 400 400" aria-hidden="true">%s</svg>'
        '<h2 class="xj-serif xj-mid">Most customers are left guessing<i class="xj-u">_</i></h2></div></section>'
        '<section class="xj-s xj-band a" data-tab="0"><div class="w xj-in"><p class="xj-lab">[THE STORY]</p><h2 class="xj-serif">For years, the only update was<br>the truck pulling up.</h2></div></section>'
        '<section class="xj-s xj-two" data-tab="0"><div class="w xj-in xj-cols"><p class="xj-bul">The problem</p><div><p>A window of &ldquo;sometime between 8 and 12&rdquo; means a morning off work, a dog shut in a room and a phone that never rings.</p>'
        '<p>So they call the office. Then they call again. Every one of those calls is someone in your business not doing their job.</p>'
        '<h3 class="xj-serif">Nobody tells them anything. So they keep asking.</h3></div></div></section>'
        '<section class="xj-s xj-giant" data-tab="1"><div class="w xj-in"><p class="xj-bul">Six moments worth a message</p><div class="xj-gws">%s</div></div></section>'
        '<section class="xj-s xj-dark" data-tab="1"><div class="w xj-in xj-dk"><div class="xj-dl"><p class="xj-lab d">[HOW IT WORKS]</p><h2 class="xj-serif">Every update comes from what the crew already does.</h2>%s</div>'
        '<div class="xj-dr"><div class="xj-stk">%s</div></div></div></section>'
        '<section class="xj-s xj-band b" data-tab="2"><div class="w xj-in"><p class="xj-lab">[THE RESULT]</p><h2 class="xj-serif">Fewer &ldquo;where are you?&rdquo; calls.</h2></div></section>'
        '<section class="xj-s xj-fact" data-tab="2"><div class="w xj-in xj-cols"><h3 class="xj-serif">61%% of homeowners want an &ldquo;on my way&rdquo; text before the crew arrives.</h3>'
        '<div><p>Housecall Pro asked homeowners what they want to hear from the businesses they hire. A heads-up before the crew arrives was one of the top answers.</p>'
        '<a href="%s" rel="nofollow noopener" target="_blank">Housecall Pro, homeowner survey</a></div></div><div class="w xj-in xj-sqs">%s</div></section>'
        '<section class="xj-s xj-end" data-tab="2"><div class="w xj-in"><h2 class="xj-serif">Every job, told as it happens<i class="xj-u">_</i></h2>%s</div>%s</section>'
        '<nav class="xj-tabs" aria-label="Story"><a href="#" data-t="0">STORY <em>[01]</em></a><a href="#" data-t="1">UPDATES <em>[02]</em></a><a href="#" data-t="2">RESULT <em>[03]</em></a></nav>'
        '</div>'
        % (_xj_dots(26, 3, cls='hd'), ak_cta(), globe, giant, ch, _xj_stack(), _SRC['hcp'][1], squares, ak_cta(), _xj_floor()))


def _xj_js():
    return ('<script>(function(){var R=document.querySelector(".xj");if(!R)return;var T=R.querySelectorAll(".xj-tabs a"),S=R.querySelectorAll("[data-tab]"),W=R.querySelectorAll(".xj-gw"),C=R.querySelectorAll(".xj-c"),st=R.querySelector(".xj-iso");'
            'T.forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();var t=R.querySelector("[data-tab=\\""+a.dataset.t+"\\"]");if(t)t.scrollIntoView({behavior:"smooth"})})});'
            'function f(){var m=innerHeight*.5,t=-1;S.forEach(function(s){if(s.getBoundingClientRect().top<m)t=+s.dataset.tab});T.forEach(function(a){a.classList.toggle("on",+a.dataset.t==t)});'
            'var rb=R.getBoundingClientRect();R.classList.toggle("tb",rb.top<-innerHeight*.5&&rb.bottom>innerHeight*1.2);'
            'var g=R.querySelector(".xj-giant"),r=g.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.8-r.top)/(r.height*.7)));W.forEach(function(w,i){w.classList.toggle("on",p*W.length>i+.2)});'
            'var a=0;C.forEach(function(c,i){if(c.getBoundingClientRect().top<innerHeight*.55)a=i});C.forEach(function(c,i){c.classList.toggle("on",i==a)});if(st)st.setAttribute("data-a",a)}'
            'addEventListener("scroll",f,{passive:true});f()})()</script>')


JOB_UPDATES = _xj_page() + CL + _xj_js()
