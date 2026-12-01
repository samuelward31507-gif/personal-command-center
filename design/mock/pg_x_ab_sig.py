# Signature sections (Dec 1): one-of-a-kind visuals that replace the shared grid on five pages. Prefix xsg-. Runs before the pages that use them.

def _sig_io(sel):
    return ('<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.25});'
            'document.querySelectorAll("%s").forEach(function(e){io.observe(e)})})();</script>' % sel)


# ---------- Follow-up: one quote chased across a month, until the yes stops it
def sig_followup():
    ev = [(0, 'Day 0', 'Quote sent', 'New install, 14 Oak St. Sent from you.', 'doc', 'b', 'up'),
          (12, 'Day 2', 'Any questions?', '&ldquo;Hi Jordan, any questions on the quote?&rdquo;', 'msg', 'b', 'dn'),
          (27, 'Day 5', 'Hold the date', '&ldquo;Still happy to hold Thursday for you.&rdquo;', 'msg', 'p', 'up'),
          (46, 'Day 10', 'Last check', '&ldquo;One last check before I close this out.&rdquo;', 'msg', 'o', 'dn'),
          (62, 'Day 11', 'Jordan replied', '&ldquo;Yes, let&rsquo;s do Thursday.&rdquo;', 'check', 'g', 'up')]
    pts = ''.join('<div class="xsf-e %s xsf-%s xsf-k%d" style="left:%d%%"><i>%s</i><div class="xsf-c"><em>%s</em><b>%s</b><p>%s</p></div></div>'
                  % (c, d, k, x, ak_ic(ic, c), t, a, b) for k, (x, t, a, b, ic, c, d) in enumerate(ev))
    ghost = ''.join('<div class="xsf-g" style="left:%d%%"><span>%s</span><s>Monthly check-in</s><em>Cancelled: they answered</em></div>' % (x, t) for x, t in [(74, 'Day 40'), (86, 'Day 70')])
    stops = ''.join('<div class="xsf-st"><i class="%s"></i><b>%s</b><span>%s</span></div>' % x for x in [('g', 'A yes', 'Booked, chase ends'), ('o', 'A no', 'Thanked, chase ends'), ('b', 'Paid', 'Nothing more sent')])
    return ('<section class="xsf"><div class="w xsf-i"><div class="xsf-h"><div><p class="xsg-k">The schedule</p><h2>Days 2, 5 and 10. Then monthly.</h2>'
            '<p class="xsg-s">Every quote is followed up in your words, on a schedule you set. The moment there is an answer, the rest is cancelled.</p></div>'
            '<div class="xsf-sts">%s</div></div>'
            '<div class="xsf-tl xjz-anim"><div class="xsf-ln"><i></i></div><div class="xsf-cut"></div>%s%s</div>'
            '<div class="xsf-ft"><span>Quote #1042 &middot; Jordan P.</span><span>Chased for 11 days &middot; 3 messages &middot; 0 written by you</span><em>Example business, sample data</em></div></div></section>'
            % (stops, pts, ghost)) + _sig_io('.xsf-tl')


# ---------- Messages: five channels flow into one inbox
def sig_messages():
    ch = [('Facebook', 'b', 'Do you do repairs?', 'Jordan P.'), ('Instagram', 'p', 'How much for a repair?', 'Kim L.'), ('Google', 'g', 'Open Saturday?', 'Owen B.'),
          ('Text', 'o', 'Can someone come Thursday?', 'Ana G.'), ('Email', 'r', 'Quote request', 'Marcus T.')]
    lanes = ''.join('<div class="xsm-l xsm-k%d"><span class="xsm-cn %s">%s</span><div class="xsm-b"><b>%s</b>%s</div></div>' % (k, c, n, w, m) for k, (n, c, m, w) in enumerate(ch))
    paths = ''.join('<path pathLength="1" d="M0 %d C 80 %d, 90 200, 170 200"/><circle r="4" class="%s"><animateMotion dur="2.6s" begin="%.1fs" repeatCount="indefinite" path="M0 %d C 80 %d, 90 200, 170 200"/></circle>'
                    % (40 + k * 80, 40 + k * 80, c, k * .5, 40 + k * 80, 40 + k * 80) for k, (n, c, m, w) in enumerate(ch))
    rows = ''.join('<div class="xsm-r">%s<div><p><b>%s</b><span class="xsm-cn xsm-s %s">%s</span></p><span>%s</span></div><em>%s</em></div>'
                   % (aw_av(w, k), w, c, n, m, t) for k, ((n, c, m, w), t) in enumerate(zip(ch, ['6s', '9s', '7s', '5s', '1m'])))
    thread = ('<div class="xsm-th"><div class="xsm-tht"><b>Kim L.</b><span class="xsm-cn xsm-s p">Instagram</span></div>'
              '<span class="xsm-bb i">How much for a repair?</span><span class="xsm-bb o">It depends on the size. Could you send a photo? I can book a free look this week too.</span>'
              '<span class="xsm-bb i">Sure, sending now.</span><p class="xsm-tm">Replied in 9 seconds, in your words</p></div>')
    win = aw('Inbox', 'Inbox &nbsp;/&nbsp; <b>Every channel</b>', '<div class="xsm-wb"><div class="xsm-rs">%s</div>%s</div>' % (rows, thread), aw_btn('All channels'), badge=('Inbox', '5'), frame='win')
    return ('<section class="xsm"><div class="w">%s</div><div class="w xsm-i xjz-anim"><div class="xsm-ls">%s</div><svg class="xsm-sv" viewBox="0 0 170 400" preserveAspectRatio="none">%s</svg>'
            '<div class="xsm-w">%s</div></div><p class="w xsm-ex">Example business, sample data</p></section>'
            % (ak_h('Every channel.', 'One inbox, one reply style, one thread per customer.', cls='c'), lanes, paths, win)) + _sig_io('.xsm-i')


