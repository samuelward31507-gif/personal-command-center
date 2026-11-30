# Dispatch and Job updates, version 11.
# Every page uses all four themes, each once and in its own place:
#   white  - the hero (a self-playing walkthrough with side windows synced to it) and the situations
#   grey   - the homepage-style evidence bands
#   black  - straight after the approved transition: words scroll on one side, a thin-line drawing builds on the other
#   dotted - one landing screen: a single centred statement, nothing else
# plus the page's own homepage-level transition (Dispatch: the playhead sweep; Job updates: the status bar).
# exec'd after pg_v10.py, so its helpers (_zd_runs_long, _zd_who, _zd_driving, _zj_afternoon, ...) are in scope.

def _hrs(a, b, step, x):
    return ''.join('<span style="--x:%.4f">%s</span>' % (x(h), _hr(h)) for h in range(a, b + 1, step))


def _zw(pill, h1, sub, tabs, screens, sides, title):
    """Self-playing walkthrough: three screens, 24 s loop, tabs and side windows move with it."""
    tb = ''.join('<div class="zw-tab zw-p%d"><i></i>%s</div>' % (k, t) for k, t in enumerate(tabs))
    sc = ''.join('<div class="zw-sc zw-p%d">%s</div>' % (k, s) for k, s in enumerate(screens))
    sd = ''.join('<div class="zz-fl zw-sd %s zw-p%d">%s</div>' % (pos, k, html) for k, (pos, html) in enumerate(sides))
    return ('<section class="zd-h zw-h"><div class="w hm-t"><a class="hm-p" href="/free-audit">%s<i></i></a><h1>%s</h1><p class="sub">%s</p><div class="cta">%s%s</div></div>'
            '<div class="w zw-st"><div class="zz-win zw-win"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><span>%s</span><em>%s</em></div>'
            '<div class="zw-in"><div class="zw-tabs"><p>Views</p>%s<div class="zw-prog"><i></i></div></div><div class="zw-main">%s</div></div></div>%s</div></section>'
            % (pill, h1, sub, AUDITLINK, BOOK, _MK, title, _EX, tb, sc, sd))


# ================================================================ DISPATCH ================================================================
def _zw_board():
    bars = ''.join('<div class="zw-jb %s" style="--y:%d;--a:%.4f;--w:%.4f;--k:%d"><b>%s</b><span>%s</span></div>' % (_bar(t), ln, _x(a), _x(b) - _x(a), k, who, t)
                   for k, (ln, a, b, who, t) in enumerate(_DJ))
    return ('<div class="zw-hd"><div><b>Thursday</b><span>8 jobs placed across three crews</span></div><em class="zz-p zz-pt">Placed for you</em></div>'
            '<div class="zw-bd"><div class="zw-bl"><span>Crew one</span><span>Crew two</span><span>Crew three</span></div>'
            '<div><div class="zd-hd">%s</div><div class="zw-tr">%s</div></div></div>' % (_hrs(7, 17, 2, _x), bars))


def _zw_crew():
    rows = [('8:00', 'Kim A.', 'Install &middot; 14 Elm Ct', 'zz-cb', ''), ('11:15', 'Patel', 'Install &middot; 2 Oak Way', 'zz-cb', '<em class="zz-p zz-pb">New</em>'),
            ('1:30', 'Lee', 'Estimate &middot; 8 Birch Rd', 'zz-ch', ''), ('3:30', 'Ortiz', 'Repair &middot; 31 Hill St', 'zz-ca', '')]
    return ('<div class="zw-hd"><div><b>Crew one, Thursday</b><span>Alex and Dee &middot; 4 stops &middot; 21 miles</span></div><em class="zz-p zz-py">On their phones</em></div>'
            '<div class="zw-cl">%s</div>' % ''.join('<div class="zw-cr" style="--k:%d"><span>%s</span><i class="%s"></i><div><b>%s</b><p>%s</p></div>%s</div>' % (k, t, c, n, d, x) for k, (t, n, d, c, x) in enumerate(rows)))


