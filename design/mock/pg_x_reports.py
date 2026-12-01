# Reports, rebuilt (Dec 1) on the kit from the existing page's facts. Prefix xrp-.
# 1 split hero: the Monday report on a phone with floating chart cards (Invoices style)
# 2 dotted serif: the problem
# 3 blue wash: the Numbers screen in the app, real line chart, sources, what is stuck
# 4 scroll story: how it runs (sources converge, checked, written, scheduled, one thing named)
# 5 what changes: before/after rows
# 6 dark: every situation, each with a tiny drawing
# 7 you decide: the report settings panel
# 8 questions
AKNEW.add('reports')

_XRP_W = [9, 11, 10, 13, 12, 15, 12, 14]   # leads per week, sample
_XRP_B = [5, 6, 6, 8, 7, 9, 8, 9]          # jobs booked per week, sample


def _xrp_line(vals, vals2, w=520, h=170, cls=''):
    mx = 16.0
    def pts(v):
        return ' '.join('%.1f,%.1f' % (14 + k * (w - 28) / 7.0, h - 22 - (x / mx) * (h - 44)) for k, x in enumerate(v))
    grid = ''.join('<path class="g" d="M14 %.1f H%d"/>' % (h - 22 - f * (h - 44), w - 14) for f in (0, .25, .5, .75, 1))
    lab = ''.join('<text x="%.1f" y="%d">W%d</text>' % (14 + k * (w - 28) / 7.0, h - 4, k + 1) for k in range(8))
    a = pts(vals)
    area = 'M14,%d L%s L%d,%d Z' % (h - 22, a.replace(' ', ' L'), w - 14, h - 22)
    dots = ''.join('<circle cx="%s" cy="%s" r="3"/>' % tuple(p.split(',')) for p in a.split(' '))
    return ('<svg class="xrp-ln %s" viewBox="0 0 %d %d">%s<path class="ar" d="%s"/><polyline class="l1" pathLength="1" points="%s"/>'
            '<polyline class="l2" pathLength="1" points="%s"/><g class="dt">%s</g>%s</svg>' % (cls, w, h, grid, area, a, pts(vals2), dots, lab))


def _xrp_spark(v, c):
    mx, mn = max(v), min(v)
    pts = ' '.join('%.1f,%.1f' % (k * 120 / (len(v) - 1), 30 - (x - mn) * 26 / ((mx - mn) or 1)) for k, x in enumerate(v))
    return '<svg class="xrh-sp" viewBox="0 0 120 32"><polyline points="%s" style="stroke:%s"/></svg>' % (pts, c)


def _xrp_hero():
    k = [('Leads in', '14', '+2', 'g', [9, 11, 10, 13, 12, 15, 12, 14], '#266df1'), ('Jobs booked', '9', '+1', 'g', [5, 6, 6, 8, 7, 9, 8, 9], '#1a9f4f'),
         ('Quotes open', '6', '3 quiet', 'o', [4, 5, 7, 6, 5, 6, 7, 6], '#e8833a'), ('Money owed', '$14,600', '2 late', 'o', [9, 11, 12, 10, 13, 12, 15, 14.6], '#8b5cf6'),
         ('Needs you', '2', 'Today', 'r', [1, 3, 2, 2, 4, 1, 3, 2], '#e5484e')]
    kp = ''.join('<div class="xrh-k"><span>%s</span><b>%s</b><em class="%s">%s</em>%s</div>' % (a, b_, c, d, _xrp_spark(v, col)) for a, b_, d, c, v, col in k)
    rep = ('<div class="xrh xjz-anim"><div class="xrh-top"><div class="xrh-from">XMKX<div><b>Your Monday report</b><span>Week 47 &middot; sent 7:00 AM to Sam</span></div></div>'
           '<div class="xrh-via"><u class="on">Text</u><u>Email</u><u>App</u></div></div>'
           '<p class="xrh-lede">A good week. <span>14 leads came in, 9 jobs booked. Google brought the most. Three quotes have gone quiet, and one invoice is 30 days late.</span></p>'
           '<div class="xrh-ks">%s</div>'
           '<div class="xrh-bot"><div class="xrh-ch"><p>Leads in, last 8 weeks <span><i class="a"></i>Leads <i class="b"></i>Booked</span></p>%s</div>'
           '<div class="xrh-nd"><p>Two things need you</p><div class="xrh-n">%s<div><b>Quote asking about price</b><span>Priya S. &middot; sent 9 days ago</span></div><u>Reply</u></div>'
           '<div class="xrh-n">%s<div><b>Invoice 30 days past due</b><span>Elm Ave &middot; $613</span></div><u>Call</u></div>'
           '<div class="xrh-fx"><b>The one thing to fix</b><span>Answer price questions on the first call.</span></div></div></div>'
           '<p class="xrh-ex">Example business, sample data</p></div>'
           % (kp, _xrp_line(_XRP_W, _XRP_B, 560, 170), ak_ic('doc', 'o'), ak_ic('cash', 'r')))
    return ak_hero_center('Reports', 'Your numbers, every Monday.', 'One short report each week: leads in, jobs booked, quotes open, money owed and what needs you. Read it in two minutes.',
                          below=rep, cls='xrp-h2')


