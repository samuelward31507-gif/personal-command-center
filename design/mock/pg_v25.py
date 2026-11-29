# Reviews, levelled up. Keeps the approved pieces (the search ranking, the curve transition, the black month) and adds:
# a desktop hero that plays (job marked done, ask sent, review in, the count ticks), a sourced why-it-matters drawing
# (reviews go stale: a year of reviews with the last three months lit), the grey build-up drawing, before/after and an end.
# Prefix: rq. Section shells reuse the bq shells.

_SRC['blr'] = ('BrightLocal, Local Consumer Review Survey 2026', 'https://www.brightlocal.com/learn/local-consumer-review-survey')


def _rq_stars(n=5, cls=''):
    return '<span class="rq-s %s">%s</span>' % (cls, ''.join('<i></i>' for _ in range(n)))


def _rq_hero():
    jobs = [('Customer A', 'Full install', 'Reviewed', 'p'), ('Customer B', 'Repair', 'In progress', 'w'), ('Customer C', 'Replacement', 'Tomorrow', ''), ('Customer D', 'Install', 'Thu', '')]
    rows = ''.join('<div class="ix-j%s"><div><b>%s</b><span>%s</span></div><em>%s</em></div>' % (' ix-on' if c == 'w' else '', a, b, t) for a, b, t, c in jobs)
    revs = ''.join('<div class="rq-rv"><div class="rq-rh"><b>%s</b>%s<span>%s</span></div><i></i><i></i></div>' % (n, _rq_stars(), w) for n, w in (('Customer A', '2 days ago'), ('Customer E', 'Last week')))
    win = ('<div class="zz-win rq-w" id="rqw"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><em>After the job</em><u>%s</u></div>'
           '<div class="rq-g"><div class="ix-l"><p class="et-l">Jobs this week</p>%s'
           '<div class="rq-ask x2"><p class="et-l">Sent to Customer B &middot; 4:12 PM</p><p class="bq-m you">Thanks for having us today. Would you mind leaving a quick review? It takes a minute.</p><span class="rq-btn">Leave a review</span></div></div>'
           '<div class="rq-p"><div class="rq-ph"><div><p class="et-l">Your Google profile</p><h3>Example Services</h3></div><div class="rq-sc"><b>4.9</b>%s<span><em class="rq-n0">19</em><em class="rq-n1">20</em> reviews</span></div></div>'
           '<div class="rq-new x4"><div class="rq-rh"><b>Customer B</b>%s<span>Just now</span></div><i></i><i></i><em class="rq-tag">New</em></div>%s'
           '<div class="rq-mo"><span>This month</span><b><em class="rq-n0">5</em><em class="rq-n1">6</em> new reviews</b><span>from 6 finished jobs</span></div></div></div></div>'
           % (_MK, _EX, rows, _rq_stars(5, 'big'), _rq_stars(), revs))
    js = ('<script>(function(){var w=document.getElementById("rqw");if(!w)return;var S=[1500,1600,1700,1600,4200],k=0;'
          'if(matchMedia("(prefers-reduced-motion: reduce)").matches){w.className+=" o1 o2 o3 o4";return}'
          'function n(){w.className=w.className.replace(/ ?o\\d/g,"");for(var i=1;i<=k;i++)w.className+=" o"+i;var t=S[k];k=(k+1)%5;setTimeout(n,t)}setTimeout(n,600)})()</script>')
    return ('<section class="bq-hs rq-hs"><div class="w bq-ht"><a class="hm-p" href="/free-audit">After the job<i></i></a><h1>More five-star reviews,<br>every week.</h1>'
            '<div class="bq-hr"><p>Every finished job gets asked for a review, at the right moment, in your words. Your name keeps showing up fresh where people look.</p><div class="cta">%s%s</div></div></div>'
            '<div class="w bq-hw">%s</div>%s</section>' % (BOOK, AUDITLINK, win, js))


