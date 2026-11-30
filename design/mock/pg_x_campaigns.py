# Campaigns, rebuilt on the kit. Hero: the right people are picked by filters, a short message is typed and sent, replies come in. Second moment: a field of customers narrowed by filters, then replies light up. Prefix xcp-.
import random
AKNEW.add('campaigns')
_XCQ_PPL = [('Dana Reyes', 'Monument', 'Yearly service', 'Nov 2025', '$1,240'), ('Owen Brooks', 'Palmer Lake', 'Gate repair', 'Oct 2025', '$380'), ('Lena Kim', 'Monument', 'Yearly service', 'Nov 2025', '$1,180'),
            ('Chris Moore', 'Black Forest', 'Seasonal service', 'Sep 2025', '$2,100'), ('Priya Shah', 'Monument', 'Yearly service', 'Dec 2025', '$960'), ('Sam Torres', 'Woodmoor', 'Yearly service', 'Oct 2025', '$1,410'),
            ('Ava Lund', 'Palmer Lake', 'Post repair', 'Aug 2025', '$520'), ('Ben Hart', 'Monument', 'Yearly service', 'Nov 2025', '$1,050')]
def _xcp_hero():
    chips = ''.join('<u class="xcp-ch c%d">%s</u>' % (k, t) for k, t in enumerate(['Had service work', 'Within 10 miles', 'Last visit 1+ year ago']))
    ppl = ''.join('<span class="xch-p">%s%s</span>' % (aw_av(n, k), n.split()[0]) for k, (n, *_r) in enumerate(_XCQ_PPL[:6]))
    reps = ''.join('<div class="xcp-rp ak-h p%d">%s<div><b>%s</b><span>%s</span></div>%s</div>' % (k, aw_av(n, k), n, t, c) for k, (n, t, c) in enumerate(
        [('Dana Reyes', 'Tuesday works for me.', aw_chip('Booked', 'g')), ('Owen Brooks', 'Yes please, Thursday?', aw_chip('Booked', 'g')), ('Lena Kim', 'Can you do Wednesday morning?', aw_chip('Offered times', 'b'))]))
    left = ('<div class="xch-l"><p class="xcq-lb">Who it goes to</p><div class="xcp-chs">%s</div><p class="xcp-ct">Matches <b class="xcp-n">1,284</b> customers</p><div class="xch-pp">%s<span class="xch-more">+ more</span></div>'
            '<p class="xcq-lb">Message</p><div class="xcp-msg"><p class="xcp-tx"></p><em>Text, then email &middot; one reply to stop</em></div></div>' % (chips, ppl))
    right = ('<div class="xch-r"><div class="xcp-st"><div><b class="xcp-sent">0</b><span>Sent</span></div><div><b class="xcp-rn">0</b><span>Replies</span></div><div><b class="xcp-bk">0</b><span>Booked</span></div></div>'
             '<p class="xcq-lb">Replies</p><div class="xch-rs">%s<p class="xch-wt">Waiting for replies</p></div></div>' % reps)
    inner = aw('Campaigns', 'Campaigns <span>/</span> <b>Service due</b>', '<div class="xch-g">%s%s</div>' % (left, right), aw_btn('Preview') + '<u class="cxa-bt p xcp-go">Send</u>', frame='win')
    steps = [['wait', 500], ['add', '.c0', 'on', 300], ['text', '.xcp-n', '612', 400], ['add', '.c1', 'on', 300], ['text', '.xcp-n', '188', 400], ['add', '.c2', 'on', 300], ['text', '.xcp-n', '64', 600],
             ['type', '.xcp-tx', 'Hi Dana, it’s Cinder Revenue. Your yearly service is about due. We have Tue and Thu open next week. Reply with a day and we’ll hold it.', 16],
             ['move', '.xcp-go', 700], ['click', '.xcp-go'], ['text', '.xcp-go', 'Sent', 0], ['add', '.xcp-go', 'ok', 0], ['text', '.xcp-sent', '64', 700], ['add', '.xch-rs', 'go', 0],
             ['add', '.p0', 'on', 0], ['text', '.xcp-rn', '1', 700], ['add', '.p1', 'on', 0], ['text', '.xcp-rn', '2', 0], ['text', '.xcp-bk', '1', 700], ['add', '.p2', 'on', 0], ['text', '.xcp-rn', '3', 0], ['text', '.xcp-bk', '2', 3200]]
    return ak_play(inner, steps, cls='xcp-pl')