def _zw_day():
    nums = [('Jobs done', '7<small>/8</small>'), ('Moved', '2'), ('Rebooked', '1'), ('Miles', '85')]
    bars = [('Crew one', 86, 'zz-cb', '6.9 h'), ('Crew two', 74, 'zz-ca', '5.9 h'), ('Crew three', 68, 'zz-ct', '5.4 h')]
    return ('<div class="zw-hd"><div><b>End of day</b><span>Thursday, sent to your phone at 5:30 PM</span></div><em class="zz-p zz-py">Summary</em></div>'
            '<div class="zw-nm">%s</div><div class="zw-hb"><p class="zw-hbl">Hours on jobs, by crew</p>%s</div>'
            % (''.join('<div><span>%s</span><b>%s</b></div>' % (a, b) for a, b in nums),
               ''.join('<div class="zw-hr"><span>%s</span><div><i class="%s" style="--w:%d"></i></div><em>%s</em></div>' % (n, c, w, h) for n, w, c, h in bars)))


def _zd11_hero():
    sides = [('zw-l', '<p class="zw-k">New job booked &middot; 9:58 AM</p><b>Install, two people</b><span>2 Oak Way &middot; Thursday</span><div class="zw-ok"><i></i>Placed with crew one, 11:15</div>'),
             ('zw-r', '<div class="zw-nt"><i class="zz-app">%s</i><div><span>Crew one &middot; now</span><b>New job at 11:15</b><p>Patel, 2 Oak Way. Ladder on the truck.</p></div></div>' % _MK),
             ('zw-r', '<p class="zw-k">Text to you &middot; 5:30 PM</p><p class="zw-bub">Thursday: 7 of 8 jobs done, 2 moved, 1 rebooked. 85 miles. Nothing needs you.</p>')]
    return _zw('Scheduling and dispatch', 'The right crew on the right job.',
               'Jobs are placed by who can do them, where they are and how long they take. When the day changes, it is rebuilt and everyone is told.',
               ['Today&rsquo;s board', 'Crew one', 'End of day'], [_zw_board(), _zw_crew(), _zw_day()], sides, 'Schedule &middot; Thursday')