# ---------- Phone: the settings screen it runs on, and a call that uses them
def sig_phone():
    days = [('Mon', 7, 18), ('Tue', 7, 18), ('Wed', 7, 18), ('Thu', 7, 18), ('Fri', 7, 17), ('Sat', 8, 13), ('Sun', 0, 0)]
    hrs = ''.join('<div class="xsp-d"><span>%s</span><i>%s</i><em>%s</em></div>' % (d, ('<u style="left:%.1f%%;width:%.1f%%"></u>' % ((a - 6) / 14 * 100, (b - a) / 14 * 100)) if b else '',
                                                                                ('%d&ndash;%d' % (a if a <= 12 else a - 12, b - 12 if b > 12 else b)) if b else 'Closed') for d, a, b in days)
    tg = lambda l, on: '<p class="xsp-t"><span>%s</span><i class="%s"></i></p>' % (l, 'on' if on else '')
    body = ('<div class="xsp-b"><div class="xsp-nav"><u class="on">Hours</u><u>Services</u><u>Area</u><u>Urgent</u><u>Words</u></div><div class="xsp-g">'
            '<div class="xsp-c xsp-hr"><p>Hours it books into</p>%s<div class="xsp-ax"><span>6a</span><span>12p</span><span>8p</span></div></div>'
            '<div class="xsp-c"><p>Services</p>%s%s%s%s</div>'
            '<div class="xsp-c"><p>Area</p><div class="xsp-ch"><u>Golden</u><u>Arvada</u><u>Lakewood</u><u class="n">+ Add a town</u></div><p class="xsp-sm">Outside these, it takes a message and says no kindly.</p></div>'
            '<div class="xsp-c xsp-ur"><p>Urgent means</p><div class="xsp-ch"><u class="r">Water coming in</u><u class="r">No heat</u><u class="r">Safety risk</u></div><p class="xsp-sm">These ring your phone, any hour.</p></div>'
            '</div></div>' % (hrs, tg('Repairs', 1), tg('New installs', 1), tg('Service plans', 1), tg('Small jobs', 0)))
    win = aw('Today', 'Settings &nbsp;/&nbsp; <b>Phone agent</b>', body, aw_btn('Test a call') + aw_btn('Save', True), frame='win')
    call = ('<div class="xsp-call"><div class="xsp-ch2"><i></i><b>Live call &middot; 11:40 PM</b><span>Dana R.</span></div>'
            '<div class="xsp-ln c"><em>Caller</em>Water is coming through the ceiling.</div>'
            '<div class="xsp-ln a"><em>Agent</em>I&rsquo;m sorry, that&rsquo;s urgent. I&rsquo;m calling Sam now and texting you his ETA.</div>'
            '<div class="xsp-rule">%s<span>Matched your rule: <b>Water coming in</b></span></div>'
            '<div class="xsp-rule g">%s<span>Rang Sam at 11:40 PM</span></div></div>' % (ak_ic('flag', 'r'), ak_ic('phone', 'g')))
    return ('<section class="xsp"><div class="w xsp-hd"><p class="xsg-k">Runs on your answers</p><h2>It follows the settings you give it.</h2>'
            '<p class="xsg-s">Your hours, what you do and don&rsquo;t, the towns you cover, and what counts as urgent. Change any of them by text.</p></div>'
            '<div class="w xsp-i"><div class="xsp-w">%s</div>%s</div><p class="w xsp-ex">Example business, sample data</p></section>' % (win, call))


