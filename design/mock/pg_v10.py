# Dispatch and Job updates, version 10: written from scratch.
# Built from the homepage's own pieces (statement, side-nav leak blocks, cards, pills, question list)
# with drawings made for each page. Every new class starts with zz- (shared), zd- (dispatch) or zj- (job updates).
# exec'd from mk_pages.py just before PAGES, so BOOK, AUDITLINK, CL, H, ap, _jdh, _jdm are in scope.

_MK = H.mark
_PH = H.PHONE
_OK = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 5 8.6l4.6-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
_NO = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m3.6 3.6 4.8 4.8m0-4.8-4.8 4.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
_EX = 'Example business, sample data'


def _hr(h):
    h = int(h)
    return '12 PM' if h == 12 else ('%d AM' % h if h < 12 else '%d PM' % (h - 12))


def _bar(c):  # Attio colours, solid, the way the homepage's bar chart uses them
    return {'Install': 'zz-cb', 'Repair': 'zz-ca', 'Service': 'zz-ct', 'Estimate': 'zz-ch', 'Urgent': 'zz-cr'}[c]


def _zs_script():
    # one small engine for this page: --z is how far an element has travelled through the screen (0 to 1)
    return ('<script>(function(){var els=[].slice.call(document.querySelectorAll("[data-zs]"));if(!els.length)return;var t=false;'
            'function f(){t=false;var vh=innerHeight;els.forEach(function(e){var r=e.getBoundingClientRect(),a=+(e.getAttribute("data-zs")||.8),'
            'z=(vh*a-r.top)/(r.height*.55+vh*.35);z=z<0?0:z>1?1:z;e.style.setProperty("--z",z.toFixed(4))})}'
            'function q(){if(!t){t=true;requestAnimationFrame(f)}}addEventListener("scroll",q,{passive:true});addEventListener("resize",q);f()})();</script>')


# ============================================================ DISPATCH ============================================================
_DJ = [  # lane, start, end, who, type
    (0, 8, 10.5, 'Kim A.', 'Install'), (0, 11, 12.5, 'Ortiz', 'Repair'), (0, 13.5, 15, 'Lee', 'Estimate'),
    (1, 8, 10, 'Jordan P.', 'Repair'), (1, 10.5, 13, 'Patel', 'Install'), (1, 14, 15, 'New number', 'Estimate'),
    (2, 8.5, 10, 'Rivera', 'Service'), (2, 11, 12, 'Chen', 'Estimate')]


def _x(h, a=7, b=17):
    return (h - a) / (b - a)


def _zd_hero():
    hrs = ''.join('<span style="--x:%.4f">%s</span>' % (_x(h), _hr(h)) for h in range(7, 18, 2))
    bars = []
    for k, (ln, a, b, who, t) in enumerate(_DJ):
        cls = '%s zd-j%d' % (_bar(t), k)
        tail = '<s></s>' if k == 3 else ''
        bars.append('<div class="zd-b %s" style="--y:%d;--a:%.4f;--w:%.4f"><b>%s</b><span>%s</span>%s</div>' % (cls, ln, _x(a), _x(b) - _x(a), who, t, tail))
    ghost = '<i class="zd-gh" style="--y:1;--a:%.4f;--w:%.4f"></i>' % (_x(14), _x(15) - _x(14))
    crews = [('Crew one', 'Alex, Dee', 'zz-cb'), ('Crew two', 'Marco, Kai', 'zz-ca'), ('Crew three', 'Ruth, Leo', 'zz-ct')]
    side = ''.join('<div class="zd-cr"><i class="%s"></i><div><b>%s</b><span>%s</span></div></div>' % (c, n, m) for n, m, c in crews)
    log = [('10:12', 'Crew two is running 45 minutes long', 'zz-pr', 'Running long'), ('10:13', 'Patel moved to 11:15, told by text', 'zz-pb', 'Moved'),
           ('10:13', 'New number moved to crew three', 'zz-pb', 'Moved'), ('10:14', 'Day rebuilt. Nobody was called', 'zz-pt', 'Done')]
    rows = ''.join('<div class="zd-lr zd-l%d"><span>%s</span><p>%s</p><em class="zz-p %s">%s</em></div>' % (k, t, x, c, pl) for k, (t, x, c, pl) in enumerate(log))
    ran = ['10:12&nbsp; Job ran long, crew two', '10:13&nbsp; Patel moved to 11:15', '10:13&nbsp; Patel told by text', '10:13&nbsp; New number to crew three', '10:14&nbsp; Calls you made: 0']
    return ('<section class="zd-h"><div class="w hm-t"><a class="hm-p" href="/free-audit">Scheduling and dispatch<i></i></a><h1>The right crew on the right job.</h1>'
            '<p class="sub">Jobs are placed by who can do them, where they are and how long they take. When the day changes, it is rebuilt and everyone is told.</p>'
            '<div class="cta">%s%s</div></div>'
            '<div class="w zd-st"><div class="zz-win zd-win"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><span>Schedule &middot; Thursday</span><em>%s</em></div>'
            '<div class="zd-in"><div class="zd-side"><p>Crews</p>%s<div class="zd-sum"><span>Jobs today</span><b>8</b></div><div class="zd-sum"><span>Calls you made</span><b>0</b></div></div>'
            '<div class="zd-cal"><div class="zd-hd">%s</div><div class="zd-tr">%s%s<i class="zd-now"><u>10:12</u></i></div></div>'
            '<div class="zd-log"><p>Changes today</p>%s</div></div></div>'
            '<div class="zz-fl zd-nt"><i class="zz-app">%s</i><div><span>Crew two &middot; now</span><b>Patel moved to 11:15</b><p>The job before is running long.</p></div></div>'
            '<div class="zz-fl zd-ran"><p>&gt; What happened</p>%s</div></div></section>'
            % (AUDITLINK, BOOK, _MK, _EX, side, hrs, ''.join(bars), ghost, rows, _MK,
               ''.join('<span class="zd-r%d">%s</span>' % (k, x) for k, x in enumerate(ran))))


