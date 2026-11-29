# Booking, rebuilt to the homepage standard. Prefix: bq.
# hero: a live calendar window (a lead asks, gets three open times, taps one, it lands, a reminder goes out)
# problem: phone tag over two days against one tap in twelve minutes, on one timeline
# why it matters: the sourced homeowner and reminder numbers, placed on the life of one booking
# transition: the week fills itself while you work, then black
# black: one flat grey drawing that builds up, step by step
# interactive: your days, your buffer, your daily cap; the open times update
# what changes, then setup and questions

_BQ_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
_BQ_JOBS = [(0, 8, 12), (1, 9, 11), (1, 13, 17), (2, 8, 10), (3, 8, 12), (4, 10, 15)]   # day, start, end: jobs already on the calendar
_BQ_OFFER = [(2, 13), (3, 14), (4, 8)]                                                  # the three times offered
_BQ_PICK = (3, 14)


def _bq_hero():
    H = 30
    hrs = ''.join('<span style="top:%dpx">%d %s</span>' % ((h - 8) * H, h % 12 or 12, 'AM' if h < 12 else 'PM') for h in range(8, 18, 2))
    cols = ''
    for d, dn in enumerate(_BQ_DAYS):
        ev = ''.join('<i class="bq-j" style="top:%dpx;height:%dpx"><b>Job</b></i>' % ((a - 8) * H, (b - a) * H - 4) for dd, a, b in _BQ_JOBS if dd == d)
        for k, (dd, h) in enumerate(_BQ_OFFER):
            if dd == d:
                ev += '<i class="bq-o%s" style="top:%dpx;height:%dpx"><b>%s</b></i>' % ('', (h - 8) * H, H - 4, 'Offered')
        if d == _BQ_PICK[0]:
            ev += '<i class="bq-bk x4" style="top:%dpx;height:%dpx"><b>Estimate</b><span>Jordan P. &middot; 14 Oak St</span></i>' % ((_BQ_PICK[1] - 8) * H, H * 1.5 - 4)
        cols += '<div class="bq-d"><p>%s</p><div class="bq-c">%s</div></div>' % (dn, ev)
    chips = ''.join('<span class="%s">%s</span>' % ('bq-sel' if t == 'Thu 2 PM' else '', t) for t in ('Wed 1 PM', 'Thu 2 PM', 'Fri 8 AM'))
    win = ('<div class="zz-win bq-w" id="bqw"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><em>Calendar</em><span class="bq-st x4">Booked 7:58 PM</span><u>%s</u></div>'
           '<div class="bq-g"><div class="bq-th"><p class="bq-tl">New request</p>'
           '<div class="bq-lead"><b>Jordan P.</b><span>Website form &middot; 7:52 PM</span></div>'
           '<p class="bq-m them">Need an estimate for a replacement. 14 Oak St.</p>'
           '<p class="bq-m you x1">Thanks Jordan. Pick a time that suits you:</p><div class="bq-ch x1">%s</div>'
           '<p class="bq-m them x3">Thu 2 PM works.</p>'
           '<p class="bq-m you x4">Booked. Thursday at 2 PM, 14 Oak St.</p>'
           '<div class="bq-rm x5"><b>Reminder sent</b><span>Wed 7:00 PM</span></div><p class="bq-m them x5">C</p><div class="bq-ok x5">Confirmed</div></div>'
           '<div class="bq-cal"><div class="bq-ct"><b>This week</b><span><i class="g"></i>Your jobs<i class="o"></i>Offered<i class="b"></i>Booked</span></div>'
           '<div class="bq-cg"><div class="bq-h">%s</div><div class="bq-cols">%s</div></div></div></div></div>'
           % (_MK, _EX, chips, hrs, cols))
    js = ('<script>(function(){var w=document.getElementById("bqw");if(!w)return;var S=["","o1","o1 o2","o1 o2 o3","o1 o2 o3 o4","o1 o2 o3 o4 o5"],T=[1400,1700,1700,1500,1900,3600],k=0;'
          'if(matchMedia("(prefers-reduced-motion: reduce)").matches){w.className+=" o1 o2 o3 o4 o5";return}'
          'function n(){w.className=w.className.replace(/ ?o\\d/g,"")+(S[k]?" "+S[k]:"");var t=T[k];k=(k+1)%S.length;setTimeout(n,t)}setTimeout(n,700)})()</script>')
    return ('<section class="bq-hs"><div class="w bq-ht"><a class="hm-p" href="/free-audit">Booking<i></i></a><h1>Serious leads book<br>themselves.</h1>'
            '<div class="bq-hr"><p>They pick a time you&rsquo;re actually free, get a reminder the night before, and show up. You stop playing phone tag.</p><div class="cta">%s%s</div></div></div>'
            '<div class="w bq-hw">%s</div>%s</section>' % (BOOK, AUDITLINK, win, js))