def _xcp_week():
    days = ['Mon 8', 'Tue 9', 'Wed 10', 'Thu 11', 'Fri 12']
    base = {0: [('Install', 'Pine Rd', 'b', 0, 3), ('Estimate', 'Elm Ave', 'p', 4, 1)], 1: [('Repair', 'Hill St', 'o', 4, 2)], 2: [('Repair', 'Cedar Ln', 'o', 1, 2)],
            3: [('Estimate', 'Ash St', 'p', 4, 1)], 4: [('Install', 'Lake Rd', 'b', 0, 4)]}
    add = {1: [('Dana R.', 1, 2)], 2: [('Lena K.', 4, 2)], 3: [('Owen B.', 0, 2), ('Chris M.', 2, 2)]}
    hrs = ''.join('<i style="top:%.2f%%">%s</i>' % (k * 100 / 6, h) for k, h in enumerate(['8 AM', '9', '10', '11', '12 PM', '1']))
    cols = ''
    for d, n in enumerate(days):
        blocks = ''.join('<i class="xcp-j %s" style="top:%.2f%%;height:%.2f%%">%s<span>%s</span></i>' % (c, s * 100 / 6, h * 100 / 6 - 1.6, t, a) for t, a, c, s, h in base.get(d, []))
        blocks += ''.join('<i class="xcp-j g xcp-nw w%d" style="top:%.2f%%;height:%.2f%%">%s<span>Service &middot; from campaign</span></i>' % (k % 2, s * 100 / 6, h * 100 / 6 - 1.6, t) for k, (t, s, h) in enumerate(add.get(d, [])))
        blocks += ''.join('<i class="xch-gap" style="top:%.2f%%;height:%.2f%%">Open</i>' % (s * 100 / 6, h * 100 / 6 - 1.6) for s, h in {1: [(1, 2)], 2: [(4, 2)], 3: [(0, 2), (2, 2)]}.get(d, []))
        cols += '<div class="xcp-d"><b>%s</b><div class="xcp-dc">%s</div></div>' % (n, blocks)
    tag = '<em class="xcp-tag"><i class="a">4 open slots</i><i class="b">64 customers picked</i><i class="c">Message sent</i><i class="d">Replies coming in</i><i class="e">Week full</i></em>'
    side = ('<div class="xch-ws"><p class="xcq-lb">This week</p><div class="xch-wn"><b class="xch-w1">4</b><b class="xch-w2">0</b><span>open slots</span></div>'
            '<p class="xcq-lb">Crew</p>%s<p class="xcq-lb">Show</p><p class="xch-lg"><i class="b"></i>Installs</p><p class="xch-lg"><i class="o"></i>Repairs</p><p class="xch-lg"><i class="p"></i>Estimates</p><p class="xch-lg"><i class="g"></i>From campaign</p></div>'
            % ''.join('<p class="xch-cr">%s%s</p>' % (aw_av(n, k + 1), n) for k, n in enumerate(['Mike T.', 'Jose R.'])))
    body = ('<div class="xch-wg">%s<div class="xcp-wk xch-wk"><div class="xcp-wh"><b>Dec 8 to 12</b>%s</div><div class="xch-cal"><div class="xch-hr">%s</div><div class="xcp-ds">%s</div></div></div></div>' % (side, tag, hrs, cols))
    return aw('Calendar', 'Calendar <span>/</span> <b>Week</b>', body, aw_btn('Today') + aw_btn('Week', True), frame='win')
def _xcp_dots():
    rnd = random.Random(11); dots = ''
    for k in range(240):
        a = rnd.random() < .6; b = a and rnd.random() < .66; c = b and rnd.random() < .66; r = c and rnd.random() < .22
        dots += '<i class="%s"></i>' % ' '.join(x for x, v in [('xcp-f1', not a), ('xcp-f2', a and not b), ('xcp-f3', b and not c), ('xcp-in', c), ('xcp-rp2', r)] if v)
    labels = ('<div class="xcp-dl"><span class="l0">All past customers</span><span class="l1">Had service work</span><span class="l2">Within 10 miles</span>'
              '<span class="l3">Last visit 2+ years ago</span><span class="l4">Message sent</span><span class="l5">Replies</span></div>')
    steps = [['wait', 900], ['add', '.xcp-df', 'xcp-q1', 1200], ['add', '.xcp-df', 'xcp-q2', 1200], ['add', '.xcp-df', 'xcp-q3', 1300], ['add', '.xcp-df', 'xcp-q4', 1300], ['add', '.xcp-df', 'xcp-q5', 3400]]
    return ak_play('<div class="xcp-df">%s<div class="xcp-dg">%s</div><p class="xcp-dn">Example business, sample data</p></div>' % (labels, dots), steps, cls='xcp-dp')