def _zd_runs_long():
    hrs = ''.join('<span style="--x:%.4f">%s</span>' % (_x(h, 8, 16), _hr(h)) for h in range(8, 17, 2))
    def b(ln, a, e, who, t, extra='', cls=''):
        return '<div class="zd-ab %s %s" style="--y:%d;--a:%.4f;--w:%.4f"><b>%s</b>%s</div>' % (_bar(t), cls, ln, _x(a, 8, 16), _x(e, 8, 16) - _x(a, 8, 16), who, extra)
    lanes = (b(0, 8, 10, 'Jordan P.', 'Repair') + b(0, 10.5, 13, 'Patel', 'Install') + b(0, 14, 15, 'New number', 'Estimate')
             + b(1, 8, 10, 'Jordan P.', 'Repair', '<s></s>', 'zd-ov') + b(1, 10.5, 13, 'Patel', 'Install', '', 'zd-mv')
             + '<i class="zd-agh" style="--y:1;--a:%.4f;--w:%.4f"><span>To crew three</span></i>' % (_x(14, 8, 16), _x(15, 8, 16) - _x(14, 8, 16)))
    main = ('<div class="cd zd-a1"><div class="zz-hd"><div><b>Crew two, Thursday</b><span>The same day, before and after 10:12 AM</span></div><em>%s</em></div>'
            '<div class="zd-ak"><span><i class="zz-ca"></i>Repair</span><span><i class="zz-cb"></i>Install</span><span><i class="zz-ch"></i>Estimate</span><span><i class="zz-cr"></i>Running long</span></div>'
            '<div class="zd-ag"><div class="zd-al"><span>As booked</span><span>Rebuilt</span></div><div class="zd-at">%s<i class="zd-a10"></i></div></div><div class="zd-ax">%s</div></div>' % (_EX, lanes, hrs))
    ta = ('<div class="cd ta"><div class="fk">10:13 AM, one update</div><div class="ta-t">2 jobs moved. 4 people told.</div>'
          '<div class="ta-b"><i class="a"></i><i class="a"></i><i class="a"></i><i class="a"></i></div>'
          '<dl><div><dt>Customers told by text</dt><dd>2</dd></div><div><dt>Crews updated</dt><dd>2</dd></div><div><dt>Calls you made</dt><dd>0</dd></div></dl></div>')
    calls = [('Crew two', 'Push the next job back', '4 min'), ('Patel', 'Does 11:15 still work?', '4 min'), ('Crew three', 'Can you take the 2 PM?', '5 min'),
             ('New number', 'Crew three is coming instead', '3 min'), ('Your office', 'Fix the board', '6 min')]
    lg = ('<div class="cd lg"><div class="lg-h"><b>Your phone</b><span>10:15 to 10:41 AM</span></div>%s</div>'
          % ''.join('<div class="lg-r"><u>%s</u><div><b>%s</b><span>%s</span></div><em class="y">%s</em></div>' % (_PH, a, b2, t) for a, b2, t in calls))
    sm = ('<div class="cd sm">%s<div class="sm-r t"><span><i></i>Calls you made</span><b>0</b></div></div>'
          % ''.join('<div class="sm-r"><span><i></i>%s</span><b>Told</b></div>' % n for n in ('Crew two', 'Crew three', 'Patel', 'New number')))
    return ('<article class="lk-b" id="dp-1"><div class="lk-s"><p class="bs">A job runs 45 minutes long. <span>Thursday, 10:12 AM: crew two is still at the first job, and three more customers are waiting on them.</span></p></div>'
            '<div class="lk-p"><div class="lk-pi zd-pi" data-in=".1">%s%s</div></div>'
            '<div class="lk-2"><div><h3>Without it.</h3><p>You find out when a customer calls. Then you ring everyone the delay touches, one at a time. That is most of half an hour.</p>%s</div>'
            '<div><h3>With it.</h3><p>Everyone the delay touches hears at once. The board is already right by the time you look at your phone.</p>%s</div></div></article>'
            % (main, ta, lg, sm))