def _bq_problem():
    X = lambda t: 150 + t / 52.0 * 880
    A = [(1.87, 't', 'Mon 7:52 PM', 'Need an estimate'), (12.5, 'y', 'Tue 6:30 AM', 'When works for you?'), (18.17, 't', 'Tue 12:10 PM', 'Thursday?'),
         (26.67, 'y', 'Tue 8:40 PM', 'Thu is full. Friday?'), (44.25, 't', 'Wed 2:15 PM', 'Friday, what time?'), (51.08, 'y', 'Wed 9:05 PM', '2 PM. Booked.')]
    o = ['<line class="bq-ax" x1="150" x2="1030" y1="276" y2="276"/>']
    for t, lab in ((0, 'MON 6 PM'), (14, 'TUE 8 AM'), (30, 'WED 12 AM'), (38, 'WED 8 AM'), (52, 'WED 10 PM')):
        o.append('<line class="bq-tk" x1="%.0f" x2="%.0f" y1="272" y2="280"/><text class="bq-tl" x="%.0f" y="298" text-anchor="middle">%s</text>' % (X(t), X(t), X(t), lab))
    o.append('<text class="bq-ln" x="0" y="104">By text, back and forth</text><line class="bq-lane" x1="150" x2="1030" y1="100" y2="100"/>')
    o.append('<text class="bq-ln" x="0" y="214">With your open times</text><line class="bq-lane" x1="150" x2="1030" y1="210" y2="210"/>')
    for k, (t, w, when, msg) in enumerate(A):
        up = k % 2 == 0
        o.append('<g class="bq-pm" style="--k:%d"><line class="bq-st2" x1="%.0f" x2="%.0f" y1="100" y2="%d"/><circle class="%s" cx="%.0f" cy="100" r="6"/>'
                 '<text class="bq-pw" x="%.0f" y="%d" text-anchor="middle">%s</text><text class="bq-pt" x="%.0f" y="%d" text-anchor="middle">%s</text></g>'
                 % (k, X(t), X(t), 66 if up else 134, 'bq-dy' if w == 'y' else 'bq-dt', X(t), X(t), 46 if up else 150, msg, X(t), 60 if up else 164, when))
    o.append('<g class="bq-pm" style="--k:6"><path class="bq-span r" d="M%.0f 22 H%.0f"/><path class="bq-span r" d="M%.0f 16 V28 M%.0f 16 V28"/><text class="bq-sum r" x="%.0f" y="10" text-anchor="middle">2 days, 6 messages</text></g>' % (X(1.87), X(51.08), X(1.87), X(51.08), (X(1.87) + X(51.08)) / 2))
    o.append('<g class="bq-pm" style="--k:1"><circle class="bq-db" cx="%.0f" cy="210" r="7"/>'
             '<text class="bq-pw" x="%.0f" y="244">Picked Thu 2 PM. Booked.</text><text class="bq-pt" x="%.0f" y="258">Mon 8:04 PM</text>'
             '<text class="bq-sum b" x="%.0f" y="194">12 minutes, 1 tap</text></g>' % (X(2.07), X(1.87) + 14, X(1.87) + 14, X(2.07) + 16))
    svg = '<svg class="bq-ps" viewBox="0 -18 1040 328" role="img" aria-label="The same lead booked two ways: two days and six messages by text, or twelve minutes and one tap with open times.">%s</svg>' % ''.join(o)
    return ('<section class="bq-p"><div class="w bq-pi"><div class="bq-phd"><p class="fu-lab">The problem</p><h2>A yes still has to get on your calendar.</h2>'
            '<p>Then it&rsquo;s a call back, a few texts about times, and a reminder nobody sends. Every extra step is a chance for them to go quiet.</p></div>'
            '<div class="bq-pv" data-in=".08">%s</div><p class="figc"><span>fig. 01</span><b>[One lead, booked two ways]</b>The same request, the same week. Example business, sample data.</p></div></section>' % svg)


