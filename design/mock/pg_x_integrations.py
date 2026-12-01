# Integrations, rebuilt (Dec 1) on the kit from the existing page's facts. Tool names as plain text, no logos. Prefix xin-.
AKNEW.add('integrations')

_XIN_T = [('Google Calendar', 'cal', 'b'), ('Jobber', 'tool', 'g'), ('QuickBooks Online', 'cash', 'g'), ('Your website form', 'globe', 'p'),
          ('Angi, Thumbtack, Google and Yelp', 'search', 'o'), ('Missed calls', 'phone', 'r'), ('Your own pay link', 'cash', 'b'), ('Zapier and Make', 'repeat', 'p')]


def _xin_hub():
    # fixed 1120 x 600 canvas, drawn in the same pixels as the tiles so every line meets its tile and the centre
    W, H = 1120, 540
    cx, cy, cw, ch = W / 2, H / 2 - 20, 340, 290
    tiles = [('Google Calendar', 'cal', 'b', 'Estimate added, Wed 2 PM', 30, 70, 'l'), ('Your website form', 'globe', 'p', 'New lead, Dana R.', 30, 250, 'l'),
             ('Missed calls', 'phone', 'r', 'Texted back in 8 sec', 30, 430, 'l'), ('Jobber', 'tool', 'g', 'Request on Dana&rsquo;s record', 830, 70, 'r'),
             ('QuickBooks Online', 'cash', 'g', 'Invoice #2041 synced', 830, 250, 'r'), ('Your own pay link', 'cash', 'b', 'Deposit paid', 830, 430, 'r')]
    tw, th = 260, 74
    lines, nodes = '', ''
    for k, (t, ic, c, ev, x, y, side) in enumerate(tiles):
        if side == 'l':
            x1, y1, x2, y2 = x + tw, y + th / 2, cx - cw / 2, cy - 60 + (k % 3) * 60
        else:
            x1, y1, x2, y2 = x, y + th / 2, cx + cw / 2, cy - 60 + (k % 3) * 60
        mx = (x1 + x2) / 2
        d = 'M%.0f %.0f C %.0f %.0f, %.0f %.0f, %.0f %.0f' % (x1, y1, mx, y1, mx, y2, x2, y2)
        lines += '<path pathLength="1" d="%s"/><circle class="xin-dot" r="3.5"><animateMotion dur="%.1fs" begin="%.1fs" repeatCount="indefinite" path="%s"/></circle>' % (d, 2.4 + k * .2, k * .35, d)
        nodes += ('<div class="xin-n xin-k%d" style="left:%dpx;top:%dpx;width:%dpx;height:%dpx"><i>%s</i><div><b>%s</b><span>%s</span></div><em></em></div>'
                  % (k, x, y, tw, th, ak_ic(ic, c), t, ev))
    feed = [('Dana R.', 'Lead from your website form', 'Just now', 'p'), ('Estimate booked', 'Wed 2:00 PM, on Google Calendar', '1 min', 'b'),
            ('Request created', 'On Dana&rsquo;s record in Jobber', '1 min', 'g'), ('Invoice #2041', 'Synced to QuickBooks Online', '3 days', 'g')]
    fd = ''.join('<div class="xin-fr"><i class="%s"></i><div><b>%s</b><span>%s</span></div><em>%s</em></div>' % (c, a, b, t) for a, b, t, c in feed)
    centre = ('<div class="xin-c" style="left:%dpx;top:%dpx;width:%dpx;height:%dpx"><div class="xin-ch">XMKX<b>Cinder</b><span class="ak-chip g">All synced</span></div>%s</div>'
              % (cx - cw / 2, cy - ch / 2, cw, ch, fd))
    return ('<div class="xin-hubw"><div class="xin-hub xjz-anim" style="width:%dpx;height:%dpx"><svg viewBox="0 0 %d %d" width="%d" height="%d" aria-hidden="true">%s</svg>%s%s</div>'
            '<p class="xin-hx">Example business, sample data</p></div>' % (W, H, W, H, W, H, lines, nodes, centre))


def _xin_hero():
    return ak_hero_center('Integrations', 'Keep the tools you already use.',
                          'Cinder plugs into your calendar, your books and the places your leads come from, so nothing gets copied over by hand.',
                          below=_xin_hub(), cls='xin-h')