def _zd_who():
    crews = [('Crew one', 'Alex, Dee', (1, 1, 1), '11:15', ('zz-pt', 'Best fit'), 'zz-cb'),
             ('Crew two', 'Marco, Kai', (1, 1, 1), '2:30', ('zz-py', 'Running long'), 'zz-ca'),
             ('Crew three', 'Ruth, Leo', (0, 1, 0), '9:00', ('zz-py', 'West side today'), 'zz-ct')]
    rows = ''.join('<div class="zd-wr%s" style="--k:%d"><div class="zd-wc"><i class="%s"></i><div><b>%s</b><span>%s</span></div></div>%s<span class="zd-wf">%s</span><em class="zz-p %s">%s</em></div>'
                   % (' on' if k == 0 else '', k, dot, n, m, ''.join('<span class="zd-ck %s" style="--c:%d">%s</span>' % ('y' if v else 'n', c, _OK if v else _NO) for c, v in enumerate(ck)), fr, pc, pt)
                   for k, (n, m, ck, fr, (pc, pt), dot) in enumerate(crews))
    main = ('<div class="cd zd-w1"><div class="zz-hd"><div><b>New job: install, two people</b><span>2 Oak Way, east side &middot; 2.5 hours &middot; Thursday</span></div><em>%s</em></div>'
            '<div class="zd-wn"><span>Needs</span><em class="zz-p zz-py">Ladder</em><em class="zz-p zz-py">Two people</em><em class="zz-p zz-py">East side</em></div>'
            '<div class="zd-wh"><span>Crew</span><span>Ladder</span><span>Two people</span><span>East side</span><span>Free at</span><span></span></div>%s</div>' % (_EX, rows))
    ta = ('<div class="cd ta"><div class="fk">Booked 9:58 AM</div><div class="ta-t">Crew one, Thursday at 11:15.</div>'
          '<dl><div><dt>Drive from the last job</dt><dd>6 min</dd></div><div><dt>Customer told</dt><dd>Yes</dd></div><div><dt>Times you touched it</dt><dd>0</dd></div></dl></div>')
    checks = [('Skills', 'Who has done this kind of job'), ('Equipment', 'What is already on the truck'), ('Area', 'Who is nearby that day'),
              ('Hours', 'Who is free, with your buffer'), ('Two-person jobs', 'Both people booked together')]
    lg = ('<div class="cd lg"><div class="lg-h"><b>Every new job</b><span>Checked against every crew</span></div>%s</div>'
          % ''.join('<div class="lg-r zd-lgc"><u>%s</u><div><b>%s</b><span>%s</span></div></div>' % (_OK, a, b2) for a, b2 in checks))
    sm = ('<div class="cd sm"><div class="sm-r"><span><i></i>Who does which jobs</span><b>By skill</b></div><div class="sm-r"><span><i></i>Buffer between jobs</span><b>20 min</b></div>'
          '<div class="sm-r"><span><i></i>Tell customers about changes</span><b>Yes</b></div><div class="sm-r"><span><i></i>Who can change the schedule</span><b>You, office</b></div></div>')
    return ('<article class="lk-b" id="dp-2"><div class="lk-s"><p class="bs">A new install comes in for Thursday. <span>It needs a ladder, two people, and a crew that is already on the east side.</span></p></div>'
            '<div class="lk-p"><div class="lk-pi zd-pi" data-in=".1">%s%s</div></div>'
            '<div class="lk-2"><div><h3>What it checks.</h3><p>Every crew, every time, before anything goes on the calendar. A job only goes to someone who can do it.</p>%s</div>'
            '<div><h3>What you decide.</h3><p>The rules are yours. Change one by sending us a text, and it is live the same day.</p>%s</div></div></article>'
            % (main, ta, lg, sm))


_DS = {'Y': (70, 330), 'A': (190, 92), 'B': (470, 110), 'C': (270, 300), 'D': (522, 318), 'E': (128, 202), 'F': (410, 222)}
_DBEF = ['Y', 'A', 'B', 'C', 'D', 'E', 'F', 'Y']
_DAFT = ['Y', 'E', 'A', 'B', 'F', 'D', 'C', 'Y']


def _zd_map():
    o = ['<rect class="zd-m0" width="600" height="400"/>', '<rect class="zd-mp" x="300" y="148" width="58" height="42" rx="4"/>']
    o += ['<path class="zd-ms" d="M%d 0V400"/>' % x for x in range(40, 600, 66)]
    o += ['<path class="zd-ms" d="M0 %dH600"/>' % y for y in range(30, 400, 56)]
    o += ['<path class="zd-mv" d="M0 156 L600 268"/>', '<path class="zd-mv" d="M336 0 V400"/>']
    pth = lambda seq: 'M' + ' L'.join('%d %d' % _DS[k] for k in seq)
    o.append('<path class="zd-mb" d="%s"/>' % pth(_DBEF))
    o.append('<path class="zd-ma" pathLength="1" d="%s"/>' % pth(_DAFT))
    o.append('<rect class="zd-my" x="59" y="319" width="22" height="22" rx="5"/><text class="zd-myl" x="70" y="358" text-anchor="middle">Yard</text>')
    for k in 'ABCDEF':
        x, y = _DS[k]
        o.append('<g class="zd-mk" transform="translate(%d %d)"><circle r="11.5"/><text class="l" y="4" text-anchor="middle">%s</text><text class="n" y="4" text-anchor="middle">%d</text></g>' % (x, y, k, _DAFT.index(k)))
    return '<svg viewBox="0 0 600 400" aria-hidden="true">%s</svg>' % ''.join(o)


