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
    for n, c, jobs in crews:
        js = ''.join('<i style="left:%.2f%%;width:%.2f%%;--c:%s"><b>%s</b></i>' % (s / 8.5 * 100, d / 8.5 * 100 - .6, _XD_C[jc], t) for s, d, t, jc in jobs)
        rows += '<div class="xd-r"><p><u style="background:%s">%s</u>%s</p><div>%s</div></div>' % (_XD_C[c], n[0], n, js)
    return '<div class="xd-bd"><div class="xd-bh"><b>Today</b><span class="ak-chip">Thu, Oct 23</span><span class="ak-chip g">Rebuilt 9:12 AM</span></div><div class="xd-hr"><p></p><div>%s</div></div>%s<i class="xd-now"></i></div>' % (hrs, rows)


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
    pr = random.Random(4)
    roads = ''.join('<path d="M%d 0 C %d 150, %d 300, %d 460"/>' % (x, x + pr.randint(-60, 60), x + pr.randint(-60, 60), x + pr.randint(-40, 40)) for x in range(60, 1000, 110))
    roads += ''.join('<path d="M0 %d C 300 %d, 600 %d, 1000 %d"/>' % (y, y + pr.randint(-40, 40), y + pr.randint(-40, 40), y + pr.randint(-30, 30)) for y in range(50, 460, 90))
    routes = [('p', [(150, 120), (230, 170), (300, 140), (360, 210)]), ('o', [(560, 90), (640, 150), (700, 120), (780, 180)]), ('g', [(420, 330), (500, 380), (590, 350), (650, 400)])]
    rt = ''
    for c, pts in routes:
        rt += '<path class="rt" style="stroke:%s" d="M%s"/>' % (_XD_C[c], ' L'.join('%d %d' % p for p in pts))
        rt += ''.join('<circle cx="%d" cy="%d" r="%d" style="fill:%s"/>' % (x, y, 7 if k else 9, _XD_C[c]) for k, (x, y) in enumerate(pts))
    lab = ''.join('<g class="lb"><rect x="%d" y="%d" width="70" height="22" rx="5"/><text x="%d" y="%d">%s</text></g>' % (x, y, x + 10, y + 15, n) for x, y, n in [(100, 80, 'Sam'), (520, 50, 'Alex'), (380, 290, 'Jo')])
    svg = '<svg class="xd-map" viewBox="0 0 1000 460" aria-hidden="true"><g class="rd">%s</g>%s%s</svg>' % (roads, rt, lab)
    return ('<section class="xd-m"><div class="w xd-mi"><h2 class="ak-t c">Short drives, full days. <span>Jobs near each other go to the same crew, in the order that makes sense.</span></h2></div>'
            '<div class="w xd-mv2">%s<div class="xd-mk"><div class="ak-card"><p>Drive time today</p><b>1 h 40 m</b><span>across 3 crews</span></div><p class="xd-ex">%s</p></div></div></section>' % (svg, _EX))


DISPATCH = (_xd_hero() + _xd_two() + _xd_three() + _xd_tabs() + _xd_map() + CL + ak_js())
