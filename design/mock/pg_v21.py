# Lead vetting, version 21. Own hero (a triage board: a new lead is checked rule by rule, then lands in Booked,
# Polite no or Sent to you), own transition (a scatter of leads sorts itself, the good ones line up, the page fills
# black from below), own drawings (a month of estimate drives on a map, your rules as a decision tree, a lead brief).
# Classes start with fz-, fm-, gs-, gk-, fy-, fe-. Example business: Ridgeline Services. Sample data.

_FZ = [  # name, channel, time, checks [(label, answer, ok, step)], verdict (text, kind, step), column
    ('Dana K.', 'Website form', '9:12 PM',
     [('Job', 'Full replacement', True, 1), ('Where', 'Monument, 8 mi', True, 2), ('Size', 'About $9,000', True, 3), ('When', 'Next month', True, 4)],
     ('Good fit &middot; estimate booked Thu 9 AM', 'b', 5), 0),
    ('Chris B.', 'Facebook', '10:40 AM',
     [('Job', 'New install', True, 1), ('Where', 'Pueblo, 46 mi', False, 2)],
     ('Outside your area &middot; polite no sent', 'r', 3), 1),
    ('Robin T.', 'Google', '3:15 PM',
     [('Job', 'Three-unit building', None, 1), ('Where', 'Colorado Springs, 12 mi', True, 2), ('Size', 'Not sure yet', None, 3)],
     ('Outside your usual rules &middot; sent to you', 'p', 4), 2),
]
_FZCOL = [('Booked', 'b', [('Kim A.', 'Install, Tue 10 AM'), ('Max H.', 'Large install, Wed 8 AM')]),
          ('Polite no', 'r', [('Pat D.', 'Small fix, 40 mi'), ('Lee M.', 'Repair, under $3k')]),
          ('Sent to you', 'p', [('Jo P.', 'Asked about financing')])]


def _fz_hero():
    vet, cols = [], []
    for k, (nm, ch, t, checks, (vd, kind, vs), col) in enumerate(_FZ):
        rows = ''.join('<div class="fz-c %s" data-at="%d"><span>%s</span><b>%s</b><i></i></div>'
                       % ({True: 'ok', False: 'no', None: 'q'}[ok], a, l, v) for l, v, ok, a in checks)
        vet.append('<div class="fz-v" data-sc="%d"><div class="fz-vh"><span class="fz-av">%s</span><div><b>%s</b><span>%s &middot; %s</span></div><em class="fz-chk" data-at="0" data-to="%d"><i></i>Checking</em></div>'
                   '<p class="fz-k">Your rules</p>%s<p class="fz-vd fz-%s" data-at="%d"><i></i>%s</p></div>' % (k, nm[0], nm, ch, t, vs, rows, kind, vs, vd))
    for c, (title, kind, static) in enumerate(_FZCOL):
        SUM = ['Full replacement, Thu 9 AM', 'Install, 46 mi out', 'Three-unit building']
        new = ''.join('<div class="fz-cd fz-new" data-sc="%d"><div data-at="%d"><b>%s</b><span>%s</span><em>just now</em></div></div>'
                      % (k, r[4][2], r[0], SUM[k]) for k, r in enumerate(_FZ) if r[5] == c)
        st = ''.join('<div class="fz-cd"><div><b>%s</b><span>%s</span></div></div>' % x for x in static)
        cols.append('<div class="fz-col"><p class="fz-ch"><i class="fz-%s"></i>%s<em>%d</em></p>%s%s</div>' % (kind, title, len(static) + 1, new, st))
    return ('<section class="fz-h"><div class="w fz-ht"><a class="hm-p" href="/free-audit">Lead vetting<i></i></a><h1>The serious ones reach you first.</h1>'
            '<p class="sub">Every new lead is asked your questions and checked against your rules. Good fits get booked, poor fits get a clear, polite no, and anything unusual comes to you with the answers attached.</p>'
            '<div class="cta">%s%s</div></div>'
            '<div class="w fz-stg" data-live="7,5,6" data-from="5,2"><div class="zz-win fz-win"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><span>New leads &middot; Today</span><em>Example business, sample data</em></div>'
            '<div class="fz-g"><div class="fz-l">%s</div><div class="fz-bd">%s</div></div></div></div></section>'
            % (BOOK, AUDITLINK, _MK, ''.join(vet), ''.join(cols)))