def _rq_why():
    pr = random.Random(3)
    X = lambda m: 180 + m / 12.0 * 800
    some = [pr.uniform(0, 12) for _ in range(7)]
    every = [m + pr.uniform(-.15, .15) for m in [i * 12 / 34.0 + .1 for i in range(34)]]
    o = ['<rect class="rq-win" x="%.0f" y="40" width="%.0f" height="230" rx="8"/>' % (X(9), X(12) - X(9)),
         '<text class="rq-wl" x="%.0f" y="30" text-anchor="middle">WHAT 74%% OF PEOPLE LOOK AT</text>' % ((X(9) + X(12)) / 2)]
    for m, lab in enumerate(['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']):
        o.append('<text class="bq-tl" x="%.0f" y="296" text-anchor="middle">%s</text>' % (X(m + .5), lab))
    o.append('<line class="bq-ax" x1="180" x2="980" y1="276" y2="276"/>')
    o.append('<text class="bq-ln" x="0" y="114">Asked sometimes</text><line class="bq-lane" x1="180" x2="980" y1="110" y2="110"/>')
    o.append('<text class="bq-ln" x="0" y="204">Asked every time</text><line class="bq-lane" x1="180" x2="980" y1="200" y2="200"/>')
    o += ['<circle class="rq-d %s" cx="%.0f" cy="110" r="6" style="--k:%d"/>' % ('in' if m >= 9 else '', X(m), k) for k, m in enumerate(sorted(some))]
    o += ['<circle class="rq-d b %s" cx="%.0f" cy="200" r="6" style="--k:%d"/>' % ('in' if m >= 9 else '', X(m), k) for k, m in enumerate(sorted(every))]
    n1, n2 = sum(1 for m in some if m >= 9), sum(1 for m in every if m >= 9)
    o.append('<text class="rq-ct" x="996" y="116">%d recent</text><text class="rq-ct b" x="996" y="206">%d recent</text>' % (n1, n2))
    svg = '<svg class="rq-ws" viewBox="0 10 1100 300" role="img" aria-label="A year of reviews. Asked sometimes: %d in the last three months. Asked every time: %d.">%s</svg>' % (n1, n2, ''.join(o))
    facts = [('97%', 'of consumers read reviews for local businesses.'), ('74%', 'look for reviews written in the last three months.'), ('47%', 'won&rsquo;t use a business with fewer than 20 reviews.')]
    return ('<section class="bq-wy rq-wy"><div class="w bq-wi"><div class="bq-wh"><p class="fu-lab">Why it matters</p><h2>Reviews go stale. <em>People check the date.</em></h2>'
            '<p>In BrightLocal&rsquo;s 2026 survey, 74%% of people looked for reviews from the last three months, and 47%% wouldn&rsquo;t use a business with fewer than 20. A good year of work doesn&rsquo;t count if nobody asked recently.</p></div>'
            '<div class="rq-wv" data-in=".08">%s<p class="figc"><span>fig. 02</span><b>[A year of reviews]</b>Each dot is a review. The same work, asked two ways. Example business, sample data.</p></div>'
            '<div class="rq-f3">%s</div><a class="rq-src" href="%s" rel="nofollow noopener" target="_blank">%s</a></div></section>'
            % (svg, ''.join('<div><b>%s</b><p>%s</p></div>' % x for x in facts), _SRC['blr'][1], _SRC['blr'][0]))


