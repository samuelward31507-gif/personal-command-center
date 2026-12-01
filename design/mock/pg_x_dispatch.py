# Scheduling and dispatch, laid out like Attio's Data Model page. Prefix xd-.
# 1 centred hero with object cards joined around it (job, crew, truck, customer), then a big dispatch board window
# 2 two cards: built for how you work, change in seconds
# 3 three columns: what it weighs (skills, place, length)
# 4 tabs: when the day changes, before and after
# 5 the area map: jobs grouped so the drive is short
AKNEW.add('dispatch')
_XD_C = {'b': '#266df0', 'p': '#6e56cf', 'o': '#e8833a', 'g': '#1a9f4f', 'k': '#e5487d'}


def _xd_obj(cls, ic, c, name, fields):
    fs = ''.join('<div>%s<span>%s</span></div>' % (ak_ic(i), f) for i, f in fields)
    return '<div class="xd-ob ak-card %s"><div class="xd-oh">%s<b>%s</b><em class="ak-chip">Linked</em></div>%s</div>' % (cls, ak_ic(ic, c), name, fs)


def _xd_board(hl=None):
    crews = [('Sam', 'p', [(0, 2, 'Oak St &middot; Estimate', 'b'), (2.5, 3, 'Pine Rd &middot; Install', 'p'), (6, 1.5, 'Elm Ave &middot; Repair', 'o')]),
             ('Alex', 'o', [(0.5, 1.5, 'Birch Ct &middot; Service', 'g'), (2.5, 2, 'Cedar Ln &middot; Repair', 'o'), (5, 2.5, 'Lake Rd &middot; Install', 'p')]),
             ('Jo', 'g', [(1, 3.5, 'Hill St &middot; Install', 'p'), (5, 1.5, 'Ash St &middot; Estimate', 'b')]),
             ('Truck 2', 'b', [(0, 1, 'Supply run', 'k'), (1.5, 5, 'Maple Dr &middot; Two-day job', 'p')])]
    hrs = ''.join('<span>%s</span>' % h for h in ['7 AM', '8', '9', '10', '11', '12', '1 PM', '2', '3'])
    rows = ''
    for ri, (n, c, jobs) in enumerate(crews):
        js = ''.join('<i class="b%d%d" style="left:%.2f%%;width:%.2f%%;--c:%s"><b>%s</b></i>' % (ri, k, s / 8.5 * 100, d / 8.5 * 100 - .6, _XD_C[jc], t) for k, (s, d, t, jc) in enumerate(jobs))
        rows += '<div class="xd-r"><p><u style="background:%s">%s</u>%s</p><div class="rw%d">%s</div></div>' % (_XD_C[c], n[0], n, ri, js)
    toast = '<div class="xd-toast ak-h">%s<div><b>Sam is running 40 minutes late</b><span>Elm Ave moved to Jo, 2 miles closer. Customer told.</span></div></div>' % ak_ic('bolt', 'o')
    body = ('<div class="xd-bh"><b>Today</b><span class="ak-chip">Thu, Oct 23</span><span class="ak-chip g xd-rb">Rebuilt 9:12 AM</span></div><div class="xd-hr"><p></p><div>%s</div></div>%s<i class="xd-now"></i>%s'
            % (hrs, rows, toast))
    steps = [['wait', 900], ['style', '.b01', 'width', '%.2f%%' % (3.6 / 8.5 * 100), 900], ['add', '.b01', 'late', 700], ['move', '.b02', 900], ['click', '.b02'], ['add', '.ak-cur', 'dn', 0],
             ['drag', '.b02', '.rw2', 1200, None, '%.2f%%' % (6.7 / 8.5 * 100)], ['text', '.xd-rb', 'Rebuilt just now', 0], ['add', '.xd-toast', 'on', 2600],
             ['cur', 90, 92, 700], ['wait', 900]]
    return '<div class="xd-bd">%s</div>' % ak_play(body, steps, cls='xd-pl')