def _xin_serif():
    return ('<section class="xin-se"><div class="w xin-sei"><p class="xin-st">The same customer, typed into three places. '
            '<span>Connected once, it lands everywhere it needs to, and nobody retypes a thing.</span></p></div></section>')


def _xin_lead():
    st = [('It comes in from anywhere', 'A call, a text, your website form, Angi, Thumbtack or a Google ad', '<div class="xil-src"><u>Call</u><u>Text</u><u>Form</u><u>Angi</u><u>Google ad</u></div>'),
          ('It lands in one inbox', 'Answered in seconds, one thread per customer', '<div class="xil-msg"><b>Dana R.</b><p>Hi, can someone look at a repair this week?</p><span>Replied in 8 seconds</span></div>'),
          ('The estimate goes on your calendar', 'Google Calendar, and Jobber if you use it', '<div class="xil-cal"><span>Wed</span><b>2:00 PM &middot; Estimate</b><em>14 Oak St &middot; Dana R.</em></div>'),
          ('The money shows up in your books', 'Invoices and payments land in QuickBooks, on the right customer', '<div class="xil-bk"><span>Invoice #2041</span><b>Paid</b><em>Dana R.</em></div>')]
    c = ''.join('<div class="xil-s xil-k%d"><div class="xil-v">%s</div><p class="xil-n">0%d</p><b>%s</b><span>%s</span></div>' % (k, v, k + 1, a, b) for k, (a, b, v) in enumerate(st))
    return ('<section class="xil"><div class="w">%s<div class="xil-r xjz-anim"><div class="xil-ln"><i></i></div>%s</div><p class="xil-ex">Example business, sample data</p></div></section>'
            % (ak_h('One lead, start to finish.', 'Nothing gets copied over by hand.', cls='c'), c))


def _xin_both():
    cards = [('Google Calendar', 'cal', 'b', 'Leads only see times you&rsquo;re actually free, and every booked estimate lands on your calendar with the address and the job.', 'Free times', 'Booked estimates'),
             ('Jobber', 'tool', 'g', 'Every estimate we book shows up in Jobber as a request on that customer&rsquo;s record. Nobody retypes a booking.', 'Customer records', 'New requests'),
             ('QuickBooks Online', 'cash', 'g', 'Every invoice you send and every payment you record lands in your books, on the right customer.', 'Customers', 'Invoices and payments')]
    c = ''.join('<div class="xib-c"><div class="xib-h"><i>%s</i><b>%s</b></div><div class="xib-sync"><span>%s</span><svg viewBox="0 0 120 30"><path d="M4 10 H112 l-6 -5 M116 20 H8 l6 5"/></svg><span>%s</span></div><p>%s</p></div>'
                % (ak_ic(ic, col), t, a, b, d) for t, ic, col, d, a, b in cards)
    return ('<section class="xib"><div class="w xib-i"><p class="xib-k">Connected both ways</p><h2>You approve it once.</h2><p class="xib-s">After that, everything lands where it belongs.</p>'
            '<div class="xib-g">%s</div></div></section>' % c)


def _xin_inbox():
    src = [('Your website form', 'WordPress, Wix, Squarespace, Webflow, Google Forms and the rest. Form fills come straight in.'),
           ('Angi, Thumbtack, Google and Yelp', 'Forward the lead emails once. Each lead is read, saved and answered for you.'),
           ('Google Ads lead forms', 'Ad leads go straight to the inbox instead of sitting in a spreadsheet.'),
           ('Missed calls', 'A missed call on your business number gets a text back right away, from that same number.'),
           ('Zapier and Make', 'Anything else you use can send leads in too.')]
    sl = ''.join('<div class="xii-s"><b>%s</b><p>%s</p></div>' % x for x in src)
    th = [('Dana R.', 'Website form', 'Replied', 0), ('Priya S.', 'Angi', 'Replied', 1), ('Owen B.', 'Missed call', 'Texted back', 2), ('Kim L.', 'Google ad', 'Replied', 3), ('Marcus T.', 'Thumbtack', 'Booked', 4)]
    tr = ''.join('<div class="xii-t">%s<div><b>%s</b><span>%s</span></div><em class="ak-chip %s">%s</em></div>' % (aw_av(n, k), n, s, 'g' if st == 'Booked' else 'b', st) for n, s, st, k in th)
    win = aw('Inbox', 'Inbox &nbsp;/&nbsp; <b>All sources</b>', '<div class="xii-wb">%s</div>' % tr, aw_btn('Sources'), badge=('Inbox', '5'), frame='win')
    return ('<section class="xii"><div class="w xii-i"><div>%s<div class="xii-ss">%s</div></div><div class="xii-v">%s</div></div></section>'
            % (ak_h('Every lead source.', 'One inbox.'), sl, win))