def _bq_why():
    stops = [(200, 69, '#266df0', 'When they book', 'want a confirmation by text or email', 'hcp'),
             (560, 56, '#f0a001', 'The day before', 'want a reminder the day before', 'hcp'),
             (920, 38, '#e5484e', 'The visit', 'fewer missed appointments with a text reminder, in one clinical study', 'bmc')]
    o = ['<line class="bq-wl" x1="60" x2="1060" y1="300" y2="300"/>']
    for k, (x, v, c, when, cap, src) in enumerate(stops):
        L = 2 * 3.14159 * 70
        o.append('<g class="bq-wg" style="--k:%d"><line class="bq-wd" x1="%d" x2="%d" y1="218" y2="300"/><circle class="bq-wn" cx="%d" cy="300" r="7"/>'
                 '<circle class="bq-wr0" cx="%d" cy="140" r="70"/><circle class="bq-wr" cx="%d" cy="140" r="70" stroke="%s" stroke-dasharray="%.1f %.1f" transform="rotate(-90 %d 140)" style="--L:%.1f"/>'
                 '<text class="bq-wv" x="%d" y="152" text-anchor="middle">%d%%</text><text class="bq-wt" x="%d" y="336" text-anchor="middle">%s</text></g>'
                 % (k, x, x, x, x, x, c, L * v / 100, L, x, L * v / 100, x, v, x, when.upper()))
    svg = '<svg class="bq-ws" viewBox="40 50 1040 300" aria-hidden="true">%s</svg>' % ''.join(o)
    caps = ''.join('<div><p>%s</p><a href="%s" rel="nofollow noopener" target="_blank">%s</a></div>' % (cap[0].upper() + cap[1:], _SRC[src][1], _SRC[src][0]) for _, _, _, _, cap, src in stops)
    return ('<section class="bq-wy"><div class="w bq-wi"><div class="bq-wh"><p class="fu-lab">Why it matters</p><h2>People want it confirmed. <em>And reminded.</em></h2>'
            '<p>A booking isn&rsquo;t done when they say yes. In a homeowner survey, most people wanted a confirmation when they booked and a reminder the day before. In one clinical study, a single text reminder cut missed appointments by 38%%.</p></div>'
            '<div class="bq-wv0" data-in=".08">%s<div class="bq-wc">%s</div></div></div></section>' % (svg, caps))