# ---------- Win-backs: a year of messages to past customers, each on its date
def sig_winbacks():
    mo = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    rows = [('Anniversary', 'b', [(2, 'Owen B.'), (5, 'Jordan P.'), (9, 'Priya S.')]), ('Season', 'p', [(2, 'Spring check'), (8, 'Before the freeze')]),
            ('Dead quote', 'o', [(4, 'Quote #988'), (10, 'Quote #1042')]), ('Service due', 'g', [(6, 'Kim L.'), (11, 'Ana G.')]), ('Thank-you', 'r', [(3, 'Kim L.'), (7, 'Marcus T.')])]
    head = ''.join('<span>%s</span>' % m for m in mo)
    rr = ''
    for n, c, ds in rows:
        cells = ''.join('<i class="%s" style="left:%.2f%%" title="%s"><u>%s</u></i>' % (c, (m + .5) / 12 * 100, t, t) for m, t in ds)
        rr += '<div class="xsw-r"><b><i class="%s"></i>%s</b><div class="xsw-tr">%s</div></div>' % (c, n, cells)
    card = ('<div class="xsw-card"><div class="xsw-ch"><span class="ak-chip p">Season &middot; Sept 20</span><span>To 38 past customers, one by one</span></div>'
            '<div class="xsw-msg"><span class="o">Hi Jordan, before the ground freezes: want a check-up on last year&rsquo;s install this fall?</span>'
            '<span class="i">Actually, something needs a look. Can you come by?</span><span class="o">Of course. Tue 9 AM or Thu 2 PM?</span></div>'
            '<div class="xsw-res"><div><b>11</b><span>replied</span></div><div><b>6</b><span>booked</span></div><div><b>0</b><span>written by you</span></div></div></div>')
    return ('<section class="xsw"><div class="w xsw-i"><div class="xsw-h"><p class="xsg-k">Who hears from you</p><h2>A year of reasons to get back in touch.</h2>'
            '<p class="xsg-s">The cheapest lead you will ever get is someone who already hired you. Each message is written for that person and that job, and sent on the right date.</p></div>'
            '<div class="xsw-g"><div class="xsw-cal xjz-anim"><div class="xsw-mh"><b></b><div>%s</div></div>%s<div class="xsw-now" style="left:%.2f%%"><span>Today</span></div></div>%s</div>'
            '<p class="xsw-ex">Example business, sample data</p></div></section>' % (head, rr, 10.6 / 12 * 100, card)) + _sig_io('.xsw-cal')


# ---------- Estimates: the price list becomes the estimate, line by line
def sig_estimates():
    pl = [('Main material, standard', '$34.00', 'each'), ('Main material, premium', '$89.00', 'each'), ('Fittings', '$6.50', 'each'), ('Add-on kit', '$140.00', 'each'),
          ('Labour', '$65.00', 'hour'), ('Haul away', '$120.00', 'job')]
    pr = ''.join('<div class="xse-p xse-k%d"><span>%s</span><b>%s</b><em>/ %s</em></div>' % (k, a, b, c) for k, (a, b, c) in enumerate(pl))
    lines = [('Main material, premium', '15 &times; $89.00', '$1,335.00', 1), ('Fittings', '16 &times; $6.50', '$104.00', 2), ('Add-on kit', '1 &times; $140.00', '$140.00', 3),
             ('Labour', '14 h &times; $65.00', '$910.00', 4), ('Remove the old one and haul away', '1 &times; $120.00', '$120.00', 5)]
    el = ''.join('<div class="xse-l xse-k%d"><div><b>%s</b><span>%s</span></div><em>%s</em></div>' % (k, a, b, c) for a, b, c, k in lines)
    tot = ('<div class="xse-t"><div><span>Subtotal</span><b>$2,609.00</b></div><div><span>Your markup, 20%</span><b>$521.80</b></div>'
           '<div class="xse-tt"><span>Total</span><b>$3,130.80</b></div></div>')
    return ('<section class="xse"><div class="w xse-hd"><p class="xsg-k">Built from your price list</p><h2>Your prices in. A finished estimate out.</h2>'
            '<p class="xsg-s">Every line priced from your list, quantities from what you measured, hours at your rate, your markup the way you apply it, and descriptions in your words. Nothing goes out until you have looked.</p></div>'
            '<div class="w xse-g xjz-anim"><div class="xse-pl"><p>Your price list <em>142 items</em></p>%s</div>'
            '<svg class="xse-ar" viewBox="0 0 80 300" preserveAspectRatio="none"><path d="M0 150 H70"/><path d="M62 142 L72 150 L62 158"/></svg>'
            '<div class="xse-doc"><div class="xse-dh"><div><b>Estimate #1042</b><span>Jordan P. &middot; 14 Oak St</span></div><span class="ak-chip g">Ready for your check</span></div>%s%s'
            '<p class="xse-w">Remove the old one, haul it away, and install premium material with an add-on kit. Two days on site.</p></div></div>'
            '<p class="w xse-ex">Example business, sample data</p></section>' % (pr, el, tot)) + _sig_io('.xse-g')