def _xd_hero():
    objs = (_xd_obj('a', 'tool', 'p', 'Job', [('clock', 'Length &middot; 3 h'), ('list', 'Needs &middot; Install skill'), ('pin', 'Pine Rd')])
            + _xd_obj('b', 'team', 'o', 'Crew', [('user', 'Sam, Alex'), ('check', 'Skills &middot; Install, Repair'), ('cal', 'Free from 10 AM')])
            + _xd_obj('c', 'truck', 'b', 'Truck', [('pin', 'Near Lakewood'), ('tool', 'Carries the ladder')])
            + _xd_obj('d', 'user', 'g', 'Customer', [('home', 'Pine Rd'), ('msg', 'Prefers texts')]))
    lines = '<svg class="xd-ln" viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true"><path d="M170 190 V410"/><path d="M1030 190 V410"/><path d="M230 560 C 380 560, 520 560, 600 600"/><path d="M970 560 C 820 560, 680 560, 600 600"/><path d="M290 110 H420"/><path d="M910 110 H780"/></svg>'
    return ak_hero_center('Scheduling and dispatch', 'Every job, the right crew.',
                          'Jobs are placed by who can do them, where they are and how long they take. When the day changes, it&rsquo;s rebuilt.',
                          around=lines + objs, cls='xd-h', below=ak_win(_xd_board(), 'Dispatch', cls='xd-win'))


def _xd_two():
    v1 = ('<div class="xd-sk ak-card"><p>Who can do what</p>%s</div>' % ''.join('<div><u style="background:%s">%s</u><b>%s</b>%s</div>' % (_XD_C[c], n[0], n, ''.join('<em class="ak-chip %s">%s</em>' % (x, y) for x, y in sk)) for n, c, sk in [
        ('Sam', 'p', [('p', 'Install'), ('o', 'Repair')]), ('Alex', 'o', [('o', 'Repair'), ('g', 'Service')]), ('Jo', 'g', [('p', 'Install'), ('b', 'Estimates')])]))
    v2 = ('<div class="xd-mv"><div class="ak-card x"><b>Elm Ave &middot; Repair</b><span>Sam &middot; 1:00 PM</span></div><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M10 10 C 40 10, 20 50, 50 50"/></svg>'
          '<div class="ak-card k"><b>Elm Ave &middot; Repair</b><span>Alex &middot; 12:30 PM &middot; 2 miles closer</span></div></div>')
    return ('<section class="xd-t"><div class="w xd-ti">%s</div><div class="w xd-tg"><div><div class="xd-tv">%s</div><b>Built around your crew.</b><p>Skills, hours and trucks, set once. Every job goes to someone who can do it.</p></div>'
            '<div><div class="xd-tv">%s</div><b>Change it in seconds.</b><p>Move a job and the rest of the day shuffles around it.</p></div></div></section>'
            % (ak_h('Fast to set up. Easy to change.', 'Your crew and your jobs, the way you already think about them.'), v1, v2))


def _xd_three():
    c = [('check', 'Who can do it.', 'Skills, licences and who the customer asked for.'), ('pin', 'Where they are.', 'Jobs near each other go to the same crew, in order.'),
         ('clock', 'How long it takes.', 'Each kind of job has its own length, so days don&rsquo;t overrun.')]
    return ('<section class="xd-c"><div class="w xd-ci">%s<div class="xd-cg">%s</div></div></section>'
            % (ak_h('Placed the way you&rsquo;d place it.', 'It weighs the same three things you do, for every job.'), ''.join('<div>%s<b>%s</b><p>%s</p></div>' % (ak_ic(i, 'ln'), a, b) for i, a, b in c)))