def _xrp_serif():
    return ('<section class="xrp-se"><div class="w xrp-sei"><p class="xrp-st">The numbers already exist, spread across your phone, your calendar and your books. '
            '<span>Nobody has time to pull them together, so decisions get made on feel.</span></p></div></section>')


def _xrp_app():
    k = [('Leads in', '14', '+2 on last week', 'g'), ('Jobs booked', '9', '+1 on last week', 'g'), ('Quotes open', '6', '3 with no answer', 'o'), ('Money owed', '$14,600', '2 past due', 'o'), ('Needs you', '2', 'Today', 'r')]
    kp = ''.join('<div class="xrp-k"><span>%s</span><b>%s</b><em class="%s">%s</em></div>' % (a, b, c, d) for a, b, d, c in k)
    st = ('<div class="xrp-st2"><p>What is stuck</p><div class="xrp-sr">%s<div><b>3 quotes with no answer</b><span>Oldest sent 9 days ago</span></div></div>'
          '<div class="xrp-sr">%s<div><b>2 invoices past due</b><span>One is 30 days late</span></div></div>'
          '<div class="xrp-fx"><b>The one thing to fix</b><span>Call back the quote asking about price.</span></div></div>' % (ak_ic('doc', 'o'), ak_ic('cash', 'r')))
    src = ('<div class="xrp-src"><p>Where leads came from <em>Last week</em></p>%s</div>'
           % mc_rows([('Google', '6', 90, 'b'), ('Referrals', '4', 60, 'g'), ('Facebook', '3', 45, 'p'), ('Angi', '1', 15, 'o')]))
    body = ('<div class="xrp-ab"><div class="xrp-ks">%s</div><div class="xrp-mid"><div class="xrp-cht"><p>The last eight weeks <span><i class="a"></i>Leads in <i class="b"></i>Jobs booked</span></p>%s</div>%s</div>%s</div>'
            % (kp, _xrp_line(_XRP_W, _XRP_B), src, st))
    win = aw('Numbers', 'Numbers &nbsp;/&nbsp; <b>This week</b>', body, aw_btn('Weekly') + aw_btn('Send report', True), frame='win')
    return ('<section class="xrp-aw"><div class="w">%s</div><div class="w xrp-awv xjz-anim">%s</div></section>'
            % (ak_h('The handful that matter.', 'Not forty charts.', cls='c'), win))