def _bq_fill():
    pr = random.Random(11)
    cells, k = [], 0
    for d in range(5):
        for h in range(10):
            cells.append((d, h))
    busy = set(pr.sample(cells, 16))
    free = [c for c in cells if c not in busy]
    booked = pr.sample(free, 12)
    o = ''
    for d, h in cells:
        cls = 'j' if (d, h) in busy else ('b' if (d, h) in booked else '')
        kk = booked.index((d, h)) if (d, h) in booked else 0
        o += '<i class="%s" style="grid-column:%d;grid-row:%d;--k:%d"></i>' % (cls, d + 1, h + 1, kk)
    js = ('<script>(function(){var s=document.currentScript.parentNode;if(!("IntersectionObserver" in window)){s.style.setProperty("--p",1);return}'
          'var go=0,io=new IntersectionObserver(function(e){if(go||!e[0].isIntersecting)return;go=1;io.disconnect();'
          'if(matchMedia("(prefers-reduced-motion: reduce)").matches){s.style.setProperty("--p",1);return}'
          'var E=function(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2},t0=performance.now();(function f(t){var m=t-t0,p;'
          'if(m<3000)p=.6*(m/3000);else if(m<4600)p=.6;else p=.6+.4*E(Math.min(1,(m-4600)/1300));'
          's.style.setProperty("--p",p.toFixed(4));var c=s.querySelector(".bq-fn b");if(c)c.textContent=Math.min(12,Math.floor(Math.min(1,p/.58)*12));if(m<5900)requestAnimationFrame(f)})(t0)},{threshold:.55});io.observe(s)})()</script>')
    return ('<section class="bq-f"><div class="bq-fp"><p class="bq-fk">[This week, while you work]</p><div class="bq-fg" aria-hidden="true">%s</div>'
            '<p class="bq-fn"><b>0</b> estimates booked themselves</p><div class="bq-fo" aria-hidden="true"></div>'
            '<div class="bq-ft"><p>[While you were on the job]</p><h2>Your calendar fills while you work.</h2></div></div>%s</section>' % (o, js))