def _xd_tabs():
    def mini(before, after, note):
        def row(blocks):
            return '<div class="xd-mr">%s</div>' % ''.join('<i class="%s" style="left:%d%%;width:%d%%"></i>' % (c, s, w) for s, w, c in blocks)
        return ('<div class="xd-ba"><div><p>Before</p>%s</div><div><p>After</p>%s</div><span class="ak-chip g">%s</span></div>' % (''.join(row(r) for r in before), ''.join(row(r) for r in after), note))
    tabs = [('Sick day', 'Someone calls in sick.', 'Their jobs go to whoever is free and qualified. Customers who have to move get a new time by text.',
             mini([[(0, 30, 'p'), (35, 30, 'o')], [(5, 25, 'g'), (40, 40, 'p')], [(10, 40, 'x'), (60, 20, 'x')]], [[(0, 30, 'p'), (35, 30, 'o'), (70, 25, 'k')], [(5, 25, 'g'), (40, 40, 'p')], [(10, 40, 'n'), (60, 20, 'n')]], '2 jobs moved &middot; 1 customer rebooked')),
            ('Runs long', 'A job runs over.', 'The next stop is pushed, and the customer is told before they start waiting.',
             mini([[(0, 40, 'p'), (45, 25, 'o')], [(10, 30, 'g'), (50, 30, 'b')]], [[(0, 55, 'k'), (60, 25, 'o')], [(10, 30, 'g'), (50, 30, 'b')]], 'Next customer told at 11:40 AM')),
            ('Urgent job', 'An urgent call comes in.', 'It goes to the nearest crew with the right skills, and the rest of their day is shuffled.',
             mini([[(0, 30, 'p'), (40, 40, 'o')], [(10, 35, 'g'), (55, 30, 'b')]], [[(0, 30, 'p'), (32, 20, 'k'), (55, 40, 'o')], [(10, 35, 'g'), (55, 30, 'b')]], 'Urgent job in at 11:15 AM')),
            ('Bad weather', 'Rain on an outdoor day.', 'Outdoor jobs move to the next dry day. Indoor work fills the gap.',
             mini([[(0, 45, 'p'), (50, 40, 'p')], [(5, 40, 'o'), (50, 30, 'g')]], [[(0, 30, 'b'), (35, 30, 'g')], [(5, 40, 'o'), (50, 30, 'g')]], '3 customers moved to Fri')),
            ('New booking', 'A new job is booked.', 'It lands on the day and the crew that keep the drive shortest.',
             mini([[(0, 30, 'p'), (60, 30, 'o')], [(10, 30, 'g'), (50, 40, 'b')]], [[(0, 30, 'p'), (32, 25, 'k'), (60, 30, 'o')], [(10, 30, 'g'), (50, 40, 'b')]], 'Booked in a gap, 4 miles from the last stop'))]
    return ak_tabs('When the day changes, it&rsquo;s rebuilt.', tabs, cls='xd-tb', sub='Pick what went wrong. See the day before and after.')