def _zd_driving():
    main = ('<div class="cd zd-m1"><div class="zz-hd"><div><b>Crew two, Thursday</b><span>Six stops, two orders</span></div><em>%s</em></div>%s'
            '<div class="zd-mkey"><span><i class="b"></i>Order they were booked</span><span><i class="a"></i>Order they are driven</span></div></div>' % (_EX, _zd_map()))
    ta = ('<div class="cd ta"><div class="fk">Crew two, Thursday</div><div class="ta-t">28 miles, not 46.</div>'
          '<div class="zd-tb"><p><span>Booked</span><i class="g"></i></p><p><span>Driven</span><i class="b"></i></p></div>'
          '<dl><div><dt>Driving time</dt><dd>1 h 15</dd></div><div><dt>Before</dt><dd>2 h 10</dd></div><div><dt>Stops</dt><dd>6</dd></div></dl></div>')
    def sm(rows, tot):
        return '<div class="cd sm">%s<div class="sm-r t"><span><i></i>%s</span><b>%s</b></div></div>' % (''.join('<div class="sm-r"><span><i></i>%s</span><b>%s</b></div>' % r for r in rows), tot[0], tot[1])
    return ('<article class="lk-b" id="dp-3"><div class="lk-s"><p class="bs">Six stops, booked in the order the calls came in. <span>Crew two crosses the main road four times before lunch.</span></p></div>'
            '<div class="lk-p"><div class="lk-pi zd-pi" data-in=".1">%s%s</div></div>'
            '<div class="lk-2"><div><h3>As booked.</h3><p>Stops go on the calendar in the order people called, so the crew zigzags across town.</p>%s</div>'
            '<div><h3>As driven.</h3><p>Stops are grouped by area and put in a line. Jobs on the same side of town go to the same crew.</p>%s</div></div></article>'
            % (main, ta, sm([('Stops', '6'), ('Times across the main road', '4'), ('Driving time', '2 h 10')], ('Miles', '46')),
               sm([('Stops', '6'), ('Times across the main road', '1'), ('Driving time', '1 h 15')], ('Miles', '28'))))


def _zd_split():
    nav = ''.join('<li%s><a href="#dp-%d">%s</a></li>' % (' class="on"' if k == 0 else '', k + 1, t) for k, t in enumerate(('When a job runs long', 'Who gets the job', 'Driving across town')))
    return ('<section class="st st2"><div class="w st-i"><span class="lb">The problem</span><p class="st-t">One job runs long and the whole afternoon moves. <span>Then someone spends it on the phone, moving crews and warning customers. Usually that someone is you. Here are three days it changes.</span></p></div></section>'
            '<section class="lk zd-lk"><div class="w lk-g"><aside class="lk-n"><ul>%s</ul></aside><div class="lk-m">%s%s%s</div></div></section>'
            % (nav, _zd_runs_long(), _zd_who(), _zd_driving()))


def _zd_dark():
    jobs = [(0, 8, 10.5, 'Kim A.'), (0, 11, 12.5, 'Ortiz'), (0, 13.5, 15, 'Lee'), (1, 8, 10, 'Jordan P.'), (1, 10.5, 13, 'Patel'), (1, 14, 15, 'New number'), (2, 8.5, 10, 'Rivera'), (2, 11, 12, 'Chen')]
    bars = ''.join('<div class="zd-db zd-d%d" style="--y:%d;--a:%.4f;--w:%.4f"><b>%s</b>%s</div>' % (k, ln, _x(a), _x(b) - _x(a), w, '<s></s>' if k == 3 else '') for k, (ln, a, b, w) in enumerate(jobs))
    hrs = ''.join('<span style="--x:%.4f">%s</span>' % (_x(h), _hr(h)) for h in range(7, 18, 2))
    return ('<section class="zd-dk"><div class="w zd-dki"><p class="zd-dkl">[One Thursday]</p><h2>The day adjusts without you making the calls.</h2>'
            '<div class="zd-dd" data-zs=".85"><div class="zd-dl"><span>Crew one</span><span>Crew two</span><span>Crew three</span></div>'
            '<div class="zd-dt"><div class="zd-dh">%s</div><div class="zd-dtr">%s<i class="zd-dph"><u></u></i></div></div></div>'
            '<p class="figc dkc"><span>fig. 01</span><b>[Thursday]</b>As the day passes 10:12, a job runs long and the board rebuilds itself.</p></div></section>' % (hrs, bars))