def _xrp_story():
    src = [('phone', 'b', 'Calls'), ('cal', 'p', 'Calendar'), ('cash', 'g', 'Invoices'), ('chart', 'o', 'Books')]
    s = ''.join('<div class="xrs-s s%d">%s<span>%s</span></div>' % (k, ak_ic(i, c), t) for k, (i, c, t) in enumerate(src))
    lines = ''.join('<path pathLength="1" d="M120 %d C 200 %d, 220 150, 290 150"/>' % (40 + k * 74, 40 + k * 74) for k in range(4))
    vis = ('<div class="xrs"><div class="xrs-ss">%s</div><svg class="xrs-ln" viewBox="0 0 300 300" preserveAspectRatio="none">%s</svg>'
           '<div class="xrs-r"><div class="xrs-rh"><b>Monday report</b><em class="xrs-ok">%s Totals match</em></div>'
           '<div class="xrs-w"><i></i><i></i><i class="s"></i></div><p class="xrs-tx">14 leads came in, 9 jobs booked. Google brought the most. Three quotes have gone quiet.</p>'
           '<div class="xrs-sc"><u class="on">Weekly</u><u>Monthly</u><u>Both</u><span>Monday 7:00 AM</span></div>'
           '<div class="xrs-fx"><b>The one thing to fix</b><span>Call back the quote asking about price.</span></div></div>'
           '<p class="xrs-ex">Example business, sample data</p></div>' % (s, lines, ak_ic('check', 'g')))
    return ak_story('How it runs.', 'From your tools to a page you read in two minutes.', [
        ('Numbers are pulled together', 'From your calls, calendar, invoices and books.'),
        ('They&rsquo;re checked', 'So the totals match.'),
        ('A short report is written', 'What happened, in plain words.'),
        ('It&rsquo;s sent on a schedule', 'Weekly, monthly, or both. To your phone, by text, email or the app.'),
        ('The one thing to fix is named', 'Not a wall of charts.')], vis, cls='xrp-so')


def _xrp_change():
    rows = [('You run the business on gut feel.', 'You run it on last week.'), ('You find out a source stopped working months later.', 'You see it the week it happens.'),
            ('Reports mean logging in.', 'The report comes to you.'), ('Surprises at tax time.', 'The whole year on one page.')]
    r = ''.join('<div class="xrp-cr"><span>%s</span><i>%s</i><b>%s</b></div>' % (a, ak_ic('arrow', 'b') if False else '&rarr;', b) for a, b in rows)
    return ('<section class="xrp-ch"><div class="w xrp-chi"><div>%s</div><div class="xrp-ct"><div class="xrp-cr xrp-chd"><span>Before</span><i></i><b>With reports</b></div>%s</div></div></section>'
            % (ak_h('You see the week', 'before it becomes the month.'), r))


def _xrp_dark():
    def spark(kind):
        if kind == 'down':
            return '<svg viewBox="0 0 80 28"><polyline points="2,6 20,9 38,8 56,18 78,22"/></svg>'
        if kind == 'up':
            return '<svg viewBox="0 0 80 28"><polyline class="g" points="2,22 20,18 38,19 56,9 78,4"/></svg>'
        if kind == 'bars':
            return '<svg viewBox="0 0 80 28">%s</svg>' % ''.join('<rect x="%d" y="%d" width="10" height="%d" rx="2"/>' % (4 + i * 15, 26 - h, h) for i, h in enumerate([8, 14, 10, 20, 24]))
        if kind == 'neg':
            return '<svg viewBox="0 0 80 28"><path d="M2 14 H78" class="z"/>%s</svg>' % ''.join('<rect class="%s" x="%d" y="%d" width="10" height="%d" rx="2"/>' % ('r' if i == 2 else '', 4 + i * 15, 14 - h if h > 0 else 14, abs(h)) for i, h in enumerate([8, 6, -9, 10, 7]))
        if kind == 'dots':
            return '<svg viewBox="0 0 80 28">%s</svg>' % ''.join('<circle cx="%d" cy="%d" r="3"/>' % (6 + i * 11, 8 + (i % 3) * 6) for i in range(7))
        if kind == 'year':
            return '<svg viewBox="0 0 80 28">%s</svg>' % ''.join('<rect x="%d" y="%d" width="4.5" height="%d" rx="1"/>' % (2 + i * 6.5, 26 - h, h) for i, h in enumerate([6, 8, 12, 16, 20, 22, 24, 22, 18, 14, 10, 8]))
        return '<svg viewBox="0 0 80 28"><circle cx="40" cy="14" r="9" class="q"/><path d="M37 11 q3 -4 6 0 q0 3 -3 4 v2" class="qm"/></svg>'
    it = [('A week with fewer bookings', 'You see where the leads dropped off.', 'down'), ('A job type that loses money', 'Shown, with by how much.', 'neg'),
          ('Unpaid invoices building up', 'Called out with names and amounts.', 'bars'), ('Calls going unanswered', 'Counted, with the times they happen.', 'dots'),
          ('A best month', 'What made it, so you can repeat it.', 'up'), ('Ad spend', 'What each source brought in, if you run ads.', 'bars'),
          ('A question about a number', 'Answered from the data behind it.', 'q'), ('Year end', 'The whole year on one page.', 'year')]
    c = ''.join('<div class="xrp-dc">%s<b>%s</b><p>%s</p></div>' % (spark(k), a, b) for a, b, k in it)
    return ('<section class="xrp-d"><div class="w xrp-di"><p class="xrp-dk">Every situation</p><h2>What it does when things are not simple.</h2>'
            '<div class="xrp-dg">%s</div></div></section>' % c)


