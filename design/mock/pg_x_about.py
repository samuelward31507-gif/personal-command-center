# About, rebuilt (Dec 1). Every fact is from the existing page: one founder, Colorado, works anywhere in the US, a few businesses at a time,
# audit first, custom builds, one app, month to month with 30 days' notice by text. No client counts, logos or results. Prefix xab-.
AKNEW.add('about')


def _xab_map():
    # the lower 48 drawn in dots; Colorado marked, lines reaching out to the rest of the country
    import math
    rows = ['......................................',
            '..xxxxxxxxxxxxxxxxxxxxxxxxx.......xxx..',
            '.xxxxxxxxxxxxxxxxxxxxxxxxxxxx...xxxxx..',
            '.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx..',
            'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx..',
            'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx...',
            '.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx...',
            '.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx....',
            '..xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx....',
            '...xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.....',
            '.....xxxxxxxxxxxxxxxxxxxxxxxxxxxx......',
            '.........xxxxxxxxxxxxxxxxx..xxxx.......',
            '.............xxxxxxxx.......xxx........',
            '..............xxxx...........xx........']
    dots = ''
    for r, row in enumerate(rows):
        for c, ch in enumerate(row):
            if ch == 'x':
                co = 10 <= c <= 13 and 5 <= r <= 7
                dots += '<circle cx="%d" cy="%d" r="%s"%s/>' % (14 + c * 16, 14 + r * 16, '3.4' if co else '2.6', ' class="co"' if co else '')
    hx, hy = 14 + 11.5 * 16, 14 + 6 * 16
    targets = [(60, 70), (110, 170), (380, 60), (540, 90), (500, 190), (300, 200)]
    lines = ''.join('<path pathLength="1" d="M%.0f %.0f Q %.0f %.0f %d %d"/>' % (hx, hy, (hx + x) / 2, min(hy, y) - 40, x, y) for x, y in targets)
    ends = ''.join('<circle class="t" cx="%d" cy="%d" r="4"/>' % (x, y) for x, y in targets)
    return ('<div class="xab-map xjz-anim"><svg viewBox="0 0 620 240" aria-hidden="true"><g class="d">%s</g><g class="l">%s</g>%s'
            '<circle class="hm" cx="%.0f" cy="%.0f" r="7"/><circle class="hr" cx="%.0f" cy="%.0f" r="16"/></svg>'
            '<div class="xab-mk" style="left:%.1f%%;top:%.1f%%"><b>Colorado</b><span>Where Cinder is based</span></div>'
            '<p class="xab-mc">Working with service businesses anywhere in the US.</p></div>'
            % (dots, lines, ends, hx, hy, hx, hy, hx / 6.2, hy / 2.4))


def _xab_hero():
    return ('<section class="xab-h"><div class="w xab-hi"><div class="xab-ht"><a class="hm-p" href="/free-audit">About<i></i></a>'
            '<h1>One founder.<br>A few clients at a time.</h1><p>Cinder Revenue Company audits service businesses, then fixes what&rsquo;s costing them jobs.</p>%s</div>'
            '<div class="xab-hv">%s</div></div></section>' % (ak_cta(), _xab_map()))


def _xab_quote():
    return ('<section class="xab-q"><div class="w xab-qi"><p class="xab-qt">&ldquo;I build and watch every client&rsquo;s system myself, and I only take on a few businesses at a time. '
            '<span>If it isn&rsquo;t a fit, I&rsquo;ll say so.&rdquo;</span></p><div class="xab-qa"><i>SW</i><div><b>Sam Ward</b><span>Founder, Colorado</span></div></div></div></section>')


def _xab_why():
    # leads come in fine; the jobs leak out after the phone rings
    leaks = [('Calls that go unanswered', 90), ('Estimates that never get booked', 260), ('Quotes nobody chases', 430)]
    lk = ''.join('<path class="lk" id="xabl%d" pathLength="1" d="M%d 120 C %d 170, %d 200, %d 250"/>' % (k, x, x, x + 10, x + 30) for k, (_, x) in enumerate(leaks))
    lk += ''.join('<circle class="fd" r="4"><animateMotion dur="3.2s" begin="%.1fs" repeatCount="indefinite" path="M10 120 H550"/></circle>' % (k * .64) for k in range(5))
    lk += ''.join('<circle class="fl" r="4"><animateMotion dur="2.4s" begin="%.1fs" repeatCount="indefinite"><mpath href="#xabl%d"/></animateMotion></circle>' % (k * .8 + .3, k) for k in range(3))
    lb = ''.join('<div class="xab-wl" style="left:%.1f%%"><i></i><b>%s</b></div>' % ((x + 30) / 5.6, t) for t, x in leaks)
    return ('<section class="xab-w"><div class="w xab-wi"><div class="xab-wt"><p class="xab-k">Why we exist</p><h2>Most service businesses already get enough leads.</h2>'
            '<p>The jobs are lost after the phone rings: calls that go unanswered, estimates that never get booked, quotes nobody chases.</p>'
            '<p>We start every engagement with a free audit. We walk your business from the first call to the review, show you where jobs slip and what each leak is worth, '
            'and you keep the plan whether or not you work with us.</p><p>If you do, we build only the fixes your business needs, and they all run in one app you can check from your phone.</p></div>'
            '<div class="xab-wv xjz-anim"><svg viewBox="0 0 560 300" aria-hidden="true"><rect class="pp" x="10" y="118" width="540" height="4" rx="2"/>%s'
            '<text x="10" y="100">Leads come in</text><text x="550" y="100" text-anchor="end">Jobs you keep</text></svg>%s'
            '<div class="xab-wn">%s<span>The audit finds each of these, and what it is worth to you.</span></div></div></div></section>'
            % (lk, lb, ak_ic('search', 'b')))