_DSIT = [('A job runs long', 'The next jobs move and the customers are told.', 'long'),
         ('Someone calls in sick', 'Their jobs go to whoever is free, or are rebooked.', 'sick'),
         ('An urgent job comes in', 'Slotted into the nearest free gap.', 'urgent'),
         ('A job needs a part first', 'Booked for after the part arrives.', 'part'),
         ('Two jobs on opposite sides of town', 'Swapped so each crew stays on one side.', 'swap'),
         ('A job needs two people', 'Both are booked together.', 'two'),
         ('A customer isn&rsquo;t home', 'The crew moves on and the visit is rebooked.', 'home'),
         ('End of the day', 'You get what got done and what moved.', 'end')]


def _zd_glyph(k):
    # small drawings, one per situation; 160 x 56
    R = lambda x, y, w, c, extra='': '<rect class="%s" x="%d" y="%d" width="%d" height="14" rx="3"%s/>' % (c, x, y, w, extra)
    g = {
        'long': R(6, 21, 56, 'g-a') + '<rect class="g-rh" x="62" y="21" width="26" height="14" rx="0"/>' + R(96, 21, 58, 'g-b', ' opacity=".25"') + R(112, 21, 42, 'g-b'),
        'sick': R(6, 10, 60, 'g-t') + R(74, 10, 50, 'g-b') + '<path class="g-x" d="M4 40 H156"/>' + R(10, 33, 44, 'g-n') + R(70, 33, 50, 'g-n') + '<path class="g-rl" d="M4 40 H156"/>',
        'urgent': R(6, 21, 46, 'g-b') + R(60, 21, 34, 'g-r') + R(102, 21, 52, 'g-t'),
        'part': R(6, 21, 46, 'g-a') + '<rect class="g-d" x="60" y="21" width="40" height="14" rx="3"/>' + '<path class="g-ar" d="M80 13 v-6 h52 v12"/>' + R(108, 21, 46, 'g-b'),
        'swap': '<circle class="g-o" cx="22" cy="28" r="8"/><circle class="g-f" cx="138" cy="28" r="8"/><path class="g-sw" d="M34 22 C70 6 92 6 126 22"/><path class="g-sw" d="M126 34 C92 50 70 50 34 34"/>',
        'two': R(6, 10, 70, 'g-b') + R(6, 33, 70, 'g-b') + '<path class="g-ln" d="M84 17 h10 v23 h-10"/>' + R(102, 21, 52, 'g-a'),
        'home': R(6, 21, 46, 'g-t') + '<rect class="g-st" x="58" y="21" width="40" height="14" rx="3"/><path class="g-xx" d="M64 28 H92"/>' + R(104, 21, 50, 'g-b'),
        'end': ''.join('<rect class="g-t" x="%d" y="%d" width="10" height="10" rx="2"/>' % (6 + i * 14, 23) for i in range(7)) + '<rect class="g-n" x="104" y="23" width="10" height="10" rx="2"/><path class="g-ck" d="M124 28 l5 5 l10 -11"/>',
    }[k]
    return '<svg viewBox="0 0 160 56" aria-hidden="true">%s</svg>' % g


def _zd_sit():
    cards = ''.join('<div class="zd-sc"><div class="zd-sg">%s</div><h3>%s</h3><p>%s</p></div>' % (_zd_glyph(g), t, d) for t, d, g in _DSIT)
    return ('<section class="zd-sit"><div class="w zd-siti"><div class="zd-sh"><p class="fu-lab">Every situation</p><h2>When the day changes, the board keeps up.</h2>'
            '<p>Eight things that happen on a normal week. Each one is handled the moment it happens, and the people it touches are told.</p></div>'
            '<div class="zd-sgd">%s</div></div></section>' % cards)


def _zz_setup(need, ours):
    steps = [('The free audit', 'Fifteen minutes, one call. We look at how the day is run now.'), ('Built and tested with you', 'On a real week of your jobs, before anything goes live.'),
             ('Live, and watched', 'Sam watches it and adjusts it over the first weeks.')]
    return ('<section class="zz-su"><div class="w zz-sui"><div class="zz-suh"><p class="fu-lab">Getting set up</p><h2>Three steps, and you only do the first one.</h2></div>'
            '<div class="zz-sus">%s</div><div class="zz-sul"><div><p>What we need from you</p><ul>%s</ul></div><div><p>What we take care of</p><ul>%s</ul></div></div></div></section>'
            % (''.join('<div><span>[0%d]</span><b>%s</b><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps)),
               ''.join('<li>%s</li>' % x for x in need), ''.join('<li>%s</li>' % x for x in ours)))


def _zz_faq(qs):
    return ('<section class="fx fx-q"><div class="w fx-i"><div class="fx-h"><p class="fu-lab">Questions</p><h2>Everything else you&rsquo;d ask.</h2></div><dl class="fx-ql">%s</dl></div></section>'
            % ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % (ap(q), ap(a)) for q, a in qs))


_DQ = [('Does it replace my scheduling software?', 'No. It works with the calendar you already use and does the arranging for you.'),
       ('Can I override it?', 'Always. Move anything yourself and it works around you.'),
       ('Does my team need a new app?', 'No. They see their day in what they use now, or on a simple page on their phone.'),
       ('Does it track my team\'s location?', 'Only if you want it to, and only during work hours.'),
       ('What does the audit cost?', 'Nothing. It is free, and you keep the plan whether or not you work with us.'),
       ('Who builds it?', 'Sam does. He builds and watches every client\'s system himself, and takes on a few businesses at a time.')]

