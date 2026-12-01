# Our story, rebuilt (Dec 1) as an editorial long-read. Facts and sources from the existing page. Prefix xst-.
AKNEW.add('story')


def _xst_ch(n, t):
    return '<div class="xst-chp"><span>Chapter %s</span><i></i><b>%s</b></div>' % (n, t)


def _xst_hero():
    return ('<section class="xst-h"><div class="w xst-hi"><a class="hm-p" href="/free-audit">Our story<i></i></a><h1>The phone was<br>never the job.</h1>'
            '<p>Why service businesses lose work they already earned, and what we do about it.</p></div></section>')


def _xst_two():
    work = ('<div class="xst-j"><p class="xst-jl">Job one</p><h3>The work</h3><p>The work itself. The thing you are good at, and the reason customers call.</p>'
            '<svg class="xst-jv" viewBox="0 0 260 150"><path d="M30 120 H230"/><rect x="70" y="60" width="120" height="60" rx="6"/><path d="M70 60 L130 25 L190 60"/><rect x="115" y="85" width="30" height="35" rx="3"/></svg></div>')
    desk_items = ['Answering', 'Booking', 'Quoting', 'Chasing', 'Invoicing', 'Asking for the review']
    stack = ''.join('<u style="--i:%d">%s</u>' % (k, t) for k, t in enumerate(desk_items))
    desk = ('<div class="xst-j dk"><p class="xst-jl">Job two</p><h3>The desk</h3><p>None of it is the trade. All of it decides whether you get paid for the trade.</p>'
            '<div class="xst-stk xjz-anim">%s</div></div>' % stack)
    return ('<section class="xst-two"><div class="w">%s<h2 class="xst-big">A service business has always been two jobs. <span>Most shops only have someone for the first one.</span></h2>'
            '<div class="xst-js">%s%s</div></div></section>' % (_xst_ch('01', 'The story'), work, desk))


def _xst_fan():
    ch = ['Calls', 'Texts', 'Forms', 'Facebook', 'Google', 'Lead sites']
    lines = ''.join('<path pathLength="1" d="M110 160 C 240 160, 260 %d, 380 %d"/><rect class="xst-tg" x="384" y="%d" width="92" height="24" rx="7"/><text x="430" y="%d" text-anchor="middle">%s</text>'
                    % (30 + k * 52, 30 + k * 52, 18 + k * 52, 34 + k * 52, t) for k, t in enumerate(ch))
    tags = ''
    return ('<section class="xst-fan"><div class="w xst-fi"><div><h2 class="xst-big">Then the desk got bigger.</h2>'
            '<p class="xst-p">Leads used to come from one phone. Now they come from calls, texts, forms, Facebook, Google and lead sites, at any hour, and each one expects an answer in minutes.</p></div>'
            '<div class="xst-fv xjz-anim"><svg viewBox="0 0 480 320">%s<circle cx="110" cy="160" r="5"/></svg><div class="xst-one">One phone</div><div class="xst-tags">%s</div></div></div></section>' % (lines, tags))


def _xst_stats():
    st = [('78%', 'of people have taken their business elsewhere after a company didn&rsquo;t pick up.', 'CallRail, 2025'),
          ('21&times;', 'more likely to qualify a lead when you reach them within 5 minutes instead of 30.', 'MIT / InsideSales lead response study'),
          ('69%', 'of missed business calls never get a callback within 48 hours.', 'Quo, 16M+ calls, 2026')]
    c = ''.join('<div class="xst-s"><b>%s</b><p>%s</p><span>%s</span></div>' % x for x in st)
    return ('<section class="xst-st"><div class="w"><div class="xst-ss">%s</div><p class="xst-q2">And it all lands on someone who is on a job. '
            '<span>Leads don&rsquo;t wait for a good time. They come while you are on a job, at dinner, and after you have gone to bed.</span></p></div></section>' % c)