def _xab_flow():
    steps = [('search', 'b', 'Free audit', 'Fifteen minutes. Where your business loses jobs and hours.'),
             ('doc', 'p', 'Written plan', 'What we would build and why, in plain words. Yours to keep.'),
             ('tool', 'o', 'Built for you', 'Only the fixes your business needs, set up in one app.'),
             ('eye', 'g', 'Watched by me', 'I check every system myself, so problems get caught early.')]
    st = ''.join('<div class="xab-fs"><i>%s</i><b>%s</b><p>%s</p></div>' % (ak_ic(ic, c), a, b) for ic, c, a, b in steps)
    return ('<section class="xab-f"><div class="w">%s<div class="xab-fr">%s</div></div></section>'
            % (ak_h('How working together runs.', 'From the first call to a system that keeps running.', cls='c'), st))


def _xab_how():
    us = [('Scope', 'I scope it'), ('Build', 'I build it'), ('Set up', 'I set it up'), ('Watch', 'I watch it')]
    them = ['Sales rep', 'Account manager', 'Developer', 'Support desk']
    a = ''.join('<div class="xab-hn"><b>%s</b><span>%s</span></div>' % (x, y) for x, y in us)
    b = ''.join('<div class="xab-hx">%s</div>' % x for x in them)
    pts = [('The person you talk to builds it', 'I scope it, build it and set it up.'), ('I watch every system', 'I check each client&rsquo;s setup myself, so a problem gets caught before it costs you a job.'),
           ('A few businesses at a time', 'I cap how many I take on, so each one gets real attention.'), ('If it isn&rsquo;t a fit, I&rsquo;ll say so', 'The audit is free either way.')]
    pl = ''.join('<div class="xab-hp"><i>%02d</i><div><b>%s</b><p>%s</p></div></div>' % (k + 1, x, y) for k, (x, y) in enumerate(pts))
    return ('<section class="xab-d"><div class="w xab-di"><div class="xab-dt"><p class="xab-k">How I work</p><h2>The person you talk to builds it.</h2>'
            '<p class="xab-ds">No account managers and no handoffs.</p><div class="xab-hps">%s</div></div>'
            '<div class="xab-dv"><p class="xab-dl">With Cinder</p><div class="xab-one"><div class="xab-you"><i>You</i></div><div class="xab-ln"></div><div class="xab-sam"><i>SW</i><b>Sam</b></div><div class="xab-hns">%s</div></div>'
            '<p class="xab-dl n">The usual way</p><div class="xab-chain">%s</div><p class="xab-dn">Every handoff is somewhere a detail gets lost.</p></div></div></section>' % (pl, a, b))


def _xab_rules():
    r = [('search', 'b', 'Audit first.', 'We find what&rsquo;s costing you jobs before we build anything.'), ('tool', 'p', 'Only what you need.', 'Every build is custom to your business.'),
         ('phone', 'o', 'One app.', 'Everything we build runs in one place you can check from your phone.'), ('cal', 'g', 'No contract.', 'Month to month, cancel by text with 30 days&rsquo; notice.')]
    c = ''.join('<div class="xab-rc"><i>%s</i><b>%s</b><p>%s</p></div>' % (ak_ic(ic, col), a, b) for ic, col, a, b in r)
    return '<section class="xab-r"><div class="w"><div class="xab-rg">%s</div></div></section>' % c


def _xab_mail():
    return ('<section class="xab-m"><div class="w xab-mi"><p><b>Rather write?</b> Email Sam directly.</p>'
            '<a class="xab-mb" href="mailto:sam.cinderrevenue@gmail.com">%s<span>sam.cinderrevenue@gmail.com</span></a></div></section>' % ak_ic('mail', 'b'))


ABOUT = (_xab_hero() + _xab_quote() + _xab_why() + _xab_flow() + _xab_how() + _xab_rules() + _xab_mail() + CL + ak_js()
         + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.3});document.querySelectorAll(".xab-map,.xab-wv").forEach(function(e){io.observe(e)})})();</script>')