def _fm_map():
    # grey: a month of estimate drives from one base. Outside the circle, or too small: drives that were never going to book.
    pr = random.Random(21)
    cx, cy, S, R = 380, 214, 6.0, 25
    pts = []
    for _ in range(22):
        a = pr.uniform(0, 6.283); d = pr.uniform(3, 24); pts.append(('b', a, d))
    for _ in range(3):
        a = pr.uniform(0, 6.283); d = pr.uniform(4, 20); pts.append(('a', a, d))
    for a, d in [(0.15, 46), (3.0, 38), (2.6, 31), (-0.35, 52), (3.5, 41), (0.55, 34)]:
        pts.append(('r', a, d))
    o = ['<circle class="fm-ar" cx="%d" cy="%d" r="%d"/>' % (cx, cy, R * S), '<text class="fm-al" x="%d" y="%d">YOUR AREA &middot; 25 MI</text>' % (cx, cy - R * S - 8)]
    for k, (c, a, d) in enumerate(pts):
        x = cx + math.cos(a) * d * S; y = cy + math.sin(a) * d * S * .62
        o.append('<g class="fm-p fm-%s" style="--i:%d"><path d="M%d %d L%.1f %.1f"/><circle cx="%.1f" cy="%.1f" r="%s"/></g>' % (c, k % 12, cx, cy, x, y, x, y, '4.5' if c == 'b' else '5'))
    o.append('<rect class="fm-base" x="%d" y="%d" width="12" height="12" rx="2"/><text class="fm-bl" x="%d" y="%d">YOU</text>' % (cx - 6, cy - 6, cx + 12, cy + 4))
    svg = '<svg class="fm-s" viewBox="20 40 720 350" aria-hidden="true">%s</svg>' % ''.join(o)
    waste = [d for c, a, d in pts if c != 'b']
    hrs = sum(2 * d for d in waste) / 35 + .75 * len(waste)
    n = len(pts); w = len(waste)
    m = ''.join('<p><i class="fm-%s"></i><b>%d</b><span>%s</span></p>' % x for x in [('b', 22, 'estimate drives inside your area, the right size'), ('r', 6, 'outside your area'), ('a', 3, 'jobs too small to take')])
    return ('<section class="fm"><div class="w fm-i"><div class="fm-h"><p class="fu-lab">The problem</p><h2>Some drives were never going to book.</h2>'
            '<p>Too far out, too small, or not ready. You find out once you&rsquo;re standing in their driveway.</p></div>'
            '<div class="fm-v" data-in=".05"><div class="fm-c">%s<div class="fm-key">%s</div></div>'
            '<p class="figc"><span>fig. 01</span><b>[One month of estimate drives]</b>Each dot is a drive from your base. Lines mark the ones that went nowhere. Example business, sample data.</p></div>'
            '<div class="fm-ns"><div><b>%d<span>of</span>%d</b><p>estimate drives were never going to book.</p><a>Example business</a></div>'
            '<div class="r"><b>%d<span>h</span></b><p>on the road and on site for them. Round trips at 35 mph, plus 45 minutes there.</p><a>Example business</a></div></div></div></section>'
            % (svg, m, w, n, round(hrs)))


def _fs_sieve():
    # transition: a scatter of leads sorts itself; the good ones line up; the page fills black from below
    pr = random.Random(4)
    flags = [pr.random() < .36 for _ in range(42)]
    G = sum(flags)
    dots, good = [], 0
    for k in range(42):
        g = flags[k]
        x0, y0 = pr.uniform(8, 92), pr.uniform(12, 46)
        if g:
            x1, y1 = 20 + good * 60 / max(1, G - 1), 62; good += 1
        else:
            side = pr.random() < .5
            x1, y1 = (pr.uniform(3, 14) if side else pr.uniform(86, 97)), pr.uniform(70, 90)
        dots.append('<i class="%s" style="--x0:%.1f;--y0:%.1f;--x1:%.1f;--y1:%.1f;--d:%.2f"></i>' % ('g' if g else 'n', x0, y0, x1, y1, pr.uniform(0, .38)))
    return ('<section class="gs gs-play"><div class="gs-p"><p class="gs-k">[Every lead this month]</p><div class="gs-d" aria-hidden="true">%s</div>'
            '<div class="gs-line" aria-hidden="true"></div><p class="gs-lb g">%d booked</p><p class="gs-lb n">%d polite no</p>'
            '<div class="gs-o" aria-hidden="true"></div><div class="gs-t"><p>[Sorted before you drive]</p><h2>Your time goes to the jobs you want.</h2></div></div>'
            '<script>(function(){var s=document.currentScript.parentNode;if(!("IntersectionObserver" in window)){s.style.setProperty("--p",1);return}'
            'var go=0,io=new IntersectionObserver(function(e){if(go||!e[0].isIntersecting)return;go=1;io.disconnect();'
            'if(matchMedia("(prefers-reduced-motion: reduce)").matches){s.style.setProperty("--p",1);return}'
            'var E=function(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2},t0=performance.now();(function f(t){var m=t-t0,p;'
            'if(m<2800)p=.55*E(m/2800);else if(m<4600)p=.55;else p=.55+.45*E(Math.min(1,(m-4600)/1300));'
            's.style.setProperty("--p",p.toFixed(4));if(m<5900)requestAnimationFrame(f)})(t0)},{threshold:.55});io.observe(s)})()</script></section>'
            % (''.join(dots), good, 42 - good))