DISPATCH = (_zd_hero() + _zd_split() + _zd_dark() + _zd_sit()
            + _zz_setup(['Your working hours and crews', 'How long each kind of job takes', 'Which crew can do what'],
                        ['Connect the calendar you already use', 'Write every message in your voice', 'Watch the first weeks and adjust'])
            + _zz_faq(_DQ) + CL + _zs_script())


# ============================================================ JOB UPDATES ============================================================
_JV = [('KA', 'Kim A.', '14 Elm Ct', 'Alex', '1 to 3 PM', None, None),
       ('LE', 'Lee', '8 Birch Rd', 'Marco', '3 to 5 PM', ('zz-py', 'Booked'), 'Booking confirmed &middot; Mon'),
       ('OR', 'Ortiz', '31 Hill St', 'Dee', '11 AM to 1 PM', ('zz-pt', 'Done'), 'Done, photos sent &middot; 12:40'),
       ('RI', 'Rivera', '90 Pine St', 'Ruth', '9 to 11 AM', ('zz-pt', 'Done'), 'Done, photos sent &middot; 10:52'),
       ('CH', 'Chen', '5 Lake Dr', 'Kai', '4 to 6 PM', ('zz-py', 'Booked'), 'Booking confirmed &middot; Tue')]
_JKIM = [('zz-pb', 'On the way', 'On the way, arriving 2:10 &middot; 1:48'), ('zz-pa', 'Running late', 'New arrival 2:25 &middot; 2:02'),
         ('zz-pb', 'Started', 'Work started &middot; 2:31'), ('zz-pt', 'Done', 'Done, two photos sent &middot; 3:54')]


def _zj_hero():
    rows = []
    for ini, n, addr, crew, win, st, last in _JV:
        if st is None:
            stc = '<span class="zj-cy">%s</span>' % ''.join('<em class="zz-p %s zj-s%d">%s</em>' % (c, k, t) for k, (c, t, x) in enumerate(_JKIM))
            lac = '<span class="zj-cy">%s</span>' % ''.join('<i class="zj-s%d">%s</i>' % (k, x) for k, (c, t, x) in enumerate(_JKIM))
        else:
            stc = '<em class="zz-p %s">%s</em>' % st
            lac = '<i>%s</i>' % last
        rows.append('<div class="zj-tr%s"><div class="zj-c"><i class="zj-av">%s</i><div><b>%s</b><span>%s</span></div></div><span>%s</span><span>%s</span><div>%s</div><div class="zj-la">%s</div></div>'
                    % (' on' if st is None else '', ini, n, addr, crew, win, stc, lac))
    steps = ''.join('<div class="zj-st zj-t%d"><i></i><span>%s</span></div>' % (k, t) for k, t in enumerate(('Booked', 'On the way', 'Started', 'Done')))
    return ('<section class="zd-h zj-h"><div class="w hm-t"><a class="hm-p" href="/free-audit">Job updates<i></i></a><h1>Customers know when you are coming.</h1>'
            '<p class="sub">They are told when the crew is on the way, when the job starts and when it is done, without anyone in your office sending a text.</p>'
            '<div class="cta">%s%s</div></div>'
            '<div class="w zd-st zj-stg"><div class="zz-win zj-win"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><span>Job updates &middot; Thursday</span><em>%s</em></div>'
            '<div class="zj-th"><span>Customer</span><span>Crew</span><span>Window</span><span>Status</span><span>Last update</span></div>%s'
            '<div class="zj-ft"><span>Updates sent today <b>14</b></span><span>Texts your office typed <b>0</b></span><span>&ldquo;Where are you&rdquo; calls <b class="g">0</b></span></div></div>'
            '<div class="zz-fl zj-rec"><div class="zj-rh"><i class="zj-av">KA</i><div><b>Kim A.</b><span>Repair with Alex &middot; 1 to 3 PM</span></div></div>'
            '<div class="zj-trk">%s<u></u></div><dl><div><dt>Updates sent</dt><dd><span class="zj-cy"><i class="zj-s0">2</i><i class="zj-s1">3</i><i class="zj-s2">4</i><i class="zj-s3">5</i></span></dd></div>'
            '<div><dt>Calls to your office</dt><dd class="g">0</dd></div></dl></div></div></section>'
            % (AUDITLINK, BOOK, _MK, _EX, ''.join(rows), steps))


_JAX = (13, 16.5)


def _ax(h):
    return (h - _JAX[0]) / (_JAX[1] - _JAX[0])