def _xcq_panel(kind):
    if kind == 'pick':
        flt = ('<div class="xcq-fb">%s%s%s<span class="xcq-ad">+ Filter</span><b class="xcq-cnt">64 of 1,284 customers</b></div>'
               % (aw_chip('Last service &middot; 11+ months', 'b'), aw_chip('Within 10 miles', 'b'), aw_chip('Not contacted this month', 'b')))
        head = '<div class="xcq-tr xcq-th"><i class="xcq-cb on"></i><span>Customer</span><span>Town</span><span>Last job</span><span>Last visit</span><span>Lifetime</span></div>'
        rows = ''.join('<div class="xcq-tr%s"><i class="xcq-cb on"></i><span class="xcq-nm">%s<b>%s</b></span><span>%s</span><span>%s</span><span>%s</span><span class="xcq-num">%s</span></div>'
                       % (' sel' if k == 0 else '', aw_av(n, k), n, t, j, v, m) for k, (n, t, j, v, m) in enumerate(_XCQ_PPL))
        bar = '<div class="xcq-sb"><b>64 selected</b><span>Saved as &ldquo;Service due&rdquo;</span>%s</div>' % aw_btn('Start campaign', True)
        return aw('Campaigns', 'Campaigns <span>/</span> <b>New campaign</b> <span>/</span> Audience', flt + '<div class="xcq-tb">%s%s</div>' % (head, rows) + bar, aw_btn('Save group'))
    if kind == 'write':
        ed = ('<div class="xcq-ed"><p class="xcq-lb">Text message</p><div class="xcq-ta">Hi <u>{first name}</u>, it&rsquo;s Cinder Revenue. It&rsquo;s been about a year since your <u>{last job}</u>. '
              'We have Tue and Thu open next week. Reply with a day and we&rsquo;ll hold it.</div><p class="xcq-mt"><span>148 characters &middot; 1 message</span><span>Reply STOP to opt out is added</span></p>'
              '<p class="xcq-lb">Email, if they don&rsquo;t reply in 2 days</p><div class="xcq-eml"><b>Subject</b><span>Your yearly service is due</span></div>'
              '<div class="xcq-tg"><span>Voice</span>%s%s%s</div></div>' % (aw_chip('Like you', 'b'), aw_chip('Shorter'), aw_chip('More formal')))
        ph = ('<div class="xcq-pv"><div class="xcq-mail"><div class="xcq-mh"><b>Cinder Revenue</b><span>to Dana Reyes</span><em>Your yearly service is due</em></div>'
              '<div class="xcq-mb"><p>Hi Dana,</p><p>It&rsquo;s been about a year since your yearly service. We have two openings next week, Tuesday and Thursday.</p><p>Reply with a day and we&rsquo;ll hold it for you.</p><u>Reply with a day</u><p class="xcq-sig">Cinder Revenue &middot; Unsubscribe</p></div></div>'
              '<p class="xcq-pn">Preview as <b>Dana Reyes</b> &middot; 1 of 64</p></div>')
        return aw('Campaigns', 'Campaigns <span>/</span> <b>Service due</b> <span>/</span> Message', '<div class="xcq-wg">%s%s</div>' % (ed, ph), aw_btn('Send test to me') + aw_btn('Next', True))
    if kind == 'approve':
        stats = ''.join('<div><b>%s</b><span>%s</span></div>' % x for x in [('64', 'Will get it'), ('3', 'Opted out, skipped'), ('2', 'Contacted this month, skipped'), ('Tue 9:00', 'Sends, your time')])
        tl = ''.join('<li class="%s"><i></i><div><b>%s</b><span>%s</span></div></li>' % x for x in [
            ('d', 'Text to 64 customers', 'Tuesday 9:00 AM, spread over 20 minutes'), ('', 'Email to anyone who hasn&rsquo;t replied', 'Thursday 9:00 AM'), ('', 'Replies go to Inbox', 'Offered your open times, booked onto Calendar')])
        body = ('<div class="xcq-rv"><div class="xcq-sx">%s</div><div class="xcq-rg"><div><p class="xcq-lb">What happens</p><ul class="xcq-tl">%s</ul></div>'
                '<div class="xcq-ok"><p class="xcq-lb">Checks</p>%s</div></div><p class="xcq-lb xcq-wl">Who gets it</p><div class="xcq-rc">%s<span class="xcq-mo">+ 59 more</span></div></div>'
                % (stats, tl, ''.join('<p><i></i>%s</p>' % t for t in ['Everyone has a valid mobile number', 'Nobody gets it twice', 'Quiet hours respected', 'Opt-out line included']),
                   ''.join('<span>%s%s</span>' % (aw_av(n, k), n) for k, (n, *_r) in enumerate(_XCQ_PPL[:5]))))
        return aw('Campaigns', 'Campaigns <span>/</span> <b>Service due</b> <span>/</span> Review', body, aw_btn('Back') + aw_btn('Approve and schedule', True))
    convs = [('Dana Reyes', 'Tuesday works for me.', '9:14', aw_chip('Booked', 'g')), ('Owen Brooks', 'Yes please, Thursday?', '9:22', aw_chip('Booked', 'g')),
             ('Lena Kim', 'How much is it this year?', '9:31', aw_chip('Your turn', 'o')), ('Sam Torres', 'We moved, sorry.', '9:40', aw_chip('Removed')), ('Ben Hart', 'Next month is better', '10:02', aw_chip('Follow up Dec', 'p'))]
    lst = ''.join('<div class="xcq-cv%s">%s<div class="xcq-cm"><b>%s</b><span>%s</span></div><div class="xcq-cr"><em>%s</em>%s</div></div>' % (' on' if k == 0 else '', aw_av(n, k), n, t, tm, c) for k, (n, t, tm, c) in enumerate(convs))
    th = ('<div class="xcq-th2"><div class="xcq-thh">%s<b>Dana Reyes</b>%s</div><div class="xcq-ms">'
          '<p class="o">Hi Dana, it&rsquo;s Cinder Revenue. It&rsquo;s been about a year since your yearly service. We have Tue and Thu open next week. Reply with a day and we&rsquo;ll hold it.</p>'
          '<p class="i">Tuesday works for me.</p><p class="o">Great. Tuesday at 10:00 AM or 1:30 PM?</p><p class="i">10 is perfect</p>'
          '<div class="xcq-ev">%s<div><b>Booked &middot; Tue 10:00 AM</b><span>Yearly service &middot; 18 Ridge Rd, Monument</span></div></div></div></div>' % (aw_av('Dana Reyes', 0), aw_chip('Service due', 'b'), ak_ic('cal', 'g')))
    return aw('Inbox', 'Inbox <span>/</span> <b>Campaign: Service due</b>', '<div class="xcq-ib"><div class="xcq-ls">%s</div>%s</div>' % (lst, th), aw_btn('All replies'), badge=('Inbox', '3'))