def _xd_map():
    # a small isometric town: raised blocks, a park, a river, the routes along the streets, numbered pins standing up
    A, B, CX, CY = 54, 31, 500, 70
    P = lambda u, v, z=0: (CX + (u - v) * A, CY + (u + v) * B - z)
    pt = lambda *q: ' '.join('%.1f,%.1f' % t for t in q)
    pr = random.Random(21)
    NU, NV = 10, 7
    park = {(6, 3), (7, 3), (6, 4)}
    o = ['<polygon class="gd" points="%s"/>' % pt(P(-.3, -.3), P(NU + .3, -.3), P(NU + .3, NV + .3), P(-.3, NV + .3))]
    o.append('<polygon class="wt" points="%s"/>' % pt(P(-.3, 5.86), P(NU + .3, 5.86), P(NU + .3, 6.14), P(-.3, 6.14)))
    routes = [('p', 'Sam', [(1, 0), (3, 0), (3, 2), (4, 2), (4, 4)], [(2, 0), (3, 1), (4, 4)]),
              ('o', 'Alex', [(7, 0), (9, 0), (9, 2), (10, 2), (10, 4)], [(9, 1), (10, 2), (10, 4)]),
              ('g', 'Jo', [(1, 5), (3, 5), (3, 7), (6, 7), (6, 5)], [(3, 6), (5, 7), (6, 5)])]
    blocks = []
    for i in range(NU):
        for j in range(NV):
            if j == 5 and False:
                continue
            blocks.append((i + j, i, j))
    for _, i, j in sorted(blocks):
        u0, u1, v0, v1 = i + .16, i + .84, j + .16, j + .84
        if j == 5 and i in (0,):
            pass
        if (i, j) in park:
            o.append('<polygon class="pk" points="%s"/>' % pt(P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)))
            o += ['<circle class="tr" cx="%.1f" cy="%.1f" r="5"/>' % P(i + .3 + .4 * pr.random(), j + .3 + .4 * pr.random(), 4) for _ in range(3)]
            continue
        h = pr.choice([6, 9, 12, 16, 22, 30]) if (i + j) % 3 else pr.choice([6, 9])
        o.append('<polygon class="f1" points="%s"/><polygon class="f2" points="%s"/><polygon class="tp" points="%s"/>'
                 % (pt(P(u0, v1), P(u1, v1), P(u1, v1, h), P(u0, v1, h)), pt(P(u1, v0), P(u1, v1), P(u1, v1, h), P(u1, v0, h)),
                    pt(P(u0, v0, h), P(u1, v0, h), P(u1, v1, h), P(u0, v1, h))))
    for c, n, path, stops in routes:
        d = 'M' + ' L'.join('%.1f %.1f' % P(u, v) for u, v in path)
        o.append('<path class="rtb" d="%s"/><path class="rt" id="xdr%s" style="stroke:%s" d="%s"/>' % (d, c, _XD_C[c], d))
    for c, n, path, stops in routes:
        x, y = P(*path[0])
        o.append('<g class="cw"><rect x="%.1f" y="%.1f" width="58" height="22" rx="11" style="fill:%s"/><text x="%.1f" y="%.1f">%s</text><path d="M%.1f %.1f V%.1f" style="stroke:%s"/></g>'
                 % (x - 29, y - 62, _XD_C[c], x, y - 47, n, x, y - 40, y, _XD_C[c]))
        o.append('<circle class="vh" r="6" style="fill:%s"><animateMotion dur="%ds" repeatCount="indefinite" rotate="0"><mpath href="#xdr%s"/></animateMotion></circle>' % (_XD_C[c], 9 + len(path), c))
        for k, (u, v) in enumerate(stops):
            x, y = P(u, v)
            o.append('<g class="sn"><path d="M%.1f %.1f V%.1f" style="stroke:%s"/><ellipse cx="%.1f" cy="%.1f" rx="6" ry="3.4" style="fill:%s"/><circle cx="%.1f" cy="%.1f" r="12" style="fill:%s"/><text x="%.1f" y="%.1f">%d</text></g>'
                     % (x, y, y - 30, _XD_C[c], x, y, _XD_C[c], x, y - 38, _XD_C[c], x, y - 34, k + 1))
    for u, v, t in [(-1.1, 1.4, 'ARVADA'), (8.4, -.9, 'WHEAT RIDGE'), (-1.2, 6.4, 'LAKEWOOD'), (7.6, 7.9, 'GOLDEN')]:
        x, y = P(u, v)
        o.append('<text class="nb" x="%.1f" y="%.1f">%s</text>' % (x, y, t))
    svg = '<svg class="xd-map xd-iso" viewBox="0 0 1120 640" aria-hidden="true">%s</svg>' % ''.join(o)
    return ('<section class="xd-m"><div class="w xd-mi"><h2 class="ak-t c">Short drives, full days. <span>Jobs near each other go to the same crew, in the order that makes sense.</span></h2></div>'
            '<div class="w xd-mv2"><div class="xd-mf">%s<div class="xd-mk"><div class="ak-card"><p>Drive time today</p><b>1 h 40 m</b><span>3 crews &middot; 9 stops</span>'
            '<div class="xd-lg">%s</div></div><p class="xd-ex">%s</p></div></div></div></section>'
            % (svg, ''.join('<span><i style="background:%s"></i>%s<em>%s</em></span>' % (_XD_C[c], n, t) for c, n, t in [('p', 'Sam', '32 m'), ('o', 'Alex', '41 m'), ('g', 'Jo', '27 m')]), _EX))


DISPATCH = (_xd_hero() + _xd_two() + _xd_three() + _xd_tabs() + _xd_map() + CL + ak_js())