def _zj_afternoon():
    def hm(h):
        hh = int(h); mm = round((h - hh) * 60)
        return '%d:%02d' % (hh - 12 if hh > 12 else hh, mm)
    wo = [(13.0, 'Window opens', 'n', 'b', ''), (14.25, 'Kim calls: where are you?', 'r', 't', ''), (14.4167, 'Crew turns up', 'n', 'b', ''), (16.333, 'Kim calls: is it done?', 'r', 't', 'e')]
    wi = [(13.8, 'On the way', 'b', 't', ''), (14.0333, 'Running late, now 2:25', 'a', 'b', ''), (14.5167, 'Started', 'b', 't', ''), (15.9, 'Done, with photos', 't', 't', '')]
    def row(ev, cls):
        o = []
        for t, lab, c, pos, end in ev:
            x = _ax(t)
            o.append('<div class="zj-ev zj-%s %s%s" style="--x:%.4f"><i>%s</i><span><b>%s</b>%s</span></div>'
                     % (c, 'zj-up' if pos == 't' else 'zj-dn', ' zj-e' if end else '', x, _PH if c == 'r' else '', hm(t), lab))
        return '<div class="zj-row %s"><p>%s</p><div class="zj-ln">%s</div></div>' % (cls, 'Without updates' if cls == 'wo' else 'With updates', ''.join(o))
    hrs = ''.join('<span style="--x:%.4f">%s</span>' % (_ax(h), _hr(h)) for h in (13, 14, 15, 16))
    band = '<i class="zj-late" style="--a:%.4f;--w:%.4f"><span>15 min late, both times</span></i>' % (_ax(14 + 10 / 60), _ax(14 + 25 / 60) - _ax(14 + 10 / 60))
    main = ('<div class="cd zj-af"><div class="zz-hd"><div><b>Kim A., one Thursday afternoon</b><span>The same visit, told nothing and told everything</span></div><em>%s</em></div>'
            '<div class="zj-ch" data-zs=".9"><div class="zj-chi">%s%s%s<i class="zj-ph"></i></div><div class="zj-ax">%s</div></div></div>' % (_EX, band, row(wo, 'wo'), row(wi, 'wi'), hrs))
    ta = ('<div class="cd ta zj-ta"><div class="fk">Calls to your office</div><div class="ta-t">Two calls, or none.</div>'
          '<dl><div><dt>Without updates</dt><dd class="r">2</dd></div><div><dt>With updates</dt><dd>0</dd></div><div><dt>Texts your office typed</dt><dd>0</dd></div></dl></div>')
    return ('<section class="st st2"><div class="w st-i"><span class="lb">One afternoon</span><p class="st-t">Same visit, same delay. <span>The crew ran 15 minutes late both times. Without updates, Kim fills the silence by calling your office. With them, she never needs to.</span></p></div></section>'
            '<section class="zj-afs"><div class="w zj-afi"><div class="lk-p"><div class="lk-pi zj-pi">%s%s</div></div>'
            '<p class="figc"><span>fig. 01</span><b>[One afternoon]</b>Kim&rsquo;s afternoon, twice. Red marks are calls to your office.</p></div></section>' % (main, ta))


_JSTEPS = [('On my way', 'One tap when the crew leaves.', 'Kim gets a text with an arrival time worked out from where the crew is.', '1:48', 'Alex is on the way. Arriving about 2:10.'),
           ('Running late', 'Nobody taps anything.', 'When the job before runs over, the next customer hears about it before they start to wonder.', '2:02', 'Running about 15 minutes behind. New arrival 2:25.'),
           ('Started', 'Logged when the crew arrives.', 'Kim knows work has begun and roughly when it will finish.', '2:31', 'Work has started. Should be done around 4 PM.'),
           ('Done', 'One tap when the work is finished.', 'A done message goes out with photos, and the job is closed for invoicing.', '3:54', 'All done. Photos of the finished work below.')]


def _zj_how():
    txt = ''.join('<div class="zj-hs" data-k="%d"><span>[0%d]</span><h3>%s</h3><b>%s</b><p>%s</p></div>' % (k, k + 1, a, b, c) for k, (a, b, c, t, m) in enumerate(_JSTEPS))
    notes = ''.join('<div class="zj-nt zj-n%d"><i class="zz-app">%s</i><div><span>Cinder Revenue &middot; %s PM</span><p>%s</p></div></div>' % (k, _MK, t, m) for k, (a, b, c, t, m) in enumerate(_JSTEPS))
    clock = '<span class="zj-clk">%s</span>' % ''.join('<i class="zj-c%d">%s</i>' % (k, t) for k, (a, b, c, t, m) in enumerate(_JSTEPS))
    crew = ('<div class="zj-cp"><div class="zj-cph"><b>Today</b><span>Alex</span></div><div class="zj-job"><span>1 to 3 PM</span><b>Kim A.</b><p>Repair &middot; 14 Elm Ct</p></div>'
            '<div class="zj-auto"><i></i>Job before running long. Kim told.</div>'
            '<div class="zj-btn"><i class="b0">On my way</i><i class="b2">Arrived</i><i class="b3">Done</i></div><div class="zj-pics"><i></i><i></i></div></div>')
    return ('<section class="zj-hw"><div class="w zj-hwi"><div class="zj-hwh"><p class="fu-lab">How it works</p><h2>Your crew taps twice. The customer hears four times.</h2></div>'
            '<div class="zj-sp"><div class="zj-tx">%s</div><div class="zj-sk"><div class="zj-stage" data-st="-1">'
            '<div class="zj-dev"><p>Alex&rsquo;s phone</p>%s</div><div class="zj-wire"><i></i></div><div class="zj-dev"><p>Kim&rsquo;s phone</p><div class="zj-lock">%s<span class="zj-day">Thursday</span>%s</div></div>'
            '</div><p class="zj-x">%s</p></div></div></div>'
            '<script>(function(){var g=document.querySelector(".zj-sp"),s=document.querySelector(".zj-stage");if(!g||!s)return;var ss=g.querySelectorAll(".zj-hs"),last=-9;'
            'function f(){var m=innerHeight*.58,i=-1;for(var k=0;k<ss.length;k++){if(ss[k].getBoundingClientRect().top<m)i=k}if(i!==last){last=i;s.setAttribute("data-st",i);for(var k=0;k<ss.length;k++)ss[k].classList.toggle("on",k===i)}requestAnimationFrame(f)}requestAnimationFrame(f)})();</script>'
            '</section>' % (txt, crew, clock, notes, _EX[0].upper() + _EX[1:] + '.'))