def _zd11_lines():
    """Black: four things it checks. Thin white lines, built layer by layer as the words scroll."""
    R = [(0, 'CREW 01'), (1, 'CREW 02'), (2, 'CREW 03')]
    Y = lambda r: 250 + r * 70
    o = []
    for r, lab in R:  # rails
        o.append('<text class="kl" x="40" y="%d">%s</text><path class="kr" d="M120 %d H560"/>' % (Y(r) + 4, lab, Y(r)))
        o.append(''.join('<path class="kt" d="M%d %d v6"/>' % (120 + i * 44, Y(r) - 3) for i in range(11)))
    # layer 0: what it needs, matched to who can do it
    l0 = ('<rect class="kb" x="250" y="96" width="150" height="54" rx="4"/><text class="kl" x="262" y="117">NEW JOB</text><text class="kv" x="262" y="137">INSTALL, 2 PEOPLE</text>'
          '<path class="kc on" d="M325 150 V198 Q325 210 313 210 H140 Q128 210 128 222 V242"/><path class="kc dx" d="M325 150 V186"/>'
          + ''.join('<g class="kx"><circle cx="128" cy="%d" r="7"/><path d="M124 %d l8 8 m0 -8 l-8 8"/></g>' % (Y(r), Y(r) - 4) for r in (1, 2))
          + '<circle class="kd" cx="128" cy="250" r="7"/><text class="kn" x="580" y="254">LADDER &middot; 2 PEOPLE</text>')
    # layer 1: where everyone is
    l1 = ('<g class="km">' + ''.join('<path class="kg" d="M%d 30 V180"/>' % x for x in range(420, 581, 32)) + ''.join('<path class="kg" d="M420 %d H580"/>' % y for y in range(30, 181, 30))
          + '<rect class="kp" x="489" y="81" width="12" height="12"/><text class="kl" x="507" y="92">JOB</text>'
          + '<circle class="kd" cx="452" cy="60" r="5"/><circle class="ko" cx="548" cy="150" r="5"/><circle class="ko" cx="436" cy="168" r="5"/>'
          + '<path class="ka" d="M456 63 L489 84"/><text class="kn" x="430" y="48">6 MIN</text><path class="ka f" d="M545 146 L499 93"/><text class="kn" x="540" y="128">22 MIN</text></g>')
    # layer 2: how long each job takes
    blk = [(0, 8, 10.5), (0, 11.25, 13.75), (1, 8, 10), (1, 10.5, 13), (2, 8.5, 10), (2, 11, 12)]
    X = lambda h: 120 + (h - 7) * 44
    l2 = ''.join('<rect class="kj" x="%.1f" y="%d" width="%.1f" height="22" rx="3"/>' % (X(a), Y(r) - 11, X(b) - X(a) - 4) for r, a, b in blk)
    l2 += '<path class="kbk" d="M%.1f %d v-6 H%.1f v6"/><text class="kn" x="%.1f" y="%d">2.5 H</text>' % (X(11.25), Y(0) - 18, X(13.75) - 4, X(12.2), Y(0) - 28)
    # layer 3: when it changes
    l3 = ('<rect class="kh" x="%.1f" y="%d" width="%.1f" height="22"/>' % (X(10) - 4, Y(1) - 11, X(10.75) - X(10)) +
          '<path class="kv2" d="M%.1f %d C%.1f %d %.1f %d %.1f %d"/>' % (X(11.6), Y(1) + 14, X(11.6), Y(1) + 40, X(12.6), Y(1) + 40, X(12.6), Y(1) + 14) +
          '<path class="kl2" d="M%.1f %d v-150"/><text class="kn w" x="%.1f" y="%d">10:13 REBUILT</text>' % (X(10.2), Y(2) + 24, X(10.2) + 8, Y(0) - 62))
    svg = ('<svg viewBox="20 20 640 450" aria-hidden="true">%s<g class="kL k0">%s</g><g class="kL k1">%s</g><g class="kL k2">%s</g><g class="kL k3">%s</g></svg>'
           % (''.join(o), l0, l1, l2, l3))
    steps = [('Who can do it', 'Every crew is checked for the skills and equipment the job needs. A job only goes to someone who can do it.'),
             ('Where they are', 'Of the crews that can, the one already nearby gets it, so nobody crosses town for one job.'),
             ('How long it takes', 'Each kind of job gets the time it really takes, with your buffer between stops.'),
             ('When it changes', 'A job runs long, someone calls in sick, an urgent one comes in. The day is rebuilt and everyone it touches is told.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('How it decides', 'Four things, checked every time anything changes.', txt, svg, 'fig. 01', '[Four checks]', 'Built one layer at a time, as the day is.')


def _zk_section(lab, h2, txt, svg, fn, fb, fc):
    return ('<section class="zk"><div class="w zk-i"><div class="zk-h"><p class="zk-l">[%s]</p><h2>%s</h2></div>'
            '<div class="zk-g"><div class="zk-tx">%s</div><div class="zk-sk"><div class="zk-v" data-st="-1">%s</div></div></div>'
            '<p class="figc dkc"><span>%s</span><b>%s</b>%s</p></div>'
            '<script>(function(){var g=document.currentScript.parentNode,v=g.querySelector(".zk-v");if(!v)return;var ss=g.querySelectorAll(".zk-s"),last=-9,L=v.querySelectorAll(".kL");'
            '[].forEach.call(L,function(l){[].forEach.call(l.querySelectorAll("path,line,polyline"),function(e){var c=e.getAttribute("class")||"";if(/kpl|kpd/.test(c))return;if(getComputedStyle(e).strokeDasharray!=="none")return;e.setAttribute("pathLength","1");e.classList.add("zd")})});'
            'function f(){var m=innerHeight*.6,i=-1,w=innerHeight*.38,sm=innerWidth<=860;for(var k=0;k<ss.length;k++){var t=ss[k].getBoundingClientRect().top;if(t<m)i=k;if(L[k])L[k].style.setProperty("--d",sm?1:Math.max(0,Math.min(1,(m+w-t)/w)).toFixed(3))}'
            'if(i!==last){last=i;v.setAttribute("data-st",i);for(var k=0;k<ss.length;k++)ss[k].classList.toggle("on",k<=i);pan(i)}requestAnimationFrame(f)}'
            'var ph=innerWidth<=860,sv=v.querySelector("svg"),vb=sv&&sv.viewBox.baseVal,Z=1.12;if(ph&&vb&&vb.width){sv.style.width=Math.round(vb.width*Z)+"px";sv.style.maxWidth="none";v.classList.add("zk-pan")}'
            'function pan(i){if(!ph||!vb||!vb.width)return;var l=L[Math.max(0,i)];if(!l)return;try{var b=l.getBBox()}catch(e){return}var W=v.clientWidth,cx=(b.x+b.width/2-vb.x)*Z,tx=b.width*Z>W-40?28-(b.x-vb.x)*Z:W/2-cx;tx=Math.min(0,Math.max(W-vb.width*Z,tx));sv.style.transform="translateX("+tx.toFixed(1)+"px)"}'
            'pan(0);requestAnimationFrame(f)})();</script>'
            '</section>' % (lab, h2, txt, svg, fn, fb, fc))


def _zz_dot(main, rest, credit):
    return ('<section class="zdot"><div class="w zdot-i"><h2>%s <span>%s</span></h2><p>%s</p></div></section>' % (main, rest, credit))


def _g11(k):
    """Situation drawings, thin lines, one accent each."""
    R = lambda x, y, w, cls='', h=14: '<rect class="q %s" x="%d" y="%d" width="%d" height="%d" rx="2.5"/>' % (cls, x, y, w, h)
    rail = '<path class="qr" d="M4 %d H156"/>'
    g = {
        'long': rail % 28 + R(8, 21, 50) + '<rect class="qh" x="58" y="21" width="22" height="14"/>' + R(86, 21, 30, 'qa') + R(120, 21, 34) + '<path class="qm" d="M86 44 h30"/><path class="qm" d="M110 41 l6 3 l-6 3"/>',
        'sick': rail % 16 + rail % 40 + R(10, 9, 40) + R(60, 9, 40) + R(10, 33, 44, 'qd') + R(64, 33, 40, 'qd') + '<path class="qx" d="M4 40 H156"/>' + '<path class="qm" d="M34 33 C34 24 34 24 34 24"/>',
        'urgent': rail % 28 + R(8, 21, 44) + R(58, 21, 32, 'qr2') + R(96, 21, 58) + '<path class="qm" d="M74 6 v10"/><path class="qm" d="M70 12 l4 4 l4 -4"/>',
        'part': rail % 34 + R(8, 27, 44) + R(58, 27, 40, 'qd') + R(104, 27, 50, 'qa') + '<circle class="qo" cx="78" cy="12" r="5"/><path class="qm" d="M83 12 H128 V22"/>',
        'swap': '<circle class="qo f" cx="24" cy="28" r="6"/><circle class="qo" cx="136" cy="28" r="6"/><path class="qm" d="M34 22 C66 4 94 4 126 22"/><path class="qm d" d="M126 34 C94 52 66 52 34 34"/>',
        'two': rail % 16 + rail % 40 + R(20, 9, 66, 'qa') + R(20, 33, 66, 'qa') + '<path class="qm" d="M92 16 h8 v24 h-8"/><path class="qm" d="M100 28 h16"/>',
        'home': rail % 28 + R(8, 21, 44) + '<rect class="q qd" x="58" y="21" width="40" height="14" rx="2.5"/><path class="qx" d="M62 28 H94"/>' + R(104, 21, 50, 'qa'),
        'end': ''.join('<rect class="q f" x="%d" y="22" width="11" height="11" rx="2"/>' % (6 + i * 15) for i in range(7)) + '<rect class="q" x="111" y="22" width="11" height="11" rx="2"/><path class="qc" d="M132 28 l5 5 l12 -12"/>',
    }[k]
    return '<svg viewBox="0 0 160 56" aria-hidden="true">%s</svg>' % g


def _zd11_sit():
    cards = ''.join('<div class="zd-sc"><div class="zd-sg">%s</div><h3>%s</h3><p>%s</p></div>' % (_g11(g), t, d) for t, d, g in _DSIT)
    return ('<section class="zd-sit"><div class="w zd-siti"><div class="zd-sh"><p class="fu-lab">Every situation</p><h2>When the day changes, the board keeps up.</h2>'
            '<p>Eight things that happen on a normal week. Each one is handled the moment it happens, and the people it touches are told.</p></div>'
            '<div class="zd-sgd">%s</div></div></section>' % cards)


DISPATCH = (_zd11_hero()
            + '<section class="st st2"><div class="w st-i"><span class="lb">The problem</span><p class="st-t">One job runs long and the whole afternoon moves. <span>Then someone spends it on the phone, moving crews and warning customers. Usually that someone is you. Three days, and what changes on each.</span></p></div></section>'
            + '<section class="lk zd-lk"><div class="w lk-g"><aside class="lk-n"><ul>%s</ul></aside><div class="lk-m">%s%s%s</div></div></section>'
            % (''.join('<li%s><a href="#dp-%d">%s</a></li>' % (' class="on"' if k == 0 else '', k + 1, t) for k, t in enumerate(('When a job runs long', 'Who gets the job', 'Driving across town'))),
               _zd_runs_long(), _zd_who(), _zd_driving())
            + DPSWEEP + _zd11_lines()
            + _zz_dot('The schedule stops living in your head.', 'It lives on the calendar, it fixes itself when the day changes, and everyone it touches hears about it.', 'Cinder Revenue &middot; Scheduling and dispatch')
            + _zd11_sit()
            + _zz_setup(['Your working hours and crews', 'How long each kind of job takes', 'Which crew can do what'],
                        ['Connect the calendar you already use', 'Write every message in your voice', 'Watch the first weeks and adjust'])
            + _zz_faq(_DQ) + CL + _zs_script())


# ================================================================ JOB UPDATES ================================================================
def _zw_visits():
    return ('<div class="zw-hd"><div><b>Today&rsquo;s visits</b><span>Thursday &middot; 5 visits &middot; 14 updates sent</span></div><em class="zz-p zz-pt">Sent for you</em></div>'
            '<div class="zj-th"><span>Customer</span><span>Crew</span><span>Window</span><span>Status</span><span>Last update</span></div>' + _zj_rows())


def _zj_rows():
    rows = []
    for k, (ini, n, addr, crew, win, st, last) in enumerate(_JV):
        if st is None:
            stc = '<span class="zj-cy">%s</span>' % ''.join('<em class="zz-p %s zw-q%d">%s</em>' % (c, i, t) for i, (c, t, x) in enumerate(_JKIM))
            lac = '<span class="zj-cy">%s</span>' % ''.join('<i class="zw-q%d">%s</i>' % (i, x) for i, (c, t, x) in enumerate(_JKIM))
        else:
            stc = '<em class="zz-p %s">%s</em>' % st
            lac = '<i>%s</i>' % last
        rows.append('<div class="zj-tr zw-row%s" style="--k:%d"><div class="zj-c"><i class="zj-av">%s</i><div><b>%s</b><span>%s</span></div></div><span>%s</span><span>%s</span><div>%s</div><div class="zj-la">%s</div></div>'
                    % (' on' if st is None else '', k, ini, n, addr, crew, win, stc, lac))
    return ''.join(rows)


def _zw_kim():
    ev = [('Booking confirmed', 'Sent automatically', 'Mon 10:02', 'zz-ch'), ('On the way, arriving 2:10', 'Sent when Alex tapped', '1:48 PM', 'zz-cb'),
          ('Running late, new time 2:25', 'Sent when the job before ran over', '2:02 PM', 'zz-ca'), ('Kim replied', '&ldquo;No problem, thanks for the heads-up&rdquo;', '2:03 PM', 'zz-ch'),
          ('Work started', 'Logged when Alex arrived', '2:31 PM', 'zz-cb'), ('Done, with two photos', 'Sent when Alex tapped done', '3:54 PM', 'zz-ct')]
    return ('<div class="zw-hd"><div><b>Kim A.</b><span>14 Elm Ct &middot; Repair with Alex &middot; 1 to 3 PM</span></div><em class="zz-p zz-pb">Live</em></div>'
            '<div class="zw-feed">%s</div>' % ''.join('<div class="zw-ev" style="--k:%d"><i class="%s"></i><div><b>%s</b><span>%s</span></div><em>%s</em></div>' % (k, c, a, b, t) for k, (a, b, t, c) in enumerate(ev)))


def _zw_msgs():
    tp = [('On the way', 'Hi <u>first name</u>, <u>crew</u> is on the way. Arriving about <u>arrival</u>.'), ('Running late', 'Running about <u>minutes</u> behind. New arrival <u>arrival</u>.'),
          ('Started', 'Work has started. Should be done around <u>finish</u>.'), ('Done', 'All done. Photos of the finished work below.')]
    return ('<div class="zw-hd"><div><b>Messages</b><span>Written in your voice &middot; you approved all four</span></div><em class="zz-p zz-py">4 on</em></div>'
            '<div class="zw-tp">%s</div>' % ''.join('<div class="zw-t" style="--k:%d"><div><b>%s</b><p>%s</p></div><i class="zj-tg on"></i></div>' % (k, a, b) for k, (a, b) in enumerate(tp)))


def _zj11_hero():
    sides = [('zw-l', '<p class="zw-k">Alex&rsquo;s phone</p><b>Kim A. &middot; 1 to 3 PM</b><span>Repair, 14 Elm Ct</span><div class="zw-btn"><i class="on">On my way</i><i>Done</i></div>'),
             ('zw-r', '<div class="zw-nt"><i class="zz-app">%s</i><div><span>Cinder Revenue &middot; 1:48 PM</span><b>Alex is on the way</b><p>Arriving about 2:10.</p></div></div>' % _MK),
             ('zw-r', '<p class="zw-k">Calls to your office today</p><b class="zw-big">0</b><span>Nobody had to ask where the crew was.</span>')]
    return _zw('Job updates', 'Customers know when you are coming.',
               'They are told when the crew is on the way, when the job starts and when it is done, without anyone in your office sending a text.',
               ['Today&rsquo;s visits', 'Kim A.', 'Messages'], [_zw_visits(), _zw_kim(), _zw_msgs()], sides, 'Job updates &middot; Thursday')


def _zj11_after():
    calls = [('Kim A.', 'Where is the crew?', 'Thu 2:15 PM'), ('Lee', 'Are you still coming today?', 'Tue 3:40 PM'), ('Rivera', 'Is it finished?', 'Mon 11:20 AM'), ('Chen', 'What time is the crew coming?', 'Mon 9:05 AM')]
    lg = ('<div class="cd lg"><div class="lg-h"><b>Calls to your office</b><span>Last week</span></div>%s</div>'
          % ''.join('<div class="lg-r"><u>%s</u><div><b>%s</b><span>%s</span></div><em class="r">%s</em></div>' % (_PH, a, t, b) for a, b, t in calls))
    sm = ('<div class="cd sm"><div class="sm-r"><span><i></i>On the way</span><b>Sent</b></div><div class="sm-r"><span><i></i>Running late</span><b>Sent</b></div>'
          '<div class="sm-r"><span><i></i>Started</span><b>Sent</b></div><div class="sm-r"><span><i></i>Done, with photos</span><b>Sent</b></div><div class="sm-r t"><span><i></i>Calls asking where you are</span><b>0</b></div></div>')
    return (_zj_afternoon()
            + '<section class="zj-two"><div class="w"><div class="lk-2"><div><h3>How you&rsquo;d know.</h3><p>Count the calls last week that asked where the crew was, whether you were still coming, or whether the job was done.</p>%s</div>'
              '<div><h3>What changes.</h3><p>Each of those questions gets answered before anyone thinks to ask it. The calls stop because the waiting stops.</p>%s</div></div></div></section>' % (lg, sm))


def _zj11_lines():
    """Black: the crew node, the home node, and a time rail that fills as each update goes out."""
    tx = lambda h: 110 + (h - 13) * 150  # 1 PM .. 4 PM across 450
    st = [(13.8, '1:48', 'ON THE WAY'), (14.0333, '2:02', 'RUNNING LATE'), (14.5167, '2:31', 'STARTED'), (15.9, '3:54', 'DONE')]
    o = ['<circle class="kn0" cx="110" cy="150" r="26"/><text class="kl c" x="110" y="154">CREW</text>',
         '<rect class="kn0" x="514" y="124" width="52" height="52" rx="4"/><text class="kl c" x="540" y="154">HOME</text>',
         '<path class="kp0" d="M136 150 C230 70 420 230 514 150"/>',
         '<path class="kr" d="M110 330 H560"/>'] + ['<path class="kt" d="M%d 326 v8"/><text class="kn c" x="%d" y="352">%s</text>' % (tx(h), tx(h), _hr(h)) for h in (13, 14, 15, 16)]
    layers = []
    for k, (h, t, lab) in enumerate(st):
        x = tx(h); up = k % 2 == 0
        ly = 300 if up else 386
        layers.append('<g class="kL k%d"><path class="kpl" d="M136 150 C230 70 420 230 514 150"/><circle class="kpd" r="4"><animateMotion dur="1.6s" repeatCount="indefinite" path="M136 150 C230 70 420 230 514 150"/></circle>'
                      '<path class="kl2" d="M%.1f 330 V%d"/><circle class="kd" cx="%.1f" cy="330" r="5"/><text class="kn w" x="%.1f" y="%d">%s</text><text class="kn" x="%.1f" y="%d">%s</text></g>'
                      % (k, x, ly + (8 if up else -16), x, x - 4, ly - (8 if up else -4), t, x - 4, ly + (6 if up else 18), lab))
    o.append('<text class="kn" x="560" y="430" text-anchor="end">CALLS TO YOUR OFFICE&nbsp;&nbsp;<tspan class="w">00</tspan></text>')
    svg = '<svg viewBox="60 40 540 410" aria-hidden="true">%s%s</svg>' % (''.join(o), ''.join(layers))
    steps = [('On my way', 'One tap when the crew leaves. Kim gets an arrival time worked out from where the crew is.'),
             ('Running late', 'Nobody taps anything. The job before ran over, so the next customer hears about it before they start to wonder.'),
             ('Started', 'Logged when the crew arrives. Kim knows work has begun and roughly when it will finish.'),
             ('Done', 'One tap when the work is finished. The done message goes out with photos, and the job is ready to invoice.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('How it works', 'Your crew taps twice. The customer hears four times.', txt, svg, 'fig. 02', '[Four updates]', 'Two taps from the crew, four messages out, no calls in.')


JOB_UPDATES = (_zj11_hero()
               + _zj11_after() + JUBAR + _zj11_lines()
               + _zz_dot('Nobody in your office types a thing.', 'The updates go out on their own, in your words, at the moment they matter.', 'Cinder Revenue &middot; Job updates')
               + _zj_exceptions() + _zj_control()
               + _zz_setup(['Your working hours and crews', 'How you like customers spoken to', 'Which updates you want sent'],
                           ['Connect the calendar you already use', 'Write every message in your voice', 'Watch the first weeks and adjust'])
               + _zz_faq(_JQ) + CL + _zs_script())