def _rq_draw():
    lay = {0: [], 1: [], 2: [], 3: [], 4: []}
    lay[0] += ['<rect class="gl-c" x="50" y="130" width="150" height="96" rx="14"/><circle class="gl-g" cx="78" cy="160" r="10"/><path class="gl-k" d="M73 160 l4 4 l7 -8"/>',
               '<rect class="gl-f" x="98" y="154" width="84" height="8" rx="4"/><rect class="gl-a" x="66" y="186" width="118" height="22" rx="11"/>', '<text class="kn" x="50" y="118">JOB MARKED DONE</text>']
    lay[1] += ['<path class="gl-l" d="M200 178 H260"/><circle class="gl-a" cx="300" cy="178" r="34"/><path class="gl-a" d="M300 158 V178 L314 188"/>',
               '<text class="kn" x="300" y="130" text-anchor="middle">A SHORT WAIT</text><text class="kn" x="300" y="236" text-anchor="middle">THE SAME EVENING</text>']
    lay[2] += ['<path class="gl-l" d="M334 178 H380"/><rect class="gl-c" x="380" y="120" width="150" height="116" rx="14"/><rect class="gl-a" x="394" y="138" width="110" height="34" rx="12"/>',
               '<rect class="gl-f" x="406" y="150" width="70" height="6" rx="3"/><rect class="gl-g" x="420" y="190" width="96" height="24" rx="12"/>', '<text class="kn" x="380" y="108">ONE TEXT, ONE LINK</text>']
    stars = ''.join('<path class="gl-g" d="m%d 166 4 8 9 1 -6 6 1 9 -8 -4 -8 4 1 -9 -6 -6 9 -1 z"/>' % x for x in (602, 626, 650, 674, 698))
    lay[3] += ['<path class="gl-l" d="M530 178 H580"/><rect class="gl-c" x="580" y="140" width="150" height="80" rx="14"/>' + stars + '<rect class="gl-f" x="596" y="196" width="100" height="6" rx="3"/>',
               '<text class="kn" x="580" y="128">HAPPY: STRAIGHT TO YOUR PROFILE</text>']
    lay[4] += ['<path class="gl-l" d="M455 236 V280 H580"/><rect class="gl-c" x="580" y="256" width="150" height="56" rx="14"/><circle class="gl-a" cx="602" cy="284" r="9"/><rect class="gl-f" x="620" y="280" width="90" height="7" rx="3.5"/>',
               '<text class="kn" x="580" y="332">UNHAPPY: TO YOU FIRST</text>']
    layers = ''.join('<g class="kL k%d">%s</g>' % (k, ''.join(v)) for k, v in lay.items())
    svg = '<svg viewBox="40 70 720 280" aria-hidden="true">%s</svg>' % layers
    steps = [('The job is marked done', 'In your app or your job software.'),
             ('It waits a little', 'Long enough for them to see the result, the same evening.'),
             ('One short text', 'From the business, in your words, with one link.'),
             ('Happy goes straight to your profile', 'Right to the review page, one tap.'),
             ('Unhappy comes to you first', 'You hear about it before it&rsquo;s public, and can fix it.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('How a review gets asked for', 'At the right moment, every time.', txt, svg, 'fig. 03', '[One ask]', 'Each step adds one piece. Example business.').replace('<section class="zk">', '<section class="zk bq-zk">', 1)


def _rq_change():
    rows = [('Jobs asked for a review', '5 of 34', 'when someone remembered', '34 of 34', 'every finished job'),
            ('New reviews a month', '3', 'and the newest is from March', '20', 'and the newest is from yesterday'),
            ('Bad experiences found out about', 'Online', 'after it&rsquo;s public', 'First', 'before anyone else sees it')]
    r = ''.join('<div class="dbf-r"><p class="dbf-l">%s</p><div class="dbf-b"><b>%s</b><span>%s</span></div><i aria-hidden="true"></i><div class="dbf-a"><b>%s</b><span>%s</span></div></div>' % x for x in rows)
    return ('<section class="dbf rq-x"><div class="w dbf-i"><div class="dbf-h"><p class="fu-lab">What changes for you</p><h2>Your name, fresh. <em>Without asking anyone yourself.</em></h2></div>'
            '<div class="dbf-t" data-in=".1"><div class="dbf-hd"><span></span><span>Before</span><i></i><span>Asked every time</span></div>%s</div>'
            '<p class="dbf-x">One example month at an example business, sample data. Your audit works out your own numbers.</p></div></section>' % r)


def _rq_end():
    steps = [('Your profile and your jobs', 'Where your reviews live, and the app or software that marks jobs done.'),
             ('Your words and your timing', 'How the ask sounds and how long after the job it goes.'),
             ('Live, and watched', 'We read the first month of asks and replies with you.')]
    qs = [('Is it allowed to ask only happy customers?', 'Everyone gets asked the same way. Anyone unhappy can also tell you directly first, which is where you want to hear it.'),
          ('Does it work on other sites?', 'Yes. Your Google profile first, and any other site you choose.'),
          ('What about bad reviews already up?', 'You see them in one place, with a reply drafted in your words for you to send.'),
          ('How many reviews will I get?', 'That depends on how many jobs you finish. Every one gets asked.'),
          ('What does the audit cost?', 'Nothing. It&rsquo;s free, and you keep the plan whether or not you work with us.')]
    return ('<section class="bq-e rq-e"><div class="w bq-ei"><div class="bq-ea"><p class="fu-lab">Getting set up</p><h2>Three steps. You only do the first.</h2><ol>%s</ol></div>'
            '<div class="bq-eq"><p class="fu-lab">Questions</p>%s</div></div></section>'
            % (''.join('<li><span>0%d</span><b>%s</b><p>%s</p></li>' % (k + 1, a, b) for k, (a, b) in enumerate(steps)),
               ''.join('<details><summary>%s</summary><p>%s</p></details>' % (a, b) for a, b in qs)))


REVIEWS = (_rq_hero() + RVACD + _rq_why() + RVCURVE + RVMONTH + _rq_draw() + _rq_change() + _rq_end() + CL + _zs_script())