_JTAG = {'The crew is early': ('zz-pb', 'Change'), 'A part needs ordering': ('zz-py', 'Waiting'), 'A multi-day job': ('zz-pb', 'Daily'), "They're not home": ('zz-pr', 'Access'),
         'A question during the job': ('zz-pb', 'Question'), 'Weather delays outdoor work': ('zz-pa', 'Delay'), 'A change to the scope': ('zz-pr', 'Approval'), 'The visit is moved': ('zz-pb', 'Change')}


def _zj_exceptions():
    cards = ''.join('<div class="cd zj-xc"><div class="zj-xh"><em class="zz-p %s">%s</em><b>%s</b></div><p class="zj-xb">%s</p><span>%s</span></div>'
                    % (_JTAG.get(a, ('zz-py', 'Update'))[0], _JTAG.get(a, ('zz-py', 'Update'))[1], ap(a), ap(_jdm.get(a, b)), ap(b)) for a, b in _jdh)
    return ('<section class="zj-xs"><div class="w zj-xsi"><div class="zd-sh"><p class="fu-lab">Every situation</p><h2>When the day doesn&rsquo;t go to plan.</h2>'
            '<p>Eight things that go sideways on a normal week. Each one gets its own message, sent the moment it happens.</p></div>'
            '<div class="lk-p zj-xp"><div class="zj-xg">%s</div></div><p class="figc"><span>fig. 02</span><b>[Eight exceptions]</b>Example messages. Your wording replaces these.</p></div></section>' % cards)


def _zj_control():
    tg = [('On the way', 1), ('Running late', 1), ('Started', 1), ('Done', 1), ('Photos with the done message', 1), ('A daily update on longer jobs', 1)]
    left = ('<div class="cd zj-set"><div class="zz-hd"><div><b>Which updates go out</b><span>Settings, job updates</span></div></div>%s'
            '<div class="zj-sr"><span>Scope changes</span><em class="zz-p zz-py">Office approves first</em></div></div>'
            % ''.join('<div class="zj-sr"><span>%s</span><i class="zj-tg%s"></i></div>' % (a, ' on' if v else '') for a, v in tg))
    right = ('<div class="cd zj-tpl"><div class="zz-hd"><div><b>What each one says</b><span>On the way</span></div></div>'
             '<div class="zj-ed">Hi <u>first name</u>, <u>crew</u> is on the way. Arriving about <u>arrival time</u>.</div>'
             '<p class="zj-pv">Kim sees</p><div class="zj-bub">Hi Kim, Alex is on the way. Arriving about 2:10.</div>'
             '<p class="zj-nt2">Change any of these by sending us a text. Most changes are live the same day.</p></div>')
    return ('<section class="zj-ct"><div class="w zj-cti"><div class="zd-sh"><p class="fu-lab">You decide</p><h2>You make the calls. It follows them.</h2>'
            '<p>Which updates go out, what they say and who approves the sensitive ones. Written in your voice before anything is sent.</p></div>'
            '<div class="lk-p"><div class="zj-cg">%s%s</div></div></div></section>' % (left, right))


_JQ = [('Where does the timing come from?', 'Your calendar and, if you want, the crew marking a job started and finished.'),
       ('Does the crew need a new app?', 'No. One tap in the app they already use, or a text.'),
       ('Can customers reply?', 'Yes. Replies come to the office or the crew, your choice.'),
       ('What does the audit cost?', 'Nothing. It is free, and you keep the plan whether or not you work with us.'),
       ('Who builds it?', 'Sam does. He builds and watches every client\'s system himself, and takes on a few businesses at a time.')]

JOB_UPDATES = (_zj_hero() + _zj_afternoon() + _zj_how() + _zj_exceptions() + _zj_control()
               + _zz_setup(['Your working hours and crews', 'How you like customers spoken to', 'Which updates you want sent'],
                           ['Connect the calendar you already use', 'Write every message in your voice', 'Watch the first weeks and adjust'])
               + _zz_faq(_JQ) + CL + _zs_script())