def _fq_tree():
    def dia(x, y, t):
        return '<path class="kn0" d="M%d %d L%d %d L%d %d L%d %d Z"/><text class="kl c" x="%d" y="%d">%s</text>' % (x, y - 22, x + 46, y, x, y + 22, x - 46, y, x, y + 3, t)
    def box(x, y, w, a, b, wc=''):
        return '<rect class="kn0" x="%d" y="%d" width="%d" height="40" rx="4"/><text class="kl c" x="%d" y="%d">%s</text><text class="kn c%s" x="%d" y="%d">%s</text>' % (x, y, w, x + w / 2, y + 17, a, wc, x + w / 2, y + 31, b)
    Y = 206
    lay = {0: [], 1: [], 2: [], 3: []}
    lay[0] += [box(40, Y - 20, 96, 'NEW LEAD', 'ANY CHANNEL'), '<path class="kp0" d="M136 %d H184"/>' % Y, dia(230, Y, 'IN AREA?'),
               '<path class="kp0" d="M230 %d V292"/><text class="kn" x="238" y="262">NO</text>' % (Y + 22), box(170, 292, 120, 'POLITE NO', 'OUTSIDE YOUR AREA')]
    lay[1] += ['<path class="kp0" d="M276 %d H334"/><text class="kn c w" x="305" y="%d">YES</text>' % (Y, Y - 6), dia(380, Y, 'BIG ENOUGH?'),
               '<path class="kp0" d="M380 %d V292"/><text class="kn" x="388" y="262">NO</text>' % (Y + 22), box(320, 292, 120, 'POLITE NO', 'UNDER $3,000')]
    lay[2] += ['<path class="kp0" d="M426 %d H484"/><text class="kn c w" x="455" y="%d">YES</text>' % (Y, Y - 6), dia(530, Y, 'WHEN?'),
               '<path class="kp0" d="M530 %d V146"/><text class="kn" x="538" y="168">LATER</text>' % (Y - 22), box(462, 106, 136, 'FOLLOW-UP', 'CLOSER TO THE DATE')]
    lay[3] += ['<path class="kp0" d="M576 %d H624"/><text class="kn c w" x="600" y="%d">SOON</text>' % (Y, Y - 6), box(624, Y - 20, 150, 'ESTIMATE BOOKED', '+ EVERY ANSWER', ' w'), '<circle class="kdot" r="4"><animateMotion dur="3.4s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.8;1" calcMode="linear" path="M136 %d H624"/></circle>' % Y]
    layers = ''.join('<g class="kL k%d">%s</g>' % (k, ''.join(v)) for k, v in lay.items())
    svg = '<svg viewBox="30 90 760 260" aria-hidden="true">%s</svg>' % layers
    steps = [('Is it in your area?', 'The address is checked against the area you set. Too far out gets a polite no before anyone drives.'),
             ('Is it big enough?', 'Job type and rough size, against the smallest job you take on.'),
             ('When do they want it?', 'Ready now gets a time. Months away gets a follow-up closer to the date.'),
             ('Booked, with every answer', 'The estimate lands on your calendar with everything they said attached.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('Your rules', 'Three questions decide every lead.', txt, svg, 'fig. 02', '[Your rules, drawn]', 'Example rules. Yours are set with you.').replace('<section class="zk">', '<section class="zk gk-zk">', 1)


def _bk_contour():  # Lead vetting: faint contour rings, like a map of your area
    o = []
    for k, r in enumerate(range(24, 420, 26)):
        o.append('<ellipse class="b0" cx="%d" cy="%d" rx="%d" ry="%d"/>' % (230 + k * 3, 206, r, r * .62))
    return o


_FQL = [('Dana K.', 'Full replacement', 9000, 8), ('Chris B.', 'Install', 6500, 46), ('Robin T.', 'Small repair', 400, 6), ('Lee M.', 'Repair', 1200, 12),
        ('Ana R.', 'Full install', 12000, 18), ('Jo P.', 'Replacement', 4800, 31), ('Kim A.', 'Install', 7400, 22), ('Pat D.', 'Small fix', 300, 40),
        ('Max H.', 'Large install', 15000, 14), ('Ray S.', 'Repair', 2600, 9), ('Tess W.', 'Replacement', 5200, 27), ('Nic L.', 'Install', 3800, 4)]


def _fq_rules():
    # white: two sliders, twelve example leads; the ones that would be booked stay lit
    rows = ''.join('<div class="gk-r" data-v="%d" data-d="%d"><b>%s</b><span>%s</span><em>$%s</em><em>%d mi</em><i></i></div>'
                   % (v, d, n, j, '{:,}'.format(v), d, ) for n, j, v, d in _FQL)
    js = ('<script>(function(){var s=document.querySelector(".gk-i");if(!s)return;var a=s.querySelector("#gkv"),b=s.querySelector("#gkd"),o=s.querySelector(".gk-n b"),'
          'ov=s.querySelector(".gk-ov"),od=s.querySelector(".gk-od"),r=s.querySelectorAll(".gk-r");function u(){var v=+a.value,d=+b.value,n=0;'
          'ov.textContent="$"+v.toLocaleString("en-US");od.textContent=d+" mi";a.style.setProperty("--f",(v/a.max*100)+"%");b.style.setProperty("--f",((d-b.min)/(b.max-b.min)*100)+"%");'
          'r.forEach(function(e){var ok=+e.dataset.v>=v&&+e.dataset.d<=d;e.classList.toggle("off",!ok);if(ok)n++});o.textContent=n}a.addEventListener("input",u);b.addEventListener("input",u);u()})();</script>')
    return ('<section class="gk"><div class="w gk-i"><div class="gk-l"><p class="fu-lab">Try your rules</p><h2>Set the line. See who gets booked.</h2>'
            '<p>Twelve example leads. Move the smallest job you take and how far you drive.</p>'
            '<label class="gk-s"><span>Smallest job you take<b class="gk-ov">$3,000</b></span><input type="range" id="gkv" min="0" max="10000" step="500" value="3000"></label>'
            '<label class="gk-s"><span>How far you drive<b class="gk-od">25 mi</b></span><input type="range" id="gkd" min="5" max="60" step="5" value="25"></label>'
            '<p class="gk-n"><b>5</b> of 12 would be booked. The rest get a polite no.</p></div>'
            '<div class="gk-t"><div class="gk-th"><span>Lead</span><span>Job</span><span>Size</span><span>Distance</span></div>%s<p class="gk-x">Example business, sample data.</p></div></div>%s</section>'
            % (rows, js))


def _fy_brief():
    # grey: the brief you read before the visit, with notes on where each line came from
    return ('<section class="fy"><div class="w fy-i"><div class="fy-h"><p class="fu-lab">The answers travel with the lead</p><h2>You walk in knowing <em>what they said.</em></h2></div>'
            '<div class="fy-g" data-in=".1"><div class="fy-d"><div class="fy-dh"><div><p>Lead brief</p><b>Dana K.</b></div><span class="fy-ok"><i></i>Good fit</span></div>'
            '<dl><div><dt>Job</dt><dd>Full replacement</dd></div><div><dt>Address</dt><dd>14 Elm Ct, Monument &middot; 8 mi</dd></div>'
            '<div><dt>Size</dt><dd>About $9,000</dd></div><div><dt>When</dt><dd>Next month</dd></div><div><dt>Budget</dt><dd>$8,000 to $10,000</dd></div></dl>'
            '<p class="fy-k">Photos they sent</p><div class="fy-ph"><i></i><i></i><i></i></div>'
            '<p class="fy-k">In their words</p><p class="fy-q">&ldquo;The old one is falling apart on the north side. Would like it done before spring, and I can be home any weekday morning.&rdquo;</p>'
            '<p class="fy-f">Asked by text at 9:12 PM &middot; Estimate booked Thu 9 AM</p></div>'
            '<ol class="fy-n"><li><b>Asked for you</b><span>Your questions, by text, in your wording.</span></li><li><b>Checked against your rules</b><span>Area, size and timing, before anything was booked.</span></li>'
            '<li><b>Their photos, kept</b><span>So you can bring the right things.</span></li><li><b>Their words, kept</b><span>Not a summary of them. What they actually said.</span></li></ol></div>'
            '<p class="fy-x">Example business, sample data.</p></div></section>')


def _fe_end():
    steps = [('Your rules', 'Your area, the smallest job you take, and what should come to you instead.'), ('Your questions and wording', 'What to ask a new lead, and how a polite no should sound.'),
             ('Live, and watched', 'We read the first weeks of leads and adjust the rules with you.')]
    qs = BY['lead-vetting']['faq'] + [('Can I overrule it?', 'Always. Anything it turned away is in your app, and you can book it yourself.'),
                                      ('What does the audit cost?', 'Nothing. It&rsquo;s free, and you keep the plan whether or not you work with us.')]
    return ('<section class="fe"><div class="w fe-i"><div class="fe-a"><p class="fu-lab">Getting set up</p><h2>Three steps. You only do the first.</h2><ol>%s</ol></div>'
            '<div class="fe-q"><p class="fu-lab">Questions</p>%s</div></div></section>'
            % (''.join('<li><b>%s</b><p>%s</p></li>' % x for x in steps),
               ''.join('<details%s><summary>%s<i></i></summary><p>%s</p></details>' % (' open' if k == 0 else '', ap(a), ap(b)) for k, (a, b) in enumerate(qs))))


def _lv_why():
    # why it matters: 100 in-home visits, 27 end in a yes (Siro, 2026)
    cells = ''.join('<i class="%s" style="--i:%d"></i>' % ('y' if k in _LVY else '', k) for k in range(100))
    reg = [('Midwest', 31.1), ('West', 27.2), ('Northeast', 24.3), ('South', 23.3)]
    bars = ''.join('<div class="lvw-r"><span>%s</span><i style="--w:%.3f"></i><b>%.1f%%</b></div>' % (a, b / 40, b) for a, b in reg)
    return ('<section class="lvw"><div class="w lvw-i"><div class="lvw-h"><p class="fu-lab">Why it matters</p><h2>Most visits don&rsquo;t end in a yes. <em>So every drive should count.</em></h2>'
            '<p>Across in-home sales conversations recorded in 2026, about 27 in 100 ended in a commitment. The other 73 still cost the drive and the time on site. You can&rsquo;t make every visit a yes. You can make sure each one is a job you want.</p></div>'
            '<div class="lvw-v" data-in=".08"><div class="lvw-g" aria-hidden="true">%s</div>'
            '<div class="lvw-k"><div class="lvw-n"><b>26.9<span>%%</span></b><p>of in-home consultations ended in a commitment, nationally.</p></div>'
            '<div class="lvw-rs"><p class="lvw-rl">By region</p>%s</div>'
            '<a href="https://www.siro.ai/in-home-insider/benchmarks" rel="nofollow noopener" target="_blank">Siro, home improvement close rate benchmarks, 2026</a></div></div></div></section>' % (cells, bars))


_LVY = set(random.Random(7).sample(range(100), 27))


def _lv_change():
    rows = [('Estimate drives a month', '31', 'to find out who was a fit', '22', 'all inside your area, the right size'),
            ('Hours on drives that went nowhere', '23 h', 'too far, too small, not ready', '0 h', 'those 9 got a polite no by text'),
            ('Calls to qualify a lead', '31', 'one for every new lead', '0', 'the answers arrive written down')]
    r = ''.join('<div class="dbf-r"><p class="dbf-l">%s</p><div class="dbf-b"><b>%s</b><span>%s</span></div><i aria-hidden="true"></i><div class="dbf-a"><b>%s</b><span>%s</span></div></div>' % x for x in rows)
    return ('<section class="dbf lvx"><div class="w dbf-i"><div class="dbf-h"><p class="fu-lab">What changes for you</p><h2>Fewer drives. <em>Every one worth making.</em></h2></div>'
            '<div class="dbf-t" data-in=".1"><div class="dbf-hd"><span></span><span>Before</span><i></i><span>With leads vetted first</span></div>%s</div>'
            '<p class="dbf-x">The same example month as above, sample data. Your audit works out your own numbers.</p></div></section>' % r)


LEAD_VETTING = (_fz_hero() + _fm_map() + _lv_why() + _fs_sieve() + _fq_tree()
                + _fq_rules() + _fy_brief() + _lv_change() + _fe_end() + CL + _zs_script())
LEAD_VETTING = _with_bk(LEAD_VETTING, _bk_contour())