def _xcq_week():
    steps = [['wait', 900], ['add', '.xcq-wk', 'sk1', 1300], ['add', '.xcq-wk', 'sk2', 1300], ['add', '.xcq-wk', 'sk3', 1500], ['add', '.xcq-wk', 'sk4', 3600]]
    return ak_play('<div class="xcq-wk">%s</div>' % _xcp_week(), steps, cls='xcq-wp')
def _xcx_stat():
    bars = ''.join('<div class="xcx-br"><div class="xcx-bh"><b class="%s">%s</b><span>%s</span></div><div class="xcx-bt"><i class="%s" style="width:%s"></i></div></div>' % (c, n, t, c, n) for n, t, c in
                   [('39%', 'of revenue came from repeat customers', 'b'), ('71%', 'of business volume came from repeat customers', 'g')])
    return ('<section class="xcx-st"><div class="w xcx-sti"><div class="xcx-stl">%s<p class="xcx-src">ServiceTitan, Residential Services Report, 2023. A survey of more than 1,000 residential contractors. '
            '<a href="https://www.servicetitan.com/press/industry-trends-residential-services" rel="nofollow noopener" target="_blank">Read it</a></p></div><div class="xcx-str">%s</div></div></section>'
            % (ak_h('Most of the work comes from people who already hired you.', 'And most businesses never write to them again.'), bars))