def _xin_money():
    imp = [('Jobber and QuickBooks', 'Pulled in directly, photos included.', 100), ('Housecall Pro and ServiceTitan', 'From their standard exports.', 100),
           ('Any spreadsheet', 'Customers, payments and service plans.', 72), ('Your phone&rsquo;s contacts', 'Customers without an email still come in.', 40)]
    ir = ''.join('<div class="xim-r"><div><b>%s</b><span>%s</span></div><i><u style="width:%d%%"></u></i></div>' % x for x in imp)
    pay = ('<div class="xim-p"><p class="xim-k">Get paid your way</p><h3>We never hold your money.</h3><p class="xim-d">Square, Stripe, PayPal or your own site. Invoices and deposits go out with the link you already use.</p>'
           '<div class="xim-inv"><div><span>Invoice #2041</span><b>Dana R.</b></div><u>Pay with your link</u></div></div>')
    mv = ('<div class="xim-m"><p class="xim-k">Moving over</p><h3>Bring your customers, jobs and history.</h3>%s'
          '<div class="xim-mg">%s<span>Duplicates merged, and every merge is shown so you can undo it.</span><u>Undo</u></div><p class="xim-ex">Example business, sample data</p></div>' % (ir, ak_ic('repeat', 'p')))
    return '<section class="xim"><div class="w xim-i">%s%s</div></section>' % (pay, mv)


def _xin_story():
    vis = ('<div class="xis"><div class="xis-c xis-k0"><p>What you use</p><div class="xis-t"><u>Phone</u><u>Calendar</u><u>Job software</u><u>Invoices</u><u>Email</u><u>Spreadsheets</u></div></div>'
           '<div class="xis-c xis-k1"><p>Where the copying is</p><div class="xis-cp"><span>Customer name</span><em>typed 3 times</em></div><div class="xis-cp"><span>Job address</span><em>typed 2 times</em></div></div>'
           '<div class="xis-c xis-k2"><p>Connected</p><div class="xis-cn"><u>Inbox</u><i></i><u>Calendar</u><i></i><u>Books</u></div></div>'
           '<div class="xis-c xis-k3"><p>Tested with you</p><div class="xis-cp"><span>Real job, start to finish</span><em class="g">Matched</em></div></div>'
           '<div class="xis-c xis-k4 xis-dk"><p>Watched</p><b>If something breaks, we see it before you do.</b></div>'
           '<p class="xis-ex">Example business, sample data</p></div>')
    return ak_story('How it runs.', 'Nothing hidden. This is exactly what it does.', [
        ('We map what you use', 'Phone, calendar, job software, invoices, email, spreadsheets.'),
        ('We find the copying', 'Every place someone types the same thing twice.'),
        ('We connect them', 'So a change in one shows up in the others.'),
        ('We test it with you', 'On real jobs, before it runs on its own.'),
        ('We watch it run', 'If something breaks, we see it before you do.')], vis, cls='xin-so')


INTEGRATIONS = (_xin_hero() + _xin_serif() + _xin_lead() + _xin_both() + _xin_inbox() + _xin_money() + _xin_story()
                + ak_faq('Questions about integrations.', [
                    ('Do I have to stop using Jobber?', 'No. Cinder can run beside it or replace it. The audit shows which makes sense for you.'),
                    ('Who connects everything?', 'We do, during setup. You approve each connection once.'),
                    ('Don&rsquo;t see a tool you use?', 'Ask on your audit call. If it can send an email or a form, it can almost always send leads in.'),
                    ('What if a tool changes or breaks?', 'We fix the connection. You don&rsquo;t need to do anything.'),
                    ('Do you hold my money?', 'No. Payments go through the pay link you already use.')])
                + CL + ak_js()
                + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.25});document.querySelectorAll(".xin-hub,.xil-r,.xag-lv").forEach(function(e){io.observe(e)})})();</script>').replace('XMKX', '<span class="xin-lg">%s</span>' % _MK)