def _xst_five():
    import math
    pts = [('Speed', 'A reply while they still care, not tonight.'), ('Coverage', 'Nights, weekends, and every hour you are on a job.'),
           ('Memory', 'The quote from three weeks ago. The invoice from last month.'), ('Handoffs', 'Call to calendar to quote to invoice to review. Every step is a place to drop it.'),
           ('Time', 'Yours. There is only so much of it.')]
    cx, cy, R = 250, 250, 170
    xy = [(cx + R * math.cos(-math.pi / 2 + k * 2 * math.pi / 5), cy + R * math.sin(-math.pi / 2 + k * 2 * math.pi / 5)) for k in range(5)]
    poly = ' '.join('%.0f,%.0f' % p for p in xy)
    inner = ' '.join('%.0f,%.0f' % (cx + (x - cx) * .28, cy + (y - cy) * .28) for x, y in xy)
    spokes = ''.join('<path d="M%d %d L%.0f %.0f"/>' % (cx, cy, x, y) for x, y in xy)
    nodes = ''.join('<div class="xst-n" style="left:%.1f%%;top:%.1f%%"><b>%s</b><span>%s</span></div>' % (x / 5, y / 5, a, b) for (x, y), (a, b) in zip(xy, pts))
    return ('<section class="xst-fv2"><div class="w xst-5i"><div><h2 class="xst-big">Five things the desk needs <span>that a busy owner can&rsquo;t give it.</span></h2>'
            '<p class="xst-p">None of that is skilled work. All of it costs jobs.</p></div>'
            '<div class="xst-pent"><svg viewBox="0 0 500 500"><polygon class="o" points="%s"/><polygon class="i" points="%s"/>%s</svg>%s<div class="xst-ctr">Owner<br>on a job</div></div></div></section>'
            % (poly, inner, spokes, nodes))


def _xst_approach():
    steps = [('Find it first', 'We walk your business from the first call to the review and find where jobs and hours are going. It is free, and you keep the plan.'),
             ('Build only that', 'We build what the audit calls for and nothing else. No packages. Some businesses need two things, some need twelve.'),
             ('Then it runs', 'Everything runs in one app on your phone. We watch it, and you see what needs you today.')]
    s = ''.join('<div class="xst-a"><i>%d</i><b>%s</b><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    pr = ''.join('<div class="xst-pr"><b>%s</b><span>%s</span></div>' % x for x in [('No ads', 'Everything works on leads and customers you already have.'),
                                                                                     ('No packages', 'You get what your audit calls for.'), ('Nothing hidden', 'Every reply, booking and follow-up is in your app.')])
    return ('<section class="xst-ap"><div class="w">%s<h2 class="xst-big">The desk can run without a person now. <span>What it needs is someone to build it around how your business actually works. That is what we do.</span></h2>'
            '<div class="xst-as">%s</div></div></section>'
            '<section class="xst-qt"><div class="w xst-qti"><p>&ldquo;If it can be automated, it should be automated. <span>If it&rsquo;s a repetitive task, it should be automated.&rdquo;</span></p>'
            '<div class="xst-qa"><i>SW</i><div><b>Sam Ward</b><span>Founder, Cinder Revenue</span></div></div><div class="xst-prs">%s</div></div></section>' % (_xst_ch('02', 'The approach'), s, pr))


def _xst_builds():
    parts = [('Front desk', ['Answering', 'Phone agent', 'Website chat', 'Messages and DMs', 'Lead vetting', 'After hours'], 'b'),
             ('Calendar', ['Booking', 'Reminders', 'Scheduling and dispatch', 'Job updates'], 'p'), ('Quotes', ['Estimates', 'Proposals', 'Follow-up'], 'o'),
             ('Money', ['Invoices', 'Bookkeeping prep'], 'g'), ('After the job', ['Reviews', 'Review replies', 'Win-backs', 'Service reminders', 'Referrals', 'Email and text campaigns'], 'r'),
             ('Getting found', ['Websites', 'Local search', 'Job photos to posts'], 'b'), ('Team and office', ['Hiring', 'Team assistant', 'Field notes', 'Reports', 'Call review'], 'p'),
             ('Custom', ['Custom agents', 'Tool connections', 'Custom builds'], 'o')]
    c = ''.join('<div class="xst-bp %s" style="grid-column:span %d"><p><b>%s</b><em>%d</em></p><div>%s</div></div>'
                % (col, 2 if len(xs) >= 5 else 1, n, len(xs), ''.join('<u>%s</u>' % x for x in xs)) for n, xs, col in parts)
    return ('<section class="xst-bd"><div class="w">%s<h2 class="xst-big">32 builds, and room for yours. <span>The list is where we start, not where we stop. If your business has a job that eats your week and doesn&rsquo;t need a person, we can probably build it.</span></h2>'
            '<div class="xst-bg">%s<div class="xst-bp y"><p><b>Yours</b><em>+</em></p><div><u>Whatever eats your week</u></div></div></div>'
            '<a class="xst-all" href="/everything">See everything we build</a></div></section>' % (_xst_ch('03', 'The builds'), c))


STORY = (_xst_hero() + _xst_two() + _xst_fan() + _xst_stats() + _xst_five() + _xst_approach() + _xst_builds() + CL + ak_js()
         + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.3});document.querySelectorAll(".xst-stk,.xst-fv").forEach(function(e){io.observe(e)})})();</script>')