def _xcx_dots():
    return ('<section class="xcx-dt"><div class="w xcx-dti"><p class="xcx-se">1,284 past customers. 64 due for service. <span>9 booked by Friday, from one message.</span></p>'
            '<div class="xcx-dw">%s</div></div></section>' % _xcp_dots())
_XCX_YEAR = [(2, 'Before spring', 'Cleanups and checks', 'u'), (4, 'Openings next week', 'When the schedule has gaps', 'd'), (6, 'Quote still open', 'People who went quiet', 'u'),
             (8, 'Yearly service due', 'Everyone seen a year ago', 'd'), (9.5, 'Before winter', 'Prep and storm checks', 'u'), (11.2, 'Thanks for the year', 'A short note, no ask', 'd')]
def _xcx_year():
    months = ''.join('<i style="left:%.2f%%"><span>%s</span></i>' % ((k + .5) * 100 / 12, m) for k, m in enumerate(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']))
    marks = ''.join('<div class="xcx-mk %s" style="left:%.2f%%"><i></i><b>%s</b><span>%s</span></div>' % (pos, m * 100 / 12, t, x, ) for m, t, x, pos in _XCX_YEAR)
    return ('<section class="xcx-yr"><div class="xcx-fl t"></div><div class="w xcx-yri"><div class="xcx-yh"><p class="ak-dk">Campaigns worth sending</p><h2>A year of reasons to write.</h2>'
            '<p class="xcx-ys">A few sends a year, each with a reason to reply. Never a weekly newsletter.</p></div>'
            '<div class="xcx-tl"><div class="xcx-ln"></div><div class="xcx-ms">%s</div>%s<i class="xcx-run"></i></div></div><div class="xcx-fl b"></div></section>' % (months, marks))
def _xcx_week():
    return ('<section class="xcx-wb"><div class="w xcx-wbi"><div class="xcx-wh">%s<div class="xcx-wp">%s</div></div>%s</div></section>'
            % (ak_h('A slow week ahead.', 'Filled before it starts.', cls='c'), ''.join('<p><b>%s</b>%s</p>' % x for x in [('Sent when you have gaps.', ' Not on a blind schedule.'), ('Booked around your jobs.', ' Replies land in the open slots, near work you already have.')]), _xcq_week()))
def _xcx_chart():
    vals = [3, 4, 3, 9, 6, 11, 7, 6, 15, 10, 17, 12]
    W, H, top, bot = 600, 200, 14, 180
    mx = 20
    pts = [(20 + k * (W - 40) / 11, bot - v * (bot - top) / mx) for k, v in enumerate(vals)]
    d = 'M%.1f,%.1f' % pts[0]
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i else pts[i]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[i + 2] if i + 2 < len(pts) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6); c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += ' C%.1f,%.1f %.1f,%.1f %.1f,%.1f' % (c1 + c2 + p2)
    area = d + ' L%.1f,%d L%.1f,%d Z' % (pts[-1][0], bot, pts[0][0], bot)
    grid = ''.join('<line x1="0" x2="%d" y1="%.1f" y2="%.1f"/>' % (W, bot - g * (bot - top) / mx, bot - g * (bot - top) / mx) for g in (0, 5, 10, 15, 20))
    sends = ''.join('<g class="xcx-sd"><line x1="%.1f" x2="%.1f" y1="%d" y2="%.1f"/><circle cx="%.1f" cy="%.1f" r="4"/></g>' % (pts[k][0], pts[k][0], bot, pts[k][1], pts[k][0], pts[k][1]) for k in (3, 5, 8, 10))
    svg = ('<svg class="xcx-ch" viewBox="0 0 %d %d" preserveAspectRatio="none"><g class="xcx-gr">%s</g><defs><linearGradient id="xcxg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#266df0" stop-opacity=".16"/><stop offset="1" stop-color="#266df0" stop-opacity="0"/></linearGradient></defs>'
           '<path d="%s" fill="url(#xcxg)"/><path class="xcx-pl" d="%s" fill="none"/>%s</svg>' % (W, H, grid, area, d, sends))
    ax = ''.join('<span>%s</span>' % m for m in ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'])
    rows = [('Before winter', 'Nov 4', '58', '19', '8', '$7,420'), ('Yearly service due', 'Sep 9', '64', '22', '9', '$8,940'), ('Openings next week', 'Jun 2', '41', '12', '6', '$3,180'), ('Before spring', 'Apr 7', '112', '27', '11', '$9,650')]
    tbl = ('<div class="xcx-tr xcx-th"><span>Campaign</span><span>Sent</span><span>To</span><span>Replies</span><span>Booked</span><span>Booked value</span></div>'
           + ''.join('<div class="xcx-tr"><span><b>%s</b></span><span>%s</span><span>%s</span><span>%s</span><span>%s</span><span class="xcx-v">%s</span></div>' % r for r in rows))
    kpis = ''.join('<div><span>%s</span><b>%s</b><em class="%s">%s</em></div>' % x for x in [('Jobs booked from campaigns', '34', 'g', 'this year'), ('Booked value', '$29,190', 'g', 'this year'), ('Reply rate', '29%', '', 'across all sends'), ('Opted out', '1.2%', '', 'of people sent to')])
    body = ('<div class="xcx-rs"><div class="xcx-kp">%s</div><div class="xcx-cb"><div class="xcx-chh"><b>Jobs booked from past customers</b><span class="xcx-lg"><i></i>Booked <i class="s"></i>Campaign sent</span></div>%s<div class="xcx-ax">%s</div></div>'
            '<div class="xcx-tb">%s</div></div>' % (kpis, svg, ax, tbl))
    win = aw('Campaigns', 'Campaigns <span>/</span> <b>Results</b>', body, aw_btn('This year') + aw_btn('Export'), frame='win')
    return ('<section class="xcx-re"><div class="w xcx-rei"><div class="xcx-rh">%s<p class="xcx-nt">Example business, sample data</p></div>%s</div></section>'
            % (ak_h('You see what each send did.', 'Replies, booked jobs and what they were worth.'), win))
_XCX_Q = [('Is this spam?', 'No. It only goes to your own customers, a few times a year, with a way to stop in every message.'),
          ('Where does the list come from?', 'Your past jobs and invoices. We clean it up during the build, so there is nothing to upload.'),
          ('Do I need an email tool?', 'No. Text and email sending are part of the build.'),
          ('Can I write my own message?', 'Yes. Edit the draft or start from scratch. It still checks who it goes to.'),
          ('What if someone says stop?', 'They are removed on the spot and never sent another campaign.'),
          ('How is this different from Win-backs?', 'Win-backs write to one person at the right moment. Campaigns send one message to a group at once.')]
def _xcx_faq():
    cards = ''.join('<div class="xcx-q"><b>%s</b><p>%s</p></div>' % q for q in _XCX_Q)
    return ('<section class="xcx-fq"><div class="w xcx-fqi"><div class="xcx-fql"><h2 class="ak-t">Questions.</h2><div class="xcx-ask"><p>Something else on your mind?</p>'
            '<button type="button" class="btn" onclick="window.cinderChatOpen&amp;&amp;window.cinderChatOpen()">Ask the assistant</button></div></div><div class="xcx-qg">%s</div></div></section>' % cards)
CAMPAIGNS = (ak_hero_center('Email and text campaigns', 'Your own list, put to work.', 'Seasonal offers, openings in the schedule and news go to your own customers by email and text. No ad platform involved.', below=_xcp_hero(), cls='xcp-h xcx-hw')
             + _xcx_stat()
             + ak_chapters([
                 ('Pick', 'The right people, not everyone.', 'Picked by the work they had and where they live.', _xcq_panel('pick'), [('Built from your past jobs', 'No list to buy, no list to upload.'), ('Saved groups', 'Service due, last spring&rsquo;s cleanups, old quotes.')]),
                 ('Write', 'Short, and in your voice.', 'A text and an email, written for you.', _xcq_panel('write'), [('One thing to do', 'Reply with a day. Nothing to click through.'), ('Their name, their job', 'Each message knows what you did for them.')]),
                 ('Approve', 'Nothing goes out without your yes.', 'You see who gets it and when.', _xcq_panel('approve'), [('Checked before it sends', 'Opted-out and recently contacted people are skipped.'), ('Sent at a decent hour', 'Never at night, never on Sunday morning.')]),
                 ('Replies', 'Replies turn into jobs.', 'Handled like any new lead.', _xcq_panel('replies'), [('Booked straight away', 'Real open times, offered in the reply.'), ('The list cleans itself', 'Moved, not interested, wrong number: removed.')])])
             + _xcx_dots() + _xcx_year() + _xcx_week() + _xcx_chart() + _xcx_faq()
             + CL + ak_js())