def _xrp_decide():
    tg = lambda on: '<i class="xrp-tg%s"></i>' % (' on' if on else '')
    panel = ('<div class="xrp-set"><div class="xrp-sh"><b>Report settings</b><span class="ak-chip g">Live</span></div>'
             '<div class="xrp-sl"><span>Numbers in it</span><div class="xrp-chips"><u class="on">Leads</u><u class="on">Booked</u><u class="on">Quotes</u><u class="on">Owed</u><u>Reviews</u><u>Ad spend</u></div></div>'
             '<div class="xrp-sl"><span>How often</span><div class="xrp-seg"><u class="on">Weekly</u><u>Monthly</u><u>Both</u></div></div>'
             '<div class="xrp-sl"><span>Who gets it</span><div class="xrp-ppl">%s%s<em>+ Add your accountant</em></div></div>'
             '<div class="xrp-sl"><span>What counts as a problem</span><em class="xrp-v">Invoice 14+ days late</em></div>'
             '<div class="xrp-sl"><span>Send by</span><div class="xrp-sw"><label>%s Text</label><label>%s Email</label><label>%s The app</label></div></div>'
             '<p class="xrp-sn">Change any of these by sending us a text. Most changes are live the same day.</p></div>'
             % (aw_av('Sam W.', 0), aw_av('Office', 2), tg(1), tg(1), tg(0)))
    need = [('What we need from you', ['The tools you already use: phone, calendar, invoices and books', 'Which numbers matter to you', 'Who should see what']),
            ('What we take care of', ['Connecting it during setup', 'Keeping it to your own information', 'Adjusting it as you use it'])]
    nd = ''.join('<div class="xrp-nd%s"><b>%s</b>%s</div>' % (' k' if k else '', t, ''.join('<p>%s</p>' % x for x in xs)) for k, (t, xs) in enumerate(need))
    return ('<section class="xrp-dec"><div class="w xrp-deci"><div>%s<div class="xrp-nds">%s</div></div>%s</div></section>'
            % (ak_h('You make the calls.', 'It follows them.'), nd, panel))


REPORTS = (_xrp_hero() + _xrp_serif() + _xrp_app() + _xrp_story() + _xrp_change() + _xrp_dark() + _xrp_decide()
           + ak_faq('Questions about reports.', [
               ('Do I need to look at dashboards?', 'No. You get a short message with what matters.'),
               ('Can I pick what is in it?', 'Yes. We start from the standard set and change it to suit you.'),
               ('Where do the numbers come from?', 'Your own tools: phone, calendar, invoices and books, connected during setup.'),
               ('Can my accountant get it?', 'Yes, if you add them.'),
               ('What if the numbers look wrong?', 'Ask, and you&rsquo;ll be shown exactly where they came from.'),
               ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.')])
           + CL + ak_js()
           + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.25});document.querySelectorAll(".xrp-awv,.xrh").forEach(function(e){io.observe(e)})})();</script>').replace('XMKX', '<span class="xrh-lg">%s</span>' % _MK)