def _bq_draw():
    lay = {0: [], 1: [], 2: [], 3: [], 4: []}
    lay[0] += ['<rect class="gl-c" x="50" y="120" width="150" height="104" rx="14"/><circle class="gl-a" cx="74" cy="144" r="9"/><rect class="gl-f" x="90" y="140" width="64" height="8" rx="4"/>',
               '<path class="gl-a" d="M50 162 H200"/><rect class="gl-a" x="64" y="174" width="120" height="20" rx="10"/><rect class="gl-f" x="94" y="200" width="90" height="14" rx="7"/>',
               '<text class="kn" x="50" y="106">A LEAD SAYS YES</text><path class="gl-l" d="M200 172 H246"/>']
    cells = ''
    busy = {(0, 0), (0, 1), (0, 2), (1, 1), (2, 0), (3, 0), (3, 1), (4, 2), (4, 3), (1, 4), (2, 4)}
    for c in range(5):
        for r in range(6):
            cells += '<rect class="%s" x="%d" y="%d" width="40" height="22" rx="4"/>' % ('gl-f' if (c, r) in busy else 'gl-a', 262 + c * 48, 118 + r * 30)
    lay[1] += ['<rect class="gl-c" x="246" y="88" width="268" height="218" rx="14"/><path class="gl-a" d="M246 108 H514"/>' + cells,
               '<text class="kn" x="246" y="76">YOUR CALENDAR, YOUR HOURS</text>']
    off = [(2, 3), (3, 4), (0, 5)]
    lay[2] += [''.join('<rect class="gl-c gl-d" x="%d" y="%d" width="40" height="22" rx="4"/>' % (262 + c * 48, 118 + r * 30) for c, r in off),
               '<path class="gl-l" d="M514 196 H560"/><rect class="gl-c" x="560" y="140" width="130" height="120" rx="14"/>'
               + ''.join('<rect class="gl-a" x="576" y="%d" width="98" height="22" rx="11"/>' % y for y in (160, 190, 220)),
               '<text class="kn" x="560" y="128">THREE OPEN TIMES</text>']
    lay[3] += ['<rect class="gl-g" x="576" y="190" width="98" height="22" rx="11"/>', '<rect class="gl-g" x="406" y="238" width="40" height="22" rx="4"/>',
               '<path class="gl-l" d="M576 201 C540 201 480 249 446 249"/>',
               '<rect class="gl-c" x="452" y="232" width="18" height="14" rx="2"/><path class="gl-a" d="M455 232 V227 a6 6 0 0 1 12 0 V232"/>',
               '<text class="kn" x="560" y="290">PICKED. SLOT LOCKED.</text>']
    lay[4] += ['<path class="gl-l" d="M690 200 H726"/><rect class="gl-c" x="726" y="150" width="134" height="104" rx="14"/>',
               '<circle class="gl-a" cx="750" cy="176" r="10"/><path class="gl-a" d="M750 170 V176 L754 179"/><rect class="gl-f" x="768" y="172" width="72" height="8" rx="4"/>',
               '<rect class="gl-a" x="742" y="196" width="102" height="18" rx="9"/><circle class="gl-g" cx="830" cy="234" r="9"/><path class="gl-k" d="M825 234 l4 4 l7 -8"/>',
               '<text class="kn" x="726" y="138">REMINDER, NIGHT BEFORE</text>']
    layers = ''.join('<g class="kL k%d">%s</g>' % (k, ''.join(v)) for k, v in lay.items())
    svg = '<svg viewBox="40 60 840 260" aria-hidden="true">%s</svg>' % layers
    steps = [('A lead says yes', 'On the phone, in a message or on your website. Nobody has to call them back.'),
             ('It checks your calendar', 'Your hours, the jobs already booked, and the drive between them.'),
             ('It offers three real times', 'Not a link to figure out. Three times you can actually do.'),
             ('They pick, the slot locks', 'It lands on your calendar with the address and the job, so nobody else gets it.'),
             ('A reminder the night before', 'They reply C to confirm, or pick a new time without calling you.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('How a booking happens', 'From yes to your driveway, built up step by step.', txt, svg, 'fig. 02', '[One booking]', 'Each step adds one piece. Example business.').replace('<section class="zk">', '<section class="zk bq-zk">', 1)


def _bq_rules():
    days = ''.join('<label><input type="checkbox" data-d="%d"%s><span>%s</span></label>' % (k, ' checked' if k < 5 else '', d) for k, d in enumerate(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']))
    buf = ''.join('<label><input type="radio" name="bqb" value="%d"%s><span>%s</span></label>' % (v, ' checked' if v == 30 else '', t) for v, t in ((0, 'None'), (30, '30 min'), (60, '1 hour')))
    cap = ''.join('<label><input type="radio" name="bqc" value="%d"%s><span>%d</span></label>' % (v, ' checked' if v == 2 else '', v) for v in (1, 2, 3))
    js = ('<script>(function(){var r=document.getElementById("bqr");if(!r)return;var J=[[0,8,12],[1,9,11],[1,13,17],[2,8,10],[3,8,12],[4,10,15],[5,9,12]],D=["Mon","Tue","Wed","Thu","Fri","Sat"],g=r.querySelector(".bq-rg"),n=r.querySelector(".bq-rn b");'
          'function draw(){var on=[].map.call(r.querySelectorAll("[data-d]"),function(e){return e.checked}),bf=+r.querySelector("[name=bqb]:checked").value/60,cp=+r.querySelector("[name=bqc]:checked").value,h="",tot=0;'
          'for(var d=0;d<6;d++){var col="<div class=\\"bq-rc"+(on[d]?"":" off")+"\\"><p>"+D[d]+"</p><div>",cnt=0;'
          'for(var t=8;t<17;t++){var busy=J.some(function(j){return j[0]==d&&t<j[2]&&t+1>j[1]}),near=J.some(function(j){return j[0]==d&&t<j[2]+bf&&t+1>j[1]-bf});'
          'var c=busy?"j":(!on[d]||near||cnt>=cp)?"":"o";if(c=="o"){cnt++;tot++}col+="<i class=\\""+c+"\\"></i>"}h+=col+"</div></div>"}'
          'g.innerHTML=h;n.textContent=tot}r.addEventListener("change",draw);draw()})()</script>')
    return ('<section class="bq-r"><div class="w bq-ri"><div class="bq-rl"><p class="fu-lab">Your rules</p><h2>Your week, your hours. See what gets offered.</h2>'
            '<p>Pick the days you do estimates, the gap you want between jobs, and how many a day. Only real open times are offered.</p>'
            '<div class="bq-rf"><p>Days</p><div class="bq-rk">%s</div><p>Gap between jobs</p><div class="bq-rk">%s</div><p>Estimates a day, at most</p><div class="bq-rk">%s</div></div>'
            '<p class="bq-rn"><b>0</b> open times offered this week</p></div>'
            '<div class="bq-rw" id="bqr" data-in=".1"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><em>Open times</em><u>%s</u></div>'
            '<div class="bq-rx"><span><i class="g"></i>Your jobs</span><span><i class="o"></i>Offered to new leads</span></div><div class="bq-rg"></div></div></div>%s</section>'
            % (days, buf, cap, _MK, _EX, js)).replace('id="bqr" data-in=".1">', 'data-in=".1">', 1).replace('<section class="bq-r"><div class="w bq-ri">', '<section class="bq-r" id="bqr"><div class="w bq-ri">', 1)


def _bq_change():
    rows = [('Messages to book one estimate', '6', 'back and forth, over two days', '1', 'tap on a time they picked'),
            ('From yes to booked', '2 days', 'while they ask someone else', '12 min', 'including after hours'),
            ('Estimates nobody showed up for', '4', 'a month', '1', 'a month, with a reminder the night before')]
    r = ''.join('<div class="dbf-r"><p class="dbf-l">%s</p><div class="dbf-b"><b>%s</b><span>%s</span></div><i aria-hidden="true"></i><div class="dbf-a"><b>%s</b><span>%s</span></div></div>' % x for x in rows)
    return ('<section class="dbf bq-x"><div class="w dbf-i"><div class="dbf-h"><p class="fu-lab">What changes for you</p><h2>Off the phone in the evening. <em>Booked anyway.</em></h2></div>'
            '<div class="dbf-t" data-in=".1"><div class="dbf-hd"><span></span><span>Before</span><i></i><span>With booking</span></div>%s</div>'
            '<p class="dbf-x">One example month at an example business, sample data. Your audit works out your own numbers.</p></div></section>' % r)


def _bq_end():
    steps = [('Your hours and your calendar', 'Which days you do estimates, how long they take, and the calendar you already use.'),
             ('Your words', 'How the offer and the reminder sound, so it reads like you.'),
             ('Live, and watched', 'We read the first weeks of bookings and adjust.')]
    qs = [('Which calendar does it use?', 'The one you already use. If you don&rsquo;t have one, we set one up.'), ('Can I block time off?', 'Yes. Block it on your calendar and nothing gets booked there.'), ('Can it book for more than one person?', 'Yes. Each person has their own calendar and job types.'), ('What if I want to approve each booking?', 'It can hold bookings for your yes first. Most owners turn that off after a week.'), ('What if they need to move it?', 'They reply to the reminder and pick a new time. You don&rsquo;t have to.'), ('What does the audit cost?', 'Nothing. It&rsquo;s free, and you keep the plan whether or not you work with us.')]
    return ('<section class="bq-e"><div class="w bq-ei"><div class="bq-ea"><p class="fu-lab">Getting set up</p><h2>Three steps. You only do the first.</h2><ol>%s</ol></div>'
            '<div class="bq-eq"><p class="fu-lab">Questions</p>%s</div></div></section>'
            % (''.join('<li><span>0%d</span><b>%s</b><p>%s</p></li>' % (k + 1, a, b) for k, (a, b) in enumerate(steps)),
               ''.join('<details><summary>%s</summary><p>%s</p></details>' % (ap(a), ap(b)) for a, b in qs)))


BOOKING = (_bq_hero() + _bq_problem() + _bq_why() + _bq_fill() + _bq_draw() + _bq_rules() + _bq_change() + _bq_end() + CL + _zs_script())
