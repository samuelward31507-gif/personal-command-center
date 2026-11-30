import random
#!/usr/bin/env python3
"""The inner pages of the light site. Every page shares the theme (nav, footer, type, colours) from mk_home.py
and gets its own picture, its own layout and one thing no other page has. Run after mk_home.py; it imports it."""
import hashlib, pathlib, re, sys
import mk_home as H
from mk_home import IC, CAL, BOOK, CL, ROOT, inner_hero, statement, cells, faq, ask, page

# ---- the builds, as data, read from the old generator without running it ----
_src = (pathlib.Path(ROOT) / 'design/build_services.py').read_text().split('\nBY = ')[0]
_ns = {'__file__': str(pathlib.Path(ROOT) / 'design/build_services.py')}
exec(_src, _ns)
GROUPS, ALL, ORDER = _ns['GROUPS'], _ns['ALL'], _ns['ORDER']
BY = {p['slug']: p for p in ALL}
ap = lambda t: t.replace("'", '&rsquo;')
GICON = {'desk': 'chat', 'cal': 'cal', 'sales': 'quote', 'money': 'money', 'after': 'star', 'seen': 'find', 'team': 'team', 'custom': 'plus'}
GLINE = {'desk': 'Every call, form and message answered, day or night.', 'cal': 'Estimates booked, crews scheduled, customers reminded.',
         'sales': 'Sent the same day and followed up until there is an answer.', 'money': 'Invoices out the day the job ends, and chased until paid.',
         'after': 'Reviews, referrals and repeat work asked for every time.', 'seen': 'A website and a Google listing that turn searches into calls.',
         'team': 'Hiring, reports and the paperwork nobody has time for.', 'custom': 'If it is not on this list, we build it anyway.'}
ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9M8.5 4l4 4-4 4"/></svg>'
TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.6 8.4 2.8 2.8 6-6.4"/></svg>'
CROSS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 4.5 7 7m0-7-7 7"/></svg>'


def fq(text):
    """Sam's own words, set like the quote on the homepage."""
    return ('<section class="fq fq-t"><div class="w fq-i"><blockquote>&ldquo;%s&rdquo;</blockquote><p><b>Sam Ward</b>Founder, Cinder Revenue</p></div></section>' % text)


def dark_split(label, lead, rest, steps, picture):
    return ('<section class="hw"><div class="w hw-g"><div class="hw-t"><span class="lb">%s</span><p class="st-t">%s <span>%s</span></p><ol>%s</ol></div>'
            '<div class="hw-r">%s</div></div></section>' % (label, lead, rest, ''.join('<li><div><b>%s</b><span>%s</span></div></li>' % x for x in steps), picture))


def svg(key):
    return '<svg viewBox="0 0 24 24" aria-hidden="true">%s</svg>' % IC[key]


# =====================================================================================
# /everything : the catalogue as a board, one audit picking four of them, then each part drawn
# =====================================================================================
cols = ''
for g, gname in GROUPS:
    chips = ''.join('<a href="/%s">%s</a>' % (s, BY[s]['name']) for s in ORDER[g])
    if g == 'custom':
        chips += '<a class="yours" href="/custom-builds">Yours</a>'
    cols += '<div class="bo-c"><div class="bo-h">%s<b>%s</b><i>%d</i></div>%s</div>' % (svg(GICON[g]), gname, len(ORDER[g]), chips)
BOARD = '<div class="cd bo"><div class="rep-h"><span class="dot"></span><b>Everything we build</b><span>%d builds, eight parts</span><span class="tag">Every one made to fit</span></div><div class="bo-b">%s</div></div>' % (len(ALL), cols)

LIT = ('answering', 'follow-up', 'invoicing', 'reviews')
assert all(x in BY for x in LIT), [x for x in LIT if x not in BY]
PICK = ('<div class="cd pk"><div class="rep-h"><span class="dot"></span><b>One audit</b><span>Ridgeline Fence</span><span class="tag">Example business, sample data</span></div><div class="pk-b">%s</div>'
        '<div class="pk-f"><b>%d of %d</b><span>built for this business. The rest left alone.</span></div></div>'
        % (''.join('<div class="pk-r"><span>%s</span><div>%s</div></div>' % (gn, ''.join('<i class="on">%s</i>' % BY[s]['name'] if s in LIT else '<i></i>' for s in ORDER[g])) for g, gn in GROUPS),
           len(LIT), len(ALL)))

MINI = {
    'desk': '<div class="mi mi-th"><p>Missed call, 7:42 PM</p><p class="me">Sorry we missed you. Looking for a quote? Pick a time that works.</p><em>Replied in 9 seconds</em></div>',
    'cal': '<div class="mi mi-wk">%s</div>' % ''.join('<div><b>%s</b>%s</div>' % (d, ''.join('<i class="%s">%s</i>' % x for x in sl)) for d, sl in [
        ('Mon', [('j', 'Job'), ('', ''), ('e', 'Estimate')]), ('Tue', [('e', 'Estimate'), ('j', 'Job'), ('', '')]), ('Wed', [('j', 'Job'), ('e', 'Estimate'), ('j', 'Job')]),
        ('Thu', [('', ''), ('j', 'Job'), ('e', 'Estimate')]), ('Fri', [('j', 'Job'), ('j', 'Job'), ('', '')])]),
    'sales': '<div class="mi mi-doc"><b>Estimate, new fence</b><u></u><u></u><u class="s"></u><div><span class="on">Sent</span><span class="on">Opened</span><span class="on">Followed up</span><span>Signed</span></div></div>',
    'money': '<div class="mi mi-inv"><div><b>Invoice sent</b><span>The day the job ends</span><em class="g">Paid</em></div><div><b>Invoice sent</b><span>Reminder went out on day 3</span><em class="y">Chasing</em></div></div>',
    'after': '<div class="mi mi-rv"><div>%s</div><p class="me">Thanks for choosing us. Mind leaving a quick review?</p></div>' % ('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>' * 5),
    'seen': '<div class="mi mi-se"><div class="q">%sfence company near me</div><div class="r"><b>Ridgeline Fence</b><span>Open now. Fences, gates, repairs.</span><em>Book online</em></div></div>' % svg('find'),
    'team': '<div class="mi mi-rp"><b>Monday report</b><div>%s</div><span>Every lead, quote and invoice, in one text.</span></div>' % ''.join('<i style="height:%d%%"></i>' % h for h in (42, 64, 50, 78, 58, 90, 70)),
    'custom': '<div class="mi mi-cu">%s<b>Your process here</b></div>' % svg('plus'),
}
BENTO = ('<section class="bn"><div class="w"><p class="bn-h">Eight parts of a business. <span>This is what each one looks like once it runs on its own.</span></p><div class="bn-g">%s</div></div></section>'
         % ''.join('<article class="bn-c bn-%s"><header>%s<b>%s</b><i>%d builds</i></header><p>%s</p><div class="bn-p">%s</div><nav>%s</nav></article>'
                   % (g, svg(GICON[g]), gn, len(ORDER[g]), GLINE[g], MINI[g], ''.join('<a href="/%s">%s</a>' % (s, BY[s]['name']) for s in ORDER[g]))
                   for g, gn in GROUPS))
EVERYTHING = (inner_hero('What we build', 'If AI can do it, we build it.',
                         '%d builds today, in eight parts of your business, and room for whatever yours needs next. Each one is made for the business it goes into. The one thing we don&rsquo;t do is run ads.' % len(ALL),
                         BOOK + '<a class="btn q" href="/free-audit">How the audit works</a>', BOARD)
              + H.split('How to read this', 'You don&rsquo;t pick from this list. Your audit does.', 'It finds what is costing you, and we build only those. Most businesses need three or four of these, not thirty-two.', PICK)
              + BENTO
              + fq('If it can be automated, it should be automated. If it&rsquo;s a repetitive task, it should be automated.')
              + ask('Not on the list?', 'If it repeats in your business, it can probably run on its own.', 'Custom builds', '/custom-builds')
              + CL)

# =====================================================================================
# /websites : two phones side by side, most sites against yours; one visit drawn step by step; a field that checks your site
# =====================================================================================
GOOD = ('<div class="ph"><div class="ph-s"><div class="ph-n"><b>Ridgeline Fence</b><span>Menu</span></div>'
        '<div class="ph-h">Fences built right.<br>Get a price today.</div>'
        '<div class="ph-f"><label>What do you need?<u>New fence</u></label><label>Zip code<u>80920</u></label><em>See open times</em>'
        '<div class="ph-t"><span>Tue 9 AM</span><span class="on">Wed 2 PM</span><span>Thu 11 AM</span></div></div>'
        '<div class="ph-w"><i></i><i></i><i></i></div></div></div>')
BAD = ('<div class="ph bad"><div class="ph-s"><div class="ph-n"><b>Fence company</b><span>Menu</span></div>'
       '<div class="sl-l"><i></i>Loading</div><div class="ph-h">Quality service you can trust.</div>'
       '<div class="sl-x"><u></u><u></u><u></u><u></u><u class="s"></u></div>'
       '<div class="ph-f"><label>Name<u></u></label><label>Email<u></u></label><label>Message<u class="t"></u></label><em>Submit</em></div></div></div>')
PHONE = (GOOD + '<div class="ph-c c1"><b>Loads fast</b><span>Most visitors are on a phone.</span></div>'
         '<div class="ph-c c2"><b>One clear button</b><span>No hunting for a number.</span></div>'
         '<div class="ph-c c3"><b>The button books</b><span>A time on your calendar.</span></div>'
         '<p class="ph-k">Example. Sample data.</p>')
VS = ('<section class="vs"><div class="w vs-i"><p class="vs-t">What most contractor sites get wrong.</p><div class="vs-g" data-in>'
      '<div class="vs-c x"><ul>%s</ul><figure><figcaption>Most sites</figcaption>%s</figure></div>'
      '<div class="vs-c v"><figure><figcaption>Yours</figcaption>%s</figure><ul>%s</ul></div></div></div></section>'
      % (''.join('<li>%s<span>%s</span></li>' % (CROSS, t) for t in ['Slow on a phone.', 'Says &ldquo;quality service&rdquo;.', 'A contact form that goes to an inbox.', 'Hard to find nearby.']),
         BAD, GOOD,
         ''.join('<li>%s<span>%s</span></li>' % (TICK, t) for t in ['Loads before they give up.', 'Says what you do, where, and how to book.', 'A reply in seconds and a time on your calendar.', 'Set up for local search.'])))
JMINI = ['<div class="jm jm-q">%sfence company near me</div>' % svg('find'),
         '<div class="jm jm-p"><u></u><u class="s"></u><em></em></div>',
         '<div class="jm jm-t"><span>Tue 9 AM</span><span class="on">Wed 2 PM</span><span>Thu 11 AM</span></div>',
         '<div class="jm jm-c"><b>Wed, 2:00 PM</b><span>Estimate, new fence, 80920</span></div>']
JOURNEY = ('<section class="jr"><div class="w jr-i"><div class="jr-h"><p class="fu-lab">One visit</p><p class="st-t">Your site should book jobs while you&rsquo;re on one.</p>'
           '<span class="tag">10:02 to 10:04 PM. Example, sample data.</span></div><ol data-in>%s</ol></div></section>'
           % ''.join('<li style="--i:%d"><time>%s</time><div class="jr-p">%s</div><b>%s</b><span>%s</span></li>' % (i, ['10:02 PM', '10:02 PM', '10:03 PM', '10:04 PM'][i], JMINI[i], a, b) for i, (a, b) in enumerate([
               ('They search.', 'Built so the people near you can find you.'),
               ('The page loads.', 'Most visitors are on a phone. It loads before they give up.'),
               ('They pick a time.', 'Right from the page, from your open slots.'),
               ('It&rsquo;s on your calendar.', 'With the job, the address and the zip code.')])))
CHECK = ('<section class="uc"><div class="w uc-i"><p class="st-t">Check your site first. <span>A free check, done in 60 seconds.</span></p>'
         '<a class="uc-f" href="/audit"><span>yourbusiness.com</span><em>Check my site</em></a></div></section>')

# the first three seconds: two sites filmed half a second at a time, a playhead runs across as you scroll, the 3-second line in red
def _wframe(kind, t):
    if kind == 'bad':
        parts = [] if t < 1.5 else ['<em></em>'] if t < 3 else ['<i class="n"></i><i class="h"></i><i class="f"></i>'] if t < 4.5 else ['<i class="n"></i><i class="h"></i><i class="h2"></i><i class="f"></i><i class="f"></i><i class="b"></i>']
    else:
        parts = [] if t < .5 else ['<i class="n"></i><i class="h"></i><i class="h2"></i>'] if t < 1 else ['<i class="n"></i><i class="h"></i><i class="h2"></i><i class="f"></i><i class="b"></i><i class="t"><u></u><u class="on"></u><u></u></i>']
    return '<div class="wf-f" style="--k:%d">%s</div>' % (int(t * 2), ''.join(parts))
WFILM = ('<section class="wfs"><div class="w wfs-i"><div class="wfs-h"><div><p class="fu-lab">The first three seconds</p>'
         '<h2 class="wfs-t">Most visitors decide before the page does.</h2><p class="wfs-s">Two sites opening on a phone, half a second at a time.</p></div>'
         '<div class="wfs-n"><b data-count="53" data-suf="%%">53%%</b><span>of visits on a phone are dropped when a page takes longer than three seconds to load.</span><em>Google, 2016</em></div></div>'
         '<div class="wf-t" data-in><div class="wf-x">%s</div>'
         '<p class="wf-l">Most sites</p><div class="wf-s bad">%s<div class="wf-g"><span>Half of them have left</span></div></div>'
         '<p class="wf-l v">Yours</p><div class="wf-s good">%s</div>'
         '<i class="wf-3" aria-hidden="true"><span>3 seconds</span></i><i class="wf-ph" aria-hidden="true"></i></div>'
         '<p class="wf-k">Example. Sample data.</p></div></section>'
         % (''.join('<span>%ss</span>' % ('%g' % (k / 2)) for k in range(13)),
            ''.join(_wframe('bad', k / 2) for k in range(13)), ''.join(_wframe('good', k / 2) for k in range(13))))

# the first screen, drawn as lines: four parts, each with a leader out to what it does
_WAN = [('a', 132, 'Says what you do.', 'The work and the area, in plain words, before anyone scrolls.', 'M504 132H330'),
        ('b', 470, 'Asks for a zip code.', 'So the only estimates that book are inside the area you cover.', 'M518 317H440V470H330'),
        ('c', 190, 'One button.', 'No hunting for a phone number or a contact page.', 'M682 371H760V190H870'),
        ('d', 560, 'Times to pick from.', 'Open slots from your calendar. They tap one and it is booked.', 'M682 419H790V560H870')]
WANAT = ('<section class="wan"><div class="w wan-i"><div class="wan-h"><p class="fu-lab">The first screen</p><h2 class="wan-t">Four things on the first screen. Nothing else.</h2></div>'
         '<div class="wan-s" data-in><svg viewBox="0 0 1200 700" aria-hidden="true">'
         '<g class="wp"><rect pathLength="1" x="480" y="30" width="240" height="640" rx="36"/><rect pathLength="1" class="wl" x="492" y="42" width="216" height="616" rx="27"/>'
         '<path pathLength="1" class="wl" d="M492 82H708"/><path class="wk" d="M514 62H572"/><path class="wk ws" d="M672 62H690"/>'
         '<path class="whd" d="M514 122H672M514 146H628"/><path class="wg" d="M514 176H682M514 189H640"/>'
         '<rect pathLength="1" class="wl" x="504" y="214" width="192" height="292" rx="14"/>'
         '<path class="wg" d="M518 236H566M518 294H556"/><rect pathLength="1" class="wl" x="518" y="244" width="164" height="34" rx="8"/><rect pathLength="1" class="wl" x="518" y="300" width="164" height="34" rx="8"/><path class="wk" d="M532 317H578"/>'
         '<rect class="wbt" x="518" y="354" width="164" height="36" rx="9"/><path class="ww" d="M572 372H628"/>'
         '<rect pathLength="1" class="wl" x="518" y="404" width="48" height="30" rx="7"/><rect class="wpk" x="576" y="404" width="48" height="30" rx="7"/><rect pathLength="1" class="wl" x="634" y="404" width="48" height="30" rx="7"/>'
         '<rect pathLength="1" class="wl" x="504" y="528" width="60" height="60" rx="9"/><rect pathLength="1" class="wl" x="570" y="528" width="60" height="60" rx="9"/><rect pathLength="1" class="wl" x="636" y="528" width="60" height="60" rx="9"/></g>'
         '%s</svg>%s</div><p class="wf-k">Example. Sample data.</p></div></section>'
         % (''.join('<g class="ld ld-%s" style="--i:%d"><path pathLength="1" d="%s"/><circle cx="%s" cy="%s" r="5"/></g>' % (k, i, d, d[1:4], d[5:8]) for i, (k, y, a, b, d) in enumerate(_WAN)),
            ''.join('<div class="wan-o wan-%s" style="--i:%d;top:%.2f%%"><b>%s</b><span>%s</span></div>' % (k, i, (y - 16) / 7, a, b) for i, (k, y, a, b, d) in enumerate(_WAN))))

# --- Websites, redone (Nov 28): no phones. The site in a browser bleeding off the hero; a scroll wipe from a template site to yours;
# the site map drawn on black, every page running into one button; the free check with an example result.
def _bw(url, inner, cls=''):
    return '<div class="wbx %s"><div class="wbx-b"><i></i><i></i><i></i><span>%s</span></div><div class="wbx-v">%s</div></div>' % (cls, url, inner)
SM_AFTER = ('<div class="wsm"><div class="wsm-n"><b><i></i>Ridgeline Services</b><span>Services</span><span>Areas</span><span>Reviews</span><em>Book a time</em></div>'
            '<div class="wsm-g"><div class="wsm-t"><p class="wsm-k">Free estimates in Colorado Springs</p><h3>Work done right.<br>Pick a time today.</h3>'
            '<p class="wsm-s">Colorado Springs, Monument and Fountain. Choose a time and it goes straight on our calendar.</p>'
            '<div class="wsm-p"><i></i><i></i><i></i></div></div>'
            '<div class="wsm-b"><b>Book a free estimate</b><label>What do you need?<u>New install</u></label><label>Zip code<u>80920</u></label>'
            '<p>Open this week</p><div class="wsm-tm"><span>Tue 9 AM</span><span class="on">Wed 2 PM</span><span>Thu 11 AM</span><span>Thu 3 PM</span><span>Fri 8 AM</span><span>Fri 1 PM</span></div>'
            '<em>Book Wed, 2:00 PM</em></div></div></div>')
SM_BEFORE = ('<div class="wsb"><div class="wsb-n"><b>Service Company</b><span>Home</span><span>About Us</span><span>Services</span><span>Gallery</span><span>Testimonials</span><span>Blog</span><span>FAQ</span><span>Contact</span></div>'
             '<div class="wsb-h"><span class="wsb-a">&lsaquo;</span><div><b>Welcome to Our Website</b><p>Quality service you can trust.</p><em>Learn more</em></div><span class="wsb-a">&rsaquo;</span><div class="wsb-d"><i class="on"></i><i></i><i></i><i></i></div></div>'
             '<div class="wsb-g"><div class="wsb-x"><b>About Us</b><u></u><u></u><u></u><u class="s"></u><u></u><u class="s"></u></div>'
             '<div class="wsb-f"><b>Contact Us</b><label>Name<u></u></label><label>Email<u></u></label><label>Message<u class="t"></u></label><em>Submit</em></div></div>'
             '<div class="wsb-c"><span>This website uses cookies to improve your experience.</span><em>Accept</em></div></div>')
WBHERO = ('<section class="wbh"><div class="w wbh-g"><div class="wbh-t"><p class="fu-lab">Websites</p><h1>A website that books the job.</h1>'
          '<p class="sub">Written and built for your business. Fast on a phone, clear about what you do, and one button that puts the estimate on your calendar.</p>'
          '<div class="cta">%s<a class="btn q" href="/audit">Check your site in 60 seconds</a></div></div>'
          '<div class="wbh-p">%s<div class="wbh-k"><i></i><div><b>New estimate booked</b><span>Wed, 2:00 PM. New install, 80920</span></div></div>'
          '<p class="wbh-x">Example business. Sample data.</p></div></div></section>' % (BOOK, _bw('ridgelineservices.com', SM_AFTER)))
_WN = [('#266df1', 'Says the work and the town.', 'Not &ldquo;welcome to our website&rdquo;.', .22),
       ('#f0a001', 'One button, and it books.', 'Not a contact form that goes to an inbox.', .5),
       ('#0ea5a0', 'Light enough to load on a phone.', '53% of phone visits are dropped past three seconds (Google, 2016).', .78)]
WBWIPE = ('<section class="wbw"><div class="w wbw-i"><div class="wbw-h"><p class="fu-lab">Before and after</p><h2 class="wbw-t">Same business. A different first screen.</h2></div>'
          '<div class="wbw-s" data-in=".34">%s<div class="wbw-n">%s</div><p class="wbw-x">Example business. Sample data.</p></div></div></section>'
          % (_bw('yourbusiness.com', '<div class="wbw-a">%s</div><div class="wbw-b">%s</div><div class="wbw-r" aria-hidden="true"><span>After</span><span>Before</span></div>' % (SM_AFTER, SM_BEFORE), 'bw-l'),
             ''.join('<div class="wbw-o" style="--t:%s;--c:%s"><i></i><b>%s</b><span>%s</span></div>' % (t, c, a, b) for c, a, b, t in _WN)))
def _wnode(x, y, w, label, s, cls=''):
    return ('<g class="wm-n %s" style="--s:%s"><rect x="%d" y="%d" width="%d" height="40" rx="10"/><text x="%d" y="%d">%s</text></g>'
            % (cls, s, x, y - 20, w, x + w / 2, y + 5, label))
def _wedge(d, s, cls=''):
    return '<path class="wm-e %s" style="--s:%s" pathLength="1" d="%s"/>' % (cls, s, d)
_C2 = [('Services', 95), ('Service areas', 265), ('Reviews', 400), ('About', 480)]
_C3 = [('New work', 40, 95), ('Repairs', 95, 95), ('Upkeep', 150, 95), ('Colorado Springs', 210, 265), ('Monument', 265, 265), ('Fountain', 320, 265)]
WBMAP = ('<section class="wbm"><div class="w wbm-i"><div class="wbm-h"><p class="fu-lab">The build</p><h2 class="wbm-t">Every page ends at a booked time.</h2>'
         '<p class="wbm-s">Written from your call: the work you do, the towns you cover, the questions people ask before they book. Every page carries the same button.</p></div>'
         '<div class="wbm-d" data-in><svg viewBox="0 0 1200 520" role="img" aria-label="Example site map: home, services, service areas, reviews and about, all leading to Book a time">'
         + ''.join(_wedge('M170 270C230 270 230 %d 290 %d' % (y, y), 0) for _, y in _C2)
         + ''.join(_wedge('M450 %dC505 %d 505 %d 560 %d' % (py, py, y, y), .18) for _, y, py in _C3)
         + ''.join(_wedge('M750 %dC850 %d 850 270 930 270' % (y, y), .36, 'b') for _, y, _p in _C3)
         + ''.join(_wedge('M450 %dC700 %d 760 270 930 270' % (y, y), .36, 'b') for _, y in _C2[2:])
         + _wnode(40, 270, 130, 'Home', 0)
         + ''.join(_wnode(290, y, 160, l, .1) for l, y in _C2)
         + ''.join(_wnode(560, y, 190, l, .28) for l, y, _p in _C3)
         + _wnode(930, 270, 200, 'Book a time', .5, 'k')
         + '<text class="wm-c" x="1030" y="320" style="--s:.58">Wed, 2:00 PM, on your calendar</text>'
         '</svg></div><p class="wbm-x">Example site map. Each one is planned for the business.</p></div></section>')
WBCHECK = ('<section class="wbc"><div class="w wbc-g"><div class="wbc-t"><p class="fu-lab">Free site check</p><h2 class="wbc-h">Check your site first.</h2>'
           '<p class="wbc-s">See what a homeowner runs into on a phone, what slow replies likely cost you, and what to fix first. Free, in about 60 seconds.</p>'
           '<a class="uc-f" href="/audit"><span>yourbusiness.com</span><em>Check my site</em></a></div>'
           '<div class="wbc-p"><div class="wbc-r" data-in><div class="wbc-b"><b>Site check</b><span>yourbusiness.com</span><em>Example result</em></div>%s</div></div></div></section>'
           % ''.join('<div class="wbc-x" style="--i:%d;--c:%s"><i></i><div><span>%s</span><b>%s</b></div></div>' % (k, c, a, b) for k, (c, a, b) in enumerate([
               ('#e5484e', 'What a homeowner runs into', 'A contact form, and no way to book.'),
               ('#f0a001', 'What it likely costs', 'About $2,400 a month in slow replies.'),
               ('#266df1', 'What to fix first', 'A button that books a time.')])))
# the one big transition on Websites: the booking button gets tapped, then grows until its black is the whole screen
WBTAP = ('<section class="wbt" data-sp="all"><div class="wbt-s"><div class="w wbt-w"></div>'
         '<div class="wbt-c" aria-hidden="true"><div class="wsm-b"><b>Book a free estimate</b><label>What do you need?<u>New install</u></label><label>Zip code<u>80920</u></label>'
         '<p>Open this week</p><div class="wsm-tm"><span>Tue 9 AM</span><span class="on">Wed 2 PM</span><span>Thu 11 AM</span><span>Thu 3 PM</span><span>Fri 8 AM</span><span>Fri 1 PM</span></div>'
         '<em class="wbt-btn"><span>Book Wed, 2:00 PM</span></em></div><i class="wbt-f"></i></div>'
         '<div class="wbt-z" aria-hidden="true"><span class="wbt-y">%s Booked</span></div>'
         '<div class="wbt-e"><p>Booked.</p><span>Wed, 2:00 PM. On your calendar before you finish the job you&rsquo;re on.</span></div></div></section>'
         % '<svg viewBox="0 0 16 16"><path d="m3.6 8.4 2.8 2.8 6-6.4"/></svg>')
WEBSITES = (WBHERO
            + statement('The problem', 'Most contractor sites lose the visitor on the first screen.', 'Slow on a phone, no clear next step, and a contact form that goes nowhere. The visitor wanted a price and a time. They leave with neither.')
            + WBWIPE + WBTAP + WBMAP
            + fq('Everything is custom. It&rsquo;s custom to you. It&rsquo;s custom to your problem. It&rsquo;s not a template.')
            + WBCHECK
            + faq('Questions.', [('Do I need a new site?', 'Not always. The free audit tells you if yours is costing you jobs.'),
                                 ('Who writes it?', 'We do, from what you tell us on the call.'),
                                 ('Can it work with my current setup?', 'Yes. It plugs into your calendar and everything else we set up.')])
            + CL)

# =====================================================================================
# /answering : one missed call timed to the second; one day charted hour by hour; the questions answered as a text thread
# =====================================================================================
THREAD = ('<div class="cd tr"><div class="rep-h"><span class="dot"></span><b>Missed call</b><span>Ridgeline Fence</span><span class="tag">Example, sample data</span></div>'
          '<div class="tr-b"><div class="tr-e"><time>7:42:10 PM</time><p class="in">Missed call from a new number. No voicemail.</p></div>'
          '<div class="tr-e me"><time>7:42:19 PM</time><p>Sorry we missed you. Looking for a quote? Pick a time that works: Tue 9 AM, Wed 2 PM or Thu 11 AM.</p></div>'
          '<div class="tr-e"><time>7:44:02 PM</time><p class="in">Wed 2 works</p></div>'
          '<div class="tr-e me"><time>7:44:05 PM</time><p>Booked. See you Wednesday at 2. We&rsquo;ll text a reminder that morning.</p></div></div>'
          '<div class="tr-f"><div><b>9 seconds</b>from missed call to reply</div><div><b>2 minutes</b>from missed call to booked</div></div></div>')
INBOX = ('<div class="fl"><div class="fd-h"><span class="dot"></span><b>In your app</b><span>Tonight</span><span class="tag">Example, sample data</span></div>%s'
         '<div class="rn-f"><span>Three leads answered while you were off.</span><em>0 waiting</em></div></div>'
         % ''.join('<div class="fl-r"><i>%s</i><b>%s</b><span>%s</span></div>' % x for x in [
             ('7:42', 'Missed call, new number', 'Replied in 9 seconds. Booked Wed 2 PM.'),
             ('8:15', 'Website form', 'Replied in 6 seconds. Asked for photos.'),
             ('9:03', 'Facebook lead', 'Replied in 8 seconds. Picking a time.')]))
span = lambda a, b: '<i style="left:%.2f%%;width:%.2f%%"></i>' % (a / 24 * 100, (b - a) / 24 * 100)
LANES = [('On a job site.', 'Your hands are full and the phone rings out.', span(8, 16)),
         ('On another call.', 'The second caller hangs up and tries the next name on the list.', ''.join('<i class="d b" style="left:%.1f%%"></i>' % (h / 24 * 100) for h in (9.6, 11.3, 14.8))),
         ('After hours and weekends.', 'The form comes in at 9 PM. By morning they&rsquo;ve called someone else.', span(0, 7) + span(18, 24)),
         ('Lead sites.', 'Facebook, Angi and Thumbtack leads go to whoever answers first.', ''.join('<i class="d" style="left:%.1f%%"></i>' % (h / 24 * 100) for h in (1.5, 6.6, 8.2, 9.9, 11.4, 12.7, 14.1, 15.8, 17.2, 18.9, 20.3, 21.6, 23)))]
DAY = ('<section class="dy"><div class="w dy-i"><p class="dy-t">Where jobs get missed, across one day.</p><div class="cd dc">'
       '<div class="rep-h"><span class="dot"></span><b>One day</b><span>Ridgeline Fence</span><span class="tag">Example business, sample data</span></div>'
       '<div class="dc-r dc-x"><div></div><div><i>12 AM</i><i>6 AM</i><i>Noon</i><i>6 PM</i><i>12 AM</i></div></div>%s'
       '<div class="dc-r ok"><div><b>With it.</b><span>Every one of them gets a reply in seconds.</span></div><div class="dc-k"><i style="left:0;width:100%%"></i></div></div></div></div></section>'
       % ''.join('<div class="dc-r"><div><b>%s</b><span>%s</span></div><div class="dc-k">%s</div></div>' % x for x in LANES))
REPORT = ('<div class="cd mr"><div class="rep-h"><span class="dot"></span><b>Monday report</b><span class="tag">Example, sample data</span></div>'
          '<p>Last week: 14 new leads. All 14 got a reply in seconds. 9 booked an estimate, 2 are picking a time, 3 went quiet after three follow-ups.</p></div>')
INCLUDED = ('<section class="ic"><div class="w ic-g"><div class="ic-t"><span class="lb">What&rsquo;s included</span><p class="st-t">Set up around the number you already use.</p>%s</div><ul>%s</ul></div></section>'
            % (REPORT, ''.join('<li>%s<span>%s</span></li>' % (TICK, t) for t in [
                'Missed calls get a text back from your business.', 'Web forms, Facebook, Angi and Thumbtack leads answered by text.',
                'Your questions and your price range before anything books.', 'No reply? Up to 3 friendly follow-ups so the lead doesn&rsquo;t go cold.',
                'English and Spanish.', 'A Monday text report of every lead and reply.'])))
TALK = ('<section class="cv"><div class="w cv-g"><div class="cv-t"><p class="st-t">Questions.</p></div><dl>%s</dl></div></section>'
        % ''.join('<dt><span>%s</span></dt><dd><span>%s</span></dd>' % x for x in [
            ('Which leads does it cover?', 'Missed calls, texts, website forms, and requests from Facebook, Angi and Thumbtack.'),
            ('What if the lead isn&rsquo;t a fit?', 'Your questions and your price range come before anything books, so you only see the serious ones.'),
            ('What if they don&rsquo;t reply?', 'Up to 3 friendly follow-ups go out, then it stops.'),
            ('Do I have to change how I work?', 'No. You answer the calls you can. Everything you miss gets handled.'),
            ('Where do I see it?', 'Every thread lands in your app, and a text report comes every Monday.')]))
CHAIN = ('<section class="nx"><div class="w nx-i"><p class="nx-t">What happens after the reply.</p><div class="nx-g"><div class="on"><b>Answering</b><span>%s</span></div>%s</div></div></section>'
         % (ap(BY['answering']['short']), ''.join('<a href="/%s"><b>%s</b><span>%s</span></a>' % (s, BY[s]['name'], ap(BY[s]['short'])) for s in ('booking', 'follow-up', 'reviews'))))
# Answering's own first screen: headline and words side by side, then the whole exchange as a flow across the page
ANSHERO = ('<section class="anh"><div class="w anh-i"><div class="anh-t"><div><span class="lb">Front desk</span><h1>Every call gets an answer.</h1></div>'
           '<div><p class="sub">Missed calls and new leads get a text back in seconds, even after hours and while you&rsquo;re on a job.</p><div class="cta">%s<a class="btn q" href="/free-audit">How the audit works</a></div></div></div>'
           '<div class="anh-f" data-live="9" aria-hidden="true">'
           '<div class="anf" data-hd="0"><p class="anf-k"><i class="r"></i>Missed call</p><time>7:42:10 PM</time><p class="anf-m">Missed call from a new number. No voicemail.</p></div>'
           '<div class="anc" data-hd="1"><b>9 seconds</b><i></i></div>'
           '<div class="anf" data-hd="2"><p class="anf-k"><i></i>Text back</p><time>7:42:19 PM</time><p class="hb me">Sorry we missed you. Looking for a quote? Pick a time that works: Tue 9 AM, Wed 2 PM or Thu 11 AM.</p><p class="hb in" data-hd="3">Wed 2 works</p></div>'
           '<div class="anc" data-hd="4"><b>2 minutes</b><i></i></div>'
           '<div class="anf k" data-hd="5"><p class="anf-k"><i class="b"></i>Booked</p><time>7:44:05 PM</time><strong>Wed, 2:00 PM</strong><p class="anf-m">See you Wednesday at 2. We&rsquo;ll text a reminder that morning.</p></div>'
           '</div><p class="sd-n">Example business, sample data.</p></div></section>' % BOOK)
# what is included, as a two-column table: what it covers, what happens
ANSINC = ('<section class="anx"><div class="w anx-g"><div class="anx-t"><p class="fu-lab">What&rsquo;s included</p><p class="st-t">Set up around the number you already use.</p>%s</div>'
          '<div class="anx-l"><p class="h"><span>Covers</span><span>What happens</span></p>%s</div></div></section>'
          % (REPORT, ''.join('<p><em>%s</em><span>%s</span></p>' % x for x in [
              ('Calls', 'Missed calls get a text back from your business.'), ('Lead sites', 'Web forms, Facebook, Angi and Thumbtack leads answered by text.'),
              ('Your questions', 'Your questions and your price range before anything books.'), ('Follow-ups', 'No reply? Up to 3 friendly follow-ups so the lead doesn&rsquo;t go cold.'),
              ('Languages', 'English and Spanish.'), ('Report', 'A Monday text report of every lead and reply.')])))
# questions as a ruled row of columns
ANSQ = ('<section class="aq"><div class="w aq-i"><p class="aq-t">Questions.</p><dl>%s</dl></div></section>'
        % ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % x for x in [
            ('Which leads does it cover?', 'Missed calls, texts, website forms, and requests from Facebook, Angi and Thumbtack.'),
            ('What if the lead isn&rsquo;t a fit?', 'Your questions and your price range come before anything books, so you only see the serious ones.'),
            ('What if they don&rsquo;t reply?', 'Up to 3 friendly follow-ups go out, then it stops.'),
            ('Do I have to change how I work?', 'No. You answer the calls you can. Everything you miss gets handled.'),
            ('Where do I see it?', 'Every thread lands in your app, and a text report comes every Monday.')]))
ANSWERING = (ANSHERO
             + statement('The problem', 'Most leads go to whoever answers first.', 'A missed call, a web form, a message on a lead site. Each one is a person ready to hire, and each one is also contacting someone else. The reply that arrives tonight is usually too late.')
             + DAY
             + '<section class="sn"><div class="w sn-i"><b>78%</b><p>of people have taken their business elsewhere after a company didn&rsquo;t pick up.</p><span>CallRail survey of 1,000 consumers, 2025</span></div></section>'
             + dark_split('How it works', 'A call rings out. A reply goes out.', 'You see all of it in one place.',
                          [('A call rings out.', 'You&rsquo;re on a job site and can&rsquo;t pick up. A form comes in at 9 PM.'),
                           ('A reply goes out in seconds.', 'Sorry we missed you, with times to pick from. No callback list.'),
                           ('It all lands in your app.', 'The thread, the lead and what happens next, in one place.')], INBOX)
             + ANSINC + ANSQ + CHAIN + CL)

CSS = r"""
/* ============ shared by the inner pages ============ */
.fq-t{border-top:1px solid var(--ln)}
.fl{width:100%;max-width:580px;background:#17181a;border-radius:12px;box-shadow:0 0 0 1px rgba(255,255,255,.09),0 40px 70px -36px rgba(0,0,0,.9)}
.fl-r{display:grid;grid-template-columns:44px minmax(0,1fr);column-gap:12px;row-gap:2px;padding:14px 18px 15px;border-bottom:1px solid var(--dl)}
.fl-r i{grid-row:1/3;font:500 11.5px/1.5 "Geist Mono",monospace;font-style:normal;color:#7f8187}
.fl-r b{font-size:14px;font-weight:540;letter-spacing:-.008em;color:#fff}.fl-r span{grid-column:2;font-size:12.5px;color:#8f9197}
@media(min-width:1700px){.fl{zoom:1.1}}

/* ============ /everything ============ */
.bo{position:relative;width:min(1180px,100%);margin:0 auto}
.bo-b{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));align-items:start;padding:8px 8px 14px}
.bo-c{padding:10px 6px 0;display:grid;gap:6px;align-content:start}
.bo-h{display:flex;align-items:center;gap:7px;height:32px;padding:0 4px 6px;margin-bottom:2px;border-bottom:1px solid var(--line);font-size:12.5px}
.bo-h svg{width:15px;height:15px;flex:none;fill:none;stroke:var(--t2);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.bo-h b{font-weight:600;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bo-h i{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:var(--t3)}
.bo-c a{display:flex;align-items:center;min-height:34px;padding:6px 9px;border-radius:8px;background:#f6f7f9;font-size:12.5px;line-height:1.2;font-weight:520;letter-spacing:-.006em;color:var(--ink);text-align:left;transition:background .15s,box-shadow .15s,color .15s}
.bo-c a:hover{background:#fff;box-shadow:0 0 0 1.5px var(--blue);color:#1f4fbf}
.bo-c a.yours{background:none;box-shadow:inset 0 0 0 1.5px rgba(38,109,240,.45);color:#1f4fbf}
.ih-pi:has(.bo){padding-left:clamp(16px,2vw,36px);padding-right:clamp(16px,2vw,36px)}
/* one audit, four of thirty-two */
.pk{width:100%;max-width:540px}
.pk-b{padding:14px 18px 6px;display:grid;gap:9px}
.pk-r{display:grid;grid-template-columns:112px minmax(0,1fr);align-items:center;gap:12px}
.pk-r>span{font-size:12.5px;color:var(--t2);white-space:nowrap}
.pk-r div{display:flex;gap:5px;align-items:center}
.pk-r i{flex:none;width:22px;height:22px;border-radius:6px;background:#eceef2;font-style:normal}
.pk-r i.on{width:auto;padding:0 9px;display:inline-flex;align-items:center;background:var(--blue);color:#fff;font-size:12px;font-weight:560;letter-spacing:-.005em}
.pk-f{display:flex;align-items:baseline;gap:10px;margin-top:12px;padding:15px 18px 16px;border-radius:0 0 12px 12px;background:#101113;color:#8f9197;font-size:12.5px}
.pk-f b{color:#fff;font-size:20px;font-weight:600;letter-spacing:-.03em;white-space:nowrap}
@media(min-width:1700px){.pk{zoom:1.12}}
/* the eight parts, each drawn */
.bn{border-top:1px solid var(--ln)}
.bn>.w{border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.bn-h{margin:0;padding:clamp(88px,7vw,132px) var(--pad) clamp(40px,3.4vw,64px);max-width:25em;font-size:clamp(27px,1.95vw,37px);line-height:1.12;letter-spacing:-.028em;font-weight:500;text-wrap:pretty}.bn-h span{color:var(--g2)}
.bn-g{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));border-top:1px solid var(--ln)}
.bn-c{grid-column:span 4;display:flex;flex-direction:column;padding:clamp(22px,1.7vw,32px) clamp(20px,1.6vw,30px) clamp(20px,1.5vw,28px);border-left:1px solid var(--ln);border-top:1px solid var(--ln);margin:-1px 0 0 -1px;background:var(--g)}
.bn-desk{grid-column:span 7}.bn-cal{grid-column:span 5}.bn-seen{grid-column:span 5}.bn-custom{grid-column:span 3}
.bn-c header{display:flex;align-items:center;gap:8px;font-size:13.5px}
.bn-c header svg{width:17px;height:17px;fill:none;stroke:var(--ink);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.bn-c header b{font-weight:600;letter-spacing:-.01em}.bn-c header i{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:var(--t3)}
.bn-c>p{margin:clamp(14px,1.1vw,20px) 0 clamp(18px,1.4vw,26px);max-width:19em;font-size:clamp(18px,1.2vw,23px);line-height:1.16;letter-spacing:-.02em;font-weight:500;text-wrap:pretty}
.bn-p{flex:1;display:flex;align-items:center;justify-content:center;min-height:clamp(190px,13.5vw,250px);padding:22px 18px;border-radius:12px;background:linear-gradient(180deg,#f4f6ff,#e4e9fd);overflow:hidden}
.bn-c nav{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:clamp(14px,1.1vw,20px);font-size:13px}
.bn-c nav a{color:var(--g2);transition:color .15s}.bn-c nav a:hover{color:var(--blue)}
.mi{width:100%;max-width:330px;padding:14px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.06),0 18px 34px -22px rgba(30,40,110,.45);font-size:12.5px;line-height:1.35}
.mi p{margin:0;width:fit-content;max-width:88%;padding:7px 11px;border-radius:12px 12px 12px 4px;background:#f1f2f5}
.mi p.me{margin-left:auto;border-radius:12px 12px 4px 12px;background:var(--blue);color:#fff}
.mi-th{display:grid;gap:8px;max-width:400px}.mi-th em{justify-self:end;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:var(--t3)}
.mi-wk{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;max-width:360px}.mi-wk div{display:grid;gap:5px}
.mi-wk b{font-size:11px;font-weight:560;color:var(--t2);text-align:center}
.mi-wk i{display:grid;place-items:center;height:30px;border-radius:7px;font-style:normal;font-size:10.5px;font-weight:540;box-shadow:inset 0 0 0 1px rgba(23,24,26,.1);background:repeating-linear-gradient(135deg,transparent 0 4px,rgba(23,24,26,.04) 4px 5px)}
.mi-wk i.j{background:#eceef2;box-shadow:none;color:var(--t2)}.mi-wk i.e{background:var(--blue);box-shadow:none;color:#fff}
.mi-doc{display:grid;gap:8px;max-width:290px}.mi-doc b{font-size:13px;font-weight:600;letter-spacing:-.01em}
.mi-doc u{height:7px;border-radius:4px;background:#eceef2}.mi-doc u.s{width:58%}
.mi-doc div{display:flex;gap:5px;margin-top:6px;flex-wrap:wrap}.mi-doc span{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:999px;font-size:11px;font-weight:540;color:var(--t3);box-shadow:inset 0 0 0 1px rgba(23,24,26,.12)}
.mi-doc span.on{background:#e9eeff;color:#2a4ea8;box-shadow:none}
.mi-inv{padding:4px 14px;max-width:300px}.mi-inv div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:1px 10px;align-items:center;padding:11px 0}.mi-inv div+div{border-top:1px solid var(--line)}
.mi-inv b{font-size:13px;font-weight:560}.mi-inv span{grid-column:1;font-size:11.5px;color:var(--t3)}
.mi-inv em{grid-row:1/3;grid-column:2;display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;font-style:normal;font-size:11px;font-weight:560}
.mi-inv em.g{background:#e7f6ec;color:#1c7a43}.mi-inv em.y{background:#fff4d6;color:#a86a00}
.mi-rv{display:grid;gap:12px;max-width:290px}.mi-rv div{display:flex;gap:3px}.mi-rv svg{width:22px;height:22px;fill:var(--amber)}.mi-rv p.me{max-width:100%}
.mi-se{padding:0;background:none;box-shadow:none;display:grid;gap:8px;max-width:340px}
.mi-se .q{display:flex;align-items:center;gap:8px;height:38px;padding:0 13px;border-radius:999px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08);color:var(--t2)}
.mi-se .q svg{width:15px;height:15px;fill:none;stroke:var(--t3);stroke-width:1.6;stroke-linecap:round}
.mi-se .r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:center;padding:13px 14px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.06),0 18px 34px -22px rgba(30,40,110,.45)}
.mi-se .r b{font-size:13.5px;font-weight:600;color:#1f4fbf}.mi-se .r span{grid-column:1;font-size:11.5px;color:var(--t3)}
.mi-se .r em{grid-row:1/3;grid-column:2;display:inline-flex;align-items:center;height:28px;padding:0 10px;border-radius:8px;background:var(--ink);color:#fff;font-style:normal;font-size:11.5px;font-weight:560}
.mi-rp{display:grid;gap:10px;max-width:280px}.mi-rp b{font-size:13px;font-weight:600}.mi-rp span{font-size:11.5px;color:var(--t3)}
.mi-rp div{display:flex;align-items:flex-end;gap:6px;height:64px}.mi-rp i{flex:1;border-radius:4px 4px 2px 2px;background:#cfdcff}.mi-rp i:nth-child(6){background:var(--blue)}
.mi-cu{display:grid;place-items:center;gap:8px;max-width:220px;padding:26px 14px;background:none;box-shadow:none;border:1.5px dashed rgba(38,109,240,.5);color:#1f4fbf}
.mi-cu svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round}.mi-cu b{font-size:13px;font-weight:560}
@media(min-width:1700px){.bn-p .mi{zoom:1.12}}

/* ============ /websites ============ */
.hs-r .hs-p{border-left:0;border-right:1px solid var(--ln)}
.ph-p{position:relative;flex-direction:column}
.ph{position:relative;flex:none;width:292px;padding:9px;border-radius:40px;background:#17181a;box-shadow:0 40px 80px -36px rgba(30,40,110,.6),0 0 0 1px rgba(23,24,26,.5)}
.ph-s{border-radius:31px;background:#fff;overflow:hidden;padding-bottom:16px;min-height:520px}
.ph-n{display:flex;justify-content:space-between;align-items:center;height:48px;padding:6px 16px 0;font-size:12.5px;border-bottom:1px solid var(--line)}.ph-n b{font-weight:620;letter-spacing:-.01em}.ph-n span{color:var(--t3)}
.ph-h{padding:20px 16px 4px;font-size:23px;line-height:1.08;font-weight:620;letter-spacing:-.035em}
.ph-f{margin:14px 12px 0;padding:12px;border-radius:14px;background:#f6f7f9;display:grid;gap:8px}
.ph-f label{display:grid;gap:5px;font-size:11px;color:var(--t2)}.ph-f u{display:flex;align-items:center;height:36px;padding:0 11px;border-radius:9px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.1);text-decoration:none;font-size:13px;color:var(--ink);font-weight:520}
.ph-f em{display:grid;place-items:center;height:40px;margin-top:2px;border-radius:10px;background:var(--ink);color:#fff;font-style:normal;font-size:13.5px;font-weight:560}
.ph-t{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.ph-t span{display:grid;place-items:center;height:32px;border-radius:8px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.1);font-size:11.5px;font-weight:520}
.ph-t span.on{background:var(--blue);color:#fff;box-shadow:none}
.ph-w{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:12px 12px 0}.ph-w i{aspect-ratio:1;border-radius:9px;background:repeating-linear-gradient(135deg,#eceef2 0 2px,#f7f8fa 2px 6px)}
.ph-c{display:none;position:absolute;z-index:1;padding:12px 14px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07),0 2px 4px rgba(23,24,26,.04),0 22px 40px -20px rgba(30,40,110,.4)}
.ph-c b{display:block;font-size:13.5px;font-weight:560;letter-spacing:-.01em}.ph-c span{display:block;margin-top:2px;font-size:12px;line-height:1.3;color:var(--t2)}
.ph-k{margin:18px 0 0;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
@media(min-width:1360px){.ph-p>.ph{margin-left:190px}.ph-k{margin-left:190px}
.ph-c{display:block;width:172px;left:calc(50% - 265px)}.ph-c::after{content:"";position:absolute;left:100%;top:50%;width:22px;border-top:1.5px dashed #b3bbcf}
.ph-c.c1{top:24%}.ph-c.c2{top:46%}.ph-c.c3{top:68%}}
@media(min-width:1700px){.ph-p>.ph{zoom:1.12}}
/* the site most contractors have */
.ph.bad{background:#b9bcc4;box-shadow:0 30px 60px -36px rgba(23,24,26,.4)}.ph.bad .ph-s{background:#fbfbfc;color:#8a8d93}
.ph.bad .ph-n b,.ph.bad .ph-h{color:#6f7279}.ph.bad .ph-h{font-weight:560;font-size:20px;padding-top:10px}
.sl-l{display:flex;align-items:center;gap:8px;margin:14px 16px 0;font:500 11px/1 "Geist Mono",monospace;color:#a5a8ae}
.sl-l i{width:13px;height:13px;border-radius:50%;border:2px solid #dcdee3;border-top-color:#a5a8ae}
.sl-x{display:grid;gap:7px;padding:12px 16px 0}.sl-x u{height:7px;border-radius:4px;background:#e6e8ec}.sl-x u.s{width:55%}
.ph.bad .ph-f{background:#f1f2f4}.ph.bad .ph-f label{color:#a5a8ae}.ph.bad .ph-f u{height:30px;box-shadow:0 0 0 1px rgba(23,24,26,.08)}.ph.bad .ph-f u.t{height:52px}
.ph.bad .ph-f em{height:34px;background:#c9cbd0;color:#fff}
.vs{border-top:1px solid var(--ln)}
.vs-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.vs-t{margin:0;padding:clamp(88px,7vw,132px) var(--pad) clamp(40px,3.4vw,64px);max-width:16em;font-size:clamp(27px,1.95vw,37px);line-height:1.12;letter-spacing:-.028em;font-weight:500}
.vs-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);border-top:1px solid var(--ln)}
.vs-c{display:flex;align-items:center;justify-content:flex-end;gap:clamp(20px,2.6vw,48px);padding:clamp(44px,4vw,76px) clamp(24px,2.8vw,52px) clamp(52px,4.4vw,84px);background:var(--pn)}
.vs-c.v{justify-content:flex-start;border-left:1px solid var(--ln);background:linear-gradient(180deg,#f6f8ff,#e6ebfd)}
.vs-c figure{margin:0;display:grid;justify-items:center;gap:16px;zoom:.84}
.vs-c figcaption{font:500 13px/1 "Geist Mono",monospace;color:var(--t3)}.vs-c.v figcaption{color:#2a4ea8}
.vs-c ul{list-style:none;margin:0;padding:0;display:grid;gap:clamp(14px,1.2vw,22px);max-width:15em}
.vs-c li{display:flex;gap:10px;align-items:flex-start;font-size:clamp(15.5px,.98vw,18.5px);line-height:1.3;font-weight:500;letter-spacing:-.012em}
.vs-c li svg{flex:none;width:17px;height:17px;margin-top:3px;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.vs-c.x li{color:var(--t3);text-decoration:line-through;text-decoration-color:rgba(138,141,147,.55)}.vs-c.x li svg{stroke:var(--red)}
.vs-c.x ul{text-align:right}.vs-c.x li{flex-direction:row-reverse}
.vs-c.v li svg{stroke:var(--blue)}
/* one visit, in four steps, on dark */
.jr{background:var(--dk);color:#fff}
.jr-i{border-left:1px solid var(--dl);border-right:1px solid var(--dl);border-bottom:1px solid var(--dl)}
.jr-h{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:16px 24px;padding:clamp(88px,7.4vw,140px) var(--pad) clamp(44px,3.6vw,68px)}
.jr-h .lb{grid-column:1/-1;justify-self:start;background:rgba(109,155,255,.16);color:#a9c4ff}
.jr-h .st-t{margin:0;max-width:14em;color:#fff}.jr-h .tag{margin:0 0 8px;color:#7f8187}
.jr ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--dl);counter-reset:j}
.jr li{position:relative;counter-increment:j;padding:clamp(22px,1.7vw,32px) clamp(20px,1.5vw,28px) clamp(40px,3.2vw,60px);border-left:1px solid var(--dl)}.jr li:first-child{border-left:0}
.jr li::before{content:counter(j);position:absolute;top:-11px;left:clamp(20px,1.5vw,28px);display:grid;place-items:center;width:21px;height:21px;border-radius:50%;background:#fff;color:#101010;font:600 11px/1 "Geist Mono",monospace}
.jr-p{display:flex;align-items:center;justify-content:center;height:clamp(150px,10.5vw,196px);margin:12px 0 clamp(20px,1.6vw,30px);border-radius:12px;background:#17181a;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)}
.jr li b{display:block;font-size:clamp(16px,1vw,19px);font-weight:560;letter-spacing:-.014em}
.jr li>span{display:block;margin-top:6px;max-width:17em;font-size:clamp(14px,.86vw,16.5px);line-height:1.36;color:#8f9197}
.jm{font-size:12.5px}
.jm-q{display:flex;align-items:center;gap:8px;height:38px;padding:0 14px;border-radius:999px;background:#232428;color:#d6d7da;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
.jm-q svg{width:15px;height:15px;fill:none;stroke:#8f9197;stroke-width:1.6;stroke-linecap:round}
.jm-p{display:grid;gap:7px;width:96px;padding:14px 12px;border-radius:14px;background:#fff}.jm-p u{height:7px;border-radius:4px;background:#17181a}.jm-p u.s{width:64%;background:#c9cbd0}.jm-p em{height:22px;margin-top:6px;border-radius:6px;background:var(--blue)}
.jm-t{display:flex;gap:6px}.jm-t span{display:grid;place-items:center;height:34px;padding:0 10px;border-radius:8px;background:#232428;color:#b9bbc0;font-weight:520;font-size:11.5px;white-space:nowrap}.jm-t span.on{background:var(--blue);color:#fff}
.jm-c{display:grid;gap:3px;padding:12px 14px;border-radius:10px;background:#232428;border-left:3px solid var(--blue)}.jm-c b{font-size:13px;font-weight:600;color:#fff}.jm-c span{font-size:11.5px;color:#a3a5aa}
/* a field that checks your site */
.uc{background:#fff}
.uc-i{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:24px clamp(32px,4vw,76px);border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(72px,6vw,112px) var(--pad)}
.uc .st-t{margin:0;max-width:13em;font-size:clamp(27px,1.95vw,37px)}
.uc-f{display:flex;align-items:center;gap:10px;height:clamp(60px,4.2vw,76px);padding:0 clamp(8px,.6vw,11px) 0 clamp(18px,1.4vw,26px);border-radius:16px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.1),0 2px 4px rgba(23,24,26,.04),0 26px 50px -30px rgba(30,40,110,.5);transition:box-shadow .2s}
.uc-f:hover{box-shadow:0 0 0 1.5px var(--blue),0 26px 50px -30px rgba(30,40,110,.5)}
.uc-f span{flex:1;font-size:clamp(16px,1.1vw,21px);color:var(--g3);letter-spacing:-.012em}
.uc-f span::after{content:"";display:inline-block;width:1.5px;height:1.1em;margin-left:3px;vertical-align:-.18em;background:var(--blue)}
.uc-f em{display:inline-flex;align-items:center;height:clamp(44px,3vw,54px);padding:0 clamp(16px,1.2vw,22px);border-radius:11px;background:var(--ink);color:#fff;font-style:normal;font-size:clamp(14px,.9vw,16.5px);font-weight:560;white-space:nowrap}
.uc+.fa{border-top:1px solid var(--ln)}










/* every way in: two drifting rows */
.ahu{border-top:1px solid var(--ln);background:#f3f4f6;overflow:hidden}.ahu-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad) 0}
.ahu-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.ahu-h h2{margin:22px 0 0;max-width:10em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.ahu-h>p{margin:0;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.ahu-m{display:grid;gap:14px;margin-top:clamp(56px,5vw,90px);-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
.ahu-row{overflow:hidden}.ahu-tr{display:flex;gap:14px;width:max-content;animation:ahut 60s linear infinite}.ahu-rr .ahu-tr{animation-direction:reverse;animation-duration:70s}
@keyframes ahut{to{transform:translateX(calc(-50% - 7px))}}
.ahu-k{flex:none;width:300px;padding:16px 18px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07),0 14px 30px -24px rgba(30,40,110,.45)}
.ahu-k .t{display:flex;align-items:center;gap:8px;margin:0;font:500 11.5px/1 "Geist Mono",monospace;color:#8a8d93}.ahu-k .t svg,.ahu-ch svg{flex:none;width:15px;height:15px;fill:none;stroke:#17181a;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.ahu-k .t span{color:#17181a}.ahu-k .t time{margin-left:auto}
.ahu-k b{display:block;margin-top:12px;font-size:15.5px;line-height:1.35;font-weight:500}.ahu-k em{display:flex;align-items:center;gap:7px;margin-top:12px;font:500 11.5px/1 "Geist Mono",monospace;font-style:normal;color:#17181a}.ahu-k em::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.ahu-k.xb em{color:#266df1}.ahu-k.xu{box-shadow:inset 3px 0 0 #e5484e,0 0 0 1px rgba(23,24,26,.07),0 14px 30px -24px rgba(30,40,110,.45)}.ahu-k.xu em{color:#e5484e}
.ahu-f{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:clamp(40px,3.6vw,64px) var(--pad) clamp(96px,8vw,150px);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.ahu-ch{display:flex;flex-wrap:wrap;gap:8px}.ahu-ch span{display:flex;align-items:center;gap:7px;padding:8px 12px;border-radius:999px;background:#fff;box-shadow:0 0 0 1px #e6e7eb;font-size:13px}.ahu-f>p{margin:0;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
@media(prefers-reduced-motion:reduce){.ahu-tr{animation:none}}
/* the black opens to full width, then a split screen with a live workflow */
.ahk{--e:clamp(0,calc(var(--p,1)*1.5),1);position:relative;color:#fff}
.ahk-bg{position:absolute;inset:0;background:#101010;clip-path:inset(0 calc((1 - var(--e))*6vw) 0 round calc((1 - var(--e))*32px))}
.ahk-bg::after{content:"";position:absolute;left:0;right:0;bottom:0;height:220px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.ahk-i{position:relative;border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(96px,8vw,150px) var(--pad) clamp(140px,11vw,200px)}
.ahk-h .fu-lab{color:#8f9197}.ahk-h h2{margin:22px 0 0;max-width:10em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.ahk-g{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(32px,5vw,96px);margin-top:clamp(40px,4vw,72px)}
.ahk-s{--a:clamp(0,calc((var(--p,0) - .35)*6),1);min-height:62vh;display:flex;flex-direction:column;justify-content:center;opacity:calc(.25 + var(--a)*.75);transition:opacity .2s}
.ahk-s span{font:500 12px/1 "Geist Mono",monospace;color:#7fa8f7}.ahk-s h3{margin:14px 0 0;font:400 clamp(28px,2.6vw,44px)/1.08 Georgia,"Times New Roman",serif;letter-spacing:-.025em}.ahk-s p{margin:14px 0 0;max-width:24em;font-size:clamp(16px,1.12vw,19px);line-height:1.5;color:#a3a5aa}
.ahk-r{position:relative}.ahk-p{position:sticky;top:calc(50vh - 290px);padding:20px 22px 16px;border-radius:18px;background:#fff;color:#17181a}
.ahk-ph{display:flex;align-items:center;gap:10px;padding-bottom:16px;border-bottom:1px solid #ececef;font-size:15px}.ahk-ph b{font-weight:600}.ahk-ph span{color:#8a8d93;font-size:13px}
.ahk-ph em{display:flex;align-items:center;gap:7px;margin-left:auto;padding:6px 10px;border-radius:999px;background:#eef3fe;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#266df1}.ahk-ph em i{width:6px;height:6px;border-radius:50%;background:#266df1;animation:ahkp 1.6s ease-in-out infinite}
@keyframes ahkp{50%{opacity:.25}}
.ahk-f{position:relative;display:grid;gap:14px;padding:20px 0 6px 34px}
.ahk-rail{position:absolute;left:10px;top:34px;bottom:30px;width:2px;border-radius:1px;background:#ececef}.ahk-rail u{position:absolute;left:0;right:0;top:0;height:calc(clamp(0,var(--p,1)*1.12,1)*100%);border-radius:1px;background:#266df1}
.ahk-n{--r:clamp(0,calc((var(--p,1)*4.4 - var(--n))*4),1);position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 12px;padding:13px 15px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px color-mix(in srgb,#266df1 calc(var(--r)*100%),#e6e7eb)}
.ahk-n::before{content:"";position:absolute;left:-30px;top:17px;width:12px;height:12px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px color-mix(in srgb,#266df1 calc(var(--r)*100%),#d3d6de)}
.ahk-n::after{content:"";position:absolute;left:-26px;top:21px;width:4px;height:4px;border-radius:50%;background:#266df1;opacity:var(--r)}
.ahk-n .k{grid-column:1/-1;margin:0;font:500 10.5px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:#9a9da3}.ahk-n b{font-size:15.5px;font-weight:600}.ahk-n>span{grid-column:1;font:500 11.5px/1.3 "Geist Mono",monospace;color:#6f7177}
.ahk-n em{grid-column:2;grid-row:2/4;align-self:center;display:grid;font:500 11px/1 "Geist Mono",monospace;font-style:normal}.ahk-n em i{grid-area:1/1;display:flex;align-items:center;gap:6px;padding:6px 9px;border-radius:999px;font-style:normal}
.ahk-n .w8{background:#f3f4f6;color:#8a8d93;opacity:calc(1 - var(--r))}.ahk-n .ok{background:#eef3fe;color:#266df1;opacity:var(--r)}.ahk-n .ok::before{content:"";width:8px;height:5px;margin-top:-2px;border-left:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(-45deg)}
.ahk-b{--r:clamp(0,calc((var(--p,1)*4.4 - var(--n))*4),1);position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.ahk-b::before{content:"";position:absolute;left:-30px;top:50%;width:12px;height:12px;margin-top:-6px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px color-mix(in srgb,#266df1 calc(var(--r)*100%),#d3d6de)}
.ahk-b span{display:flex;align-items:center;justify-content:center;gap:6px;padding:12px 6px;border-radius:10px;background:#f6f7f9;box-shadow:0 0 0 1px #eceef1;font:500 11.5px/1 "Geist Mono",monospace;color:#8a8d93;transition:none}
.ahk-b span::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.ahk-b .xb{color:color-mix(in srgb,#266df1 calc(var(--r)*100%),#8a8d93)}.ahk-b .xa{color:color-mix(in srgb,#17181a calc(var(--r)*100%),#8a8d93)}.ahk-b .xu{color:color-mix(in srgb,#e5484e calc(var(--r)*100%),#8a8d93)}
.ahk-x{margin:14px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#9a9da3}
.ahk-g:not(.sp-live){--p:1}
@media(max-width:860px){.ahu-h,.ahk-g{grid-template-columns:minmax(0,1fr)}.ahu-k{width:250px}.ahu-f{flex-direction:column;align-items:flex-start}
.ahk-bg{clip-path:inset(0 calc((1 - var(--e))*14px) 0 round calc((1 - var(--e))*20px))}.ahk-r{order:-1;position:sticky;top:64px;z-index:2}.ahk-p{position:static;padding:14px 14px 10px}.ahk-ph{padding-bottom:10px}
.ahk-f{gap:8px;padding:12px 0 2px 28px}.ahk-n{padding:9px 11px}.ahk-n b{font-size:13.5px}.ahk-n>span{display:none}.ahk-n .k{display:none}.ahk-x{display:none}.ahk-b{gap:5px}.ahk-b span{padding:8px 2px;font-size:10px}.ahk-rail{left:8px}.ahk-n::before,.ahk-b::before{left:-26px}.ahk-n::after{left:-22px}
.ahk-s{min-height:52vh}}

/* ============ /reminders, rebuilt ============ */
.rmh-g{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);min-height:min(860px,calc(100vh - 64px));border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.rmh-t{align-self:center;padding:clamp(48px,5vw,96px) var(--pad)}.rmh h1{margin:22px 0 0;max-width:9em;white-space:normal;font-size:clamp(42px,3.9vw,70px);line-height:.96;font-weight:600;letter-spacing:-.05em}
.rmh .sub{margin:24px 0 0;max-width:24em;font-size:clamp(16px,1.12vw,20px);line-height:1.45;color:var(--t2)}.rmh .cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:32px}
.rmh-p{display:grid;place-items:center;padding:clamp(40px,4vw,72px) clamp(16px,2.4vw,44px);border-left:1px solid var(--ln);background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
.rmh-w{width:100%;max-width:760px;border-radius:16px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 40px 80px -40px rgba(30,40,110,.35);overflow:hidden}
.rmh-bar{display:flex;align-items:center;gap:10px;height:46px;padding:0 18px;border-bottom:1px solid #ececef;font-size:14px}.rmh-bar b{font-weight:600}.rmh-bar span{color:#8a8d93;font-size:13px}.rmh-bar em{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#9a9da3}
.rmh-cal{padding:0 14px 14px}.rmh-hd{display:grid;grid-template-columns:52px repeat(5,minmax(0,1fr));padding:10px 0;font:500 11px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.05em;color:#8a8d93}.rmh-hd span{padding-left:8px}
.rmh-gr{position:relative;height:400px;margin-left:52px;border-left:1px solid #ececef;background:linear-gradient(90deg,#ececef 1px,transparent 1px) 0 0/20% 100%,linear-gradient(0deg,#f1f2f4 1px,transparent 1px) 0 0/100% 11.111%}
.rmh-hr span{position:absolute;left:-52px;top:calc((var(--h) - 8)*11.111% - 6px);font:500 10.5px/1 "Geist Mono",monospace;color:#9a9da3}
.rmh-ap{position:absolute;left:calc(var(--d)*20% + 4px);top:calc((var(--h) - 8)*11.111% + 3px);width:calc(20% - 8px);height:calc(11.111% * 1.75 - 6px);display:grid;align-content:start;gap:1px;padding:7px 9px;line-height:1.25;border-radius:8px;background:#f6f7f9;box-shadow:inset 3px 0 0 #17181a,0 0 0 1px #e6e7eb;font-size:12.5px;animation:rmin .5s calc(.3s + var(--i,0)*.15s) cubic-bezier(.2,.7,.2,1) both}
@keyframes rmin{from{opacity:0;transform:translateY(6px)}}
.rmh-ap b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rmh-ap>span{color:#6f7177;font-size:11.5px}
.rmh-ap em{display:grid;margin-top:3px;font:500 10.5px/1.2 "Geist Mono",monospace;font-style:normal}.rmh-ap em>*{grid-area:1/1;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rmh-ap em i{color:#8a8d93;animation:rmout .3s calc(1.3s + var(--i,0)*.35s) both}.rmh-ap em u{animation:rmon .3s calc(1.35s + var(--i,0)*.35s) both}@keyframes rmout{to{opacity:0}}@keyframes rmon{from{opacity:0}}
.rmh-ap .xb{color:#266df1}.rmh-ap .xu{color:#e5484e}
.rmh-ap.mv{animation:rmin .5s .75s both,rmmv .5s 3.4s both}@keyframes rmmv{to{opacity:.35;box-shadow:inset 3px 0 0 #c9ccd3,0 0 0 1px #e6e7eb;filter:grayscale(1)}}
.rmh-ap.cx{animation:rmin .5s .9s both,rmcx .4s 3.6s both}@keyframes rmcx{to{opacity:0;transform:scale(.96)}}
.rmh-new{box-shadow:inset 3px 0 0 #266df1,0 0 0 1.5px #266df1;background:#fff;animation:rmin .5s 3.7s cubic-bezier(.2,.7,.2,1) both}.rmh-new em,.rmh-fill em{color:#266df1}
.rmh-fill{background:repeating-linear-gradient(-45deg,rgba(38,109,241,.12) 0 1px,transparent 1px 6px),#fff;box-shadow:inset 3px 0 0 #266df1,0 0 0 1.5px #266df1;animation:rmin .5s 4.3s cubic-bezier(.2,.7,.2,1) both}
@media(prefers-reduced-motion:reduce){.rmh-ap,.rmh-ap em i,.rmh-ap em u{animation:none!important}.rmh-ap em i{opacity:0}.rmh-ap.mv{opacity:.35}.rmh-ap.cx{display:none}}
/* statement */
.rmst{border-top:1px solid var(--ln);background:#fff}.rmst-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(64px,6vw,110px) var(--pad)}
.rmst-s{--v:clamp(0,calc(var(--p,1)*2),1);padding:clamp(48px,5vw,90px) 0;border-top:1px solid var(--ink);border-bottom:1px solid var(--ink);text-align:center}
.rmst-s p{margin:0 auto;max-width:15em;font:400 clamp(36px,4.6vw,84px)/1.04 Georgia,"Times New Roman",serif;letter-spacing:-.035em;opacity:var(--v);transform:translateY(calc((1 - var(--v))*16px))}.rmst-s span{display:block;margin:22px auto 0;max-width:34em;font-size:clamp(16px,1.12vw,19px);line-height:1.5;color:var(--t2);opacity:var(--v)}
/* measured timeline */
.rmt{border-top:1px solid var(--ln);background:#f3f4f6}.rmt-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.rmt-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.rmt-h h2{margin:22px 0 0;max-width:11em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.rmt-h>p{margin:0;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.rmt-d{--e:clamp(0,var(--p,1)*1.4,1);position:relative;height:420px;margin:clamp(64px,6vw,110px) 3% 0 1%}
.rmt-ln{position:absolute;left:0;right:0;top:120px;height:1.5px;background:#17181a;transform-origin:0 50%;transform:scaleX(var(--e))}
.rmt-s{--v:clamp(0,calc((var(--e) - var(--i)*.18)*6),1);position:absolute;top:0;width:14%;transform:translateX(-7px);opacity:var(--v)}.rmt-s:last-of-type{transform:translateX(calc(-100% + 7px));text-align:right}
.rmt-s i{position:absolute;left:0;top:114px;width:13px;height:13px;background:#fff;box-shadow:0 0 0 1.5px #17181a}.rmt-s:last-of-type i{left:auto;right:0;background:#266df1;box-shadow:0 0 0 1.5px #266df1}
.rmt-s b{display:block;font:500 12px/1 "Geist Mono",monospace;color:#17181a}.rmt-s time{display:block;margin-top:6px;font:500 11.5px/1 "Geist Mono",monospace;color:#8a8d93}
.rmt-s p{margin:150px 0 0;padding:12px 14px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px #e3e5e9;font-size:13.5px;line-height:1.4;text-align:left}
.rmt-m{--v:clamp(0,calc((var(--e) - .1 - var(--i)*.18)*6),1);position:absolute;top:78px;height:1px;background:#17181a;opacity:var(--v)}.rmt-m::before,.rmt-m::after{content:"";position:absolute;top:-4px;width:1px;height:9px;background:#17181a}.rmt-m::before{left:0}.rmt-m::after{right:0}
.rmt-m span{position:absolute;left:50%;top:-8px;transform:translateX(-50%);padding:0 6px;background:#f3f4f6;font:500 12px/1 "Geist Mono",monospace}
.rmt-br{--v:clamp(0,calc((var(--e) - .75)*5),1);position:absolute;left:46%;top:127px;opacity:var(--v)}.rmt-drop{position:absolute;left:6px;top:0;width:0;height:200px;border-left:1.5px dashed #17181a}
.rmt-bt{position:absolute;left:6px;top:200px;width:min(440px,44vw);margin:0;padding:12px 14px 12px 22px;border-top:1.5px dashed #17181a;font-size:14px;line-height:1.45;color:#4a4d53}.rmt-bt span{display:block;margin-bottom:4px;font:500 11.5px/1 "Geist Mono",monospace;color:#266df1}
/* the black, opening as a circle */
.rmk{--e:clamp(0,calc(var(--p,1)*1.35),1);position:relative;color:#fff}
.rmk-bg{position:absolute;inset:0;background:#101010;clip-path:circle(calc(8% + var(--e)*110%) at 50% 0%)}
.rmk-bg::after{content:"";position:absolute;left:0;right:0;bottom:0;height:220px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.rmk-i{position:relative;border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(110px,9vw,170px) var(--pad) clamp(140px,11vw,200px);opacity:clamp(0,calc(var(--e)*1.6 - .4),1)}
.rmk-h .fu-lab{color:#8f9197}.rmk-h h2{margin:22px 0 0;max-width:11em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.rmk-st{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));margin-top:clamp(48px,4.6vw,84px);border-top:1px solid var(--dl)}.rmk-st>div{padding:24px 18px 0 0;border-right:1px solid var(--dl)}.rmk-st>div:last-child{border-right:0}
.rmk-st b{display:block;font-size:clamp(40px,4vw,72px);font-weight:600;letter-spacing:-.05em;line-height:1}.rmk-st .z b{color:#7fa8f7}.rmk-st span{display:block;margin-top:12px;font:500 12px/1.4 "Geist Mono",monospace;color:#8f9197}
.rmk-x{margin:20px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#6f7177}
.rmk-sw{margin-top:clamp(56px,5vw,96px);border-top:1px solid var(--dl)}.rmk-sw .r{display:grid;grid-template-columns:minmax(0,1fr) 40px minmax(0,1fr);align-items:center;gap:16px;padding:20px 0;border-bottom:1px solid var(--dl)}
.rmk-sw s{font-size:clamp(16px,1.2vw,20px);color:#6f7177;text-decoration-color:rgba(255,255,255,.35)}.rmk-sw i{height:1px;background:rgba(255,255,255,.3);position:relative}.rmk-sw i::after{content:"";position:absolute;right:0;top:-3px;width:7px;height:7px;background:#fff}.rmk-sw b{font-size:clamp(17px,1.3vw,22px);font-weight:500}
/* the refill schematic */
.rmf{border-top:1px solid var(--ln);background:#fff}.rmf-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.rmf-h h2{margin:22px 0 0;max-width:12em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.rmf-h>p:last-child{margin:20px 0 0;max-width:30em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.rmf-d{position:relative;aspect-ratio:2.5/1;margin-top:clamp(48px,4.6vw,84px);border-radius:18px;background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px;box-shadow:inset 0 0 0 1px var(--ln)}.rmf-d>svg{position:absolute;inset:0;width:100%;height:100%}
.rmf-w{--e:clamp(0,calc((var(--p,1) - var(--i,0)*.08)*3.5),1);fill:none;stroke:#17181a;stroke-width:1.3;vector-effect:non-scaling-stroke;opacity:var(--e)}.rmf-w.b{stroke:#266df1;stroke-width:2}
.rmf-n,.rmf-o{position:absolute;top:50%;display:grid;gap:4px;padding:13px 15px;border:1px solid #17181a;background:#fff;transform:translateY(-50%);box-sizing:border-box}
.rmf-n p{margin:0;font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.rmf-n b{font-size:15px;font-weight:600}.rmf-n span{font:500 11px/1.3 "Geist Mono",monospace;color:#6f7177}
.rmf-n.a{left:2%;width:22%;overflow:hidden}.rmf-n.a b{color:#e5484e}.rmf-hz{position:absolute;inset:auto 0 0 0;height:6px;background:repeating-linear-gradient(-45deg,#e5484e 0 1px,transparent 1px 5px)}
.rmf-n.b{left:30%;width:15%}.rmf-n.c{left:84%;width:15%;border-color:#266df1;box-shadow:0 0 0 1px #266df1}.rmf-n.c p,.rmf-n.c b{color:#266df1}
.rmf-o{--v:clamp(0,calc((var(--p,1) - .3 - var(--i)*.08)*5),1);left:57%;width:20%;grid-template-columns:1fr auto;opacity:var(--v)}.rmf-o b{font-size:14px}.rmf-o span{grid-column:1;font:500 10.5px/1 "Geist Mono",monospace;color:#8a8d93}.rmf-o em{grid-column:2;grid-row:1/3;align-self:center;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#8a8d93}
.rmf-o.xb{border-color:#266df1}.rmf-o.xb em{color:#266df1}.rmf-o.xn{border-color:#c9ccd3;color:#8a8d93}
/* details */
.rmg{border-top:1px solid var(--ln);background:#f3f4f6}.rmg-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.rmg-h h2{margin:22px 0 0;max-width:12em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.rmg-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:clamp(48px,4.6vw,84px)}
.rmg-c{--v:clamp(0,calc(var(--p,1)*3),1);border-radius:16px;background:#fff;box-shadow:inset 0 0 0 1px #e6e7eb;overflow:hidden;opacity:var(--v);transform:translateY(calc((1 - var(--v))*16px))}
.rmg-v{min-height:220px;display:grid;align-content:center;gap:10px;padding:24px;background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px;border-bottom:1px solid #eceef1}
.rmg-t{padding:18px 24px 22px}.rmg-t h3{margin:0;font-size:18px;font-weight:600;letter-spacing:-.015em}.rmg-t p{margin:6px 0 0;font-size:15px;line-height:1.45;color:var(--t2)}
.rmg-wd p{max-width:80%;margin:0;padding:12px 15px;border-radius:14px;border-bottom-left-radius:4px;background:#fff;box-shadow:0 0 0 1px #e6e7eb;font-size:14.5px;line-height:1.42}.rmg-wd span{font:500 11px/1 "Geist Mono",monospace;color:#266df1}
.rmg-qh .bar{position:relative;height:28px;background:#fff;box-shadow:inset 0 0 0 1px #17181a}.rmg-qh .q{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(-45deg,rgba(23,24,26,.4) 0 1px,transparent 1px 6px);border-left:1px solid #17181a;border-right:1px solid #17181a}
.rmg-qh .lb{display:flex;justify-content:space-between;font:500 10.5px/1 "Geist Mono",monospace;color:#8a8d93}.rmg-qh p{margin:4px 0 0;font:500 12px/1 "Geist Mono",monospace;color:#17181a}
.rmg-ch{justify-items:start}.rmg-ch{grid-template-columns:auto auto 1fr}.rmg-ch span{padding:9px 14px;border-radius:999px;background:#fff;box-shadow:0 0 0 1px #e1e3e8;font:500 12px/1 "Geist Mono",monospace}.rmg-ch span.on{background:#17181a;color:#fff;box-shadow:none}.rmg-ch p{grid-column:1/-1;margin:0;font-size:14px;color:var(--t2)}
.rmg-st p{max-width:78%;margin:0;padding:11px 14px;border-radius:14px;font-size:14px}.rmg-st .o{background:#fff;box-shadow:0 0 0 1px #e6e7eb;border-bottom-left-radius:4px}.rmg-st .i{justify-self:end;background:#17181a;color:#fff;border-bottom-right-radius:4px}.rmg-st span{font:500 11px/1 "Geist Mono",monospace;color:#266df1}
.rmg-x{margin:16px 0 0;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
/* questions */
.rmq{border-top:1px solid var(--ln);background:#fff}.rmq-g{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);gap:clamp(32px,5vw,96px);border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.rmq-t h2{margin:0;font:400 clamp(40px,4.4vw,80px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.rmq-t p{margin:14px 0 0;color:var(--t2)}
.rmq-l{border-top:1px solid var(--ink)}.rmq-l details{border-bottom:1px solid var(--ln)}.rmq-l summary{display:flex;align-items:center;gap:16px;padding:22px 0;list-style:none;cursor:pointer;font-size:clamp(17px,1.25vw,21px);font-weight:500}.rmq-l summary::-webkit-details-marker{display:none}
.rmq-l summary span{font:500 12px/1 "Geist Mono",monospace;color:#266df1}.rmq-l summary i{position:relative;flex:none;width:14px;height:14px;margin-left:auto}.rmq-l summary i::before,.rmq-l summary i::after{content:"";position:absolute;left:0;right:0;top:6px;height:1.5px;background:#17181a}.rmq-l summary i::after{transform:rotate(90deg);transition:transform .25s}.rmq-l details[open] summary i::after{transform:rotate(0)}
.rmq-l details p{margin:0;padding:0 0 22px 36px;max-width:36em;font-size:16px;line-height:1.5;color:var(--t2)}
@media(max-width:860px){.rmh-g,.rmt-h,.rmq-g{grid-template-columns:minmax(0,1fr)}.rmh-g{min-height:0}.rmh-t{padding:44px 20px 36px}.rmh h1{font-size:44px}.rmh-p{border-left:0;border-top:1px solid var(--ln);padding:24px 10px 40px}
.rmh-hd{grid-template-columns:30px repeat(5,minmax(0,1fr));font-size:9.5px}.rmh-hd span{padding-left:3px}.rmh-gr{height:360px;margin-left:30px}.rmh-hr span{left:-30px;font-size:8.5px}.rmh-ap{padding:5px;font-size:10px;left:calc(var(--d)*20% + 2px);width:calc(20% - 4px)}.rmh-ap>span{display:none}.rmh-ap em{font-size:8.5px}.rmh-bar span,.rmh-bar em{display:none}
.rmt-d{height:auto;margin:40px 0 0;display:grid;gap:12px}.rmt-ln,.rmt-m{display:none}.rmt-s{position:relative;width:auto;transform:none!important;text-align:left!important;opacity:1;padding-left:26px}.rmt-s i{left:0!important;right:auto!important;top:2px}.rmt-s p{margin-top:10px}
.rmt-br{position:static;opacity:1;padding-left:26px}.rmt-drop{display:none}.rmt-bt{position:static;width:auto;border-top:0;border-left:1.5px dashed #17181a;padding-left:14px}
.rmk-st{grid-template-columns:1fr 1fr}.rmk-st>div{border-right:0;padding-bottom:20px}.rmk-sw .r{grid-template-columns:1fr;gap:6px}.rmk-sw i{display:none}.rmk-bg{clip-path:circle(calc(8% + var(--e)*160%) at 50% 0%)}
.rmf-d{aspect-ratio:auto;display:grid;gap:10px;padding:14px}.rmf-d>svg{display:none}.rmf-n,.rmf-o{position:relative;left:auto!important;top:auto!important;width:auto!important;transform:none;opacity:1}
.rmg-g{grid-template-columns:minmax(0,1fr)}.rmg-v{min-height:0;padding:18px}}

/* diagram upgrades, applied */
.smr-r>i{border-radius:0!important}.smr-r.y>i{box-shadow:0 0 0 2px #266df1}.smr-dm{--v:clamp(0,calc((var(--p,1) - .2)*4),1);position:absolute;right:0;width:1px;background:#17181a;opacity:var(--v)}.smr-dm::before,.smr-dm::after{content:"";position:absolute;left:-4px;width:9px;height:1px;background:#17181a}.smr-dm::before{top:0}.smr-dm::after{bottom:0}.smr-dm span{position:absolute;right:10px;top:50%;transform:translateY(-50%);padding:3px 0;background:#f3f4f6;font:500 12px/1 "Geist Mono",monospace;white-space:nowrap}.smr-dm.a{top:28px;height:calc(14% * .8)}.smr-dm.a span{color:#266df1}.smr-dm.a{background:#266df1}.smr-dm.a::before,.smr-dm.a::after{background:#266df1}.smr-dm.b{right:56px;top:28px;height:calc(100% * .8)}.smr-dm.b::before,.smr-dm.b::after{left:-4px}@media(max-width:860px){.smr-dm{display:none}}
.ahm-m{position:relative}.ahm-col i{border-radius:1px!important}.ahm-col i.u{outline:1.5px solid #e5484e;outline-offset:2px}.ahm-q{position:absolute;left:-2px;right:-2px;top:50%;bottom:-2px;pointer-events:none;background:repeating-linear-gradient(-45deg,rgba(23,24,26,.13) 0 1px,transparent 1px 8px);box-shadow:inset 0 1px 0 #17181a;opacity:clamp(0,calc(var(--p,1)*2.4 - .8),1)}.ahm-q span{position:absolute;right:0;top:-20px;font:500 11px/1 "Geist Mono",monospace;color:#4a4d53;background:#fff;padding-left:6px}.ahm-co{position:absolute;z-index:2;transform:translate(18px,-50%);padding:5px 8px;background:#fff;box-shadow:0 0 0 1px #17181a;font:500 11px/1 "Geist Mono",monospace;color:#17181a;white-space:nowrap;opacity:clamp(0,calc(var(--p,1)*2.4 - 1.2),1)}.ahm-co::before{content:"";position:absolute;right:100%;top:50%;width:14px;height:1px;background:#17181a}.ahm-co.r{transform:translate(calc(-100% - 18px),-50%)}.ahm-co.r::before{right:auto;left:100%}@media(max-width:860px){.ahm-co,.ahm-q span{display:none}}
/* the numbers */
.evd{position:relative;border-top:1px solid var(--ln)}.evd.wh{background:#fff}.evd.gy{background:#f3f4f6}.evd.dt{background:#fff}.evd.dt .evd-i{background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}.evd.dk{background:#101010;color:#fff;border-top-color:#101010}
.evd.dk::after{content:"";position:absolute;left:0;right:0;bottom:0;height:180px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.evd-i{position:relative;z-index:1;border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}.evd.dk .evd-i{border-color:var(--dl)}
.evd-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.evd-h h2{margin:22px 0 0;max-width:12em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.evd-h>p{margin:0;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.evd.dk .fu-lab{color:#8f9197}.evd.dk .evd-h>p{color:#a3a5aa}
.evd-s{display:inline-block;margin-top:10px;font:500 11px/1.4 "Geist Mono",monospace;color:#8a8d93;text-decoration:underline;text-decoration-color:#c9ccd3;text-underline-offset:3px}.evd.dk .evd-s{color:#8f9197;text-decoration-color:#3a3b40}
.evd-x{margin:36px 0 0;font:500 11px/1.4 "Geist Mono",monospace;color:#9a9da3}
.evd-b{margin-top:clamp(48px,4.6vw,84px);border-top:1px solid var(--ink)}.evd-b .r{--v:clamp(0,calc((var(--p,1) - var(--i)*.12)*3),1);display:grid;grid-template-columns:minmax(0,.32fr) minmax(0,1fr);gap:24px;align-items:center;padding:26px 0;border-bottom:1px solid var(--ln)}
.evd-b .r>b{font-size:clamp(48px,5vw,92px);font-weight:600;letter-spacing:-.05em;line-height:1}.evd-b .bar{display:block;position:relative;height:14px;background:repeating-linear-gradient(-45deg,rgba(23,24,26,.18) 0 1px,transparent 1px 7px);box-shadow:inset 0 0 0 1px #17181a}
.evd-b .bar u{position:absolute;left:0;top:0;bottom:0;width:calc(var(--w)*1%*var(--v));background:#266df1}.evd-b .r:last-child .bar u{background:#17181a}.evd-b p{margin:14px 0 0;max-width:34em;font-size:clamp(16px,1.15vw,19px);line-height:1.45}
.evd-c{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(20px,3vw,48px);margin-top:clamp(48px,4.6vw,84px);align-items:start}
.evd-c .col{--v:clamp(0,calc((var(--p,1) - var(--i)*.12)*3),1)}.evd-c .tube{position:relative;height:clamp(260px,26vw,380px);background:#fff;box-shadow:inset 0 0 0 1px #17181a}
.evd-c .tube i{position:absolute;left:0;right:0;bottom:0;height:calc(var(--w)*1%*var(--v));background:repeating-linear-gradient(-45deg,rgba(23,24,26,.35) 0 1px,transparent 1px 7px),#eef0f3;border-top:1.5px solid #17181a}
.evd-c .col.k .tube i{background:#266df1;border-top-color:#266df1}.evd-c .col:last-child .tube i{background:#e5484e;border-top-color:#e5484e}
.evd-c .tube b{position:absolute;left:16px;top:14px;font-size:clamp(40px,4vw,72px);font-weight:600;letter-spacing:-.05em;line-height:1}.evd-c p{margin:16px 0 0;font-size:clamp(15.5px,1.1vw,18px);line-height:1.4}
.evd-n{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:clamp(48px,4.6vw,84px);border-top:1px solid var(--dl)}.evd-n>div{padding:28px 24px 0 0;border-right:1px solid var(--dl)}.evd-n>div+div{padding-left:24px}.evd-n>div:last-child{border-right:0}
.evd-n b{display:block;font-size:clamp(56px,6vw,110px);font-weight:600;letter-spacing:-.05em;line-height:1}.evd-n>div:nth-child(2) b{color:#7fa8f7}.evd-n p{margin:14px 0 0;max-width:22em;font-size:clamp(15.5px,1.1vw,18px);line-height:1.45;color:#c9cbd0}
.evd-l{--e:clamp(0,var(--p,1)*1.4,1);position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px;margin-top:clamp(56px,5vw,96px);padding-top:44px}
.evd-l .ln{position:absolute;left:0;right:0;top:12px;height:1.5px;background:linear-gradient(90deg,#266df1,#17181a 30%,#e5484e);transform-origin:0 50%;transform:scaleX(var(--e))}
.evd-l .st{--v:clamp(0,calc((var(--e) - var(--i)*.2)*5),1);position:relative;opacity:var(--v)}.evd-l .sq{position:absolute;left:0;top:-38px;width:12px;height:12px;background:#fff;box-shadow:0 0 0 1.5px #17181a}.evd-l .st:first-child .sq{background:#266df1;box-shadow:0 0 0 1.5px #266df1}.evd-l .st:last-child .sq{background:#e5484e;box-shadow:0 0 0 1.5px #e5484e}
.evd-l b{display:block;white-space:nowrap;font:500 clamp(26px,2.3vw,40px)/1 "Geist Mono",monospace;letter-spacing:-.03em}.evd-l .st:last-child b{color:#e5484e}.evd-l p{margin:14px 0 0;font-size:15.5px;line-height:1.45;color:var(--t2)}
@media(max-width:860px){.evd-h,.evd-b .r,.evd-c,.evd-n,.evd-l{grid-template-columns:minmax(0,1fr)}.evd-n>div{border-right:0;padding:24px 0;border-bottom:1px solid var(--dl)}.evd-n>div+div{padding-left:0}.evd-c .tube{height:200px}.evd-l .ln{display:none}.evd-l .sq{position:static;display:block;margin-bottom:12px}}

.evd-g{--v:clamp(0,var(--p,1)*1.5,1);position:relative;margin-top:clamp(56px,5vw,96px);padding-top:34px}
.evd-g .gp-rl{position:absolute;left:calc(var(--lw) + 0px);right:0;top:0;height:14px;border-bottom:1px solid #17181a}.evd-g{--lw:clamp(220px,22vw,340px)}
.evd-g .gp-rl i{position:absolute;left:calc(var(--x)*1%);bottom:0;width:1px;height:6px;background:#17181a}.evd-g .gp-rl i:nth-child(odd){height:10px}
.evd-g .gp-rl em{position:absolute;bottom:14px;left:0;transform:translateX(-50%);font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;color:#8a8d93}
.evd-g .gp-row{display:grid;grid-template-columns:var(--lw) minmax(0,1fr);align-items:center;margin-top:26px}
.evd-g .gp-lb{margin:0;padding-right:24px;font-size:15px;line-height:1.4;color:var(--t2)}.evd-g .gp-lb b{display:block;margin-bottom:4px;font-size:clamp(40px,3.6vw,64px);font-weight:600;letter-spacing:-.05em;line-height:1;color:#17181a}.evd-g .gp-row.k .gp-lb b{color:#266df1}
.evd-g .gp-tr{position:relative;height:44px;background:#fff;box-shadow:inset 0 0 0 1px #17181a}
.evd-g .gp-tr u{position:absolute;left:0;top:0;bottom:0;width:calc(var(--w)*1%*var(--v));background:#266df1}.evd-g .gp-tr u.h{background:repeating-linear-gradient(-45deg,rgba(23,24,26,.45) 0 1px,transparent 1px 7px),#f3f4f6;box-shadow:inset -1.5px 0 0 #17181a}
.evd-g .gp-br{--o:clamp(0,calc(var(--p,1)*3 - 1.8),1);position:relative;margin:14px 0 0 var(--lw);height:40px;opacity:var(--o)}
.evd-g .gp-br::before{content:"";position:absolute;left:calc(var(--b)*1%);width:calc((var(--a) - var(--b))*1%);top:0;height:12px;border:1.5px solid #e5484e;border-top:0}
.evd-g .gp-br span{position:absolute;left:calc((var(--a) + var(--b))/2*1%);top:20px;transform:translateX(-50%);background:#fcfcfd;padding:0 6px;white-space:nowrap;font:500 12px/1 "Geist Mono",monospace;color:#e5484e}
.evd-g .gp-nx{display:grid;grid-template-columns:var(--lw) minmax(0,1fr);align-items:center;row-gap:8px;margin-top:clamp(36px,3.4vw,56px);padding-top:26px;border-top:1px solid var(--ln)}.evd-g .gp-nx b{font-size:clamp(40px,3.6vw,64px);font-weight:600;letter-spacing:-.05em;line-height:1;color:#e5484e}.evd-g .gp-nx p{margin:0;max-width:30em;font-size:clamp(16px,1.15vw,19px);line-height:1.45}.evd-g .gp-nx .evd-s{grid-column:2}
.evd-w{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(24px,3.6vw,64px);margin-top:clamp(56px,5vw,96px)}
.evd-w b{display:block;font-size:clamp(44px,4.2vw,76px);font-weight:600;letter-spacing:-.05em;line-height:1}.evd-w .wf1 b{color:#e5484e}.evd-w .wf2 b{color:#266df1}
.evd-w .gr{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;margin-top:22px;padding:12px;background:#fff;box-shadow:inset 0 0 0 1px #17181a}
.evd-w .gr i{aspect-ratio:1;box-shadow:inset 0 0 0 1px #c9ccd3;position:relative}
.evd-w .gr i.f::after{content:"";position:absolute;inset:0;opacity:clamp(0,calc(var(--p,1)*170 - var(--k)),1);background:#17181a}
.evd-w .wf1 .gr i.f::after{background:repeating-linear-gradient(-45deg,#e5484e 0 1.2px,transparent 1.2px 4px);box-shadow:inset 0 0 0 1px #e5484e}.evd-w .wf2 .gr i.f::after{background:#266df1}
.evd-w p{margin:18px 0 0;font-size:clamp(15.5px,1.1vw,18px);line-height:1.4}
.evd-j{--v:clamp(0,var(--p,1)*1.5,1);display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:clamp(32px,5vw,96px);margin-top:clamp(56px,5vw,96px);align-items:end}
.evd-j .tl{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));height:clamp(360px,32vw,460px);padding-left:48px;border-left:1px solid var(--ln);background:linear-gradient(var(--ln),var(--ln)) 0 calc(100% - 128px - (100% - 128px)*.5)/100% 1px no-repeat}
.evd-j .ax{position:absolute;left:0;right:0;bottom:128px;height:1.5px;background:#17181a}
.evd-j .yl{position:absolute;left:8px;top:0;font:500 10.5px/1 "Geist Mono",monospace;color:#8a8d93}.evd-j .y5{top:calc((100% - 128px)*.5 - 5px)}
.evd-j .sp{--s:clamp(0,calc((var(--v) - var(--i)*.18)*2.4),1);position:relative;height:100%}
.evd-j .stem{position:absolute;left:0;bottom:128px;width:1.5px;height:calc((100% - 128px)*var(--h)/100*var(--s));background:#17181a}.evd-j .sp:nth-child(4) .stem{background:#266df1}
.evd-j .sp>b{position:absolute;left:14px;bottom:calc(128px + (100% - 128px)*var(--h)/100*var(--s) - 18px);font-size:clamp(32px,2.8vw,50px);font-weight:600;letter-spacing:-.05em;line-height:1;opacity:var(--s)}
.evd-j .dot{position:absolute;left:-5px;bottom:123px;width:11px;height:11px;background:#fff;box-shadow:0 0 0 1.5px #17181a}.evd-j .sp:nth-child(4) .dot{background:#266df1;box-shadow:0 0 0 1.5px #266df1}
.evd-j em{position:absolute;left:0;bottom:92px;font:500 12px/1 "Geist Mono",monospace;font-style:normal;color:#17181a}
.evd-j .sp p{position:absolute;left:0;right:16px;top:calc(100% - 78px);margin:0;font-size:14.5px;line-height:1.35;color:var(--t2)}.evd-j .sp .evd-s{position:absolute;left:0;right:16px;top:calc(100% - 32px);margin:0}
.evd-j .res{padding:28px 28px 30px;background:#17181a;color:#fff}.evd-j .res .fu-lab{color:#8f9197}.evd-j .res b{display:block;margin-top:18px;font-size:clamp(72px,7vw,128px);font-weight:600;letter-spacing:-.06em;line-height:.9;color:#7fa8f7}.evd-j .res p:not(.fu-lab){margin:16px 0 0;font-size:16px;line-height:1.45;color:#c9cbd0}.evd-j .res .evd-s{color:#8f9197;text-decoration-color:#3a3b40}
@media(max-width:860px){.evd-g{--lw:0px}.evd-g .gp-br span{left:auto;right:0;transform:none}.evd-g .gp-row,.evd-g .gp-nx{grid-template-columns:minmax(0,1fr)}.evd-g .gp-lb{margin-bottom:12px}.evd-g .gp-nx .evd-s{grid-column:1}.evd-g .gp-rl{display:none}.evd-g .gp-br{margin-left:0}.evd-w,.evd-j{grid-template-columns:minmax(0,1fr)}.evd-j .tl{height:400px;padding-left:28px}.evd-j .sp p{font-size:13px}.evd-j .sp .evd-s{display:none}.evd-j .sp>b{font-size:28px}}
/* capability sections */
.cp{position:relative;border-top:1px solid var(--ln);background:#fff}.cp-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.cp-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.cp-h h2{margin:22px 0 0;max-width:13em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.cp-h>p{margin:0;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.cp-no{font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}
/* flow 0: a line */
.cp-rw{--e:clamp(0,var(--p,1)*2,1);position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:24px;margin-top:clamp(64px,6vw,110px);padding-top:56px}
.cp-ln{position:absolute;left:0;right:0;top:18px;height:1.5px;background:#17181a;transform-origin:0 50%;transform:scaleX(var(--e))}
.cp-st{--v:clamp(0,calc((var(--e) - var(--k)*.17)*4 + .15),1);position:relative;opacity:var(--v)}
.cp-nd{position:absolute;left:0;top:-44px;width:13px;height:13px;background:#fff;box-shadow:0 0 0 1.5px #17181a}.cp-st:first-of-type .cp-nd{background:#266df1;box-shadow:0 0 0 1.5px #266df1}.cp-st:last-child .cp-nd{background:#17181a}
.cp-st b{display:block;margin-top:12px;font-size:clamp(18px,1.4vw,23px);font-weight:600;letter-spacing:-.02em;line-height:1.2}.cp-st p{margin:10px 0 0;font-size:15px;line-height:1.45;color:var(--t2)}
/* flow 1: split page */
.cp-f1{background:#f3f4f6}.cp-sp{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(40px,6vw,120px);margin-top:clamp(56px,5vw,96px)}
.cp-stk{position:sticky;top:18vh;height:64vh;display:flex;align-items:center}
.cp-sch{position:relative;width:100%;padding:28px;background:#fff;box-shadow:inset 0 0 0 1px #17181a}
.cp-vl{position:absolute;left:48px;top:44px;bottom:44px;width:1.5px;background:#d5d8de}.cp-vl u{position:absolute;left:0;right:0;top:0;height:calc(var(--p,0)*100%);background:#266df1}
.cp-bx{--a:clamp(0,calc((var(--p,0)*var(--n) - var(--k))*3 + .4),1);position:relative;display:flex;gap:18px;align-items:center;padding:14px 0 14px 46px}
.cp-bx::before{content:"";position:absolute;left:14px;top:50%;width:11px;height:11px;margin-top:-6px;background:#fff;box-shadow:0 0 0 1.5px #17181a}
.cp-bx span{font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.cp-bx b{font-size:clamp(16px,1.25vw,20px);font-weight:600;letter-spacing:-.01em;opacity:calc(.3 + var(--a)*.7)}
.cp-bx::after{content:"";position:absolute;left:14px;top:50%;width:11px;height:11px;margin-top:-6px;background:#266df1;box-shadow:0 0 0 1.5px #266df1;opacity:var(--a)}
.cp-sr{padding:10vh 0 18vh}.cp-ss{min-height:44vh;display:flex;flex-direction:column;justify-content:center;border-top:1px solid var(--ln)}.cp-ss h3{margin:16px 0 0;font:400 clamp(30px,2.8vw,48px)/1.08 Georgia,"Times New Roman",serif;letter-spacing:-.02em}.cp-ss p{margin:14px 0 0;max-width:24em;font-size:clamp(16px,1.15vw,19px);line-height:1.45;color:var(--t2)}
/* flow 2: numbered rail on dots */
.cp-f2 .cp-i{background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}.cp-nr{position:relative;margin-top:clamp(56px,5vw,96px);border-top:1.5px solid #17181a}
.cp-r{--v:clamp(0,calc((var(--p,1) - var(--k)*.1)*3.2),1);display:grid;grid-template-columns:minmax(0,.22fr) 40px minmax(0,.5fr) minmax(0,1fr);gap:24px;align-items:baseline;padding:28px 0;border-bottom:1px solid var(--ln);opacity:var(--v);transform:translateY(calc((1 - var(--v))*18px))}
.cp-big{font:500 clamp(40px,4vw,72px)/1 "Geist Mono",monospace;letter-spacing:-.04em;color:#c9ccd3}.cp-r:first-child .cp-big{color:#266df1}.cp-tk{width:12px;height:12px;align-self:center;background:#fff;box-shadow:0 0 0 1.5px #17181a}
.cp-r b{font-size:clamp(19px,1.5vw,25px);font-weight:600;letter-spacing:-.02em}.cp-r p{margin:0;font-size:clamp(15.5px,1.1vw,18px);line-height:1.45;color:var(--t2)}
/* every situation: black */
.cp-l{background:#101010;color:#fff;border-top-color:#101010}.cp-l .cp-i{border-color:var(--dl)}.cp-l .fu-lab{color:#8f9197}.cp-l .cp-h>p{color:#a3a5aa}
.cp-l::before,.cp-l::after{content:"";position:absolute;left:0;right:0;height:180px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px)}.cp-l::before{top:0;-webkit-mask-image:linear-gradient(180deg,#000,transparent);mask-image:linear-gradient(180deg,#000,transparent)}.cp-l::after{bottom:0;-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.cp-l .cp-i{position:relative;z-index:1}
.cp-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:clamp(56px,5vw,96px);border-top:1px solid var(--dl);border-left:1px solid var(--dl)}
.cp-c{--v:clamp(0,calc((var(--p,1) - var(--k)*.06)*3),1);min-height:230px;padding:24px 22px 26px;border-right:1px solid var(--dl);border-bottom:1px solid var(--dl);opacity:var(--v)}
.cp-if{display:inline-block;padding:4px 7px;font:500 10.5px/1 "Geist Mono",monospace;color:#cfdcfd;box-shadow:inset 0 0 0 1px #3a3b40}.cp-c b{display:block;margin-top:18px;font-size:17px;font-weight:600;line-height:1.3;letter-spacing:-.01em}.cp-c p{margin:12px 0 0;font-size:15px;line-height:1.45;color:#a3a5aa}
.cp-ld{margin-top:clamp(56px,5vw,96px);border-top:1px solid var(--dl)}
.cp-lr{--v:clamp(0,calc((var(--p,1) - var(--k)*.07)*3),1);display:grid;grid-template-columns:minmax(0,.9fr) minmax(60px,.4fr) minmax(0,1.1fr);gap:24px;align-items:center;padding:24px 0;border-bottom:1px solid var(--dl);opacity:calc(.25 + var(--v)*.75)}
.cp-lr b{font-size:clamp(17px,1.3vw,21px);font-weight:600;letter-spacing:-.01em;line-height:1.3}.cp-lr p{margin:0;font-size:clamp(15.5px,1.1vw,18px);line-height:1.45;color:#c9cbd0}
.cp-cn{position:relative;height:12px}.cp-cn u{position:absolute;left:0;right:12px;top:5.5px;height:1px;background:#5a5c62;transform-origin:0 50%;transform:scaleX(var(--v))}.cp-cn::after{content:"";position:absolute;right:0;top:0;width:11px;height:11px;box-shadow:inset 0 0 0 1.5px #7fa8f7;opacity:var(--v)}
/* you decide + questions */
.cp-dg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(40px,6vw,120px)}.cp-dl h2{margin:22px 0 0;max-width:11em;font:400 clamp(34px,3.4vw,60px)/1.05 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.cp-ul{list-style:none;margin:40px 0 0;padding:0;border-top:1.5px solid #17181a}.cp-ul li{display:flex;gap:16px;align-items:center;padding:18px 0;border-bottom:1px solid var(--ln);font-size:clamp(16px,1.2vw,20px);letter-spacing:-.01em}
.cp-ul li i{flex:none;width:14px;height:14px;box-shadow:inset 0 0 0 1.5px #17181a;position:relative}.cp-ul li i::after{content:"";position:absolute;left:4px;top:1px;width:4px;height:8px;border:solid #266df1;border-width:0 1.8px 1.8px 0;transform:rotate(45deg)}
.cp-nt{margin:22px 0 0;font:500 11.5px/1.5 "Geist Mono",monospace;color:#8a8d93}
.cp-qq{border-left:1px solid var(--ln);padding-left:clamp(24px,3vw,56px)}.cp-qq .fu-lab{margin-bottom:28px}
.cp-qq details{border-top:1px solid var(--ln)}.cp-qq details:last-child{border-bottom:1px solid var(--ln)}
.cp-qq summary{display:flex;justify-content:space-between;gap:16px;align-items:center;padding:22px 0;cursor:pointer;list-style:none;font-size:clamp(17px,1.25vw,20px);font-weight:500;letter-spacing:-.01em}.cp-qq summary::-webkit-details-marker{display:none}
.cp-qq summary i{flex:none;position:relative;width:12px;height:12px}.cp-qq summary i::before,.cp-qq summary i::after{content:"";position:absolute;left:0;right:0;top:5.5px;height:1.5px;background:#17181a}.cp-qq summary i::after{transform:rotate(90deg);transition:transform .25s}
.cp-qq details[open] summary i::after{transform:rotate(0)}.cp-qq details p{margin:0 0 22px;max-width:32em;font-size:16px;line-height:1.5;color:var(--t2)}
.cp-qq summary:focus-visible{outline:2px solid #266df1;outline-offset:4px}
@media(max-width:860px){.cp-h,.cp-dg{grid-template-columns:minmax(0,1fr)}.cp-rw{grid-template-columns:minmax(0,1fr);padding-top:0;padding-left:34px;gap:30px}.cp-ln{left:6px;right:auto;top:0;bottom:0;width:1.5px;height:auto;transform:scaleY(var(--e));transform-origin:50% 0}.cp-nd{left:-34px;top:4px}
.cp-sp{grid-template-columns:minmax(0,1fr)}.cp-stk{position:sticky;top:64px;height:auto;z-index:2;padding:10px 0;background:#f3f4f6}.cp-sch{padding:12px 16px}.cp-bx{padding:6px 0 6px 40px}.cp-bx span{display:none}.cp-vl{left:42px;top:20px;bottom:20px}.cp-bx b{font-size:14px}.cp-sr{padding:4vh 0}.cp-ss{min-height:0;padding:34px 0}
.cp-r{grid-template-columns:52px minmax(0,1fr);gap:8px 16px}.cp-tk{display:none}.cp-r p{grid-column:2}.cp-big{font-size:34px}
.cp-g{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.cp-c{min-height:0;padding:18px 14px}.cp-c b{font-size:15px}.cp-c p{font-size:13.5px}
.cp-lr{grid-template-columns:minmax(0,1fr);gap:10px}.cp-cn{display:none}.cp-qq{border-left:0;padding-left:0}}

/* dispatch */
.dph{background:#fff}.dph-t{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr);gap:28px 64px;align-items:end;border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(80px,7.5vw,130px) var(--pad) clamp(48px,4vw,72px)}
.dph-t .fu-lab{grid-column:1/-1}.dph h1{margin:0;max-width:9em;white-space:normal;font-size:clamp(52px,6.2vw,112px);line-height:.94;font-weight:600;letter-spacing:-.055em}
.dph .sub{margin:0;max-width:26em;font-size:clamp(16px,1.12vw,20px);line-height:1.45;color:var(--t2)}.dph .cta{grid-column:2;display:flex;flex-wrap:wrap;gap:10px;margin-top:-8px}
.dph-p{border-top:1px solid var(--ln);border-bottom:1px solid var(--ln);background:#f3f4f6;padding:clamp(28px,3vw,56px) clamp(16px,3vw,56px)}
.dph-w{max-width:1240px;margin:0 auto;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 30px 60px -36px rgba(30,40,110,.3);overflow:hidden;animation:ahwup .9s .1s cubic-bezier(.2,.7,.2,1) both}
.dph-bar{display:flex;align-items:center;gap:7px;height:44px;padding:0 16px;border-bottom:1px solid #ececef;font-size:13px}.dph-bar i{width:10px;height:10px;border-radius:50%;background:#e3e4e8}.dph-bar .mk{margin-left:10px;width:15px;height:15px}.dph-bar b{font-weight:600}.dph-bar span{color:#8a8d93}.dph-bar em{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#9a9da3}
.dph-in{display:grid;grid-template-columns:minmax(0,1fr) 300px}
.dph-bd{padding:18px 0 22px;border-right:1px solid #ececef}
.dph-hd{display:grid;grid-template-columns:110px minmax(0,1fr);padding-right:22px}.dph-hd>div{position:relative;height:18px}.dph-hd>div span{position:absolute;left:calc(var(--x)*100%);transform:translateX(-50%);font:500 10.5px/1 "Geist Mono",monospace;color:#9a9da3;white-space:nowrap}.dph-hd>div span:first-child{transform:none}
.dph-ln{position:relative;display:grid;grid-template-columns:110px minmax(0,1fr);grid-template-rows:repeat(3,64px);padding-right:22px}
.dph-ln>span{grid-column:1;display:flex;align-items:center;padding-left:20px;font-size:13px;font-weight:500;border-top:1px solid #f0f0f3}
.dph-tr{grid-column:2;grid-row:1/4;position:relative;background:repeating-linear-gradient(90deg,#f0f0f3 0 1px,transparent 1px 10%),linear-gradient(#f0f0f3,#f0f0f3) 0 64px/100% 1px no-repeat,linear-gradient(#f0f0f3,#f0f0f3) 0 128px/100% 1px no-repeat;border-top:1px solid #f0f0f3}
.dpj{position:absolute;top:calc(var(--y)*64px + 12px);left:calc(var(--a)*100%);width:calc((var(--b) - var(--a))*100% - 4px);height:40px;padding:5px 9px;box-sizing:border-box;border-radius:6px;background:#f5f6f8;box-shadow:inset 0 0 0 1px #dfe1e6;overflow:hidden;white-space:nowrap}
.dpj b{display:block;font-size:12px;font-weight:600;line-height:1.3}.dpj span{display:block;font-size:11px;color:#8a8d93}
.dpj-run{background:#f5f6f8;animation:dprun 14s infinite}.dpj-run::after{content:"";position:absolute;top:0;bottom:0;right:0;width:27%;background:#e5484e repeating-linear-gradient(-45deg,rgba(255,255,255,.35) 0 1.5px,transparent 1.5px 6px);border-left:0;opacity:0;animation:dprunx 14s infinite}
.dpj-push{animation:dppush 14s infinite}.dpj-move{animation:dpmove 14s infinite}
@keyframes dprun{0%,28%{width:calc((var(--b) - var(--a))*100% - 4px)}34%,94%{width:calc((var(--b) - var(--a) + .075)*100% - 4px)}100%{width:calc((var(--b) - var(--a))*100% - 4px)}}
@keyframes dprunx{0%,29%{opacity:0}33%,94%{opacity:1}100%{opacity:0}}
@keyframes dppush{0%,36%{left:calc(var(--a)*100%);box-shadow:inset 0 0 0 1px #dfe1e6;background:#f5f6f8}42%,94%{left:calc((var(--a) + .075)*100%);box-shadow:none;background:#266df1;color:#fff}100%{left:calc(var(--a)*100%)}}
@keyframes dpmove{0%,44%{top:calc(var(--y)*64px + 12px);box-shadow:inset 0 0 0 1px #dfe1e6;background:#f5f6f8}52%,94%{top:calc((var(--y) + 1)*64px + 12px);box-shadow:none;background:#8b5cf6;color:#fff}100%{top:calc(var(--y)*64px + 12px)}}
.dph-ph{position:absolute;top:-6px;bottom:0;left:0;width:1.5px;background:#17181a;z-index:2;animation:dpph 14s linear infinite}.dph-ph u{position:absolute;left:-4px;top:-4px;width:9.5px;height:9.5px;background:#17181a}
@keyframes dpph{0%{left:0}94%{left:100%;opacity:1}97%{left:100%;opacity:0}100%{left:0;opacity:0}}
.dph-log{display:flex;flex-direction:column;padding:16px 18px 18px;font-size:12.5px}.dph-lt{margin:0 0 10px;font:500 10.5px/1 "Geist Mono",monospace;color:#9a9da3}
.dph-log p:not(.dph-lt){margin:0;padding:9px 0;border-top:1px solid #f0f0f3;line-height:1.4;opacity:.12;animation:dpl 14s infinite}.dph-log p span{display:block;font:500 10.5px/1.4 "Geist Mono",monospace;color:#9a9da3}
.dph-log .dl1{animation-name:dpl1}.dph-log .dl2{animation-name:dpl2}.dph-log .dl3{animation-name:dpl3}.dph-log .dl4{animation-name:dpl4;font-weight:600}
@keyframes dpl1{0%,30%{opacity:.12}33%,94%{opacity:1}100%{opacity:.12}}@keyframes dpl2{0%,38%{opacity:.12}41%,94%{opacity:1}100%{opacity:.12}}@keyframes dpl3{0%,46%{opacity:.12}49%,94%{opacity:1}100%{opacity:.12}}@keyframes dpl4{0%,54%{opacity:.12}57%,94%{opacity:1}100%{opacity:.12}}
.dph-sum{display:grid;grid-template-columns:1fr auto;gap:8px 12px;margin-top:auto;padding-top:14px;border-top:1.5px solid #17181a;font-size:12.5px}.dph-sum span{color:#5d6068}.dph-sum b{grid-column:2;text-align:right;font:600 13px/1.2 "Geist Mono",monospace}.dph-sum b:last-child{color:#266df1}
.dph-sum .dsa,.dph-sum .dsb{grid-row:auto}.dph-sum .dsa{animation:dsa 14s infinite}.dph-sum .dsb{display:none}
@keyframes dsa{0%,40%{color:#17181a}}
/* statement */
.dpst{background:#fff;border-top:1px solid var(--ln)}.dpst-i{--v:clamp(0,var(--p,1)*2.4,1);border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(110px,10vw,190px) var(--pad);text-align:center}.dpst .fu-lab{display:inline-block}
.dpst h2{margin:26px auto 0;max-width:14em;font:400 clamp(38px,4.8vw,88px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.035em}.dpst h2 span{opacity:clamp(.14,calc(var(--p,1)*1.7*var(--n) - var(--k)),1)}.dpst-s{margin:26px auto 0;max-width:34em;font-size:clamp(16px,1.12vw,19px);line-height:1.5;color:var(--t2);opacity:clamp(0,calc(var(--p,1)*2.4 - 1),1)}
/* routes */
.dpm{border-top:1px solid var(--ln);background:#fff}.dpm-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad) 0;background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
.dpm-h h2{margin:22px 0 0;max-width:12em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.dpm-sp{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(40px,6vw,110px)}
.dpm-tx{padding:14vh 0 26vh}.dpm-s{min-height:52vh;display:flex;flex-direction:column;justify-content:center;border-top:1px solid var(--ln)}.dpm-s span{font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.dpm-s h3{margin:16px 0 0;font:400 clamp(28px,2.6vw,44px)/1.08 Georgia,"Times New Roman",serif;letter-spacing:-.02em}.dpm-s p{margin:14px 0 0;max-width:22em;font-size:clamp(16px,1.15vw,19px);line-height:1.45;color:var(--t2)}
.dpm-st{position:sticky;top:14vh;height:72vh;display:flex;align-items:center}
.dpm-card{--q:clamp(0,calc(var(--p,0)*1.6 - .2),1);width:100%;background:#fff;box-shadow:inset 0 0 0 1px #17181a}
.dpm-top{display:flex;gap:12px;align-items:center;padding:14px 18px;border-bottom:1px solid #17181a;font-size:14px}.dpm-top span{color:#8a8d93}.dpm-top em{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#9a9da3}
.dpm-card svg{display:block;width:100%;height:auto}.dpm-gr path{stroke:#eef0f3;stroke-width:1}
.dpm-tg{fill:none;stroke:#e5484e;stroke-width:1.5;stroke-dasharray:5 5;opacity:calc(1 - var(--q))}.dpm-cl{fill:none;stroke:#266df1;stroke-width:2.2;opacity:var(--q)}
.dpm-card rect{fill:#fff;stroke:#17181a;stroke-width:1.5}.dpm-card rect.dpm-yd{fill:#17181a}.dpm-card text{font:500 13px "Geist Mono",monospace;fill:#17181a}
.dpm-ft{display:flex;gap:14px;align-items:baseline;padding:14px 18px;border-top:1px solid #17181a;font-size:14px}.dpm-ft>span:first-child{color:#5d6068}
@property --mi{syntax:"<integer>";inherits:true;initial-value:142}
.dpm-mi{--mi:calc(142 - 54*var(--q));counter-reset:mi var(--mi);font:600 22px/1 "Geist Mono",monospace;letter-spacing:-.02em}.dpm-mi::after{content:counter(mi) " mi"}
.dpm-tag,.dpm-tag2{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;padding:5px 8px;color:#e5484e;box-shadow:inset 0 0 0 1px #e5484e;opacity:calc(1 - var(--q))}.dpm-tag2{margin-left:-62px;color:#266df1;box-shadow:inset 0 0 0 1px #266df1;opacity:var(--q)}
/* playhead sweep */
.dpw{--s:clamp(0,calc((var(--p,1) - .42)*2.1),1);position:relative;height:min(92vh,860px);overflow:hidden;border-top:1px solid var(--ln)}
.dpw-a,.dpw-b{position:absolute;inset:0;display:flex;align-items:center}.dpw-a{background:#fff}.dpw-b{background:#101010;color:#fff;clip-path:inset(0 calc(100% - var(--s)*100%) 0 0)}
.dpw-b::after{content:"";position:absolute;left:0;right:0;bottom:0;height:200px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.dpw-i{position:relative;z-index:1;width:100%}.dpw h2{margin:0 auto;max-width:13em;text-align:center;font:400 clamp(44px,6vw,110px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.04em}.dpw-a h2{color:#d5d8de}
.dpw-ph{position:absolute;top:0;bottom:0;left:calc(var(--s)*100%);width:1.5px;background:#266df1;opacity:calc(1 - var(--s)*var(--s)*var(--s));z-index:3}.dpw-ph span{position:absolute;top:22px;left:-5px;width:11px;height:11px;background:#266df1}
/* black chapter */
.dpk{position:relative;background:#101010;color:#fff}.dpk::after{content:"";position:absolute;left:0;right:0;bottom:0;height:180px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.dpk-i{position:relative;z-index:1;border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(40px,4vw,80px) var(--pad) clamp(96px,8vw,150px)}.dpk .fu-lab{color:#8f9197}
.dpk-h h2{margin:22px 0 0;max-width:12em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.dpk-h>p{margin:20px 0 0;max-width:30em;font-size:clamp(16px,1.12vw,19px);line-height:1.45;color:#a3a5aa}
.dpk-d{--v:clamp(0,var(--p,1)*1.8,1);display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:28px;align-items:center;margin-top:clamp(56px,5vw,96px)}
.dpk-tl{padding:20px;box-shadow:inset 0 0 0 1px #2e2f34}.dpk-tl>p{margin:0 0 14px;font:500 11px/1 "Geist Mono",monospace;color:#8f9197}.dpk-hr{display:flex;justify-content:space-between;margin-left:92px;font:500 10px/1 "Geist Mono",monospace;color:#6b6e75}
.dpk-ln{display:grid;grid-template-columns:92px minmax(0,1fr);align-items:center;height:52px;border-top:1px solid #222327}.dpk-ln>span{font-size:13px;color:#c9cbd0}.dpk-ln>div{position:relative;height:30px}
.dpk-ln i{position:absolute;top:0;bottom:0;left:calc(var(--a)*100%);width:calc((var(--b) - var(--a))*100% - 3px);padding:0 7px;box-sizing:border-box;display:flex;align-items:center;font-style:normal;font-weight:500;font-size:11px;line-height:1;color:#d5d8de;background:#1b1c20;box-shadow:inset 0 0 0 1px #3a3b40;overflow:hidden;white-space:nowrap}
.dpk-tl:last-child .dpk-ln i.run{background:repeating-linear-gradient(-45deg,rgba(229,72,78,.5) 0 1.2px,transparent 1.2px 5px),#1b1c20;box-shadow:inset 0 0 0 1.5px #e5484e}
.dpk-tl:last-child .dpk-ln i.mv{box-shadow:inset 0 0 0 1.5px #7fa8f7;color:#fff;opacity:var(--v);transform:translateX(calc((1 - var(--v))*-14px))}
.dpk-mid{display:flex;flex-direction:column;align-items:center;gap:10px}.dpk-mid i{width:1px;height:44px;background:#3a3b40}.dpk-mid span{font:500 11px/1.3 "Geist Mono",monospace;color:#7fa8f7;text-align:center;max-width:9em}
.dpk-n{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:clamp(56px,5vw,96px);border-top:1px solid var(--dl)}.dpk-n>div{padding:26px 24px 0 0;border-right:1px solid var(--dl)}.dpk-n>div+div{padding-left:24px}.dpk-n>div:last-child{border-right:0}
.dpk-n b{display:block;font-size:clamp(56px,6vw,108px);font-weight:600;letter-spacing:-.05em;line-height:1}.dpk-n>div:last-child b{color:#7fa8f7}.dpk-n p{margin:12px 0 0;font-size:16px;color:#c9cbd0}
.dpk-c{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:clamp(48px,4vw,72px)}.dpk-c div{padding-top:18px;border-top:1px solid #2e2f34}.dpk-c s{display:block;font-size:15px;color:#6b6e75;text-decoration-color:#e5484e}.dpk-c b{display:block;margin-top:8px;font-size:17px;font-weight:500}
.dpk-x{margin:32px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#6b6e75}
/* detail grid */
.dpg{background:#f3f4f6;border-top:1px solid var(--ln)}.dpg-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.dpg-h h2{margin:22px 0 0;max-width:13em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.dpg-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:clamp(56px,5vw,96px)}
.dpg-c{display:flex;flex-direction:column;padding:16px 16px 24px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07)}
.dpg-v{height:230px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:#fafafb;box-shadow:inset 0 0 0 1px #eef0f3;padding:14px;position:relative;overflow:hidden}
.dpg-c h3{margin:20px 6px 0;font-size:18px;font-weight:600;letter-spacing:-.02em}.dpg-c>p{margin:8px 6px 0;font-size:14.5px;line-height:1.45;color:var(--t2)}
.dpg-sk .dpg-v{flex-direction:column;gap:0}.dpg-job,.dpg-cr{width:100%;padding:10px 12px;box-sizing:border-box;background:#fff;box-shadow:inset 0 0 0 1px #dfe1e6;border-radius:6px}.dpg-job span{font:500 10px/1 "Geist Mono",monospace;color:#9a9da3}.dpg-job b,.dpg-cr b{display:block;margin-top:4px;font-size:13px}
.dpg-v p{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 0}.dpg-v p i{font:normal 500 10.5px/1 "Geist Mono",monospace;padding:4px 6px;color:#5d6068;box-shadow:inset 0 0 0 1px #dfe1e6}.dpg-v p i.ok{color:#266df1;box-shadow:inset 0 0 0 1px #266df1}
.dpg-cn{width:1.5px;height:22px;background:#266df1}
.dpg-phn{width:150px;height:208px;padding:10px;box-sizing:border-box;border-radius:20px;background:#fff;box-shadow:inset 0 0 0 1.5px #17181a;font-size:11px}.dpg-pt{margin:4px 0 8px;font:500 9.5px/1 "Geist Mono",monospace;color:#9a9da3;text-align:center}
.dpg-phn>div{display:flex;gap:8px;padding:7px 4px;border-top:1px solid #f0f0f3}.dpg-phn b{font:600 10.5px/1.3 "Geist Mono",monospace;width:32px}.dpg-phn span{font-weight:600;line-height:1.3}.dpg-phn em{display:block;font-style:normal;font-weight:400;color:#8a8d93}
.dpg-phn .up b,.dpg-phn .up em{color:#266df1}.dpg-phn .gone span{text-decoration:line-through;text-decoration-color:#c9ccd3;color:#9a9da3}.dpg-phn .gone em{text-decoration:none}
.dpg-set{width:100%}.dpg-set div{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 4px;border-top:1px solid #eef0f3;font-size:12px}.dpg-set div:first-child{border-top:0}.dpg-set b{font:600 11.5px/1 "Geist Mono",monospace}
.tg{flex:none;width:26px;height:15px;border-radius:9px;background:#dfe1e6;position:relative}.tg::after{content:"";position:absolute;left:2px;top:2px;width:11px;height:11px;border-radius:50%;background:#fff}.tg.on{background:#266df1}.tg.on::after{left:13px}
.dpg-sum{width:100%;padding:12px 14px;box-sizing:border-box;background:#17181a;color:#fff;border-radius:8px;font-size:12px}.dpg-sum p{margin:0 0 8px;font:500 10px/1 "Geist Mono",monospace;color:#8f9197}.dpg-sum div{display:flex;justify-content:space-between;padding:7px 0;border-top:1px solid #2e2f34}.dpg-sum b{font:600 12px/1 "Geist Mono",monospace}.dpg-sum div:nth-child(3) b{color:#7fa8f7}
.dpg-x{margin:24px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#9a9da3}
@media(max-width:860px){.dpk-ln i{font-size:0;padding:0}.dph-t{grid-template-columns:minmax(0,1fr);text-align:left}.dph .cta{grid-column:1;margin-top:0}.dph-in{grid-template-columns:minmax(0,1fr)}.dph-bd{border-right:0;border-bottom:1px solid #ececef}.dph-hd,.dph-ln{grid-template-columns:64px minmax(0,1fr);padding-right:12px}.dph-ln>span{padding-left:10px;font-size:11px}.dpj span{display:none}.dpj b{font-size:10.5px}.dpj{padding:4px 5px}.dph-hd>div span:nth-child(even){display:none}.dph-log p:not(.dph-lt){animation:none;opacity:1}.dph-bar span{display:none}
.dpm-sp{grid-template-columns:minmax(0,1fr)}.dpm-st{order:-1;position:sticky;top:60px;height:auto;z-index:2;padding:8px 0}.dpm-top em,.dpm-top span{display:none}.dpm-tx{padding:2vh 0 10vh}.dpm-s{min-height:42vh}
.dpw{height:70vh}.dpk-d{grid-template-columns:minmax(0,1fr)}.dpk-mid{flex-direction:row}.dpk-mid i{width:40px;height:1px}.dpk-ln{grid-template-columns:72px minmax(0,1fr)}.dpk-hr{margin-left:72px}.dpk-n,.dpk-c{grid-template-columns:minmax(0,1fr)}.dpk-n>div{border-right:0;padding:22px 0;border-bottom:1px solid var(--dl)}.dpk-n>div+div{padding-left:0}
.dpg-g{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){.dpj-run,.dpj-run::after,.dpj-push,.dpj-move,.dph-ph,.dph-log p{animation:none!important}.dph-log p:not(.dph-lt){opacity:1}}

/* job updates */
.juh{background:#fff}.juh-g{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.juh-t{align-self:center;padding:clamp(64px,6vw,120px) var(--pad)}.juh h1{margin:22px 0 0;max-width:9em;font-size:clamp(46px,5vw,88px);line-height:.96;font-weight:600;letter-spacing:-.05em;white-space:normal}
.juh .sub{margin:24px 0 0;max-width:28em;font-size:clamp(16px,1.12vw,20px);line-height:1.45;color:var(--t2)}.juh .cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:30px}
.juh-p{position:relative;display:flex;flex-direction:column;align-items:center;padding:clamp(40px,4vw,72px) 24px clamp(36px,3vw,56px);border-left:1px solid var(--ln);background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
.juh-trk{position:relative;display:flex;justify-content:space-between;width:min(380px,100%);margin-bottom:26px;padding-top:4px}.juh-trk::before{content:"";position:absolute;left:6px;right:6px;top:9px;height:1.5px;background:#dfe1e6}
.juh-fill{position:absolute;left:6px;top:9px;height:1.5px;max-width:calc(100% - 12px);background:#266df1;animation:jfill 16s infinite}
.juh-trk span{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px;font:500 10.5px/1 "Geist Mono",monospace;color:#5d6068;width:12px;white-space:nowrap}.juh-trk span i{width:11px;height:11px;background:#fff;box-shadow:0 0 0 1.5px #c9ccd3}
.juh-ph{width:300px;height:600px;border-radius:40px;background:#fff;box-shadow:0 0 0 1.5px #17181a,0 30px 60px -36px rgba(30,40,110,.35);padding:14px;box-sizing:border-box;display:flex;flex-direction:column}
.juh-top{display:flex;flex-direction:column;align-items:center;gap:3px;padding:14px 0 12px;border-bottom:1px solid #f0f0f3;font-size:13px;font-weight:600}.juh-top em{font:500 10px/1 "Geist Mono",monospace;font-style:normal;color:#9a9da3}
.juh-th{display:flex;flex-direction:column;gap:8px;padding:12px 4px 0}
.jux{opacity:0;animation:16s infinite both}.jux p{display:inline-block;margin:0;max-width:82%;padding:8px 11px;border-radius:15px;font-size:12.5px;line-height:1.35;background:#f0f1f4;color:#17181a}.jux span{display:block;margin-top:3px;font:500 9.5px/1 "Geist Mono",monospace;color:#9a9da3}
.jux.c{text-align:right}.jux.c p{background:#266df1;color:#fff;text-align:left}
.jux3 p{box-shadow:inset 0 0 0 1.5px #f0a001;background:#fff}
.juh-pics{display:flex;gap:6px;opacity:0;animation:16s infinite both}.juh-pics i{width:72px;height:56px;border-radius:8px;background:repeating-linear-gradient(-45deg,rgba(23,24,26,.18) 0 1px,transparent 1px 6px),#f5f6f8;box-shadow:inset 0 0 0 1px #dfe1e6}
.juh-off{position:absolute;left:20px;bottom:64px;display:flex;flex-direction:column;gap:6px;padding:14px 16px;background:#fff;box-shadow:inset 0 0 0 1px #17181a;font-size:12px}.juh-off span{color:#5d6068}.juh-off b{font:600 28px/1 "Geist Mono",monospace;color:#266df1}
.juh-x{margin:20px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#9a9da3}
@keyframes jux1{0%,6%{opacity:0;transform:translateY(8px)}9%,94%{opacity:1;transform:none}100%{opacity:0;transform:none}}@keyframes jux2{0%,18%{opacity:0;transform:translateY(8px)}21%,94%{opacity:1;transform:none}100%{opacity:0;transform:none}}@keyframes jux3{0%,30%{opacity:0;transform:translateY(8px)}33%,94%{opacity:1;transform:none}100%{opacity:0;transform:none}}@keyframes jux4{0%,38%{opacity:0;transform:translateY(8px)}41%,94%{opacity:1;transform:none}100%{opacity:0;transform:none}}@keyframes jux5{0%,50%{opacity:0;transform:translateY(8px)}53%,94%{opacity:1;transform:none}100%{opacity:0;transform:none}}@keyframes jux6{0%,64%{opacity:0;transform:translateY(8px)}67%,94%{opacity:1;transform:none}100%{opacity:0;transform:none}}.jux1{animation-name:jux1}.jux2{animation-name:jux2}.jux3{animation-name:jux3}.jux4{animation-name:jux4}.jux5{animation-name:jux5}.jux6{animation-name:jux6}@keyframes jfill{0%,6%{width:0}9%,18%{width:0}21%,50%{width:33.3%}53%,64%{width:66.6%}67%,94%{width:100%}100%{width:0}}@keyframes jt0{0%,6%{background:#fff;box-shadow:0 0 0 1.5px #c9ccd3}8%,94%{background:#266df1;box-shadow:0 0 0 1.5px #266df1}100%{background:#fff}}.jt0 i{animation:jt0 16s infinite}@keyframes jt1{0%,21%{background:#fff;box-shadow:0 0 0 1.5px #c9ccd3}23%,94%{background:#266df1;box-shadow:0 0 0 1.5px #266df1}100%{background:#fff}}.jt1 i{animation:jt1 16s infinite}@keyframes jt2{0%,53%{background:#fff;box-shadow:0 0 0 1.5px #c9ccd3}55%,94%{background:#266df1;box-shadow:0 0 0 1.5px #266df1}100%{background:#fff}}.jt2 i{animation:jt2 16s infinite}@keyframes jt3{0%,67%{background:#fff;box-shadow:0 0 0 1.5px #c9ccd3}69%,94%{background:#266df1;box-shadow:0 0 0 1.5px #266df1}100%{background:#fff}}.jt3 i{animation:jt3 16s infinite}
/* one tap */
.jut{border-top:1px solid var(--ln);background:#fff}.jut-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad) 0;background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
.jut-h h2{margin:22px 0 0;max-width:13em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.jut-sp{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(40px,6vw,110px)}
.jut-st{position:sticky;top:14vh;height:72vh;display:flex;align-items:center;justify-content:center}
.jut-ph{width:290px;padding:18px;box-sizing:border-box;border-radius:36px;background:#fff;box-shadow:0 0 0 1.5px #17181a}.jut-pt{margin:6px 0 14px;text-align:center;font:500 10.5px/1 "Geist Mono",monospace;color:#9a9da3}
.jut-job{padding:14px;border-radius:12px;background:#f5f6f8}.jut-job b{display:block;font-size:16px}.jut-job span{display:block;margin-top:4px;font-size:12.5px;color:#5d6068}
.jut-b{margin-top:10px;padding:15px;border-radius:12px;text-align:center;font-size:15px;font-weight:600;box-shadow:inset 0 0 0 1.5px #17181a;color:#17181a;background:#fff}
.jb1{--a:clamp(0,calc((.46 - var(--p,0))*30),1);background:rgba(38,109,241,var(--a));color:color-mix(in srgb,#fff calc(var(--a)*100%),#17181a);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,#266df1 calc(var(--a)*100%),#17181a)}
.jb2{--a:clamp(0,calc((var(--p,0) - .62)*30),1);background:rgba(23,24,26,var(--a));color:color-mix(in srgb,#fff calc(var(--a)*100%),#17181a)}
.jut-out{margin-top:16px;padding-top:12px;border-top:1px solid #f0f0f3}.jut-out p{display:flex;gap:8px;align-items:center;margin:0;padding:5px 0;font-size:12.5px;opacity:clamp(.2,calc(var(--p,0)*4.4 - var(--k)),1)}.jut-out i{width:8px;height:8px;background:#266df1}
.jo0{--k:0}.jo1{--k:1}.jo2{--k:2}.jo3{--k:3}.jo3 i{background:#17181a}
.jut-tx{padding:10vh 0 22vh}.jut-s{min-height:50vh;display:flex;flex-direction:column;justify-content:center;border-top:1px solid var(--ln)}.jut-s span{font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}
.jut-s h3{margin:16px 0 0;font:400 clamp(30px,2.8vw,48px)/1.08 Georgia,"Times New Roman",serif;letter-spacing:-.02em}.jut-s b{display:block;margin-top:12px;font-size:15px;font-weight:600;color:#266df1}.jut-s p{margin:10px 0 0;max-width:24em;font-size:clamp(16px,1.15vw,19px);line-height:1.45;color:var(--t2)}
/* progress-bar transition */
.jub{--v1:clamp(0,calc((var(--p,1) - .42)*3.6),1);--v2:clamp(0,calc((var(--p,1) - .74)*3.9),1);position:relative;height:100vh;min-height:620px;overflow:hidden;background:#fff;border-top:1px solid var(--ln)}
.jub-bar{position:absolute;left:0;top:calc(30% - 3px - var(--v2)*(30% - 3px));width:calc(var(--v1)*100%);height:calc(6px + var(--v2)*(100% - 6px));background:#101010}.jub-bar::after{content:"";position:absolute;right:-6px;top:50%;width:12px;height:12px;margin-top:-6px;background:#266df1;opacity:calc(1 - var(--v2)*4)}

.jub-lab{position:absolute;left:0;right:0;top:calc(30% - 58px);display:flex;justify-content:space-between;padding:0 clamp(20px,6vw,100px);opacity:calc(1 - var(--v2)*3)}
.jub-lab span{display:flex;flex-direction:column;align-items:center;gap:12px;font:500 12px/1 "Geist Mono",monospace;color:#9a9da3}.jub-lab span i{width:11px;height:11px;background:#fff;box-shadow:0 0 0 1.5px #c9ccd3}
.jub-lab span{--on:clamp(0,calc((var(--v1) - var(--k)*.3)*12),1);color:color-mix(in srgb,#17181a calc(var(--on)*100%),#9a9da3)}.jub-lab span i{background:color-mix(in srgb,#266df1 calc(var(--on)*100%),#fff)}
.jub-tx{position:absolute;inset:0;display:flex;align-items:center;opacity:clamp(0,calc((var(--v2) - .55)*3),1)}.jub-tx h2{margin:0 auto;max-width:12em;text-align:center;color:#fff;font:400 clamp(44px,6vw,110px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.04em}
/* afternoon two ways */
.juk{position:relative;background:#101010;color:#fff}.juk::after{content:"";position:absolute;left:0;right:0;bottom:0;height:180px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.juk-i{position:relative;z-index:1;border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(40px,4vw,80px) var(--pad) clamp(96px,8vw,150px)}.juk .fu-lab{color:#8f9197}
.juk-h h2{margin:22px 0 0;max-width:12em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.juk-h>p{margin:20px 0 0;max-width:30em;font-size:clamp(16px,1.12vw,19px);line-height:1.45;color:#a3a5aa}
.juk-d{--v:clamp(0,var(--p,1)*1.6,1);margin-top:clamp(56px,5vw,96px)}
.juk-tl{position:relative;padding:22px 24px 30px;box-shadow:inset 0 0 0 1px #2e2f34}.juk-tl+.juk-tl{margin-top:20px}.juk-tl>p{margin:0;font:500 11px/1 "Geist Mono",monospace;color:#8f9197}.juk-tl.wi>p{color:#7fa8f7}
.juk-ax{position:relative;height:120px;margin:20px 10px 0;border-top:1px solid #3a3b40;top:44px}
.juk-ax>span{position:absolute;top:8px;left:calc(var(--x)*100%);transform:translateX(-50%);font:500 10px/1 "Geist Mono",monospace;color:#6b6e75}
.juk-ev{--o:clamp(0,calc((var(--v) - var(--k)*.15)*4),1);position:absolute;top:-6px;left:calc(var(--x)*100%);opacity:var(--o)}
.juk-ev i{position:absolute;left:-5.5px;top:0;width:11px;height:11px;background:#101010;box-shadow:0 0 0 1.5px #8f9197}
.juk-ev b{position:absolute;left:-2px;bottom:16px;white-space:nowrap;font-size:13px;font-weight:500;color:#c9cbd0}.juk-ev:nth-child(odd) b{bottom:auto;top:38px}
.juk-ev:nth-child(odd)::before{content:"";position:absolute;left:0;top:12px;width:1px;height:24px;background:#3a3b40}.juk-ev:nth-child(even)::before{content:"";position:absolute;left:0;bottom:0;width:1px;height:14px;background:#3a3b40}
.juk-ev.bad i{background:#e5484e;box-shadow:0 0 0 1.5px #e5484e}.juk-ev.bad b{color:#ff8a8e}.juk-ev.good i{background:#266df1;box-shadow:0 0 0 1.5px #266df1}
.juk-ev:last-child b{left:auto;right:-2px}
.juk-n{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:clamp(56px,5vw,96px);border-top:1px solid var(--dl)}.juk-n>div{padding:26px 24px 0 0;border-right:1px solid var(--dl)}.juk-n>div+div{padding-left:24px}.juk-n>div:last-child{border-right:0}
.juk-n b{display:inline-block;font-size:clamp(56px,6vw,108px);font-weight:600;letter-spacing:-.05em;line-height:1}.juk-n s{margin-left:18px;font-size:clamp(56px,6vw,108px);font-weight:600;letter-spacing:-.05em;line-height:1;text-decoration:none;color:#7fa8f7}
.juk-n>div:first-child b{color:#5d6068;text-decoration:line-through;text-decoration-color:#e5484e;text-decoration-thickness:3px}.juk-n>div:last-child b{color:#7fa8f7}.juk-n p{margin:12px 0 0;font-size:16px;color:#c9cbd0}
.juk-c{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:clamp(48px,4vw,72px)}.juk-c div{padding-top:18px;border-top:1px solid #2e2f34}.juk-c s{display:block;font-size:15px;color:#6b6e75;text-decoration-color:#e5484e}.juk-c b{display:block;margin-top:8px;font-size:17px;font-weight:500}
.juk-x{margin:32px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#6b6e75}
/* six messages */
.jug{background:#f3f4f6;border-top:1px solid var(--ln)}.jug-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.jug-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.jug-h .fu-lab{grid-column:1/-1}.jug-h h2{margin:0;max-width:13em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.jug-h>p{margin:0;max-width:24em;font-size:clamp(16px,1.12vw,19px);line-height:1.45;color:var(--t2)}
.jug-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:clamp(56px,5vw,96px)}
.jug-c{padding:16px 16px 24px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07)}
.jug-v{height:170px;display:flex;flex-direction:column;justify-content:center;gap:8px;padding:18px;border-radius:8px;background:#fafafb;box-shadow:inset 0 0 0 1px #eef0f3}
.jug-b p{display:inline-block;margin:0;max-width:85%;padding:10px 13px;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 1px #dfe1e6;font-size:13.5px;line-height:1.4}
.jug-c:nth-child(2) .jug-b p{box-shadow:inset 0 0 0 1.5px #f0a001}.jug-c:nth-child(6) .jug-b p{box-shadow:inset 0 0 0 1.5px #266df1}
.jug-pics{display:flex;gap:6px}.jug-pics i{width:64px;height:46px;border-radius:7px;background:repeating-linear-gradient(-45deg,rgba(23,24,26,.18) 0 1px,transparent 1px 6px),#f5f6f8;box-shadow:inset 0 0 0 1px #dfe1e6}
.jug-c h3{margin:20px 6px 0;font-size:18px;font-weight:600;letter-spacing:-.02em}.jug-c>p{margin:6px 6px 0;font:500 11.5px/1.4 "Geist Mono",monospace;color:#8a8d93}
.jug-x{margin:24px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#9a9da3}
@media(max-width:860px){.juh-g,.jut-sp,.jug-h{grid-template-columns:minmax(0,1fr)}.juh-p{border-left:0;border-top:1px solid var(--ln)}.juh-ph{width:270px;height:500px}.juh-off{position:static;margin-top:18px;flex-direction:row;align-items:center;gap:14px}.juh-off b{font-size:20px}
.jut-st{order:-1;position:sticky;top:58px;height:auto;z-index:2;padding:8px 0;background:transparent}.jut-ph{width:100%;max-width:330px;padding:10px 12px;border-radius:18px;display:grid;grid-template-columns:1fr 1fr;gap:8px}.jut-pt,.jut-job,.jut-out{display:none}.jut-b{margin-top:0;padding:11px;font-size:13px}.jut-tx{padding:4vh 0 10vh}.jut-s{min-height:44vh}
.jub{height:80vh;min-height:520px}.jub-lab{padding:0 14px}.jub-lab span{font-size:10px}
.juk-ax{height:auto;top:0;border-top:0;border-left:1px solid #3a3b40;margin:16px 0 0 6px;padding:4px 0 0}.juk-ax>span{display:none}.juk-ev{position:relative;left:0;top:0;padding:8px 0 8px 18px}.juk-ev i{left:-6px;top:12px}.juk-ev b,.juk-ev:nth-child(odd) b,.juk-ev:last-child b{position:static;white-space:normal}.juk-ev::before{display:none}
.juk-n,.juk-c,.jug-g{grid-template-columns:minmax(0,1fr)}.juk-n>div{border-right:0;padding:22px 0;border-bottom:1px solid var(--dl)}.juk-n>div+div{padding-left:0}}
@media(prefers-reduced-motion:reduce){.jux,.juh-pics,.juh-fill,.juh-trk span i{animation:none!important;opacity:1}}

@keyframes jbo{0%,16%{background:#fff;color:#17181a;box-shadow:inset 0 0 0 1.5px #17181a}18%{background:#266df1;color:#fff;box-shadow:inset 0 0 0 1.5px #266df1}21%,94%{background:#eef3fe;color:#266df1;box-shadow:inset 0 0 0 1.5px #266df1}100%{background:#fff;color:#17181a}}@keyframes jbd{0%,62%{background:#fff;color:#17181a;box-shadow:inset 0 0 0 1.5px #17181a}64%{background:#17181a;color:#fff}67%,94%{background:#f3f4f6;color:#17181a;box-shadow:inset 0 0 0 1.5px #17181a}100%{background:#fff}}@keyframes jboe{0%,20%{opacity:0}22%,94%{opacity:1}100%{opacity:0}}@keyframes jbde{0%,66%{opacity:0}68%,94%{opacity:1}100%{opacity:0}}@keyframes jw1{0%{left:0;opacity:0}17%{left:0;opacity:0}17.3%{left:0;opacity:1}20%{left:100%;opacity:1}20.3%{left:100%;opacity:0}63%{left:0;opacity:0}63.3%{left:0;opacity:1}66%{left:100%;opacity:1}66.3%{left:100%;opacity:0}100%{left:100%;opacity:0}}@keyframes jw2{0%{left:0;opacity:0}6%{left:0;opacity:0}6.3%{left:0;opacity:1}9%{left:100%;opacity:1}9.3%{left:100%;opacity:0}18%{left:0;opacity:0}18.3%{left:0;opacity:1}21%{left:100%;opacity:1}21.3%{left:100%;opacity:0}30%{left:0;opacity:0}30.3%{left:0;opacity:1}33%{left:100%;opacity:1}33.3%{left:100%;opacity:0}50%{left:0;opacity:0}50.3%{left:0;opacity:1}53%{left:100%;opacity:1}53.3%{left:100%;opacity:0}64%{left:0;opacity:0}64.3%{left:0;opacity:1}67%{left:100%;opacity:1}67.3%{left:100%;opacity:0}100%{left:100%;opacity:0}}/* job updates v2: three synced windows */
.juh-t{display:block;text-align:center;padding:clamp(80px,7.5vw,130px) var(--pad) clamp(40px,3.6vw,64px);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}.juh-t .fu-lab{display:inline-block}
.juh h1{margin:22px auto 0;max-width:12em}.juh .sub{margin:24px auto 0;max-width:34em}.juh .cta{justify-content:center}
.juh-p{display:block;border-left:1px solid var(--ln);border-right:1px solid var(--ln);border-top:1px solid var(--ln);padding:clamp(40px,4vw,64px) 24px 32px}
.juh-row{display:flex;justify-content:center;align-items:flex-start}.juh-a,.juh-o{padding-top:64px}.juh-wire{margin-top:200px}.juh-col{display:flex;flex-direction:column;align-items:center}
.juh-cap{margin:0 0 14px;font:500 10.5px/1 "Geist Mono",monospace;color:#8a8d93}
.juh-c .juh-ph{width:280px;height:572px}
.juh-tp{width:206px;padding:14px;box-sizing:border-box;border-radius:30px;background:#fff;box-shadow:0 0 0 1.5px #17181a,0 30px 60px -40px rgba(30,40,110,.35)}
.juh-tpt{margin:6px 0 10px;text-align:center;font:500 10px/1 "Geist Mono",monospace;color:#9a9da3}.juh-tj{padding:12px;border-radius:12px;background:#f5f6f8}.juh-tj b{display:block;font-size:14px}.juh-tj span{display:block;margin-top:3px;font-size:11.5px;color:#5d6068}
.juh-btn{position:relative;margin-top:9px;padding:13px;border-radius:11px;text-align:center;font-size:13.5px;font-weight:600;background:#fff;box-shadow:inset 0 0 0 1.5px #17181a}
.juh-btn em{position:absolute;right:12px;top:50%;transform:translateY(-50%);font:500 10px/1 "Geist Mono",monospace;font-style:normal;opacity:0}
.jbo{animation:jbo 16s infinite}.jbo em{animation:jboe 16s infinite}.jbd{animation:jbd 16s infinite}.jbd em{animation:jbde 16s infinite}
.juh-tn{margin:12px 0 2px;text-align:center;font:500 10px/1.3 "Geist Mono",monospace;color:#9a9da3}
.juh-wire{position:relative;flex:none;width:clamp(36px,5vw,84px);height:1.5px;background:repeating-linear-gradient(90deg,#c9ccd3 0 4px,transparent 4px 8px)}
.juh-wire u{position:absolute;top:-4px;left:0;width:9.5px;height:9.5px;margin-left:-5px;background:#266df1;opacity:0}.jw1 u{animation:jw1 16s linear infinite}.jw2 u{animation:jw2 16s linear infinite}
.juh-ow{width:330px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.1),0 30px 60px -40px rgba(30,40,110,.35);overflow:hidden}
.juh-obar{display:flex;align-items:center;gap:8px;height:42px;padding:0 14px;border-bottom:1px solid #ececef;font-size:12.5px}.juh-obar .mk{width:14px;height:14px}.juh-obar span{color:#8a8d93}
.juh-ol{padding:6px 14px}.juh-oi{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;padding:10px 0;border-bottom:1px solid #f0f0f3;opacity:0;animation:16s infinite both}
.juh-oi span{grid-row:1/3;font:500 10px/1.5 "Geist Mono",monospace;color:#9a9da3;width:70px}.juh-oi b{font-size:12.5px;font-weight:600}.juh-oi em{font-style:normal;font-size:11.5px;color:#266df1}
.juh-oi.jo1{animation-name:jux1}.juh-oi.jo2{animation-name:jux2}.juh-oi.jo3{animation-name:jux3}.juh-oi.jo5{animation-name:jux5}.juh-oi.jo6{animation-name:jux6}
.juh-os{padding:12px 14px 14px;border-top:1.5px solid #17181a}.juh-os div{display:flex;justify-content:space-between;padding:4px 0;font-size:12.5px}.juh-os span{color:#5d6068}.juh-os b{font:600 14px/1 "Geist Mono",monospace;color:#266df1}
.juh-x{text-align:center}
/* one tap v2: live map */
.jut-card{width:100%;max-width:560px;position:relative;background:#fff;box-shadow:inset 0 0 0 1px #17181a}
.jut-top{display:flex;gap:12px;align-items:center;padding:13px 16px;border-bottom:1px solid #17181a;font-size:14px}.jut-top span{color:#8a8d93}.jut-top em{margin-left:auto;font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;color:#9a9da3}
.jut-card svg{display:block;width:100%;height:auto}.jut-gr path{stroke:#eef0f3;stroke-width:1}
.jut-rt{fill:none;stroke:#c9ccd3;stroke-width:1.5;stroke-dasharray:5 5}.jut-rd{fill:none;stroke:#266df1;stroke-width:2.5;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--p,0)*1.15)}
.jut-home{fill:#17181a}.jut-vr{fill:#266df1;stroke:rgba(38,109,241,.22);stroke-width:8;paint-order:stroke}
@property --eta{syntax:"<integer>";inherits:true;initial-value:20}
.jut-ft{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 16px;border-top:1px solid #17181a}.jut-ft span{display:block;font:500 10.5px/1 "Geist Mono",monospace;color:#9a9da3}
.jut-eta{--eta:calc(20 - 20*min(var(--p,0)*1.15,1));counter-reset:eta var(--eta);display:block;margin-top:6px;font-size:18px;font-weight:600;letter-spacing:-.02em}
.jut-bt{display:flex;gap:6px}.jut-bt i{font-style:normal;font-size:12.5px;font-weight:600;padding:9px 12px;border-radius:9px;box-shadow:inset 0 0 0 1.5px #17181a}
.jut-out{display:grid;grid-template-columns:1fr 1fr;gap:0 16px;margin:0;padding:12px 16px 14px;border-top:1px solid #eef0f3}
/* black: bigger timelines */
.juk-tl{padding:26px 30px 38px}.juk-tl>p{font-size:12px}.juk-ax{height:150px;top:56px;margin-top:24px}.juk-ax>span{font-size:11px}.juk-ev i{width:13px;height:13px;left:-6.5px;top:-1px}.juk-ev b{font-size:15px}
@media(max-width:860px){.juh-row{flex-direction:column;align-items:center}.juh-o{padding-top:0}.juh-a,.juh-wire{display:none}.juh-c .juh-ph{width:270px;height:560px}.juh-o{margin-top:24px;width:100%}.juh-ow{width:100%}.juh-p{padding:32px 16px 24px}
.jut-card{max-width:none}.jut-out{display:none}.jut-top em,.jut-top span{display:none}.jut-ft{padding:10px 12px}.jut-eta{font-size:15px}.jut-bt i{padding:7px 9px;font-size:11.5px}.juk-ax{height:auto;top:0}}
/* one tap v3: isometric neighbourhood */
.jut-sp{grid-template-columns:minmax(0,1.45fr) minmax(0,.55fr)}
.jut-st{top:10vh;height:80vh}
.jut-scene{width:100%;background:#fff;box-shadow:inset 0 0 0 1px #17181a}
.jut-map{position:relative}.jut-map svg{display:block;width:100%;height:auto}
.ig{fill:#fafafb;stroke:#17181a;stroke-width:1}.is{stroke:#eceef2;stroke-width:13;stroke-linecap:square}
.ib{stroke:#17181a;stroke-width:.9;stroke-linejoin:round}.ib.t{fill:#fff}.ib.l{fill:#f3f4f6}.ib.r{fill:#e6e8ec}
.ih{stroke:#266df1;stroke-width:1.4;stroke-linejoin:round}.ih.t{fill:#eef3fe}.ih.l{fill:#dfe8fd}.ih.r{fill:#cfdcfd}
.id{stroke:#17181a;stroke-width:1;stroke-linejoin:round}.id.t{fill:#5d6068}.id.l{fill:#2a2b30}.id.r{fill:#17181a}
.irt{fill:none;stroke:#9a9da3;stroke-width:1.5;stroke-dasharray:4 5}.ird{fill:none;stroke:#266df1;stroke-width:3;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:calc(1 - min(max((var(--p,0) - .04)*1.45,0),1))}
.ivn path{fill:#266df1;stroke:#fff;stroke-width:1.5;stroke-linejoin:round}.ivn .ivt{fill:#1b4fb5}.ird{stroke-width:3.5}.jut-lb{position:absolute;transform:translateX(-50%);font:500 11px/1 "Geist Mono",monospace;color:#5d6068;padding:4px 6px;background:#fff;box-shadow:inset 0 0 0 1px #dfe1e6;white-space:nowrap}.jut-lh{color:#266df1;box-shadow:inset 0 0 0 1px #266df1}
.jut-msg{position:absolute;width:210px;margin-left:-105px;transform:translateY(calc(-100% + (1 - var(--o))*10px));padding:9px 11px;border-radius:11px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.12),0 14px 28px -16px rgba(30,40,110,.35);opacity:var(--o);font-size:12px;line-height:1.35}
.jut-msg span{display:block;margin-bottom:3px;font:500 9.5px/1 "Geist Mono",monospace;color:#9a9da3}.jut-msg p{margin:0}
.jut-msg::after{content:"";position:absolute;left:50%;bottom:-7px;width:1px;height:7px;background:#17181a;opacity:.4}
.jc1{--o:calc(clamp(0,calc((var(--p,0) - .06)*14),1)*clamp(0,calc((.4 - var(--p,0))*14),1))}
.jc2{--o:calc(clamp(0,calc((var(--p,0) - .4)*14),1)*clamp(0,calc((.66 - var(--p,0))*14),1));box-shadow:inset 0 0 0 1.5px #f0a001,0 14px 28px -16px rgba(30,40,110,.35)}
.jc3{--o:calc(clamp(0,calc((var(--p,0) - .7)*14),1)*clamp(0,calc((.86 - var(--p,0))*14),1))}
.jc4{--o:clamp(0,calc((var(--p,0) - .88)*14),1);box-shadow:inset 0 0 0 1.5px #266df1,0 14px 28px -16px rgba(30,40,110,.35)}
.jut-msg u{display:flex;gap:5px;margin-top:7px}.jut-msg u i{width:52px;height:36px;border-radius:6px;background:repeating-linear-gradient(-45deg,rgba(23,24,26,.18) 0 1px,transparent 1px 6px),#f5f6f8;box-shadow:inset 0 0 0 1px #dfe1e6}
.jut-tx{padding:12vh 0 26vh}.jut-s{min-height:58vh}
@media(max-width:860px){.jut-sp{grid-template-columns:minmax(0,1fr)}.jut-msg{left:50%!important;top:30%!important}.jut-msg.jc4{top:47%!important}.jut-lb{font-size:9px;padding:3px 4px}.jut-lh{transform:translateX(-88%)}.jut-st{top:56px;height:auto}.jut-msg{width:150px;margin-left:-75px;font-size:10.5px;padding:6px 8px}.jut-msg span{display:none}.jut-msg u i{width:34px;height:24px}.jut-s{min-height:46vh}}
/* job updates full pass */
.jus-sg{max-width:900px;margin:56px auto 0;text-align:left;border-top:1px solid var(--ln);opacity:clamp(0,calc(var(--p,1)*2.4 - 1.2),1)}.jus-sg>p{margin:20px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}
.jus-sg ul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;list-style:none;margin:18px 0 0;padding:0}.jus-sg li{display:flex;gap:12px;align-items:baseline;font-size:16px;line-height:1.4}.jus-sg li i{flex:none;width:9px;height:9px;background:#e5484e;transform:translateY(-1px)}
/* clock */
.juc{position:relative;background:#101010;color:#fff}.juc::after{content:"";position:absolute;left:0;right:0;bottom:0;height:180px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.juc-i{position:relative;z-index:1;border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(40px,4vw,80px) var(--pad) clamp(96px,8vw,150px)}.juc .fu-lab{color:#8f9197}
.juc-h h2{margin:22px 0 0;max-width:12em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.juc-h>p{margin:20px 0 0;max-width:30em;font-size:clamp(16px,1.12vw,19px);line-height:1.45;color:#a3a5aa}
.juc-g{--v:clamp(0,calc((var(--p,1) - .45)*1.9),1);display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:clamp(40px,6vw,110px);align-items:center;margin-top:clamp(56px,5vw,96px)}
.juc-ck{position:relative;max-width:600px}.juc-ck svg{display:block;width:100%;height:auto;overflow:visible}
.ck-o{fill:none;stroke:#3a3b40;stroke-width:1}.ck-r1{fill:none;stroke:#2e2f34;stroke-width:1;stroke-dasharray:3 5}.ck-r2{fill:none;stroke:#2e2f34;stroke-width:1}
.ck-t{stroke:#8f9197;stroke-width:1.5}.ck-m{stroke:#3a3b40;stroke-width:1}.ck-h{fill:#8f9197;font:500 13px "Geist Mono",monospace;text-anchor:middle}
.ck-win{fill:none;stroke:#2e2f34;stroke-width:22}
.ck-arc{fill:none;stroke:#266df1;stroke-width:2.5;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--v))}
.ck-bad{fill:#e5484e;opacity:calc(1 - var(--v)*.85)}
.ck-good{fill:#101010;stroke:#7fa8f7;stroke-width:1.5;opacity:clamp(0,calc((var(--v) - var(--k)*.16)*5),1)}
.juc-mid{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;pointer-events:none}.juc-mid span{grid-row:2;margin-top:14px;font:500 11px/1 "Geist Mono",monospace;color:#8f9197}
.juc-mid b{grid-row:1;grid-column:1;font-size:clamp(64px,7vw,120px);font-weight:600;letter-spacing:-.05em;line-height:1}
.juc-a{color:#e5484e;opacity:calc(1 - var(--v)*1.4)}.juc-b{color:#7fa8f7;opacity:calc(var(--v)*1.4 - .4)}
.juc-k{padding:20px 0;border-top:1px solid var(--dl)}.juc-k>p{display:flex;gap:10px;align-items:center;margin:0;font:500 11px/1 "Geist Mono",monospace;color:#c9cbd0}.juc-k>p i{width:11px;height:11px}
.juc-k.wo>p i{background:#e5484e}.juc-k.wi>p i{box-shadow:inset 0 0 0 1.5px #7fa8f7}
.juc-k ul{list-style:none;margin:12px 0 0;padding:0}.juc-k li{display:grid;grid-template-columns:82px 1fr;padding:6px 0;font-size:15px;color:#d5d8de}.juc-k li span{font:500 11px/1.6 "Geist Mono",monospace;color:#6b6e75}
.juc-k.wo{opacity:calc(1 - var(--v)*.6)}.juc-k.wo li{text-decoration:line-through;text-decoration-color:rgba(229,72,78,calc(var(--v)))}
.juc-c{display:grid;gap:14px;margin-top:10px;padding-top:20px;border-top:1px solid var(--dl)}.juc-c s{display:block;font-size:14px;color:#6b6e75;text-decoration-color:#e5484e}.juc-c b{display:block;margin-top:4px;font-size:16px;font-weight:500}
.juc-x{margin:32px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#6b6e75}
/* the day, sideways */
.jud{background:#f3f4f6;border-top:1px solid var(--ln)}.jud-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.jud-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.jud-h .fu-lab{grid-column:1/-1}.jud-h h2{margin:0;max-width:12em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.jud-h>p{margin:0;max-width:26em;font-size:clamp(16px,1.12vw,19px);line-height:1.45;color:var(--t2)}
.jud-r{position:relative;margin-top:clamp(56px,5vw,96px)}.jud-ln{position:absolute;left:50%;top:0;bottom:0;width:1.5px;margin-left:-.75px;background:#c9ccd3}
.jud-row{--v:clamp(0,calc((var(--p,1) - var(--k)*.075)*4),1);position:relative;display:grid;grid-template-columns:minmax(0,1fr) 60px minmax(0,1fr);align-items:center;padding:22px 0;opacity:calc(.2 + var(--v)*.8)}
.jud-a{text-align:right}.jud-a span{font:500 11px/1 "Geist Mono",monospace;color:#9a9da3}.jud-a b{display:block;margin-top:8px;font-size:clamp(18px,1.4vw,22px);font-weight:600;letter-spacing:-.02em}.jud-a p{margin:6px 0 0 auto;max-width:24em;font-size:15px;line-height:1.45;color:var(--t2)}
.jud-n{justify-self:center;width:13px;height:13px;background:#fff;box-shadow:0 0 0 1.5px #17181a;position:relative;z-index:1}.jud-row:nth-child(2) .jud-n{background:#f0a001;box-shadow:0 0 0 1.5px #f0a001}.jud-row:last-child .jud-n{background:#266df1;box-shadow:0 0 0 1.5px #266df1}
.jud-m{position:relative;transform:translateX(calc((1 - var(--v))*14px))}.jud-m>p{display:inline-block;margin:0;max-width:26em;padding:12px 15px;border-radius:16px 16px 16px 4px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.1),0 12px 24px -18px rgba(30,40,110,.35);font-size:14.5px;line-height:1.4}
.jud-row:nth-child(2) .jud-m>p{box-shadow:inset 0 0 0 1.5px #f0a001}.jud-row:last-child .jud-m>p{box-shadow:inset 0 0 0 1.5px #266df1}
.jud-m u{display:flex;gap:6px;margin-top:8px}.jud-m u i{width:72px;height:50px;border-radius:8px;background:repeating-linear-gradient(-45deg,rgba(23,24,26,.18) 0 1px,transparent 1px 6px),#fff;box-shadow:inset 0 0 0 1px #dfe1e6}
.jud-x{margin:28px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#9a9da3}
/* settings + setup */
.jse{border-top:1px solid var(--ln);background:#fff}.jse-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad);background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
.jse-h h2{margin:22px 0 0;max-width:12em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.jse-g{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:clamp(32px,5vw,96px);margin-top:clamp(56px,5vw,96px);align-items:start}
.jse-win{border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.1),0 30px 60px -36px rgba(30,40,110,.3);overflow:hidden}
.jse-bar{display:flex;align-items:center;gap:8px;height:46px;padding:0 18px;border-bottom:1px solid #ececef;font-size:13.5px}.jse-bar .mk{width:15px;height:15px}.jse-bar span{color:#8a8d93}
.jse-row{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:16px;align-items:center;padding:18px 20px;border-bottom:1px solid #f0f0f3;font-size:14.5px}.jse-row>span{font-weight:500}
.jse-row>div{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
.jse-row .jch{font:500 11px/1 "Geist Mono",monospace;padding:6px 8px;color:#5d6068;box-shadow:inset 0 0 0 1px #dfe1e6}.jse-row .jch.on{color:#266df1;box-shadow:inset 0 0 0 1px #266df1;background:#eef3fe}
.jse-row .jed{font-size:13px;color:#5d6068;padding:7px 10px;border-radius:8px;background:#f5f6f8}
.jse-row .jdd{font-size:13px;padding:7px 28px 7px 10px;border-radius:8px;box-shadow:inset 0 0 0 1px #dfe1e6;background:#fff linear-gradient(45deg,transparent 50%,#5d6068 50%) right 12px center/6px 6px no-repeat;position:relative}
.jse-nt{margin:0;padding:16px 20px;font:500 11px/1.5 "Geist Mono",monospace;color:#8a8d93;background:#fafafb}
.jse-path{position:relative;margin-top:22px;padding-left:28px}.jse-pl{position:absolute;left:5px;top:8px;bottom:8px;width:1.5px;background:#17181a}
.jse-path div{position:relative;padding:0 0 22px}.jse-path div::before{content:"";position:absolute;left:-28px;top:3px;width:11px;height:11px;background:#fff;box-shadow:0 0 0 1.5px #17181a}.jse-path div:last-child::before{background:#266df1;box-shadow:0 0 0 1.5px #266df1}
.jse-path b{display:block;font-size:16px;font-weight:600}.jse-path span{display:block;margin-top:4px;font:500 11px/1.4 "Geist Mono",monospace;color:#8a8d93}
.jse-two{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:12px;padding-top:22px;border-top:1px solid var(--ln)}.jse-two p{margin:0;font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.jse-two ul{list-style:none;margin:12px 0 0;padding:0}.jse-two li{padding:8px 0;border-bottom:1px solid var(--ln);font-size:14.5px}
/* questions */
.juq2{border-top:1px solid var(--ln);background:#fff}.juq-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}.juq-i h2{margin:0;font:400 clamp(44px,5vw,92px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.04em}
.juq-g{display:grid;grid-template-columns:1fr 1fr;gap:clamp(32px,5vw,96px);margin-top:clamp(48px,4vw,80px)}.juq-b .fu-lab{margin-bottom:20px}
.juq-b details{border-top:1px solid var(--ln)}.juq-b details:last-child{border-bottom:1px solid var(--ln)}
.juq-b summary{display:grid;grid-template-columns:34px 1fr 14px;gap:10px;align-items:center;padding:19px 0;cursor:pointer;list-style:none;font-size:clamp(16px,1.15vw,19px);font-weight:500;letter-spacing:-.01em}.juq-b summary::-webkit-details-marker{display:none}
.juq-b summary span{font:500 11px/1 "Geist Mono",monospace;color:#266df1}.juq-b summary i{position:relative;width:12px;height:12px}.juq-b summary i::before,.juq-b summary i::after{content:"";position:absolute;left:0;right:0;top:5.5px;height:1.5px;background:#17181a}.juq-b summary i::after{transform:rotate(90deg);transition:transform .25s}
.juq-b details[open] summary i::after{transform:rotate(0)}.juq-b details p{margin:0 0 20px 44px;max-width:32em;font-size:15.5px;line-height:1.5;color:var(--t2)}.juq-b summary:focus-visible{outline:2px solid #266df1;outline-offset:4px}
@media(max-width:860px){.jus-sg ul,.juc-g,.jud-h,.jse-g,.jse-two,.juq-g{grid-template-columns:minmax(0,1fr)}
.jud-ln{left:6px}.jud-row{grid-template-columns:minmax(0,1fr);padding:16px 0 16px 30px}.jud-n{position:absolute;left:0;top:22px}.jud-a{text-align:left}.jud-a p{margin-left:0}.jud-m{margin-top:10px}
.jse-row{grid-template-columns:minmax(0,1fr)}.jse-row>div{justify-content:flex-start}}

/* the afternoon, split */
.jcs{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(40px,6vw,110px);margin-top:clamp(40px,4vw,72px)}
.jcs-st{position:sticky;top:9vh;height:82vh;display:flex;flex-direction:column;justify-content:center;align-items:center}
.jcs-ck{position:relative;width:min(560px,100%)}.jcs-ck svg{display:block;width:100%;height:auto;overflow:visible}
.jcs .ck-hand{transform-box:view-box;transform-origin:300px 300px;transition:transform .8s cubic-bezier(.2,.7,.2,1)}.jcs .ck-hand path{stroke:#fff;stroke-width:2.5;stroke-linecap:square}.jcs .ck-hand rect{fill:#fff}
.jcs .ck-bad{opacity:calc(clamp(0,calc((var(--s,-1) - var(--k) + .45)*4),1)*(1 - clamp(0,calc((var(--s,-1) - 2.6)*3),1)*.82))}
.jcs .ck-good{opacity:clamp(0,calc((var(--s,-1) - var(--k) + .45)*4),1)}
.jcs .ck-arc{stroke-dashoffset:1;transition:stroke-dashoffset .7s cubic-bezier(.2,.7,.2,1)}
.jcs .ck-win{stroke:color-mix(in srgb,#266df1 calc(clamp(0,calc((var(--s,-1) - 3.6)*3),1)*28%),#24252a)}
.jcs-mid{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;pointer-events:none;text-align:center}
.jcs-mid b{display:block;font-weight:600;letter-spacing:-.05em;line-height:1;transition:font-size .5s,color .5s,opacity .5s}.jcs-mid span{display:block;margin-top:8px;font:500 10.5px/1 "Geist Mono",monospace;color:#8f9197}
.jcs-c b{font-size:clamp(72px,7vw,124px);color:#e5484e}.jcs-u{opacity:.35}.jcs-u b{font-size:28px;color:#7fa8f7}
.jcs-on .jcs-c{opacity:.5}.jcs-on .jcs-c b{font-size:28px;color:#8f9197}.jcs-on .jcs-u{opacity:1}.jcs-on .jcs-u b{font-size:clamp(72px,7vw,124px)}
.jcs-on .jcs-mid{grid-auto-flow:row}.jcs-on .jcs-u{order:-1}
.jcs-now{display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:22px;min-height:52px}.jcs-tm{font:500 12px/1 "Geist Mono",monospace;color:#8f9197}.jcs-lb{font-size:17px;font-weight:500;color:#fff}
.jcs-tx{padding:24vh 0 30vh}
.jcs-s{--d:max(calc(var(--s,-1) - var(--k)),calc(var(--k) - var(--s,-1)));min-height:62vh;display:flex;flex-direction:column;justify-content:center;opacity:clamp(.18,calc(1.35 - var(--d)*1.15),1);transition:opacity .2s}
.jcs-tag{align-self:flex-start;margin-bottom:26px;padding:6px 9px;font:500 11px/1 "Geist Mono",monospace;color:#fff;background:#e5484e}.jcs-s.jrw .jcs-tag,.jcs-end .jcs-tag{background:#266df1}
.jcs-time{font:500 12px/1 "Geist Mono",monospace;color:#8f9197}.jcs-s.jwo .jcs-time{color:#ff8a8e}.jcs-s.jwi .jcs-time{color:#7fa8f7}.jcs-s>p{font-family:inherit}
.jcs-s h3{margin:14px 0 0;font:400 clamp(32px,3vw,54px)/1.05 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.jcs-s>p{margin:14px 0 0;max-width:26em;font-size:clamp(16px,1.15vw,19px);line-height:1.5;color:#a3a5aa}
.jcs-msg{margin-top:20px}.jcs-msg>p{display:inline-block;margin:0;max-width:24em;padding:12px 15px;border-radius:16px 16px 16px 4px;background:#1b1c20;box-shadow:inset 0 0 0 1px #3a3b40;font-size:15px;line-height:1.4;color:#fff}
.jcs-s:nth-child(7) .jcs-msg>p{box-shadow:inset 0 0 0 1.5px #f0a001}.jcs-s:nth-child(9) .jcs-msg>p{box-shadow:inset 0 0 0 1.5px #266df1}
.jcs-msg u{display:flex;gap:6px;margin-top:8px}.jcs-msg u i{width:76px;height:52px;border-radius:8px;background:repeating-linear-gradient(-45deg,rgba(255,255,255,.14) 0 1px,transparent 1px 6px),#1b1c20;box-shadow:inset 0 0 0 1px #3a3b40}
.jcs-end{opacity:1;min-height:70vh}.jcs-cmp{display:grid;gap:16px;margin-top:22px}.jcs-cmp div{padding-top:16px;border-top:1px solid var(--dl)}.jcs-cmp s{display:block;font-size:15px;color:#6b6e75;text-decoration-color:#e5484e}.jcs-cmp b{display:block;margin-top:6px;font-size:18px;font-weight:500}
@media(max-width:860px){.jcs{grid-template-columns:minmax(0,1fr)}.jcs-st{top:54px;height:auto;z-index:2;padding:10px 0 12px;background:#101010;border-bottom:1px solid var(--dl)}.jcs-ck{width:min(250px,64vw)}.ck-h{font-size:16px}.jcs-now{margin-top:8px;min-height:0}.jcs-lb{font-size:14px}
.jcs-c b,.jcs-on .jcs-u b{font-size:46px}.jcs-u b,.jcs-on .jcs-c b{font-size:16px}.jcs-mid{gap:8px}.jcs-mid span{font-size:8.5px;margin-top:4px}.jcs-tx{padding:6vh 0 20vh}.jcs-s{min-height:56vh}.jcs-s h3{font-size:30px}}
/* afternoon, Attio-simple */
.cz-d1,.cz-d2,.cz-d3{fill:none;stroke-linecap:round}.cz-d1{stroke:#5a5c62;stroke-width:1.6;stroke-dasharray:0 7}.cz-d2{stroke:#3a3b40;stroke-width:1.4;stroke-dasharray:0 6}.cz-d3{stroke:#2e2f34;stroke-width:1.2;stroke-dasharray:0 5}
.cz-l{fill:none;stroke:#2e2f34;stroke-width:1}.cz-t{stroke:#6b6e75;stroke-width:1}.cz-h{fill:#5d6068;font:500 11px "Geist Mono",monospace;text-anchor:middle}
.cz-arc{fill:none;stroke:#fff;stroke-width:1.5;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .8s cubic-bezier(.2,.7,.2,1)}
.cz-hand{transform-box:view-box;transform-origin:300px 300px;transition:transform .9s cubic-bezier(.2,.7,.2,1)}.cz-hand path{stroke:#8f9197;stroke-width:1.2;stroke-dasharray:2 4}.cz-hand rect{fill:#fff}
.cz-n{opacity:clamp(0,calc((var(--s,-1) - var(--k) + .45)*4),1)}.cz-n rect{fill:#101010;stroke:#c9cbd0;stroke-width:1.2}.cz-n text{fill:#a3a5aa;font:500 10.5px "Geist Mono",monospace;letter-spacing:.02em}.cz-n .cz-tm{fill:#6b6e75}
.cz-n.jwo{opacity:calc(clamp(0,calc((var(--s,-1) - var(--k) + .45)*4),1)*(1 - clamp(0,calc((var(--s,-1) - 2.6)*3),1)*.75))}.cz-n.jwo rect{stroke-dasharray:2 2}
.cz-n.cur rect{fill:#fff;stroke:#fff}.cz-n.cur text{fill:#fff}
.jcs-mid{gap:6px}.jcs-mid p{display:flex;gap:12px;align-items:baseline;justify-content:center;margin:0;transition:opacity .5s}.jcs-mid p span{margin:0;font:500 10.5px/1 "Geist Mono",monospace;color:#6b6e75}.jcs-mid p b{font:500 26px/1 "Geist Mono",monospace;letter-spacing:-.02em;color:#fff}
.jcs-mid p b,.jcs-on .jcs-mid p b,.jcs-on .jcs-u b,.jcs-on .jcs-c b{font-size:26px!important;color:#fff!important}.cz-n.jwi text{opacity:0;transition:opacity .3s}.cz-n.jwi.cur text{opacity:1}.jcs-mid .jcs-u{opacity:.3}.jcs-on .jcs-mid p:first-child{opacity:.3}.jcs-on .jcs-mid .jcs-u{opacity:1}
.jcs-tag{padding:0;background:none!important;color:#8f9197;font:500 11px/1 "Geist Mono",monospace}
.jcs-s.jwo .jcs-time,.jcs-s.jwi .jcs-time{color:#8f9197}
.jcs-s:nth-child(7) .jcs-msg>p,.jcs-s:nth-child(9) .jcs-msg>p{box-shadow:inset 0 0 0 1px #5a5c62}
@media(max-width:860px){.cz-n text{font-size:13px}.jcs-mid p b{font-size:18px}.jcs-mid p span{font-size:8px}}
/* dispatch pass 2 */
.dpm-card svg{display:block;width:100%;height:auto}
.dtg{fill:none;stroke:#e5484e;stroke-width:1.6;stroke-dasharray:5 5;stroke-linejoin:round;opacity:calc(1 - var(--q))}.dcl{fill:none;stroke:#266df1;stroke-width:3;stroke-linejoin:round;opacity:var(--q)}
.dst rect{fill:#fff;stroke:#17181a;stroke-width:1.5}.dst text{font:600 12px "Geist Mono",monospace;fill:#17181a}
.dpm-mi{--mi:calc(142 - 57*var(--q))}
.dps{border-top:1px solid var(--ln);background:#fff}.dps-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.dps-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.dps-h .fu-lab{grid-column:1/-1}.dps-h h2{margin:0;max-width:12em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.dps-h>p{margin:0;max-width:26em;font-size:clamp(16px,1.12vw,19px);line-height:1.45;color:var(--t2)}
.dps-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:clamp(56px,5vw,96px);border-top:1px solid #17181a;border-left:1px solid var(--ln)}
.dps-c{--v:clamp(0,calc((var(--p,1) - var(--k)*.05)*3),1);padding:20px 20px 28px;border-right:1px solid var(--ln);border-bottom:1px solid var(--ln);opacity:calc(.2 + var(--v)*.8)}
.dps-v{padding:10px 0 18px;border-bottom:1px dashed var(--ln)}.dps-v svg{display:block;width:100%;height:auto;overflow:visible}
.dps-c>span{display:block;margin-top:18px;font:500 11px/1 "Geist Mono",monospace;color:#9a9da3}.dps-c h3{margin:8px 0 0;font-size:17px;font-weight:600;letter-spacing:-.01em}.dps-c>p{margin:8px 0 0;font-size:14.5px;line-height:1.45;color:var(--t2)}
.ml{stroke:#eef0f3;stroke-width:1}.mt{stroke:#f3f4f6;stroke-width:1}.mlb{font:500 9.5px "Geist Mono",monospace;fill:#9a9da3}
.mb{fill:#fff;stroke:#17181a;stroke-width:1.1}.mb.gh{fill:none;stroke:#c9ccd3;stroke-dasharray:3 3}.mb.mv{fill:#eef3fe;stroke:#266df1;stroke-width:1.4}.mb.up{fill:#266df1;stroke:#266df1}
.dps-v text{font:500 9.5px "Geist",system-ui,sans-serif;fill:#17181a}.dps-v .mb.up+text{fill:#fff}
.mh{fill:url(#none);stroke:#e5484e;stroke-width:1.2;fill:rgba(229,72,78,.12)}.ma{stroke:#266df1;stroke-width:1.2}.mah{stroke:#266df1;stroke-width:1.2;fill:none}.mx{stroke:#e5484e;stroke-width:1.4}.mlk{stroke:#266df1;stroke-width:1.4;stroke-dasharray:2 2}
.mc rect{fill:#fff;stroke:#17181a;stroke-width:1.1}.mc path{fill:none;stroke:#266df1;stroke-width:1.6}.mc text{font:500 11px "Geist",system-ui,sans-serif;fill:#17181a}.mc .mr{font:600 11px "Geist Mono",monospace;text-anchor:end}
.dps-x{margin:24px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#9a9da3}
.dpq2{border-top:1px solid var(--ln);background:#fff}.dpq-i{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(40px,6vw,110px);border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.dpq-l h2{margin:0;font:400 clamp(44px,5vw,92px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.04em}.dpq-set{margin-top:48px;padding-top:28px;border-top:1px solid var(--ln)}
.dpq-two{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:6px;padding-top:22px;border-top:1px solid var(--ln)}.dpq-two p{margin:0;font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.dpq-two ul{list-style:none;margin:12px 0 0;padding:0}.dpq-two li{padding:8px 0;border-bottom:1px solid var(--ln);font-size:14.5px}
.dpq-r .juq-b+.juq-b{margin-top:48px}
@media(max-width:860px){.dps-h,.dpq-i,.dpq-two{grid-template-columns:minmax(0,1fr)}.dps-g{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.dps-c{padding:14px 12px 20px}.dps-c h3{font-size:15px}.dps-c>p{font-size:13px}}
/* dispatch round 3 */
.dph-bar i{background:#ff5f57}.dph-bar i:nth-child(2){background:#febc2e}.dph-bar i:nth-child(3){background:#28c840}
.jt-install{--jc:#266df1}.jt-repair{--jc:#f0a001}.jt-estimate{--jc:#8b5cf6}.jt-service{--jc:#0ea5a0}.jt-urgent{--jc:#e5484e}[class*=jt-]{--jt:color-mix(in srgb,var(--jc) 22%,#fff)}
.dpj{background:var(--jt,#f5f6f8);box-shadow:inset 4px 0 0 var(--jc,#dfe1e6)}
.dph-log p:not(.dph-lt)::before{content:"";display:inline-block;width:7px;height:7px;margin-right:7px;background:#266df1;vertical-align:1px}.dph-log .dl1::before{background:#e5484e}.dph-log .dl4::before{background:#28c840}
/* routes radar */
.dpr .dpm-i{padding-bottom:clamp(96px,8vw,150px)}.dpr-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.dpr-h h2{margin:22px 0 0;max-width:12em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.dpr-h>p{margin:0;max-width:26em;font-size:clamp(16px,1.12vw,19px);line-height:1.45;color:var(--t2)}
.dpr-g{--q:clamp(0,calc((var(--p,1) - .55)*2.5),1);display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr);gap:clamp(32px,5vw,96px);align-items:center;margin-top:clamp(48px,4vw,80px)}
.dpr-v{background:#fff;box-shadow:inset 0 0 0 1px #17181a;padding:clamp(12px,2vw,28px)}.dpr-v svg{display:block;width:100%;height:auto;overflow:visible}
.rd-r{fill:none;stroke:#c9ccd3;stroke-width:1.3;stroke-dasharray:0 6;stroke-linecap:round}.rd-l{font:500 10px "Geist Mono",monospace;fill:#9a9da3}.rd-x{stroke:#eef0f3;stroke-width:1}.rd-t{stroke:#9a9da3;stroke-width:1}
.rd-sw{transform-box:view-box;transform-origin:300px 300px;transform:rotate(calc(var(--p,0)*300deg))}.rd-sw path{fill:rgba(38,109,241,.14)}.rd-sw .rd-swl{fill:none;stroke:#266df1;stroke-width:1;opacity:.5}
.rd-tg{fill:none;stroke:#e5484e;stroke-width:1.6;stroke-dasharray:5 5;stroke-linejoin:round;opacity:calc(1 - var(--q)*.88)}
.rd-cl{fill:none;stroke:#266df1;stroke-width:2.6;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--q))}
.rd-st rect{fill:color-mix(in srgb,#266df1 calc(var(--q,0)*100%),#fff);stroke:#17181a;stroke-width:1.5}.rd-st text{font:500 11px "Geist Mono",monospace;fill:#17181a}.rd-dp{fill:#17181a}.rd-dpl{font:500 10px "Geist Mono",monospace;fill:#5d6068}
.dpr-k p{display:flex;gap:10px;align-items:center;margin:0 0 10px;font:500 11px/1.4 "Geist Mono",monospace;color:#5d6068}.dpr-k i{flex:none;width:22px;height:0;border-top:1.6px dashed #e5484e}.dpr-k i.k2{border-top:2.6px solid #266df1}
.dpr-mi{margin:26px 0 8px;padding:18px 0;border-top:1.5px solid #17181a;border-bottom:1px solid var(--ln)}.dpr-mi span{display:block;font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.dpr-mi b{display:block;margin-top:10px;font:500 clamp(40px,4vw,64px)/1 "Geist Mono",monospace;letter-spacing:-.04em}
.dpr .dpm-mi{--mi:calc(142 - 57*var(--q));counter-reset:mi var(--mi)}.dpr .dpm-mi::after{content:counter(mi) " mi"}
.dpr-s{padding:14px 0;border-bottom:1px solid var(--ln)}.dpr-s span{font:500 11px/1 "Geist Mono",monospace;color:#9a9da3}.dpr-s h3{margin:6px 0 0;font-size:17px;font-weight:600}.dpr-s p{margin:4px 0 0;font-size:14.5px;line-height:1.45;color:var(--t2)}
.dpr-x{margin:20px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#9a9da3}
/* hub */
.dph2{--v:clamp(0,calc((var(--p,1) - .6)*2.6),1);display:grid;grid-template-columns:minmax(0,1fr) 230px;gap:clamp(24px,4vw,64px);align-items:center;margin-top:clamp(48px,4vw,80px)}
.dph2-v svg{display:block;width:100%;height:auto;overflow:visible}
.hb-r{fill:none;stroke:#3a3b40;stroke-width:1.3;stroke-dasharray:0 6;stroke-linecap:round}.hb-r2{fill:none;stroke:#2e2f34;stroke-width:1.2;stroke-dasharray:0 5;stroke-linecap:round}
.hb-call{fill:none;stroke:#e5484e;stroke-width:1.2;stroke-dasharray:4 4;opacity:calc(clamp(0,calc((.55 - var(--v))*2.2),1) * clamp(.25,calc(1 - var(--k)*.06),1))}
.hb-ct{font:500 9.5px "Geist Mono",monospace;fill:#ff8a8e;opacity:clamp(0,calc((.45 - var(--v))*2.5),1)}
.hb-you{fill:#e5484e;opacity:calc(1 - var(--v)*.8)}.hb-yl{font:500 10px "Geist Mono",monospace;fill:#8f9197;opacity:calc(1 - var(--v)*.8)}
.hb-sp{fill:none;stroke:#fff;stroke-width:1.4;stroke-dasharray:1;stroke-dashoffset:calc(1 - clamp(0,calc((var(--v) - .45)*2.2),1))}
.hb-c{fill:#fff;opacity:clamp(0,calc((var(--v) - .4)*3),1)}.hb-cl{font:500 10px "Geist Mono",monospace;fill:#fff;text-anchor:middle;opacity:clamp(0,calc((var(--v) - .5)*3),1)}
.hb-n rect{fill:#101010;stroke:#c9cbd0;stroke-width:1.2}.hb-a{font:500 13px "Geist",system-ui,sans-serif;fill:#fff}.hb-b{font:500 10px "Geist Mono",monospace;fill:#8f9197}
.hb-n.c2 rect{fill:#f0a001;stroke:#f0a001}.hb-n.cu rect{fill:#266df1;stroke:#266df1}.hb-n.c3 rect{fill:#0ea5a0;stroke:#0ea5a0}.hb-n.of rect,.hb-n.yo rect{fill:#fff;stroke:#fff}.hb-c{fill:#266df1!important}.hb-sp{stroke:#7fa8f7!important}
.dph2-r>div{padding:16px 0;border-top:1px solid var(--dl)}.dph2-r span{display:block;font:500 10.5px/1 "Geist Mono",monospace;color:#8f9197}.dph2-r b{display:block;margin-top:10px;font:500 34px/1 "Geist Mono",monospace;letter-spacing:-.03em;color:#fff}
.dph2-r .dpa{color:#ff8a8e;opacity:clamp(0,calc(1 - var(--v)*2),1);height:0;overflow:visible}.dph2-r .dpb{color:#7fa8f7;opacity:clamp(0,calc(var(--v)*2 - 1),1)}
/* bento */
.dpb3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:auto;gap:16px;margin-top:clamp(56px,5vw,96px)}
.dpb3-c{display:flex;flex-direction:column;padding:16px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07)}.dpb3-ph{grid-column:1/3;grid-row:1/3}.dpb3-ed{grid-column:1/-1;flex-direction:row;gap:28px;align-items:center}
.dpb3-v{flex:1;display:flex;align-items:center;justify-content:center;min-height:220px;padding:18px;border-radius:10px;background:#fafafb;box-shadow:inset 0 0 0 1px #eef0f3}
.dpb3-t{padding:18px 6px 4px}.dpb3-t h3{margin:0;font-size:19px;font-weight:600;letter-spacing:-.02em}.dpb3-t p{margin:6px 0 0;max-width:30em;font-size:14.5px;line-height:1.45;color:var(--t2)}
.dpb3-ph .dpb3-v{background:#fafafb radial-gradient(circle,#dfe1e6 .8px,transparent 1.2px) 0 0/10px 10px}
.dpb3-phone{width:300px;padding:16px 14px;border-radius:34px;background:#fff;box-shadow:0 0 0 1.5px #17181a,0 30px 60px -36px rgba(30,40,110,.35)}
.dpb3-pt{display:flex;justify-content:space-between;padding:4px 6px 12px;font-size:13px}.dpb3-pt span{color:#8a8d93}
.dpb3-nt{display:flex;gap:10px;align-items:center;margin-bottom:10px;padding:10px 12px;border-radius:12px;background:#17181a;color:#fff}.dpb3-nt i{width:8px;height:8px;flex:none;background:#266df1}.dpb3-nt b{display:block;font-size:12.5px}.dpb3-nt span{display:block;font-size:11px;color:#a3a5aa}
.dpb3-j{display:grid;grid-template-columns:42px 1fr auto;gap:8px;align-items:center;margin-top:6px;padding:9px 10px;border-radius:9px;background:var(--jt);box-shadow:inset 3px 0 0 var(--jc)}
.dpb3-j b{font:600 11px/1 "Geist Mono",monospace}.dpb3-j p{margin:0;font-size:12.5px;font-weight:600}.dpb3-j span{font-size:11px;color:#5d6068}.dpb3-j em{font-style:normal;font:500 9.5px/1 "Geist Mono",monospace;color:var(--jc)}
.dpb3-j.gone{opacity:.55}.dpb3-j.gone p{text-decoration:line-through}
.dpb3-sk .dpb3-v{flex-direction:column}.dpb3-job,.dpb3-cr{width:100%;padding:12px;box-sizing:border-box;background:#fff;border-radius:8px;box-shadow:inset 0 0 0 1px #dfe1e6}.dpb3-cr{box-shadow:inset 0 0 0 1.5px #266df1}
.dpb3-job span,.dpb3-cr span{font:500 10px/1 "Geist Mono",monospace;color:#9a9da3}.dpb3-job b,.dpb3-cr b{display:block;margin-top:5px;font-size:13.5px}
.dpb3-v p{display:flex;flex-wrap:wrap;gap:5px;margin:9px 0 0}.dpb3-v p i{font:normal 500 10.5px/1 "Geist Mono",monospace;padding:5px 7px;border-radius:5px}.dpb3-v .t1{color:#b07600;background:#fdf3dd}.dpb3-v .t2{color:#6d3fe0;background:#f1ecfe}.dpb3-v .t3{color:#0b7f7b;background:#e3f5f4}
.dpb3-cn{width:1.5px;height:26px;background:#266df1}
.dpb3-sum{flex:1;display:grid;grid-template-columns:repeat(4,minmax(0,.6fr)) minmax(0,1.6fr);gap:18px;align-items:end;padding:18px 20px;border-radius:10px;background:#17181a;color:#fff}
.dpb3-sum>div>span,.dpb3-bars>span{display:block;font:500 10.5px/1 "Geist Mono",monospace;color:#8f9197}.dpb3-sum b{display:block;margin-top:10px;font:500 40px/1 "Geist Mono",monospace;letter-spacing:-.03em}.dpb3-sum small{font-size:18px;color:#8f9197}.dpb3-sum>div:nth-child(2) b{color:#7fa8f7}
.dpb3-bars p{display:grid;grid-template-columns:78px 1fr;gap:10px;align-items:center;margin:9px 0 0;font-size:12px;color:#c9cbd0}.dpb3-bars em{font-style:normal}.dpb3-bars i{display:block;height:8px;width:calc(var(--w)*1%);background:var(--c)}
.dpb3-ed .dpb3-t{width:260px;flex:none}
/* board that keeps up */
.dpv-sp{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,.7fr);gap:clamp(40px,5vw,96px);margin-top:clamp(40px,4vw,72px)}
.dpv-st{position:sticky;top:16vh;height:68vh;display:flex;flex-direction:column;justify-content:center}
.dpv{position:relative;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.1),0 30px 60px -36px rgba(30,40,110,.3);overflow:hidden}
.dpv-bar{display:flex;align-items:center;gap:7px;height:44px;padding:0 16px;border-bottom:1px solid #ececef;font-size:13px}.dpv-bar i{width:10px;height:10px;border-radius:50%;background:#ff5f57}.dpv-bar i:nth-child(2){background:#febc2e}.dpv-bar i:nth-child(3){background:#28c840;margin-right:8px}.dpv-bar span{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;color:#266df1}
.dpv-hd{display:grid;grid-template-columns:96px minmax(0,1fr);padding:14px 20px 0 0}.dpv-hd>div{position:relative;height:16px}.dpv-hd>div span{position:absolute;left:calc(var(--x)*100%);transform:translateX(-50%);font:500 10px/1 "Geist Mono",monospace;color:#9a9da3;white-space:nowrap}.dpv-hd>div span:first-child{transform:none}
.dpv-ln{position:relative;display:grid;grid-template-columns:96px minmax(0,1fr);grid-template-rows:repeat(3,70px);padding:0 20px 18px 0}.dpv-ln>span{grid-column:1;display:flex;align-items:center;padding-left:18px;font-size:13px;font-weight:500;border-top:1px solid #f0f0f3;transition:color .3s}
.dpv[data-st="1"] .l2{color:#e5484e;text-decoration:line-through}
.dpv-tr{grid-column:2;grid-row:1/4;position:relative;background:repeating-linear-gradient(90deg,#f0f0f3 0 1px,transparent 1px 10%),linear-gradient(#f0f0f3,#f0f0f3) 0 70px/100% 1px no-repeat,linear-gradient(#f0f0f3,#f0f0f3) 0 140px/100% 1px no-repeat;border-top:1px solid #f0f0f3}
.dpj2{position:absolute;top:calc(var(--y)*70px + 13px);left:calc(var(--a)*100%);width:calc((var(--b) - var(--a))*100% - 4px);height:44px;padding:0 10px;box-sizing:border-box;display:flex;align-items:center;border-radius:7px;background:var(--jt);color:#17181a;box-shadow:inset 4px 0 0 var(--jc);font-size:12px;white-space:nowrap;overflow:hidden;transition:top .6s cubic-bezier(.2,.7,.2,1),left .6s cubic-bezier(.2,.7,.2,1),width .6s cubic-bezier(.2,.7,.2,1),opacity .4s,background .3s}
.dpj2 b{font-weight:600}.b9,.b10{opacity:0}
.dpv[data-st="0"] .b4{background:repeating-linear-gradient(-45deg,rgba(255,255,255,.35) 0 1.5px,transparent 1.5px 7px),#f0a001!important}
.dpv[data-st="2"] .b9{box-shadow:inset 0 0 0 1.5px #e5484e}
.dpv[data-st="3"] .b6{opacity:.45;background:#fff;box-shadow:inset 0 0 0 1.2px #c9ccd3;border:1px dashed transparent}
.dpv[data-st="5"] .b5::after,.dpv[data-st="5"] .b10::after{content:"";position:absolute;inset:0;border-radius:7px;box-shadow:inset 0 0 0 1.5px #266df1}
.dpv[data-st="6"] .b3{opacity:.45;text-decoration:line-through;background:#fff;box-shadow:inset 0 0 0 1.5px #e5484e}
.dpv-done{position:absolute;right:20px;bottom:18px;padding:12px 14px;border-radius:10px;background:#17181a;color:#fff;opacity:0;transform:translateY(8px);transition:opacity .4s,transform .4s}.dpv-done b{display:block;font-size:15px}.dpv-done span{display:block;margin-top:3px;font:500 10.5px/1 "Geist Mono",monospace;color:#a3a5aa}
.dpv[data-st="7"] .dpv-done{opacity:1;transform:none}
.dpv-x{margin:16px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#9a9da3}
.dpv-tx{padding:18vh 0 28vh}.dpv-s{min-height:48vh;display:flex;flex-direction:column;justify-content:center;border-top:1px solid var(--ln);opacity:.3;transition:opacity .3s}.dpv-s.on{opacity:1}.dpv-s span{font:500 11px/1 "Geist Mono",monospace;color:#9a9da3}.dpv-s h3{margin:12px 0 0;font:400 clamp(28px,2.6vw,44px)/1.08 Georgia,"Times New Roman",serif;letter-spacing:-.02em}.dpv-s p{margin:10px 0 0;max-width:24em;font-size:clamp(16px,1.15vw,19px);line-height:1.45;color:var(--t2)}
@media(max-width:860px){.dpr-h,.dpr-g,.dph2{grid-template-columns:minmax(0,1fr)}.dpb3{grid-template-columns:minmax(0,1fr)}.dpb3-ph,.dpb3-ed{grid-column:auto;grid-row:auto}.dpb3-ed{flex-direction:column;align-items:stretch}.dpb3-ed .dpb3-t{width:auto}.dpb3-sum{grid-template-columns:1fr 1fr}.dpb3-bars{grid-column:1/-1}.dpb3-phone{width:100%;max-width:300px}
.dpv-sp{grid-template-columns:minmax(0,1fr)}.dpv-st{top:54px;height:auto;z-index:2;padding:8px 0;background:#fff}.dpv-x{display:none}.dpv-hd,.dpv-ln{grid-template-columns:58px minmax(0,1fr)}.dpv-ln{grid-template-rows:repeat(3,46px)}.dpv-ln>span{padding-left:8px;font-size:10px}.dpj2{top:calc(var(--y)*46px + 8px);height:30px;font-size:9.5px;padding:0 5px}.dpv-tr{background-size:auto,100% 1px,100% 1px;background-position:0 0,0 46px,0 92px}.dpv-hd>div span:nth-child(even){display:none}.dpv-done{right:8px;bottom:8px;padding:8px 10px}.dpv-tx{padding:4vh 0 14vh}.dpv-s{min-height:40vh}}
/* job updates round 4 */
.jh-w{max-width:1240px}.jh-in{display:grid;grid-template-columns:250px minmax(0,1fr) 290px;min-height:560px}
.jh-lt{margin:0 0 12px;font:500 10.5px/1 "Geist Mono",monospace;color:#9a9da3}
.jh-list{padding:18px 14px;border-right:1px solid #ececef;background:#fafafb}
.jh-li{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px;border-radius:9px;margin-bottom:4px}.jh-li.on{background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 6px 14px -10px rgba(30,40,110,.35)}
.jh-li b{display:block;font-size:13px}.jh-li span{display:block;margin-top:2px;font:500 10.5px/1 "Geist Mono",monospace;color:#8a8d93}
.jh-li em{font-style:normal;font-size:11px;font-weight:600;padding:5px 8px;border-radius:6px;color:#fff;white-space:nowrap}
.jc-live{background:#e5484e;animation:jclive 16s infinite}.jc-blue{background:#266df1}.jc-purple{background:#8b5cf6}.jc-grey{background:#eceef2;color:#5d6068!important}
@keyframes jclive{0%,29%{background:#266df1}31%,48%{background:#f0a001}50%,63%{background:#0ea5a0}65%,94%{background:#8b5cf6}100%{background:#266df1}}
.jh-th{display:flex;flex-direction:column;padding:16px 22px}.jh-tt{display:flex;gap:10px;align-items:baseline;padding-bottom:12px;border-bottom:1px solid #f0f0f3}.jh-tt b{font-size:15px}.jh-tt span{font-size:12.5px;color:#8a8d93}
.jh-th .juh-th{padding:14px 0 0;gap:9px}.jh-th .jux p{font-size:13.5px;max-width:70%;padding:10px 13px}.jh-th .jux.c p{background:#266df1}
.jh-th .jux3 p{background:#f0a001;color:#fff;box-shadow:none}.jh-th .jux6 p{background:#17181a;color:#fff}
.jh-side{padding:18px 18px;border-left:1px solid #ececef;display:flex;flex-direction:column}
.jh-side .juh-trk{width:100%;margin:6px 0 24px}
.jh-st{border-top:1.5px solid #17181a}.jh-st div{display:flex;justify-content:space-between;align-items:baseline;padding:13px 0;border-bottom:1px solid #f0f0f3;font-size:13px}.jh-st span{color:#5d6068}.jh-st b{font:600 22px/1 "Geist Mono",monospace;color:#17181a}.jh-st .jh-up{color:#266df1}
.jh-crew{display:flex;gap:12px;align-items:center;margin-top:auto;padding:14px;border-radius:10px;background:#17181a;color:#fff}.jh-crew i{width:30px;height:30px;border-radius:50%;background:#266df1;flex:none}.jh-crew b{display:block;font-size:13.5px}.jh-crew span{display:block;font-size:11.5px;color:#a3a5aa}
/* rings that build one at a time */
.rz-c{fill:none;stroke:#2e2f34;stroke-width:1}.rz-t{stroke:#5d6068;stroke-width:1}.rz-h{fill:#5d6068;font:500 11px "Geist Mono",monospace;text-anchor:middle}
.rz-r{fill:none;stroke-width:1.6;stroke-dasharray:1;stroke-dashoffset:calc(1 - clamp(0,calc((var(--s,-1) - var(--k) + .7)*1.6),1))}
.rz-r.jwo{stroke:#e5484e;stroke-dasharray:1;opacity:.55}.rz-r.jwi{stroke:#266df1}
.rz-r.cur{stroke-width:2.6;opacity:1}
.rz-n{opacity:clamp(0,calc((var(--s,-1) - var(--k) + .2)*4),1)}.rz-n rect{stroke:none}.rz-n.jwo rect{fill:#e5484e}.rz-n.jwi rect{fill:#7fa8f7}
.rz-n text{fill:#fff;font:500 11px "Geist Mono",monospace;opacity:0;transition:opacity .3s}.rz-n .rz-tm{fill:#8f9197}.rz-n.cur text{opacity:1}.rz-n.cur rect{fill:#fff}
.jcs .figc{margin:18px 0 0;text-align:center}.jcs-mid p{flex-direction:column;align-items:center;gap:6px}.jcs-mid p span{font-size:9px!important;max-width:9em;text-align:center;line-height:1.3!important}.jcs-mid p b,.jcs-on .jcs-mid p b{font-size:30px!important}.jcs-mid{gap:14px}
.juq-one{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);gap:clamp(32px,5vw,96px)}.juq-one h2{margin:0}
@media(max-width:860px){.jh-in{grid-template-columns:minmax(0,1fr)}.jh-list,.jh-side{display:none}.jh-th .jux p{max-width:85%}.juq-one{grid-template-columns:minmax(0,1fr)}.jcs .figc{display:none}}
/* job updates: stacked plates */
.jst{position:relative;background:#101010;color:#fff;border-top:0}
.jst::after{content:"";position:absolute;left:max(100px,calc((100vw - 1390px)/2));right:max(100px,calc((100vw - 1390px)/2));bottom:0;height:220px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.jst-o{display:grid;place-items:center;min-height:56vh;padding:0 24px;text-align:center}.jst-o p{margin:0;max-width:17em;font:400 clamp(30px,3.3vw,60px)/1.12 Georgia,"Times New Roman",serif;letter-spacing:-.022em;text-wrap:balance;color:#fff}
.jst-g{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(32px,5vw,96px);padding:0 var(--pad);box-sizing:border-box;border-left:1px solid var(--dl);border-right:1px solid var(--dl)}
.jst-w{padding:22vh 0 26vh}
.jst-x{min-height:78vh}.jst-x b{display:block;font:400 clamp(46px,6vw,108px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.jst-x sup{margin-left:10px;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.04em;color:#8f9197;vertical-align:top;position:relative;top:.9em}
.jst-t{display:block;margin-top:20vh;font:500 11px/1 "Geist Mono",monospace;color:#8f9197}.jst-x p{margin:12px 0 0;max-width:20em;font-size:clamp(18px,1.5vw,25px);line-height:1.3;font-weight:500;letter-spacing:-.015em}
.jst-end{min-height:60vh}.jst-cmp{margin-top:8vh}.jst-cmp div{padding:16px 0;border-top:1px solid var(--dl)}.jst-cmp s{display:block;font-size:15px;color:#6b6e75;text-decoration-color:#5d6068}.jst-cmp span{display:block;margin-top:6px;font-size:18px;font-weight:500}
.jst-a{position:sticky;top:0;height:100vh;display:flex;align-items:center;justify-content:center}.jst-a>div{width:100%;display:flex;flex-direction:column;align-items:center}
.jst-d{width:min(640px,100%);height:auto;max-height:74vh;overflow:visible}
.jst-d *{fill:none;stroke:#fff;stroke-width:1;vector-effect:non-scaling-stroke}.jst-d .gd{stroke:#3a3b40;stroke-dasharray:1.5 5}
.jst-d .jp{--c:calc(var(--p,1) - var(--i)*.17 + .02);--q:clamp(0,calc(var(--c)*12),1);--n:clamp(0,calc(1 - max(var(--c) - .07,.07 - var(--c))*7),1);opacity:var(--q);
transform:matrix(.704,.278,-.704,.278,220,calc(var(--y) - (1 - var(--q))*70))}
.jst-d .jp>*{stroke-opacity:calc(.24 + var(--n)*.6)}.jst-d .pl{fill:rgba(16,16,16,.94);stroke-opacity:calc(.32 + var(--n)*.68)}
.jst-d .q{fill:#fff;stroke:none;fill-opacity:calc(.35 + var(--n)*.6)}.jst-d .ds{stroke-dasharray:2 5}.jst-d .hl{stroke:#7fa8f7;stroke-width:1.6;stroke-opacity:calc(.5 + var(--n)*.5)}
.jst-d .jp:nth-of-type(3) .hl{stroke:#f0a001}
.jst-d .jth{stroke:#7fa8f7;stroke-dasharray:1.5 4;opacity:clamp(0,calc((var(--p,1) - .82)*8),1)}
.jst-d text{--c:calc(var(--p,1) - var(--i)*.17 + .02);fill:#fff;stroke:none;font:500 9.5px "Geist Mono",monospace;letter-spacing:.06em;opacity:clamp(.0,calc(var(--c)*10),1)}
.jst-d text .jtm{fill:#8f9197}
.jst-d .jend text{fill:#7fa8f7;font-size:11px;opacity:clamp(0,calc((var(--p,1) - .86)*8),1)}
.jst .figc{margin:10px 0 0;text-align:center}
.jst-sp{height:12vh;border-left:1px solid var(--dl);border-right:1px solid var(--dl)}
@media(max-width:860px){.jst-g{grid-template-columns:minmax(0,1fr)}.jst-a{position:static;height:auto;order:-1;padding-top:8px}.jst-d{width:280px}.jst-d text{display:none}.jst-d .jp{--q:1;--n:1;opacity:1;transform:matrix(.704,.278,-.704,.278,220,var(--y))}.jst-d .jth,.jst-d .jend text{opacity:1}
.jst-w{padding:28px 0 40px}.jst-x{min-height:0;padding:22px 0;border-top:1px solid var(--dl)}.jst-x b{font-size:34px}.jst-t{margin-top:10px}.jst-x p{font-size:16px;font-weight:400;color:#c9cbd0}.jst .figc{display:none}}
/* job updates: updates travel to Kim */
.jdp{position:relative;background:#101010;color:#fff}
.jdp::after{content:"";position:absolute;left:0;right:0;bottom:0;height:200px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.jdp-i{position:relative;z-index:1;border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(56px,5vw,96px) var(--pad) clamp(80px,7vw,130px)}.jdp .fu-lab{color:#8f9197}
.jdp-h h2{margin:22px 0 0;max-width:15em;font:400 clamp(36px,3.8vw,68px)/1.06 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.jdp-g{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(32px,5vw,96px)}
.jdp-w{padding:18vh 0 22vh}.jdp-x{min-height:64vh;display:flex;flex-direction:column;justify-content:center;border-top:1px solid var(--dl)}
.jdp-t{font:500 11px/1 "Geist Mono",monospace;color:#8f9197}.jdp-x h3{margin:14px 0 0;font-size:clamp(24px,2.2vw,36px);font-weight:600;letter-spacing:-.025em}
.jdp-x p{display:inline-block;align-self:flex-start;margin:18px 0 0;max-width:22em;padding:12px 15px;border-radius:16px 16px 4px 16px;background:#266df1;font-size:15.5px;line-height:1.4;color:#fff}
.jdp-end h3{font:400 clamp(34px,3.4vw,58px)/1.05 Georgia,"Times New Roman",serif;letter-spacing:-.03em;font-weight:400}.jdp-cmp{margin-top:28px}.jdp-cmp div{padding:15px 0;border-top:1px solid var(--dl)}.jdp-cmp s{display:block;font-size:14.5px;color:#6b6e75;text-decoration-color:#5d6068}.jdp-cmp span{display:block;margin-top:6px;font-size:17px;font-weight:500}
.jdp-a{position:sticky;top:0;height:100vh;display:flex;align-items:center;justify-content:center}.jdp-a>div{width:100%;display:flex;flex-direction:column;align-items:center}
.jd{--s:calc(var(--p,0)*5.7 - .25);width:min(460px,100%);height:auto;max-height:80vh;overflow:visible}
.jd *{vector-effect:non-scaling-stroke}
.jd-ln{stroke:#5a5c62;stroke-width:1.4;stroke-dasharray:0 6;stroke-linecap:round;fill:none}
.jd-crew{fill:#fff}.jd-kim{fill:none;stroke:#fff;stroke-width:1.2}.jd-ring{fill:none;stroke:#3a3b40;stroke-width:1.2;stroke-dasharray:0 5;stroke-linecap:round}
.jd-l{fill:#fff;font:500 10.5px "Geist Mono",monospace;letter-spacing:.04em}.jd-m{fill:#8f9197}
.jd-call{fill:none;stroke:#e5484e;stroke-width:1.2;stroke-dasharray:4 5;opacity:.28}.jd-off{fill:none;stroke:#8f9197;stroke-width:1.2}.jd-cn{fill:#7fa8f7;font:500 10.5px "Geist Mono",monospace;opacity:clamp(0,calc((var(--s) - 4.6)*3),1)}
.jd-pk{--t:clamp(0,calc((var(--s) - var(--k))*1.35),1);transform:translate(200px,calc(76px + var(--t)*290px));opacity:calc(clamp(0,var(--t)*20,1)*clamp(0,calc((1 - var(--t))*12),1))}
.jd-pk rect{fill:#7fa8f7}
.jd-in{opacity:clamp(0,calc((var(--s) - var(--k) - .68)*5),1)}.jd-in rect{fill:#7fa8f7}.jd-in text{fill:#fff;font:500 10.5px "Geist Mono",monospace;letter-spacing:.04em}
.jd-kim{stroke-width:calc(1.2px + clamp(0,calc(var(--s)*.4),2)*1px)}
.jdp .figc{margin:16px 0 0;text-align:center}
@media(max-width:860px){.jdp-g{grid-template-columns:minmax(0,1fr)}.jdp-a{position:static;height:auto;order:-1;padding:24px 0 0}.jd{--s:9;width:300px}.jdp-w{padding:24px 0 30px}.jdp-x{min-height:0;padding:22px 0}.jdp .figc{display:none}}
.jh-th .jux{text-align:right}.jh-th .jux p{background:#266df1!important;color:#fff!important;box-shadow:none!important;text-align:left}.jh-th .jux span{text-align:right}
.jh-th .jux.c{text-align:left}.jh-th .jux.c p{background:#eceef2!important;color:#17181a!important}.jh-th .jux.c span{text-align:left}.jh-th .juh-pics{justify-content:flex-end}
/* job updates: staircase */
.js{--s:calc(var(--p,0)*5.7 - .25);width:min(680px,100%);height:auto;max-height:78vh;overflow:visible}
.js *{vector-effect:non-scaling-stroke}
.js-fl{stroke:#3a3b40;stroke-width:1.2;stroke-dasharray:0 6;stroke-linecap:round}
.js-b{--t:clamp(0,calc((var(--s) - var(--k))*1.6),1);opacity:clamp(0,calc(var(--t)*3),1);transform:translateY(calc((1 - var(--t))*-150px))}
.js-t{fill:#1b1c20;stroke:#fff;stroke-width:1.2}.js-l{fill:#141518;stroke:#c9cbd0;stroke-width:1}.js-r{fill:#101010;stroke:#c9cbd0;stroke-width:1}.js-hk{stroke:#5a5c62;stroke-width:1}
.js-last .js-t{fill:#266df1;stroke:#7fa8f7}.js-last .js-l{fill:#1f4fbe;stroke:#7fa8f7}.js-last .js-r{fill:#1b4fc0;stroke:#7fa8f7}
.js-b:nth-of-type(3) .js-t{stroke:#f0a001}
.js-lb{opacity:clamp(0,calc((var(--s) - var(--k) - .55)*4),1)}.js-dot{fill:#fff}.js-ld{stroke:#5a5c62;stroke-width:1;stroke-dasharray:2 3;fill:none}
.js-lb text{fill:#fff;font:500 10.5px "Geist Mono",monospace;letter-spacing:.05em}.js-tm{fill:#8f9197}
.js-path{fill:none;stroke:#7fa8f7;stroke-width:1.4;stroke-dasharray:1 5;stroke-linecap:round;opacity:clamp(0,calc((var(--s) - 4.6)*3),1)}
.js-end{fill:#7fa8f7;font:500 11px "Geist Mono",monospace;letter-spacing:.05em;opacity:clamp(0,calc((var(--s) - 4.7)*3),1)}
@media(max-width:860px){.js{--s:9;width:330px}}
/* dispatch round 4: red blue green, solid */
.jt-install,.jt-estimate{--jc:#266df1}.jt-repair,.jt-service{--jc:#16a34a}.jt-urgent{--jc:#e5484e}.jt-estimate{--jc:#17181a}
[class*=jt-]{--jt:var(--jc)}
.dpj,.dpj2{background:var(--jc,#f5f6f8)!important;color:#fff!important;box-shadow:none!important}.dpj span{color:rgba(255,255,255,.78)!important}
.dpj-push{animation:dppush4 14s infinite}.dpj-move{animation:dpmove4 14s infinite}
@keyframes dppush4{0%,36%{left:calc(var(--a)*100%);outline:0 solid #17181a}42%,94%{left:calc((var(--a) + .075)*100%);outline:2px solid #17181a;outline-offset:2px}100%{left:calc(var(--a)*100%)}}
@keyframes dpmove4{0%,44%{top:calc(var(--y)*64px + 12px);outline:0 solid #17181a}52%,94%{top:calc((var(--y) + 1)*64px + 12px);outline:2px solid #17181a;outline-offset:2px}100%{top:calc(var(--y)*64px + 12px)}}
.dpj-run::after{background:#17181a repeating-linear-gradient(-45deg,rgba(255,255,255,.3) 0 1.5px,transparent 1.5px 6px)}
.dpv [class*=jt-].mv,.dpv .dpj2[class*="mv"]{outline:2px solid #17181a;outline-offset:2px}
/* crew section */
.dpz{background:#fff}.dpz-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.dpz-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.dpz-h .fu-lab{grid-column:1/-1}
.dpz-h h2{margin:0;max-width:12em;font:400 clamp(38px,4.2vw,76px)/1.03 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.dpz-h>p:last-child{margin:0;max-width:26em;font-size:clamp(16px,1.12vw,19px);line-height:1.45;color:var(--t2)}
.dpz-f{--q:clamp(0,calc(var(--p,1)*1.25),1);margin-top:clamp(48px,4vw,80px);padding:clamp(18px,3vw,48px);background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px;box-shadow:inset 0 0 0 1px #17181a}
.dpz-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,.9fr);gap:clamp(16px,2.4vw,40px);align-items:center}
.dpz-c{background:#fff;box-shadow:inset 0 0 0 1px #17181a;padding:16px 18px}
.dpz-ct{display:flex;align-items:center;gap:8px;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:#17181a;margin-bottom:12px}
.sq{width:9px;height:9px;flex:none}.sq-k{background:#17181a}.sq-r{background:#e5484e}.sq-b{background:#266df1}.sq-g{background:#16a34a}
.dpz-ru p{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:0;padding:10px 0;border-top:1px solid #ececef;font-size:13px}.dpz-ru p span{color:#3c3e44;flex:1;min-width:0}.dpz-ru .dzc{flex:none}
.dzc{position:static;display:inline-block;width:auto;font:600 10.5px/1 "Geist Mono",monospace;padding:6px 8px;color:#fff;white-space:nowrap}.dzc-b{background:#266df1}.dzc-k{background:#17181a}
.tg2{width:30px;height:17px;border-radius:9px;background:#16a34a;position:relative}.tg2::after{content:"";position:absolute;right:2px;top:2px;width:13px;height:13px;border-radius:50%;background:#fff}
.dpz-m{display:grid;gap:0}.dpz-m h4{margin:0 0 12px;font-size:17px;font-weight:600;letter-spacing:-.01em}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin:0}.tags i{font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;padding:6px 8px;box-shadow:inset 0 0 0 1px #17181a;color:#17181a}
.tags-on i{background:#266df1;color:#fff;box-shadow:none;opacity:calc(.25 + var(--q)*.75)}
.dpz-ln{position:relative;height:64px;display:flex;align-items:center;padding-left:28px}.dpz-ln::before{content:"";position:absolute;left:18px;top:0;width:2px;height:calc(var(--q)*100%);background:#266df1}
.dpz-ln span{font:500 10.5px "Geist Mono",monospace;color:#266df1;opacity:var(--q)}
.dpz-crew{box-shadow:inset 0 0 0 2px #266df1;position:relative}.dpz-ru{position:relative}.dpz-ru::after,.dpz-crew::after{content:"";position:absolute;left:100%;top:50%;width:calc(clamp(16px,2.4vw,40px)*var(--q));height:2px;background:#17181a}.dpz-crew::after{background:#266df1}@media(max-width:960px){.dpz-ru::after,.dpz-crew::after{display:none}}
.dpz-ph{background:#fff;border:2px solid #17181a;border-radius:26px;padding:16px 12px 14px;box-shadow:12px 12px 0 #17181a}
.dpz-pt{display:flex;justify-content:space-between;font-size:13px;margin:0 4px 10px}.dpz-pt span{color:#8a8d93}
.dpz-nt{display:flex;gap:9px;align-items:center;padding:10px;background:#17181a;color:#fff;border-radius:9px;margin-bottom:6px;font-size:12px;opacity:clamp(0,calc((var(--q) - .6)*3),1)}.dpz-nt i{width:7px;height:7px;background:#266df1;flex:none}.dpz-nt b{display:block}.dpz-nt span{opacity:.7;font-size:11px}
.dpz-j{display:grid;grid-template-columns:40px 1fr auto;gap:8px;align-items:center;margin-top:6px;padding:10px;border-radius:8px;background:var(--jc);color:#fff}
.dpz-j b{font:600 11px/1 "Geist Mono",monospace}.dpz-j p{margin:0;font-size:12.5px;font-weight:600}.dpz-j p span{display:block;font-size:11px;font-weight:400;opacity:.78}.dpz-j em{font:600 9.5px/1 "Geist Mono",monospace;font-style:normal;background:#fff;color:#266df1;padding:4px 6px}
.dpz-new{transform:scale(calc(.9 + var(--q)*.1));opacity:clamp(0,calc((var(--q) - .4)*3),1);outline:2px solid #17181a;outline-offset:2px}
.dpz-s{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(0,1fr);gap:20px 40px;align-items:center;margin-top:clamp(24px,3vw,44px);padding:22px 26px;background:#17181a;color:#fff}
.dpz-st{grid-column:1/-1;display:flex;align-items:center;gap:8px;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:#c9cbd0}
.dpz-n{grid-column:1/3;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.dpz-n span{display:block;font:500 10.5px "Geist Mono",monospace;color:#8f9197;margin-bottom:8px}.dpz-n b{font-size:clamp(30px,2.8vw,44px);font-weight:500;letter-spacing:-.03em}.dpz-n small{font-size:.45em;color:#8f9197}
.dpz-n .dz-g{color:#28c840}.dpz-n .dz-b{color:#7fa8f7}.dpz-n .dz-r{color:#e5484e}
.dpz-bars p{display:grid;grid-template-columns:80px 1fr 44px;gap:10px;align-items:center;margin:0 0 9px;font-size:12px}.dpz-bars em{font-style:normal;color:#c9cbd0}.dpz-bars u{text-decoration:none;font:500 10.5px "Geist Mono",monospace;color:#8f9197}
.dpz-bars i{height:12px;width:calc(var(--w)*1%*var(--q))}.dpz-bars i{display:block;justify-self:start}.dpz-bars .dzb1{background:#266df1}.dpz-bars .dzb2{background:#16a34a}.dpz-bars .dzb3{background:#fff}
.dpz-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px;margin-top:28px}.dpz-k p{margin:0;font-size:14px;line-height:1.45;color:var(--t2)}.dpz-k b{display:block;color:#17181a;font-size:15px;font-weight:600;margin-bottom:4px}
@media(max-width:960px){.dpz-h,.dpz-g,.dpz-k{grid-template-columns:minmax(0,1fr)}.dpz-s{grid-template-columns:minmax(0,1fr)}.dpz-n{grid-column:1;grid-template-columns:repeat(2,minmax(0,1fr))}.dpz-f{--q:1}.dpz-ph{box-shadow:8px 8px 0 #17181a;margin-right:8px}}
/* job updates round 8 */
.jdp-no{color:#c9cbd0}.jdp-av{display:inline-block;margin-top:12px;padding:6px 9px;font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;color:#fff;background:#16a34a}
.jdp-x p.jdp-no{background:none;padding:0;border-radius:0;max-width:22em;font-size:clamp(16px,1.2vw,19px);line-height:1.45;color:#c9cbd0}.jdp-x .jdp-av{width:max-content;max-width:100%;display:block}.js-gh{fill:none;stroke:#3d3f45;stroke-width:1;stroke-dasharray:3 4}
.jus .dpst-s{margin-bottom:0}
/* the full picture */
.fx{border-top:1px solid var(--ln)}.fx-a,.fx-q{background:#fff}.fx-b{background:#f3f4f6}.fx-c2{background:#fff}.fx-c2 .fx-i{background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
.fx-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(88px,7vw,140px) var(--pad)}
.fx h2{margin:20px 0 0;max-width:13em;font:400 clamp(36px,3.8vw,68px)/1.04 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.fx-d{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:clamp(40px,4vw,72px);border-top:1px solid var(--ink)}.fx-d>div{padding:22px 22px 0 0}.fx-d>div+div{padding-left:22px;border-left:1px solid var(--ln)}
.fx-d span{font:500 12px/1 "Geist Mono",monospace;color:#266df1}.fx-d h3{margin:14px 0 0;font:400 clamp(22px,1.7vw,28px)/1.15 Georgia,"Times New Roman",serif;letter-spacing:-.015em}.fx-d p{margin:10px 0 0;font-size:15.5px;line-height:1.5;color:var(--t2)}
.fx-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:clamp(40px,5vw,96px)}
.fx-s{margin:32px 0 0;padding:0;list-style:none;border-top:1px solid var(--ink)}.fx-s li{display:flex;align-items:center;gap:14px;padding:18px 0;border-bottom:1px solid var(--ln);font-size:clamp(16px,1.15vw,19px)}.fx-s li::before{content:"";flex:none;width:9px;height:9px;background:#e5484e}
.fx-c{margin-top:32px;border-top:1px solid var(--ink)}.fx-c>div{display:grid;gap:6px;padding:16px 0;border-bottom:1px solid var(--ln)}.fx-c s{font-size:15px;color:#8a8d93}.fx-c b{display:flex;align-items:center;gap:10px;font-size:clamp(16px,1.15vw,19px);font-weight:500}.fx-c b::before{content:"";width:9px;height:9px;background:#266df1}
.fx-st{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:clamp(40px,4vw,72px)}.fx-k{padding:22px 24px 10px;border-radius:16px;background:#fff;box-shadow:0 0 0 1px #e3e5e9}.fx-k.d{background:#101010;color:#fff;box-shadow:none}
.fx-k>p{margin:0;font:500 11.5px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:#8a8d93}.fx-k ol{margin:14px 0 0;padding:0;list-style:none;counter-reset:fx}.fx-k li{counter-increment:fx;display:flex;gap:14px;padding:14px 0;border-top:1px solid #ececef;font-size:16px}.fx-k.d li{border-top-color:#2a2b30}.fx-k li::before{content:"0" counter(fx);font:500 12px/1.5 "Geist Mono",monospace;color:#266df1}.fx-k.d li::before{color:#7fa8f7}
.fx-path{display:grid;grid-template-columns:1fr 40px 1fr 40px 1fr;align-items:center;margin-top:28px}.fx-path>div{display:grid;gap:4px;padding:14px 16px;border:1px solid #17181a;background:#fff}.fx-path span{font:500 11px/1 "Geist Mono",monospace;color:#266df1}.fx-path b{font-size:15px}.fx-path em{font:500 11px/1.3 "Geist Mono",monospace;font-style:normal;color:#8a8d93}.fx-path i{height:1px;background:#17181a}
.fx-ql{display:grid;grid-template-columns:1fr 1fr;gap:0 clamp(32px,4vw,72px);margin:clamp(40px,4vw,72px) 0 0;border-top:1px solid var(--ink)}.fx-ql>div{padding:20px 0;border-bottom:1px solid var(--ln)}
.fx-ql dt{font-size:clamp(16px,1.15vw,19px);font-weight:600;letter-spacing:-.01em}.fx-ql dd{margin:8px 0 0;font-size:15.5px;line-height:1.5;color:var(--t2)}
@media(max-width:860px){.fx-d,.fx-st,.fx-ql{grid-template-columns:minmax(0,1fr)}.fx-d>div+div{padding-left:0;border-left:0;border-top:1px solid var(--ln);margin-top:18px}.fx-path{grid-template-columns:1fr}.fx-path i{width:1px;height:18px;margin-left:20px}}

/* figure captions */
.figc{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;margin:clamp(28px,2.6vw,44px) 0 0;padding-top:12px;border-top:1px solid #e3e5e9;font:500 11.5px/1.45 "Geist Mono",monospace;color:#8a8d93;text-align:left}
.ahu-f{flex-wrap:wrap}.ahu-f .figc{flex-basis:100%;margin-top:8px}.figc span{color:#266df1}.figc b{font-weight:500;color:#17181a}.figc.dkc{border-top-color:#2a2b30;color:#8f9197}.figc.dkc span{color:#7fa8f7}.figc.dkc b{color:#fff}
/* ============ /patterns ============ */
/* diagram upgrades */
.pz-dh{background:#fff}.pz-dh h2{margin-top:18px}
.dz-race{--e:clamp(0,var(--p,1)*1.6,1);display:grid;gap:18px;padding:30px 0 10px}.dz-trk{display:grid;grid-template-columns:5em 1fr;align-items:center;gap:16px}.dz-trk b{font:500 12px/1 "Geist Mono",monospace;color:#6f7177}
.dz-ln{position:relative;height:28px;border-left:1px solid #17181a;border-right:1px solid #17181a}.dz-ln::before{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:#17181a}
.dz-ht{position:absolute;left:0;top:4px;width:calc(var(--e)*100%);height:20px;background:repeating-linear-gradient(-45deg,#a3a6ad 0 1px,transparent 1px 7px)}
.dz-n{position:absolute;top:50%;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;background:#fff;box-shadow:0 0 0 1.5px #17181a}.dz-n.e{background:#17181a}.dz-n.b{background:#266df1;box-shadow:0 0 0 1.5px #266df1}
.dz-bar{position:absolute;left:0;top:10px;width:.6%;height:8px;background:#266df1}
.dz-t{position:absolute;top:calc(100% + 8px);font:500 11.5px/1 "Geist Mono",monospace;color:#17181a;white-space:nowrap}.dz-t.r{transform:translateX(-100%)}.dz-t.b{top:auto;bottom:calc(100% + 6px);color:#266df1}
.dz-dim{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;margin:16px 0 4px 6em;padding-left:16px}.dz-dim i{height:1px;background:#17181a;position:relative}.dz-dim i::before,.dz-dim i::after{content:"";position:absolute;top:-4px;width:1px;height:9px;background:#17181a}.dz-dim i::before{left:0}.dz-dim i::after{right:0}.dz-dim span{font:500 13px/1 "Geist Mono",monospace}
.dz-hm{position:relative;display:grid;grid-template-columns:3.6em 1fr;gap:8px}.dz-ax{display:grid;grid-template-rows:repeat(12,1fr);font:500 10.5px/1 "Geist Mono",monospace;color:#8a8d93}.dz-ax span{display:flex;align-items:center}
.dz-g{position:relative;display:grid;grid-template-columns:repeat(30,1fr);gap:3px}.dz-g .c{display:grid;grid-template-rows:repeat(12,1fr);gap:3px}.dz-g i{aspect-ratio:1;background:#f0f1f4}.dz-g i.a{background:#cfdcfd}.dz-g i.b{background:#266df1}.dz-g i.u{background:#e5484e;outline:1.5px solid #e5484e;outline-offset:2px}
.dz-band{position:absolute;left:0;right:0;top:50%;height:42%;pointer-events:none;background:repeating-linear-gradient(-45deg,rgba(23,24,26,.22) 0 1px,transparent 1px 8px);box-shadow:inset 0 1px 0 #17181a}.dz-band span{position:absolute;right:0;top:-18px;font:500 11px/1 "Geist Mono",monospace;color:#6f7177}
.dz-call{position:absolute;padding:4px 8px;background:#fff;box-shadow:0 0 0 1px #17181a;font:500 11px/1 "Geist Mono",monospace;white-space:nowrap;transform:translate(14px,-50%)}.dz-call::before{content:"";position:absolute;right:100%;top:50%;width:14px;height:1px;background:#17181a}
.dz-tx{grid-column:2;display:flex;justify-content:space-between;font:500 10.5px/1 "Geist Mono",monospace;color:#8a8d93}
.dz-sc{position:relative;aspect-ratio:2.4/1}.dz-sc svg{position:absolute;inset:0;width:100%;height:100%}
.dz-w{--e:clamp(0,calc((var(--p,1) - var(--i,0)*.06)*3),1);fill:none;stroke:rgba(255,255,255,.5);stroke-width:1.2;vector-effect:non-scaling-stroke;opacity:var(--e)}
.dz-nd{position:absolute;display:grid;gap:6px;padding:12px 14px;width:14%;box-sizing:border-box;border:1px solid rgba(255,255,255,.55);background:#101010;transform:translate(0,-50%)}.dz-nd i{position:absolute;left:-5px;top:50%;width:9px;height:9px;margin-top:-4.5px;background:#fff}
.dz-nd b{font:500 11.5px/1 "Geist Mono",monospace;color:#7fa8f7}.dz-nd span{font-size:15px;color:#fff}
.dz-out{--v:clamp(0,calc((var(--p,1) - .3 - var(--i)*.06)*5),1);position:absolute;left:78%;display:flex;align-items:center;gap:10px;padding:8px 12px;border:1px solid currentColor;background:#101010;font:500 12px/1 "Geist Mono",monospace;transform:translateY(-50%);opacity:var(--v)}.dz-out i{width:8px;height:8px;background:currentColor}.dz-out b{font-weight:500}
.dz-out.xb{color:#7fa8f7}.dz-out.xa{color:#fff}.dz-out.xu{color:#e5484e}.dz-out.xn{color:#8f9197}
.dz-day{position:relative;padding:34px 0 0}.dz-pl{position:relative;height:200px}.dz-hb{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(-45deg,rgba(23,24,26,.25) 0 1px,transparent 1px 8px);opacity:clamp(0,calc(var(--p,1)*2 - .2),1)}.dz-hb.k{background:repeating-linear-gradient(-45deg,rgba(23,24,26,.45) 0 1px,transparent 1px 6px)}.dz-hb span{position:absolute;left:50%;top:-24px;transform:translateX(-50%);font:500 11px/1 "Geist Mono",monospace;color:#4a4d53;white-space:nowrap}.dz-bl{position:absolute;left:0;right:0;top:70%;height:1px;background:#17181a}.dz-mk{--v:clamp(0,calc((var(--p,1)*1.6 - var(--i)*.06)*4),1);position:absolute;top:70%;width:10px;height:10px;margin:-5px 0 0 -5px;background:#266df1;opacity:var(--v)}.dz-mk.m{background:#fff;box-shadow:0 0 0 1.5px #e5484e}.dz-dm{position:absolute;bottom:0;height:1px;background:#17181a}.dz-dm::before,.dz-dm::after{content:"";position:absolute;top:-4px;width:1px;height:9px;background:#17181a}.dz-dm::before{left:0}.dz-dm::after{right:0}.dz-dm span{position:absolute;left:50%;top:-20px;transform:translateX(-50%);padding:0 6px;background:#f3f4f6;font:500 11.5px/1 "Geist Mono",monospace;white-space:nowrap}
.dz-x{display:flex;justify-content:space-between;margin-top:10px;font:500 10.5px/1 "Geist Mono",monospace;color:#8a8d93}
@media(max-width:860px){.dz-sc{aspect-ratio:1/1.1}.dz-nd{min-width:0;padding:8px 9px}.dz-nd span{font-size:12px}.dz-out{left:70%;font-size:10px;padding:6px 8px}.dz-call{font-size:9.5px}.dz-band span{display:none}.dz-dim{margin-left:0}.dz-t{font-size:10px}.dz-hm{grid-template-columns:2.8em 1fr}}

.pz-top{background:#fff}.pz-ti{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(80px,7vw,130px) var(--pad) clamp(48px,4vw,80px)}
.pz-ti h1{margin:20px 0 0;font-size:clamp(46px,5.4vw,96px);line-height:.96;font-weight:600;letter-spacing:-.05em}.pz-ti .sub{margin:22px 0 0;max-width:34em;font-size:clamp(16px,1.12vw,20px);line-height:1.45;color:var(--t2)}
.pz-ix{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;margin-top:40px;border-top:1px solid var(--ln)}.pz-ix a{display:flex;gap:10px;padding:12px 10px 12px 0;border-bottom:1px solid var(--ln);font-size:14px;color:var(--ink)}.pz-ix i{font:500 11px/1.6 "Geist Mono",monospace;font-style:normal;color:#266df1}
.pz-have{margin:22px 0 0;max-width:60em;font:500 12px/1.6 "Geist Mono",monospace;color:var(--t3)}
.pz-s{position:relative;border-top:1px solid var(--ln)}.pz-s.wh{background:#fff}.pz-s.gy{background:#f3f4f6}.pz-s.dt{background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}.pz-s.dk{background:#101010;color:#fff;border-top-color:#101010}
.pz-s.dk::after{content:"";position:absolute;left:0;right:0;bottom:0;height:160px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.pz-i{position:relative;z-index:1;border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(72px,6vw,120px) var(--pad)}.pz-s.dk .pz-i{border-color:var(--dl)}
.pz-lab{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 14px;margin-bottom:clamp(36px,3.4vw,60px);padding-bottom:14px;border-bottom:1px dashed #c9ccd3}.pz-s.dk .pz-lab{border-bottom-color:#3a3b40}
.pz-lab span{font:500 12px/1 "Geist Mono",monospace;color:#266df1}.pz-s.dk .pz-lab span{color:#7fa8f7}.pz-lab b{font-size:15px;font-weight:600}.pz-lab em{margin-left:auto;font:500 11.5px/1.3 "Geist Mono",monospace;font-style:normal;color:#8a8d93}
.pz-s h2{margin:0;max-width:13em;font:400 clamp(34px,3.6vw,64px)/1.04 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.pz-s h2+p,.pz-two p{margin:18px 0 0;max-width:28em;font-size:clamp(16px,1.1vw,19px);line-height:1.5;color:var(--t2)}.pz-s.dk p{color:#a3a5aa}
.pz-two{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(32px,5vw,96px);align-items:center}.pz-two.r>:first-child{order:2}
.pz-hd{margin-bottom:clamp(36px,3.6vw,64px)}
.pz-cap{display:flex;gap:12px;align-items:baseline;margin:28px 0 0;padding-top:12px;border-top:1px solid var(--ln);font:500 11.5px/1.4 "Geist Mono",monospace;color:#8a8d93}.pz-s.dk .pz-cap{border-top-color:var(--dl)}.pz-cap span{color:#266df1}.pz-s.dk .pz-cap span{color:#7fa8f7}.pz-cap b{font-weight:500;color:var(--ink)}.pz-s.dk .pz-cap b{color:#fff}
.pz-fig{position:relative;margin:0}.pz-fig svg{display:block;width:100%;height:auto;overflow:visible}
.pz-tg{position:absolute;transform:translate(-50%,-50%);padding:5px 9px;border-radius:6px;background:#fff;color:#17181a;font:500 11.5px/1 "Geist Mono",monospace;white-space:nowrap}.pz-tg.o{background:transparent;color:#7fa8f7;transform:translate(-100%,-50%)}.pz-tg.d{background:transparent;color:#17181a}.pz-tg.b{background:#17181a;color:#fff}
.pz-note{margin:16px 0 0;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
/* P01 */
.pz-ann{display:flex;align-items:center;justify-content:center;gap:12px;padding:10px 16px;border-radius:10px;background:#101010;color:#fff;font-size:13.5px}.pz-new{padding:4px 8px;border-radius:999px;background:#266df1;font:500 10.5px/1 "Geist Mono",monospace}.pz-ann a{color:#7fa8f7;text-decoration:underline;text-underline-offset:3px}
.pz-mh{padding:60px 0 10px;text-align:center}.pz-mh h2{margin:16px auto 0;font:600 clamp(40px,4.4vw,72px)/1 inherit;letter-spacing:-.045em}
/* P02 */
.pz-chn{position:sticky;top:64px;z-index:2;display:flex;gap:4px;margin-bottom:48px;padding:6px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px var(--ln)}.pz-chn a{flex:1;display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:8px;font-size:13.5px;color:#6f7177}.pz-chn a i{font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#9a9da3}.pz-chn a.on{background:#f3f4f6;color:#17181a;font-weight:600}.pz-chn a.on i{color:#266df1}
.pz-sub{margin:26px 0 0!important;font:500 11.5px/1 "Geist Mono",monospace!important;text-transform:uppercase;letter-spacing:.06em;color:#8a8d93!important}.pz-cols{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:16px;padding-top:16px;border-top:1px solid var(--ln)}.pz-cols p{margin:0;font-size:17px;line-height:1.55;color:var(--t2)}
/* P03 */
.pz-st{--v:clamp(0,calc(var(--p,1)*2),1);padding:clamp(56px,6vw,100px) 0;border-top:1px solid var(--ink);border-bottom:1px solid var(--ink);text-align:center}.pz-st p{margin:0 auto;max-width:16em;font:400 clamp(36px,4.6vw,84px)/1.04 Georgia,"Times New Roman",serif;letter-spacing:-.035em;opacity:var(--v);transform:translateY(calc((1 - var(--v))*16px))}
/* P04 P05 rings */
.pz-rg{--v:clamp(0,calc((var(--p,1) - var(--i)*.05)*4),1);fill:none;stroke:rgba(255,255,255,.35);stroke-width:1;vector-effect:non-scaling-stroke;opacity:var(--v);transform-origin:300px 300px;transform:scale(calc(.6 + var(--v)*.4))}
.pz-rg:nth-child(n+6){stroke:#7fa8f7;stroke-dasharray:3 5}.pz-core{fill:#fff}
.pz-s.gy .pz-rg{stroke:rgba(23,24,26,.3)}.pz-s.gy .pz-rg:nth-child(n+6){stroke:rgba(23,24,26,.3)}.pz-s.gy .pz-rg:nth-child(n+8){stroke:#266df1;stroke-dasharray:3 5}
/* P06 */
.pz-bl{--o:clamp(0,1 - abs(var(--p,1)*3.2 - var(--k)),1);fill:none;stroke:#17181a;stroke-width:1.5;vector-effect:non-scaling-stroke;opacity:calc(var(--o)*.95 + .05)}.pz-bl:last-child{stroke:#266df1;stroke-width:2}
.pz-wk{display:flex;gap:6px;margin-top:22px}.pz-wk span{--o:clamp(0,1 - abs(var(--p,1)*3.2 - var(--k)),1);padding:6px 10px;border-radius:999px;font:500 11.5px/1 "Geist Mono",monospace;background:color-mix(in srgb,#17181a calc(var(--o)*100%),#f3f4f6);color:color-mix(in srgb,#fff calc(var(--o)*100%),#8a8d93)}
.pz-sh{}.pz-s .pz-two:has(.pz-sh){--p:inherit}
/* P07 layers */
.pz-ly{height:440px}.pz-pl{--e:clamp(0,var(--p,1)*1.6,1);position:absolute;left:8%;right:30%;top:calc(4% + var(--k)*(14% + var(--e)*12%));height:44%}
.pz-pl i{position:absolute;inset:0;border-radius:18px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.14),0 30px 40px -30px rgba(30,40,110,.35);transform:rotateX(60deg) rotateZ(-40deg) scale(.9)}.pz-pl:nth-child(1) i{background:#17181a}.pz-pl:nth-child(2) i{background:#eef3fe;box-shadow:0 0 0 1px #9fbcf5}
.pz-pl span{position:absolute;left:calc(100% + 8px);top:50%;display:flex;align-items:center;gap:8px;transform:translateY(-50%);font:500 11.5px/1 "Geist Mono",monospace;color:#17181a;white-space:nowrap}.pz-pl span::before{content:"";width:28px;height:1px;background:#17181a}
.pz-ol{margin:22px 0 0;padding:0;list-style:none;border-top:1px solid var(--ln)}.pz-ol li{display:grid;grid-template-columns:3em 1fr;gap:2px 10px;padding:16px 0;border-bottom:1px solid var(--ln)}.pz-ol span{grid-row:1/3;font:500 12px/1.6 "Geist Mono",monospace;color:#266df1}.pz-ol b{font-size:16px}.pz-ol p{margin:0!important;font-size:15px!important}
/* P08 hub */
.pz-hub{aspect-ratio:2/1}.pz-hub svg{position:absolute;inset:0;width:100%;height:100%}.pz-sp{--e:clamp(0,calc((var(--p,1) - var(--i)*.05)*4),1);fill:none;stroke:rgba(255,255,255,.3);stroke-width:1.5;vector-effect:non-scaling-stroke;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--e))}
.pz-sd{fill:none;stroke:#7fa8f7;stroke-width:6;stroke-linecap:round;vector-effect:non-scaling-stroke;stroke-dasharray:.001 .999;animation:pzsd 2.6s var(--dl) linear infinite;opacity:clamp(0,calc((var(--p,1) - .5)*4),1)}@keyframes pzsd{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.pz-hc{position:absolute;left:50%;top:55%;display:grid;gap:4px;padding:18px 22px;border-radius:14px;background:#fff;color:#17181a;text-align:center;transform:translate(-50%,-50%)}.pz-hc b{font:400 24px/1 Georgia,"Times New Roman",serif}.pz-hc span{font:500 11px/1 "Geist Mono",monospace;color:#266df1}
.pz-hn{position:absolute;transform:translate(-50%,-50%);padding:9px 14px;border-radius:10px;background:#1b1c1f;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);font-size:14px}
/* P09 globe */
.pz-gb{max-width:520px;margin:0 auto}.pz-go{fill:#151517;stroke:rgba(255,255,255,.3);stroke-width:1.2}.pz-gp{fill:none;stroke:rgba(255,255,255,.14);stroke-width:1}
.pz-gm{fill:none;stroke:rgba(255,255,255,.22);stroke-width:1;animation:pzgm 12s linear infinite}@keyframes pzgm{0%{rx:180px}25%{rx:0px}50%{rx:180px}75%{rx:0px}100%{rx:180px}}
.pz-gn{position:absolute;display:flex;align-items:center;gap:7px;transform:translate(-50%,-50%);padding:7px 11px;border-radius:999px;background:#fff;color:#17181a;font-size:13px;white-space:nowrap;box-shadow:0 10px 30px -10px rgba(0,0,0,.6)}.pz-gn i{font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;color:#266df1}
/* P10 curve */
.pz-cv{aspect-ratio:5/3}.pz-cv svg{position:absolute;inset:0;width:100%;height:100%}.pz-ax{fill:none;stroke:#c9ccd3;stroke-width:1;vector-effect:non-scaling-stroke}
.pz-cl{fill:none;stroke:#266df1;stroke-width:2;vector-effect:non-scaling-stroke;stroke-dasharray:1;stroke-dashoffset:calc(1 - clamp(0,var(--p,1)*1.5,1))}.pz-ch{fill:rgba(38,109,241,.06);opacity:clamp(0,calc(var(--p,1)*1.5 - .5),1)}
.pz-cm{--v:clamp(0,calc((var(--p,1)*1.5 - var(--i)*.2)*4),1);position:absolute;display:flex;align-items:center;gap:6px;transform:translate(-8px,-140%);font:500 11.5px/1 "Geist Mono",monospace;opacity:var(--v)}.pz-cm i{position:absolute;left:4px;top:calc(100% + 6px);width:8px;height:8px;border-radius:2px;background:#266df1}
/* P11 */
.pz-pl5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid var(--ink)}.pz-pl5>div{--v:clamp(0,calc((var(--p,1) - var(--i)*.06)*4),1);padding:22px 18px 0 0;opacity:calc(.2 + var(--v)*.8)}.pz-pl5 span{font:500 12px/1 "Geist Mono",monospace;color:#266df1}.pz-pl5 h3{margin:16px 0 0;font:400 26px/1.1 Georgia,"Times New Roman",serif}.pz-pl5 p{margin:10px 0 0;font-size:15px;line-height:1.45;color:var(--t2)}
/* P12 */
.pz-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:40px}.pz-chips span{padding:8px 13px;border-radius:999px;background:#fff;box-shadow:0 0 0 1px #e1e3e8;font:500 12px/1 "Geist Mono",monospace}
.pz-p3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px;border-top:1px solid var(--ln);padding-top:24px}.pz-p3 span{font:500 12px/1 "Geist Mono",monospace;color:#266df1}.pz-p3 h3{margin:14px 0 0;font:400 30px/1.1 Georgia,"Times New Roman",serif}.pz-p3 p{margin:10px 0 0;font-size:15.5px;line-height:1.5;color:var(--t2)}
/* P13 tabs */
.pz-tabs input{position:absolute;opacity:0;pointer-events:none}.pz-tl{display:flex;gap:6px;border-bottom:1px solid var(--ln)}
.pz-tl label{display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:2px solid transparent;margin-bottom:-1px;font-size:15px;color:#6f7177;cursor:pointer}.pz-tl label i{display:grid;place-items:center;width:22px;height:22px;border-radius:6px;background:#f3f4f6;font:500 11px/1 "Geist Mono",monospace;font-style:normal}
#pz-t0:checked~.pz-tl label[for=pz-t0],#pz-t1:checked~.pz-tl label[for=pz-t1],#pz-t2:checked~.pz-tl label[for=pz-t2],#pz-t3:checked~.pz-tl label[for=pz-t3],#pz-t4:checked~.pz-tl label[for=pz-t4]{color:#17181a;font-weight:600;border-bottom-color:#17181a}
#pz-t0:checked~.pz-tl label[for=pz-t0] i,#pz-t1:checked~.pz-tl label[for=pz-t1] i,#pz-t2:checked~.pz-tl label[for=pz-t2] i,#pz-t3:checked~.pz-tl label[for=pz-t3] i,#pz-t4:checked~.pz-tl label[for=pz-t4] i{background:#266df1;color:#fff}
.pz-tb{margin-top:24px;padding:26px;border-radius:16px;background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px;box-shadow:inset 0 0 0 1px var(--ln)}.pz-tp{display:none;max-width:640px;margin:0 auto;padding:18px 20px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px #e6e7eb,0 30px 60px -40px rgba(30,40,110,.5);animation:pztp .4s ease both}@keyframes pztp{from{opacity:0;transform:translateY(8px)}}
#pz-t0:checked~.pz-tb .pz-tp0,#pz-t1:checked~.pz-tb .pz-tp1,#pz-t2:checked~.pz-tb .pz-tp2,#pz-t3:checked~.pz-tb .pz-tp3,#pz-t4:checked~.pz-tb .pz-tp4{display:block}
.pz-tph{display:flex;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid #ececef}.pz-tph span{font:500 11px/1 "Geist Mono",monospace;color:#9a9da3}.pz-tp .r{display:grid;grid-template-columns:6em 1fr auto;gap:12px;padding:12px 0;border-bottom:1px solid #f0f0f2;font-size:14px}.pz-tp .r:last-child{border-bottom:0}.pz-tp time{font:500 11.5px/1.4 "Geist Mono",monospace;color:#8a8d93}.pz-tp em{font:500 11.5px/1.4 "Geist Mono",monospace;font-style:normal;color:#266df1}
/* P14 stats */
.pz-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--dl)}.pz-stats>div{padding:26px 20px 0 0;border-right:1px solid var(--dl)}.pz-stats>div:last-child{border-right:0}.pz-stats b{display:block;font-size:clamp(44px,4.6vw,80px);font-weight:600;letter-spacing:-.05em;line-height:1}.pz-stats>div:last-child b{color:#7fa8f7}.pz-stats span{display:block;margin-top:12px;font:500 12px/1.4 "Geist Mono",monospace;color:#8f9197}
/* P15 approvals */
.pz-ap{position:relative;display:grid;gap:14px}.pz-ac{--v:clamp(0,calc((var(--p,1) - var(--i)*.15)*3),1);padding:18px 20px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px #e6e7eb,0 30px 50px -36px rgba(30,40,110,.5);opacity:var(--v);transform:translateY(calc((1 - var(--v))*20px)) rotate(calc((var(--i) - .5)*1.2deg))}
.pz-ac .h{display:flex;justify-content:space-between;gap:10px;margin:0!important;font-size:14px!important}.pz-ac .h b{color:#17181a}.pz-ac .h span{font:500 11px/1.4 "Geist Mono",monospace;color:#8a8d93}.pz-ac .m{margin:12px 0 0!important;font-size:15px!important;line-height:1.45;color:#17181a!important}
.pz-ac .f{display:flex;gap:8px;margin:14px 0 0!important}.pz-ac .f a{padding:8px 12px;border-radius:8px;box-shadow:inset 0 0 0 1px #e1e3e8;font-size:13px;color:#17181a}.pz-ac .f a.y{background:#17181a;color:#fff;box-shadow:none}
/* P16 floating */
.pz-fc{position:relative;height:460px;display:grid;place-items:center}.pz-fc h2{position:relative;z-index:0;text-align:center}
.pz-fk{position:absolute;z-index:1;width:250px;padding:16px 18px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07),0 30px 60px -30px rgba(30,40,110,.45);animation:pzbob 6s ease-in-out infinite}
.pz-fk.a{left:6%;top:6%}.pz-fk.b{right:6%;top:18%;animation-delay:-2s}.pz-fk.c{left:30%;bottom:2%;animation-delay:-4s}@keyframes pzbob{50%{transform:translateY(-10px)}}
.pz-fk b{display:block;font-size:15px}.pz-fk span{font:500 11.5px/1.6 "Geist Mono",monospace;color:#8a8d93}.pz-fk p{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}.pz-fk i{padding:5px 9px;border-radius:999px;background:#f3f4f6;font:500 11px/1 "Geist Mono",monospace;font-style:normal}.pz-fk i.b{background:#eef3fe;color:#266df1}.pz-fk i.u{background:#fdf0f0;color:#e5484e}
/* P17 Q and A */
.pz-qa{display:flex;flex-direction:column;gap:12px;padding:22px;border-radius:16px;background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px;box-shadow:inset 0 0 0 1px var(--ln)}
.pz-qa .q{align-self:flex-end;max-width:80%;margin:0!important;padding:12px 15px;border-radius:14px;border-bottom-right-radius:4px;background:#17181a;color:#fff!important;font-size:15px!important}
.pz-qa .th{--v:clamp(0,calc((var(--p,1) - .25)*8),1);--w:clamp(0,calc((var(--p,1) - .5)*8),1);display:flex;align-items:center;gap:5px;margin:0!important;font:500 11.5px/1 "Geist Mono",monospace!important;color:#8a8d93!important;opacity:calc(var(--v) - var(--w)*.6)}.pz-qa .th i{width:5px;height:5px;border-radius:50%;background:#8a8d93;animation:ahkp 1.2s infinite}.pz-qa .th i:nth-child(2){animation-delay:.2s}.pz-qa .th i:nth-child(3){animation-delay:.4s;margin-right:6px}
.pz-qa .a{--v:clamp(0,calc((var(--p,1) - .5)*6),1);padding:16px 18px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px #e6e7eb;opacity:var(--v);transform:translateY(calc((1 - var(--v))*10px))}.pz-qa .a p{margin:0!important;font-size:15px!important;color:#17181a!important}
.pz-qa .pz-bars{display:grid;gap:7px;margin-top:14px}.pz-qa .pz-bars span{display:grid;grid-template-columns:1fr 6em;gap:10px;align-items:center}.pz-qa .pz-bars i{display:block;height:8px;border-radius:4px;background:#eef1f6;position:relative}.pz-qa .pz-bars i::after{content:"";position:absolute;left:0;top:0;bottom:0;width:calc(var(--h)*var(--v));border-radius:4px;background:#266df1}.pz-qa .pz-bars em{font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#6f7177}
/* P18 board */
.pz-bd{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.pz-bd .col{--v:clamp(0,calc((var(--p,1) - var(--i)*.08)*4),1);padding:12px;border-radius:14px;background:#e9ebef;opacity:var(--v);transform:translateY(calc((1 - var(--v))*14px))}
.pz-bd .col>p{display:flex;justify-content:space-between;margin:0 0 10px;padding:4px 4px 0;font-size:13.5px}.pz-bd .col>p span{font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.pz-bd .cd{margin-top:8px;padding:12px 14px;border-radius:10px;background:#fff;box-shadow:0 0 0 1px #e1e3e8}.pz-bd .cd b{display:block;font-size:14px}.pz-bd .cd span{font:500 11px/1.6 "Geist Mono",monospace;color:#266df1}
/* P19 zigzag */
.pz-zz{display:grid;gap:clamp(48px,5vw,90px)}.pz-zz .row{--v:clamp(0,calc(var(--p,1)*2.5),1);display:grid;grid-template-columns:1fr 1fr;gap:clamp(32px,5vw,96px);align-items:center;opacity:var(--v);transform:translateY(calc((1 - var(--v))*20px))}.pz-zz .row.r>:first-child{order:2}
.pz-zz span{font:500 12px/1 "Geist Mono",monospace;color:#266df1}.pz-zz h3{margin:14px 0 0;font:400 clamp(28px,2.4vw,40px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:-.02em}.pz-zz p{margin:12px 0 0;font-size:16px;color:var(--t2)}
.pz-zz .pic{display:grid;place-items:center;aspect-ratio:16/10;border-radius:16px;background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px;box-shadow:inset 0 0 0 1px var(--ln)}.pz-zz .m{display:grid;gap:8px;width:70%}.pz-zz .m p{margin:0;padding:12px 15px;border-radius:14px;font-size:14.5px;line-height:1.4}.pz-zz .m .b{justify-self:start;background:#fff;color:#17181a;box-shadow:0 0 0 1px #e6e7eb}.pz-zz .m .y{justify-self:end;background:#17181a;color:#fff}
/* P20 cards */
.pz-cg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.pz-cg>div{padding:18px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px #e6e7eb}.pz-cg time{font:500 11px/1 "Geist Mono",monospace;color:#266df1}.pz-cg b{display:block;margin-top:12px;font-size:16px}.pz-cg p{margin:8px 0 0;font-size:14px;line-height:1.45;color:var(--t2)}
/* P21 strip */
.pz-ts{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent);mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}.pz-tt{display:flex;gap:44px;width:max-content;animation:ahut 40s linear infinite}.pz-tt span{font-size:clamp(18px,1.6vw,24px);font-weight:600;letter-spacing:-.02em;color:#6f7177;white-space:nowrap}
/* P22 horizon */
.pz-hzs .pz-i{padding-bottom:0}.pz-hz{position:relative;height:clamp(520px,52vw,720px);overflow:hidden}
.pz-fl{position:absolute;left:-100%;right:-100%;bottom:0;height:150%;background:repeating-linear-gradient(90deg,rgba(255,255,255,.4) 0 1px,transparent 1px 70px),repeating-linear-gradient(0deg,rgba(255,255,255,.4) 0 1px,transparent 1px 70px);transform:perspective(1100px) rotateX(70deg);transform-origin:50% 100%;animation:pzfl 3s linear infinite;-webkit-mask-image:linear-gradient(0deg,#000 45%,transparent 92%);mask-image:linear-gradient(0deg,#000 45%,transparent 92%)}
@keyframes pzfl{to{background-position:0 0,0 70px}}
.pz-mks{position:absolute;inset:0;pointer-events:none}.pz-mks i{position:absolute;left:50%;top:71%;width:16px;height:16px;margin:-8px 0 0 -8px;border:1.5px solid #7fa8f7;opacity:0;animation:pzmk 6.6s cubic-bezier(.55,0,.9,.6) infinite}
@keyframes pzmk{0%{opacity:0;transform:translate(calc(var(--x)*.05),0) scale(.2)}15%{opacity:1}100%{opacity:1;transform:translate(var(--x),32vh) scale(2.6)}}
.pz-ht{position:relative;z-index:1;padding-top:clamp(40px,5vw,90px);text-align:center}.pz-ht h2{margin:0 auto;max-width:12em;font:400 clamp(40px,5vw,92px)/1.02 Georgia,"Times New Roman",serif}.pz-ht .cta{display:flex;justify-content:center;gap:10px;margin-top:28px}
.pz-hzs .pz-cap{position:relative;z-index:1;margin:0;padding:12px 0 24px}
@media(max-width:860px){.pz-ix{grid-template-columns:1fr 1fr}.pz-two,.pz-cols,.pz-p3,.pz-zz .row{grid-template-columns:minmax(0,1fr)}.pz-two.r>:first-child,.pz-zz .row.r>:first-child{order:0}.pz-lab em{margin-left:0;width:100%}
.pz-chn{overflow-x:auto}.pz-chn a{flex:none}.pz-pl5{grid-template-columns:1fr 1fr}.pz-stats{grid-template-columns:1fr 1fr}.pz-stats>div{border-right:0;padding-bottom:20px}.pz-bd,.pz-cg{grid-template-columns:1fr 1fr}.pz-tl{overflow-x:auto}.pz-tl label{flex:none;padding:10px}
.pz-hub{aspect-ratio:1}.pz-hn{font-size:12px;padding:6px 9px}.pz-fc{height:auto;display:grid;gap:12px;padding-bottom:10px}.pz-fk{position:static;width:auto;animation:none}.pz-ly{height:320px}.pz-gn{font-size:11px}.pz-tb{padding:12px}}
/* the details grid */
.ahg{border-top:1px solid var(--ln);background:#fff}.ahg-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.ahg-h h2{margin:22px 0 0;max-width:12em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.ahg-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:clamp(48px,4.6vw,84px)}
.ahg-c{--v:clamp(0,calc(var(--p,1)*3),1);display:flex;flex-direction:column;border-radius:16px;background:#f6f7f9;box-shadow:inset 0 0 0 1px #eceef1;overflow:hidden;opacity:var(--v);transform:translateY(calc((1 - var(--v))*18px))}.ahg-c.w2{grid-column:span 2}
.ahg-v{position:relative;flex:1;min-height:250px;padding:26px 24px 0;background:#fcfcfd radial-gradient(circle,#d8dbe2 .8px,transparent 1.2px) 0 0/10px 10px;border-bottom:1px solid #eceef1}
.ahg-t{padding:20px 24px 22px}.ahg-t h3{margin:0;font-size:clamp(17px,1.25vw,20px);font-weight:600;letter-spacing:-.015em}.ahg-t p{margin:6px 0 0;font-size:15px;line-height:1.45;color:var(--t2)}
.ahg-chat{display:flex;flex-direction:column;justify-content:center;gap:12px;padding-bottom:26px}.ahg-chat p{max-width:62%;margin:0;padding:12px 15px;border-radius:14px;font-size:14.5px;line-height:1.42}
.ahg-chat .in{align-self:flex-start;background:#fff;box-shadow:0 0 0 1px #e6e7eb;border-bottom-left-radius:4px}.ahg-chat .out{align-self:flex-end;background:#17181a;color:#fff;border-bottom-right-radius:4px}
.ahg-chat>span{align-self:flex-end;font:500 11px/1 "Geist Mono",monospace;color:#266df1}
.ahg-rules{display:grid;align-content:start;gap:0;padding:18px 18px 10px}.ahg-rules>div{--q:clamp(0,calc((var(--p,1) - .2 - var(--i)*.06)*8),1);display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 12px;border-radius:10px;background:#fff;box-shadow:0 0 0 1px #eceef1;margin-bottom:6px}
.ahg-rules p{display:grid;gap:3px;margin:0}.ahg-rules b{font-size:13.5px;font-weight:600}.ahg-rules span{font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}
.ahg-rules i{flex:none;position:relative;width:30px;height:18px;border-radius:9px;background:#dfe1e6}.ahg-rules i::after{content:"";position:absolute;left:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2)}
.ahg-rules .on i{background:color-mix(in srgb,#266df1 calc(var(--q)*100%),#dfe1e6)}.ahg-rules .on i::after{transform:translateX(calc(var(--q)*12px))}.ahg-rules .off span{color:#e5484e}
.ahg-one{display:grid;align-content:center;gap:14px;padding-bottom:22px}.ahg-one .ahg-pp{display:flex;align-items:center;gap:10px}.ahg-one .ahg-pp i{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#17181a;color:#fff;font:600 12px/1 inherit;font-style:normal}.ahg-one .ahg-pp b{font-size:15px}.ahg-one .ahg-pp span{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;color:#266df1}
.ahg-one .ahg-st{position:relative;display:grid;gap:8px;padding-left:16px}.ahg-one .ahg-st::before{content:"";position:absolute;left:5px;top:8px;bottom:8px;width:1.5px;background:#d3d6de}
.ahg-one .ahg-st span{--q:clamp(0,calc((var(--p,1) - .2)*6 - var(--i,0)),1);display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:10px;background:#fff;box-shadow:0 0 0 1px #eceef1;font-size:13.5px}
.ahg-one svg,.ahg-log svg{flex:none;width:15px;height:15px;fill:none;stroke:#4a4d53;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.ahg-num{display:grid;align-content:center;justify-items:center;gap:10px;padding-bottom:22px;text-align:center}.ahg-nm{margin:0;white-space:nowrap;padding:14px 20px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px #e6e7eb,0 14px 30px -20px rgba(30,40,110,.4);font:500 clamp(20px,1.7vw,26px)/1 "Geist Mono",monospace;letter-spacing:-.02em}
.ahg-num>span{font-size:13.5px;color:var(--t2)}.ahg-num .ahg-ch{display:flex;gap:6px;margin-top:4px}.ahg-num .ahg-ch i{padding:6px 10px;border-radius:999px;background:#eef3fe;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#266df1}
.ahg-log{padding:20px 18px 14px}.ahg-log .ahg-hd,.ahg-log .ahg-r{display:grid;grid-template-columns:5em minmax(0,1fr) auto;gap:10px;align-items:center}
.ahg-log .ahg-hd{padding:0 10px 8px;font:500 10.5px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.05em;color:#9a9da3}
.ahg-log .ahg-r{padding:10px;margin-bottom:6px;border-radius:10px;background:#fff;box-shadow:0 0 0 1px #eceef1;font-size:13.5px}.ahg-log time{font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.ahg-log .ahg-r span{display:flex;align-items:center;gap:8px;white-space:nowrap;overflow:hidden}
.ahg-log .ahg-r b{font:500 11px/1 "Geist Mono",monospace;color:#17181a}.ahg-log .ahg-r.xb b{color:#266df1}.ahg-log .ahg-r.xu b{color:#e5484e}
.ahg-x{margin:16px 0 0;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
@media(max-width:1100px){.ahg-g{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.ahg-c.w2{grid-column:span 2}}
@media(max-width:860px){.ahg-g{grid-template-columns:minmax(0,1fr)}.ahg-c.w2{grid-column:auto}.ahg-chat p{max-width:84%}.ahg-v{min-height:0;padding:20px 16px 0}.ahg-chat,.ahg-one,.ahg-num{padding-bottom:18px}.ahg-t{padding:16px 18px 18px}}
/* one message, start to finish */
.ahd{position:relative;background:#101010;color:#fff}
.ahd::after{content:"";position:absolute;left:0;right:0;bottom:0;height:200px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.ahd-i{position:relative;z-index:1;border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(96px,8vw,150px) var(--pad) clamp(120px,9vw,170px)}
.ahd-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.ahd-h .fu-lab{color:#8f9197}.ahd-h h2{margin:22px 0 0;max-width:10em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.ahd-h>p{margin:0;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:#a3a5aa}
.ahd-d{position:relative;aspect-ratio:1200/620;margin-top:clamp(56px,5vw,96px)}
.ahd-d>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.ahd-l{--e:clamp(0,calc((var(--p,1) - var(--s))*5),1);fill:none;stroke:rgba(255,255,255,.28);stroke-width:1.5;vector-effect:non-scaling-stroke;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--e))}
.ahd-m{fill:none;stroke-width:6;stroke-linecap:round;vector-effect:non-scaling-stroke;stroke-dasharray:.001 .999;animation:ahdm 3.6s var(--dl) linear infinite;opacity:clamp(0,calc((var(--p,1) - .6)*4),1)}
@keyframes ahdm{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.ahd-m.xb{stroke:#7fa8f7}.ahd-m.xa{stroke:#fff}.ahd-m.xu{stroke:#e5484e}.ahd-m.xn{stroke:#8f9197}
.ahd-n{--v:clamp(0,calc((var(--p,1) - var(--s))*5),1);position:absolute;top:50%;z-index:1;display:grid;gap:8px;padding:18px 18px 16px;border-radius:14px;background:#1b1c1f;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);transform:translateY(calc(-50% + (1 - var(--v))*12px));opacity:var(--v)}
.ahd-n.a{--s:0;left:1%;width:17.5%}.ahd-n.b{--s:.12;left:23.5%;width:15%}.ahd-n.c{--s:.22;left:43%;width:14%;background:#fff;color:#17181a;box-shadow:none}
.ahd-n p{margin:0;font:500 11px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:#8f9197}.ahd-n b{font-size:clamp(16px,1.3vw,20px);line-height:1.2;font-weight:600;letter-spacing:-.01em}.ahd-n em{font:500 11.5px/1.3 "Geist Mono",monospace;font-style:normal;color:#a3a5aa}.ahd-n.c em{color:#266df1}
.ahd-n .ic{display:flex;gap:6px}.ahd-n .ic svg{flex:none;width:16px;height:16px;fill:none;stroke:#fff;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.ahd-e{--v:clamp(0,calc((var(--p,1) - .36 - var(--i)*.05)*5),1);position:absolute;left:69%;width:26%;z-index:1;padding:14px 16px 13px;border-radius:12px;background:#1b1c1f;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);transform:translate(calc((1 - var(--v))*16px),-50%);opacity:var(--v)}
.ahd-e p{margin:0;font-size:clamp(14px,1.08vw,16.5px);font-weight:500}.ahd-e b{display:flex;align-items:center;gap:7px;margin-top:7px;font:500 12px/1 "Geist Mono",monospace}.ahd-e b::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.ahd-e .ahd-br{display:flex;align-items:center;gap:10px;margin-top:11px}.ahd-e .ahd-br i{flex:1;height:4px;border-radius:2px;background:rgba(255,255,255,.1);position:relative;overflow:hidden;display:block}
.ahd-e .ahd-br i::after{content:"";position:absolute;left:0;top:0;bottom:0;width:calc(var(--w)*var(--v));border-radius:2px;background:currentColor}.ahd-e .ahd-br span{font:500 11.5px/1 "Geist Mono",monospace;color:#a3a5aa}
.ahd-e.xb{color:#7fa8f7}.ahd-e.xa{color:#fff}.ahd-e.xu{color:#e5484e;box-shadow:inset 3px 0 0 #e5484e,inset 0 0 0 1px rgba(255,255,255,.1)}.ahd-e.xn{color:#8f9197}.ahd-e p{color:#fff}
.ahd-x{position:absolute;left:0;bottom:-44px;margin:0;font:500 11px/1 "Geist Mono",monospace;color:#6f7177}
@media(prefers-reduced-motion:reduce){.ahd-m{display:none}}
@media(max-width:860px){.ahd-h{grid-template-columns:minmax(0,1fr)}.ahd-d{aspect-ratio:auto;display:grid;gap:22px}.ahd-d>svg{display:none}
.ahd-n,.ahd-e{position:relative;left:auto!important;top:auto!important;width:auto!important;transform:none;opacity:1}
.ahd-n:not(.a)::before,.ahd-e:first-of-type::before{content:"";position:absolute;left:24px;top:-22px;width:1.5px;height:22px;background:rgba(255,255,255,.28)}
.ahd-e{margin-top:-12px}.ahd-x{position:static;margin-top:6px}}
/* the night, split page: nothing pins the page */
.ahs{position:relative;background:#101010;color:#fff;overflow:clip}
.ahs::after{content:"";position:absolute;left:0;right:0;bottom:0;height:220px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.ahs-w{border-left:1px solid var(--dl);border-right:1px solid var(--dl)}
.ahs-g{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)}
.ahs-l{position:sticky;top:0;height:100vh;padding:0 var(--pad)}
.ahs-lt{padding-top:clamp(96px,13vh,140px)}.ahs-lt .fu-lab{color:#8f9197}.ahs-lt h2{margin:18px 0 0;max-width:9em;font:400 clamp(40px,4.2vw,76px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.ahs-lt>p:last-child{margin:20px 0 0;max-width:22em;font-size:clamp(15.5px,1.08vw,18.5px);line-height:1.45;color:#a3a5aa}
.ahs-c{position:absolute;left:var(--pad);right:0;top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:22px}
.ahs-c::after{content:"";position:absolute;left:100%;top:50%;width:100vw;height:1px;background:linear-gradient(90deg,rgba(255,255,255,.5),rgba(255,255,255,.12) 40%,rgba(255,255,255,0) 90%)}
.ahs-clk{margin:0;font:500 clamp(36px,3.8vw,68px)/1 "Geist Mono",monospace;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.ahs-cnt{display:flex;align-items:baseline;gap:8px;margin:0;padding-left:22px;border-left:1px solid var(--dl);font:500 12.5px/1 "Geist Mono",monospace;color:#8f9197;white-space:nowrap}
.ahs-dg{display:inline-block;height:1.3em;overflow:hidden;font-size:clamp(22px,2vw,32px);line-height:1.3;color:#fff}.ahs-dg>span{display:block;transform:translateY(calc(round(var(--k),1)*-1.3em))}.ahs-dg i{display:block;height:1.3em;font-style:normal}
.ahs-r{position:relative;padding:50vh 0}
.ahs-t{position:relative;height:340vh;margin-left:clamp(20px,3vw,56px)}
.ahs-ln{position:absolute;left:0;top:0;bottom:0;width:1.5px;background:rgba(255,255,255,.2)}
.ahs-h{position:absolute;left:-14px;transform:translate(-100%,-50%);font:500 11.5px/1 "Geist Mono",monospace;color:#6f7177;white-space:nowrap}.ahs-h::after{content:"";position:absolute;right:-12px;top:50%;width:8px;height:1px;background:rgba(255,255,255,.3)}
.ahs-k{--h:clamp(0,calc((var(--p,1) - var(--f))*50),1);position:absolute;left:40px;width:min(380px,calc(100% - 60px));padding:18px 20px;border-radius:14px;background:#1b1c1f;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);transform:translateY(-26px);opacity:calc(.45 + var(--h)*.55)}
.ahs-k::before{content:"";position:absolute;left:-40px;top:25px;width:40px;height:1px;background:rgba(255,255,255,.25)}
.ahs-k::after{content:"";position:absolute;left:-45px;top:21px;width:9px;height:9px;border-radius:50%;background:color-mix(in srgb,#fff calc(var(--h)*100%),#55575c)}
.ahs-k.xu{box-shadow:inset 3px 0 0 #e5484e,inset 0 0 0 1px rgba(255,255,255,.08)}.ahs-k.xu::after{background:color-mix(in srgb,#e5484e calc(var(--h)*100%),#55575c)}
.ahs-k .t{display:flex;align-items:center;gap:8px;margin:0;font:500 12px/1 "Geist Mono",monospace;color:#8f9197}.ahs-k .t svg{width:15px;height:15px;fill:none;stroke:#a3a5aa;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.ahs-k .t time{margin-left:auto}
.ahs-k b{display:block;margin-top:12px;font-size:clamp(17px,1.3vw,20px);line-height:1.3;font-weight:500}
.ahs-k small{display:block;margin-top:8px;padding-left:10px;border-left:1.5px solid rgba(255,255,255,.2);font-size:14px;line-height:1.35;color:#a3a5aa}
.ahs-k em{display:grid;margin-top:12px;font:500 12.5px/1 "Geist Mono",monospace}.ahs-k em>*{grid-area:1/1;display:flex;align-items:center;gap:7px;font-style:normal;text-decoration:none}.ahs-k em>*::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.ahs-k em i{color:#6f7177;opacity:calc(1 - var(--h))}.ahs-k em u{opacity:var(--h)}.ahs-k.xa em u{color:#fff}.ahs-k.xb em u{color:#7fa8f7}.ahs-k.xu em u{color:#e5484e}
.ahs-end{--v:clamp(0,calc(var(--p,1)*2.2),1);position:relative;z-index:1;display:grid;justify-items:center;gap:18px;padding:clamp(40px,4vw,70px) 24px clamp(200px,16vw,280px);border-top:1px solid var(--dl);text-align:center;opacity:var(--v);transform:translateY(calc((1 - var(--v))*20px))}
.ahs-end p{margin:0;max-width:12em;font:400 clamp(44px,5.2vw,96px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.035em}.ahs-end span{max-width:30em;font-size:clamp(16px,1.2vw,21px);line-height:1.45;color:#a3a5aa}
.ahs-g:not(.sp-live){--p:1}
@media(max-width:860px){.ahs-g{grid-template-columns:minmax(0,1fr)}
.ahs-l{top:56px;z-index:2;height:auto;padding:16px 20px 14px;background:#101010;border-bottom:1px solid var(--dl)}.ahs-lt{padding-top:0}.ahs-lt h2{margin-top:10px;font-size:28px}.ahs-lt>p:last-child{display:none}
.ahs-c{position:static;transform:none;margin-top:12px;gap:16px}.ahs-c::after{display:none}.ahs-clk{font-size:30px}.ahs-cnt{padding-left:16px}
.ahs-r{padding:calc(50vh - 48px) 0 calc(50vh - 80px)}.ahs-t{height:400vh;margin-left:62px}.ahs-k{left:22px;width:calc(100% - 38px)}.ahs-k::before{left:-22px;width:22px}.ahs-k::after{left:-27px}.ahs-h{left:-10px}}
/* ============ after hours, fourth pass ============ */
.ahw{background:#fff}.ahw-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(70px,7vw,120px) 0 0}
.ahw-t{text-align:center;padding:0 var(--pad)}.ahw-t .fu-lab{display:inline-block}.ahw h1{margin:22px auto 0;max-width:11em;font-size:clamp(48px,5.6vw,100px);line-height:.96;font-weight:600;letter-spacing:-.05em;white-space:normal}
.ahw .sub{margin:24px auto 0;max-width:32em;font-size:clamp(16px,1.12vw,20px);line-height:1.45;color:var(--t2)}.ahw .cta{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin-top:32px}
.ahw-p{margin-top:clamp(48px,4.6vw,80px);padding:clamp(28px,3vw,56px) clamp(16px,3vw,56px) 0;border-top:1px solid var(--ln);background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
.ahw-app{max-width:1240px;margin:0 auto;border-radius:16px 16px 0 0;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 40px 80px -40px rgba(30,40,110,.35);overflow:hidden;animation:ahwup .9s .1s cubic-bezier(.2,.7,.2,1) both}
@keyframes ahwup{from{opacity:0;transform:translateY(24px)}}
.ahw-bar{display:flex;align-items:center;gap:7px;height:44px;padding:0 16px;border-bottom:1px solid #ececef;font-size:13px}.ahw-bar i{width:10px;height:10px;border-radius:50%;background:#e3e4e8}.ahw-bar b{margin-left:10px;font-weight:600}.ahw-bar span{color:#8a8d93}.ahw-bar em{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#9a9da3}
.ahw-b{display:grid;grid-template-columns:200px minmax(0,1fr) minmax(0,1.15fr);height:clamp(480px,40vw,560px)}
.ahw-s{padding:16px 10px;border-right:1px solid #ececef;background:#fafafb}.ahw-s>p{margin:0 8px 10px;font:500 10.5px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:#9a9da3}
.ahw-s a{display:flex;align-items:center;gap:9px;padding:8px;border-radius:8px;font-size:13px;color:#4a4d53}.ahw-s a.on{background:#fff;box-shadow:0 0 0 1px #e6e7eb;color:#17181a;font-weight:600}
.ahw-s svg,.ahw-l svg,.ahw-dh svg{flex:none;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.ahw-s a span{flex:1}.ahw-s a b{font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}
.ahw-z{display:flex;justify-content:space-between;margin:18px 8px 0;padding-top:14px;border-top:1px solid #ececef;font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.ahw-z b{color:#17181a}
.ahw-l{border-right:1px solid #ececef;overflow:hidden}
.ahw-l .r{display:flex;gap:12px;padding:13px 16px;border-bottom:1px solid #f0f0f2;color:#4a4d53;animation:ahwr .5s calc(.5s + var(--i)*.22s) cubic-bezier(.2,.7,.2,1) both}.ahw-l .r.on{background:#f4f7fe;box-shadow:inset 2px 0 0 #266df1}
@keyframes ahwr{from{opacity:0;transform:translateY(-8px)}}
.ahw-l .r svg{margin-top:2px}.ahw-l .r>div{flex:1;min-width:0}.ahw-l .r p{display:flex;justify-content:space-between;gap:8px;margin:0;font-size:13.5px}.ahw-l .r p b{color:#17181a;font-weight:600}.ahw-l time{font:500 11px/1.4 "Geist Mono",monospace;color:#9a9da3}
.ahw-l .r>div>span{display:block;margin-top:3px;font-size:12.5px;color:#8a8d93;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ahw-l u{display:inline-flex;align-items:center;gap:6px;margin-top:7px;font:500 11px/1 "Geist Mono",monospace;text-decoration:none;color:#17181a;animation:ahwf .4s calc(1s + var(--i)*.22s) both}.ahw-l u::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
@keyframes ahwf{from{opacity:0}}.ahw-l .xb u{color:#266df1}.ahw-l .xu u{color:#e5484e}
.ahw-d{display:flex;flex-direction:column;min-width:0}.ahw-dh{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;border-bottom:1px solid #ececef}.ahw-dh>div{display:flex;align-items:center;gap:10px;font-size:14px}.ahw-dh span{color:#8a8d93;font-size:13px}
.ahw-dh em{padding:6px 10px;border-radius:999px;background:#eef3fe;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#266df1}
.ahw-th{display:flex;flex-direction:column;gap:10px;padding:20px}
.ahw-th p{max-width:78%;margin:0;padding:11px 14px;border-radius:14px;font-size:14px;line-height:1.42;animation:ahwm .45s calc(1.6s + var(--i)*.7s) cubic-bezier(.2,.7,.2,1) both}
@keyframes ahwm{from{opacity:0;transform:translateY(8px)}}
.ahw-th .in{align-self:flex-start;background:#f1f2f4;border-bottom-left-radius:4px}.ahw-th .out{align-self:flex-end;background:#17181a;color:#fff;border-bottom-right-radius:4px}
.ahw-th .bk{align-self:stretch;margin-top:6px;padding:16px 18px;border-radius:12px;box-shadow:inset 0 0 0 1.5px #266df1;animation:ahwm .45s calc(1.6s + 3*.7s) cubic-bezier(.2,.7,.2,1) both}
.ahw-th .bk>p{margin:0;font:500 11px/1 "Geist Mono",monospace;color:#266df1}.ahw-th .bk>b{display:block;margin-top:8px;font-size:20px;letter-spacing:-.02em}
.ahw-th dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:14px 0 0;padding-top:12px;border-top:1px solid #ececef}.ahw-th dt{font:500 10.5px/1 "Geist Mono",monospace;color:#9a9da3}.ahw-th dd{margin:6px 0 0;font-size:13px}
@media(prefers-reduced-motion:reduce){.ahw-app,.ahw-l .r,.ahw-l u,.ahw-th p,.ahw-th .bk{animation:none}}
/* seven ways in, flowing into one inbox */
.ahf{border-top:1px solid var(--ln);background:#f3f4f6}.ahf-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.ahf-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.ahf-h h2{margin:22px 0 0;max-width:11em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.ahf-h>p{margin:0;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.ahf-d{position:relative;aspect-ratio:1200/540;margin-top:clamp(48px,4.6vw,84px);border-radius:18px;background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px;box-shadow:inset 0 0 0 1px var(--ln)}
.ahf-d>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.ahf-l,.ahf-tr{--e:clamp(0,calc((var(--p,1) - .05 - var(--i,0)*.04)*4),1);fill:none;stroke:#b9bdc6;stroke-width:1.5;vector-effect:non-scaling-stroke;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--e))}.ahf-tr{--i:7;stroke:#17181a;stroke-width:2}
.ahf-m{fill:none;stroke:#266df1;stroke-width:5;stroke-linecap:round;vector-effect:non-scaling-stroke;stroke-dasharray:.001 .999;animation:ahfm 3.7s var(--dl) linear infinite;opacity:clamp(0,calc((var(--p,1) - .45)*4),1)}
@keyframes ahfm{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.ahf-n>div{--v:clamp(0,calc((var(--p,1) - var(--i)*.04)*5),1);position:absolute;left:2%;width:23%;display:flex;align-items:flex-start;gap:10px;padding:9px 12px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07),0 12px 26px -20px rgba(30,40,110,.4);transform:translateY(-50%);opacity:var(--v)}
.ahf-n>div>span{display:grid;gap:2px;min-width:0}.ahf-n svg{flex:none;width:18px;height:18px;margin-top:1px;fill:none;stroke:#17181a;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.ahf-n b{font-size:14px;font-weight:600}.ahf-n em{font:500 11px/1.3 "Geist Mono",monospace;font-style:normal;color:#266df1}
.ahf-c{--v:clamp(0,calc((var(--p,1) - .3)*4),1);position:absolute;right:2.5%;top:50%;width:27%;padding:16px 16px 12px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 30px 60px -36px rgba(30,40,110,.5);transform:translateY(calc(-50% + (1 - var(--v))*14px));opacity:var(--v)}
.ahf-ch{display:flex;justify-content:space-between;align-items:baseline;padding-bottom:10px;border-bottom:1px solid #ececef}.ahf-ch b{font-size:15px}.ahf-ch span{font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}
.ahf-r{display:flex;gap:10px;white-space:nowrap;align-items:center;padding:10px 0;border-bottom:1px solid #f0f0f2;font-size:13px}.ahf-r b{flex:1;font-weight:500}.ahf-r svg{flex:none;width:16px;height:16px;fill:none;stroke:#4a4d53;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.ahf-r span{font:500 11px/1 "Geist Mono",monospace;color:#17181a}.ahf-r.xb span{color:#266df1}
.ahf-cf{display:flex;justify-content:space-between;margin:10px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.ahf-cf b{color:#17181a}
/* the night: a playhead sweeps through, each item flips to handled as it crosses */
.ahz4 .ahz-s::after{content:"";position:absolute;left:0;right:0;bottom:0;height:200px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.ahz4 .ahz-strip{transform:translateX(calc(50vw - var(--m)*var(--sw)))}
.ahz-now{position:absolute;z-index:1;left:50%;top:0;bottom:0;width:1px;background:linear-gradient(transparent 22%,rgba(255,255,255,.5) 36%,rgba(255,255,255,.5) 80%,transparent 92%)}
.ahz-now::after{content:"";position:absolute;left:-6px;top:calc(58% - 6px);width:13px;height:13px;border-radius:50%;background:#fff;box-shadow:0 0 0 6px rgba(255,255,255,.12)}
.ahz-r{text-align:right}.ahz-cnt{display:flex;justify-content:flex-end;align-items:baseline;gap:8px;margin:12px 0 0;font:500 13px/1 "Geist Mono",monospace;color:#8f9197}
.ahz-dg{display:inline-block;height:1.3em;overflow:hidden;font-size:clamp(22px,2vw,32px);line-height:1.3;color:#fff}.ahz-dg>span{display:block;transform:translateY(calc(round(var(--k),1)*-1.3em))}.ahz-dg i{display:block;height:1.3em;font-style:normal}
.ahz4 .ahz-k{--h:clamp(0,calc((var(--m) - var(--f))*60),1);opacity:calc(.5 + var(--h)*.5);width:clamp(300px,24vw,390px);padding:20px 22px}.ahz4 .ahz-k b{font-size:clamp(17px,1.3vw,21px)}.ahz4 .ahz-k small{font-size:14px}.ahz4 .ahz-k .t{font-size:12px}.ahz4 .ahz-k em{font-size:12.5px}
.ahz4 .ahz-k::after{background:color-mix(in srgb,#fff calc(var(--h)*100%),#55575c)}.ahz4 .ahz-k.xu::after{background:color-mix(in srgb,#e5484e calc(var(--h)*100%),#55575c)}
.ahz4 .ahz-k small{display:block;margin-top:8px;padding-left:10px;border-left:1.5px solid rgba(255,255,255,.2);font-size:13px;line-height:1.35;color:#a3a5aa}
.ahz4 .ahz-k em{display:grid;margin-top:12px}.ahz4 .ahz-k em::before{display:none}.ahz4 .ahz-k em>*{grid-area:1/1;display:flex;align-items:center;gap:7px;font-style:normal;text-decoration:none}
.ahz4 .ahz-k em>*::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}.ahz4 .ahz-k em i{color:#6f7177;opacity:calc(1 - var(--h))}.ahz4 .ahz-k em u{opacity:var(--h)}
.ahz4 .ahz-k.xa em u{color:#fff}.ahz4 .ahz-k.xb em u{color:#7fa8f7}.ahz4 .ahz-k.xu em u{color:#e5484e}
/* the morning summary, on black */
.ahn-c{--v:clamp(0,calc(var(--p,1)*3),1);max-width:880px;margin:clamp(64px,5.6vw,104px) auto 0;padding:22px 24px 14px;border-radius:18px;background:#fff;color:#17181a;opacity:var(--v);transform:translateY(calc((1 - var(--v))*30px))}
.ahn-ch{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}.ahn-ch span{display:block;font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.ahn-ch b{display:block;margin-top:8px;font:400 clamp(24px,2vw,32px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:-.02em}.ahn-ch em{font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#9a9da3}
.ahn-s{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));margin-top:20px;border-top:1px solid #ececef;border-bottom:1px solid #ececef}.ahn-s>div{padding:14px 0 14px 14px;border-left:1px solid #ececef}.ahn-s>div:first-child{border-left:0;padding-left:0}
.ahn-s span{display:block;font:500 10.5px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.05em;color:#8a8d93}.ahn-s b{display:block;margin-top:10px;font-size:clamp(26px,2.4vw,38px);font-weight:600;letter-spacing:-.04em}.ahn-s .u b{color:#e5484e}.ahn-s .z b{color:#266df1}
.ahn-k{margin:20px 0 4px;font:500 10.5px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.05em;color:#8a8d93}
.ahn-l>div{display:grid;grid-template-columns:6.2em minmax(0,.9fr) minmax(0,1.2fr) auto;gap:14px;align-items:center;padding:13px 0;border-bottom:1px solid #f0f0f2;font-size:14.5px}.ahn-l>div:last-child{border-bottom:0}
.ahn-l time{font:500 12px/1 "Geist Mono",monospace;color:#4a4d53}.ahn-l b{font-weight:600}.ahn-l span{color:#6f7177}.ahn-l em{font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#266df1}
.ahn-l .u{margin:0 -12px;padding:13px 12px;border-radius:10px;background:#fdf0f0}.ahn-l .u em,.ahn-l .u time{color:#e5484e}.ahn-l .o b,.ahn-l .o span{color:#9a9da3;font-weight:400}
@media(max-width:860px){.ahw-i{padding-top:48px}.ahw h1{font-size:44px}.ahw-p{padding:20px 10px 0}.ahw-b{grid-template-columns:minmax(0,1fr);height:auto}.ahw-s{display:none}.ahw-l{border-right:0;border-bottom:1px solid #ececef}.ahw-l .r:nth-child(n+5){display:none}.ahw-bar span,.ahw-bar em{display:none}.ahw-th p{max-width:88%}.ahw-th dl{grid-template-columns:1fr 1fr}
.ahf-h{grid-template-columns:minmax(0,1fr)}.ahf-d{aspect-ratio:auto;display:grid;gap:8px;padding:14px;background-size:10px 10px}.ahf-d>svg{display:none}.ahf-n{display:grid;gap:8px}.ahf-n>div,.ahf-c{position:static;width:auto;transform:none;opacity:1}.ahf-c{margin-top:10px}
.ahz-cnt{justify-content:flex-start}.ahz-r{text-align:left}.ahz4 .ahz-k{width:230px}
.ahn-c{padding:18px 16px 10px}.ahn-ch{flex-direction:column}.ahn-s{grid-template-columns:repeat(3,minmax(0,1fr))}.ahn-s>div:nth-child(4){border-left:0;padding-left:0}.ahn-s>div:nth-child(n+4){border-top:1px solid #ececef}.ahn-l>div{grid-template-columns:5.4em minmax(0,1fr);gap:4px 10px}.ahn-l span,.ahn-l em{grid-column:2}}
/* ============ after hours, third version ============ */
.ahx-g{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);min-height:min(880px,calc(100vh - 64px));border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.ahx-t{align-self:center;padding:clamp(48px,5vw,96px) var(--pad)}.ahx h1{margin:22px 0 0;max-width:8em;font-size:clamp(48px,5vw,92px);line-height:.96;font-weight:600;letter-spacing:-.05em;white-space:normal}
.ahx .sub{margin:26px 0 0;max-width:26em;font-size:clamp(16px,1.12vw,20px);line-height:1.45;color:var(--t2)}.ahx .cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:34px}
.ahx-p{position:relative;display:grid;place-items:center;padding:clamp(48px,4vw,80px) clamp(20px,2.4vw,44px) clamp(60px,5vw,90px);border-left:1px solid var(--ln);background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
.ahx-b{width:100%;max-width:720px;padding:20px 22px 12px;border-radius:18px;background:#101010;color:#fff;box-shadow:0 50px 90px -50px rgba(0,0,0,.7)}
.ahx-bh{display:flex;align-items:center;gap:12px;padding-bottom:16px;font-size:15px}.ahx-bh b{font-weight:600}.ahx-bh span{color:#8f9197;font-size:13px}.ahx-bh em{margin-left:auto;font:500 12px/1 "Geist Mono",monospace;font-style:normal;color:#7fa8f7}
.ahx-bc,.ahx-r{display:grid;grid-template-columns:5.6em minmax(0,1.15fr) minmax(0,1fr) minmax(0,1.25fr);gap:12px;align-items:center}
.ahx-bc{padding:9px 0;border-top:1px solid #26272b;border-bottom:1px solid #26272b;font:500 10.5px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:#6f7177}
.ahx-r{padding:12px 0;border-bottom:1px solid #1f2023;font-size:13.5px;animation:ahxin .45s calc(.3s + var(--i)*.3s) cubic-bezier(.2,.7,.2,1) both}.ahx-r:last-child{border-bottom:0}
@keyframes ahxin{from{opacity:0;transform:translateY(-6px)}}
.ahx-r time{font:500 11.5px/1 "Geist Mono",monospace;color:#8f9197}.ahx-r .c{display:flex;align-items:center;gap:8px;color:#d9dade}.ahx-r .c svg{flex:none;width:16px;height:16px;fill:none;stroke:#a3a5aa;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.ahx-r>span:nth-child(3){color:#a3a5aa}
.ahx-r b{display:grid;font:500 12px/1.3 "Geist Mono",monospace}.ahx-r b>*{grid-area:1/1;font-style:normal;text-decoration:none}.ahx-r b i{color:#6f7177;animation:ahxout .3s calc(.75s + var(--i)*.3s) both}.ahx-r b u{display:flex;align-items:center;gap:7px;animation:ahxon .35s calc(.8s + var(--i)*.3s) both}.ahx-r b u::before{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:currentColor}
@keyframes ahxout{to{opacity:0}}@keyframes ahxon{from{opacity:0}}
.ahx-r.xa b u{color:#fff}.ahx-r.xb b u{color:#7fa8f7}.ahx-r.xu b u{color:#e5484e}
.ahx-x{position:absolute;left:24px;bottom:16px;margin:0;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
@media(prefers-reduced-motion:reduce){.ahx-r,.ahx-r b i,.ahx-r b u{animation:none}.ahx-r b i{opacity:0}}
/* seven ways in, around one night */
.ahy{border-top:1px solid var(--ln);background:#f3f4f6}.ahy-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.ahy-h{text-align:center}.ahy-h .fu-lab{display:inline-block}.ahy-h h2{margin:22px auto 0;max-width:13em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em;text-wrap:balance}.ahy-h p:last-child{margin:22px auto 0;max-width:30em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.ahy-d{position:relative;aspect-ratio:1200/760;max-width:1180px;margin:clamp(40px,4vw,72px) auto 0}
.ahy-d svg{position:absolute;inset:0;width:100%;height:100%}
.ahy-l{--e:clamp(0,calc((var(--p,1) - .08 - var(--i)*.05)*6),1);fill:none;stroke:#b9bdc6;stroke-width:1.5;vector-effect:non-scaling-stroke;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--e))}
.ahy-c{position:absolute;left:50%;top:50%;display:grid;place-content:center;justify-items:center;gap:6px;width:clamp(150px,15vw,210px);aspect-ratio:1;border-radius:50%;background:#101010;color:#fff;text-align:center;transform:translate(-50%,-50%)}.ahy-c b{font:400 clamp(20px,1.7vw,28px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:-.02em}.ahy-c span{font:500 11px/1 "Geist Mono",monospace;color:#7fa8f7}
.ahy-n{--f:clamp(0,calc((var(--p,1) - .3 - var(--i)*.06)*9),1);position:absolute;display:grid;grid-template-columns:22px minmax(0,1fr);gap:2px 10px;width:clamp(170px,16vw,220px);padding:14px 16px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07),0 20px 40px -26px rgba(30,40,110,.4);transform:translate(-50%,-50%)}
.ahy-n b{grid-column:2;grid-row:1}.ahy-n svg{grid-column:1;grid-row:1/3;width:20px;height:20px;margin-top:1px;fill:none;stroke:#17181a;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.ahy-n b{font-size:14.5px;font-weight:600;letter-spacing:-.01em}
.ahy-n s,.ahy-n em{grid-column:2;grid-row:2;font:500 11.5px/1.35 "Geist Mono",monospace;font-style:normal}.ahy-n s{color:#8a8d93;text-decoration-color:rgba(138,141,147,.6);opacity:calc(1 - var(--f))}.ahy-n em{color:#266df1;opacity:var(--f)}
/* the night shift: a strip you travel along, night into morning */
.ahz{--q:var(--p,1);--m:clamp(0,calc(var(--q)/.76),1);--d:clamp(0,calc((var(--q) - .76)/.12),1);--sw:420vw;position:relative;height:420vh}
.ahz-s{position:sticky;top:0;height:100vh;overflow:hidden;background:#101010}
.ahz-day{position:absolute;inset:0;z-index:3;background:#fff;transform:translateY(calc((1 - var(--d)*var(--d)*(3 - 2*var(--d)))*100%))}
.ahz-top{position:absolute;z-index:2;left:calc(max(0px,(100vw - 1390px)/2) + var(--pad));right:calc(max(0px,(100vw - 1390px)/2) + var(--pad));top:clamp(90px,11vh,130px);display:flex;justify-content:space-between;align-items:flex-start;gap:24px;color:#fff}
.ahz-top .fu-lab{color:inherit;opacity:.6}.ahz-top h2{margin:14px 0 0;font:400 clamp(34px,3.6vw,64px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.ahz-clk{margin:0;font:500 clamp(34px,4vw,72px)/1 "Geist Mono",monospace;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.ahz-strip{position:absolute;left:0;top:0;bottom:0;width:var(--sw);transform:translateX(calc(10vw - var(--m)*(var(--sw) - 80vw)))}
.ahz-line{position:absolute;left:0;right:0;top:58%;height:1.5px;background:rgba(255,255,255,.22)}
.ahz-h{position:absolute;top:calc(58% + 14px);transform:translateX(-50%);font:500 12.5px/1 "Geist Mono",monospace;color:#6f7177;white-space:nowrap}.ahz-h::before{content:"";position:absolute;left:50%;top:-18px;width:1px;height:8px;background:rgba(255,255,255,.3)}
.ahz-k{position:absolute;width:clamp(260px,21vw,340px);padding:18px 20px;border-radius:14px;background:#1b1c1f;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);color:#fff;transform:translateX(-22px)}
.ahz-k.up{bottom:calc(42% + 30px)}.ahz-k.dn{top:calc(58% + 44px)}
.ahz-k::before{content:"";position:absolute;left:22px;width:1px;background:rgba(255,255,255,.25)}.ahz-k.up::before{bottom:-30px;height:30px}.ahz-k.dn::before{top:-44px;height:44px}
.ahz-k::after{content:"";position:absolute;left:18px;width:9px;height:9px;border-radius:50%;background:#fff}.ahz-k.up::after{bottom:-35px}.ahz-k.dn::after{top:-49px}
.ahz-k.xu::after{background:#e5484e}.ahz-k.xu{box-shadow:inset 3px 0 0 #e5484e,inset 0 0 0 1px rgba(255,255,255,.08)}
.ahz-k .t{display:flex;align-items:center;gap:8px;margin:0;font:500 11px/1 "Geist Mono",monospace;color:#8f9197}.ahz-k .t svg{width:15px;height:15px;fill:none;stroke:#a3a5aa;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.ahz-k .t time{margin-left:auto}
.ahz-k b{display:block;margin-top:12px;font-size:clamp(15.5px,1.15vw,18.5px);line-height:1.35;font-weight:500}.ahz-k em{display:flex;align-items:center;gap:7px;margin-top:10px;font:500 11.5px/1 "Geist Mono",monospace;font-style:normal}.ahz-k em::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.ahz-k.xa em{color:#fff}.ahz-k.xb em{color:#7fa8f7}.ahz-k.xu em{color:#e5484e}
.ahz-end{--v:clamp(0,calc((var(--q) - .86)*9),1);position:absolute;inset:0;z-index:4;display:grid;place-content:center;justify-items:center;gap:18px;padding:0 24px;text-align:center;color:#17181a;opacity:var(--v);transform:translateY(calc((1 - var(--v))*16px))}
.ahz-end p{margin:0;max-width:12em;font:400 clamp(44px,5.4vw,100px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.035em}.ahz-end span{max-width:30em;font-size:clamp(16px,1.2vw,21px);line-height:1.45;color:var(--t2)}
.ahz:not(.sp-live){--q:.3;height:auto}.ahz:not(.sp-live) .ahz-s{position:relative;height:760px}
@media(max-width:860px){.ahx-g,.ahy-h{grid-template-columns:minmax(0,1fr)}.ahx-g{min-height:0}.ahx-t{padding:44px 20px 36px}.ahx h1{font-size:44px}.ahx-p{border-left:0;border-top:1px solid var(--ln);padding:28px 12px 52px}
.ahx-b{padding:16px 14px 8px}.ahx-bc{display:none}.ahx-r{grid-template-columns:4.6em minmax(0,1fr);gap:4px 10px}.ahx-r>span:nth-child(3){display:none}.ahx-r b{grid-column:2}
.ahy-d{aspect-ratio:auto;display:grid;gap:10px}.ahy-d svg{display:none}.ahy-c{position:static;width:auto;aspect-ratio:auto;padding:20px;border-radius:14px;transform:none}.ahy-n{position:static;width:auto;transform:none;left:auto!important;top:auto!important}
.ahz{--sw:1000vw;height:380vh}.ahz-top{flex-direction:column;gap:8px}.ahz-top h2{font-size:30px}.ahz-clk{font-size:34px}.ahz-k{width:220px}}
/* ============ after hours, rebuilt ============ */
.ahr-r{padding:26px 24px 34px;background:#fff;color:#17181a;font:500 12.5px/1.5 "Geist Mono",monospace;box-shadow:0 0 0 1px rgba(23,24,26,.06),0 30px 60px -34px rgba(30,40,110,.45);-webkit-mask:radial-gradient(circle 7px at 50% 100%,#0000 97%,#000) bottom/16px 100% repeat-x;mask:radial-gradient(circle 7px at 50% 100%,#0000 97%,#000) bottom/16px 100% repeat-x}
.ahr-r p.c{margin:0;text-align:center;letter-spacing:.04em;line-height:1.6}.ahr-r p.f{margin-top:14px;color:#8a8d93}
.ahr-r hr{margin:16px 0;border:0;border-top:1.5px dashed #c9ccd2}
.ahr-r .l{display:grid;grid-template-columns:5.6em minmax(0,1fr);gap:1px 10px;padding:6px 0}.ahr-r .l time{color:#8a8d93}.ahr-r .l b{grid-column:2;font-weight:500;color:#266df1}.ahr-r .l.u b{color:#e5484e}
.ahr-r .t{display:flex;justify-content:space-between;padding:3px 0}.ahr-r .t b{font-weight:600}.ahr-r .t.k{margin-top:6px;padding-top:9px;border-top:1px solid #eef0f3;font-size:14px}
.ahr-r .q{display:grid;gap:6px;padding:12px 0;border-bottom:1px dashed #e3e5e9}.ahr-r .q:last-of-type{border-bottom:0}.ahr-r .q b{font-weight:600;letter-spacing:.02em}.ahr-r .q span{font:400 15px/1.45 "Inter",system-ui,sans-serif;font-family:inherit;color:#5d6067}
.ahh-g{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);min-height:min(880px,calc(100vh - 64px));border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.ahh-t{align-self:center;padding:clamp(48px,5vw,96px) var(--pad)}.ahh h1{margin:22px 0 0;max-width:8em;font-size:clamp(48px,5vw,92px);line-height:.96;font-weight:600;letter-spacing:-.05em;white-space:normal}
.ahh .sub{margin:26px 0 0;max-width:25em;font-size:clamp(16px,1.12vw,20px);line-height:1.45;color:var(--t2)}.ahh .cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:34px}
.ahh-p{position:relative;display:grid;place-items:center;padding:clamp(48px,5vw,90px) 24px clamp(64px,6vw,100px);border-left:1px solid var(--ln);background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
.ahh-s{position:relative;width:min(380px,88%);padding-top:10px}
.ahh-slot{position:absolute;z-index:2;top:0;left:-16px;right:-16px;height:16px;border-radius:9px;background:#17181a;box-shadow:0 10px 20px -8px rgba(0,0,0,.35)}
.ahh-pp{overflow:hidden;padding:0 4px 30px;margin:0 -4px}.ahh-pp .ahr-r{animation:ahprint 2.4s .35s cubic-bezier(.3,.6,.25,1) both}
@keyframes ahprint{from{transform:translateY(-100%)}}
.ahh-x{position:absolute;left:24px;bottom:16px;margin:0;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
@media(prefers-reduced-motion:reduce){.ahh-pp .ahr-r{animation:none}}
/* two voicemails that sound the same */
.ahp{border-top:1px solid var(--ln);background:#f3f4f6}.ahp-g{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);gap:clamp(32px,5vw,96px);padding:clamp(96px,8vw,150px) var(--pad);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.ahp-t{align-self:center}.ahp-t h2{margin:22px 0 0;max-width:10em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.ahp-t>p:not(.fu-lab){margin:22px 0 0;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.ahp-t ul{list-style:none;margin:34px 0 0;padding:0;max-width:28em;border-top:1px solid #dcdee3}.ahp-t li{padding:13px 0;border-bottom:1px solid #dcdee3;font-size:clamp(15px,1vw,17.5px);font-weight:500;letter-spacing:-.01em}
.ahp-p{display:grid;place-items:center}.ahp-c{width:100%;max-width:540px;border-radius:18px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07),0 40px 80px -44px rgba(30,40,110,.45);overflow:hidden}
.ahp-h{display:flex;align-items:center;gap:10px;padding:16px 20px;border-bottom:1px solid #eef0f3;font-size:14px}.ahp-h b{font-weight:600}.ahp-h span{color:var(--t2);font-size:13px}.ahp-h em{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#8a8d93}
.ahp-r{--v:clamp(0,calc(var(--p,1)*4 - var(--i)*.9 - 1.1),1);border-bottom:1px solid #f0f1f4}.ahp-r:last-of-type{border-bottom:0}
.ahp-v{display:grid;grid-template-columns:24px auto minmax(0,1fr) auto;gap:14px;align-items:center;padding:16px 20px}
.ahp-v svg{width:22px;height:22px;fill:none;stroke:#17181a;stroke-width:1.5}.ahp-v b{display:block;font-size:14.5px;font-weight:600}.ahp-v div span{display:block;margin-top:2px;font:500 11.5px/1 "Geist Mono",monospace;color:#8a8d93}
.ahp-v u{display:flex;align-items:center;gap:2px;height:26px;text-decoration:none}.ahp-v u i{flex:1;max-width:5px;border-radius:2px;background:#c9ccd2}.ahp-v time{font:500 12px/1 "Geist Mono",monospace;color:#8a8d93}
.ahp-w{display:grid;gap:10px;max-height:calc(var(--v)*140px);padding:0 20px calc(var(--v)*18px) 58px;overflow:hidden;opacity:var(--v)}
.ahp-w p{margin:0;font-size:15.5px;line-height:1.42}.ahp-w em{display:flex;align-items:center;gap:8px;font:500 12px/1 "Geist Mono",monospace;font-style:normal;color:#266df1}.ahp-w em::before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor}.ahp-r.xu .ahp-w em{color:#e5484e}
.ahp-f{--v:clamp(0,calc(var(--p,1)*4 - 3.2),1);margin:0;padding:16px 20px 18px;background:#fbfbfc;border-top:1px solid #eef0f3;font:400 clamp(17px,1.3vw,21px)/1.35 Georgia,"Times New Roman",serif;opacity:calc(.3 + var(--v)*.7)}
/* the night sorted into two lanes, then the white sheet lifts to black */
.aht{--q:var(--p,1);position:relative;height:320vh}
.aht-s{position:sticky;top:0;height:100vh;overflow:hidden;background:#101010}
.aht-e{--v:clamp(0,calc((var(--q) - .76)*7),1);position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;padding:0 24px;text-align:center;color:#fff;opacity:var(--v);transform:translateY(calc((1 - var(--v))*16px))}
.aht-e p{margin:0;max-width:12em;font:400 clamp(44px,5.4vw,100px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.035em}.aht-e span{max-width:30em;font-size:clamp(16px,1.2vw,21px);line-height:1.45;color:#a3a5aa}
.aht-p{--g:clamp(0,calc((var(--q) - .6)/.22),1);position:absolute;inset:0;background:#fff;box-shadow:0 40px 80px rgba(0,0,0,.5);transform:translateY(calc(var(--g)*var(--g)*(3 - 2*var(--g))*-100%))}
.aht-w{height:100%;border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.aht-h{position:absolute;left:0;right:0;top:clamp(80px,9vh,110px);text-align:center}.aht-h .fu-lab{display:inline-block}.aht-h h2{margin:14px 0 0;font:400 clamp(36px,3.6vw,64px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.aht-l.w{position:absolute;left:0;right:0;top:calc(clamp(80px,9vh,110px) + clamp(90px,10vw,130px));display:grid;grid-template-columns:1fr 1fr;gap:clamp(40px,6vw,120px);padding:0 var(--pad);box-sizing:border-box;border:0}
.aht-lh{padding-top:12px;border-top:2px solid #17181a}.aht-lh.u{border-top-color:#e5484e}.aht-lh b{display:block;font-size:17px;font-weight:600;letter-spacing:-.015em}.aht-lh span{display:block;margin-top:4px;font-size:13.5px;color:var(--t2)}
.aht-k{--a:clamp(0,calc((var(--q) - var(--t0))*30),1);--g2:clamp(0,calc((var(--q) - var(--t0) - .02)/.05),1);--s:calc(var(--g2)*var(--g2)*(3 - 2*var(--g2)));position:absolute;z-index:1;left:calc(50% + (var(--x)*1% - 50%)*var(--s));top:calc(56% + (var(--y)*1% + 6% - 56%)*var(--s));width:min(360px,36vw);display:grid;grid-template-columns:5.2em minmax(0,1fr);gap:2px 12px;padding:14px 16px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 20px 40px -24px rgba(30,40,110,.45);opacity:var(--a);transform:translate(-50%,-50%) scale(calc(.92 + var(--a)*.08))}
.aht-k time{font:500 11.5px/1.6 "Geist Mono",monospace;color:#8a8d93}.aht-k b{font-size:14.5px;font-weight:560;letter-spacing:-.01em}.aht-k em{grid-column:2;display:flex;align-items:center;gap:7px;font:500 11.5px/1.4 "Geist Mono",monospace;font-style:normal;color:#266df1;opacity:clamp(0,calc((var(--s) - .85)*8),1)}.aht-k em::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.aht-k.xu{box-shadow:inset 3px 0 0 #e5484e,0 0 0 1px rgba(23,24,26,.08),0 20px 40px -24px rgba(30,40,110,.45)}.aht-k.xu em{color:#e5484e}
.aht:not(.sp-live){--q:.55;height:auto}.aht:not(.sp-live) .aht-s{position:relative;height:900px}.aht:not(.sp-live) .aht-e{display:none}
/* on call, on black */
.ahb{position:relative;background:var(--dk);color:#fff}
.ahb::after{content:"";position:absolute;bottom:0;left:max(100px,calc((100vw - 1390px)/2));right:max(100px,calc((100vw - 1390px)/2));height:240px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px);-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.ahb-i{position:relative;z-index:1;border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(60px,5vw,100px) var(--pad) clamp(170px,14vw,250px)}
.ahb-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.ahb-h .fu-lab{grid-column:1/-1;color:#8f9197}
.ahb-h h2{margin:0;max-width:11em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.ahb-h p:last-child{margin:0;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:#a3a5aa}
.ahb-r{position:relative;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));margin-top:clamp(64px,5.6vw,104px);padding:28px 0 32px;border-top:1px solid var(--dl);border-bottom:1px solid var(--dl)}
.ahb-ln{position:absolute;left:0;right:0;top:66px;width:100%;height:20px;overflow:visible}.ahb-ln path{fill:none;stroke:rgba(255,255,255,.35);stroke-width:1.5;vector-effect:non-scaling-stroke;stroke-dasharray:1;stroke-dashoffset:calc(1 - clamp(0,calc(var(--p,1)*4 - .1),1))}
.ahb-d{--v:clamp(0,calc(var(--p,1)*9 - var(--i)*.5 - .2),1);position:relative;display:grid;justify-items:center;align-content:start;gap:14px;text-align:center;opacity:calc(.25 + var(--v)*.75)}
.ahb-d span{font:500 11px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:#8f9197}.ahb-d i{width:16px;height:16px;border-radius:50%;background:#101010;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.5)}
.ahb-d b{font-size:clamp(13px,1vw,16px);font-weight:500;color:#a3a5aa}.ahb-d.on i{background:#e5484e;box-shadow:0 0 0 5px rgba(229,72,78,.18)}.ahb-d.on b{color:#fff;font-weight:600}.ahb-d em{font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#e5484e}
.ahb-u{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(32px,5vw,96px);margin-top:clamp(80px,7vw,130px)}
.ahb-uh h3{margin:0;font:400 clamp(30px,2.8vw,48px)/1.06 Georgia,"Times New Roman",serif;letter-spacing:-.025em}.ahb-uh p{margin:14px 0 0;font-size:clamp(15.5px,1.08vw,18.5px);color:#a3a5aa}
.ahb-t{border-top:1px solid var(--dl)}
.ahb-x{--v:clamp(0,calc(var(--p,1)*8 - var(--i)*.45 - .2),1);display:flex;align-items:center;justify-content:space-between;gap:24px;padding:18px 0;border-bottom:1px solid var(--dl);opacity:calc(.2 + var(--v)*.8);transform:translateX(calc((1 - var(--v))*14px))}
.ahb-x p{margin:0;font-size:clamp(15.5px,1.1vw,19px);line-height:1.35}.ahb-x span{flex:none;padding:7px 12px;border-radius:999px;font:500 11.5px/1 "Geist Mono",monospace;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25);color:#a3a5aa}.ahb-x.xu span{background:#fff;color:#101010;box-shadow:none}.ahb-x.xu span::before{content:"";display:inline-block;width:6px;height:6px;margin-right:7px;border-radius:50%;background:#e5484e;vertical-align:1px}
/* questions as a printed slip */
.ahq{border-top:1px solid var(--ln)}.ahq-g{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.ahq-t{align-self:center;padding:clamp(96px,8vw,150px) var(--pad)}.ahq-t h2{margin:0;font:400 clamp(52px,6vw,110px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.035em}.ahq-t p{margin:18px 0 0;font:500 12px/1 "Geist Mono",monospace;color:var(--t3)}
.ahq-p{display:grid;place-items:center;padding:clamp(56px,5vw,96px) 24px;border-left:1px solid var(--ln);background:#f3f4f6}.ahq-p .ahr-r{width:min(460px,100%)}
@media(max-width:860px){.ahh-g,.ahp-g,.ahq-g,.ahb-h,.ahb-u{grid-template-columns:minmax(0,1fr)}.ahh-g{min-height:0}.ahh-t{padding:44px 20px 36px}.ahh h1{font-size:46px}.ahh-p{border-left:0;border-top:1px solid var(--ln)}
.ahp-v{grid-template-columns:22px minmax(0,1fr) auto}.ahp-v u{display:none}.ahp-w{padding-left:20px}
.aht{height:280vh}.aht-k{width:44vw;grid-template-columns:minmax(0,1fr);padding:10px 11px}.aht-k b{font-size:12.5px}.aht-k em{grid-column:1;font-size:10.5px}.aht-k time{font-size:10px}.aht-l.w{gap:16px}.aht-lh span{display:none}
.ahb-r{grid-template-columns:repeat(7,minmax(0,1fr));padding:20px 0}.ahb-d b{font-size:10.5px}.ahb-d span{font-size:9.5px}.ahb-ln{top:57px}.ahb-x{flex-direction:column;align-items:flex-start;gap:10px}
.ahq-t{padding:64px var(--pad) 28px}.ahq-p{border-left:0;border-top:1px solid var(--ln);padding:32px 14px}}

/* after hours: lane counters, bigger receipt, a month of nights */
.aht-lh b em{display:inline-grid;place-items:center;min-width:24px;height:22px;margin-left:8px;padding:0 6px;border-radius:999px;background:#17181a;color:#fff;font:500 11.5px/1 "Geist Mono",monospace;font-style:normal;vertical-align:2px}.aht-lh.u b em{background:#e5484e}
.aht-lh b em::after{counter-reset:n var(--n);content:counter(n)}
.aht-lh b em.n4{--n:calc(min(1,max(0,(var(--q) - .1)*80)) + min(1,max(0,(var(--q) - .175)*80)) + min(1,max(0,(var(--q) - .25)*80)) + min(1,max(0,(var(--q) - .4)*80)))}
.aht-lh b em.n2{--n:calc(min(1,max(0,(var(--q) - .325)*80)) + min(1,max(0,(var(--q) - .475)*80)))}
.ahh-s{width:min(440px,90%)}.ahh .ahr-r{font-size:13.5px;padding:30px 28px 38px}
.ahm{border-top:1px solid var(--ln)}.ahm-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.ahm-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.ahm-h .fu-lab{grid-column:1/-1}
.ahm-h h2{margin:0;max-width:11em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.ahm-h p:last-child{margin:0;max-width:27em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.ahm-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(200px,260px);gap:clamp(28px,3vw,56px);align-items:stretch;margin-top:clamp(52px,4.6vw,84px)}
.ahm-c{position:relative;display:grid;grid-template-columns:42px minmax(0,1fr);grid-template-rows:auto auto auto;gap:10px 12px;padding:24px clamp(16px,1.8vw,28px) 22px;border-radius:18px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07),0 40px 80px -48px rgba(30,40,110,.4)}
.ahm-y{display:grid;grid-template-rows:repeat(12,minmax(0,1fr));gap:4px}.ahm-y span{font:500 10px/1 "Geist Mono",monospace;color:#8a8d93;align-self:center;white-space:nowrap}
.ahm-m{display:grid;grid-template-columns:repeat(30,minmax(0,1fr));gap:4px}
.ahm-col{--v:clamp(0,calc(var(--p,1)*3.4 - var(--c)*.06 - .3),1);display:grid;grid-template-rows:repeat(12,minmax(0,1fr));gap:4px}
.ahm-col i{aspect-ratio:1;border-radius:3px;background:#f0f1f4;transform:scale(calc(.4 + var(--v)*.6));opacity:calc(.3 + var(--v)*.7)}.ahm-col i.a{background:#cfdcfd}.ahm-col i.b{background:#266df1}.ahm-col i.u{background:#e5484e}
.ahm-x{grid-column:2;display:flex;justify-content:space-between;font:500 10.5px/1 "Geist Mono",monospace;color:#8a8d93}
.ahm-k{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:8px 20px;padding-top:14px;border-top:1px solid #eef0f3;font-size:12.5px;color:var(--t2)}.ahm-k span{display:flex;align-items:center;gap:7px}.ahm-k i{width:11px;height:11px;border-radius:3px}.ahm-k i.a{background:#cfdcfd}.ahm-k i.b{background:#266df1}.ahm-k i.u{background:#e5484e}.ahm-k em{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#8a8d93}
.ahm-s{display:grid;align-content:center;gap:0;margin:0}.ahm-s div{padding:22px 0;border-top:1px solid var(--ln)}.ahm-s div:last-child{border-bottom:1px solid var(--ln)}
.ahm-s dt{font:500 11px/1.3 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:var(--t3)}.ahm-s dd{margin:10px 0 0;font-size:clamp(44px,4.2vw,72px);font-weight:600;line-height:.9;letter-spacing:-.05em}.ahm-s .u dd{color:#e5484e}
@media(max-width:860px){.ahm-h,.ahm-g{grid-template-columns:minmax(0,1fr)}.ahm-c{grid-template-columns:30px minmax(0,1fr);gap:8px;padding:16px 12px}.ahm-m,.ahm-col,.ahm-y{gap:2px}.ahm-col i{border-radius:1.5px}.ahm-y span{font-size:8.5px}.ahm-s{grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.ahm-s div{border-bottom:1px solid var(--ln)}.ahm-s dd{font-size:34px}.ahm-s dt{font-size:9.5px}.ahm-k em{margin-left:0}}
/* ============ messages and DMs, rebuilt ============ */
.smh-g{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);min-height:min(860px,calc(100vh - 64px));border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.smh-t{align-self:center;padding:clamp(48px,5vw,96px) var(--pad)}
.smh h1{margin:22px 0 0;max-width:7em;font-size:clamp(48px,5vw,92px);line-height:.96;font-weight:600;letter-spacing:-.05em;white-space:normal}
.smh .sub{margin:26px 0 0;max-width:25em;font-size:clamp(16px,1.12vw,20px);line-height:1.45;color:var(--t2)}.smh .cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:34px}
.smh-p{position:relative;overflow:hidden;border-left:1px solid var(--ln);background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
.smh-s{position:absolute;inset:0;-webkit-mask-image:linear-gradient(180deg,transparent,#000 18%,#000 82%,transparent);mask-image:linear-gradient(180deg,transparent,#000 18%,#000 82%,transparent)}
.smh-r{display:grid;gap:14px;width:min(420px,84%);margin:0 auto;animation:smroll 26s linear infinite}
@keyframes smroll{to{transform:translateY(calc(-50% - 7px))}}
.smh-n{padding:14px 16px 15px;border-radius:16px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07),0 18px 36px -24px rgba(30,40,110,.35)}
.smh-a{display:flex;align-items:center;gap:9px;font-size:12.5px;color:var(--t2)}.smh-a i{display:grid;place-items:center;width:22px;height:22px;border-radius:6px;background:#17181a;color:#fff;font:600 11px/1 "Geist Mono",monospace;font-style:normal}.smh-a b{font-weight:560;color:var(--ink)}.smh-a time{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}
.smh-n p{margin:10px 0 0;font-size:14.5px;line-height:1.4;color:#3d3f44}.smh-n p b{display:block;margin-bottom:2px;font-weight:600;color:var(--ink)}
.smh-n em{display:flex;align-items:center;gap:7px;margin-top:11px;padding-top:10px;border-top:1px solid #f0f1f4;font:500 11.5px/1 "Geist Mono",monospace;font-style:normal;color:#266df1}.smh-n em::before{content:"";width:6px;height:6px;border-radius:50%;background:#266df1}
.smh-x{position:absolute;left:24px;bottom:16px;margin:0;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
@media(prefers-reduced-motion:reduce){.smh-r{animation:none}}
/* one message, three companies, on one falling time line */
.smr{border-top:1px solid var(--ln);background:#f3f4f6}.smr-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad) clamp(80px,6vw,120px)}
.smr-h{text-align:center}.smr-h .fu-lab{display:inline-block}.smr-h h2{margin:22px auto 0;max-width:12em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em;text-wrap:balance}.smr-h p:last-child{margin:22px auto 0;max-width:36em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.smr-g{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);gap:clamp(32px,5vw,96px);max-width:1160px;margin:clamp(60px,5.4vw,100px) auto 0}
.smr-c{align-self:start;position:sticky;top:140px}.smr-l{margin:0;font:500 11px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:var(--t3)}.smr-c h3{margin:18px 0 0;font:400 clamp(28px,2.6vw,46px)/1.08 Georgia,"Times New Roman",serif;letter-spacing:-.025em}.smr-x{margin:22px 0 0;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
.smr-t{position:relative;height:clamp(600px,52vw,720px)}
.smr-t::before,.smr-t::after{content:"";position:absolute;left:131px;top:14px;bottom:0;width:1.5px;background:#e3e5e9}.smr-t::after{background:#266df1;transform-origin:50% 0;transform:scaleY(clamp(0,calc(var(--p,1)*1.4 - .15),1))}
.smr-r{--v:clamp(0,calc((var(--p,1)*1.4 - .15 - var(--y)/112)*7 + 1),1);position:absolute;left:0;right:0;top:calc(var(--y)*1% * .8);display:grid;grid-template-columns:116px 30px minmax(0,1fr);align-items:start;opacity:calc(.15 + var(--v)*.85);transform:translateY(calc((1 - var(--v))*12px))}
.smr-r time{padding-top:15px;text-align:right;font:500 11.5px/1 "Geist Mono",monospace;color:#8a8d93}.smr-r>i{justify-self:center;width:12px;height:12px;margin-top:14px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px #b9bdc6;position:relative;z-index:1}
.smr-r>div{max-width:460px;padding:13px 16px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08)}.smr-r b{display:block;font:500 11px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:#8a8d93}.smr-r p{margin:8px 0 0;font-size:15.5px;line-height:1.4}
.smr-r.m>div{background:#f0f1f4;box-shadow:none}
.smr-r.y>i{background:#266df1;box-shadow:0 0 0 2px #266df1}.smr-r.y>div{box-shadow:0 0 0 1.5px #266df1,0 20px 40px -24px rgba(30,40,110,.4)}.smr-r.y b,.smr-r.y time{color:#266df1}
.smr-r.g p{color:#6b6e75}
.smr-e{--v:clamp(0,calc((var(--p,1) - .78)*8),1);position:absolute;left:146px;bottom:-34px;margin:0;font:500 12px/1 "Geist Mono",monospace;color:#266df1;opacity:var(--v)}
.smr-s{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px clamp(24px,3vw,56px);max-width:1160px;margin:clamp(90px,7vw,130px) auto 0}
.smr-s p{margin:0;padding-top:16px;border-top:1px solid var(--ln);font-size:clamp(15px,1.02vw,18px);line-height:1.38;font-weight:500;letter-spacing:-.012em}.smr-s i{display:block;margin-bottom:10px;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#8a8d93}
/* three inboxes slide into one */
.smm{--q:var(--p,1);position:relative;height:330vh;background:#fff}
.smm-s{position:sticky;top:0;height:100vh;overflow:hidden}.smm-w{height:100%;border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.smm-h{position:absolute;left:0;right:0;top:clamp(84px,11vh,120px);text-align:center}.smm-h .fu-lab{display:inline-block}.smm-h h2{margin:16px 0 0;font:400 clamp(36px,3.6vw,64px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.smm-e{--v:clamp(0,calc((var(--q) - .5)*10) - clamp(0,calc((var(--q) - .6)*12),1),1);position:absolute;left:0;right:0;bottom:clamp(28px,5vh,60px);margin:0;padding:0 24px;text-align:center;font-size:clamp(15px,1.1vw,18px);color:var(--t2);opacity:var(--v)}
.smm-a{--g:clamp(0,calc((var(--q) - .04)/.3),1);--m:calc(var(--g)*var(--g)*(3 - 2*var(--g)));position:absolute;left:50%;top:58%;display:flex;gap:24px;transform:translate(-50%,-50%);opacity:calc(1 - clamp(0,calc((var(--q) - .35)*22),1))}
.smm-c{width:310px;flex:none;border-radius:16px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 30px 60px -36px rgba(30,40,110,.45);overflow:hidden;transform:translateX(calc(var(--k)*-1*var(--m)*(100% + 24px))) rotate(calc(var(--k)*(1 - var(--m))*-2deg))}
.smm-ch{display:flex;align-items:center;gap:9px;padding:13px 16px;border-bottom:1px solid #eef0f3;font-size:14px}.smm-ch i{display:grid;place-items:center;width:22px;height:22px;border-radius:6px;background:#17181a;color:#fff;font:600 11px/1 "Geist Mono",monospace;font-style:normal}.smm-ch b{font-weight:600}
.smm-m{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:12px 16px;border-bottom:1px solid #f3f4f6}.smm-m span{font-size:13px;font-weight:600}.smm-m time{font:500 11px/1.6 "Geist Mono",monospace;color:#8a8d93}.smm-m p{grid-column:1/-1;margin:0;font-size:13px;line-height:1.35;color:#5d6067;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.smm-u{--v:clamp(0,calc((var(--q) - .38)*13),1);--c:clamp(0,calc((var(--q) - .62)/.08),1);position:absolute;left:50%;top:58%;width:min(480px,92vw);border-radius:18px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 40px 80px -40px rgba(30,40,110,.5);overflow:hidden;opacity:calc(var(--v) - var(--c)*var(--c));transform:translate(-50%,-50%) scale(calc(.94 + var(--v)*.06)) scaleY(calc(1 - var(--c)*.97))}
.smm-uh{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid #eef0f3;font-size:14.5px}.smm-uh b{font-weight:600}.smm-uh span{margin-left:auto;font-size:12.5px;color:#8a8d93}
.smm-r{--r:clamp(0,calc((var(--q) - .46 - var(--i)*.016)*30),1);display:grid;grid-template-columns:74px minmax(0,1fr) auto;grid-template-areas:"e b t" "e p u";gap:1px 12px;align-items:center;padding:9px 18px;border-bottom:1px solid #f3f4f6}
.smm-r em{grid-area:e;font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;color:#8a8d93}.smm-r b{grid-area:b;font-size:13.5px;font-weight:600}.smm-r p{grid-area:p;margin:0;font-size:13px;color:#5d6067;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.smm-r time{grid-area:t;justify-self:end;font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.smm-r u{grid-area:u;justify-self:end;display:flex;align-items:center;gap:5px;text-decoration:none;font:500 11px/1 "Geist Mono",monospace;color:#266df1;opacity:var(--r);transform:translateX(calc((1 - var(--r))*8px))}.smm-r u::before{content:"";width:6px;height:6px;border-radius:50%;background:#266df1}
.smm-z{--g:clamp(0,calc((var(--q) - .66)/.18),1);--e:calc(var(--g)*var(--g)*(3 - 2*var(--g)));position:absolute;inset:0;background:#101010;clip-path:inset(calc((1 - var(--e))*56% - 1px) 0 calc((1 - var(--e))*44% - 1px) 0);opacity:clamp(0,calc((var(--q) - .655)*200),1)}
.smm-f{--v:clamp(0,calc((var(--q) - .82)*8),1);position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;padding:0 24px;text-align:center;color:#fff;opacity:var(--v);transform:translateY(calc((1 - var(--v))*16px))}
.smm-f p{margin:0;font:400 clamp(44px,5.4vw,100px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.035em}.smm-f span{font-size:clamp(16px,1.2vw,21px);color:#a3a5aa}
.smm:not(.sp-live){--q:1;height:auto}.smm:not(.sp-live) .smm-s{position:relative;height:640px}
/* what it does, drawn on black */
.smd{position:relative;background:var(--dk);color:#fff}
.smd::before,.smd::after{content:"";position:absolute;left:max(100px,calc((100vw - 1390px)/2));right:max(100px,calc((100vw - 1390px)/2));height:240px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px)}
.smd::before{top:0;-webkit-mask-image:linear-gradient(180deg,#000,transparent);mask-image:linear-gradient(180deg,#000,transparent)}.smd::after{bottom:0;-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.smd-i{position:relative;z-index:1;border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(150px,13vw,240px) var(--pad)}
.smd::before{display:none}.smd-i{padding-top:clamp(80px,7vw,130px)}
.smd-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.smd-h .fu-lab{grid-column:1/-1;color:#8f9197}
.smd-h h2{margin:0;max-width:11em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.smd-h p:last-child{margin:0;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:#a3a5aa}
.smp{margin-top:clamp(56px,5vw,96px);padding:clamp(28px,3vw,52px) clamp(16px,2vw,36px);border-radius:20px;background:#151618;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)}
.smp-d{display:block;width:100%;overflow:visible}
.smp-d{--m:clamp(0,calc((var(--p,1) - .1)*1.25),1)}
.smp-l{fill:none;stroke:rgba(255,255,255,.18);stroke-width:1.5}.smp-l.b{stroke:#266df1;stroke-width:2;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--m))}
.smp-dot{fill:#fff;cx:calc(312px + var(--m)*688px);opacity:calc(clamp(0,var(--m)*30,1) - clamp(0,calc((var(--m) - .98)*60),1))}
.smp-in rect{fill:#1f2023;stroke:rgba(255,255,255,.12)}.smp-in text{fill:#fff;font-size:19px;font-weight:500;letter-spacing:-.01em}
.smp-d text.k,.smp-v text.k{font-family:"Geist Mono",monospace;font-weight:500;letter-spacing:.06em;fill:#8f9197}.smp-d text.k{font-size:11.5px}
.smp-g{--on:clamp(0,calc((var(--m) - var(--t))*14 + .2),1)}
.smp-g text{text-anchor:middle}.smp-g .o{fill:#151618;stroke:rgba(255,255,255,.35);stroke-width:1.5}.smp-g .f{fill:#266df1;opacity:var(--on)}
.smp-g .c{fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--on))}
.smp-g .a{font-size:16px;font-weight:500;fill:#fff;opacity:var(--on)}
.smp-out{--on:clamp(0,calc((var(--m) - .9)*12),1);opacity:calc(.25 + var(--on)*.75)}.smp-out rect{fill:#fff}.smp-out circle{fill:#266df1}.smp-out path{fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.smp-out text{fill:#17181a;font-size:20px;font-weight:600;letter-spacing:-.02em}.smp-out text.k{fill:#266df1}
.smp-v{display:none;width:100%;overflow:visible;--m:clamp(0,calc((var(--p,1) - .05)*1.3),1)}
.smp-v text{font-size:28px}.smp-v text.k{font-size:17px}.smp-v .smp-g text.e{text-anchor:end}.smp-v .smp-g text.s{text-anchor:start;font-size:26px}.smp-v .smp-out text{font-size:30px}.smp-v .smp-out text.k{font-size:17px}
.smp-v .smp-g{--on:clamp(0,calc((var(--m) - var(--t))*10 + .2),1)}.smp-dv{fill:#fff;cy:calc(150px + var(--m)*620px);opacity:calc(clamp(0,var(--m)*30,1) - clamp(0,calc((var(--m) - .98)*60),1))}
.smp-v .smp-out{--on:clamp(0,calc((var(--m) - .9)*12),1)}
.smp-x{margin:18px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#6f7177}
.smd-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:clamp(56px,5vw,90px);border-top:1px solid var(--dl)}
.smd-c{--e:clamp(0,calc(var(--p,1)*3.6 - var(--i)*.5 - .3),1);padding:clamp(28px,2.6vw,44px) clamp(16px,1.8vw,32px) 0 0}.smd-c+.smd-c{padding-left:clamp(16px,1.8vw,32px);border-left:1px solid var(--dl)}
.smd-c svg{width:44px;height:44px;overflow:visible}.smd-c path{fill:none;stroke:#fff;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--e))}
.smd-c h3{margin:20px 0 0;font:400 clamp(22px,1.8vw,30px)/1.08 Georgia,"Times New Roman",serif;letter-spacing:-.02em;opacity:calc(.3 + var(--e)*.7)}.smd-c p{margin:10px 0 0;font-size:clamp(14.5px,1vw,17px);line-height:1.45;color:#a3a5aa}
/* questions you can open */
.smq{border-top:1px solid var(--ln)}.smq-g{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(32px,5vw,96px);padding:clamp(96px,8vw,150px) var(--pad);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.smq h2{margin:0;font:400 clamp(52px,6vw,110px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.035em}
.smq-l{border-top:1.5px solid var(--ink)}.smq details{border-bottom:1px solid var(--ln)}
.smq summary{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:clamp(24px,2.2vw,36px) 0;cursor:pointer;list-style:none}.smq summary::-webkit-details-marker{display:none}
.smq summary b{font-size:clamp(20px,1.7vw,30px);font-weight:500;letter-spacing:-.02em}
.smq summary i{position:relative;flex:none;width:28px;height:28px;border-radius:50%;box-shadow:inset 0 0 0 1px #c9ccd2;transition:transform .3s,background .3s}.smq summary i::before,.smq summary i::after{content:"";position:absolute;left:8px;right:8px;top:13.25px;height:1.5px;background:var(--ink)}.smq summary i::after{transform:rotate(90deg);transition:transform .3s}
.smq details[open] summary i{background:#17181a}.smq details[open] summary i::before{background:#fff}.smq details[open] summary i::after{transform:rotate(0);background:#fff}
.smq details p{margin:-6px 0 0;padding:0 48px clamp(26px,2.4vw,38px) 0;max-width:36em;font-size:clamp(16px,1.12vw,19.5px);line-height:1.5;color:var(--t2)}
@media(max-width:860px){.smh-g{grid-template-columns:minmax(0,1fr);min-height:0}.smh-t{padding:44px 20px 36px}.smh h1{font-size:46px}.smh-p{height:440px;border-left:0;border-top:1px solid var(--ln)}
.smr-g{grid-template-columns:minmax(0,1fr)}.smr-c{position:static}.smr-t{height:880px}.smr-r{top:calc(var(--y)*1% * .8 + var(--i)*46px)}.smr-t::before,.smr-t::after{left:81px}.smr-r{grid-template-columns:70px 24px minmax(0,1fr)}.smr-r time{font-size:10px}.smr-e{left:96px}.smr-s{grid-template-columns:minmax(0,1fr);gap:0}.smr-s p{padding:14px 0}
.smm{height:240vh}.smm-a{top:56%;transform:translate(-50%,-50%) scale(.52)}.smm-u{top:56%}.smm-r:nth-of-type(n+8){display:none}.smm-e{display:none}.smm-r{grid-template-columns:62px minmax(0,1fr) auto;padding:8px 14px}.smm-h h2{font-size:32px}
.smd-h{grid-template-columns:minmax(0,1fr)}.smd-g{grid-template-columns:repeat(2,minmax(0,1fr))}.smd-c+.smd-c{padding-left:0;border-left:0}.smd-c{padding-right:12px}.smp{padding:18px 8px}.smp-d{display:none}.smp-v{display:block}.smq-g{grid-template-columns:minmax(0,1fr)}}
/* ============ website chat, rebuilt ============ */
.b0{--c:#17181a}.b1{--c:#266df1}.b2{--c:#f0a001}.b3{--c:#0ea5a0}.b4{--c:#8b5cf6}
.wch-i{display:grid;justify-items:center;text-align:center;padding:clamp(64px,6vw,110px) var(--pad) clamp(70px,6vw,110px);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.wch h1{margin:22px 0 0;max-width:13em;font-size:clamp(44px,4.6vw,86px);line-height:1;font-weight:600;letter-spacing:-.045em;white-space:normal;text-wrap:balance}
.wch .sub{margin:24px auto 0;max-width:34em;font-size:clamp(16px,1.15vw,20px);line-height:1.45;color:var(--t2)}
.wch .cta{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin-top:32px}
.wch-tl{width:100%;max-width:1160px;margin-top:clamp(64px,5.6vw,100px);text-align:left}
.wch-k{display:flex;justify-content:space-between;gap:16px;margin:0;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}.wch-k b{font-weight:500;text-transform:uppercase;letter-spacing:.06em;color:var(--ink)}
.wch-l{position:relative;height:330px;margin-top:10px}
.wch-l::before{content:"";position:absolute;left:0;right:0;top:50%;height:1.5px;background:#17181a;transform-origin:0 50%;animation:wcline 1.4s .2s cubic-bezier(.4,0,.2,1) both}
@keyframes wcline{from{transform:scaleX(0)}}
.wch-x{position:absolute;top:calc(50% + 12px);transform:translateX(-50%);font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}.wch-x:first-child{transform:none}.wch-x:nth-child(7){transform:translateX(-100%)}
.wch-x::before{content:"";position:absolute;left:50%;top:-16px;width:1px;height:8px;background:#17181a}.wch-x:first-child::before{left:0}.wch-x:nth-child(7)::before{left:auto;right:0}
.wch-q{position:absolute;left:var(--x);top:50%}.wch-q.a{--c:#266df1}.wch-q.b{--c:#0ea5a0}.wch-q.h{--c:#f0a001}
.wch-q>i{position:absolute;left:-6px;top:-6px;width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:0 0 0 3px #fff;animation:wcpop .4s calc(.9s + var(--i)*.42s) cubic-bezier(.3,1.4,.5,1) both}
@keyframes wcpop{from{transform:scale(0)}}
.wch-q>div{position:absolute;left:-16px;width:max-content;max-width:212px;padding:10px 13px 11px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 18px 36px -20px rgba(30,40,110,.35);animation:wcin .5s calc(1s + var(--i)*.42s) cubic-bezier(.2,.7,.2,1) both}
.wch-q.up>div{bottom:30px}.wch-q.dn>div{top:44px}
.wch-q>div::before{content:"";position:absolute;left:16px;width:1px;background:#c9ccd2}.wch-q.up>div::before{bottom:-30px;height:30px}.wch-q.dn>div::before{top:-44px;height:38px}
.wch-q:last-child>div{left:auto;right:-16px}.wch-q:last-child>div::before{left:auto;right:16px}
@keyframes wcin{from{opacity:0;transform:translateY(8px)}}
.wch-q time{display:block;font:500 10.5px/1 "Geist Mono",monospace;color:#8a8d93}.wch-q p{margin:6px 0 0;font-size:14px;line-height:1.3;font-weight:540;letter-spacing:-.01em}
.wch-q em{display:flex;align-items:center;gap:6px;margin-top:8px;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:var(--c)}.wch-q em::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--c)}
@media(prefers-reduced-motion:reduce){.wch-l::before,.wch-q>i,.wch-q>div{animation:none}}
/* website chat: the problem, as forms waiting overnight */
.wcp{border-top:1px solid var(--ln)}.wcp-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad) clamp(90px,7vw,130px)}
.wcp-h{text-align:center}.wcp-h .fu-lab{display:inline-block}.wcp-h h2{margin:22px auto 0;max-width:13em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em;text-wrap:balance}
.wcp-h p:last-child{margin:22px auto 0;max-width:34em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.wcp-c{max-width:1120px;margin:clamp(56px,5vw,90px) auto 0;padding:24px clamp(18px,2vw,32px) 28px;border-radius:18px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 2px 4px rgba(23,24,26,.04),0 40px 80px -44px rgba(30,40,110,.4)}
.wcp-k{display:flex;flex-wrap:wrap;align-items:center;gap:10px 22px;padding-bottom:18px;border-bottom:1px solid #eef0f3;font-size:13px;color:var(--t2)}.wcp-k b{margin-right:auto;font-size:15px;font-weight:600;color:var(--ink)}
.wcp-k span{display:flex;align-items:center;gap:8px}.wcp-k i{width:22px;height:6px;border-radius:3px;background:#f0a001}.wcp-k i.c{width:9px;height:9px;border-radius:50%;background:#266df1}
.wcp-k em{flex-basis:100%;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#8a8d93}
.wcp-a,.wcp-t{position:relative;margin:0 calc(clamp(130px,11vw,170px) + 0px) 0 clamp(130px,11vw,170px)}
.wcp-a{height:38px}.wcp-a span{position:absolute;bottom:10px;white-space:nowrap;transform:translateX(-50%);font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.wcp-a span:first-child{transform:none}.wcp-a span:last-child{transform:translateX(-100%)}
.wcp-r{--v:clamp(0,calc(var(--p,1)*4.6 - var(--i)*.55 - .4),1);position:relative;display:grid;grid-template-columns:clamp(130px,11vw,170px) minmax(0,1fr) clamp(130px,11vw,170px);align-items:center;min-height:62px;border-top:1px solid #f0f1f4}
.wcp-r p{margin:0}.wcp-r p b{display:block;font-size:14.5px;font-weight:580;letter-spacing:-.01em}.wcp-r p span{display:block;margin-top:3px;font:500 11.5px/1.2 "Geist Mono",monospace;color:#8a8d93}.wcp-r p.r{padding-left:18px}
.wcp-r .wcp-t{margin:0;height:100%;background:repeating-linear-gradient(90deg,transparent 0 calc(20% - 1px),#f0f1f4 calc(20% - 1px) 20%)}
.wcp-t .bar{position:absolute;top:50%;height:8px;margin-top:-4px;border-radius:4px;background:#f0a001;transform-origin:0 50%;transform:scaleX(var(--v))}
.wcp-t .dot{position:absolute;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#266df1;box-shadow:0 0 0 3px #fff;transform:scale(clamp(0,calc(var(--v)*4),1))}
.wcp-r p.r{opacity:clamp(0,calc(var(--v)*3 - 2),1)}
.wcp-s{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px clamp(24px,3vw,56px);max-width:1120px;margin:clamp(40px,3.6vw,64px) auto 0}
.wcp-s p{margin:0;padding-top:16px;border-top:1px solid var(--ln);font-size:clamp(15px,1.02vw,18px);line-height:1.38;font-weight:500;letter-spacing:-.012em}.wcp-s i{display:block;margin-bottom:10px;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#8a8d93}
@media(max-width:860px){.wcp-c{padding:18px 14px 20px}.wcp-k b{flex-basis:100%}.wcp-a{margin:0}.wcp-a span:nth-child(even){display:none}
.wcp-r{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"l r" "t t";padding:12px 0}.wcp-r p:first-child{grid-area:l}.wcp-r p.r{grid-area:r;padding-left:0;text-align:right}.wcp-r .wcp-t{grid-area:t;height:26px;margin-top:6px}
.wcp-s{grid-template-columns:minmax(0,1fr);gap:0}.wcp-s p{padding:14px 0}}
/* day to night: the clock runs to 10:04 PM and the page goes dark */
.wct{--q:var(--p,1);position:relative;height:200vh;background:#fff}
.wct-s{position:sticky;top:0;height:100vh;overflow:hidden;background:#fff}.wct-w{position:relative;z-index:1;height:100%;border-left:1px solid var(--ln);border-right:1px solid var(--ln);pointer-events:none}
.wct-n{--g:clamp(0,calc((var(--q) - .02)/.46),1);position:absolute;left:0;right:0;top:0;height:calc(100% + 28px);background:linear-gradient(180deg,#101010 calc(100% - 28px),rgba(16,16,16,0));transform:translateY(calc((var(--g)*var(--g)*(3 - 2*var(--g)) - 1)*100%))}
.wct-c{--u:clamp(0,calc((var(--q) - .5)*2.2),1);position:absolute;left:0;right:0;top:50%;text-align:center;color:#fff;mix-blend-mode:difference;transform:translateY(calc(-50% - var(--u)*6vh))}
.wct-l{margin:0;font:500 12px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.08em}
.wct-t{margin:16px 0 0;font-size:clamp(72px,11vw,200px);line-height:.9;font-weight:600;letter-spacing:-.05em;font-variant-numeric:tabular-nums}
.wct-b{width:min(460px,70vw);height:2px;margin:30px auto 0;background:rgba(255,255,255,.35)}.wct-b i{display:block;height:100%;width:calc(clamp(0,calc(var(--q)/.5),1)*100%);background:#fff}
.wct-m{--v:clamp(0,calc((var(--q) - .5)*5),1);position:absolute;left:0;right:0;top:calc(50% + clamp(90px,10vw,170px));margin:0;padding:0 24px;text-align:center;color:#fff;font:400 clamp(24px,2.2vw,40px)/1.2 Georgia,"Times New Roman",serif;letter-spacing:-.02em;opacity:var(--v);transform:translateY(calc((1 - var(--v))*14px))}
.wct:not(.sp-live){--q:1;height:auto}.wct:not(.sp-live) .wct-s{position:relative;height:720px}
/* the 10 PM conversation on black: the chat itself, filling as you scroll; one accent, the booking */
.wcx{--q:var(--p,1);position:relative;height:240vh;background:var(--dk);color:#fff}
.wcx-s{position:sticky;top:0;height:100vh;overflow:hidden}
.wcx-g{height:100%;display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);align-items:center;gap:clamp(40px,5vw,100px);padding:0 var(--pad);border-left:1px solid var(--dl);border-right:1px solid var(--dl);box-sizing:border-box}
.wcx-l .fu-lab{color:#8f9197}.wcx-l h2{margin:22px 0 0;max-width:10em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.wcx-l dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;max-width:30em;margin:clamp(36px,3.4vw,60px) 0 0;padding-top:22px;border-top:1px solid var(--dl)}
.wcx-l dt{font:500 11px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:#8f9197}.wcx-l dd{margin:10px 0 0;font-size:clamp(22px,1.9vw,34px);font-weight:560;letter-spacing:-.03em}
.wcx-l dd{opacity:calc(.3 + clamp(0,calc((var(--q) - .78)*8),1)*.7)}
.wcx-r{display:grid;justify-items:center}
.wcx-c{display:flex;flex-direction:column;width:min(100%,440px);height:min(600px,72vh);border-radius:22px;background:#fff;color:#17181a;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 50px 100px -40px rgba(0,0,0,.8)}
.wcx-h{display:flex;align-items:center;gap:10px;padding:16px 20px;border-bottom:1px solid #eef0f3;font-size:14.5px}.wcx-h i{width:30px;height:30px;border-radius:9px;background:#17181a}.wcx-h b{font-weight:600}.wcx-h span{margin-left:auto;font-size:12.5px;color:#8a8d93}
.wcx-b{flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:10px;padding:18px 18px 10px;overflow:hidden}
.wcx-m{--v:clamp(0,calc((var(--q) - var(--t))*14),1);display:grid;max-height:calc(var(--v)*140px);opacity:var(--v);transform:translateY(calc((1 - var(--v))*10px))}
.wcx-m p{width:fit-content;max-width:82%;margin:0;padding:12px 15px;border-radius:18px;font-size:15px;line-height:1.4}
.wcx-m.v p{justify-self:end;background:#f0f1f4;border-bottom-right-radius:5px}
.wcx-m.o{--w:clamp(0,calc((var(--q) - var(--t) - .045)*20),1)}.wcx-m.o p{grid-area:1/1;background:#17181a;color:#fff;border-bottom-left-radius:5px}
.wcx-m.o .tx{opacity:var(--w)}.wcx-m.o .ty{display:flex;gap:4px;align-items:center;height:20px;opacity:calc(1 - var(--w))}
.wcx-m.o .ty i{width:6px;height:6px;border-radius:50%;background:#a3a5aa;animation:wcty 1s infinite ease-in-out}.wcx-m.o .ty i:nth-child(2){animation-delay:.15s}.wcx-m.o .ty i:nth-child(3){animation-delay:.3s}
@keyframes wcty{50%{transform:translateY(-3px);opacity:.5}}
.wcx-bk{display:flex;gap:12px;align-items:flex-start;padding:14px 15px;border-radius:14px;box-shadow:inset 0 0 0 1.5px #266df1}
.wcx-bk svg{flex:none;width:20px;height:20px;padding:3px;border-radius:50%;background:#266df1;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.wcx-bk b{display:block;font-size:15.5px;font-weight:600;letter-spacing:-.015em}.wcx-bk span{display:block;margin-top:3px;font-size:13px;color:#6b6e75}
.wcx-f{margin:6px 14px 14px;padding:12px 14px;border-radius:12px;box-shadow:inset 0 0 0 1px #e3e5e9;font-size:14px;color:#a3a5aa}
.wcx-k{margin:18px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#6f7177}
.wcx:not(.sp-live){--q:1;height:auto}.wcx:not(.sp-live) .wcx-s{position:relative;height:auto;padding:100px 0}
/* every answer traced to where it came from */
.wcs{border-top:1px solid var(--ln)}.wcs-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.wcs-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.wcs-h .fu-lab{grid-column:1/-1}
.wcs-h h2{margin:0;max-width:11em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.wcs-h p:last-child{margin:0;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.wcs-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;align-items:start;margin-top:clamp(52px,4.6vw,84px)}
.wcs-c{--v:clamp(0,calc(var(--p,1)*5 - var(--i)*.7 - .2),1);position:relative;padding-bottom:16px;border-radius:16px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 24px 50px -32px rgba(30,40,110,.4);overflow:hidden;opacity:var(--v);transform:translateY(calc((1 - var(--v))*20px))}
.wcs-t{position:relative;padding:18px 16px 15px;border-bottom:1px solid #eef0f3}.wcs-t::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:var(--c)}
.wcs-t i{display:block;width:8px;height:8px;border-radius:50%;background:var(--c)}.wcs-t b{display:block;margin-top:12px;font-size:15.5px;font-weight:600;letter-spacing:-.015em}.wcs-t span{display:block;margin-top:5px;font-size:13px;line-height:1.38;color:var(--t2)}
.wcs-c.b0 .wcs-t{background:#17181a;color:#fff;border-bottom:0}.wcs-c.b0 .wcs-t::before{display:none}.wcs-c.b0 .wcs-t i{background:#fff}.wcs-c.b0 .wcs-t span{color:#a3a5aa}
.wcs-c>p,.wcq-c>p{margin:12px 14px 0;max-width:86%;width:fit-content;padding:9px 12px;border-radius:13px;font-size:13.5px;line-height:1.38}
.wcs-c>p.v,.wcq-c>p.v{margin-left:auto;background:#f0f1f4;color:#17181a;border-bottom-right-radius:4px}.wcs-c>p.o,.wcq-c>p.o{background:#266df1;color:#fff;border-bottom-left-radius:4px}
.wcs-c.b0>p.o{background:#17181a}.wcs-c>p.v+p.o{margin-top:6px}
.wcs .wcx-k{color:var(--t3);text-align:left}
/* questions, the way the chat would answer them */
.wcq{border-top:1px solid var(--ln)}.wcq-g{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.wcq-t{align-self:center;padding:clamp(96px,8vw,150px) var(--pad)}.wcq-t h2{margin:0;font:400 clamp(52px,6vw,110px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.035em}.wcq-t p{margin:20px 0 0;max-width:22em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.wcq-p{display:grid;place-items:center;padding:clamp(56px,5vw,96px) clamp(24px,3.4vw,64px);border-left:1px solid var(--ln);background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
.wcq-c{width:100%;max-width:470px;padding-bottom:18px;border-radius:18px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 2px 4px rgba(23,24,26,.04),0 40px 80px -40px rgba(30,40,110,.45)}
.wcq-b{display:flex;align-items:center;gap:9px;padding:15px 18px;border-bottom:1px solid #eceef2;font-size:14px}.wcq-b .dot{width:8px;height:8px;border-radius:50%;background:#266df1}.wcq-b b{font-weight:600}.wcq-b em{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#8a8d93}
.wcq-c>p{font-size:14.5px}.wcq-c>p.v{margin-top:16px}.wcq-c>p.o{margin-top:6px}
@media(max-width:1180px){.wcs-g{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:860px){.wch h1{font-size:40px}.wch-l{height:auto;margin-top:22px}.wch-l::before{left:5px;right:auto;top:0;bottom:0;width:1.5px;height:auto;transform-origin:50% 0;animation-name:wclinev}
@keyframes wclinev{from{transform:scaleY(0)}}
.wch-x{display:none}.wch-q{position:relative;left:auto;top:auto;padding:0 0 16px 28px}.wch-q>i{left:0;top:14px}.wch-q>div,.wch-q:last-child>div{position:static;max-width:none;width:auto}.wch-q>div::before{display:none}
.wct{height:200vh}.wcx{height:230vh}.wcx-g{grid-template-columns:minmax(0,1fr);align-content:center;gap:22px;padding:70px var(--pad) 20px}.wcx-l h2{margin-top:12px;font-size:28px}.wcx-l dl{display:none}.wcx-c{height:min(470px,62vh)}.wcx-h span{display:none}.wcx-k{display:none}
.wcs-h,.wcq-g{grid-template-columns:minmax(0,1fr)}.wcs-g{grid-template-columns:minmax(0,1fr)}.wcq-t{padding:64px var(--pad) 28px}.wcq-p{border-left:0;border-top:1px solid var(--ln);padding:32px 14px}}
/* ============ phone agent, rebuilt ============ */
.pah,.pax{position:relative;background:var(--dk);color:#fff}
.pah::after,.pax::before,.pax::after{content:"";position:absolute;left:max(100px,calc((100vw - 1390px)/2));right:max(100px,calc((100vw - 1390px)/2));height:240px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px)}
.pah::after,.pax::after{bottom:0;-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}.pax::before{top:0;-webkit-mask-image:linear-gradient(180deg,#000,transparent);mask-image:linear-gradient(180deg,#000,transparent)}
.pah-i{position:relative;z-index:1;display:grid;justify-items:center;text-align:center;padding:clamp(72px,7vw,124px) var(--pad) clamp(110px,9vw,170px);border-left:1px solid var(--dl);border-right:1px solid var(--dl)}
.pah .fu-lab,.pax .fu-lab{color:#8f9197}
.pah h1{margin:24px 0 0;max-width:12em;color:#fff;font-size:clamp(48px,5.6vw,104px);line-height:.96;font-weight:600;letter-spacing:-.05em;white-space:normal}
.pah .sub{margin:26px auto 0;max-width:34em;font-size:clamp(16px,1.15vw,20px);line-height:1.45;color:#a3a5aa}
.pah .cta{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin-top:34px}.pah .cta .btn{background:#fff;color:#101010}.pah .cta .btn.q{background:transparent;color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.28)}
.pah-c{width:100%;max-width:1000px;margin-top:clamp(60px,5.4vw,96px);text-align:left}
.pah-h{display:flex;align-items:center;gap:16px;padding-bottom:16px;border-bottom:1px solid var(--dl);font-size:14px}
.pah-h span{display:flex;align-items:center;gap:8px;font:500 11px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:#8f9197}.pah-h span i{width:8px;height:8px;border-radius:50%;background:#e5484e;animation:pablink 1.6s ease-in-out infinite}
.pah-h b{font-weight:560}.pah-h time{margin-left:auto;font:500 13px/1 "Geist Mono",monospace}
@keyframes pablink{50%{opacity:.25}}
.pah-w{display:flex;align-items:center;gap:3px;height:clamp(110px,10vw,170px);margin:24px 0}
.pah-w i{flex:1;height:calc(var(--h)*1%);border-radius:2px;background:rgba(255,255,255,.5);animation:pawave 1.2s var(--d) ease-in-out infinite alternate}.pah-w i.a{background:#266df1}
@keyframes pawave{from{transform:scaleY(.3)}to{transform:scaleY(1)}}
.pah-t{display:grid;gap:12px;padding-top:22px;border-top:1px solid var(--dl)}
.pah-t p{display:grid;grid-template-columns:7.5em minmax(0,1fr);gap:16px;margin:0;font-size:clamp(15px,1.05vw,18px);line-height:1.42;color:#d9dade;opacity:0;animation:pain .6s calc(.7s + var(--i)*1.3s) cubic-bezier(.2,.7,.2,1) forwards}
.pah-t span{font:500 11px/1.9 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:#8f9197}.pah-t p.a span{color:#7fa8f7}
@keyframes pain{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.pah-x{margin:24px 0 0;font:500 11px/1 "Geist Mono",monospace;color:#6f7177}
@media(prefers-reduced-motion:reduce){.pah-w i,.pah-h span i{animation:none}.pah-t p{animation:none;opacity:1}}
/* the rings: answered on the second; the connected call's black grows from the phone */
.par{--q:var(--p,1);--cx:64%;--cy:50%;--gs:min(76vh,700px);position:relative;height:270vh;background:#fff}
.par-s{position:sticky;top:0;height:100vh;overflow:hidden}.par-w{height:100%;border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.par-t{position:absolute;left:calc(max(0px,(100vw - 1390px)/2) + var(--pad));top:50%;max-width:30em;transform:translateY(-50%)}
.par-t h2{margin:20px 0 0;max-width:8.5em;font:400 clamp(40px,4.2vw,78px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.par-t p:last-child{margin:22px 0 0;max-width:23em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.par-g{position:absolute;left:var(--cx);top:var(--cy);width:var(--gs);height:var(--gs);transform:translate(-50%,-50%) scale(calc(.9 + var(--q)*.22));overflow:visible}
.pr{--s:clamp(0,calc((var(--q) - var(--t))/.13),1)}.pr1{--t:-.04}.pr2{--t:.05}.pr3{--t:.15}.pr4{--t:.22}.pr5{--t:.29}
.pr circle{fill:none;stroke:#17181a;stroke-width:1.5;vector-effect:non-scaling-stroke;transform:scale(calc(.55 + var(--s)*.45));opacity:var(--s)}
.pr3 circle,.pr4 circle,.pr5 circle{stroke:#c3c6cd;stroke-dasharray:3 6}
.pr text{font:500 15px "Geist Mono",monospace;fill:#8a8d93;opacity:var(--s)}.pr2 text{opacity:calc(var(--s) - var(--a,0)*4)}
.par-g{--a:clamp(0,calc((var(--q) - .12)/.1),1)}
.pr-a{fill:none;stroke:#266df1;stroke-width:3;vector-effect:non-scaling-stroke;opacity:var(--a)}.pr-at{font:500 15px "Geist Mono",monospace;fill:#266df1;opacity:var(--a)}
.pr-p circle{fill:#17181a}.pr-p circle.b{fill:#266df1;opacity:var(--a)}.pr-h path{fill:none;stroke:#fff;stroke-width:2.4;stroke-linejoin:round}
.par-z{--g:clamp(0,calc((var(--q) - .4)/.34),1);--e:calc(var(--g)*var(--g)*(3 - 2*var(--g)));position:absolute;inset:0;background:#101010;clip-path:circle(calc(var(--e)*125vmax + (1 - var(--e))*var(--gs)*.05) at var(--cx) var(--cy));opacity:clamp(0,calc((var(--q) - .4)*80),1)}
.par-e{--v:clamp(0,calc((var(--q) - .74)*7),1);position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:22px;padding:0 24px;text-align:center;color:#fff;opacity:var(--v);transform:translateY(calc((1 - var(--v))*18px))}
.par-e time{font:500 12px/1 "Geist Mono",monospace;color:#7fa8f7}.par-e p{margin:0;max-width:14em;font:400 clamp(40px,5vw,92px)/1.04 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.par-e span{max-width:26em;font-size:clamp(16px,1.15vw,20px);line-height:1.45;color:#a3a5aa}
.par:not(.sp-live){--q:.34;height:auto}.par:not(.sp-live) .par-s{position:relative;height:auto;min-height:760px}.par:not(.sp-live) .par-z,.par:not(.sp-live) .par-e{display:none}
/* after the call: the transcript and what you read, joined by colour */
.pax-i{position:relative;z-index:1;border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(120px,10vw,190px) var(--pad) clamp(150px,13vw,240px)}
.pax-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.pax-h .fu-lab{grid-column:1/-1}
.pax-h h2{margin:0;max-width:10em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.pax-h p:last-child{margin:0;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:#a3a5aa}
.pk0{--c:#8b5cf6}.pk1{--c:#266df1}.pk2{--c:#f0a001}.pk3{--c:#0ea5a0}
.pax-d{position:relative;container-type:inline-size;aspect-ratio:1200/560;margin-top:clamp(56px,5vw,96px)}
.pax-d svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.pxl{--e:clamp(0,calc(var(--p,1)*4.6 - var(--i)*.75 - .5),1);fill:none;stroke:var(--c);stroke-width:1.6;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--e))}
.pax-a,.pax-b{position:absolute;top:0;height:100%;border-radius:1.4cqw;overflow:hidden}
.pax-a{left:0;width:45%;background:#17181a;box-shadow:inset 0 0 0 1px rgba(255,255,255,.09)}
.pax-ah,.pax-bh{position:absolute;left:0;right:0;top:0;height:10%;display:flex;align-items:center;gap:1cqw;padding:0 2cqw;font-size:1.1cqw;border-bottom:1px solid rgba(255,255,255,.09)}
.pax-ah b,.pax-bh b{font-weight:600}.pax-ah span,.pax-bh span{font:500 .85cqw/1 "Geist Mono",monospace;color:#8f9197}.pax-ah em{margin-left:auto;font:500 .85cqw/1 "Geist Mono",monospace;font-style:normal;color:#8f9197}
.pxa{position:absolute;left:2cqw;right:2cqw;display:grid;grid-template-columns:7.4cqw minmax(0,1fr);gap:1cqw;margin:0;font-size:1.22cqw;line-height:1.42;color:#d9dade}
.pxa .tx{font-style:normal}.pxa span{font:500 .82cqw/1.75 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:#8f9197}.pxa.a{color:#a3a5aa}.pxa.a span{color:#7fa8f7}
.pxa mark{color:#fff;background:linear-gradient(var(--c),var(--c)) 0 100%/calc(var(--u)*100%) .2cqw no-repeat;--u:clamp(0,calc(var(--p,1)*4.6 - var(--i)*.75 - .2),1)}.pk1{--i:1}.pk2{--i:2}.pk3{--i:3}
.pax-b{left:56.667%;width:43.333%;background:#fff;color:#17181a}.pax-bh{border-bottom-color:#eef0f3}.pax-bh span{margin-left:auto}
.pxr{--v:clamp(0,calc(var(--p,1)*4.6 - var(--i)*.75 - .9),1);position:absolute;left:0;right:0;height:12.14%;display:grid;grid-template-columns:2cqw 6.4cqw minmax(0,1fr);grid-template-rows:auto auto;align-content:center;column-gap:.4cqw;padding:0 2cqw;border-top:1px solid #f0f1f4;opacity:calc(.25 + var(--v)*.75)}
.pxr i{grid-row:1/3;align-self:center;width:.85cqw;height:.85cqw;border-radius:50%;background:var(--c)}
.pxr span{grid-row:1/3;align-self:center;font:500 .82cqw/1 "Geist Mono",monospace;color:#8a8d93}.pxr b{font-size:1.4cqw;font-weight:560;letter-spacing:-.015em}.pxr em{font-size:1cqw;font-style:normal;color:#6b6e75}
.pxr::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--c);transform:scaleY(var(--v))}
.pax-bf{position:absolute;left:2cqw;bottom:1.6cqw;margin:0;font:500 .85cqw/1 "Geist Mono",monospace;color:#8a8d93}
/* the problem: a Recents list fills as you scroll */
.pam{border-top:1px solid var(--ln)}.pam-g{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.pam-t{align-self:center;padding:clamp(96px,8vw,150px) var(--pad)}.pam-t h2{margin:22px 0 0;max-width:10em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.pam-s{margin:22px 0 0;max-width:25em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.pam-l{margin:44px 0 0;font:500 11px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:var(--t3)}
.pam-t ul{list-style:none;margin:14px 0 0;padding:0;max-width:28em;border-top:1px solid var(--ln)}.pam-t li{padding:14px 0;border-bottom:1px solid var(--ln);font-size:clamp(15px,1vw,17.5px);font-weight:500;letter-spacing:-.01em}
.pam-p{display:grid;place-items:center;padding:clamp(56px,5vw,96px) clamp(24px,3.4vw,64px);border-left:1px solid var(--ln);background:#f6f7f9}
.pam-c{width:100%;max-width:520px;border-radius:18px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 2px 4px rgba(23,24,26,.04),0 40px 80px -40px rgba(30,40,110,.45);overflow:hidden}
.pam-h{display:flex;align-items:center;gap:10px;padding:16px 20px;border-bottom:1px solid #eceef2;font-size:14px}.pam-h b{font-weight:600}.pam-h span{color:var(--t2);font-size:13px}.pam-h em{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#8a8d93}
.pam-r{--v:clamp(0,calc(var(--p,1)*9 - var(--i)*1.05 - .6),1);display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:14px;align-items:center;padding:13px 20px;border-bottom:1px solid #f0f1f4;opacity:var(--v);transform:translateY(calc((1 - var(--v))*-10px))}
.pam-r svg{width:18px;height:18px;fill:none;stroke:#e5484e;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.pam-r b{display:block;font-size:15px;font-weight:560;letter-spacing:-.012em;color:#c8323a}.pam-r span{display:block;margin-top:2px;font-size:12.5px;color:#8a8d93}.pam-r time{font:500 12px/1 "Geist Mono",monospace;color:#8a8d93}
.pam-r b{color:#e5484e}
.pam-f{display:grid;gap:4px;padding:18px 20px 20px;background:#fbfbfc;opacity:clamp(0,calc(var(--p,1)*9 - 7.6),1)}.pam-f b{font-size:22px;font-weight:600;letter-spacing:-.025em}.pam-f>span{font-size:13.5px;color:var(--t2)}
/* the fork, full width */
.paf{border-top:1px solid var(--ln)}.paf-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad) clamp(80px,6.4vw,120px)}
.paf-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.paf-h .fu-lab{grid-column:1/-1}
.paf-h h2{margin:0;max-width:10em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}.paf-h p:last-child{margin:0;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}
.paf-p{margin-top:clamp(48px,4.4vw,80px);padding:clamp(40px,4vw,72px) clamp(20px,2.4vw,44px);border-radius:20px;background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px;box-shadow:0 0 0 1px var(--ln)}
.paf-d{display:block;width:100%;overflow:visible}.paf-d.tl{display:none}
.pfl{--e:clamp(0,calc((var(--p,1) - var(--t))*5),1);fill:none;stroke:#17181a;stroke-width:1.7;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--e))}.pfl.b{stroke:#266df1}.pfl.y{stroke:#f0a001}
.pfn{--e:clamp(0,calc((var(--p,1) - var(--t))*6),1);opacity:var(--e)}
.pfn rect{fill:#fff;stroke:#d6d9df;stroke-width:1}.pfn text{font-size:17px;font-weight:560;letter-spacing:-.012em;text-anchor:middle;fill:#17181a}.pfn text.s{font:500 12px "Geist Mono",monospace;letter-spacing:0;fill:#8a8d93}
.pfn.b rect{fill:#266df1;stroke:none}.pfn.b text{fill:#fff}.pfn.b text.s{fill:#cfdcfd}.pfn.y rect{stroke:#f0a001;stroke-width:1.6}.pfn.k rect{fill:#17181a;stroke:none}.pfn.k text{fill:#fff}.pfn.k text.s{fill:#a3a5aa}
.pfc{font:500 12.5px "Geist Mono",monospace;text-anchor:middle;stroke:#fcfcfd;stroke-width:7px;paint-order:stroke;opacity:clamp(0,calc((var(--p,1) - .12)*6),1)}.pfc.b{fill:#266df1}.pfc.y{fill:#c98500}
.pfd{--m:clamp(0,calc((var(--p,1) - .15)*1.35),1);fill:none;stroke-width:12;stroke-linecap:round;stroke-dasharray:0 1;stroke-dashoffset:calc(var(--m)*-1);opacity:calc(clamp(0,var(--m)*40,1) - clamp(0,calc((var(--m) - .985)*70),1))}.pfd.b{stroke:#266df1}.pfd.y{stroke:#f0a001}
/* setup as a two-sided spine */
.pas{border-top:1px solid var(--ln)}.pas-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.pas-h{text-align:center}.pas-h .fu-lab{display:inline-block}.pas-h h2{margin:22px auto 0;max-width:12em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em;text-wrap:balance}
.pas-g{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:clamp(64px,8vw,150px);max-width:1040px;margin:clamp(52px,4.4vw,80px) auto 0}
.pas-g::before{content:"";position:absolute;left:50%;top:40px;bottom:0;width:1.5px;margin-left:-.75px;background:#266df1;transform-origin:50% 0;transform:scaleY(clamp(0,calc(var(--p,1)*1.4 - .15),1))}
.pas-l{margin:0 0 22px;text-align:right;font:500 11px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:var(--t3)}.pas-l.r{text-align:left;color:#266df1}
.pas-r{--v:clamp(0,calc(var(--p,1)*4.2 - var(--i)*.9 - .7),1);position:relative;grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:inherit;padding:30px 0;border-top:1px solid var(--ln);opacity:calc(.2 + var(--v)*.8)}
.pas-r p{margin:0;font-size:clamp(18px,1.45vw,26px);line-height:1.28;font-weight:500;letter-spacing:-.016em;transform:translateX(calc((1 - var(--v))*22px))}.pas-r p:first-child{text-align:right;transform:translateX(calc((1 - var(--v))*-22px))}
.pas-r i{position:absolute;left:50%;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px #17181a}.pas-r i::after{content:"";position:absolute;inset:-2px;border-radius:50%;background:#266df1;transform:scale(clamp(0,calc(var(--v)*3 - 2),1))}
/* questions as a thread */
.paq{border-top:1px solid var(--ln)}.paq-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8vw,150px) var(--pad)}
.paq h2{margin:0 0 clamp(44px,3.6vw,68px);font:400 clamp(40px,4.4vw,80px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.paq-t{display:grid;gap:clamp(44px,3.8vw,68px);max-width:1040px}
.paq-r{display:grid;gap:14px;padding-top:clamp(28px,2.4vw,40px);border-top:1px solid var(--ln)}
.paq-r p{display:grid;grid-template-columns:4em minmax(0,1fr);gap:18px;align-items:baseline;margin:0}
.paq-r span{font:500 11px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:var(--t3)}
.paq-r .q{font:400 clamp(26px,2.4vw,42px)/1.12 Georgia,"Times New Roman",serif;letter-spacing:-.02em}
.paq-r .a{margin-left:clamp(0px,7vw,130px);font-size:clamp(16px,1.15vw,20px);line-height:1.45;color:var(--t2)}.paq-r .a span{color:#266df1}
@media(max-width:860px){.pah h1{font-size:46px}.pah-t p{grid-template-columns:minmax(0,1fr);gap:4px}.pah-w{gap:2px}
.par{--cx:50%;--cy:68%;--gs:min(92vw,50vh);height:240vh}.par-t{top:84px;left:20px;right:20px;transform:none}.par-t h2{font-size:36px}.par-t p:last-child{margin-top:14px;font-size:15.5px}.pr text,.pr-at{font-size:22px}
.pax-h,.paf-g{grid-template-columns:minmax(0,1fr)}.pax-i{padding:110px var(--pad) 130px}
.pax-d{aspect-ratio:auto;container-type:normal}.pax-d svg{display:none}.pax-a,.pax-b{position:static;width:auto;height:auto;border-radius:14px}.pax-b{margin-top:14px}
.pax-ah,.pax-bh{position:static;height:auto;padding:14px 16px;font-size:13px;gap:10px}.pax-ah span,.pax-bh span,.pax-ah em{font-size:11px}
.pxa{position:static;grid-template-columns:minmax(0,1fr);gap:4px;padding:10px 16px;font-size:15px}.pxa span{font-size:10.5px}.pxa:last-child{padding-bottom:18px}.pxa mark{background-size:calc(var(--u)*100%) 2px}
.pxr{position:static;height:auto;grid-template-columns:14px 4.8em minmax(0,1fr);padding:14px 16px;column-gap:6px}.pxr i{width:8px;height:8px}.pxr span{font-size:10.5px}.pxr b{font-size:16px}.pxr em{font-size:13px}.pax-bf{position:static;padding:12px 16px 16px;font-size:11px}
.paf-h,.pam-g{grid-template-columns:minmax(0,1fr)}.paf-p{padding:24px 10px;border-radius:14px}.paf-d.wd{display:none}.paf-d.tl{display:block}.pfn text{font-size:22px}.pfn text.s{font-size:15px}.pfc{font-size:16px}.pam-t{padding:64px var(--pad) 36px}.pam-h span{display:none}.pam-p{border-left:0;border-top:1px solid var(--ln);padding:32px 14px}
.pas-g{column-gap:44px}.pas-r p{font-size:15.5px}.paq-r .a{margin-left:0}.paq-r p{grid-template-columns:minmax(0,1fr);gap:8px}}
/* ============ websites, redone ============ */
.wbx{border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 2px 4px rgba(23,24,26,.04),0 44px 90px -44px rgba(30,40,110,.5);overflow:hidden}
.wbx-b{display:flex;align-items:center;gap:7px;height:38px;padding:0 14px;border-bottom:1px solid #eceef2;background:#fafafb}.wbx-b i{width:10px;height:10px;border-radius:50%;background:#e2e4e8}
.wbx-b span{display:flex;align-items:center;margin-left:16px;flex:0 1 300px;height:24px;padding:0 12px;border-radius:7px;background:#f0f1f4;font:500 11.5px/1 "Geist Mono",monospace;color:#8a8d93}
.wbx-v{position:relative;overflow:hidden}
.wsm{color:#17181a;background:#fff}
.wsm-n{display:flex;align-items:center;gap:2em;height:4.4em;padding:0 2.2em;border-bottom:1px solid #eef0f3}
.wsm-n b{display:flex;align-items:center;gap:.6em;margin-right:auto;font-weight:640;letter-spacing:-.02em}.wsm-n b i{width:1.4em;height:1.4em;border-radius:.4em;background:#17181a}
.wsm-n span{color:#6b6e75;font-size:.92em}.wsm-n em{font-style:normal;padding:.65em 1.1em;border-radius:.6em;background:#266df1;color:#fff;font-weight:560;font-size:.92em}
.wsm-g{display:grid;grid-template-columns:1.15fr .85fr;gap:2.6em;padding:3.2em 2.2em 2.8em}
.wsm-k{margin:0;font:500 .78em/1 "Geist Mono",monospace;color:#8a8d93}
.wsm-t h3{margin:.75em 0 0;font-size:3.1em;line-height:1;font-weight:640;letter-spacing:-.045em}
.wsm-s{margin:1.1em 0 0;max-width:24em;line-height:1.45;color:#5d6067}
.wsm-p{display:grid;grid-template-columns:repeat(3,1fr);gap:.7em;margin-top:2.2em}.wsm-p i{aspect-ratio:4/3;border-radius:.7em;background:repeating-linear-gradient(135deg,#eceef2 0 2px,#f7f8fa 2px 7px)}
.wsm-b{align-self:start;display:grid;gap:.8em;padding:1.4em;border-radius:1em;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.09),0 22px 44px -26px rgba(30,40,110,.4)}
.wsm-b>b{font-size:1.15em;font-weight:600;letter-spacing:-.02em}
.wsm-b label{display:grid;gap:.45em;font-size:.8em;color:#6b6e75}.wsm-b u{display:flex;align-items:center;height:2.6em;padding:0 .9em;border-radius:.6em;box-shadow:inset 0 0 0 1px #dfe1e6;text-decoration:none;color:#17181a;font-size:1.2em;font-weight:520}
.wsm-b p{margin:.3em 0 0;font-size:.8em;color:#6b6e75}
.wsm-tm{display:grid;grid-template-columns:repeat(3,1fr);gap:.45em}.wsm-tm span{display:grid;place-items:center;height:2.4em;border-radius:.55em;box-shadow:inset 0 0 0 1px #dfe1e6;font-size:.82em;font-weight:520}.wsm-tm span.on{background:#266df1;color:#fff;box-shadow:none}
.wsm-b em{display:grid;place-items:center;height:2.9em;border-radius:.7em;background:#17181a;color:#fff;font-style:normal;font-weight:560;font-size:.95em}
/* hero: the site bleeds off the right */
.wbh{border-bottom:1px solid var(--ln);overflow:hidden}
.wbh-g{display:grid;grid-template-columns:minmax(0,.78fr) minmax(0,1.22fr);min-height:min(880px,calc(100vh - 64px));border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.wbh-t{align-self:center;padding:clamp(48px,5vw,96px) var(--pad)}
.wbh h1{margin:22px 0 0;max-width:7.5em;font-size:clamp(46px,4.7vw,88px);line-height:.98;font-weight:600;letter-spacing:-.048em;white-space:normal}
.wbh .sub{margin:26px 0 0;max-width:25em;font-size:clamp(16px,1.12vw,20px);line-height:1.45;color:var(--t2)}
.wbh .cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:34px}
.wbh-p{position:relative;display:flex;align-items:center;padding:clamp(48px,5vw,96px) 0;border-left:1px solid var(--ln);background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
.wbh-p .wbx{flex:1;min-width:0;margin:0 clamp(28px,3.4vw,64px);animation:wbup .9s cubic-bezier(.2,.7,.2,1) both}
.wbh .wsm{font-size:clamp(10.5px,.84vw,14px)}
.wbh-k{position:absolute;left:clamp(18px,2vw,40px);bottom:clamp(44px,7vh,96px);z-index:2;display:flex;gap:12px;align-items:flex-start;padding:14px 18px 15px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 26px 50px -24px rgba(30,40,110,.5);animation:wbup .7s 1.2s cubic-bezier(.2,.7,.2,1) both}
.wbh-k i{flex:none;width:9px;height:9px;margin-top:5px;border-radius:50%;background:#266df1}.wbh-k b{display:block;font-size:14.5px;font-weight:580;letter-spacing:-.012em}.wbh-k span{display:block;margin-top:4px;font-size:12.5px;color:var(--t2)}
.wbh-x{position:absolute;left:clamp(32px,4vw,80px);bottom:18px;margin:0;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
@keyframes wbup{from{opacity:0;transform:translateY(18px)}}
@media(prefers-reduced-motion:reduce){.wbh-p .wbx,.wbh-k{animation:none}}
/* before and after: a wipe that follows the scroll */
.wbw{border-top:1px solid var(--ln)}.wbw-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(100px,8.4vw,160px) var(--pad) clamp(80px,6.4vw,120px)}
.wbw-h{text-align:center}.wbw-h .fu-lab{display:inline-block}
.wbw-t{margin:22px auto 0;max-width:11em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em;text-wrap:balance}
.wbw-s{--w:clamp(0,calc((var(--p,1) - .12)*1.5),1);max-width:1120px;margin:clamp(52px,4.6vw,84px) auto 0}
.wbw .wsm,.wbw .wsb{font-size:clamp(10px,.94vw,15px)}
.wbw-b{position:absolute;inset:0;clip-path:inset(0 0 0 calc(var(--w)*100%))}
.wbw-r{position:absolute;top:0;bottom:0;left:calc(var(--w)*100%);z-index:3;border-left:2px solid #17181a}
.wbw-r::after{content:"";position:absolute;top:50%;left:-14px;width:22px;height:22px;margin-top:-11px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px #17181a}
.wbw-r span{opacity:calc(clamp(0,calc((1 - var(--w))*10),1)*clamp(0,calc(var(--w)*10),1));position:absolute;top:16px;padding:6px 10px;border-radius:7px;font:500 11px/1 "Geist Mono",monospace;white-space:nowrap;color:#fff}.wbw-r span:first-child{right:12px;background:#266df1}.wbw-r span:last-child{left:12px;background:#17181a}
.wsb{position:absolute;inset:0;display:flex;flex-direction:column;background:#fbfbfc;color:#7b7e85}
.wsb-n{display:flex;align-items:center;gap:1.4em;height:4.4em;padding:0 2.2em;border-bottom:1px solid #e9eaee;font-size:.9em}.wsb-n b{margin-right:auto;color:#5f6268;font-weight:600}
.wsb-h{position:relative;display:flex;align-items:center;justify-content:space-between;gap:2em;height:40%;padding:0 2em;background:linear-gradient(180deg,#c9ccd2,#b4b7be);color:#fff;text-align:center}
.wsb-h>div:not(.wsb-d){flex:1}.wsb-h b{display:block;font-size:2.3em;font-weight:500;letter-spacing:-.02em}.wsb-h p{margin:.5em 0 0;font-size:1.05em}.wsb-h em{display:inline-block;margin-top:1.2em;padding:.6em 1.3em;border:1px solid rgba(255,255,255,.85);font-style:normal;font-size:.85em}
.wsb-a{font-size:2.6em;line-height:1}.wsb-d{position:absolute;left:0;right:0;bottom:1em;display:flex;justify-content:center;gap:.5em}.wsb-d i{width:.55em;height:.55em;border-radius:50%;background:rgba(255,255,255,.5)}.wsb-d i.on{background:#fff}
.wsb-g{flex:1;display:grid;grid-template-columns:1.2fr .8fr;gap:2.4em;padding:2em 2.2em}
.wsb-x b,.wsb-f b{display:block;margin-bottom:.9em;color:#5f6268;font-weight:560}.wsb-x u{display:block;height:.6em;margin-bottom:.75em;border-radius:3px;background:#e3e5e9}.wsb-x u.s{width:62%}
.wsb-f{display:grid;align-content:start;gap:.6em;padding:1.2em;border-radius:.4em;background:#f1f2f4}.wsb-f label{display:grid;gap:.3em;font-size:.8em}.wsb-f u{display:block;height:2em;background:#fff;box-shadow:inset 0 0 0 1px #dcdee2}.wsb-f u.t{height:4em}
.wsb-f em{justify-self:start;padding:.5em 1.2em;background:#c4c6cc;color:#fff;font-style:normal;font-size:.85em}
.wsb-c{position:absolute;left:1.4em;right:1.4em;bottom:1.4em;display:flex;align-items:center;justify-content:space-between;gap:1em;padding:1em 1.3em;border-radius:.5em;background:#5f6268;color:#fff;font-size:.85em}.wsb-c em{padding:.45em 1.1em;border-radius:.3em;background:#fff;color:#5f6268;font-style:normal}
.wbw-n{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(24px,3vw,56px);margin-top:clamp(40px,3.4vw,60px)}
.wbw-o{--v:clamp(0,calc((var(--w) - var(--t))*7 + .3),1);position:relative;padding-top:22px;border-top:1px solid var(--ln);opacity:calc(.22 + var(--v)*.78)}
.wbw-o::before{content:"";position:absolute;top:-1px;left:0;height:2px;width:calc(var(--v)*100%);background:var(--c)}
.wbw-o i{display:block;width:9px;height:9px;border-radius:50%;background:var(--c)}
.wbw-o b{display:block;margin-top:16px;font:400 clamp(22px,1.75vw,31px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:-.02em}.wbw-o span{display:block;margin-top:10px;max-width:22em;font-size:clamp(14.5px,.95vw,17px);line-height:1.42;color:var(--t2)}
.wbw-x,.wbm-x{margin:28px 0 0;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
/* the site map, drawn on black */
.wbm{position:relative;background:var(--dk);color:#fff}
.wbm::before,.wbm::after{content:"";position:absolute;left:max(100px,calc((100vw - 1390px)/2));right:max(100px,calc((100vw - 1390px)/2));height:240px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px)}
.wbm::before{top:0;-webkit-mask-image:linear-gradient(180deg,#000,transparent);mask-image:linear-gradient(180deg,#000,transparent)}.wbm::after{bottom:0;-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.wbm-i{position:relative;z-index:1;border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(150px,13vw,240px) var(--pad)}
.wbm-h{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px 64px;align-items:end}.wbm-h .fu-lab{grid-column:1/-1;color:#8f9197}
.wbm-t{margin:0;max-width:10em;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.wbm-s{margin:0;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:#a3a5aa}
.wbm-d{margin-top:clamp(64px,5.6vw,104px)}.wbm-d svg{display:block;width:100%;height:auto;overflow:visible}
.wm-e{--e:clamp(0,calc((var(--p,1) - var(--s))*3.2),1);fill:none;stroke:rgba(255,255,255,.34);stroke-width:1.5;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--e))}.wm-e.b{stroke:#266df1;stroke-width:1.8}
.wm-n{--e:clamp(0,calc((var(--p,1) - var(--s))*5),1);opacity:var(--e)}
.wm-n rect{fill:#1a1b1e;stroke:rgba(255,255,255,.24)}.wm-n text{fill:#fff;font-size:15px;font-weight:500;letter-spacing:-.01em;text-anchor:middle}
.wm-n.k rect{fill:#266df1;stroke:none}.wm-n.k text{font-weight:600}
.wm-c{fill:#8f9197;font:500 12px "Geist Mono",monospace;text-anchor:middle;opacity:clamp(0,calc((var(--p,1) - var(--s))*5),1)}
.wbm-x{color:#6f7177}
/* the free check, with an example result */
.wbc{border-top:1px solid var(--ln)}
.wbc-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.wbc-t{align-self:center;padding:clamp(88px,7.4vw,140px) var(--pad)}
.wbc-h{margin:22px 0 0;font:400 clamp(40px,4.4vw,80px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
.wbc-s{margin:22px 0 34px;max-width:26em;font-size:clamp(16px,1.1vw,19px);line-height:1.45;color:var(--t2)}.wbc-t .uc-f{max-width:540px}
.wbc-p{display:grid;place-items:center;padding:clamp(60px,5vw,100px) clamp(24px,3vw,60px);border-left:1px solid var(--ln);background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
.wbc-r{width:100%;max-width:470px;border-radius:16px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 2px 4px rgba(23,24,26,.04),0 36px 70px -34px rgba(30,40,110,.45);overflow:hidden}
.wbc-b{display:flex;align-items:center;gap:10px;padding:16px 20px;border-bottom:1px solid #eceef2;font-size:13.5px}.wbc-b b{font-weight:600}.wbc-b span{font:500 12px/1 "Geist Mono",monospace;color:#8a8d93}.wbc-b em{margin-left:auto;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:#8a8d93}
.wbc-x{--v:clamp(0,calc(var(--p,1)*4 - var(--i)*.8 - .6),1);display:flex;gap:14px;padding:20px 20px 22px;border-bottom:1px solid #f0f1f4;opacity:var(--v);transform:translateY(calc((1 - var(--v))*12px))}.wbc-x:last-child{border-bottom:0}
.wbc-x i{flex:none;width:10px;height:10px;margin-top:3px;border-radius:50%;background:var(--c)}
.wbc-x span{display:block;font:500 11px/1 "Geist Mono",monospace;color:#8a8d93}.wbc-x b{display:block;margin-top:9px;font-size:17.5px;line-height:1.3;font-weight:540;letter-spacing:-.016em}

/* websites: the tap, then the button becomes the screen */
.wbt{--q:var(--p,1);--by:157px;--bh:22px;--bw:147.6px;--ch:202px;position:relative;height:235vh;background:#fff}
.wbt-s{position:sticky;top:0;height:100vh;overflow:hidden}
.wbt-w{height:100%;border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.wbt-c{--o:clamp(0,calc(1 - (var(--q) - .3)*12),1);position:absolute;left:50%;top:calc(50% + var(--ch));width:340px;transform:translate(-50%,-100%);opacity:var(--o)}
.wbt-c .wsm-b{font-size:16px;color:#17181a;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 2px 4px rgba(23,24,26,.04),0 40px 80px -40px rgba(30,40,110,.5)}
.wbt-btn{--t:clamp(0,calc((var(--q) - .2)*14),1);transform:scale(calc(1 - var(--t)*(1 - var(--t))*.14))}
.wbt-f{position:absolute;left:50%;bottom:44px;width:60px;height:60px;margin:0 0 -30px -30px;border-radius:50%;box-shadow:0 0 0 2px #266df1;--r:clamp(0,calc((var(--q) - .15)*9),1);transform:scale(calc(.3 + var(--r)*1.9));opacity:calc(clamp(0,var(--r)*20,1)*(1 - var(--r)))}
.wbt-z{--g:clamp(0,calc((var(--q) - .26)/.42),1);--e:calc(var(--g)*var(--g)*(3 - 2*var(--g)));position:absolute;inset:0;display:grid;place-items:center;background:#101010;
clip-path:inset(calc((1 - var(--e))*(50% + var(--by) - var(--bh))) calc((1 - var(--e))*(50% - var(--bw))) calc((1 - var(--e))*(50% - var(--by) - var(--bh))) round calc(10.6px*(1 - var(--e))));opacity:clamp(0,calc((var(--q) - .2)*40),1)}
.wbt-y{transform:translateY(calc((1 - var(--e))*var(--by)));display:flex;align-items:center;gap:8px;color:#fff;font-size:15.2px;font-weight:560;opacity:clamp(0,calc(1 - var(--e)*5),1)}.wbt-y svg{width:16px;height:16px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.wbt-e{--v:clamp(0,calc((var(--q) - .7)*6),1);position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:22px;padding:0 24px;text-align:center;color:#fff;opacity:var(--v);transform:translateY(calc((1 - var(--v))*18px))}
.wbt-e p{margin:0;font:400 clamp(64px,8vw,150px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.035em}.wbt-e span{max-width:24em;font-size:clamp(16px,1.15vw,20px);line-height:1.45;color:#a3a5aa}
.wbt:not(.sp-live){--q:1;height:auto}.wbt:not(.sp-live) .wbt-s{position:relative;height:70vh}

@media(max-width:860px){.wbt{height:210vh;--by:145px;--bh:20.3px;--bw:135.8px;--ch:186px}.wbt-c{width:316px}.wbt-f{bottom:41px}}
/* questions as a ruled index */
main:has(.wbh) .fa-g{display:block;padding:clamp(88px,7vw,130px) var(--pad)}main:has(.wbh) .fa-t{border:0;padding:0;min-height:0;background:none}
main:has(.wbh) .fa-t .st-t{margin:0 0 clamp(36px,3vw,56px);font:400 clamp(40px,4.4vw,80px)/1 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
main:has(.wbh) .fa dl{margin:0;padding:0;counter-reset:q;border-top:1.5px solid var(--ink)}
main:has(.wbh) .fa dl div{display:grid;grid-template-columns:5em minmax(0,1.1fr) minmax(0,.9fr);gap:10px 32px;align-items:baseline;padding:clamp(26px,2.4vw,40px) 0;border-bottom:1px solid var(--ln);counter-increment:q}
main:has(.wbh) .fa dl div::before{content:"0" counter(q);font:500 12px/1 "Geist Mono",monospace;color:#266df1}
main:has(.wbh) .fa dt{font-size:clamp(22px,1.9vw,34px);line-height:1.15;font-weight:500;letter-spacing:-.022em}main:has(.wbh) .fa dd{margin:0;font-size:clamp(15.5px,1.05vw,19px);line-height:1.42;color:var(--t2)}
@media(max-width:860px){.wbh-g{grid-template-columns:minmax(0,1fr);min-height:0}.wbh-t{padding:44px 20px 36px}.wbh h1{font-size:44px}
.wbh-p{border-left:0;border-top:1px solid var(--ln);padding:28px 0 64px}.wbh-p .wbx{flex:none;width:600px;margin:0 0 0 20px}.wbc-b span{display:none}.wbh .wsm{font-size:9px}.wbh-k{left:20px;bottom:30px}.wbh-x{left:20px;bottom:12px}
.wbw .wsm,.wbw .wsb{font-size:calc((100vw - 42px)/70)}.wbw-n{grid-template-columns:minmax(0,1fr)}
.wbm-h{grid-template-columns:minmax(0,1fr)}.wbm-i{padding:120px var(--pad)}.wbm-d{overflow-x:auto;margin-right:calc(var(--pad)*-1)}.wbm-d svg{width:820px}
.wbc-g{grid-template-columns:minmax(0,1fr)}.wbc-t{padding:64px var(--pad) 40px}.wbc-p{border-left:0;border-top:1px solid var(--ln);padding:40px 16px}
main:has(.wbh) .fa dl div{grid-template-columns:minmax(0,1fr)}}



/* ============ /answering ============ */
.tr{width:min(680px,100%)}
.tr-b{padding:22px 22px 8px;display:grid;gap:14px}
.tr-e{display:grid;grid-template-columns:92px minmax(0,1fr);gap:14px;align-items:start}
.tr-e time{padding-top:9px;font:500 11.5px/1 "Geist Mono",monospace;color:var(--t3);white-space:nowrap}
.tr-e p{justify-self:start;margin:0;max-width:26em;padding:9px 13px;border-radius:14px 14px 14px 5px;background:#f1f2f5;font-size:14px;line-height:1.38;text-align:left}
.tr-e.me p{justify-self:end;border-radius:14px 14px 5px 14px;background:var(--blue);color:#fff}
.tr-f{display:grid;grid-template-columns:1fr 1fr;margin-top:14px;border-radius:0 0 12px 12px;background:#101113;color:#8f9197;font-size:12px;text-align:left}
.tr-f div{padding:16px 22px 17px}.tr-f div+div{border-left:1px solid rgba(255,255,255,.1)}.tr-f b{display:block;margin-bottom:3px;color:#fff;font-size:21px;font-weight:600;letter-spacing:-.03em}
@media(min-width:1700px){.ih-pi .tr{zoom:1.12}}
/* one day, hour by hour */
.dy{border-top:1px solid var(--ln)}
.dy-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:0 var(--pad) clamp(72px,6vw,112px)}
.dy-t{margin:0;padding:clamp(56px,4.6vw,88px) 0 clamp(28px,2.4vw,44px);font-size:clamp(27px,1.95vw,37px);line-height:1.12;letter-spacing:-.028em;font-weight:500}
.dc{overflow:hidden}
.dc-r{display:grid;grid-template-columns:minmax(0,.42fr) minmax(0,1fr);align-items:center;border-top:1px solid var(--line)}
.dc-r>div:first-child{padding:clamp(16px,1.3vw,24px) clamp(18px,1.6vw,30px)}
.dc-r b{display:block;font-size:clamp(15px,.95vw,18px);font-weight:560;letter-spacing:-.012em}
.dc-r span{display:block;margin-top:4px;max-width:22em;font-size:clamp(13.5px,.82vw,15.5px);line-height:1.34;color:var(--g2)}
.dc-k{position:relative;align-self:stretch;border-left:1px solid var(--line);background:linear-gradient(90deg,var(--line) 1px,transparent 1px) 0 0/25% 100%}
.dc-k i{position:absolute;top:50%;height:14px;margin-top:-7px;border-radius:7px;background:var(--red)}
.dc-k i.d{width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%}.dc-k i.b{width:14px;height:14px;margin:-7px 0 0 -7px}
.dc-x{border-top:0}.dc-x>div:first-child{padding:0}
.dc-x>div:last-child{display:flex;justify-content:space-between;padding:12px 0 10px;border-left:1px solid var(--line);font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
.dc-x i{font-style:normal;width:0;display:flex;justify-content:center;white-space:nowrap}.dc-x i:first-child{justify-content:flex-start;padding-left:10px}.dc-x i:last-child{justify-content:flex-end;padding-right:10px}
.dc-r.ok{background:#f7f9ff}.dc-r.ok .dc-k i{background:var(--blue)}.dc-r.ok b{color:#1f4fbf}
/* the figure */
.sn{background:var(--dk);color:#fff}
.sn-i{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:clamp(24px,3vw,56px);border-left:1px solid var(--dl);border-right:1px solid var(--dl);border-bottom:1px solid var(--dl);padding:clamp(56px,5vw,96px) var(--pad)}
.sn b{font-size:clamp(72px,8.4vw,160px);line-height:.9;font-weight:600;letter-spacing:-.06em}
.sn p{margin:0;max-width:17em;font-size:clamp(20px,1.6vw,30px);line-height:1.16;letter-spacing:-.022em;font-weight:500}
.sn span{font:500 clamp(11px,.66vw,12.5px)/1.4 "Geist Mono",monospace;color:#8f9197;text-align:right;max-width:14em}
/* what's included, beside the Monday report */
.ic-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.ic-t{padding:clamp(88px,7.4vw,140px) var(--pad) clamp(64px,5.4vw,104px)}.ic-t .st-t{max-width:11em}
.mr{margin-top:clamp(32px,2.8vw,52px);max-width:440px}.mr p{margin:0;padding:16px 18px 18px;font-size:14.5px;line-height:1.45;color:var(--ink)}
.ic ul{list-style:none;margin:0;padding:clamp(56px,4.8vw,92px) var(--pad);border-left:1px solid var(--ln);display:grid;align-content:center;background:#fff}
.ic li{display:flex;gap:12px;align-items:flex-start;padding:clamp(14px,1.1vw,20px) 0;border-top:1px solid var(--ln);font-size:clamp(15.5px,.98vw,18.5px);line-height:1.34;font-weight:500;letter-spacing:-.01em}.ic li:first-child{border-top:0}
.ic li svg{flex:none;width:17px;height:17px;margin-top:3px;fill:none;stroke:var(--blue);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
/* the questions, as a thread */
.cv{border-top:1px solid var(--ln)}
.cv-g{display:grid;grid-template-columns:24.9% minmax(0,1fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.cv-t{padding:clamp(72px,6vw,112px) var(--pad);border-right:1px solid var(--ln)}.cv-t .st-t{margin:0;font-size:clamp(27px,1.95vw,37px)}
.cv dl{margin:0;padding:clamp(64px,5.2vw,100px) var(--pad);display:grid;gap:10px;max-width:780px;width:100%;justify-self:center;box-sizing:border-box}
.cv dt,.cv dd{margin:0;display:flex}.cv dd{justify-content:flex-end;margin-bottom:clamp(10px,1vw,18px)}
.cv dt span,.cv dd span{max-width:min(30em,84%);padding:11px 16px;font-size:clamp(15px,.95vw,17.5px);line-height:1.38}
.cv dt span{border-radius:18px 18px 18px 6px;background:#eceef2;font-weight:540;letter-spacing:-.01em}
.cv dd span{border-radius:18px 18px 6px 18px;background:var(--blue);color:#fff}
/* what the reply hands on to */
.nx{border-top:1px solid var(--ln);background:#fff}
.nx-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(64px,5.4vw,104px) var(--pad) clamp(72px,6vw,116px)}
.nx-t{margin:0 0 clamp(28px,2.4vw,44px);font-size:clamp(19px,1.265vw,24px);font-weight:500;letter-spacing:-.02em}
.nx-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(28px,2.6vw,48px)}
.nx-g>*{position:relative;display:block;padding:clamp(18px,1.4vw,26px) clamp(18px,1.4vw,26px) clamp(22px,1.7vw,32px);border-radius:14px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln);transition:box-shadow .2s,background .2s}
.nx-g a:hover{background:#fff;box-shadow:inset 0 0 0 1.5px var(--blue)}
.nx-g>.on{background:var(--ink);color:#fff;box-shadow:none}.nx-g>.on span{color:#a3a5aa}
.nx-g b{display:block;font-size:clamp(16px,1vw,19px);font-weight:560;letter-spacing:-.014em}
.nx-g span{display:block;margin-top:6px;font-size:clamp(14px,.86vw,16.5px);line-height:1.34;color:var(--g2)}
.nx-g>*+*::before{content:"";position:absolute;right:100%;top:50%;width:clamp(28px,2.6vw,48px);border-top:1.5px dashed #b3bbcf}

@media(max-width:1180px){
.bo-b{grid-template-columns:repeat(4,minmax(0,1fr));row-gap:12px}
.bn-c,.bn-desk,.bn-cal,.bn-seen,.bn-custom{grid-column:span 6}
.vs-c{flex-direction:column}.vs-c.x{flex-direction:column-reverse}.vs-c.x ul{text-align:left}.vs-c.x li{flex-direction:row}
.jr ol{grid-template-columns:repeat(2,minmax(0,1fr))}.jr li:nth-child(odd){border-left:0}.jr li:nth-child(n+3){border-top:1px solid var(--dl)}
.nx-g{grid-template-columns:repeat(2,minmax(0,1fr))}.nx-g>*:nth-child(3)::before{display:none}
}
@media(max-width:860px){
.fl-r{padding:13px 14px}
.bo-b{grid-template-columns:repeat(2,minmax(0,1fr))}.ih-pi:has(.bo){padding-left:14px;padding-right:14px}
.pk-r{grid-template-columns:minmax(0,1fr);gap:5px}.pk-r div{flex-wrap:wrap}
.bn-h{padding:64px var(--pad) 32px;font-size:25px}
.mi-wk{gap:4px}.mi-wk i{font-size:9.5px;letter-spacing:-.02em;overflow:hidden}
.bn-g{grid-template-columns:minmax(0,1fr)}.bn-c,.bn-desk,.bn-cal,.bn-seen,.bn-custom{grid-column:auto;padding:24px var(--pad) 22px}.bn-p{min-height:180px}
.hs-r .hs-p{border-right:0;order:2}.ph-p{padding-top:28px!important}
.vs-t{padding:64px var(--pad) 32px;font-size:25px}.vs-g{grid-template-columns:minmax(0,1fr)}.vs-c{padding:36px var(--pad) 44px;align-items:center}.vs-c.v{border-left:0;border-top:1px solid var(--ln)}
.vs-c ul{max-width:none;width:100%}
.jr-h{grid-template-columns:minmax(0,1fr);padding:72px var(--pad) 40px}.jr-h .tag{margin:0}
.jr ol{grid-template-columns:minmax(0,1fr)}.jr li{border-left:0;border-top:1px solid var(--dl);padding:22px var(--pad) 36px}.jr li::before{left:var(--pad)}.jr-p{height:150px}
.uc-i{grid-template-columns:minmax(0,1fr);padding:56px var(--pad)}.uc .st-t{font-size:25px}.uc-f{height:58px;padding-left:16px}.uc-f em{height:42px;padding:0 14px}
.tr-b{padding:16px 14px 6px}.tr-e{grid-template-columns:minmax(0,1fr);gap:4px}.tr-e time{padding-top:0}.tr-e.me time{text-align:right}.tr-f div{padding:14px}.tr-f b{font-size:18px}
.dy-i{padding:0 14px 48px}.dy-t{padding:56px 6px 24px;font-size:25px}
.dc-r{grid-template-columns:minmax(0,1fr)}.dc-r>div:first-child{padding:16px 16px 10px}.dc-k{height:34px;border-left:0;border-top:1px solid var(--line)}
.dc-x>div:first-child{display:none}.dc-x>div:last-child{border-left:0;padding:12px 10px 10px}
.sn-i{grid-template-columns:minmax(0,1fr);gap:16px;padding:56px var(--pad)}.sn span{text-align:left}
.ic-g{grid-template-columns:minmax(0,1fr)}.ic-t{padding:64px var(--pad) 36px}.ic-t .st-t{font-size:25px;max-width:none}.ic ul{border-left:0;border-top:1px solid var(--ln);padding:12px var(--pad) 40px}
.cv-g{grid-template-columns:minmax(0,1fr)}.cv-t{border-right:0;padding:56px var(--pad) 0}.cv-t .st-t{font-size:25px}.cv dl{padding:28px var(--pad) 56px}.cv dt span,.cv dd span{max-width:88%}
.nx-i{padding:48px var(--pad) 56px}.nx-g{grid-template-columns:minmax(0,1fr);gap:22px}
.nx-g>*+*::before{display:block!important;right:auto;left:28px;top:auto;bottom:100%;width:0;height:22px;border-top:0;border-left:1.5px dashed #b3bbcf}
}
"""
# =====================================================================================
# The rest of the front desk. Copy comes from design/build_services.py and design/pages2.py; every picture is drawn for its page.
# =====================================================================================
sys.path.insert(0, str(pathlib.Path(ROOT) / 'design'))
import pages2
X = pages2.X
SAMPLE = 'Example, sample data'
AUDITLINK = '<a class="btn q" href="/free-audit">How the audit works</a>'


def sx(title, rest, inner, cls=''):
    return ('<section class="sx %s"><div class="w sx-i"><p class="sx-t">%s%s</p>%s</div></section>' % (cls, title, (' <span>%s</span>' % rest) if rest else '', inner))


def swap(rows):
    return '<ul class="sw">%s</ul>' % ''.join('<li><s>%s</s>%s<b>%s</b></li>' % (ap(a), ARROW, ap(b)) for a, b in rows)


def qcards(qa):
    return ('<section class="qc"><div class="w qc-i"><p class="sx-t">Questions.</p><div class="qc-g">%s</div></div></section>' % ''.join('<div><h3>%s</h3><p>%s</p></div>' % (ap(q), ap(a)) for q, a in qa))


def qfold(qa, cls=''):
    return ('<section class="qf %s"><div class="w qf-g"><p class="sx-t">Questions.</p><div>%s</div></div></section>'
            % (cls, ''.join('<details%s><summary>%s<i></i></summary><p>%s</p></details>' % (' open' if i == 0 else '', ap(q), ap(a)) for i, (q, a) in enumerate(qa))))


def dark(label, lead, rest, extra, picture):
    return ('<section class="hw"><div class="w hw-g"><div class="hw-t"><span class="lb">%s</span><p class="st-t">%s <span>%s</span></p>%s</div><div class="hw-r">%s</div></div></section>' % (label, lead, rest, extra, picture))


def frows(rows):
    return ''.join('<div class="fl-r"><i>%s</i><b>%s</b><span>%s</span></div>' % x for x in rows)


def hero_split(pill, h1, sub, note, picture, cls='', second=AUDITLINK):
    return ('<section class="hs %s"><div class="w hs-g"><div class="hs-t"><span class="pill"><i></i>%s</span><h1>%s</h1><p class="sub">%s</p><div class="cta">%s%s</div>%s</div>'
            '<div class="hs-p">%s</div></div></section>' % (cls, pill, ap(h1), ap(sub), BOOK, second, ('<p class="hs-n">%s</p>' % ap(note)) if note else '', picture))


# ---- /phone-agent : a live call on a dark panel; the call drawn as a fork; the summary you read afterwards ----
p = BY['phone-agent']
bars = [22, 40, 64, 36, 80, 52, 30, 70, 92, 58, 34, 62, 84, 46, 26, 54, 76, 40, 66, 88, 50, 30, 60, 78, 44, 24, 56, 72, 38, 62, 46, 28]
CALL = ('<div class="fl ca"><div class="fd-h"><span class="dot"></span><b>Live call</b><span>Ridgeline Fence</span><span class="tag">%s</span></div>'
        '<div class="ca-w"><div>%s</div><time>0:48</time></div><div class="ca-t">%s</div>'
        '<div class="rn-f"><span>Estimate booked while you were on the roof.</span><em>Wed 2 PM</em></div></div>'
        % (SAMPLE, ''.join('<i style="height:%d%%"></i>' % b for b in bars),
           ''.join('<p class="%s"><i>%s</i>%s</p>' % x for x in [
               ('a', 'Assistant', 'Thanks for calling Ridgeline Fence. I&rsquo;m the assistant here. What can I help with?'),
               ('c', 'Caller', 'I need a quote on a privacy fence.'),
               ('a', 'Assistant', 'I can set that up. What&rsquo;s the address, and how soon do you need it?'),
               ('c', 'Caller', 'It&rsquo;s in Monument. Sometime this month.'),
               ('a', 'Assistant', 'I have Wednesday at 2 or Thursday at 11. Which works?')])))
MISSED = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 3.5 20.5 8M20.5 3.5 16 8M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 5 5l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/></svg>'
RECENTS = ('<div class="cd rc"><div class="rep-h"><span class="dot"></span><b>Recents</b><span>While you were on the roof</span><span class="tag">%s</span></div>%s</div>'
           % (SAMPLE, ''.join('<div class="rc-r">%s<b>%s</b><time>%s</time></div>' % (MISSED, ap(t), tm) for t, tm in zip(X['phone-agent'][1], ('10:12 AM', '11:47 AM', '2:14 PM')))))
d = p['does']
FORK = ('<div class="fo2"><div class="fo2-n"><i>1</i><b>%s</b><span>%s</span></div><div class="fo2-n"><i>2</i><b>%s</b><span>%s</span></div>'
        '<div class="fo2-b"><u></u><div class="fo2-n y"><em>Wants an estimate</em><b>Books it</b><span>The estimate goes on your calendar.</span></div>'
        '<div class="fo2-n r"><em>Asks for a person, or it&rsquo;s urgent</em><b>Hands off</b><span>The call rings through to you.</span></div><u></u></div>'
        '<div class="fo2-n"><i>4</i><b>%s</b><span>%s</span></div></div>' % (ap(d[0][0]), ap(d[0][1]), ap(d[1][0]), ap(d[1][1]), ap(d[3][0]), ap(d[3][1])))
SUMMARY = ('<div class="fl"><div class="fd-h"><span class="dot"></span><b>Call summary</b><span>2:14 PM</span><span class="tag">%s</span></div>%s'
           '<div class="rn-f"><span>Recording attached.</span><em>1 min 32 sec</em></div></div>'
           % (SAMPLE, frows([('Who', 'New caller', 'Homeowner, first call'), ('Job', 'Privacy fence, about 180 ft', 'Wants cedar'),
                             ('Where', 'Monument', 'Inside your service area'), ('Next', 'Estimate booked', 'Wed 2 PM, on your calendar')])))
# --- Phone agent, rebuilt (Nov 28): a live call on black; the rings as the page's transition (answered on the second ring, the black of the
# connected call grows from the phone); the call and what you read after on black; the fork; setup as a two-sided spine; questions as a thread.
_pr = random.Random(7)
_SEG = [('a', 14), ('c', 10), ('a', 14), ('c', 8), ('a', 16), ('c', 10)]
_bars = []
for who, n in _SEG:
    for k in range(n):
        _bars.append('<i class="%s" style="--h:%d;--d:-%.2fs"></i>' % (who, _pr.randint(18, 96) if 1 < k < n - 2 else _pr.randint(8, 30), _pr.random() * 1.2))
_PL = [('a', 'Assistant', 'Thanks for calling Ridgeline Services, this is the assistant. What can I help with?'),
       ('c', 'Caller', 'I need a quote on a new install out back.'),
       ('a', 'Assistant', 'Happy to set that up. What&rsquo;s the address, and how soon do you need it?'),
       ('c', 'Caller', 'It&rsquo;s in Monument. Sometime this month.')]
PAHERO = ('<section class="pah"><div class="w pah-i"><p class="fu-lab">Phone agent</p><h1>Every call gets picked up.</h1>'
          '<p class="sub">A voice assistant answers when you can&rsquo;t, takes the details and books the estimate. It says who it is, and it hands the call to you when someone asks for a person.</p>'
          '<div class="cta">%s%s</div>'
          '<div class="pah-c"><div class="pah-h"><span><i></i>Live call</span><b>Ridgeline Services</b><time>0:48</time></div>'
          '<div class="pah-w" aria-hidden="true">%s</div><div class="pah-t">%s</div><p class="pah-x">Example business. Sample data.</p></div></div></section>'
          % (BOOK, AUDITLINK, ''.join(_bars), ''.join('<p class="%s" style="--i:%d"><span>%s</span>%s</p>' % (c, k, who, t) for k, (c, who, t) in enumerate(_PL))))
_HS = '<path d="M-9-11h5l2.4 6-3 2a17 17 0 0 0 7.6 7.6l2-3 6 2.4v5a3 3 0 0 1-3.2 3A26 26 0 0 1-12-8a3 3 0 0 1 3-3z"/>'
PARINGS = ('<section class="par" data-sp="all"><div class="par-s"><div class="w par-w"></div>'
           '<div class="par-t"><p class="fu-lab">When the phone rings</p><h2>Picked up on the second ring.</h2>'
           '<p>Day, night and weekends, including while you&rsquo;re on a job. Voicemail would have started around the fifth.</p></div>'
           '<svg class="par-g" viewBox="-400 -400 800 800" aria-hidden="true">'
           + ''.join('<g class="pr pr%d" style="--k:%d"><circle r="%d"/><text x="%d" y="%d">%s</text></g>' % (k, k, r, int(r * .7071) + 10, -int(r * .7071) - 6, lab)
                     for k, r, lab in [(1, 96, 'Ring 1, 0:00'), (2, 156, 'Ring 2, 0:06'), (3, 216, 'Ring 3'), (4, 276, 'Ring 4'), (5, 336, 'Ring 5, voicemail')])
           + '<circle class="pr-a" r="156"/><text class="pr-at" x="120" y="-118">Answered, 0:06</text>'
           '<g class="pr-p"><circle r="40"/><circle class="b" r="40"/><g class="pr-h">%s</g></g></svg>'
           '<div class="par-z" aria-hidden="true"></div>'
           '<div class="par-e"><time>0:06</time><p>&ldquo;Thanks for calling Ridgeline Services.&rdquo;</p><span>The phone rang while you were on a job. It still got answered.</span></div></div></section>' % _HS)
_TX = [('a', 'Assistant', 'Thanks for calling Ridgeline Services, this is the assistant. What can I help with?', ''),
       ('c', 'Caller', 'I need a quote on a <mark class="pk1">new install</mark> out back.', '1'),
       ('a', 'Assistant', 'Happy to set that up. What&rsquo;s the address, and how soon?', ''),
       ('c', 'Caller', 'It&rsquo;s in <mark class="pk2">Monument</mark>. Sometime this month.', '2'),
       ('a', 'Assistant', 'I have Wednesday at 2 or Thursday at 11.', ''),
       ('c', 'Caller', '<mark class="pk3">Wednesday works.</mark>', '3')]
_SR = [('pk0', 'Who', 'New caller', 'First call, 2:14 PM'), ('pk1', 'Job', 'New install', 'Wants a quote'),
       ('pk2', 'Where', 'Monument', 'Inside your service area'), ('pk3', 'Next', 'Estimate booked', 'Wed 2 PM, on your calendar')]
_TY = [128, 196, 264, 332, 400, 468]; _SY = [124, 220, 316, 412]
PAX = ('<section class="pax"><div class="w pax-i"><div class="pax-h"><p class="fu-lab">After the call</p><h2>Two minutes on the phone. Ten seconds to read.</h2>'
       '<p>The call is written up the moment it ends: who called, the job, where, and what happens next. The recording comes with it.</p></div>'
       '<div class="pax-d" data-in=".3"><svg viewBox="0 0 1200 560" aria-hidden="true">%s</svg>'
       '<div class="pax-a"><div class="pax-ah"><b>Call</b><span>New number, 2:14 PM</span><em>1 min 32 sec</em></div>%s</div>'
       '<div class="pax-b"><div class="pax-bh"><b>Call summary</b><span>Example, sample data</span></div>%s<p class="pax-bf">Recording attached.</p></div></div></div></section>'
       % (''.join('<path class="pxl %s" style="--i:%d" pathLength="1" d="M540 %dC610 %d 610 %d 680 %d"/>' % (c, k, y1, y1, y2, y2) for k, (c, y1, y2) in enumerate([('pk0', 28, _SY[0]), ('pk1', _TY[1], _SY[1]), ('pk2', _TY[3], _SY[2]), ('pk3', _TY[5], _SY[3])])),
          ''.join('<p class="pxa %s" style="top:%.3f%%"><span>%s</span><i class="tx">%s</i></p>' % (c, (y - 26) / 5.6, who, t) for (c, who, t, _), y in zip(_TX, _TY)),
          ''.join('<div class="pxr %s" style="top:%.3f%%;--i:%d"><i></i><span>%s</span><b>%s</b><em>%s</em></div>' % (c, (y - 34) / 5.6, k, a, b, d) for k, ((c, a, b, d), y) in enumerate(zip(_SR, _SY)))))
_FN = {  # node: (title, sub, cls)
    's': ('Call answered', 'New number, 2:14 PM', ''), 'a1': ('Takes the details', 'Name, address, the job', ''), 'a2': ('Estimate booked', 'Wed 2 PM, on your calendar', 'b'),
    'b1': ('Puts them through', 'Says who it&rsquo;s ringing', ''), 'b2': ('Rings through to you', 'With who it is and why', 'y'), 'm': ('Summary in your app', 'Recording attached', 'k')}
def _fork(vb, W, H, nodes, lines, dots, labels, cls):
    out = ['<svg class="paf-d %s" data-in=".25" viewBox="0 0 %d %d" aria-hidden="true">' % (cls, W, H)]
    out += ['<path class="pfl %s" style="--t:%s" pathLength="1" d="%s"/>' % (c, t, d) for c, t, d in lines]
    out += ['<path class="pfd %s" pathLength="1" d="%s"/>' % (c, d) for c, d in dots]
    out += ['<text class="pfc %s" x="%d" y="%d">%s</text>' % (c, x, y, t) for c, x, y, t in labels]
    for k, (x, y, w) in nodes.items():
        t, sub, c = _FN[k]
        out.append('<g class="pfn %s" style="--t:%s"><rect x="%d" y="%d" width="%d" height="70" rx="12"/><text x="%d" y="%d">%s</text><text class="s" x="%d" y="%d">%s</text></g>'
                   % (c, {'s': 0, 'a1': .25, 'b1': .25, 'a2': .45, 'b2': .45, 'm': .65}[k], x, y - 35, w, x + w // 2, y - 4, t, x + w // 2, y + 18, sub))
    return ''.join(out) + '</svg>'
_FWIDE = _fork(None, 1200, 520, {'s': (40, 260, 210), 'a1': (400, 130, 210), 'a2': (690, 130, 220), 'b1': (400, 390, 210), 'b2': (690, 390, 220), 'm': (970, 260, 210)},
               [('', 0, 'M250 260H300'), ('b', .1, 'M300 260C350 260 350 130 400 130'), ('b', .35, 'M610 130H690'), ('b', .55, 'M910 130C950 130 930 260 970 260'),
                ('y', .1, 'M300 260C350 260 350 390 400 390'), ('y', .35, 'M610 390H690'), ('y', .55, 'M910 390C950 390 930 260 970 260')],
               [('b', 'M250 260H300C350 260 350 130 400 130H910C950 130 930 260 970 260'), ('y', 'M250 260H300C350 260 350 390 400 390H910C950 390 930 260 970 260')],
               [('b', 505, 72, 'Wants an estimate'), ('y', 505, 468, 'Asks for a person, or it&rsquo;s urgent')], 'wd')
_FTALL = _fork(None, 600, 980, {'s': (170, 70, 260), 'a1': (20, 300, 260), 'a2': (20, 520, 260), 'b1': (320, 300, 260), 'b2': (320, 520, 260), 'm': (170, 860, 260)},
               [('', 0, 'M300 105V150'), ('b', .1, 'M300 150C300 200 150 210 150 265'), ('b', .35, 'M150 335V485'), ('b', .55, 'M150 555C150 680 300 700 300 825'),
                ('y', .1, 'M300 150C300 200 450 210 450 265'), ('y', .35, 'M450 335V485'), ('y', .55, 'M450 555C450 680 300 700 300 825')],
               [('b', 'M300 105V150C300 200 150 210 150 265V555C150 680 300 700 300 825'), ('y', 'M300 105V150C300 200 450 210 450 265V555C450 680 300 700 300 825')],
               [('b', 150, 236, 'Wants an estimate'), ('y', 450, 236, 'Asks for a person')], 'tl')
PAFORK = ('<section class="paf"><div class="w paf-i"><div class="paf-h"><p class="fu-lab">Books it or hands it off</p><h2>It books the estimate, or it rings you.</h2>'
          '<p>You choose which calls ring through: someone asking for a person, an emergency, a customer you already work for. Either way, a summary and the recording land in your app.</p></div>'
          '<div class="paf-p">%s%s</div><p class="wbw-x">Example business. Sample data.</p></div></section>' % (_FWIDE, _FTALL))
_MC = [('7:58 AM', 'New number', 'No voicemail'), ('9:12 AM', 'New number', 'No voicemail'), ('10:40 AM', 'Unknown', 'Voicemail, 0:04'), ('12:05 PM', 'New number', 'No voicemail'),
       ('1:47 PM', 'Existing customer', 'Voicemail, 0:21'), ('2:14 PM', 'New number', 'No voicemail'), ('3:30 PM', 'New number', 'No voicemail')]
PAMISS = ('<section class="pam"><div class="w pam-g"><div class="pam-t"><p class="fu-lab">The problem</p><h2>%s</h2><p class="pam-s">%s</p>'
          '<p class="pam-l">How you&rsquo;d know</p><ul>%s</ul></div>'
          '<div class="pam-p"><div class="pam-c" data-in=".15"><div class="pam-h"><b>Recents</b><span>While you were on a job</span><em>Example, sample data</em></div>%s'
          '<div class="pam-f"><b><span data-count="7">7</span> missed calls</b><span>Each one a caller deciding whether to try the next name.</span></div></div></div></div></section>'
          % (ap(X['phone-agent'][0][0]), ap(X['phone-agent'][0][1]), ''.join('<li>%s</li>' % ap(t) for t in X['phone-agent'][1]),
             ''.join('<div class="pam-r" style="--i:%d">%s<div><b>%s</b><span>%s</span></div><time>%s</time></div>' % (k, MISSED, who, sub, tm) for k, (tm, who, sub) in enumerate(_MC))))
_NEED = ['Your hours and service area', 'The questions you ask a new lead', 'Who gets the call when it needs a person']
_TAKE = ['Set it up around the number and pages you already use', 'Test it with you before it takes a real lead', 'Watch the first weeks and adjust']
PASETUP = ('<section class="pas"><div class="w pas-i"><div class="pas-h"><p class="fu-lab">Setup</p><h2>Three things from you. The rest is on us.</h2></div>'
           '<div class="pas-g" data-in><p class="pas-l">From you</p><p class="pas-l r">From us</p>%s</div></div></section>'
           % ''.join('<div class="pas-r" style="--i:%d"><p>%s</p><i></i><p>%s</p></div>' % (k, a, b) for k, (a, b) in enumerate(zip(_NEED, _TAKE))))
PAQ = ('<section class="paq"><div class="w paq-i"><h2>Questions.</h2><div class="paq-t">%s</div></div></section>'
       % ''.join('<div class="paq-r"><p class="q"><span>You</span>%s</p><p class="a"><span>Us</span>%s</p></div>' % (ap(a), ap(b)) for a, b in p['faq']))
PHONE_AGENT = (PAHERO
               + PAMISS + PARINGS + PAX + PAFORK + PASETUP + PAQ + CL)

# ---- /website-chat : a browser window with the chat open at 10 PM; every answer tagged with where it came from ----
p = BY['website-chat']
BROWSER = ('<div class="cd bw"><div class="bw-b"><i></i><i></i><i></i><span>Your website</span><time>10:04 PM</time></div><div class="bw-g"><div class="bw-s"><b>Fences built right.</b><u></u><u></u><u class="s"></u><div><i></i><i></i><i></i></div></div>'
           '<div class="bw-c"><div class="bw-h"><span class="dot"></span><b>Ask us anything</b><span class="tag">%s</span></div><div class="bw-m"><p>Do you build cedar fences in Monument?</p>'
           '<p class="me">Yes. Cedar privacy and picket, and Monument is in our service area. Want a time for a free estimate?</p><p>Sure</p>'
           '<div><span>Tue 9 AM</span><span class="on">Wed 2 PM</span><span>Thu 11 AM</span></div></div></div></div></div>' % SAMPLE)
KB = ('<div class="kb"><div class="kb-s"><h3>What you give it</h3>%s</div><div class="kb-a"><h3>What it says</h3>%s</div></div>'
      % (''.join('<div><b>%s</b><span>%s</span></div>' % x for x in [('Services', 'Cedar, vinyl, chain link, gates, repairs'), ('Service area', 'Monument, Colorado Springs, Castle Rock'),
                                                                   ('Hours', 'Monday to Saturday, 7 to 5'), ('How you price', 'Free estimates. Ranges only, never a final price.')]),
         ''.join('<div class="%s"><p>%s</p><p class="me">%s</p><em>%s</em></div>' % x for x in [
             ('', 'Do you do repairs?', 'Yes, fence and gate repairs.', 'From: Services'),
             ('', 'Are you open Saturday?', 'Yes, 7 to 5.', 'From: Hours'),
             ('h', 'Can you beat another quote?', 'That one is for the owner. I&rsquo;ve passed it on with this conversation.', 'Handed to you')])))
# --- Website chat, rebuilt (Nov 28): one evening of questions on a timeline; the page turns from day to night as the clock runs to 10:04 PM;
# the 10 PM conversation on black with margin notes; every answer traced to the information it came from; questions as the chat would answer them.
_WQ = [(12, 'up', 'Do you do repairs?', 'a', 'Answered'), (100, 'dn', 'Are you open Saturday?', 'a', 'Answered'), (175, 'up', 'Do you work in Monument?', 'a', 'Answered'),
       (190, 'dn', 'Roughly what does it cost?', 'a', 'Answered'), (244, 'up', 'Can someone come Thursday?', 'b', 'Booked, Thu 9 AM'), (318, 'dn', 'Can you beat another quote?', 'h', 'Handed to you')]
WCHERO = ('<section class="wch"><div class="w wch-i"><p class="fu-lab">Website chat</p><h1>Visitors get an answer while they&rsquo;re still on the page.</h1>'
          '<p class="sub">A chat on your site answers questions about your services and your area, then offers a time for an estimate. Including at night, when most people look.</p>'
          '<div class="cta">%s%s</div>'
          '<div class="wch-tl"><p class="wch-k"><b>One evening on your site</b><span>Example business. Sample data.</span></p><div class="wch-l">%s%s</div></div></div></section>'
          % (BOOK, AUDITLINK, ''.join('<span class="wch-x" style="left:%.2f%%">%s</span>' % (k * 100 / 6, t) for k, t in enumerate(['6 PM', '7 PM', '8 PM', '9 PM', '10 PM', '11 PM', '12 AM'])),
             ''.join('<div class="wch-q %s %s" style="--x:%.2f%%;--i:%d"><i></i><div><time>%d:%02d PM</time><p>%s</p><em>%s</em></div></div>'
                     % (pos, c, m * 100 / 360, k, 6 + m // 60, m % 60, q, st) for k, (m, pos, q, c, st) in enumerate(_WQ))))
WCTURN = ('<section class="wct" data-sp="all"><div class="wct-s"><div class="w wct-w"></div><div class="wct-n" aria-hidden="true"></div>'
          '<div class="wct-c"><p class="wct-l">Your site, tonight</p><p class="wct-t" data-clock="1020,1324,.5">10:04 PM</p><div class="wct-b"><i></i></div></div>'
          '<p class="wct-m">Someone is on your site with one question.</p></div></section>')
_WX = [('v', 'Do you work in Monument?'), ('o', 'Yes, Monument is in our area. Want a time for a free estimate?'),
       ('v', 'Is the estimate free?'), ('o', 'Yes, always.'), ('v', 'Thursday morning?'), ('o', 'Thursday at 9 is open. Want it?'), ('v', 'Yes please.')]
_WT = [.06, .16, .27, .36, .47, .56, .66]
WCCHAT = ('<section class="wcx" data-sp="all"><div class="wcx-s"><div class="w wcx-g"><div class="wcx-l"><p class="fu-lab">10:04 PM</p><h2>One question at night. Booked before they close the tab.</h2>'
          '<dl><div><dt>Started</dt><dd>10:04 PM</dd></div><div><dt>Booked</dt><dd>10:06 PM</dd></div><div><dt>Your part</dt><dd>Nothing</dd></div></dl></div>'
          '<div class="wcx-r"><div class="wcx-c"><div class="wcx-h"><i></i><b>Ridgeline Services</b><span>Replies right away</span></div><div class="wcx-b">%s'
          '<div class="wcx-m k" style="--t:.76"><div class="wcx-bk"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.6 8.4 2.8 2.8 6-6.4"/></svg><div><b>Booked: Thursday, 9:00 AM</b><span>Free estimate. A reminder comes the night before.</span></div></div></div></div>'
          '<div class="wcx-f"><span>Type a message</span></div></div><p class="wcx-k">Example business. Sample data.</p></div></div></div></section>'
          % ''.join(('<div class="wcx-m o" style="--t:%s"><p class="ty"><i></i><i></i><i></i></p><p class="tx">%s</p></div>' if c == 'o' else '<div class="wcx-m v" style="--t:%s"><p class="tx">%s</p></div>') % (t, x) for (c, x), t in zip(_WX, _WT)))
_WS = [('b1', 'Services', 'New installs, repairs and maintenance', [('Do you do repairs?', 'Yes, repairs and new installs.'), ('Do you do maintenance?', 'Yes, regular maintenance visits.')]),
       ('b2', 'Service area', 'Colorado Springs, Monument, Castle Rock', [('Do you work in Monument?', 'Yes, Monument is in our area.'), ('What about Pueblo?', 'Not right now. We cover Colorado Springs, Monument and Castle Rock.')]),
       ('b3', 'Hours', 'Monday to Saturday, 7 to 5', [('Are you open Saturday?', 'Yes, 7 to 5.'), ('Can someone come at 6 PM?', 'We book 7 to 5. Thursday at 9 is open.')]),
       ('b4', 'How you price', 'Free estimates. Ranges only, never a final price.', [('Roughly what does it cost?', 'Every job is priced at a free estimate. Want a time?'), ('Is the estimate free?', 'Yes, always.')]),
       ('b0', 'Not in your information', 'Goes to you, with the chat attached', [('Can you beat another quote?', 'That one is for the owner. I&rsquo;ve passed it on with this chat.')])]
WCSRC = ('<section class="wcs"><div class="w wcs-i"><div class="wcs-h"><p class="fu-lab">Only what you give it</p><h2>It answers from your information. Nothing else.</h2>'
         '<p>Your services, your area, your hours and how you price. Anything it can&rsquo;t answer goes to you with the conversation attached, and we tune it from the transcripts.</p></div>'
         '<div class="wcs-g" data-in=".1">%s</div><p class="wcx-k">Example business. Sample data.</p></div></section>'
         % ''.join('<div class="wcs-c %s" style="--i:%d"><div class="wcs-t"><i></i><b>%s</b><span>%s</span></div>%s</div>' % (c, k, t, f, ''.join('<p class="v">%s</p><p class="o">%s</p>' % qa for qa in qs)) for k, (c, t, f, qs) in enumerate(_WS)))
WCFAQ = ('<section class="wcq"><div class="w wcq-g"><div class="wcq-t"><h2>Questions.</h2><p>Asked the way a visitor would ask the chat.</p></div>'
         '<div class="wcq-p"><div class="wcq-c"><div class="wcq-b"><span class="dot"></span><b>Ask us anything</b><em>Cinder Revenue</em></div>%s</div></div></div></section>'
         % ''.join('<p class="v">%s</p><p class="o">%s</p>' % (ap(q), ap(a)) for q, a in p['faq']))
# the problem, drawn: forms sent in the evening, seen the next day; a blue dot where the chat would have answered
_WF = [('Mon', 19 * 60 + 12, 'Tue', 31 * 60 + 40), ('Tue', 21 * 60 + 41, 'Wed', 31 * 60 + 55), ('Wed', 20 * 60 + 5, 'Thu', 36 * 60 + 20),
       ('Thu', 22 * 60 + 30, 'Fri', 32 * 60 + 2), ('Sat', 18 * 60 + 50, 'Sun', 35 * 60 + 15)]
def _hm(m):
    h = (m // 60) % 24
    return '%d:%02d %s' % ((h + 11) % 12 + 1, m % 60, 'AM' if h < 12 else 'PM')
_X0, _XS = 18 * 60, 20 * 60
WCPROB = ('<section class="wcp"><div class="w wcp-i"><div class="wcp-h"><p class="fu-lab">The problem</p><h2>%s</h2><p>%s</p></div>'
          '<div class="wcp-c" data-in=".2"><div class="wcp-k"><b>Contact form, one week</b><span><i class="o"></i>Waiting for a reply</span><span><i class="c"></i>Where the chat would have answered</span><em>Example business. Sample data.</em></div>'
          '<div class="wcp-a">%s</div>%s</div>'
          '<div class="wcp-s">%s</div></div></section>'
          % (ap(X['website-chat'][0][0]), ap(X['website-chat'][0][1]),
             ''.join('<span style="left:%.3f%%">%s</span>' % ((m - _X0) * 100 / _XS, t) for m, t in [(18 * 60, '6 PM'), (22 * 60, '10 PM'), (26 * 60, '2 AM'), (30 * 60, '6 AM'), (34 * 60, '10 AM'), (38 * 60, '2 PM')]),
             ''.join('<div class="wcp-r" style="--i:%d"><p><b>%s form</b><span>%s</span></p><div class="wcp-t"><i class="bar" style="left:%.3f%%;width:%.3f%%"></i><i class="dot" style="left:%.3f%%"></i></div><p class="r"><b>%d h %02d m</b><span>Seen %s %s</span></p></div>'
                     % (k, d1, _hm(a), (a - _X0) * 100 / _XS, (b - a) * 100 / _XS, (a - _X0) * 100 / _XS, (b - a) // 60, (b - a) % 60, d2, _hm(b)) for k, (d1, a, d2, b) in enumerate(_WF)),
             ''.join('<p><i>0%d</i>%s</p>' % (k + 1, ap(t)) for k, t in enumerate(X['website-chat'][1]))))
WEBSITE_CHAT = (WCHERO
                + WCPROB + WCTURN + WCCHAT + WCSRC + WCFAQ + CL)

# ---- /social-messages : three apps dropping into one inbox; three companies racing to reply ----
p = BY['social-messages']
FUNNEL = ('<div class="fn"><div class="fn-s">%s</div><div class="cd fn-i"><div class="rep-h"><span class="dot"></span><b>One inbox</b><span>In your app</span><span class="tag">%s</span></div>%s</div></div>'
          % (''.join('<div><i>%s</i><p>%s</p></div>' % x for x in [('Facebook', 'How much for a gate repair?'), ('Instagram', 'Do you do vinyl?'), ('Google', 'Are you taking new jobs?')]),
             SAMPLE, ''.join('<div class="fn-r"><i>%s</i><b>%s</b><span>%s</span></div>' % x for x in [
                 ('Facebook', 'How much for a gate repair?', 'Replied in 7 seconds. Asked for a photo.'),
                 ('Instagram', 'Do you do vinyl?', 'Replied in 9 seconds. Picking a time.'),
                 ('Google', 'Are you taking new jobs?', 'Replied in 6 seconds. Booked Thu 11 AM.')])))
RACE = ('<div class="cd ra"><div class="rep-h"><span class="dot"></span><b>One message, three companies</b><span class="tag">Example</span></div>%s</div>'
        % ''.join('<div class="ra-r %s"><b>%s</b><div><i style="width:%s"></i></div><span>%s</span></div>' % x for x in [
            ('', 'Company one', '100%', 'Saw the message two days later.'),
            ('', 'Company two', '34%', 'Replied &ldquo;call us&rdquo; that evening.'),
            ('y', 'You', '14px', 'Replied in 8 seconds, with times to pick from.')]))
WHO = ('<section class="pg pg-4"><div class="w pg-g">%s</div></section>'
       % ''.join('<div>%s<h3>%s</h3><p>%s</p></div>' % (svg(k), ap(t), ap(x)) for k, (t, x) in zip(('chat', 'time', 'quote', 'cal'), p['does'])))
# --- Messages and DMs, rebuilt (Nov 28): replies streaming in the hero; one message and three companies on a single falling time line;
# three app inboxes sliding into one as you scroll; what it does on black, drawn in lines; questions you can open.
_SN = [('F', 'Facebook', 'Jordan P.', 'Do you do repairs, or only new installs?', 'Replied in 7 sec. Asked for a photo.'),
       ('I', 'Instagram', 'Maria L.', 'Are you taking new jobs this month?', 'Replied in 9 sec. Picking a time.'),
       ('G', 'Google', 'Dan R.', 'How soon could someone come out?', 'Replied in 6 sec. Booked Thu 11 AM.'),
       ('F', 'Facebook', 'Chris T.', 'Do you work in Castle Rock?', 'Replied in 5 sec. Times offered.'),
       ('I', 'Instagram', 'Sam K.', 'Saw your last job post. Price range?', 'Replied in 8 sec. Estimate offered.')]
def _snote(a, app, who, msg, rep_):
    return ('<div class="smh-n"><div class="smh-a"><i>%s</i><b>%s</b><time>now</time></div><p><b>%s</b>%s</p><em>%s</em></div>' % (a, app, who, msg, rep_))
SMHERO = ('<section class="smh"><div class="w smh-g"><div class="smh-t"><p class="fu-lab">Messages and DMs</p><h1>Every message gets a reply.</h1>'
          '<p class="sub">Messages from Facebook, Instagram and your Google profile get the same fast reply as a call or a form. With times to pick from, not just &ldquo;thanks for reaching out&rdquo;.</p>'
          '<div class="cta">%s%s</div></div><div class="smh-p" aria-hidden="true"><div class="smh-s"><div class="smh-r">%s%s</div></div><p class="smh-x">Example business. Sample data.</p></div></div></section>'
          % (BOOK, AUDITLINK, ''.join(_snote(*x) for x in _SN), ''.join(_snote(*x) for x in _SN)))
_SR = [('m', 0, 'Sent, 7:12 PM', 'Lead', 'Hi, looking for a quote on a new install. Do you have time this week?'),
       ('y', 14, '+ 8 seconds', 'You', 'Thanks for the message. Is this a new install or a repair? I have Tue 9 AM or Wed 2 PM.'),
       ('g', 58, 'That evening', 'Company two', 'Call the office tomorrow and we can talk.'),
       ('g', 100, 'Two days later', 'Company one', 'Sorry for the delay, are you still looking?')]
SMRACE = ('<section class="smr"><div class="w smr-i"><div class="smr-h"><p class="fu-lab">The problem</p><h2>%s</h2><p>%s</p></div>'
          '<div class="smr-g"><div class="smr-c"><p class="smr-l">One message, three companies</p><h3>The first real reply usually gets the job.</h3><p class="smr-x">Example. Sample data.</p></div>'
          '<div class="smr-t" data-in=".1">%s<div class="smr-dm a"><span>8 s</span></div><div class="smr-dm b"><span>2 days</span></div><p class="smr-e">By then, they had booked with you.</p></div></div>'
          '<div class="smr-s">%s</div></div></section>'
          % (ap(X['social-messages'][0][0]), ap(X['social-messages'][0][1]),
             ''.join('<div class="smr-r %s" style="--y:%d;--i:%d"><time>%s</time><i></i><div><b>%s</b><p>%s</p></div></div>' % (c, y, k, t, who, m) for k, (c, y, t, who, m) in enumerate(_SR)),
             ''.join('<p><i>0%d</i>%s</p>' % (k + 1, ap(t)) for k, t in enumerate(X['social-messages'][1]))))
_SM = {'Facebook': [('Jordan P.', 'Do you do repairs, or only new installs?', '7:12 PM'), ('Chris T.', 'Do you work in Castle Rock?', '8:40 PM'), ('Ana W.', 'Can I send a photo?', '9:58 PM')],
       'Instagram': [('Maria L.', 'Are you taking new jobs this month?', '7:31 PM'), ('Sam K.', 'Saw your last job post. Price range?', '8:05 PM'), ('Lee M.', 'Do you do weekends?', '10:20 PM')],
       'Google': [('Dan R.', 'How soon could someone come out?', '7:48 PM'), ('Pat O.', 'Are estimates free?', '9:02 PM'), ('Rae H.', 'Open on Saturday?', '10:41 PM')]}
_SMALL = sorted([(t, app, who, m) for app, rows in _SM.items() for who, m, t in rows], key=lambda x: (x[0][-2:], int(x[0].split(':')[0]) % 12, x[0]))
SMMERGE = ('<section class="smm" data-sp="all"><div class="smm-s"><div class="w smm-w"></div><div class="smm-h"><p class="fu-lab">One inbox</p><h2>Three apps. One thread.</h2></div>'
           '<div class="smm-a">%s</div>'
           '<div class="smm-u"><div class="smm-uh"><b>Inbox</b><span>In your app</span></div>%s</div>'
           '<p class="smm-e">Every channel lands in one thread in your app, and every one gets the same fast reply.</p>'
           '<div class="smm-z" aria-hidden="true"></div><div class="smm-f"><p>Nine messages. Nine replies.</p><span>None of them typed by you.</span></div></div></section>'
           % (''.join('<div class="smm-c" style="--k:%d"><div class="smm-ch"><i>%s</i><b>%s</b></div>%s</div>' % (k - 1, app[0], app, ''.join('<div class="smm-m"><span>%s</span><p>%s</p><time>%s</time></div>' % r for r in rows)) for k, (app, rows) in enumerate(_SM.items())),
              ''.join('<div class="smm-r" style="--i:%d"><em>%s</em><b>%s</b><p>%s</p><time>%s</time><u>Replied</u></div>' % (k, app, who, m, t) for k, (t, app, who, m) in enumerate(_SMALL))))
_SD = [('One inbox', 'Every channel lands in one thread in your app.', '<path pathLength="1" d="M8 28h14l4 8h12l4-8h14"/><path pathLength="1" d="M8 28 16 10h32l8 18v18H8z"/>'),
       ('A reply in seconds', 'With times to pick from, not just &ldquo;thanks for reaching out&rdquo;.', '<path pathLength="1" d="M10 14h44v26H30l-10 9v-9H10z"/><path pathLength="1" d="M22 27h4M30 27h4M38 27h4"/>'),
       ('Your questions first', 'Job type, address and timing before anything books.', '<path pathLength="1" d="M14 18l4 4 7-8M14 32l4 4 7-8M14 46l4 4 7-8"/><path pathLength="1" d="M32 19h20M32 33h20M32 47h14"/>'),
       ('Nothing forgotten', 'A message that goes quiet gets a follow-up.', '<path pathLength="1" d="M50 30a18 18 0 1 1-6-13"/><path pathLength="1" d="M46 8v10H36"/>')]
_GT = [(450, 'Job type', 'Repair', .32), (640, 'Address', 'Monument, 80132', .48), (830, 'Timing', 'This week', .64)]
SMPIPE = ('<svg class="smp-d" viewBox="0 92 1200 172" aria-hidden="true">'
          '<path class="smp-l" pathLength="1" d="M312 180H1000"/><path class="smp-l b" pathLength="1" d="M312 180H1000"/>'
          '<g class="smp-in"><rect x="20" y="118" width="292" height="124" rx="16"/><text class="k" x="44" y="152">FACEBOOK, 7:12 PM</text><text x="44" y="186">Do you do repairs, or</text><text x="44" y="212">only new installs?</text></g>'
          + ''.join('<g class="smp-g" style="--t:%s"><circle class="o" cx="%d" cy="180" r="15"/><circle class="f" cx="%d" cy="180" r="15"/><path class="c" pathLength="1" d="M%d 180l5 5 9-10"/>'
                    '<text class="k" x="%d" y="132">%s</text><text class="a" x="%d" y="236">%s</text></g>' % (t, x, x, x - 7, x, lab.upper(), x, ans) for x, lab, ans, t in _GT)
          + '<g class="smp-out"><rect x="1000" y="118" width="180" height="124" rx="16"/><circle cx="1032" cy="156" r="11"/><path d="m1026 156 4 4 8-8"/><text class="k" x="1024" y="200">BOOKED</text><text x="1024" y="226">Thu, 11 AM</text></g>'
          '<circle class="smp-dot" r="7" cy="180"/></svg>'
          '<svg class="smp-v" viewBox="0 0 600 900" aria-hidden="true"><path class="smp-l" d="M300 150V770"/><path class="smp-l b" pathLength="1" d="M300 150V770"/>'
          '<g class="smp-in"><rect x="60" y="20" width="480" height="130" rx="18"/><text class="k" x="92" y="62">FACEBOOK, 7:12 PM</text><text x="92" y="100">Do you do repairs, or</text><text x="92" y="130">only new installs?</text></g>'
          + ''.join('<g class="smp-g" style="--t:%s"><circle class="o" cx="300" cy="%d" r="18"/><circle class="f" cx="300" cy="%d" r="18"/><path class="c" pathLength="1" d="M292 %dl6 6 11-12"/>'
                    '<text class="k e" x="270" y="%d">%s</text><text class="a s" x="330" y="%d">%s</text></g>' % (t, y, y, y, y + 5, lab.upper(), y + 7, ans) for (x, lab, ans, t), y in zip(_GT, (300, 460, 620)))
          + '<g class="smp-out"><rect x="150" y="770" width="300" height="110" rx="18"/><circle cx="190" cy="812" r="13"/><path d="m183 812 5 5 9-10"/><text class="k" x="216" y="817">BOOKED</text><text x="182" y="858">Thu, 11 AM</text></g>'
          '<circle class="smp-dv" r="9" cx="300"/></svg>')
SMDOES = ('<section class="smd"><div class="w smd-i"><div class="smd-h"><p class="fu-lab">Your questions first</p><h2>Every reply asks what you would ask.</h2>'
          '<p>Job type, address and timing before anything books. Then times to pick from, straight onto your calendar.</p></div>'
          '<div class="smp" data-in=".3">%s<p class="smp-x">Example business. Sample data.</p></div>'
          '<div class="smd-g" data-in=".1">%s</div></div></section>'
          % (SMPIPE, ''.join('<div class="smd-c" style="--i:%d"><svg viewBox="0 0 64 64" aria-hidden="true">%s</svg><h3>%s</h3><p>%s</p></div>' % (k, d, a, b) for k, (a, b, d) in enumerate(_SD))))
SMQ = ('<section class="smq"><div class="w smq-g"><h2>Questions.</h2><div class="smq-l">%s</div></div></section>'
       % ''.join('<details%s><summary><b>%s</b><i></i></summary><p>%s</p></details>' % (' open' if k == 0 else '', ap(q), ap(a)) for k, (q, a) in enumerate(p['faq'])))
SOCIAL = SMHERO + SMRACE + SMMERGE + SMDOES + SMQ + CL

# ---- /lead-vetting : a left-set top over a sorting table; two lead cards, one booked and one turned away ----
p = BY['lead-vetting']
SORT = ('<div class="cd vt"><div class="rep-h"><span class="dot"></span><b>This week&rsquo;s leads</b><span>Ridgeline Fence</span><span class="tag">%s</span></div>'
        '<div class="vt-r vt-h"><span>Lead</span><span>What they said</span><span>Sorted</span></div>%s'
        '<div class="vt-f"><b>4 asked</b><span>2 booked. 2 got a polite no. Nobody drove out to find out.</span></div></div>'
        % (SAMPLE, ''.join('<div class="vt-r %s"><b>%s</b><span>%s</span><em>%s</em></div>' % x for x in [
            ('g', 'Privacy fence, 180 ft', 'Monument. This month. Budget in range.', 'Good fit. Booked Wed 2 PM'),
            ('g', 'Gate repair', 'Castle Rock. This week.', 'Good fit. Booked Thu 11 AM'),
            ('n', 'Ranch fencing', '90 miles out.', 'Out of area. Polite no'),
            ('n', 'One loose board', 'Below your minimum.', 'Not a fit. Polite no')])))
def lead(cls, verdict, rows, foot):
    return ('<div class="cd lc %s"><div class="rep-h"><span class="dot"></span><b>New lead</b><span class="tag">%s</span></div><dl>%s</dl><p>%s</p></div>'
            % (cls, verdict, ''.join('<div%s><dt>%s</dt><dd>%s</dd></div>' % ((' class="x"' if f else ''), q, a) for q, a, f in rows), foot))
LEADS = ('<div class="lc-g">%s%s</div>' % (
    lead('g', 'Good fit', [('Job type', 'Privacy fence', 0), ('Size', 'About 180 ft', 0), ('Address', 'Monument', 0), ('Timing', 'This month', 0), ('Budget range', 'In range', 0)], 'Booked for Wed 2 PM. You walk in knowing what they said.'),
    lead('n', 'Not a fit', [('Job type', 'Ranch fencing', 0), ('Size', 'About 2 miles', 0), ('Address', '90 miles out', 1), ('Timing', 'Next year', 0), ('Budget range', 'Not sure yet', 0)], 'A clear, polite no went out. Nobody is left waiting, and nobody drove out.')))
# four leads through five questions: two run the whole way and are booked, two stop at the question they fail
_lvq = ['Job type', 'Size', 'Address', 'Timing', 'Budget range']
_lvl = [('Full install', 5, 'Booked Wed 2 PM', ''), ('Large project', 2, '90 miles out', 'Polite no'), ('Repair', 5, 'Booked Thu 11 AM', ''), ('A very small job', 1, 'Below your minimum', 'Polite no')]
LVGATE = ('<section class="lvg" data-in><div class="lvg-i"><div class="w lvg-f"><div class="lvg-t"><span class="lb">Asked before anyone drives out</span>'
          '<p class="st-t">%s <span>%s</span></p><p class="fa-k">[Four leads, five questions]<em>Example business, sample data</em></p></div>'
          '<div class="lvg-c" aria-hidden="true">%s%s</div></div></div></section>'
          % (ap(X['lead-vetting'][2]), ap(X['lead-vetting'][3]),
             ''.join('<span class="lvg-q" style="--x:%d%%">%s</span>' % (22 + k * 15, q) for k, q in enumerate(_lvq)),
             ''.join('<div class="lvg-l %s" style="--k:%d;--to:%d%%"><b>%s</b><i></i><em>%s</em>%s</div>'
                     % ('ok' if g == 5 else 'no', k, 92 if g == 5 else 22 + g * 15, n, tag, ('<u>%s</u>' % no) if no else '') for k, (n, g, tag, no) in enumerate(_lvl))))
# the five questions step through; the two lead cards beside them light the matching answer
def _lvcard(html):
    k = [0]
    def f(mm):
        k[0] += 1; return '<div data-sc="%d"%s><dt>' % (k[0] - 1, mm.group(1))
    return re.sub(r'<div( class="x")?><dt>', f, html)
LVACD = ('<section class="acd acd-w" data-live="2,2,2,2,2"><div class="w acd-g"><div class="acd-t"><span class="lb">The answers travel with the lead</span><p class="st-t">You walk in knowing what they said.</p>'
         '<div class="acd-l">%s</div></div><div class="acd-p"><div class="lc-g">%s%s</div><p class="sd-n">Example. Sample data.</p></div></div></section>'
         % (''.join('<div data-sc="%d"><b>%s.</b><span>%s</span><u data-at="0"></u></div>' % x for x in [
             (0, 'What is the job', 'Asked first, in your words.'), (1, 'How big', 'So a job below your minimum never reaches you.'), (2, 'Where', 'Out-of-area is caught before anyone drives.'),
             (3, 'When', 'This month and next year are not the same lead.'), (4, 'What budget', 'A range, not a negotiation.')]),
            _lvcard(lead('g', 'Good fit', [('Job type', 'Full install', 0), ('Size', 'A full job', 0), ('Address', 'Monument', 0), ('Timing', 'This month', 0), ('Budget range', 'In range', 0)], 'Booked for Wed 2 PM.')),
            _lvcard(lead('n', 'Not a fit', [('Job type', 'Large project', 0), ('Size', 'Very large', 0), ('Address', '90 miles out', 1), ('Timing', 'Next year', 0), ('Budget range', 'Not sure yet', 0)], 'A clear, polite no went out.'))))
LVCMP = ('<section class="lvc"><div class="w lvc-i"><p class="st-t">%s</p><div class="lvc-g">%s</div></div></section>'
         % (ap(p['line']), ''.join('<div><span>%s</span><b>%s</b></div>' % (ap(a), ap(b)) for a, b in p['cmp'])))
LEAD_VETTING = ('<section class="ih ih-l"><div class="w ih-i"><span class="lb">Front desk</span><h1>%s</h1><p class="sub">%s</p><div class="cta">%s%s</div></div><div class="ih-p"><div class="w ih-pi">%s</div></div></section>'
                % (ap(p['h1']), ap(p['lede']), BOOK, AUDITLINK, SORT)
                + statement('The problem', X['lead-vetting'][0][0], ap(X['lead-vetting'][0][1]))
                + LVGATE + LVACD + LVCMP
                + qcards(p['faq']) + CL)

# ---- /after-hours : a dark top with one night on a ruler; two calls at 2 AM going two ways; the rota; the morning summary ----
p = BY['after-hours']
NIGHT = ('<div class="ng"><div class="ng-h"><b>One night</b><span>Example plumber, sample data</span></div><div class="ng-x">%s%s</div><div class="ng-g">%s</div></div>'
         % (''.join('<span>%s</span>' % t for t in ('6 PM', '9 PM', 'Midnight', '3 AM', '6 AM', '8 AM')),
            ''.join('<i class="%s" style="left:%.1f%%"></i>' % x for x in [('', 23.1), ('', 40.5), ('u', 57.7), ('', 89.4)]),
            ''.join('<div class="%s"><time>%s</time><b>%s</b><span>%s</span></div>' % x for x in [
                ('', '9:14 PM', 'Quote request', 'Booked for Tue 9 AM.'), ('', '11:40 PM', 'Question about a water heater', 'Answered.'),
                ('u', '2:07 AM', 'Burst pipe', 'On-call phone rang.'), ('', '6:31 AM', 'Website form', 'Booked for Thu 11 AM.')])))
TWO = ('<div class="tw"><div class="tw-c u"><time>2:07 AM</time><p>&ldquo;There&rsquo;s water coming through the ceiling.&rdquo;</p><ol><li>Asks what is happening</li><li>Sorted as urgent</li><li>Rings your on-call number</li></ol><em>Someone is on the way</em></div>'
       '<div class="tw-c"><time>2:12 AM</time><p>&ldquo;Can I get a quote on a new water heater?&rdquo;</p><ol><li>Asks what is happening</li><li>Sorted as can wait</li><li>Booked for the next open slot, with a confirmation</li></ol><em>Nobody is woken</em></div></div>')
ROTA = ('<div class="cd ro"><div class="rep-h"><span class="dot"></span><b>On call this week</b><span class="tag">%s</span></div><div class="ro-g">%s</div></div>'
        % (SAMPLE, ''.join('<div class="%s"><b>%s</b><span>%s</span></div>' % x for x in [('', 'Mon', 'You'), ('', 'Tue', 'You'), ('o', 'Wed', 'Crew lead'), ('o', 'Thu', 'Crew lead'), ('', 'Fri', 'You'), ('o', 'Sat', 'Crew lead'), ('o', 'Sun', 'Crew lead')])))
MORNING = ('<div class="cd mr mo"><div class="rep-h"><span class="dot"></span><b>Morning summary</b><span>7:00 AM</span><span class="tag">%s</span></div>'
           '<p>Overnight: 4 came in. 1 emergency went to on-call at 2:07 AM. 2 were booked. 1 question was answered. Nothing is waiting on you.</p></div>' % SAMPLE)
# --- After hours, rebuilt (Nov 28): the morning receipt printing in the hero (dots); two voicemails that sound the same, then what they were (grey);
# the night's calls sorted into two lanes, then the white sheet lifts to black; the on-call rota and your rules on black; questions as a printed slip.
_RC = [('9:14 PM', 'Quote request', 'Booked Tue 9 AM'), ('11:40 PM', 'Question about hours', 'Answered'), ('2:07 AM', 'Urgent, can&rsquo;t wait', 'On-call rang'), ('6:31 AM', 'Website form', 'Booked Thu 11 AM')]
def _slip(head, rows, foot):
    return ('<div class="ahr-r"><p class="c">%s</p>%s<p class="c f">%s</p></div>' % (head, rows, foot))
AHRECEIPT = _slip('RIDGELINE SERVICES<br>OVERNIGHT, 6:00 PM TO 7:00 AM',
                  '<hr>%s<hr><div class="t"><span>Came in</span><b>4</b></div><div class="t"><span>Woke someone</span><b>1</b></div><div class="t"><span>Booked</span><b>2</b></div><div class="t k"><span>Waiting on you</span><b>0</b></div><hr>'
                  % ''.join('<div class="l%s"><time>%s</time><span>%s</span><b>%s</b></div>' % (' u' if 'On-call' in b else '', t, a, b) for t, a, b in _RC),
                  'SENT TO YOUR PHONE, 7:00 AM')
AHHERO = ('<section class="ahh"><div class="w ahh-g"><div class="ahh-t"><p class="fu-lab">After hours</p><h1>Nights and weekends, covered.</h1>'
          '<p class="sub">Calls and messages that come in after you close get handled, and only the urgent ones reach whoever is on call.</p><div class="cta">%s%s</div></div>'
          '<div class="ahh-p"><div class="ahh-s"><i class="ahh-slot"></i><div class="ahh-pp">%s</div></div><p class="ahh-x">What you read at 7 AM. Example business, sample data.</p></div></div></section>' % (BOOK, AUDITLINK, AHRECEIPT))
_VM = [('2:07 AM', '0:23', 'u', '&ldquo;Something you put in last week stopped working, and it can&rsquo;t wait till morning.&rdquo;', 'Needed someone tonight'),
       ('2:12 AM', '0:19', 'w', '&ldquo;Could I get a quote sometime next week?&rdquo;', 'Needed a time next week')]
AHPROB = ('<section class="ahp"><div class="w ahp-g"><div class="ahp-t"><p class="fu-lab">The problem</p><h2>%s</h2><p>%s</p><ul>%s</ul></div>'
          '<div class="ahp-p"><div class="ahp-c" data-in=".2"><div class="ahp-h"><b>Voicemail</b><span>Saturday night</span><em>Example. Sample data.</em></div>%s'
          '<p class="ahp-f">To voicemail they sound the same. One needed someone tonight.</p></div></div></div></section>'
          % (ap(X['after-hours'][0][0]), ap(X['after-hours'][0][1]), ''.join('<li>%s</li>' % ap(t) for t in X['after-hours'][1]),
             ''.join('<div class="ahp-r x%s" style="--i:%d"><div class="ahp-v"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6.5" cy="12" r="3.5"/><circle cx="17.5" cy="12" r="3.5"/><path d="M6.5 15.5h11"/></svg>'
                     '<div><b>Unknown number</b><span>%s</span></div><u aria-hidden="true">%s</u><time>%s</time></div><div class="ahp-w"><p>%s</p><em>%s</em></div></div>'
                     % (c, k, t, ''.join('<i style="height:%d%%"></i>' % h for h in (30, 60, 45, 80, 55, 35, 70, 40, 65, 50, 30, 75, 45, 60, 35, 55, 40, 70, 30, 50)), d, q, tag) for k, (t, d, c, q, tag) in enumerate(_VM))))
_SC = [('8:52 PM', 'Quote for next month', 'w', 'Booked Tue 9 AM'), ('9:40 PM', 'Are you open Saturday?', 'w', 'Answered'), ('11:15 PM', 'Can someone come this week?', 'w', 'Booked Thu 11 AM'),
       ('2:07 AM', 'Stopped working, can&rsquo;t wait', 'u', 'Rang Crew lead'), ('4:30 AM', 'Question about my invoice', 'w', 'Booked Fri 8 AM'), ('5:58 AM', 'Customer stuck, needs help now', 'u', 'Rang Crew lead')]
_slots = {'w': [30, 43, 56, 69], 'u': [30, 43]}
_used = {'w': 0, 'u': 0}; _cards = []
for k, (t, m, c, res) in enumerate(_SC):
    y = _slots[c][_used[c]]; _used[c] += 1
    _cards.append('<div class="aht-k x%s" style="--x:%d;--y:%d;--t0:%.3f"><time>%s</time><b>%s</b><em>%s</em></div>' % (c, 26 if c == 'w' else 74, y, .05 + k * .075, t, m, res))
AHSORT = ('<section class="aht" data-sp="all"><div class="aht-s"><div class="aht-e"><p>Only the real emergencies wake anyone.</p><span>Everything else is booked for the next open slot, with a confirmation.</span></div>'
          '<div class="aht-p"><div class="w aht-w"></div><div class="aht-h"><p class="fu-lab">One night</p><h2>Sorted while you sleep.</h2></div>'
          '<div class="aht-l w"><div class="aht-lh"><b>Can wait <em class="n4"></em></b><span>Booked for the next open slot</span></div><div class="aht-lh u"><b>Urgent <em class="n2"></em></b><span>Rings whoever is on call</span></div></div>'
          '%s</div></div></section>' % ''.join(_cards))
_ROTA = [('7:00 AM', 'Existing customer', 'Urgent'), ('8:00 AM', 'Kim A.', ''), ('9:00 AM', 'New number', ''), ('10:30 AM', 'Property manager', ''), ('12:00 PM', 'Jordan P.', ''), ('1:30 PM', 'Website quote', ''), ('3:00 PM', 'Open', '')]
_RULES = [('Something you installed stopped working, and it can&rsquo;t wait', 'u', 'First slot, top of your list'), ('A safety risk at the property', 'u', 'First slot, top of your list'),
          ('An existing customer asks for a person', 'w', 'Booked for a call back'), ('A quote request', 'w', 'Booked for the morning'),
          ('A question about hours, area or price', 'w', 'Answered on the spot'), ('Anything about an invoice', 'w', 'Booked for the morning')]
AHBLACK = ('<section class="ahb"><div class="w ahb-i"><div class="ahb-h"><p class="fu-lab">Your morning</p><h2>Nobody gets woken up.</h2>'
           '<p>Urgent jobs take the first slot and sit at the top of your list. You wake up to a plan, not a missed call.</p></div>'
           '<div class="ahb-r" data-in=".2"><svg class="ahb-ln" viewBox="0 0 700 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M50 10H650"/></svg>%s</div>'
           '<div class="ahb-u"><div class="ahb-uh"><h3>What counts as urgent.</h3><p>Your rules. We write them with you.</p></div><div class="ahb-t" data-in=".1">%s</div></div></div></section>'
           % (''.join('<div class="ahb-d%s" style="--i:%d"><span>%s</span><i></i><b>%s</b>%s</div>' % (' on' if u else '', k, d, who, '<em>%s</em>' % u if u else '') for k, (d, who, u) in enumerate(_ROTA)),
              ''.join('<div class="ahb-x x%s" style="--i:%d"><p>%s</p><span>%s</span></div>' % (c, k, r, o) for k, (r, c, o) in enumerate(_RULES))))
AHQ = ('<section class="ahq"><div class="w ahq-g"><div class="ahq-t"><h2>Questions.</h2><p>Printed plainly.</p></div><div class="ahq-p">%s</div></div></section>'
       % _slip('QUESTIONS', '<hr>%s' % ''.join('<div class="q"><b>%s</b><span>%s</span></div>' % (ap(q).upper(), ap(a)) for q, a in p['faq']), 'END OF SLIP'))
# a month of nights as a heat map: 30 nights by 12 hours; red where it was urgent
_hr = random.Random(11); _HM = []; _tot = [0, 0, 0]
for d in range(30):
    col = []
    for h in range(12):
        base = [.55, .5, .42, .3, .18, .1, .06, .05, .05, .08, .18, .3][h] * (1.25 if d % 7 in (5, 6) else 1)
        n = 0
        r = _hr.random()
        if r < base:
            n = 2 if r < base * .3 else 1
        u = 1 if (n and h >= 4 and _hr.random() < .16) else 0
        if d in (3, 17, 24) and h == 6:
            n, u = 1, 1
        col.append((n, u)); _tot[0] += n; _tot[1] += u
    _HM.append(col)
_tot[2] = _tot[0] - _tot[1]
_HL = ['6 PM', '7 PM', '8 PM', '9 PM', '10 PM', '11 PM', '12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM']
_UC = [(d, h) for d, col in enumerate(_HM) for h, (n, u) in enumerate(col) if u]
_UC = [_UC[1], _UC[len(_UC) * 2 // 3]] if len(_UC) > 2 else _UC
AHCALL = '<div class="ahm-q"><span>[12 AM to 6 AM] Quiet hours</span></div>' + ''.join('<span class="ahm-co%s" style="left:%.2f%%;top:%.2f%%">[Nov %d, %s] Urgent, first slot 7 AM</span>' % (' r' if d > 18 else '', (d + .5) * 100 / 30, (h + .5) * 100 / 12, d + 1, _HL[h]) for d, h in _UC)
AHMAP = ('<section class="ahm"><div class="w ahm-i"><div class="ahm-h"><p class="fu-lab">A month of nights</p><h2>Most of it can wait. Some of it can&rsquo;t.</h2>'
         '<p>Every call and message after close for one month, hour by hour. Red squares were urgent and got the first slot next morning. Everything else was answered or booked. Nobody was woken up.</p></div>'
         '<div class="ahm-g"><div class="ahm-c" data-in=".15"><div class="ahm-y">%s</div><div class="ahm-m">%s<!--AHCALL--></div><div class="ahm-x"><span>Nov 1</span><span>Nov 15</span><span>Nov 30</span></div>'
         '<div class="ahm-k"><span><i class="a"></i>One call</span><span><i class="b"></i>Two or more</span><span><i class="u"></i>Urgent, first slot booked</span><em>Example business. Sample data.</em></div></div>'
         '<dl class="ahm-s"><div><dt>Came in after close</dt><dd data-count="%d">%d</dd></div><div><dt>Answered or booked by morning</dt><dd data-count="%d">%d</dd></div><div class="u"><dt>Urgent, booked first thing</dt><dd data-count="%d">%d</dd></div></dl></div></div></section>'
         % (''.join('<span>%s</span>' % t for t in ('6 PM', '', '', '9 PM', '', '', '12 AM', '', '', '3 AM', '', '5 AM')),
            ''.join('<div class="ahm-col" style="--c:%d">%s</div>' % (d, ''.join('<i class="%s"></i>' % ('u' if u else ('b' if n > 1 else ('a' if n else ''))) for n, u in col)) for d, col in enumerate(_HM)),
            _tot[0], _tot[0], _tot[2], _tot[2], _tot[1], _tot[1]))
AHMAP = AHMAP.replace('<!--AHCALL-->', AHCALL)
# --- After hours, third version (Nov 28): every channel after close is covered. A night board in the hero; seven channels around one night;
# the night shift as a strip you travel along (6 PM to 7 AM), turning from night to morning; the month of nights; on call; questions.
_AIC = {'call': '<path d="M7 4h3l1.5 4-2 1.3a11 11 0 0 0 5.2 5.2L16 12.5l4 1.5v3a2 2 0 0 1-2.2 2A15 15 0 0 1 5 6.2 2 2 0 0 1 7 4z"/>', 'vm': '<circle cx="7" cy="12.5" r="3.5"/><circle cx="17" cy="12.5" r="3.5"/><path d="M7 16h10"/>', 'text': '<path d="M4 6h16v10H10l-5 4v-4H4z"/>', 'mail': '<rect x="3.5" y="6" width="17" height="12" rx="1.5"/><path d="m4 7 8 6 8-6"/>', 'web': '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M3.5 9h17M7 7h.01M9.5 7h.01"/>', 'fb': '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M13.5 20v-6.5h2.3l.4-2.6h-2.7V9.4c0-.8.3-1.3 1.4-1.3h1.4V5.8a17 17 0 0 0-2-.1c-2 0-3.3 1.2-3.3 3.4v1.8H9v2.6h2.1V20"/>', 'g': '<path d="M5 12a7 7 0 1 0 2-5"/><path d="M12 12h7"/>'}
def _aic(k):
    return '<svg viewBox="0 0 24 24" aria-hidden="true">%s</svg>' % _AIC[k]
_BD = [('6:14 PM', 'call', 'Call', 'New number', 'Booked Tue 9 AM', 'b'), ('7:02 PM', 'web', 'Website quote', 'Kim A.', 'Booked Wed 2 PM', 'b'),
       ('7:45 PM', 'fb', 'Facebook lead', 'Jordan P.', 'Replied, picking a time', 'a'), ('8:30 PM', 'text', 'Text', 'Existing customer', 'Answered', 'a'),
       ('9:12 PM', 'mail', 'Email', 'Property manager', 'Booked Thu 8 AM', 'b'), ('10:20 PM', 'vm', 'Voicemail', 'Unknown number', 'Texted back', 'a'),
       ('11:05 PM', 'g', 'Google message', 'Maria L.', 'Answered', 'a'), ('2:07 AM', 'call', 'Call', 'Existing customer', 'Urgent, first slot 7 AM', 'u')]
AH2HERO = ('<section class="ahx"><div class="w ahx-g"><div class="ahx-t"><p class="fu-lab">After hours</p><h1>Everything after hours, covered.</h1>'
           '<p class="sub">Calls, voicemails, texts, emails, website quotes and Facebook leads that come in after you close all get a reply. Nobody gets woken up.</p>'
           '<div class="cta">%s%s</div></div><div class="ahx-p"><div class="ahx-b"><div class="ahx-bh"><b>Tonight</b><span>After 6 PM</span><em>8 handled</em></div>'
           '<div class="ahx-bc"><span>Time</span><span>Channel</span><span>From</span><span>Status</span></div>%s</div><p class="ahx-x">Example business. Sample data.</p></div></div></section>'
           % (BOOK, AUDITLINK, ''.join('<div class="ahx-r %s" style="--i:%d"><time>%s</time><span class="c">%s%s</span><span>%s</span><b><i>Incoming</i><u>%s</u></b></div>' % ('x' + c, k, t, _aic(ic), ch, who, st) for k, (t, ic, ch, who, st, c) in enumerate(_BD))))
_HB = [('call', 'Calls', 'Voicemail until morning', 'Answered, sorted'), ('vm', 'Voicemail', 'Heard at 7 AM', 'Texted back in a minute'), ('text', 'Texts', 'Seen when you wake up', 'Replied in seconds'),
       ('mail', 'Email', 'Read Monday', 'Replied tonight'), ('web', 'Website quotes', 'Answered next day', 'Times offered'), ('fb', 'Facebook lead ads', 'Seen in a day or two', 'Replied in seconds'),
       ('g', 'Google messages', 'Often missed', 'Answered')]
import math as _m
_hp = [(50 + 40 * _m.cos(_m.radians(-90 + k * 360 / 7)), 50 + 40 * _m.sin(_m.radians(-90 + k * 360 / 7))) for k in range(7)]
AH2HUB = ('<section class="ahy"><div class="w ahy-i"><div class="ahy-h"><p class="fu-lab">Every way in</p><h2>However they reach you, after hours, it gets handled.</h2>'
          '<p>Most businesses cover the phone, sometimes. The rest waits until morning. This covers all seven.</p></div>'
          '<div class="ahy-d" data-in=".25"><svg viewBox="0 0 1200 760" preserveAspectRatio="none" aria-hidden="true">%s</svg>'
          '<div class="ahy-c"><b>6 PM to 7 AM</b><span>All of it covered</span></div>%s</div></div></section>'
          % (''.join('<path class="ahy-l" style="--i:%d" pathLength="1" d="M600 380L%.1f %.1f"/>' % (k, x * 12, y * 7.6) for k, (x, y) in enumerate(_hp)),
             ''.join('<div class="ahy-n" style="--i:%d;left:%.2f%%;top:%.2f%%">%s<b>%s</b><s>%s</s><em>%s</em></div>' % (k, x, y, _aic(ic), name, bef, aft) for k, ((ic, name, bef, aft), (x, y)) in enumerate(zip(_HB, _hp)))))
_NS = [(18 * 60 + 14, 'call', 'Call', 'New number, wants a quote', 'Booked Tue 9 AM', 'b'), (18 * 60 + 52, 'fb', 'Facebook lead', 'Jordan P. filled in the form', 'Texted in 6 seconds', 'a'),
       (19 * 60 + 30, 'web', 'Website quote', 'Kim A., new install', 'Times offered', 'a'), (20 * 60 + 15, 'text', 'Text', 'Are you open Saturday?', 'Answered', 'a'),
       (21 * 60 + 5, 'mail', 'Email', 'Property manager, three units', 'Booked Thu 8 AM', 'b'), (22 * 60 + 20, 'vm', 'Voicemail', 'Unknown number, 0:18', 'Texted back', 'a'),
       (23 * 60 + 40, 'g', 'Google message', 'Do you work in Monument?', 'Answered', 'a'), (26 * 60 + 7, 'call', 'Call', 'Existing customer, can&rsquo;t wait', 'Urgent, first slot 7 AM', 'u'),
       (28 * 60 + 30, 'mail', 'Email', 'Question about my invoice', 'Booked Fri 8 AM', 'b'), (29 * 60 + 58, 'web', 'Website quote', 'A repair, this week', 'Times offered', 'a')]
def _hm2(m):
    h = (m // 60) % 24
    return '%d:%02d %s' % ((h + 11) % 12 + 1, m % 60, 'AM' if h < 12 else 'PM')
AH2NIGHT = ('<section class="ahz" data-sp="all"><div class="ahz-s"><div class="ahz-day" aria-hidden="true"></div>'
            '<div class="ahz-top"><div><p class="fu-lab">The night shift</p><h2>6 PM to 7 AM, handled.</h2></div><p class="ahz-clk" data-clock="1080,1860,.76">6:00 PM</p></div>'
            '<div class="ahz-strip"><i class="ahz-line"></i>%s%s</div>'
            '<div class="ahz-end"><p>7:00 AM. Nothing is waiting on you.</p><span>Ten came in overnight. All ten were handled. Nobody was woken up.</span></div></div></section>'
            % (''.join('<span class="ahz-h" style="left:%.3f%%">%s</span>' % ((h * 60) * 100 / 780, _hm2(18 * 60 + h * 60).replace(':00', '')) for h in range(14)),
               ''.join('<div class="ahz-k %s %s" style="left:%.3f%%"><p class="t">%s<span>%s</span><time>%s</time></p><b>%s</b><em>%s</em></div>'
                       % ('up' if k % 2 == 0 else 'dn', 'x' + c, (m - 1080) * 100 / 780, _aic(ic), ch, _hm2(m), txt, res) for k, (m, ic, ch, txt, res, c) in enumerate(_NS))))
AFTER_HOURS = AH2HERO + AH2HUB + AH2NIGHT + AHMAP + AHBLACK + AHQ + CL

# ---- after hours, fourth pass: the app as the hero; seven ways in flowing into one inbox; a playhead through the night; the 7 AM summary ----
_IN = [('web', 'Kim A.', 'Website quote', 'Looking for a quote on a new install&hellip;', '7:02 PM', 'Booked Wed 2 PM', 'b'),
       ('call', 'New number', 'Call', 'Wants a quote, left details', '6:14 PM', 'Booked Tue 9 AM', 'b'),
       ('fb', 'Jordan P.', 'Facebook lead', 'Filled in the lead form', '7:45 PM', 'Picking a time', 'a'),
       ('text', 'Existing customer', 'Text', 'Are you open Saturday?', '8:30 PM', 'Answered', 'a'),
       ('mail', 'Property manager', 'Email', 'Three units, need a visit', '9:12 PM', 'Booked Thu 8 AM', 'b'),
       ('vm', 'Unknown number', 'Voicemail', 'Voicemail, 0:18', '10:20 PM', 'Texted back', 'a'),
       ('g', 'Maria L.', 'Google message', 'Do you work in Monument?', '11:05 PM', 'Answered', 'a'),
       ('call', 'Existing customer', 'Call', 'Something stopped working', '2:07 AM', 'Urgent, first slot', 'u')]
_SIDE = [('All', 10), ('call', 'Calls', 2), ('vm', 'Voicemail', 1), ('text', 'Texts', 1), ('mail', 'Email', 2), ('web', 'Website quotes', 2), ('fb', 'Facebook leads', 1), ('g', 'Google', 1)]
AH4HERO = ('<section class="ahw"><div class="w ahw-i"><div class="ahw-t"><p class="fu-lab">After hours</p><h1>Everything after hours, covered.</h1>'
           '<p class="sub">Calls, voicemails, texts, emails, website quotes and Facebook leads that come in after you close all get a reply. Nobody gets woken up.</p><div class="cta">%s%s</div></div>'
           '<div class="ahw-p"><div class="ahw-app"><div class="ahw-bar"><i></i><i></i><i></i><b>Cinder</b><span>Overnight, 6 PM to 7 AM</span><em>Example business. Sample data.</em></div>'
           '<div class="ahw-b"><nav class="ahw-s"><p>Overnight</p>%s<div class="ahw-z"><span>Woke you</span><b>0</b></div></nav>'
           '<div class="ahw-l">%s</div>'
           '<div class="ahw-d"><div class="ahw-dh"><div>%s<b>Kim A.</b><span>Website quote, 7:02 PM</span></div><em>Booked</em></div>'
           '<div class="ahw-th"><p class="in" style="--i:0">Hi, looking for a quote on a new install. Is next week possible?</p>'
           '<p class="out" style="--i:1">Thanks Kim. We can come out Wednesday at 2 PM or Thursday at 9 AM. Which works better?</p>'
           '<p class="in" style="--i:2">Wednesday works.</p>'
           '<div class="bk" style="--i:3"><p>Booked</p><b>Wednesday, 2:00 PM</b><dl><div><dt>Job</dt><dd>New install</dd></div><div><dt>Where</dt><dd>Monument</dd></div><div><dt>Replied</dt><dd>In 41 seconds</dd></div></dl></div></div>'
           '</div></div></div></div></div></section>'
           % (BOOK, AUDITLINK,
              ''.join('<a class="%s" style="--i:%d">%s<span>%s</span><b>%d</b></a>' % ('on' if k == 0 else '', k, '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>' if len(it) == 2 else _aic(it[0]), it[-2], it[-1]) for k, it in enumerate(_SIDE)),
              ''.join('<div class="r%s x%s" style="--i:%d">%s<div><p><b>%s</b><time>%s</time></p><span>%s</span><u>%s</u></div></div>' % (' on' if k == 0 else '', c, k, _aic(ic), who, t, txt, res) for k, (ic, who, ch, txt, t, res, c) in enumerate(_IN)),
              _aic('web')))
_FL = [('call', 'Calls', 'Answered, sorted'), ('vm', 'Voicemail', 'Texted back in a minute'), ('text', 'Texts', 'Replied in seconds'), ('mail', 'Email', 'Replied tonight'),
       ('web', 'Website quotes', 'Times offered'), ('fb', 'Facebook lead ads', 'Replied in seconds'), ('g', 'Google messages', 'Answered')]
_fy = [60 + k * 70 for k in range(7)]
AH4FLOW = ('<section class="ahf"><div class="w ahf-i"><div class="ahf-h"><div><p class="fu-lab">Every way in</p><h2>Seven ways in. One place it all lands.</h2></div>'
           '<p>However they reach you after hours, it gets a reply, and the whole thread lands in one inbox in your app.</p></div>'
           '<div class="ahf-d" data-in=".2"><svg viewBox="0 0 1200 540" preserveAspectRatio="none" aria-hidden="true">%s%s<path class="ahf-tr" pathLength="1" d="M760 270H850"/></svg>'
           '<div class="ahf-n">%s</div>'
           '<div class="ahf-c"><div class="ahf-ch"><b>Your inbox</b><span>10 overnight</span></div>%s<p class="ahf-cf"><span>Waiting on you</span><b>0</b></p></div></div></div></section>'
           % (''.join('<path class="ahf-l" style="--i:%d" pathLength="1" d="M300 %d C560 %d 560 270 760 270"/>' % (k, y, y) for k, y in enumerate(_fy)),
              ''.join('<path class="ahf-m" style="--i:%d;--dl:%.2fs" pathLength="1" d="M300 %d C560 %d 560 270 760 270 H850"/>' % (k, k * .53, y, y) for k, y in enumerate(_fy)),
              ''.join('<div style="--i:%d;top:%.3f%%">%s<span><b>%s</b><em>%s</em></span></div>' % (k, y * 100 / 540, _aic(ic), n, r) for k, ((ic, n, r), y) in enumerate(zip(_FL, _fy))),
              ''.join('<div class="ahf-r x%s" style="--i:%d">%s<b>%s</b><span>%s</span></div>' % (c, k, _aic(ic), who, res) for k, (ic, who, ch, txt, t, res, c) in enumerate(_IN[:5]))))
_NR = ['Texted back with two times', 'Texted in 6 seconds', 'Two times offered', 'Yes, 8 to 2', 'Booked, details captured', 'Texted back, asked what they need', 'Yes, all of Monument', 'Booked the first slot, 7 AM', 'Answered, call booked', 'Two times offered']
_nf = [(m - 1080) / 780 for m, *_ in _NS]
AH4NIGHT = ('<section class="ahz ahz4" data-sp="all"><div class="ahz-s"><div class="ahz-day" aria-hidden="true"></div><i class="ahz-now" aria-hidden="true"></i>'
            '<div class="ahz-top"><div><p class="fu-lab">The night shift</p><h2>6 PM to 7 AM, handled.</h2></div><div class="ahz-r"><p class="ahz-clk" data-clock="1080,1860,.76">6:00 PM</p>'
            '<p class="ahz-cnt"><span class="ahz-dg"><span style="--k:calc(%s)">%s</span></span> of 10 handled</p></div></div>'
            '<div class="ahz-strip"><i class="ahz-line"></i>%s%s</div>'
            '<div class="ahz-end"><p>7:00 AM. Nothing is waiting on you.</p><span>Ten came in overnight. All ten were handled. Nobody was woken up.</span></div></div></section>'
            % (' + '.join('clamp(0,(var(--m) - %.4f)*400,1)' % f for f in _nf), ''.join('<i>%d</i>' % n for n in range(11)),
               ''.join('<span class="ahz-h" style="left:%.3f%%">%s</span>' % ((h * 60) * 100 / 780, _hm2(18 * 60 + h * 60).replace(':00', '')) for h in range(14)),
               ''.join('<div class="ahz-k %s %s" style="left:%.3f%%;--f:%.4f"><p class="t">%s<span>%s</span><time>%s</time></p><b>%s</b><small>%s</small><em><i>Incoming</i><u>%s</u></em></div>'
                       % ('up' if k % 2 == 0 else 'dn', 'x' + c, (m - 1080) * 100 / 780, (m - 1080) / 780, _aic(ic), ch, _hm2(m), txt, _NR[k], res) for k, (m, ic, ch, txt, res, c) in enumerate(_NS))))
AH4MORN = ('<section class="ahb ahn"><div class="w ahb-i"><div class="ahb-h"><p class="fu-lab">Your morning</p><h2>Nobody gets woken up.</h2>'
           '<p>Urgent jobs take the first slot and sit at the top of your list. You wake up to a plan, not a missed call.</p></div>'
           '<div class="ahn-c" data-in=".15"><div class="ahn-ch"><div><span>7:00 AM</span><b>Overnight summary</b></div><em>Example business. Sample data.</em></div>'
           '<div class="ahn-s"><div><span>Came in</span><b>10</b></div><div><span>Booked</span><b>4</b></div><div><span>Answered</span><b>5</b></div><div class="u"><span>Urgent</span><b>1</b></div><div class="z"><span>Woke you</span><b>0</b></div></div>'
           '<p class="ahn-k">First thing today</p><div class="ahn-l">%s</div></div>'
           '<div class="ahb-u"><div class="ahb-uh"><h3>What counts as urgent.</h3><p>Your rules. We write them with you.</p></div><div class="ahb-t" data-in=".1">%s</div></div></div></section>'
           % (''.join('<div class="%s" style="--i:%d"><time>%s</time><b>%s</b><span>%s</span><em>%s</em></div>' % (c, k, t, who, what, tag) for k, (t, who, what, tag, c) in enumerate([
               ('7:00 AM', 'Existing customer', 'Something stopped working', 'Urgent', 'u'), ('8:00 AM', 'Property manager', 'Three units, site visit', 'Booked overnight', ''),
               ('9:00 AM', 'New number', 'Quote visit', 'Booked overnight', ''), ('11:00 AM', 'Open', 'Offered to the next lead', '', 'o')])),
              ''.join('<div class="ahb-x x%s" style="--i:%d"><p>%s</p><span>%s</span></div>' % (c, k, r, o) for k, (r, c, o) in enumerate(_RULES))))
AFTER_HOURS = AH4HERO + AH4FLOW + AH4NIGHT + AHMAP + AH4MORN + AHQ + CL

# the night as a split page: the clock and count stay put on the left while the night scrolls past on the right; the page never stops moving
AH5NIGHT = ('<section class="ahs"><div class="w ahs-w"><div class="ahs-g" data-sp="all"><div class="ahs-l"><div class="ahs-lt"><p class="fu-lab">The night shift</p><h2>6 PM to 7 AM, handled.</h2>'
            '<p>Scroll through one night at an example business. Everything that comes in gets handled as it arrives.</p></div>'
            '<div class="ahs-c"><p class="ahs-clk" data-clock="1080,1860,1">6:00 PM</p><p class="ahs-cnt"><span class="ahs-dg"><span style="--k:calc(%s)">%s</span></span> of 10 handled</p></div></div>'
            '<div class="ahs-r"><div class="ahs-t"><i class="ahs-ln"></i>%s%s</div></div></div>'
            '<div class="ahs-end" data-in=".1"><p>7:00 AM. Nothing is waiting on you.</p><span>Ten came in overnight. All ten were handled. Nobody was woken up.</span></div></div></section>'
            % (' + '.join('clamp(0,(var(--p,1) - %.4f)*400,1)' % f for f in _nf), ''.join('<i>%d</i>' % n for n in range(11)),
               ''.join('<span class="ahs-h" style="top:%.3f%%">%s</span>' % ((h * 60) * 100 / 780, _hm2(18 * 60 + h * 60).replace(':00', '')) for h in range(14)),
               ''.join('<div class="ahs-k x%s" style="top:%.3f%%;--f:%.4f"><p class="t">%s<span>%s</span><time>%s</time></p><b>%s</b><small>%s</small><em><i>Incoming</i><u>%s</u></em></div>'
                       % (c, (m - 1080) * 100 / 780, (m - 1080) / 780, _aic(ic), ch, _hm2(m), txt, _NR[k], res) for k, (m, ic, ch, txt, res, c) in enumerate(_NS))))
AFTER_HOURS = AH4HERO + AH4FLOW + AH5NIGHT + AHMAP + AH4MORN + AHQ + CL

# one message, start to finish: a decision diagram on black; every branch ends somewhere, with its share of a month
_BR = [('New job or a quote', 'Two times offered, booked', 'b', 41, 87), ('A question: hours, area, price', 'Answered on the spot', 'a', 34, 236),
       ('Something that can&rsquo;t wait', 'First slot, top of your list', 'u', 7, 384), ('Not a fit for you', 'A clear, polite no', 'n', 18, 533)]
AHDIAG = ('<section class="ahd"><div class="w ahd-i"><div class="ahd-h"><div><p class="fu-lab">How it decides</p><h2>One message, start to finish.</h2></div>'
          '<p>Every call, text, email and form that comes in after close goes through the same steps. You set the rules once.</p></div>'
          '<div class="ahd-d" data-in=".15"><svg viewBox="0 0 1200 620" preserveAspectRatio="none" aria-hidden="true">'
          '<path class="ahd-l" style="--s:.1" pathLength="1" d="M222 310H282"/><path class="ahd-l" style="--s:.2" pathLength="1" d="M462 310H516"/>%s%s</svg>'
          '<div class="ahd-n a"><p>Comes in</p><span class="ic">%s</span><em>Any channel, any hour</em></div>'
          '<div class="ahd-n b"><p>Reply goes out</p><b>In seconds</b><em>With a question back</em></div>'
          '<div class="ahd-n c"><p>Sorted</p><b>What do they need?</b><em>Your rules</em></div>%s'
          '<p class="ahd-x">Share of after-hours messages, last 30 nights. Example business. Sample data.</p></div></div></section>'
          % (''.join('<path class="ahd-l" style="--s:%.2f" pathLength="1" d="M684 310C760 310 752 %d 828 %d"/>' % (.32 + k * .05, y, y) for k, (*_, y) in enumerate(_BR)),
             ''.join('<path class="ahd-m x%s" style="--dl:%.2fs" pathLength="1" d="M216 310H684C760 310 752 %d 828 %d"/>' % (c, k * .9, y, y) for k, (_, _, c, _, y) in enumerate(_BR)),
             ''.join(_aic(k) for k in ('call', 'vm', 'text', 'mail', 'web', 'fb', 'g')),
             ''.join('<div class="ahd-e x%s" style="--i:%d;top:%.3f%%"><p>%s</p><b>%s</b><div class="ahd-br"><i style="--w:%d%%"></i><span>%d%%</span></div></div>' % (c, k, y * 100 / 620, t, r, pc, pc) for k, (t, r, c, pc, y) in enumerate(_BR))))
AFTER_HOURS = AH4HERO + AH4FLOW + AHDIAG + AHMAP + AH4MORN + AHQ + CL

# the details, as an Attio-style grid of small product cards
_RL = [('New job or a quote', 'Offer two times', 1), ('Hours, area, price', 'Answer it', 1), ('Can&rsquo;t wait', 'First slot, top of list', 1), ('Outside your area', 'Polite no', 1), ('Wake me up', 'Never', 0)]
_LOG = [('9:12 PM', 'mail', 'Dana R.', 'Booked Thu 8 AM', 'b'), ('10:20 PM', 'vm', 'Unknown', 'Texted back', 'a'), ('11:05 PM', 'g', 'Maria L.', 'Answered', 'a'), ('2:07 AM', 'call', 'Customer', 'First slot 7 AM', 'u')]
AHGRID = ('<section class="ahg"><div class="w ahg-i"><div class="ahg-h"><p class="fu-lab">The details</p><h2>Built around how you already work.</h2></div><div class="ahg-g">'
          '<div class="ahg-c w2" data-in=".1"><div class="ahg-v ahg-chat"><p class="in">Do you do repairs or only new installs?</p><p class="out">Both. For a repair we usually come out within the week. Want me to find you a time?</p><span>Written from your call with us</span></div>'
          '<div class="ahg-t"><h3>Replies that sound like your business.</h3><p>Your wording, your services, your area. Not a script.</p></div></div>'
          '<div class="ahg-c" data-in=".1"><div class="ahg-v ahg-rules">%s</div><div class="ahg-t"><h3>Your rules, in plain words.</h3><p>Change one any time. It applies tonight.</p></div></div>'
          '<div class="ahg-c" data-in=".1"><div class="ahg-v ahg-one"><div class="ahg-pp"><i>KA</i><b>Kim A.</b><span>1 thread</span></div><div class="ahg-st"><span>%s Website form, 7:02 PM</span><span>%s Text, 7:04 PM</span><span>%s Call, 8:15 AM</span></div></div>'
          '<div class="ahg-t"><h3>One thread per person.</h3><p>A form, then a text, then a call. All in one place.</p></div></div>'
          '<div class="ahg-c" data-in=".1"><div class="ahg-v ahg-num"><p class="ahg-nm">(719) 555-0142</p><span>Your number. Same as today.</span><div class="ahg-ch"><i>Calls</i><i>Texts</i><i>Voicemail</i></div></div>'
          '<div class="ahg-t"><h3>Works on the number you have.</h3><p>No new number, nothing new for your customers.</p></div></div>'
          '<div class="ahg-c" data-in=".1"><div class="ahg-v ahg-log"><div class="ahg-hd"><span>Time</span><span>From</span><span>Result</span></div>%s</div>'
          '<div class="ahg-t"><h3>Every reply, on the record.</h3><p>Read exactly what was said, any time.</p></div></div>'
          '</div><p class="ahg-x">Example business. Sample data.</p></div></section>'
          % (''.join('<div class="%s" style="--i:%d"><p><b>%s</b><span>%s</span></p><i></i></div>' % ('on' if on else 'off', k, a, b) for k, (a, b, on) in enumerate(_RL)),
             _aic('web'), _aic('text'), _aic('call'),
             ''.join('<div class="ahg-r x%s" style="--i:%d"><time>%s</time><span>%s%s</span><b>%s</b></div>' % (c, k, t, _aic(ic), who, res) for k, (t, ic, who, res, c) in enumerate(_LOG))))
AFTER_HOURS = AH4HERO + AH4FLOW + AHDIAG + AHMAP + AHGRID + AH4MORN + AHQ + CL

# every way in, as two rows of real messages drifting past (an Attio-style marquee)
_MQ1 = [('call', 'Call', '6:14 PM', 'Need a quote for next week', 'Booked Tue 9 AM', 'b'), ('fb', 'Facebook lead', '6:52 PM', 'Jordan P. filled in the form', 'Texted in 6 seconds', 'a'),
        ('web', 'Website quote', '7:02 PM', 'New install, is next week possible?', 'Booked Wed 2 PM', 'b'), ('text', 'Text', '8:15 PM', 'Are you open Saturday?', 'Answered', 'a'),
        ('mail', 'Email', '9:05 PM', 'Three units, need a site visit', 'Booked Thu 8 AM', 'b'), ('vm', 'Voicemail', '10:20 PM', 'Voicemail, 0:18', 'Texted back', 'a')]
_MQ2 = [('g', 'Google message', '11:40 PM', 'Do you work in Monument?', 'Answered', 'a'), ('call', 'Call', '2:07 AM', 'Something stopped working', 'First slot, 7 AM', 'u'),
        ('mail', 'Email', '4:30 AM', 'Question about my invoice', 'Booked Fri 8 AM', 'b'), ('web', 'Website quote', '5:58 AM', 'A repair, this week', 'Two times offered', 'a'),
        ('text', 'Text', '6:20 AM', 'Can you come earlier?', 'Moved to 8 AM', 'b'), ('fb', 'Facebook lead', '6:41 AM', 'Asked about a free estimate', 'Booked Mon 10 AM', 'b')]
def _mqc(r):
    return ''.join('<div class="ahu-k x%s"><p class="t">%s<span>%s</span><time>%s</time></p><b>%s</b><em>%s</em></div>' % (c, _aic(ic), ch, t, txt, res) for ic, ch, t, txt, res, c in r)
AHMARQ = ('<section class="ahu"><div class="w ahu-i"><div class="ahu-h"><div><p class="fu-lab">Every way in</p><h2>Seven ways in. All of it answered.</h2></div>'
          '<p>Calls, voicemail, texts, email, website quotes, Facebook lead ads and Google messages. Whichever one they use after you close, it gets a reply.</p></div></div>'
          '<div class="ahu-m"><div class="ahu-row"><div class="ahu-tr">%s%s</div></div><div class="ahu-row ahu-rr"><div class="ahu-tr">%s%s</div></div></div>'
          '<div class="w ahu-f"><div class="ahu-ch">%s</div><p>Example business. Sample data.</p></div></section>'
          % (_mqc(_MQ1), _mqc(_MQ1), _mqc(_MQ2), _mqc(_MQ2),
             ''.join('<span>%s%s</span>' % (_aic(k), n) for k, n in (('call', 'Calls'), ('vm', 'Voicemail'), ('text', 'Texts'), ('mail', 'Email'), ('web', 'Website quotes'), ('fb', 'Facebook lead ads'), ('g', 'Google')))))
# the black opens out of a card into full width as you reach it; inside, a split screen: steps scroll on the left, a live workflow on the right lights up as you go
_KS = [('Comes in', 'Any channel, any hour. The workflow starts the second it lands.'),
       ('Reply goes out', 'In seconds, in your wording, with one question back so it knows what they need.'),
       ('Sorted by your rules', 'A new job, a question, something that can&rsquo;t wait, or not a fit. You decide what each one gets.'),
       ('Handled, then logged', 'Booked, answered or given the first slot. Every word is saved for your 7 AM summary.')]
_KN = [('Trigger', 'Message comes in', 'Any of seven channels'), ('Reply', 'Reply goes out', 'Sent in 9 seconds'), ('Sort', 'What do they need?', 'Your rules'), ('', '', ''), ('Log', 'Added to your 7 AM summary', 'Every word saved')]
AHWORK = ('<section class="ahk" data-in><div class="ahk-bg"></div><div class="w ahk-i"><div class="ahk-h"><p class="fu-lab">How it works</p><h2>One message, start to finish.</h2></div>'
          '<div class="ahk-g" data-sp="all"><div class="ahk-l">%s</div>'
          '<div class="ahk-r"><div class="ahk-p"><div class="ahk-ph"><b>After hours</b><span>Workflow</span><em><i></i>Live</em></div><div class="ahk-f"><i class="ahk-rail"><u></u></i>%s</div>'
          '<p class="ahk-x">Example business. Sample data.</p></div></div></div></div></section>'
          % (''.join('<div class="ahk-s" data-in style="--i:%d"><span>0%d</span><h3>%s</h3><p>%s</p></div>' % (k, k + 1, h, t) for k, (h, t) in enumerate(_KS)),
             ''.join(('<div class="ahk-n" style="--n:%d"><p class="k">%s</p><b>%s</b><span>%s</span><em><i class="w8">Waiting</i><i class="ok">Completed</i></em></div>' % (n, k, b, t) if b else
                      '<div class="ahk-b" style="--n:%d">%s</div>' % (n, ''.join('<span class="x%s">%s</span>' % (c, l) for l, c in (('Booked', 'b'), ('Answered', 'a'), ('First slot', 'u'), ('Polite no', 'n')))))
                     for n, (k, b, t) in enumerate([(a, b, c) for a, b, c in _KN]))))
AFTER_HOURS = AH4HERO + AHMARQ + AHWORK + AHMAP + AHGRID + AH4MORN + AHQ + CL

CSS_DESK = r"""
/* ============ pieces the front-desk pages draw on ============ */
.sx{border-top:1px solid var(--ln)}.sx.wh{background:#fff}
.sx-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(88px,7vw,132px) var(--pad) clamp(80px,6.4vw,124px)}
.sx-t{margin:0 0 clamp(36px,3vw,56px);max-width:19em;font-size:clamp(27px,1.95vw,37px);line-height:1.12;letter-spacing:-.028em;font-weight:500;text-wrap:pretty}.sx-t span{color:var(--g2)}
.sw{list-style:none;margin:0;padding:0;display:grid;width:100%;max-width:560px}
.sw li{display:grid;grid-template-columns:minmax(0,1fr) 16px minmax(0,1fr);gap:14px;align-items:center;padding:clamp(14px,1.1vw,20px) 0;border-top:1px solid var(--ln);font-size:clamp(14.5px,.9vw,17px);line-height:1.32}
.sw li:first-child{border-top:0}.sw s{color:var(--t3);text-decoration-color:rgba(138,141,147,.55)}.sw b{font-weight:560;letter-spacing:-.01em}
.sw svg{width:16px;height:16px;fill:none;stroke:var(--blue);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.sp-p .sw{padding:8px 22px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.06),0 14px 34px -22px rgba(30,40,80,.28)}
.hw .sw{margin-top:clamp(32px,2.8vw,52px);max-width:34em}.hw .sw li{grid-template-columns:minmax(0,1fr) 16px minmax(0,1fr);border-color:var(--dl)}.hw .sw li::before{display:none}.hw .sw li b{font-size:inherit}.hw .sw s{color:#7f8187}.hw .sw svg{stroke:#6d9bff}
.qc{border-top:1px solid var(--ln)}.qc-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(80px,6.4vw,124px) var(--pad)}
.qc-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(12px,1.1vw,20px)}
.qc-g div{padding:clamp(20px,1.6vw,30px) clamp(20px,1.6vw,30px) clamp(26px,2vw,38px);border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.06),0 14px 34px -24px rgba(30,40,80,.25)}
.qc-g h3{margin:0;font-size:clamp(16px,1.02vw,19.5px);font-weight:560;letter-spacing:-.014em;line-height:1.25}.qc-g p{margin:10px 0 0;font-size:clamp(14.5px,.88vw,16.5px);line-height:1.42;color:var(--g2)}
.qf{border-top:1px solid var(--ln);background:#fff}.qf-g{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(80px,6.4vw,124px) var(--pad)}
.qf .sx-t{margin:0}.qf details{border-top:1px solid var(--ln)}.qf details:last-child{border-bottom:1px solid var(--ln)}
.qf summary{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:clamp(18px,1.4vw,26px) 0;cursor:pointer;list-style:none;font-size:clamp(16px,1.05vw,20px);font-weight:540;letter-spacing:-.014em}
.qf summary::-webkit-details-marker{display:none}
.qf summary i{position:relative;flex:none;width:14px;height:14px}.qf summary i::before,.qf summary i::after{content:"";position:absolute;left:0;right:0;top:6px;height:1.5px;background:var(--ink);transition:transform .2s}
.qf summary i::after{transform:rotate(90deg)}.qf details[open] summary i::after{transform:rotate(0)}
.qf details p{margin:0;padding:0 40px clamp(20px,1.6vw,30px) 0;max-width:34em;font-size:clamp(15px,.92vw,17.5px);line-height:1.45;color:var(--g2)}
.bl{border-top:1px solid var(--ln);background:#fff}
.bl-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(96px,8.6vw,164px) 24px;text-align:center}
.bl p{margin:0 auto;max-width:17em;font-size:clamp(30px,2.75vw,52px);line-height:1.08;font-weight:560;letter-spacing:-.038em;text-wrap:balance}
.sp-r .sp-p{border-left:0;border-right:1px solid var(--ln)}
.pg h3{margin-top:clamp(40px,3.4vw,64px)}

/* ============ /phone-agent ============ */
.hs-d .hs-p{background:#101010;border-left:0}
.ca{max-width:520px}
.ca-w{display:flex;align-items:center;gap:14px;padding:16px 18px;border-bottom:1px solid var(--dl)}
.ca-w div{flex:1;display:flex;align-items:center;gap:3px;height:44px}.ca-w i{flex:1;min-width:2px;border-radius:2px;background:#5d90fb}.ca-w i:nth-child(n+21){background:#3a3c42}
.ca-w time{font:500 12px/1 "Geist Mono",monospace;color:#a3a5aa}
.ca-t{display:grid;gap:12px;padding:16px 18px 18px;border-bottom:1px solid var(--dl)}
.ca-t p{margin:0;display:grid;grid-template-columns:76px minmax(0,1fr);gap:10px;font-size:13.5px;line-height:1.4;color:#e4e5e7}
.ca-t p i{font:500 11px/1.7 "Geist Mono",monospace;font-style:normal;color:#6d9bff}.ca-t p.c{color:#a3a5aa}.ca-t p.c i{color:#7f8187}
.rc{width:100%;max-width:500px}
.rc-r{display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:12px;align-items:center;padding:15px 18px;border-top:1px solid var(--line);font-size:14px}.rc-r:first-of-type{border-top:0}
.rc-r svg{width:18px;height:18px;fill:none;stroke:var(--red);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.rc-r b{font-weight:520;letter-spacing:-.008em;line-height:1.3}
.rc-r time{font:500 11.5px/1 "Geist Mono",monospace;color:var(--red);white-space:nowrap}
.fo2{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:44px;align-items:center}
.fo2-n{position:relative;padding:clamp(18px,1.4vw,26px) clamp(18px,1.4vw,26px) clamp(22px,1.7vw,32px);border-radius:14px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln)}
.fo2-n i{display:grid;place-items:center;width:22px;height:22px;margin-bottom:14px;border-radius:50%;background:var(--ink);color:#fff;font:600 11px/1 "Geist Mono",monospace;font-style:normal}
.fo2-n em{display:inline-flex;align-items:center;height:22px;margin-bottom:12px;padding:0 8px;border-radius:6px;font-style:normal;font-size:11.5px;font-weight:560}
.fo2-n.y em{background:#e9eeff;color:#2a4ea8}.fo2-n.r em{background:#fff4d6;color:#a86a00}
.fo2-n b{display:block;font-size:clamp(16px,1vw,19px);font-weight:560;letter-spacing:-.014em}.fo2-n span{display:block;margin-top:6px;font-size:clamp(14px,.86vw,16px);line-height:1.36;color:var(--g2)}
.fo2>.fo2-n+.fo2-n::before{content:"";position:absolute;right:100%;top:50%;width:44px;border-top:1.5px dashed #b3bbcf}
.fo2-b{position:relative;display:grid;gap:16px}
.fo2-b u{position:absolute;top:25%;bottom:25%;left:-22px;border-left:1.5px dashed #b3bbcf}.fo2-b u:last-child{left:auto;right:-22px}
.fo2-b::before,.fo2-b::after{content:"";position:absolute;top:50%;width:22px;border-top:1.5px dashed #b3bbcf}.fo2-b::before{left:-44px}.fo2-b::after{right:-44px}
.fo2-b .fo2-n::before,.fo2-b .fo2-n::after{content:"";position:absolute;top:50%;width:22px;border-top:1.5px dashed #b3bbcf}.fo2-b .fo2-n::before{right:100%}.fo2-b .fo2-n::after{left:100%}
.fo2>.fo2-b+.fo2-n::before{display:none}

/* ============ /website-chat ============ */
.bw{width:min(1040px,100%);overflow:hidden}
.bw-b{display:flex;align-items:center;gap:7px;height:44px;padding:0 16px;border-bottom:1px solid var(--line)}
.bw-b i{width:10px;height:10px;border-radius:50%;background:#e2e4e8}
.bw-b span{flex:1;max-width:340px;margin:0 auto;display:grid;place-items:center;height:26px;border-radius:7px;background:#f1f2f5;font-size:12px;color:var(--t2)}
.bw-b time{font:500 11.5px/1 "Geist Mono",monospace;color:var(--t3)}
.bw-g{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 372px;gap:28px;padding:36px 28px 28px;text-align:left;min-height:420px;background:#fbfbfc}
.bw-s{display:grid;gap:10px;align-content:start;padding-top:12px}.bw-s b{margin-bottom:8px;font-size:clamp(28px,2.4vw,40px);font-weight:620;letter-spacing:-.04em;line-height:1.05}
.bw-s u{height:9px;border-radius:5px;background:#e9ebef;max-width:420px}.bw-s u.s{max-width:250px}
.bw-s div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:22px;max-width:480px}.bw-s div i{aspect-ratio:4/3;border-radius:10px;background:repeating-linear-gradient(135deg,#eceef2 0 2px,#f7f8fa 2px 6px)}
.bw-c{align-self:end;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 30px 60px -28px rgba(30,40,110,.5)}
.bw-h{display:flex;align-items:center;gap:9px;height:44px;padding:0 14px;border-bottom:1px solid var(--line);font-size:13px}.bw-h b{font-weight:600}
.bw-m{display:grid;gap:8px;padding:14px;font-size:13.5px;line-height:1.38}
.bw-m p{margin:0;width:fit-content;max-width:88%;padding:8px 12px;border-radius:13px 13px 13px 4px;background:#f1f2f5}.bw-m p.me{margin-left:auto;border-radius:13px 13px 4px 13px;background:var(--blue);color:#fff}
.bw-m div{display:flex;gap:6px;justify-content:flex-end;margin-top:2px}.bw-m span{display:grid;place-items:center;height:32px;padding:0 10px;border-radius:8px;box-shadow:inset 0 0 0 1px rgba(23,24,26,.12);font-size:12px;font-weight:520}.bw-m span.on{background:var(--blue);color:#fff;box-shadow:none}
@media(min-width:1700px){.bw{zoom:1.1}}
.kb{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(28px,3.4vw,64px);align-items:start}
.kb h3{margin:0 0 14px;font:500 12px/1 "Geist Mono",monospace;color:var(--t3)}
.kb-s{display:grid}.kb-s div{padding:clamp(14px,1.1vw,20px) 0;border-top:1px solid var(--ln)}.kb-s div:last-child{border-bottom:1px solid var(--ln)}
.kb-s b{display:block;font-size:clamp(15.5px,.98vw,18.5px);font-weight:560;letter-spacing:-.012em}.kb-s span{display:block;margin-top:3px;font-size:clamp(14px,.86vw,16px);color:var(--g2)}
.kb-a{display:grid;gap:12px}.kb-a>div{display:grid;gap:8px;padding:16px 18px 14px;border-radius:14px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln);font-size:clamp(14.5px,.9vw,16.5px);line-height:1.38}
.kb-a p{margin:0;width:fit-content;max-width:86%;padding:9px 13px;border-radius:14px 14px 14px 5px;background:#eceef2}.kb-a p.me{margin-left:auto;border-radius:14px 14px 5px 14px;background:var(--blue);color:#fff}
.kb-a em{justify-self:end;display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;background:#e9eeff;color:#2a4ea8;font-style:normal;font-size:11.5px;font-weight:560}
.kb-a .h p.me{background:var(--ink)}.kb-a .h em{background:#fff4d6;color:#a86a00}

/* ============ /social-messages ============ */
.fn{width:100%;max-width:560px}
.fn-s{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.fn-s div{position:relative;padding:12px 13px 14px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07),0 16px 30px -20px rgba(30,40,110,.4)}
.fn-s i{font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:var(--t3)}.fn-s p{margin:7px 0 0;font-size:13px;line-height:1.3;font-weight:520}
.fn-s div::after{content:"";position:absolute;left:50%;top:100%;height:34px;border-left:1.5px dashed #9fb0dd}
.fn-i{margin-top:34px}
.fn-r{display:grid;grid-template-columns:84px minmax(0,1fr);gap:2px 12px;padding:13px 18px 14px;border-top:1px solid var(--line)}.fn-r:first-of-type{border-top:0}
.fn-r i{grid-row:1/3;align-self:start;justify-self:start;display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;background:#f1f2f5;font-style:normal;font-size:11.5px;font-weight:540;color:var(--t2)}
.fn-r b{font-size:14px;font-weight:560;letter-spacing:-.008em}.fn-r span{grid-column:2;font-size:12.5px;color:var(--t2)}
@media(min-width:1700px){.fn{zoom:1.12}}
.ra-r{display:grid;grid-template-columns:minmax(0,.22fr) minmax(0,1fr) minmax(0,.5fr);gap:clamp(14px,1.6vw,30px);align-items:center;padding:clamp(18px,1.5vw,28px) clamp(18px,1.6vw,30px);border-top:1px solid var(--line)}.ra-r:first-of-type{border-top:0}
.ra-r b{font-size:clamp(15px,.95vw,18px);font-weight:560;letter-spacing:-.012em;color:var(--t2)}
.ra-r div{height:14px;border-radius:7px;background:#f1f2f5}.ra-r div i{display:block;height:100%;border-radius:7px;background:#c9cbd0}
.ra-r span{font-size:clamp(14px,.86vw,16px);line-height:1.34;color:var(--g2)}
.ra-r.y{background:#f7f9ff}.ra-r.y b{color:#1f4fbf}.ra-r.y i{background:var(--blue)}.ra-r.y span{color:var(--ink);font-weight:520}

/* ============ /lead-vetting ============ */
.ih-l .ih-i{text-align:left;padding-left:var(--pad);padding-right:var(--pad)}.ih-l h1{margin-left:0;max-width:12em}.ih-l .sub{margin-left:0;text-align:left;text-wrap:pretty}.ih-l .cta{justify-content:flex-start}
.ih-l .ih-pi{padding-left:var(--pad);padding-right:var(--pad)}
.vt{width:100%;overflow:hidden;text-align:left}
.vt-r{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1fr) minmax(0,.8fr);gap:16px;align-items:center;padding:clamp(14px,1.1vw,20px) clamp(18px,1.5vw,28px);border-top:1px solid var(--line);font-size:clamp(14px,.9vw,16.5px)}
.vt-h{padding-top:12px;padding-bottom:12px;border-top:0;font:500 11.5px/1 "Geist Mono",monospace;color:var(--t3)}
.vt-r b{font-weight:560;letter-spacing:-.01em}.vt-r>span{color:var(--g2)}.vt-h>span{color:var(--t3)}
.vt-r em{justify-self:start;display:inline-flex;align-items:center;min-height:26px;padding:3px 10px;border-radius:7px;font-style:normal;font-size:clamp(12px,.76vw,13.5px);font-weight:560}
.vt-r.g em{background:#e7f6ec;color:#1c7a43}.vt-r.n em{background:#f1f2f5;color:var(--t2)}.vt-r.n b{color:var(--t2)}
.vt-f{display:flex;align-items:baseline;gap:12px;padding:16px clamp(18px,1.5vw,28px) 17px;background:#101113;color:#8f9197;font-size:13px}.vt-f b{color:#fff;font-size:20px;font-weight:600;letter-spacing:-.03em;white-space:nowrap}
.lc-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(16px,1.8vw,32px)}
.lc dl{margin:0;padding:6px 18px}.lc dl div{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1fr);gap:12px;padding:12px 0;border-top:1px solid var(--line);font-size:clamp(14px,.9vw,16.5px)}.lc dl div:first-child{border-top:0}
.lc dt{color:var(--t2)}.lc dd{margin:0;font-weight:540;letter-spacing:-.008em}.lc dl div.x dd{color:var(--red)}
.lc>p{margin:0;padding:16px 18px 18px;border-top:1px solid var(--line);font-size:clamp(14px,.88vw,16px);line-height:1.4}
.lc.g .tag{color:#1c7a43}.lc.g>p{background:#f3faf5;border-radius:0 0 12px 12px}.lc.n{box-shadow:0 0 0 1px rgba(23,24,26,.06)}.lc.n .dot{background:#c9cbd0}.lc.n dd{color:var(--t2);font-weight:500}.lc.n>p{color:var(--g2)}

/* ============ /after-hours ============ */
.dh{background:#0c0d10;color:#fff}
.dh-i{border-left:1px solid var(--dl);border-right:1px solid var(--dl);text-align:center;padding:clamp(80px,7vw,132px) var(--pad) clamp(64px,5.6vw,108px)}
.dh .lb{background:rgba(109,155,255,.16);color:#a9c4ff}
.dh h1{margin:clamp(18px,1.5vw,28px) auto 0;max-width:14em;font-size:clamp(38px,3.2vw,60px);line-height:1.05;letter-spacing:-.04em;font-weight:600;text-wrap:balance}
.dh .sub{color:#a3a5aa;margin:clamp(14px,1.2vw,22px) auto 0;max-width:33em}
.dh .btn{background:#fff;color:var(--ink)}.dh .btn.q{background:transparent;color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.24)}
.ng{margin-top:clamp(56px,5vw,96px);text-align:left;border-radius:14px;background:#15161a;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.ng-h{display:flex;align-items:center;gap:10px;height:46px;padding:0 18px;border-bottom:1px solid var(--dl);font-size:13px;color:#8f9197}.ng-h b{color:#fff;font-weight:600}.ng-h span{margin-left:auto;font:500 11.5px/1 "Geist Mono",monospace}
.ng-x{position:relative;display:flex;justify-content:space-between;margin:0 clamp(18px,1.6vw,30px);padding:26px 0 30px;font:500 11px/1 "Geist Mono",monospace;color:#7f8187}
.ng-x::after{content:"";position:absolute;left:0;right:0;bottom:12px;height:2px;border-radius:1px;background:linear-gradient(90deg,#2b3350,#3a4a8a 45%,#3a4a8a 70%,#806a3a)}
.ng-x i{position:absolute;bottom:7px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#6d9bff;box-shadow:0 0 0 4px #15161a}.ng-x i.u{background:var(--amber)}
.ng-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--dl)}
.ng-g div{padding:clamp(16px,1.3vw,24px) clamp(18px,1.6vw,30px) clamp(20px,1.6vw,30px);border-left:1px solid var(--dl)}.ng-g div:first-child{border-left:0}
.ng-g time{font:500 11.5px/1 "Geist Mono",monospace;color:#6d9bff}.ng-g .u time{color:var(--amber)}
.ng-g b{display:block;margin-top:10px;font-size:clamp(15px,.98vw,18.5px);font-weight:560;letter-spacing:-.012em}.ng-g span{display:block;margin-top:4px;font-size:clamp(13.5px,.84vw,15.5px);color:#a3a5aa}
.tw{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(16px,1.8vw,32px)}
.tw-c{padding:clamp(22px,1.8vw,34px);border-radius:16px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln)}
.tw-c time{font:500 12px/1 "Geist Mono",monospace;color:var(--t3)}
.tw-c p{margin:12px 0 clamp(20px,1.6vw,30px);font:400 clamp(21px,1.6vw,30px)/1.2 Georgia,"Times New Roman",serif;letter-spacing:-.014em}
.tw-c ol{list-style:none;margin:0;padding:0;counter-reset:t}.tw-c li{counter-increment:t;display:flex;gap:12px;padding:12px 0;border-top:1px solid var(--ln);font-size:clamp(14.5px,.92vw,17px)}
.tw-c li::before{content:counter(t);flex:none;font:500 11.5px/1.7 "Geist Mono",monospace;color:var(--t3)}
.tw-c em{display:inline-flex;align-items:center;height:30px;margin-top:14px;padding:0 12px;border-radius:8px;background:#e9eeff;color:#2a4ea8;font-style:normal;font-size:13.5px;font-weight:560}
.tw-c.u{background:#fffaf0;box-shadow:inset 0 0 0 1px #f3e2b8}.tw-c.u time{color:#a86a00}.tw-c.u li{border-color:#f0e4c6}.tw-c.u em{background:var(--amber);color:#3d2a00}
.ro{width:100%;max-width:560px}.ro-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;padding:16px}
.ro-g div{display:grid;gap:8px;justify-items:center;padding:12px 4px 14px;border-radius:10px;background:#f1f2f5;text-align:center}
.ro-g b{font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}.ro-g span{font-size:12.5px;font-weight:560;line-height:1.15}.ro-g .o{background:#e9eeff}.ro-g .o span{color:#2a4ea8}
.mo{margin:0;max-width:500px}.mo p{font-size:clamp(15px,.95vw,17px)}
.qf.dkq{background:var(--dk)}

@media(max-width:1180px){
.fo2{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}.fo2 *::before,.fo2 *::after,.fo2-b u{display:none!important}
.qc-g{grid-template-columns:minmax(0,1fr)}
.bw-g{grid-template-columns:minmax(0,1fr) 320px}
.ng-g{grid-template-columns:repeat(2,minmax(0,1fr))}.ng-g div:nth-child(odd){border-left:0}.ng-g div:nth-child(n+3){border-top:1px solid var(--dl)}
}
@media(max-width:860px){
.sx-i{padding:64px var(--pad) 56px}.sx-t{font-size:25px;margin-bottom:28px}
.sw li,.hw .sw li{grid-template-columns:minmax(0,1fr);gap:4px;padding:14px 0}.sw svg{display:none}.sp-p .sw{padding:6px 16px}
.qc-i{padding:56px var(--pad)}.qf-g{grid-template-columns:minmax(0,1fr);gap:24px;padding:56px var(--pad)}.qf details p{padding-right:0}
.bl-i{padding:72px 20px}.bl p{font-size:28px}
.sp-r .sp-p{border-right:0;order:2}
.hs-d .hs-p{padding:28px 14px 36px}.ca-t p{grid-template-columns:minmax(0,1fr);gap:2px}
.fo2{grid-template-columns:minmax(0,1fr);gap:12px}
.bw-g{grid-template-columns:minmax(0,1fr);padding:22px 14px 14px;min-height:0}.bw-s div{display:none}.bw-b span{max-width:none}
.kb{grid-template-columns:minmax(0,1fr)}
.fn-s{gap:6px}.fn-s div{padding:10px 9px 12px}.fn-s p{font-size:12px}.fn-r{grid-template-columns:minmax(0,1fr)}.fn-r i{grid-row:auto;margin-bottom:6px}.fn-r span{grid-column:1}
.ra-r{grid-template-columns:minmax(0,1fr);gap:10px}
.vt-h{display:none}.vt-r{grid-template-columns:minmax(0,1fr);gap:6px}.vt-f{flex-direction:column;gap:4px}
.lc-g{grid-template-columns:minmax(0,1fr)}
.dh-i{padding:64px 14px 48px}.dh h1{font-size:36px}.ng-x span:nth-child(even){display:none}.ng-g{grid-template-columns:minmax(0,1fr)}.ng-g div{border-left:0;border-top:1px solid var(--dl)}.ng-g div:first-child{border-top:0}
.tw{grid-template-columns:minmax(0,1fr)}.tw-c p{font-size:21px}
.ro-g{grid-template-columns:repeat(4,minmax(0,1fr))}
}
"""

# =====================================================================================
# Calendar and quotes. Same rules: existing copy, one drawn picture and one diagram per page that no other page has.
# =====================================================================================
def hero_left(label, h1, sub, picture):
    return ('<section class="ih ih-l"><div class="w ih-i"><span class="lb">%s</span><h1>%s</h1><p class="sub">%s</p><div class="cta">%s%s</div></div><div class="ih-p"><div class="w ih-pi">%s</div></div></section>'
            % (label, ap(h1), ap(sub), BOOK, AUDITLINK, picture))


def hero_dark(label, h1, sub, picture):
    return ('<section class="dh"><div class="w dh-i"><span class="lb">%s</span><h1>%s</h1><p class="sub">%s</p><div class="cta">%s%s</div>%s</div></section>' % (label, ap(h1), ap(sub), BOOK, AUDITLINK, picture))


def ticks(label, title, items, extra=''):
    return ('<section class="ic"><div class="w ic-g"><div class="ic-t"><span class="lb">%s</span><p class="st-t">%s</p>%s</div><ul>%s</ul></div></section>'
            % (label, title, extra, ''.join('<li>%s<span>%s</span></li>' % (TICK, ap(t)) for t in items)))


def bigline(text):
    return '<section class="bl"><div class="w bl-i"><p>%s</p></div></section>' % ap(text)


def head(title, sub='Ridgeline Fence', tag=SAMPLE):
    return '<div class="rep-h"><span class="dot"></span><b>%s</b>%s<span class="tag">%s</span></div>' % (title, ('<span>%s</span>' % sub) if sub else '', tag)


def xfaq(p):
    return [(ap(q), ap(a)) for q, a in p['faq']]


# ---- /booking : a week with one estimate on it; one lead on a rail from the form to the driveway ----
_wo = lambda at, to, t: '<i class="of" data-at="%d" data-to="%d">Open<u>%s</u></i>' % (at, to, t)        # an open time being offered
_we = lambda cls='': '<i class="%s"></i>' % cls
WEEK = ('<div class="cd wk">%s<div class="wkc-g">%s</div></div>' % (head('This week', 'Estimates and jobs'), ''.join(
    '<div><b>%s</b>%s</div>' % (d, ''.join(sl)) for d, sl in [
        ('Mon', ['<i class="j">Job<u>8:00 AM</u></i>', _we(), '<i class="j">Job<u>1:00 PM</u></i>']),
        ('Tue', ['<i class="e">Estimate<u>9:00 AM</u></i>', '<i class="j">Job<u>11:00 AM</u></i>', _we()]),
        ('Wed', ['<i class="j">Job<u>8:00 AM</u></i>', _we(), '<i class="em" data-at="0" data-to="1"></i>' + _wo(1, 4, '1:00 PM') + '<i class="em" data-at="4"></i>']),
        ('Thu', ['<i class="j">Job<u>8:00 AM</u></i>', _we(),
                 '<i class="em" data-at="0" data-to="1"></i>' + _wo(1, 4, '2:00 PM') + '<i class="e on" data-at="4" data-to="6">Estimate<u>2:00 PM</u></i><i class="e on" data-at="6" data-to="7">Estimate<u>Reminder sent</u></i><i class="e on" data-at="7">Estimate<u>Confirmed</u></i>']),
        ('Fri', ['<i class="em" data-at="0" data-to="1"></i>' + _wo(1, 4, '8:00 AM') + '<i class="em" data-at="4"></i>', '<i class="j">Job<u>10:00 AM</u></i>', _we()])])))
_pb = lambda at, who, text: '<p class="hb %s" data-at="%d">%s</p>' % (who, at, text)
BKLIVE = ('<div class="lvh" data-live="9">%s<div class="ph2" aria-hidden="true"><p>Customer&rsquo;s phone</p>%s</div></div>'
          % (WEEK, _pb(0, 'c', '<b>Form sent</b>Fence estimate, 7:40 AM') + _pb(1, 'o', 'Thanks for reaching out to Ridgeline Fence. Three open times: Wed 1 PM, Thu 2 PM or Fri 8 AM.')
             + _pb(3, 'c', 'Thursday at 2 works') + _pb(4, 'o', 'Booked. Thursday at 2 PM.') + _pb(6, 'o', 'Reminder: your estimate is tomorrow at 2 PM. Reply C to confirm.') + _pb(7, 'c', 'C')))
BKCARD = ('<div class="bkw" data-in><div class="cd bkd">%s<div class="bkd-b"><p class="bkd-t">Estimate<b>Thursday, 2:00 PM</b></p>%s</div></div>'
          '<p class="bkd-r" aria-hidden="true"><time>Wed 6 PM</time><span>A reminder text the night before.</span><i></i></p></div><p class="sd-n">Example. Sample data.</p>'
          % (head('On your calendar', 'Booked 7:52 AM'), ''.join('<p><span>%s</span><b>%s</b></p>' % x for x in [
              ('Address', 'Split Rail Dr'), ('The job', 'Privacy fence, about 180 ft'), ('Picked by', 'The customer, from your open times'), ('Reminder', 'Set for Wed 6 PM')])))
RAIL = ('<ol class="rl">%s</ol>' % ''.join('<li><time>%s</time><b>%s</b></li>' % x for x in [
    ('7:40 AM', 'A form comes in'), ('7:40 AM', 'A reply goes out with three times'), ('7:52 AM', 'They pick Thursday at 2 PM'), ('Wed 6 PM', 'A reminder goes out'), ('Thu 2 PM', 'You show up')]))
# the week as the lead sees it: your jobs, the three times offered, the one they picked
_bk_busy = {0: [(8, 12), (13, 16)], 1: [(9, 10), (11, 15)], 2: [(8, 12)], 3: [(8, 12)], 4: [(10, 14)]}
_bk_open = {(2, 13), (3, 14), (4, 8)}; _bk_pick = (3, 14)
def _bk_cell(d, h):
    if (d, h) == _bk_pick: return '<i class="k" style="--k:%d">Booked</i>' % (d + h)
    if (d, h) in _bk_open: return '<i class="o" style="--k:%d">Open</i>' % (d + h)
    return '<i class="%s" style="--k:%d"></i>' % ('j' if any(a <= h < b for a, b in _bk_busy[d]) else '', d + h)
_bk_hr = lambda h: '%d %s' % (h if h <= 12 else h - 12, 'AM' if h < 12 else 'PM')
BKGRID = ('<section class="bkg"><div class="w bkg-i"><div class="bkg-t"><span class="lb">Your open times</span><p class="st-t">The week, as the lead sees it. <span>Only the times you are actually free.</span></p>'
          '<div class="bkg-s"><div><b>3</b><span>open times offered</span></div><div><b>1</b><span>picked by the customer</span></div><div><b>Thu 2 PM</b><span>on your calendar</span></div></div>'
          '<p class="bkg-k"><span><i class="j"></i>Your jobs</span><span><i class="o"></i>Offered</span><span><i class="k"></i>Booked</span><em>Example week. Sample data.</em></p></div>'
          '<div class="bkg-g" data-in aria-hidden="true"><b></b>%s%s</div></div></section>'
          % (''.join('<b>%s</b>' % d for d in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri')),
             ''.join('<u>%s</u>%s' % (_bk_hr(h), ''.join(_bk_cell(d, h) for d in range(5))) for h in range(8, 18))))
BOOKING = (inner_hero('Calendar', 'Estimates on your calendar.', 'Serious leads pick a time themselves, get reminded, and show up.', BOOK + AUDITLINK, BKLIVE)
           + statement('The problem', 'A lead who says yes still has to get on your calendar.', 'That takes a call back, a few texts about times, and a reminder nobody sends. Every extra step is a chance for them to go quiet.')
           + BKGRID
           + sx('One lead, from the form to the driveway.', '', '<div class="rlb" data-in><p class="rlb-s" aria-hidden="true"><span><b>12 minutes</b><em>from the form to a booked time</em></span></p>'
                + RAIL.replace('<ol class="rl">', '<ol class="rl rlx">') + '</div><p class="rl-k">Example. Sample data.</p>', 'wh')
           + H.split('What lands on your calendar', 'The time, the address and the job.', 'The lead picks from times you are actually free. Reminders are set the moment it books.', BKCARD)
           + ticks('What&rsquo;s included', 'A booked estimate is a job you can still win.', [
               'Leads pick from times you’re actually free.', 'Estimates booked on your calendar, with the address and what the job is.', 'The right person’s calendar, if you have a crew.',
               'A reminder text the night before.', 'No-shows get a rebooking text automatically.', 'Works with Google Calendar.'])
           + faq('Questions.', [('Can they book outside my hours?', 'No. They only see the open times you set.'), ('What if they don&rsquo;t show?', 'A rebooking text goes out with new times.'),
                                ('Does it work with my crew?', 'Each booking can land on the right person&rsquo;s calendar.')]) + CL)

# ---- /reminders : a lock screen of reminders; the four moments between booking and the knock on the door ----
p = BY['reminders']
LOCK = ('<div class="nt"><time>7:00</time><span>Thursday</span>%s<p>Example. Sample data.</p></div>' % ''.join(
    '<div><i>Ridgeline Fence</i><em>%s</em><b>%s</b></div>' % x for x in [
        ('now', 'See you today at 2 PM for your fence estimate. Reply C to confirm or R to pick a new time.'),
        ('Yesterday', 'Reminder: your estimate is tomorrow at 2 PM at your address on Split Rail Dr.'),
        ('Monday', 'You&rsquo;re booked for Thursday at 2 PM. Here is what to expect.')]))
d = p['does']
MOMENTS = ('<div class="mo4">%s</div>' % ''.join('<div class="%s"><em>%s</em><b>%s</b><span>%s</span></div>' % (c, big, ap(t), ap(x)) for (c, big), (t, x) in zip(
    [('', 'Booked'), ('', '1 day'), ('y', 'Any time'), ('g', 'Freed')], d)))
REMINDERS = (inner_hero('Calendar', ap(p['h1']), ap(p['lede']), BOOK + AUDITLINK, LOCK)
             + statement('The problem', X['reminders'][0][0], ap(X['reminders'][0][1]))
             + sx(X['reminders'][2], '', MOMENTS, 'wh')
             + H.split('What changes', 'The people on your calendar show up.', 'A reminder costs nothing.', swap(p['cmp']))
             + qcards(p['faq']) + CL)

# ---- /reminders, rebuilt: a week that confirms itself; booked to the knock on the door, measured; the black opens as a circle; a cancellation refilled ----
p = BY['reminders']
_RA = [(0, 9, 'Kim A.', 'Estimate', 'Confirmed', 'b', ''), (1, 14, 'Dana R.', 'Site visit', 'Confirmed', 'b', ''), (2, 10, 'New number', 'Estimate', 'Moved to Thu 9 AM', 'b', 'mv'),
       (3, 13, 'Maria L.', 'Estimate', 'Cancelled', 'u', 'cx'), (4, 11, 'Chris T.', 'Repair visit', 'Confirmed', 'b', '')]
RMHERO = ('<section class="rmh"><div class="w rmh-g"><div class="rmh-t"><p class="fu-lab">Reminders</p><h1>%s</h1><p class="sub">%s</p><div class="cta">%s%s</div></div>'
          '<div class="rmh-p"><div class="rmh-w"><div class="rmh-bar"><b>This week</b><span>Estimates and visits</span><em>Example business. Sample data.</em></div>'
          '<div class="rmh-cal"><div class="rmh-hd"><i></i>%s</div><div class="rmh-gr"><div class="rmh-hr">%s</div>%s'
          '<div class="rmh-ap rmh-fill" style="--d:3;--h:13"><b>Jordan P.</b><span>Estimate</span><em>Slot refilled</em></div>'
          '<div class="rmh-ap rmh-new" style="--d:3;--h:9"><b>New number</b><span>Estimate</span><em>Moved by text</em></div></div></div></div></div></div></section>'
          % (ap(p['h1']), ap(p['lede']), BOOK, AUDITLINK, ''.join('<span>%s</span>' % d for d in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri')),
             ''.join('<span style="--h:%d">%s</span>' % (h, ('%d AM' % h) if h < 12 else ('12 PM' if h == 12 else '%d PM' % (h - 12))) for h in range(8, 17)),
             ''.join('<div class="rmh-ap %s" style="--d:%d;--h:%d;--i:%d"><b>%s</b><span>%s</span><em><i>Reminder sent</i><u class="x%s">%s</u></em></div>' % (cls, d, h, k, who, what, c, st) for k, (d, h, who, what, st, c, cls) in enumerate(_RA))))
RMSTATE = ('<section class="rmst"><div class="w rmst-i"><div class="rmst-s" data-in><p>%s</p><span>%s</span></div></div></section>' % (ap(X['reminders'][0][0]), ap(X['reminders'][0][1])))
_RT = [(0, 'Booked', 'Mon 10:02 AM', 'Kim A. picks Wed 2 PM.'), (18, 'Confirmation', 'Mon 10:02 AM', 'Booked: Wed 2:00 PM, 14 Split Rail Dr. Here is what to expect.'),
       (48, 'Day before', 'Tue 2:00 PM', 'Reminder: tomorrow at 2 PM. Reply 1 to confirm, 2 to move it.'), (80, 'Morning of', 'Wed 7:00 AM', 'See you at 2 PM today.'), (100, 'Visit', 'Wed 2:00 PM', 'Someone is home.')]
_RS = [(0, 18, '4 s'), (18, 48, '28 h'), (48, 80, '17 h'), (80, 100, '7 h')]
RMTIME = ('<section class="rmt"><div class="w rmt-i"><div class="rmt-h"><div><p class="fu-lab">How it works</p><h2>%s</h2></div><p>Every appointment gets the same four touches. Nobody on your side has to remember any of them.</p></div>'
          '<div class="rmt-d" data-in=".15"><i class="rmt-ln"></i>%s%s'
          '<div class="rmt-br"><i class="rmt-drop"></i><p class="rmt-bt"><span>[If they reply 2]</span>They pick Thu 9 AM. Your calendar updates. Wed 2 PM is offered to the next person waiting.</p></div></div></div></section>'
          % (ap(X['reminders'][2]),
             ''.join('<div class="rmt-s" style="left:%.1f%%;--i:%d"><i></i><b>[%s]</b><time>%s</time><p>%s</p></div>' % (x, k, t, tm, m) for k, (x, t, tm, m) in enumerate(_RT)),
             ''.join('<div class="rmt-m" style="left:%.1f%%;width:%.1f%%;--i:%d"><span>%s</span></div>' % (a, b - a, k, t) for k, (a, b, t) in enumerate(_RS))))
RMBLACK = ('<section class="rmk" data-in><div class="rmk-bg"></div><div class="w rmk-i"><div class="rmk-h"><p class="fu-lab">What changes</p><h2>%s</h2></div>'
           '<div class="rmk-st">%s</div><p class="rmk-x">One month at an example business. Sample data.</p>'
           '<div class="rmk-sw">%s</div></div></section>'
           % (ap(X['reminders'][3]),
              ''.join('<div%s><b data-count="%d">%d</b><span>%s</span></div>' % (' class="z"' if z else '', n, n, t) for n, t, z in ((84, 'Appointments on the calendar', 0), (77, 'Confirmed by text', 0), (9, 'Moved by text, no calls', 0), (4, 'Cancelled slots refilled', 0), (0, 'Calls you made to confirm', 1))),
              ''.join('<div class="r" style="--i:%d"><s>%s</s><i></i><b>%s</b></div>' % (k, ap(a), ap(b)) for k, (a, b) in enumerate(p['cmp']))))
_RW = [('Jordan P.', 'Waiting since Mon', 'First yes', 'b'), ('Chris T.', 'Waiting since Tue', 'Too late', 'n'), ('Ana W.', 'Waiting since Tue', 'No reply', 'n')]
RMFILL = ('<section class="rmf"><div class="w rmf-i"><div class="rmf-h"><p class="fu-lab">Freed slots</p><h2>A cancellation becomes a booking.</h2>'
          '<p>When someone cancels, the slot goes straight to the people waiting for one. The first yes gets it.</p></div>'
          '<div class="rmf-d" data-in=".2"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="rmf-w" pathLength="1" d="M22 50H30"/>%s%s</svg>'
          '<div class="rmf-n a"><p>[Thu 1 PM]</p><b>Maria L. cancels</b><span>By text, two days ahead</span><i class="rmf-hz"></i></div>'
          '<div class="rmf-n b"><p>[Offered]</p><b>To 3 people waiting</b><span>Same text, same minute</span></div>%s'
          '<div class="rmf-n c"><p>[Filled]</p><b>Thu 1 PM, Jordan P.</b><span>Confirmed, on your calendar</span></div></div>'
          '</div></section>'
          % (''.join('<path class="rmf-w" style="--i:%d" pathLength="1" d="M45 50H51V%dH57"/>' % (k + 1, y) for k, y in enumerate((24, 50, 76))),
             '<path class="rmf-w b" style="--i:4" pathLength="1" d="M77 24H80.5V50H84"/>',
             ''.join('<div class="rmf-o x%s" style="top:%d%%;--i:%d"><b>%s</b><span>%s</span><em>%s</em></div>' % (c, y, k, a, b, e) for k, ((a, b, e, c), y) in enumerate(zip(_RW, (24, 50, 76))))))
RMGRID = ('<section class="rmg"><div class="w rmg-i"><div class="rmg-h"><p class="fu-lab">The details</p><h2>Set up once, around how you work.</h2></div><div class="rmg-g">'
          '<div class="rmg-c" data-in><div class="rmg-v rmg-wd"><p>Hi Kim, it&rsquo;s Ridgeline. Just a reminder we&rsquo;re out at 2 tomorrow. Reply 1 to confirm or 2 to move it.</p><span>In your wording</span></div><div class="rmg-t"><h3>Sounds like you.</h3><p>%s</p></div></div>'
          '<div class="rmg-c" data-in><div class="rmg-v rmg-qh"><div class="bar"><i class="q" style="left:0;width:33.3%%"></i><i class="q" style="left:83.3%%;width:16.7%%"></i></div><div class="lb"><span>12 AM</span><span>8 AM</span><span>Noon</span><span>8 PM</span><span>12 AM</span></div><p>[8 PM to 8 AM] Nothing goes out</p></div><div class="rmg-t"><h3>Quiet hours.</h3><p>Nobody gets a reminder at 6 in the morning.</p></div></div>'
          '<div class="rmg-c" data-in><div class="rmg-v rmg-ch"><span class="on">Text</span><span>Email</span><p>Customers just reply. No app, no link to log in to.</p></div><div class="rmg-t"><h3>Text first.</h3><p>%s</p></div></div>'
          '<div class="rmg-c" data-in><div class="rmg-v rmg-st"><p class="o">Reminder: tomorrow at 2 PM. Reply 1 to confirm.</p><p class="i">1</p><span>Confirmed. No more reminders for this visit.</span></div><div class="rmg-t"><h3>Stops when they confirm.</h3><p>One reply and the reminders for that visit end.</p></div></div>'
          '</div><p class="rmg-x">Example business. Sample data.</p></div></section>' % (ap(p['faq'][1][1]), ap(p['faq'][0][1])))
_RQ = p['faq'] + [('What if they don&rsquo;t reply?', 'You see it on your list that morning, marked unconfirmed, before you drive out.'), ('Can a customer move it without calling?', 'Yes. They pick a new time and your calendar updates.')]
RMQ = ('<section class="rmq"><div class="w rmq-g"><div class="rmq-t"><h2>Questions.</h2><p>Short answers.</p></div><div class="rmq-l">%s</div></div></section>'
       % ''.join('<details%s><summary><span>0%d</span>%s<i></i></summary><p>%s</p></details>' % (' open' if k == 0 else '', k + 1, ap(q), ap(a)) for k, (q, a) in enumerate(_RQ)))
REMINDERS = RMHERO + RMSTATE + RMTIME + RMBLACK + RMFILL + RMGRID + RMQ + CL

# ---- /dispatch : three crews on a day board with a job running long; two maps of the same stops ----
p = BY['dispatch']
def blk(a, b, cls='', t=''):
    return '<i class="%s" style="left:%.1f%%;width:%.1f%%">%s</i>' % (cls, (a - 8) / 9 * 100, (b - a) / 9 * 100, t)
GANTT = ('<div class="cd gt">%s<div class="gt-x"><span></span><div>%s</div></div>%s<div class="gt-f"><b>One job ran 45 minutes long.</b><span>Two stops moved, both customers were told, nobody made a call.</span></div></div>'
         % (head('Today', 'Three crews'), ''.join('<i>%s</i>' % t for t in ('8 AM', '11 AM', '2 PM', '5 PM')), ''.join(
             '<div class="gt-r"><b>%s</b><div>%s</div></div>' % x for x in [
                 ('Crew one', blk(8, 10.5, '', 'Fence install') + blk(11, 13, '', 'Gate') + blk(13.5, 16.5, '', 'Fence install')),
                 ('Crew two', blk(8, 11, 'l', 'Repair') + blk(11, 11.75, 'o', '') + blk(12.25, 14.25, 'm', 'Gate') + blk(14.75, 16.75, 'm', 'Estimate')),
                 ('Crew three', blk(9, 12, '', 'Fence install') + blk(12.5, 15, '', 'Repair'))])))
def route(pts, cls):
    return ('<svg viewBox="0 0 300 180" class="%s" aria-hidden="true"><path d="M%s"/>%s</svg>' % (cls, ' L'.join('%d %d' % q for q in pts), ''.join('<circle cx="%d" cy="%d" r="6"/>' % q for q in pts)))
STOPS = [(40, 140), (250, 40), (80, 50), (260, 130), (150, 30), (160, 150)]
TIDY = [(40, 140), (80, 50), (150, 30), (250, 40), (260, 130), (160, 150)]
ROUTES = ('<div class="rt"><figure>%s<figcaption><s>Crews cross town twice a day.</s></figcaption></figure><figure>%s<figcaption><b>Stops are grouped.</b> The same six stops, fewer miles between them.</figcaption></figure></div>' % (route(STOPS, 'x'), route(TIDY, 'v')))
DISPATCH = (hero_left('Calendar', p['h1'], p['lede'], GANTT)
            + statement('The problem', X['dispatch'][0][0], ap(X['dispatch'][0][1]))
            + sx('Routes that make sense.', 'Jobs are matched to crews by skill, equipment and who is already nearby.', ROUTES, 'wh')
            + dark('What changes', 'The day adjusts', 'without you making the calls.', swap(p['cmp']),
                   '<div class="fl">%s%s<div class="rn-f"><span>Sent to crews and customers at 11:02 AM.</span><em>0 calls made</em></div></div>' % (
                       '<div class="fd-h"><span class="dot"></span><b>One update</b><span>11:02 AM</span><span class="tag">%s</span></div>' % SAMPLE,
                       frows([('Crew', 'Crew two, your 12:00 moved to 12:15', 'Route updated on your phone.'), ('Cust.', 'Your gate install now starts at 12:15', 'Sorry for the wait. We&rsquo;ll text when we&rsquo;re on the way.'), ('Cust.', 'Your estimate moved to 2:45 PM', 'Reply R if that no longer works.')])))
            + qfold(p['faq']) + CL)

# ---- /job-updates : the customer's phone; the job as a tracker with four stops ----
p = BY['job-updates']
MSGS = ('<div class="ph"><div class="ph-s ms"><div class="ph-n"><b>Ridgeline Fence</b><span>Today</span></div>%s</div></div><p class="ph-k">Example. Sample data.</p>' % ''.join(
    '<time>%s</time><p>%s</p>' % x for x in [('12:58 PM', 'Your crew is on the way. They should arrive around 1:40 PM.'), ('1:31 PM', 'Running about 15 minutes behind. New arrival 1:55 PM. Sorry for the wait.'),
                                              ('4:12 PM', 'Job finished. Here are the photos of your new gate.<span><i></i><i></i></span>')]))
TRACK = ('<div class="tk2"><div class="tk2-b"><i></i></div><ol>%s</ol></div>' % ''.join('<li class="%s"><b>%s</b><span>%s</span></li>' % x for x in [
    ('on', 'On our way', 'With a realistic arrival time.'), ('on', 'Running late', 'They hear it from you first.'), ('on', 'Job started', 'The crew taps once, or sends a text.'), ('', 'Job finished', 'With photos if you take them.')]))
JOB_UPDATES = (hero_split('Calendar', p['h1'], p['lede'], 'Nobody in your office sends a text.', MSGS, 'ph-h1')
               + statement('The problem', X['job-updates'][0][0], ap(X['job-updates'][0][1]))
               + sx(X['job-updates'][2], '', TRACK, 'wh')
               + bigline(p['line'])
               + H.split('What changes', 'They know before they have to ask.', 'Fewer &ldquo;where are you&rdquo; calls, because they already know.', swap(p['cmp']))
               + faq('Questions.', xfaq(p)) + CL)

# ---- /estimates : notes on the left, a draft estimate on the right; the pipeline with one gate that is you ----
p = BY['estimates']
DRAFT = ('<div class="es"><div class="cd es-n">%s<div class="es-p"><i></i><i></i><i></i></div><p>&ldquo;180 feet of cedar privacy, six foot. Two gates. Old chain link comes out.&rdquo;</p><span>Voice note, 0:14</span></div>'
         '<div class="es-a">%s</div><div class="cd es-d">%s%s<div class="es-t"><span>Total</span><b>$6,400</b></div><div class="es-b"><em>Approve and send</em><span>Nothing goes out until you say so.</span></div></div></div>'
         % (head('From the job', '10:20 AM', 'Example'), ARROW, head('Draft estimate', '10:24 AM'), ''.join('<div class="es-r"><b>%s</b><span>%s</span></div>' % x for x in [
             ('Cedar privacy fence, 6 ft', '180 ft'), ('Walk gates', '2'), ('Remove old chain link', '180 ft'), ('Labour', 'From your price book')])))
PIPE = ('<div class="pl">%s</div>' % ''.join('<div class="%s"><b>%s</b><span>%s</span></div>' % x for x in [
    ('', ap(p['does'][1][0]), ap(p['does'][1][1])), ('', ap(p['does'][0][0]), ap(p['does'][0][1])), ('me', ap(p['does'][2][0]), ap(p['does'][2][1])), ('', ap(p['does'][3][0]), ap(p['does'][3][1]))]))
_wv = [10, 22, 34, 16, 40, 26, 12, 30, 44, 20, 14, 28, 36, 18]
_ev1 = '<div class="ev ev1"><div><i></i><i></i><i></i></div><p>%s</p></div>' % ''.join('<u style="height:%dpx"></u>' % h for h in _wv)
_ev2 = '<div class="ev ev2">%s</div>' % ''.join('<p><b>%s</b><span>%s</span><i></i></p>' % x for x in [('Cedar, 6 ft', 'per ft'), ('Walk gate', 'each'), ('Labour', 'per hour')])
_ev3 = '<div class="ev ev3"><em>Approve and send</em><u>Nothing goes out until you say so</u></div>'
d = p['does']
ES3 = ('<section class="v3 v3c"><div class="w v3-i"><p class="st-t">%s <span>%s</span></p><div class="v3-g">%s</div></div></section>'
       % (ap(X['estimates'][2]), ap(X['estimates'][3]), ''.join('<div><div class="v3-p" aria-hidden="true">%s</div><b>%s.</b><span>%s</span></div>' % (pic, ap(a), ap(b))
                                                                 for pic, (a, b) in ((_ev1, d[1]), (_ev2, d[0]), (_ev3, d[2])))))
# a pinned week: the usual way crawls along while other quotes arrive; the draft is sent the same day
_days = ['Visit', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon']
ESWEEK = ('<section class="ewk" data-sp><div class="w ewk-g"><figure class="ewk-f" aria-hidden="true"><p class="fa-k">[After the site visit]<em>Example. Sample week.</em></p>'
          '<div class="ewk-x">%s</div>'
          '<div class="ewk-t a"><b>Written up later</b><div><i></i>%s<em>Sent</em></div></div>'
          '<div class="ewk-t b"><b>Drafted from the truck</b><div><i></i><em>Sent, same day</em></div></div>'
          '<p class="ewk-n">%s</p></figure>%s</div></section>'
          % (''.join('<span>%s</span>' % x for x in _days), ''.join('<u style="--x:%d%%;--k:%d">Another quote</u>' % (x, k) for k, x in enumerate((28, 52, 76))),
             ap(X['estimates'][0][1]),
             ''.join('<div class="ewk-c c%d"><span>%s</span><h3>%s</h3></div>' % (k, ap(a), ap(b)) for k, (a, b) in enumerate(p['cmp'], 1))))
# a list that steps through one estimate; the draft beside it follows
ESWIN = ('<div class="cd esw">%s<div class="esw-r" data-sc="0"><span>Voice note, 0:14</span><p>&ldquo;180 feet of cedar privacy, six foot. Two gates. Old chain link comes out.&rdquo;</p></div>'
         '<div class="esw-r" data-sc="1">%s</div><div class="esw-r" data-sc="2"><p><b>Labour</b><span>From your price book</span></p><p class="t"><b>Total</b><span>$6,400</span></p></div>'
         '<div class="esw-r" data-sc="3"><em>Approve and send</em><span>Sent 10:31 AM</span></div></div>'
         % (head('Draft estimate', '10:24 AM'), ''.join('<p><b>%s</b><span>%s</span></p>' % x for x in [('Cedar privacy fence, 6 ft', '180 ft'), ('Walk gates', '2'), ('Remove old chain link', '180 ft')])))
ESACD = ('<section class="acd acd-r" data-live="3,3,3,3"><div class="w acd-g"><div class="acd-t"><span class="lb">One estimate</span><p class="st-t">%s</p>'
         '<div class="acd-l">%s</div></div><div class="acd-p">%s<p class="sd-n">Example. Sample data.</p></div></div></section>'
         % (ap(p['line']), ''.join('<div data-sc="%d"><b>%s</b><span>%s</span><u data-at="0"></u></div>' % x for x in [
             (0, 'You talk through the job.', 'A voice note or photos from the site.'), (1, 'The lines write themselves.', 'What you measured, laid out as an estimate.'),
             (2, 'Your prices go on.', 'From your price book, with your margins.'), (3, 'You approve it.', 'Nothing goes to a customer until you say so.')]), ESWIN))
ESTIMATES = (inner_hero('Quotes', ap(p['h1']), ap(p['lede']), BOOK + AUDITLINK, DRAFT)
             + statement('The problem', X['estimates'][0][0], ap(X['estimates'][0][1]))
             + ES3 + ESWEEK + ESACD
             + qfold(p['faq']) + CL)

# ---- /proposals : the proposal as a page; three options with one picked and a place to sign ----
p = BY['proposals']
PAPER = ('<div class="pp"><div class="pp-h"><b>Ridgeline Fence</b><span>Proposal</span></div><h3>New cedar privacy fence</h3><div class="pp-i"><i></i><i></i><i></i></div>'
         '<h4>What is included</h4><u></u><u></u><u class="s"></u><h4>What is not</h4><u class="s"></u><h4>When</h4><u class="m"></u><div class="pp-s"><span>Sign here</span><em>Accept</em></div></div><p class="ph-k">Example. Sample data.</p>')
OPTS = ('<div class="op">%s</div><div class="op-f"><span><i></i>Opened twice, last at 7:42 PM</span><span><i></i>Signed from a phone</span></div>' % ''.join(
    '<div class="%s"><em>%s</em><b>%s</b><ul>%s</ul>%s</div>' % (c, t, n, ''.join('<li>%s</li>' % q for q in li), '<span>Picked</span>' if c else '') for c, t, n, li in [
        ('', 'Good', 'Pine privacy fence', ['6 ft, dog-ear pickets', 'One walk gate', 'Old fence removed']),
        ('on', 'Better', 'Cedar privacy fence', ['6 ft, cedar pickets and rails', 'Two walk gates', 'Old fence removed']),
        ('', 'Best', 'Cedar with steel posts', ['6 ft, cedar on steel posts', 'Two walk gates, one drive gate', 'Old fence removed, stain included'])]))
PROPOSALS = (hero_split('Quotes', p['h1'], p['lede'], '', PAPER, 'hs-v')
             + statement('The problem', X['proposals'][0][0], ap(X['proposals'][0][1]))
             + sx(X['proposals'][2], 'They accept without printing anything, and you see when it is opened.', OPTS, 'wh')
             + bigline(p['line'])
             + H.split('What changes', 'The proposal does some of the selling for you.', '', swap(p['cmp']))
             + qcards(p['faq']) + CL)

# ---- /follow-up : one quote and its check-ins; the schedule on a real time scale, on dark; the list of what is still open ----
QUOTE = ('<div class="cd qt">%s<div class="qo-t"><span>New fence, 180 ft</span><b>$6,400</b></div>%s</div>' % (head('Quote', 'Sent Monday'), ''.join(
    '<div class="qo-r %s"><i></i><b>%s</b><span>%s</span></div>' % x for x in [('', 'Day 2 check-in sent', 'Wednesday'), ('', 'Day 5 check-in sent', 'Saturday'), ('y', 'Accepted', 'Saturday, 11:20 AM')])))
SCALE = ('<div class="fsc"><div class="fsc-l">%s</div><p>Stops the moment there is a yes, a no, or paid.</p></div>' % ''.join(
    '<div style="left:%s"><i></i><b>%s</b><span>%s</span></div>' % x for x in [('0%', 'Sent', 'Quote goes out'), ('14%', 'Day 2', 'First check-in'), ('30%', 'Day 5', 'Second check-in'), ('52%', 'Day 10', 'Third check-in'), ('100%', 'Monthly', 'Until they answer')]))
OPEN = ('<div class="cd oq">%s%s</div>' % (head('Open quotes', '4 open'), ''.join('<div class="oq-r"><b>%s</b><span>%s</span><em class="%s">%s</em></div>' % x for x in [
    ('Privacy fence, 180 ft', 'Sent 2 days ago', '', 'Day 2 went out'), ('Gate repair', 'Sent 6 days ago', '', 'Day 5 went out'),
    ('Vinyl fence, 120 ft', 'Sent 12 days ago', 'y', 'Asked about price. Sent to you'), ('Chain link, 300 ft', 'Sent 5 weeks ago', '', 'Monthly check-in')])))
QUOTE_L = QUOTE.replace('<div class="qo-r "><i></i><b>Day 2', '<div class="qo-r " data-hd="2"><i></i><b>Day 2').replace('<div class="qo-r "><i></i><b>Day 5', '<div class="qo-r " data-hd="4"><i></i><b>Day 5').replace('<div class="qo-r y">', '<div class="qo-r y" data-hd="6">')
FU_LIVE = ('<div class="lvh" data-live="9">%s<div class="ph2" aria-hidden="true"><p>Customer&rsquo;s phone</p>%s</div></div>'
           % (QUOTE_L, ''.join('<p class="hb %s" data-at="%d">%s</p>' % x for x in [('o', 0, 'Here is your quote from Ridgeline Fence.'), ('o', 2, 'Any questions on the quote?'), ('o', 4, 'Still happy to hold your date.'), ('c', 5, 'Let&rsquo;s do it')])))
# three small pictures, one per card, each made for this page
_fv1 = '<div class="fv fv1"><p class="hb o">Quote sent</p><div><i>Day 2</i><i>Day 5</i><i>Day 10</i><i>Monthly</i></div></div>'
_fv2 = '<div class="fv fv2"><p class="hb">Too expensive</p><div><span>A smaller option</span><span>Financing</span><span class="k">Real price talk: to you</span></div></div>'
_fv3 = '<div class="fv fv3"><p><span>Invoice</span><b>Your pay link</b></p><em>Pay now</em><u>Paid to you, not to us</u></div>'
FU3 = ('<section class="v3"><div class="w v3-i"><p class="st-t">Chased for you, on a schedule. <span>It stops the moment there is a yes, a no, or paid.</span></p><div class="v3-g">%s</div></div></section>'
       % ''.join('<div><div class="v3-p" aria-hidden="true">%s</div><b>%s</b><span>%s</span></div>' % x for x in [
           (_fv1, 'It starts on its own.', 'Send a quote with one text and the follow-up starts on its own.'),
           (_fv2, 'Price talk comes to you.', '&ldquo;Too expensive&rdquo; gets your financing or a smaller option. Real price talk comes to you.'),
           (_fv3, 'Your own pay link.', 'Customers pay through your own pay link. We never touch your money.')]))
_oq = [('Privacy fence, 180 ft', 'Sent 2 days ago', '', 'Day 2 went out'), ('Gate repair', 'Sent 6 days ago', '', 'Day 5 went out'),
       ('Vinyl fence, 120 ft', 'Sent 12 days ago', 'y', 'Asked about price. Sent to you'), ('Chain link, 300 ft', 'Sent 5 weeks ago', '', 'Monthly check-in')]
OPEN_L = ('<div class="cd oq">%s%s</div>' % (head('Open quotes', '4 open'), ''.join('<div class="oq-r" data-sc="%d"><b>%s</b><span>%s</span><em class="%s">%s</em></div>' % ((k,) + x) for k, x in enumerate(_oq))))
FUACD = ('<section class="acd" data-live="3,3,3,3"><div class="w acd-g"><div class="acd-t"><span class="lb">Every open quote</span><p class="st-t">Nothing stays open without someone checking in.</p>'
         '<div class="acd-l">%s</div></div><div class="acd-p">%s<p class="sd-n">Example. Sample data.</p></div></div></section>'
         % (''.join('<div data-sc="%d"><b>%s</b><span>%s</span><u data-at="0"></u></div>' % x for x in [
             (0, 'Two days in.', 'The first check-in goes out.'), (1, 'Five days in.', 'The second check-in goes out.'),
             (2, 'A real question.', 'They asked about price, so it comes to you.'), (3, 'Still open.', 'A check-in every month until they answer.')]), OPEN_L))
# Follow-up's own first screen: a split, one quote's life drawn as a thread that plays on a loop
_fl = [(0, 'Mon 9:12 AM', 'Quote sent', '<p class="hb">Here is your quote from Ridgeline Services.</p>', ''),
       (2, 'Wed', 'Day 2 check-in', '<p class="hb">Any questions on the quote?</p>', ''),
       (4, 'Sat', 'Day 5 check-in', '<p class="hb">Still happy to hold your date.</p>', ''),
       (6, 'Sat 11:20 AM', 'They replied', '<p class="hb c">Let&rsquo;s do it</p>', 'r'),
       (7, 'Sat 11:20 AM', 'Accepted. The check-ins stop.', '', 'k')]
FUHERO = ('<section class="fuh"><div class="w fuh-g"><div class="fuh-t"><span class="lb">Quotes</span><h1>Every quote gets chased.</h1>'
          '<p class="sub">Quotes and invoices get followed up until the customer says yes, no, or paid.</p><div class="cta">%s%s</div></div>'
          '<div class="fuh-p" data-live="10" aria-hidden="true"><div class="fuh-c"><div class="fuh-h"><span><b>Quote #1042</b><em>New install</em></span><strong>$6,400</strong></div>'
          '<ol class="fuh-l">%s</ol></div><p class="sd-n">Example business. Sample data.</p></div></div></section>'
          % (BOOK, AUDITLINK, ''.join('<li data-hd="%d" class="%s"><time>%s</time><b>%s</b>%s</li>' % (k, c, t, b, m) for k, t, b, m, c in _fl)))
# the signs, beside one thread that goes quiet
FUSIGNS = ('<section class="fus"><div class="w fus-g"><div class="fus-t"><p class="fu-lab">How you know you have it</p><ol>%s</ol></div>'
           '<div class="fus-p" aria-hidden="true"><div class="fus-c" data-in><div class="fus-h"><b>Customer B</b><span>Repair quote, $1,850</span></div>'
           '<p class="m"><time>Mon 9:12 AM</time>Here is your quote. Any questions, just reply.</p><div class="gap"><span>14 days. Nothing sent.</span></div>'
           '<p class="m i"><time>Two weeks later</time>Sorry, forgot about this one. We went with someone else.</p><p class="end">Quote closed. Not won.</p></div>'
           '<p class="sd-n">Example. Sample data.</p></div></div></section>'
           % ''.join('<li><b>%s</b></li>' % t for t in ['Quotes sent and never mentioned again', 'Customers who say they forgot', 'No list of what is still open']))
# every open quote, as a board
_fcol = [('Checking in', 'A check-in on day 2, day 5, then every month until they answer.', '', [('Privacy fence, 180 ft', 'Sent 2 days ago', 'Day 2 went out', ''), ('Gate repair', 'Sent 6 days ago', 'Day 5 went out', ''), ('Chain link, 300 ft', 'Sent 5 weeks ago', 'Monthly check-in', '')]),
         ('Needs you', 'They asked about price, so it comes to you.', 'y', [('Vinyl fence, 120 ft', 'Sent 12 days ago', 'Asked about price', 'y')]),
         ('Answered', 'A yes, a no, or paid. The check-ins stop.', 'k', [('New install', 'Sent Monday', 'Accepted, $6,400', 'k')])]
_fk = [0]
def _fcard(job, meta, chip, c):
    _fk[0] += 1
    return '<div class="fqc" style="--k:%d"><b>%s</b><span>%s</span><em class="%s">%s</em></div>' % (_fk[0], job, meta, c, chip)
FUBOARD = ('<section class="fub"><div class="w fub-i"><div class="fub-t"><p class="fu-lab">Every open quote</p><p class="st-t">Nothing stays open without someone checking in.</p></div>'
           '<div class="fub-b" data-in aria-hidden="true">%s</div><p class="sd-n">Example. Sample data.</p></div></section>'
           % ''.join('<div class="fcol %s"><p class="fch"><b>%s</b><i>%d</i></p><p class="fcn">%s</p>%s</div>' % (c, t, len(cards), n, ''.join(_fcard(*x) for x in cards)) for t, n, c, cards in _fcol))
FOLLOW_UP = (FUHERO
             + statement('The problem', 'A quote nobody chases is a job you gave away.', 'Most people don&rsquo;t say no. They get busy, mean to reply, and then book whoever checks in. Following up is easy to skip when you are on a job.')
             + FU3
             + '<section class="sx dk"><div class="w sx-i"><p class="sx-t">Every quote, followed up. <span>Days 2, 5 and 10, then monthly, until it&rsquo;s a yes or a no.</span></p>%s</div></section>' % SCALE
             + FUBOARD
             + ticks('What&rsquo;s included', 'One text from you. The rest runs.', [
                 'Send a quote with one text and the follow-up starts on its own.', '“Too expensive” gets your financing or a smaller option. Real price talk comes to you.',
                 'Invoices and payment reminders sent when the job’s done.', 'Customers pay through your own pay link. We never touch your money.',
                 'Past customers get a text when they’re due for their next job, with your open times.'])
             + ask('Open quotes, old leads, past customers.', 'One text at launch can bring them back. A one-time campaign when you go live, if your audit calls for it.', 'How the audit works', '/free-audit')
             + '<section class="cv"><div class="w cv-g"><div class="cv-t"><p class="st-t">Questions.</p></div><dl>%s</dl></div></section>' % ''.join('<dt><span>%s</span></dt><dd><span>%s</span></dd>' % x for x in [
                 ('Will it annoy my customers?', 'The check-ins are short and polite, and they stop the moment someone answers.'), ('What if they want to negotiate?', 'Real price talk comes straight to you.'),
                 ('Do you take payments?', 'No. Invoices go out with your own pay link.'), ('What counts as settled?', 'A yes, a no, or paid.')])
             + CL)

CSS_CAL = r"""
/* ============ shared by later pages ============ */
.sx.dk{background:var(--dk);color:#fff;border-top:0}.sx.dk .sx-i{border-color:var(--dl);border-bottom:1px solid var(--dl)}.sx.dk .sx-t span{color:#8f9197}
.hs-v .hs-t{order:2}.hs-v .hs-p{border-left:0;border-right:1px solid var(--ln)}
.ic-x{margin-top:clamp(32px,2.8vw,52px)}
.ph-s.ms{min-height:500px;background:#fff}
/* ============ /booking ============ */
.wkc{width:100%;max-width:600px}
.wkc-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;padding:16px}.wkc-g div{display:grid;gap:7px;align-content:start}
.wkc-g b{padding-bottom:4px;font:500 11px/1 "Geist Mono",monospace;color:var(--t3);text-align:center}
.wkc-g i{display:grid;align-content:center;gap:3px;height:66px;padding:0 10px;border-radius:9px;font-style:normal;font-size:12.5px;font-weight:560;box-shadow:inset 0 0 0 1px rgba(23,24,26,.09);background:repeating-linear-gradient(135deg,transparent 0 5px,rgba(23,24,26,.035) 5px 6px)}
.wkc-g i u{text-decoration:none;font:500 10.5px/1 "Geist Mono",monospace;opacity:.7}
.wkc-g i.j{background:#eceef2;box-shadow:none;color:var(--t2)}.wkc-g i.e{background:#e9eeff;box-shadow:none;color:#2a4ea8}.wkc-g i.on{background:var(--blue);color:#fff;box-shadow:0 14px 26px -14px rgba(38,109,240,.9)}
@media(min-width:1700px){.wkc,.qo,.pp{zoom:1.12}}
.rl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:2px solid var(--ink)}
.rl li{position:relative;padding:clamp(22px,1.8vw,34px) clamp(14px,1.2vw,22px) 0 0}
.rl li::before{content:"";position:absolute;left:0;top:-8px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px var(--ink)}.rl li:last-child::before{background:var(--blue);box-shadow:none}
.rl time{font:500 12px/1 "Geist Mono",monospace;color:var(--t3)}.rl b{display:block;margin-top:10px;max-width:11em;font-size:clamp(17px,1.2vw,23px);line-height:1.16;font-weight:540;letter-spacing:-.02em}
.rl-k{margin:clamp(28px,2.4vw,44px) 0 0;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
/* ============ /reminders ============ */
.nt{width:min(400px,100%);padding:34px 14px 18px;border-radius:38px 38px 0 0;background:linear-gradient(180deg,#1b2440,#31457e);color:#fff;text-align:center;margin-bottom:calc(-1*clamp(48px,4.4vw,84px));box-shadow:0 0 0 9px #17181a,0 40px 80px -30px rgba(30,40,110,.6)}
.nt time{display:block;font-size:64px;font-weight:300;letter-spacing:-.04em;line-height:1}.nt>span{display:block;margin:6px 0 22px;font-size:14px;opacity:.8}
.nt div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;margin-top:8px;padding:12px 14px 13px;border-radius:16px;background:rgba(255,255,255,.16);text-align:left;backdrop-filter:blur(6px)}
.nt i{font-style:normal;font-size:12px;font-weight:600}.nt em{font-style:normal;font-size:11.5px;opacity:.7}.nt b{grid-column:1/-1;font-size:13.5px;font-weight:450;line-height:1.36}
.nt div:nth-of-type(n+2){opacity:.82}.nt p{margin:16px 0 36px;font:500 10.5px/1 "Geist Mono",monospace;opacity:.6}
.mo4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid var(--ln);border-radius:16px;overflow:hidden}
.mo4 div{padding:clamp(22px,1.8vw,34px) clamp(18px,1.5vw,28px) clamp(26px,2.1vw,40px);border-left:1px solid var(--ln);background:var(--g)}.mo4 div:first-child{border-left:0}
.mo4 em{display:block;margin-bottom:clamp(28px,2.6vw,48px);font-style:normal;font-size:clamp(30px,2.6vw,50px);font-weight:560;letter-spacing:-.045em;line-height:1}
.mo4 .y em{color:var(--blue)}.mo4 .g em{color:#1c7a43}
.mo4 b{display:block;font-size:clamp(15.5px,1vw,19px);font-weight:560;letter-spacing:-.014em}.mo4 span{display:block;margin-top:6px;font-size:clamp(14px,.86vw,16px);line-height:1.36;color:var(--g2)}
/* ============ /dispatch ============ */
.gt{width:100%;overflow:hidden;text-align:left}
.gt-x,.gt-r{display:grid;grid-template-columns:clamp(96px,9vw,150px) minmax(0,1fr);align-items:center}
.gt-x div{display:flex;justify-content:space-between;padding:12px 0 10px;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}.gt-x i{font-style:normal;width:0;display:flex;justify-content:center;white-space:nowrap}.gt-x i:first-child{justify-content:flex-start}.gt-x i:last-child{justify-content:flex-end;padding-right:14px}
.gt-r{border-top:1px solid var(--line)}.gt-r b{padding:0 clamp(16px,1.5vw,28px);font-size:clamp(14px,.92vw,17px);font-weight:560;letter-spacing:-.01em}
.gt-r div{position:relative;height:clamp(64px,5vw,88px);border-left:1px solid var(--line);background:linear-gradient(90deg,var(--line) 1px,transparent 1px) 0 0/33.333% 100%}
.gt-r i{position:absolute;top:22%;bottom:22%;display:flex;align-items:center;padding:0 10px;border-radius:8px;background:#eceef2;font-style:normal;font-size:12.5px;font-weight:540;color:var(--t2);white-space:nowrap;overflow:hidden}
.gt-r i.l{background:#fff4d6;color:#a86a00;border-radius:8px 0 0 8px}.gt-r i.o{background:repeating-linear-gradient(135deg,#f0a000 0 4px,#f6c14d 4px 8px);border-radius:0 8px 8px 0;padding:0}
.gt-r i.m{background:#e9eeff;color:#2a4ea8;box-shadow:inset 0 0 0 1.5px rgba(38,109,240,.5)}
.gt-f{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 12px;padding:16px clamp(16px,1.5vw,28px) 17px;background:#101113;color:#8f9197;font-size:13px}.gt-f b{color:#fff;font-size:15px;font-weight:560}
.rt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(16px,1.8vw,32px)}
.rt figure{margin:0;padding:clamp(18px,1.6vw,30px);border-radius:16px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln)}
.rt svg{display:block;width:100%;height:auto;max-height:300px}.rt path{fill:none;stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}
.rt svg.x path{stroke:#c9cbd0;stroke-dasharray:1 7}.rt svg.x circle{fill:#8a8d93}.rt svg.v path{stroke:var(--blue)}.rt svg.v circle{fill:var(--blue)}
.rt figcaption{margin-top:14px;font-size:clamp(14.5px,.92vw,17px);line-height:1.36;color:var(--g2)}.rt figcaption s{color:var(--t3)}.rt figcaption b{color:var(--ink);font-weight:560}
.rt figure:last-child{background:#f7f9ff;box-shadow:inset 0 0 0 1px #dfe6fb}
/* ============ /job-updates ============ */
.ph-h1 .hs-p{flex-direction:column}
.ms time{display:block;margin:16px 0 6px;text-align:center;font:500 10.5px/1 "Geist Mono",monospace;color:var(--t3)}
.ms p{margin:0 34px 0 12px;padding:9px 12px;border-radius:15px 15px 15px 5px;background:#f1f2f5;font-size:13px;line-height:1.36}
.ms p span{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:8px}.ms p i{aspect-ratio:1;border-radius:8px;background:repeating-linear-gradient(135deg,#dfe2e8 0 2px,#eef0f3 2px 6px)}
.tk2-b{height:6px;border-radius:3px;background:#eceef2}.tk2-b i{display:block;width:62.5%;height:100%;border-radius:3px;background:var(--blue)}
.tk2 ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.tk2 li{position:relative;padding:clamp(24px,2vw,38px) clamp(14px,1.2vw,22px) 0 0}
.tk2 li::before{content:"";position:absolute;left:0;top:-13px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px #c9cbd0}
.tk2 li.on::before{background:var(--blue) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='m5.8 10.4 2.8 2.8 5.6-6' fill='none' stroke='%23fff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");box-shadow:none}
.tk2 b{display:block;font-size:clamp(17px,1.2vw,23px);font-weight:540;letter-spacing:-.02em}.tk2 span{display:block;margin-top:6px;max-width:15em;font-size:clamp(14px,.86vw,16px);line-height:1.36;color:var(--g2)}
.tk2 li:not(.on) b{color:var(--t3)}
/* ============ /estimates ============ */
.es{display:grid;grid-template-columns:minmax(0,.8fr) 40px minmax(0,1fr);align-items:center;gap:10px;width:min(980px,100%);text-align:left}
.es-p{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:14px 16px 0}.es-p i{aspect-ratio:1;border-radius:9px;background:repeating-linear-gradient(135deg,#eceef2 0 2px,#f7f8fa 2px 6px)}
.es-n p{margin:0;padding:14px 16px 6px;font:400 17px/1.3 Georgia,serif;letter-spacing:-.01em}.es-n>span{display:block;padding:0 16px 16px;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
.es-a{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08)}.es-a svg{width:16px;height:16px;fill:none;stroke:var(--blue);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.es-r{display:flex;justify-content:space-between;gap:16px;padding:12px 18px;border-top:1px solid var(--line);font-size:14px}.es-r:first-of-type{border-top:0}.es-r b{font-weight:540}.es-r span{color:var(--t2);white-space:nowrap}
.es-t{display:flex;justify-content:space-between;align-items:baseline;padding:14px 18px;border-top:1px solid var(--line);font-size:13px;color:var(--t2)}.es-t b{color:var(--ink);font-size:22px;font-weight:600;letter-spacing:-.03em}
.es-b{display:flex;align-items:center;gap:14px;padding:14px 18px 16px;border-radius:0 0 12px 12px;background:#f7f9ff;font-size:12.5px;color:var(--t2)}
.es-b em{display:inline-flex;align-items:center;height:36px;padding:0 14px;border-radius:9px;background:var(--blue);color:#fff;font-style:normal;font-size:13.5px;font-weight:560;white-space:nowrap}
@media(min-width:1700px){.es{zoom:1.1}}
.pl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0}
.pl div{position:relative;padding:clamp(22px,1.8vw,34px) clamp(18px,1.5vw,28px) clamp(26px,2.1vw,40px);background:var(--g);box-shadow:inset 0 0 0 1px var(--ln);margin-left:-1px;clip-path:polygon(0 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,0 100%,18px 50%)}
.pl div:first-child{clip-path:polygon(0 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,0 100%);border-radius:14px 0 0 14px}.pl div:last-child{clip-path:polygon(0 0,100% 0,100% 100%,0 100%,18px 50%);border-radius:0 14px 14px 0}
.pl div:not(:first-child){padding-left:clamp(34px,2.6vw,46px)}
.pl .me{background:var(--ink);color:#fff;box-shadow:none}.pl .me span{color:#a3a5aa}
.pl b{display:block;font-size:clamp(16px,1.05vw,20px);font-weight:560;letter-spacing:-.014em}.pl span{display:block;margin-top:6px;max-width:15em;font-size:clamp(14px,.86vw,16px);line-height:1.36;color:var(--g2)}
/* ============ /proposals ============ */
.hs-p:has(.pp){flex-direction:column}
.pp{width:340px;padding:26px 26px 22px;border-radius:6px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.06),0 2px 3px rgba(23,24,26,.05),0 40px 70px -34px rgba(30,40,110,.55);transform:rotate(-1.5deg);text-align:left}
.pp-h{display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;border-bottom:1px solid var(--line);font-size:12.5px}.pp-h b{font-weight:620}.pp-h span{font:500 10.5px/1 "Geist Mono",monospace;color:var(--t3)}
.pp h3{margin:18px 0 12px;font-size:21px;font-weight:600;letter-spacing:-.03em;line-height:1.1}.pp h4{margin:16px 0 8px;font-size:11.5px;font-weight:600;color:var(--t2)}
.pp-i{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.pp-i i{aspect-ratio:4/3;border-radius:6px;background:repeating-linear-gradient(135deg,#eceef2 0 2px,#f7f8fa 2px 6px)}
.pp u{display:block;height:6px;margin-top:6px;border-radius:3px;background:#eceef2}.pp u.s{width:62%}.pp u.m{width:38%}
.pp-s{display:flex;justify-content:space-between;align-items:flex-end;margin-top:22px;padding-top:14px;border-top:1px dashed #c9cbd0}
.pp-s span{font:italic 400 17px/1 Georgia,serif;color:var(--g3)}.pp-s em{display:inline-flex;align-items:center;height:32px;padding:0 14px;border-radius:8px;background:var(--blue);color:#fff;font-style:normal;font-size:12.5px;font-weight:560}
.op{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(12px,1.2vw,22px);align-items:stretch}
.op>div{position:relative;padding:clamp(22px,1.8vw,34px);border-radius:16px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln)}
.op>div.on{background:#fff;box-shadow:inset 0 0 0 2px var(--blue),0 30px 60px -34px rgba(30,40,110,.5)}
.op em{font:500 12px/1 "Geist Mono",monospace;font-style:normal;color:var(--t3)}.op .on em{color:var(--blue)}
.op b{display:block;margin:12px 0 clamp(16px,1.4vw,26px);font-size:clamp(19px,1.4vw,26px);font-weight:560;letter-spacing:-.024em;line-height:1.12}
.op ul{list-style:none;margin:0;padding:0}.op li{padding:11px 0;border-top:1px solid var(--ln);font-size:clamp(14px,.9vw,16.5px);color:var(--g2)}
.op>div>span{position:absolute;top:clamp(18px,1.5vw,28px);right:clamp(18px,1.5vw,28px);display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:999px;background:var(--blue);color:#fff;font-size:11.5px;font-weight:560}
.op-f{display:flex;flex-wrap:wrap;gap:10px 28px;margin-top:clamp(20px,1.8vw,32px);font-size:clamp(14px,.9vw,16.5px);color:var(--g2)}.op-f span{display:flex;align-items:center;gap:9px}.op-f i{width:8px;height:8px;border-radius:50%;background:var(--blue)}
/* ============ /follow-up ============ */
.qo{width:100%;max-width:460px}
.qo-t{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:18px 18px 16px;border-bottom:1px solid var(--line);font-size:14px;color:var(--t2)}.qo-t b{color:var(--ink);font-size:30px;font-weight:600;letter-spacing:-.035em}
.qo-r{display:grid;grid-template-columns:18px minmax(0,1fr) auto;gap:10px;align-items:center;padding:13px 18px;border-top:1px solid var(--line);font-size:14px}.qo-r:first-of-type{border-top:0}
.qo-r i{width:8px;height:8px;margin-left:4px;border-radius:50%;background:#c9cbd0}.qo-r b{font-weight:540}.qo-r span{font:500 11.5px/1 "Geist Mono",monospace;color:var(--t3)}
.qo-r.y{background:#f3faf5;border-radius:0 0 12px 12px}.qo-r.y i{background:#1c7a43}.qo-r.y b{color:#1c7a43;font-weight:600}
.fsc{padding:8px 0 0}.fsc-l{position:relative;height:clamp(120px,9vw,150px);margin-right:clamp(90px,8vw,130px);border-top:2px solid rgba(255,255,255,.22)}
.fsc-l div{position:absolute;top:-7px;white-space:nowrap}.fsc-l i{display:block;width:12px;height:12px;border-radius:50%;background:#fff}.fsc-l div:last-child i{background:#6d9bff}
.fsc-l b{display:block;margin-top:18px;font-size:clamp(17px,1.25vw,24px);font-weight:560;letter-spacing:-.02em}.fsc-l span{display:block;margin-top:5px;font-size:clamp(13px,.84vw,15.5px);color:#8f9197}
.fsc p{margin:clamp(20px,1.8vw,32px) 0 0;font:500 12px/1.4 "Geist Mono",monospace;color:#a9c4ff}
.oq{max-width:500px}.oq-r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:center;padding:12px 18px 13px;border-top:1px solid var(--line)}.oq-r:first-of-type{border-top:0}
.oq-r b{font-size:14px;font-weight:560}.oq-r span{grid-column:1;font-size:12px;color:var(--t3)}
.oq-r em{grid-row:1/3;grid-column:2;display:inline-flex;align-items:center;min-height:24px;padding:2px 9px;border-radius:6px;background:#f1f2f5;color:var(--t2);font-style:normal;font-size:11.5px;font-weight:540}.oq-r em.y{background:#fff4d6;color:#a86a00}

@media(max-width:1180px){.pl{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.pl div,.pl div:first-child,.pl div:last-child{clip-path:none;border-radius:14px;margin:0;padding-left:clamp(18px,1.5vw,28px)}
.mo4{grid-template-columns:repeat(2,minmax(0,1fr))}.mo4 div:nth-child(odd){border-left:0}.mo4 div:nth-child(n+3){border-top:1px solid var(--ln)}
.es{grid-template-columns:minmax(0,1fr)}.es-a{margin:0 auto;transform:rotate(90deg)}}
@media(max-width:860px){
.hs-v .hs-t{order:0}.hs-v .hs-p{border-right:0}
.wkc-g{gap:5px;padding:12px 10px}.wkc-g i{height:56px;padding:0 5px;font-size:10.5px}.wkc-g i u{font-size:9px}
.rl{grid-template-columns:minmax(0,1fr);border-top:0;border-left:2px solid var(--ink);margin-left:6px}.rl li{padding:0 0 26px 22px}.rl li::before{left:-8px;top:0}.rl b{max-width:none;margin-top:6px}
.nt{margin-bottom:-36px}
.mo4{grid-template-columns:minmax(0,1fr)}.mo4 div{border-left:0;border-top:1px solid var(--ln)}.mo4 div:first-child{border-top:0}.mo4 em{margin-bottom:18px}
.gt-x,.gt-r{grid-template-columns:minmax(0,1fr)}.gt-x span{display:none}.gt-x div{padding:12px 12px 10px}.gt-r b{padding:12px 12px 0}.gt-r div{border-left:0;margin-top:8px;height:56px}.gt-r i{font-size:0;padding:0}
.rt{grid-template-columns:minmax(0,1fr)}
.tk2-b{display:none}.tk2 ol{grid-template-columns:minmax(0,1fr);border-left:2px solid #eceef2;margin-left:9px}.tk2 li{padding:0 0 26px 26px}.tk2 li::before{left:-11px;top:0}
.pl{grid-template-columns:minmax(0,1fr)}
.pp{width:min(320px,100%);transform:none}
.op{grid-template-columns:minmax(0,1fr)}
.fsc-l{height:auto;margin:0 0 0 6px;border-top:0;border-left:2px solid rgba(255,255,255,.22);display:grid;gap:26px}.fsc-l div{position:relative;left:auto!important;top:auto;padding-left:22px;white-space:normal}.fsc-l i{position:absolute;left:-7px;top:4px}.fsc-l b{margin-top:0}
}
"""

# =====================================================================================
# Money and after the job.
# =====================================================================================
STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>'
def stars(n):
    return '<div class="sr5">%s%s</div>' % (STAR * n, ('<span>%s</span>' % (STAR * (5 - n))) if n < 5 else '')
def xs(slug, i):
    return ap(X[slug][i]) if isinstance(X[slug][i], str) else X[slug][i]
def problem(slug):
    return statement('The problem', ap(X[slug][0][0]), ap(X[slug][0][1]))
def numbered(items):
    return cells([(str(i + 1), ap(t), ap(x)) for i, (t, x) in enumerate(items)], 'pg-%d pg-n' % len(items))

# ---- /invoicing : the invoice and its reminders; the three reminders getting firmer; what is outstanding by age ----
p = BY['invoicing']
INVOICE = ('<div class="cd inv">%s<div class="qo-t"><span>Gate install</span><b>$1,850</b></div><div class="inv-p"><em>Pay now</em><span>Through the payment provider you already use.</span></div>%s</div>'
           % (head('Invoice', 'Sent the day the job ended'), ''.join('<div class="qo-r %s"><i></i><b>%s</b><span>%s</span></div>' % x for x in [
               ('', 'Friendly reminder sent', 'Day 3'), ('', 'Firmer reminder sent', 'Day 10'), ('y', 'Paid', 'Day 11')])))
LADDER = ('<div class="ld">%s</div>' % ''.join('<div><em>%s</em><p>%s</p></div>' % x for x in [
    ('Day 3', 'Hi, just a reminder that the invoice for your gate install is ready. You can pay from this message.'),
    ('Day 10', 'Your invoice for the gate install is now a week past due. Here is the link to settle it.'),
    ('Day 21', 'This invoice is three weeks past due. Please pay today or reply so we can sort it out.')]) + '<p class="ld-k">They stop the moment it is paid. You can stop them for one customer in one tap.</p>')
AGING = ('<div class="cd ag">%s<div class="ag-g">%s</div><div class="pk-f"><b>$14,600</b><span>waiting to be paid, in one list.</span></div></div>' % (head('Outstanding', 'By age'), ''.join(
    '<div><b>%s</b><em>%s</em>%s</div>' % (t, a, ''.join('<i style="width:%d%%"><u>%s</u></i>' % q for q in rows)) for t, a, rows in [
        ('This week', '$4,300', [(92, 'Fence install'), (54, 'Gate repair')]), ('8 to 30 days', '$6,200', [(100, 'Vinyl fence'), (62, 'Fence install'), (30, 'Repair')]), ('Over 30 days', '$4,100', [(80, 'Chain link'), (40, 'Gate')])])))
# the seven invoices behind the figure: every picture on this page is drawn from the same list
_IVX = [('Customer A', 'Full install', 2, 2450, 'b'), ('Customer B', 'Repair', 5, 1850, 'b'), ('Customer C', 'Replacement', 9, 2900, 'y'), ('Customer D', 'Full install', 16, 2100, 'y'),
        ('Customer E', 'Repair', 24, 1200, 'y'), ('Customer F', 'Large install', 34, 3300, 'r'), ('Customer G', 'Repair', 47, 800, 'r')]
_usd = lambda n: '$' + format(n, ',')
_ivrow = lambda cls: ''.join('<p style="--k:%d" class="%s"><span><i></i>%s</span><em>%s</em><u>%d days</u><b>%s</b></p>' % (k, c, who, job, dd, _usd(amt)) for k, (who, job, dd, amt, c) in enumerate(_IVX))
# a statement beside one large figure, then each invoice standing on the day it has reached
IVNUM = ('<section class="ivn"><div class="w ivn-g"><p class="st-t">%s</p><div class="ivn-n"><b data-count="14600" data-pre="$">$14,600</b><span>waiting to be paid</span><em>Example business, sample data</em></div>'
         '<div class="ivn-c" data-in aria-hidden="true"><div class="ivn-s">%s%s</div><div class="ivn-r"><i></i>%s</div></div></div></section>'
         % (ap(p['line']), ''.join('<span class="gy" style="--y:%.1f%%"><b>$%dk</b></span>' % (v / 3300 * 100, v // 1000) for v in (1000, 2000, 3000)),
            ''.join('<u class="%s" style="--x:%.2f%%;--h:%.1f%%;--k:%d"><b>%s</b><em>Day %d</em></u>' % (c, dd / 60 * 100, amt / 3300 * 100, k, _usd(amt), dd) for k, (who, job, dd, amt, c) in enumerate(_IVX)),
            ''.join('<span style="--l:%.1f%%;--w:%.1f%%;--k:%d"><b>%s</b><em>%s</em></span>' % x for x in [(0, 11.2, 0, 'This week', '$4,300'), (12.6, 37.2, 1, '8 to 30 days', '$6,200'), (50.8, 49.2, 2, 'Over 30 days', '$4,100')])))
# what is owed, by age, as three bars. They rise as you scroll, then the view goes into the oldest one and that becomes the next screen.
_ivb = [(t, a, h, [(job, amt) for who, job, dd, amt, c2 in _IVX if c2 == c], c) for t, a, h, c in (('This week', '$4,300', 69, 'b'), ('8 to 30 days', '$6,200', 100, 'y'), ('Over 30 days', '$4,100', 66, 'r'))]
IVBARS = ('<section class="ivb" data-in><div class="ivb-i"><div class="w ivb-f"><div class="ivb-t"><span class="lb">What you see</span>'
          '<p class="st-t">You get paid without being the one who asks. <span>What is outstanding, by customer and by age.</span></p>'
          '<p class="fa-k">[Outstanding, by age]<em>Example business, sample data</em></p>'
          '<div class="ivb-l" aria-hidden="true"><p class="h"><span>Customer</span><em>Job</em><u>Age</u><b>Owed</b></p>%s</div></div>'
          '<div class="ivb-c" aria-hidden="true"><span class="ivb-y" style="--y:25.2%%">$2k</span><span class="ivb-y" style="--y:50.3%%">$4k</span><span class="ivb-y" style="--y:75.5%%">$6k</span>'
          '<span class="ivb-tot">$14,600 in all</span>%s</div></div></div></section>'
          '<section class="ivc" data-in><div class="ivc-g" aria-hidden="true">%s</div><p class="ivc-s">Sent the day the job ends, <span>followed up until it is paid.</span></p></section>'
          % (_ivrow(''),
             ''.join('<div class="ivb-b %s" style="--i:%d;--h:%d%%"><em>%s</em><div>%s</div><b>%s</b></div>' % (c, k, h, a, ''.join('<i style="flex:%d">%s<u>%s</u></i>' % (amt, job, _usd(amt)) for job, amt in jobs), t)
                     for k, (t, a, h, jobs, c) in enumerate(_ivb)),
             ''.join('<span style="--x:%.2f%%"><b>%s</b>%s</span>' % ((dd + 1) / 24 * 100, w, lb) for dd, lb, w in ((0, 'Sent', 'Invoice'), (3, 'Day 3', 'Friendly reminder'), (10, 'Day 10', 'Firmer reminder'), (21, 'Day 21', 'Third reminder')))))
# the three reminders, each a little firmer, arriving in turn on a dark ground
IVLAD = ('<section class="ivl" data-live="8"><div class="w ivl-i"><div class="ivl-t"><p class="st-t">Friendly first, firmer later. <span>And never from you personally.</span></p>'
         '<p class="ivl-k">They stop the moment it is paid. You can stop them for one customer in one tap.</p>'
         '<div class="ivl-s" aria-hidden="true"><p class="h"><span>Reminders</span><em>Per customer</em></p><p><span>Customer C</span><em>On</em><i class="on"></i></p><p><span>Customer D</span><em>On</em><i class="on"></i></p>'
         '<p class="off"><span>Customer F</span><em>Stopped by you</em><i></i></p></div></div><div class="ivl-m" aria-hidden="true">'
         '<div class="ivl-d" data-in><svg viewBox="0 0 1000 150" preserveAspectRatio="none"><path class="m" pathLength="1" d="M20 36 H980"/><path class="rl" d="M20 122 H980"/>'
         + ''.join('<path class="dp" style="--k:%d" d="M%d 36 V122"/>' % (k, 20 + dd / 22 * 960) for k, dd in enumerate((3, 10, 21)))
         + '</svg>' + ''.join('<span class="n" style="--x:%.2f%%;--k:%d">%s</span>' % (2 + dd / 22 * 96, k, lb) for k, (dd, lb) in enumerate(((0, 'Sent'), (3, 'Day 3'), (10, 'Day 10'), (21, 'Day 21'))))
         + '<span class="p">Paid at any point: the reminders stop</span></div>%s<div class="ivl-p" data-hd="6"><span>Day 22</span><b>Paid</b></div></div></div></section>'
         % ''.join('<div class="ivl-r" data-hd="%d" style="--k:%d"><span>%s</span><p>%s</p></div>' % (at, k, d, t) for k, (at, d, t) in enumerate([
             (0, 'Day 3', 'Hi, just a reminder that the invoice for your job is ready. You can pay from this message.'),
             (2, 'Day 10', 'Your invoice for the job is now a week past due. Here is the link to settle it.'),
             (4, 'Day 21', 'This invoice is three weeks past due. Please pay today or reply so we can sort it out.')])))
_iv1 = '<div class="iv iv1">%s<p><b>Job finished</b><b class="k">Invoice sent</b></p></div>' % ''.join('<i class="%s">%s</i>' % ('on' if d == 'Fri' else '', d) for d in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri'))
_iv2 = '<div class="iv iv2"><p class="hb o">Your invoice is ready. You can pay from this message.</p><em>Pay now</em></div>'
_iv3 = '<div class="iv iv3">%s</div>' % ''.join('<p><span>%s</span><b>%s</b><i class="%s"></i></p>' % x for x in [('Customer A', '$2,450', 'b'), ('Customer D', '$2,100', 'y'), ('Customer F', '$3,300', 'r')])
d = p['does']
IV3 = ('<section class="v3"><div class="w v3-i"><p class="st-t">%s</p><div class="v3-g">%s</div></div></section>'
       % ('%s. <span>%s</span>' % (ap(d[1][0]), ap(d[1][1])), ''.join('<div><div class="v3-p" aria-hidden="true">%s</div><b>%s.</b><span>%s</span></div>' % (pic, ap(a), ap(b)) for pic, (a, b) in ((_iv1, d[0]), (_iv2, d[2]), (_iv3, d[3])))))
IVHERO = ('<div class="ivh"><div class="cd ivh-l" aria-hidden="true">%s%s</div>'
          '<div class="cd inv">%s<div class="qo-t"><span>Gate install</span><b>$1,850</b></div><div class="ivh-i"><p style="--k:0"><span>Labor</span><b>$1,100</b></p><p style="--k:1"><span>Materials</span><b>$750</b></p></div>'
          '<div class="inv-p"><em>Pay now</em><span>Through the payment provider you already use.</span></div>%s</div>'
          '<div class="ph2" aria-hidden="true"><p>Customer&rsquo;s phone</p>%s<p data-hd="5" class="ivh-k">Paid $1,850</p></div></div>'
          % (head('Outstanding', 'By age'), _ivrow(''), head('Invoice', 'Sent the day the job ended', ''),
             ''.join('<div data-hd="%d" class="qo-r %s"><i></i><b>%s</b><span>%s</span></div>' % x for x in [(3, '', 'Friendly reminder sent', 'Day 3'), (4, '', 'Firmer reminder sent', 'Day 10'), (5, 'y', 'Paid', 'Day 11')]),
             ''.join('<p data-hd="%d" class="hb">%s</p>' % x for x in [(1, 'Your invoice is ready. You can pay from this message.'), (3, 'Hi, just a reminder that the invoice for your job is ready.'), (4, 'Your invoice for the job is now a week past due. Here is the link to settle it.')])))
INVOICING = (hero_split('Money', p['h1'], p['lede'], '', IVHERO)
             + problem('invoicing')
             + IVNUM + IVBARS + IVLAD + IV3
             + faq('Questions.', xfaq(p)) + CL)

# ---- /bookkeeping : a paper receipt becoming a filed cost; what each job actually made ----
p = BY['bookkeeping']
RECEIPT = ('<div class="bkp"><div class="bkp-r"><b>Lumber yard</b><span>Tue 2:14 PM</span>%s<div><span>Total</span><b>$412.60</b></div></div><div class="es-a">%s</div>'
           '<div class="cd bk-f">%s%s<div class="bkp-t"><em>Ready for your bookkeeper</em></div></div></div>'
           % (''.join('<p><span>%s</span><span>%s</span></p>' % x for x in [('Cedar pickets, 6 ft', '$268.00'), ('Rails, 2x4x8', '$96.40'), ('Screws, exterior', '$48.20')]), ARROW, head('Filed', '2:15 PM'),
              ''.join('<div class="es-r"><span>%s</span><b>%s</b></div>' % x for x in [('Job', 'Privacy fence, Split Rail Dr'), ('Type', 'Materials'), ('Supplier', 'Lumber yard'), ('Amount', '$412.60')])))
PROFIT = ('<div class="cd jp">%s<div class="jp-r jp-h"><span>Job</span><span>Charged against costs</span><span>Made</span></div>%s</div>' % (head('Costs by job', 'This month'), ''.join(
    '<div class="jp-r"><b>%s</b><div><i style="width:%d%%"></i><u style="width:%d%%"></u></div><em class="%s">%s</em></div>' % x for x in [
        ('Privacy fence, 180 ft', 100, 61, '', '$2,480'), ('Gate install', 30, 16, '', '$860'), ('Chain link, 300 ft', 78, 71, 'y', '$410'), ('Repair', 12, 5, '', '$420')])))
BOOKKEEPING = (inner_hero('Money', ap(p['h1']), ap(p['lede']), BOOK + AUDITLINK, RECEIPT)
               + problem('bookkeeping')
               + sx('Job profit is a number.', 'Not a feeling.', PROFIT, 'wh')
               + numbered(p['does'])
               + H.split('What changes', 'You should know what a job made', 'before you price the next one like it.', swap(p['cmp']))
               + qfold(p['faq']) + CL)

# ---- /reviews : the ask going out as the job is marked done; two names in a search, and which one gets the call ----
ASK = ('<div class="rvw"><time>Job marked done, 4:10 PM</time><p>Thanks for choosing us today. Mind leaving a quick review? It takes a minute.</p><em>Leave a review</em>%s<span>Example. Sample data.</span></div>' % stars(5))
SEARCH = ('<div class="srx"><div class="q">%sfence company near me</div>%s<p class="srx-k"><span>Bar: number of reviews</span></p></div>' % (svg('find'), ''.join(
    '<div class="%s"><b>%s</b>%s<span>%s</span>%s<u style="--w:%d%%"></u></div>' % (c, n, stars(5), r, ('<em>%s</em>' % t) if t else '', w) for c, n, r, t, w in [
        ('on', 'The shop with the reviews', '212 reviews', 'Gets the call', 100), ('', 'Another name nearby', '31 reviews', '', 15), ('', 'Same work, nobody asked', '9 reviews', '', 4)])))
# the first screen: the headline with four small cards arriving around it, in the order they happen
_jr = lambda job, who, chips: '<div style="--k:0" class="rjr"><p><b>%s</b><span>%s</span></p><p class="c">%s</p></div>' % (job, who, chips)
RVHERO = ('<section class="rh" data-live="9"><div class="w rh-i"><span class="lb">After the job</span><h1>More five-star reviews.</h1>'
          '<p class="sub">Every finished job gets asked for a review, and your name keeps showing up where people look.</p><div class="cta">%s%s</div>'
          '<div class="rh-s" aria-hidden="true"><div class="cd rh-j"><div class="rh-wb"><i></i><i></i><i></i><b>Jobs</b><em>34 finished this month</em></div>%s</div>'
          '<div class="ph2"><p>Customer&rsquo;s phone</p><p data-hd="1" class="hb">Thanks for choosing us today. Mind leaving a quick review? It takes a minute.</p><p data-hd="2" class="rh-b">Leave a review</p>'
          '<div data-hd="3" class="rh-r">%s<span>&ldquo;Great job, really happy.&rdquo;</span></div><p data-hd="4" class="rh-k">Review posted</p></div>'
          '<div class="cd rh-w"><div class="rh-wb"><i></i><i></i><i></i><b>Your Google profile</b><em>Example business, sample data</em></div>'
          '<div class="rh-wg"><div class="rh-wn"><b>20</b><span>reviews this month</span>%s<em>3 the month before</em></div><div class="rh-wl">%s</div></div></div></div>'
          '</div></section>'
          % (BOOK, AUDITLINK,
             _jr('Full install', 'Customer A', '<u data-hd="0">Marked done, 4:10 PM</u><u data-hd="1" class="k">Review asked</u>')
             + _jr('Repair', 'Customer B', '<u>Done, 2:40 PM</u><u class="k">Review asked</u>') + _jr('Replacement', 'Customer C', '<u>Done, 11:15 AM</u><u class="s">Review left</u>')
             + _jr('Large install', 'Customer D', '<u>Done, yesterday</u><u class="s">Review left</u>'),
             stars(5), stars(5),
             ''.join('<div %s class="rw">%s<i style="--w:%d%%"></i><time>%s</time></div>' % (('data-hd="%d"' % at) if at else 'style="--k:0"', stars(5), w, t) for at, w, t in [(5, 62, 'Just now'), (0, 44, 'Today'), (0, 70, 'Today'), (0, 52, 'Yesterday')])))
# a year of reviews as two staircases: twenty a month when every job is asked, three a month when someone remembers
_ry = lambda v: 100 - (9 + v / 240 * 66)
_stair = lambda per: 'M0 %.2f ' % _ry(0) + ' '.join('V%.2f H%.3f' % (_ry(per * m), m / 12 * 100) for m in range(1, 13))
RVCURVE = ('<section class="rvc"><div class="rvc-i"><div class="w rvc-f"><div class="rvc-g rvs" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none">'
           '<path class="fa" d="%s V%.2f H0Z"/><path class="fb" d="%s V%.2f H0Z"/>%s<path class="bs" d="M0 %.2f H100"/><path class="lo2" d="%s"/><path class="hi2" d="%s"/></svg>%s%s'
           '<p class="rvs-a"><b>About 240</b><span>reviews in a year when every finished job is asked</span></p><p class="rvs-b"><b>36</b><span>when someone remembers to ask</span></p></div>'
           '<div class="rvc-t"><span class="lb">Asked every time</span><p class="st-t">Every finished job gets asked. <span>Most happy customers never leave a review because nobody asked.</span></p>'
           '<p class="rvc-n">Example business. Sample data.</p></div></div></div></section>'
           '<section class="rvd"><div class="rvd-i"><p class="rvd-s">Asked every time. <span>Not when someone remembers.</span></p><p class="rvd-c"><b>34 finished jobs in a month</b><span>Every one asked. Sample data.</span></p></div></section>'
           % (_stair(20), _ry(0), _stair(3), _ry(0),
              ''.join('<path class="vt" d="M%.3f %.2f V%.2f"/>' % (m / 12 * 100, _ry(20 * m), _ry(0)) for m in range(1, 12)), _ry(0), _stair(3), _stair(20),
              ''.join('<span class="rvs-n" style="--x:%.3f%%;--y:%.2f%%">%d</span>' % (m / 12 * 100, 100 - _ry(20 * m), 20 * m) for m in range(1, 12)),
              ''.join('<span class="rvs-m" style="--x:%.3f%%">%s</span>' % ((m + .5) / 12 * 100, t) for m, t in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()))
              ))
# after the job, in one line: five moments on a hairline, lit one after another
_rn = lambda at, tag, title, body: '<div class="rvp-n" data-hd="%d"><span>%s</span><b>%s</b>%s</div>' % (at, tag, title, body)
_rq_a = {3, 9, 17, 22, 30}; _rq_s = {3, 17, 30}; _rq_all = {k for k in range(34) if (k + 1) * 20 // 34 > k * 20 // 34}
_rq = lambda cls, title, big, note, asked, got: ('<div class="rvq %s"><p><b>%s</b></p><div class="rvq-g">%s</div><div class="rvq-f"><b>%s</b><span>%s</span></div></div>'
                                                 % (cls, title, ''.join('<i style="--k:%d" class="%s"></i>' % (k, ('a s' if k in got else 'a') if k in asked else '') for k in range(34)), big, note))
# the month twice, side by side, on the dotted ground the hand-over lands on
RVMONTH = ('<section class="rvqs"><div class="w rvqs-i"><p class="rvqs-l">One month, 34 finished jobs<em>Example business, sample data</em></p>'
           '<div class="rvqs-s"><div><b>34</b><span>jobs finished</span></div><div><b>5</b><span>asked for a review</span></div><div><b>3</b><span>reviews received</span></div><div><b>About 17</b><span>reviews missed</span></div></div>'
           '<div class="rvqs-g" data-in aria-hidden="true">%s%s</div>'
           '<p class="rvp-k" aria-hidden="true"><span><i></i>Job finished</span><span><i class="a"></i>Asked</span><span><i class="a s"></i>Review left</span></p></div></section>'
           % (_rq('', 'Asked when someone remembers', '3', 'reviews, from 5 asks', _rq_a, _rq_s), _rq('on', 'Asked every time', 'About 20', 'reviews, from 34 asks', set(range(34)), _rq_all)))
# after the job, in one line: five moments on a hairline, lit one after another, then what each part does
_rt = [('4:10 PM', 'Job marked done', 'Full install'), ('4:10 PM', 'Ask queued', 'No one had to remember'), ('4:11 PM', 'Text sent', 'A short text with a direct link, while the job is fresh'),
       ('4:26 PM', 'Review left', 'While the job is fresh'), ('On your profile', 'Where people look', 'Next to your name in search')]
RVSTEPS = ('<section class="rvt" data-live="11"><div class="rvt-i"><div class="w rvt-g"><div class="rvt-t"><span class="lb">After the job</span>'
           '<p class="st-t">Asked at the right moment, every time. <span>Not when someone remembers.</span></p><ol>%s</ol></div>'
           '<div class="rvt-p" aria-hidden="true"><div data-hd="0" class="cd rvt-a"><span>Your app</span><b>Full install, Customer A</b><p><u>Marked done, 4:10 PM</u><u data-hd="2" class="k">Review ask queued</u></p></div>'
           '<div class="ph2"><p>Customer&rsquo;s phone</p><p data-hd="4" class="hb">Mind leaving a quick review? It takes a minute.</p><p data-hd="4" class="rh-b">Leave a review</p>'
           '<div data-hd="6" class="rh-r">%s<span>&ldquo;Great job, really happy.&rdquo;</span></div></div>'
           '<div data-hd="8" class="cd rvt-b"><span>Your Google profile</span><b>New review</b>%s<em>Next to your name in search</em></div></div></div></div></section>'
           % (''.join('<li data-hd="%d"%s><time>%s</time><b>%s</b><span>%s</span></li>' % (2 * k, (' data-to="%d"' % (2 * k + 2)) if k < 4 else '', a, b, c) for k, (a, b, c) in enumerate(_rt)), stars(5), stars(5)))
RVPIPE = (RVMONTH + RVSTEPS + '<section class="rvp"><div class="w rvp-i"><div class="rvp-t">%s</div></div></section>'
          % ''.join('<div><b>%s.</b><span>%s</span></div>' % x for x in [
              ('The job gets paid', 'The moment it&rsquo;s marked done, the review ask is queued.'), ('They get asked at the right time', 'A short text with a direct link, while the job is fresh.'),
              ('Your name gets around', 'Reviews and regular posts keep you in front of people searching nearby.')]))
SEARCH_L = SEARCH.replace('<div class="q">', '<div class="q" data-sc="0">').replace('<div class="on">', '<div class="on" data-sc="2">').replace('<div class="">', '<div class="" data-sc="1">')
RVACD = ('<section class="acd" data-live="3,3,3"><div class="w acd-g"><div class="acd-t"><span class="lb">Where people look</span><p class="st-t">The shop with the reviews gets the call.</p>'
         '<div class="acd-l">%s</div></div><div class="acd-p">%s<p class="sd-n">Example. Sample data.</p></div></div></section>'
         % (''.join('<div data-sc="%d"><b>%s</b><span>%s</span><u data-at="0"></u></div>' % x for x in [
             (0, 'Someone nearby searches.', 'They need the work done and don&rsquo;t know a name yet.'), (1, 'Two names come up.', 'Same work. One of them never asked for a review.'),
             (2, 'The one with the reviews gets the call.', 'Asking in person feels awkward, so it doesn&rsquo;t happen. This asks for you.')]), SEARCH_L))
RVSG = '<section class="sg sgp"><div class="w sg-i"><p class="sg-t">How you know you have it</p><ol><li><span aria-hidden="true"><svg viewBox="0 0 296 190"><rect x="8" y="8" width="280" height="150" rx="14"/><path d="M8 45.5 H288"/><path d="M8 83.0 H288"/><path d="M8 120.5 H288"/><rect class="k" x="24" y="21.0" width="11" height="11"/><path class="g" d="M48 27.0 H150"/><path class="o" transform="translate(196 18.0) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(213 18.0) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(230 18.0) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(247 18.0) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(264 18.0) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><rect class="k" x="24" y="58.5" width="11" height="11"/><path class="g" d="M48 64.5 H122"/><path class="o" transform="translate(196 55.5) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(213 55.5) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(230 55.5) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(247 55.5) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(264 55.5) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><rect class="k" x="24" y="96.0" width="11" height="11"/><path class="g" d="M48 102.0 H164"/><path class="o" transform="translate(196 93.0) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(213 93.0) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(230 93.0) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(247 93.0) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(264 93.0) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><rect class="k" x="24" y="133.5" width="11" height="11"/><path class="g" d="M48 139.5 H110"/><path class="o" transform="translate(196 130.5) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(213 130.5) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(230 130.5) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(247 130.5) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(264 130.5) scale(0.7)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><text x="8" y="178">JOBS DONE, NO REVIEWS</text></svg></span><b>Great jobs with no review to show for them</b></li><li><span aria-hidden="true"><svg viewBox="0 0 296 190"><path d="M8 118 H288"/><rect class="k" x="14" y="113" width="10" height="10"/><rect class="k" x="38" y="113" width="10" height="10"/><rect class="k" x="62" y="113" width="10" height="10"/><rect class="k" x="86" y="113" width="10" height="10"/><rect class="k" x="110" y="113" width="10" height="10"/><rect class="k" x="134" y="113" width="10" height="10"/><rect class="k" x="158" y="113" width="10" height="10"/><rect class="k" x="182" y="113" width="10" height="10"/><rect class="k" x="206" y="113" width="10" height="10"/><rect class="k" x="230" y="113" width="10" height="10"/><rect class="k" x="254" y="113" width="10" height="10"/><rect class="k" x="278" y="113" width="10" height="10"/><path class="d" d="M91 106 V78"/><rect class="r" x="59" y="44" width="64" height="32" rx="9"/><path class="d" d="M235 106 V78"/><rect class="r" x="203" y="44" width="64" height="32" rx="9"/><text x="8" y="178">12 JOBS, 2 ASKS</text></svg></span><b>Asking only when you remember</b></li><li><span aria-hidden="true"><svg viewBox="0 0 296 190"><rect x="8" y="8" width="280" height="68" rx="12"/><path class="g" d="M24 30 H120"/><path class="f" transform="translate(170 18) scale(0.8)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="f" transform="translate(190 18) scale(0.8)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="f" transform="translate(210 18) scale(0.8)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="f" transform="translate(230 18) scale(0.8)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="f" transform="translate(250 18) scale(0.8)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="t" d="M24 56 H272"/><path class="rb" d="M24 56 H272"/><rect x="8" y="90" width="280" height="68" rx="12"/><path class="g" d="M24 112 H96"/><path class="o" transform="translate(170 100) scale(0.8)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(190 100) scale(0.8)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(210 100) scale(0.8)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(230 100) scale(0.8)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="o" transform="translate(250 100) scale(0.8)" d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/><path class="t" d="M24 138 H272"/><path class="kb" d="M24 138 H48"/><text x="8" y="178">SAME WORK, MORE STARS</text></svg></span><b>A competitor with more stars and no better work</b></li></ol></div></section>'
RVSGP = re.findall(r'<svg viewBox="0 0 296 190">.*?</svg>', RVSG)
_rq1 = '<div class="rq rq1"><p><time>4:10 PM</time><b>Job marked done</b></p><i></i><p class="k"><time>4:11 PM</time><b>Review ask sent</b></p></div>'
_rq2 = '<div class="rq rq2"><div>%s</div><p>34 of 34 finished jobs asked</p></div>' % ('<i></i>' * 34)
_rq3 = '<div class="rq rq3"><p class="hb o">Mind leaving a quick review? It takes a minute.</p><em>Leave a review</em><div><span>Your Google profile</span>%s</div></div>' % stars(5)
RV3 = ('<section class="v3"><div class="w v3-i"><p class="st-t">Every finished job gets asked for a review, <span>and your name keeps showing up where people look.</span></p><div class="v3-g">%s</div></div></section>'
       % ''.join('<div><div class="v3-p" aria-hidden="true">%s</div><b>%s</b><span>%s</span></div>' % (pic, ap(q), ap(t)) for pic, (q, t) in (
           (_rq1, ('When does the ask go out?', 'Right after the job is marked done.')), (_rq2, ('Does every customer get asked?', 'Every finished job gets a request.')),
           (_rq3, ('Where do reviews go?', 'Straight to the place you want them, usually your Google profile.')))))
REVIEWS = (RVHERO
           + statement('The problem', 'People pick the name with the reviews.', 'Your work is good and your customers are happy. But nobody asks them, so the shop down the road with more stars gets the call.')
           + RVCURVE + RVPIPE + RVACD + RV3 + CL)

# ---- /review-replies : two reviews handled two ways; the same sentence forty times against a real reply ----
p = BY['review-replies']
def review(n, text, cls, tag, reply):
    return '<div class="cd rw %s"><div class="rw-h">%s<em>%s</em></div><p>%s</p><div class="rw-r"><b>Your reply</b><p>%s</p></div></div>' % (cls, stars(n), tag, text, reply)
TWOREV = ('<div class="rw-g">%s%s</div>' % (
    review(5, '&ldquo;Crew showed up on time and the fence looks great.&rdquo;', 'g', 'Posted in 4 minutes', 'Thank you. That cedar line along the back was a fun one to build. Enjoy the yard.'),
    review(2, '&ldquo;Gate started sagging after a month.&rdquo;', 'a', 'Sent to you first', 'Draft: I&rsquo;m sorry about the gate. That should not happen in a month. I&rsquo;ll call today to set a time to fix it.')))
SAME = ('<div class="rpl"><div><h3>The same sentence under every review</h3>%s</div><div><h3>A real reply each time</h3>%s</div></div>' % (
    '<p><s>Thanks for the review.</s></p>' * 4,
    ''.join('<p>%s</p>' % t for t in ['Glad the gate is swinging right again. Thanks for having us back.', 'Thank you. Matching the old stain took a few tries and it was worth it.', 'Appreciate it. Say hello to the dog for us.'])))
REVIEW_REPLIES = (inner_hero('After the job', ap(p['h1']), ap(p['lede']), BOOK + AUDITLINK, TWOREV)
                  + problem('review-replies')
                  + sx('Replies that sound like you.', 'People read the replies as closely as the reviews.', SAME, 'wh')
                  + numbered(p['does'][1:])
                  + '<section class="cv"><div class="w cv-g"><div class="cv-t"><p class="st-t">Questions.</p></div><dl>%s</dl></div></section>' % ''.join('<dt><span>%s</span></dt><dd><span>%s</span></dd>' % (ap(q), ap(a)) for q, a in p['faq'])
                  + CL)

# ---- /win-backs : a year with a reason to write in each season; scraps turned into one clean list ----
p = BY['win-backs']
YEAR = ('<div class="cd yr">%s<div class="yr-g">%s</div></div>' % (head('Past customers', 'A year of reasons to write'), ''.join(
    '<div class="%s"><b>%s</b>%s</div>' % (('on' if t else ''), m, ('<p>%s</p>' % t) if t else '') for m, t in [
        ('Jan', ''), ('Feb', ''), ('Mar', 'Two years since the install. Time to stain.'), ('Apr', ''), ('May', 'A quote from last May that never got an answer.'), ('Jun', ''),
        ('Jul', ''), ('Aug', 'One year since the gate went in.'), ('Sep', ''), ('Oct', 'Before the ground freezes.'), ('Nov', ''), ('Dec', '')])))
CLEAN = ('<div class="cln"><div class="cln-a"><p class="a">fence job - dave?? 2023, call back</p><p class="b">719 number, wanted gate, never replied</p><p class="c">Row 41: Split Rail Dr, cedar, paid</p></div><div class="es-a">%s</div><div class="cd cln-b">%s%s</div></div>'
         % (ARROW, head('Your list', 'Cleaned up'), ''.join('<div class="oq-r"><b>%s</b><span>%s</span><em>%s</em></div>' % x for x in [
             ('Cedar fence, 2023', 'Customer, paid', 'Stain due in spring'), ('Gate quote', 'Never answered', 'One check-in'), ('Cedar fence, Split Rail Dr', 'Customer, paid', 'Anniversary of the job')])))
WIN_BACKS = (hero_left('After the job', p['h1'], p['lede'], YEAR)
             + problem('win-backs')
             + sx('Your old list, cleaned up.', 'Customers and quotes from your books, texts and spreadsheets.', CLEAN, 'wh')
             + bigline(p['line'])
             + H.split('What changes', 'People who already trust you', 'hear from you again. It stops when asked: one reply and they are off the list.', swap(p['cmp']))
             + qfold(p['faq']) + CL)

# ---- /maintenance-reminders : a job that sets its own due date; a year where repeat work fills the slow months ----
p = BY['maintenance-reminders']
DUE = ('<div class="du"><div class="cd du-j">%s<div class="du-l"><div><span>Finished</span><b>June 2025</b></div><i></i><div><span>Stain due</span><b>June 2027</b></div></div></div>'
       '<div class="du-m"><p>Your cedar fence is two years old this month, which is when it should be stained. Want us to do it?</p><div><span>Tue 9 AM</span><span class="on">Wed 2 PM</span><span>Thu 11 AM</span></div></div></div>' % head('Cedar privacy fence', 'Split Rail Dr'))
SEASON = ('<div class="cd se">%s<div class="se-g">%s</div><div class="se-k"><span><i></i>New jobs</span><span><i class="b"></i>Repeat visits</span></div></div>' % (head('A year of work', '', 'Example'), ''.join(
    '<div><div><u style="height:%d%%"></u><i style="height:%d%%"></i></div><b>%s</b></div>' % (r, n, m) for m, n, r in [
        ('J', 14, 38), ('F', 16, 36), ('M', 34, 24), ('A', 56, 12), ('M', 74, 8), ('J', 88, 4), ('J', 92, 4), ('A', 84, 6), ('S', 62, 14), ('O', 40, 26), ('N', 22, 36), ('D', 12, 40)])))
MAINT = (hero_split('After the job', p['h1'], p['lede'], '', DUE)
         + problem('maintenance-reminders')
         + sx('A steady off-season.', 'Repeat work fills the weeks new jobs do not.', SEASON, 'wh')
         + numbered(p['does'][:3])
         + bigline(p['line'])
         + faq('Questions.', xfaq(p)) + CL)

# ---- /referrals : one customer becoming a street; the ask, the pass-on, the lead and the thank-you in a row ----
p = BY['referrals']
STREET = ('<div class="stt"><div>%s</div><p>One customer, asked once, becomes a street.</p></div>' % ''.join('<i class="%s"><u>%s</u></i>' % x for x in [
    ('', ''), ('n', 'Booked in May'), ('', ''), ('on', 'Your customer'), ('n', 'Booked in April'), ('', ''), ('n', 'Estimate next week')]))
CHAINR = ('<div class="rfc">%s</div>' % ''.join('<div><em>%s</em><b>%s</b><span>%s</span>%s</div>' % x for x in [
    ('Asked at the right moment', 'They leave five stars', 'The ask goes out right after they have told you they are happy.', stars(5)),
    ('Easy to pass on', 'They forward a link', 'A link or a card they can send to a neighbor.', '<p>&ldquo;These are the fence people we used.&rdquo;</p>'),
    ('Tracked', 'The neighbor books', 'You know who sent whom. It is on the lead.', '<p class="t">Referred by your customer on Split Rail Dr</p>'),
    ('A thank-you that goes out', 'They get thanked', 'Whatever you choose to offer, sent the same day.', '<p class="g">Thank-you sent</p>')]))
REFERRALS = (inner_hero('After the job', ap(p['h1']), ap(p['lede']), BOOK + AUDITLINK, STREET)
             + problem('referrals')
             + sx('Asking happens every time,', 'at the right moment.', CHAINR, 'wh')
             + H.split('What changes', 'Most happy customers would refer you.', 'Almost none are asked.', swap(p['cmp']))
             + qcards(p['faq']) + CL)

# ---- /campaigns : a message being written to the people it fits, on a dark panel; a slow week before and after ----
p = BY['campaigns']
COMPOSE = ('<div class="fl cmp"><div class="fd-h"><span class="dot"></span><b>New message</b><span class="tag">%s</span></div><div class="cmp-t"><span>To</span><i>Had a wood fence built</i><i>Within 10 miles</i><i>2 or more years ago</i><b>64 customers</b></div>'
           '<p>We have two openings for fence staining next week. If yours is due, reply with a day that works and we&rsquo;ll hold it for you.</p><div class="rn-f"><span>Text and email. One reply to stop.</span><em>Send</em></div></div>' % SAMPLE)
def week(title, cells_, cls=''):
    return '<div class="fw %s"><h3>%s</h3><div>%s</div></div>' % (cls, title, ''.join('<i class="%s">%s</i>' % x for x in cells_))
SLOW = ('<div class="fw-g">%s%s</div>' % (
    week('Next week, before', [('j', 'Mon'), ('', 'Tue'), ('j', 'Wed'), ('', 'Thu'), ('', 'Fri')]),
    week('Next week, after one message', [('j', 'Mon'), ('n', 'Tue<u>Stain</u>'), ('j', 'Wed'), ('n', 'Thu<u>Stain</u>'), ('n', 'Fri<u>Estimate</u>')], 'v')))
CAMPAIGNS = (hero_split('After the job', p['h1'], p['lede'], '', COMPOSE, 'hs-d')
             + problem('campaigns')
             + sx('A slow week gets an offer.', 'An opening next week goes to the people most likely to take it.', SLOW, 'wh')
             + numbered([p['does'][0], p['does'][1], p['does'][3]])
             + bigline(p['line'])
             + qfold(p['faq']) + CL)

CSS_AFT = r"""
.sr5{display:flex;gap:2px}.sr5 svg{width:18px;height:18px;fill:var(--amber)}.sr5 span{display:flex;gap:2px}.sr5 span svg{fill:#dcdee3}
/* ============ /invoicing ============ */
.inv{width:100%;max-width:460px}
.inv-p{display:flex;align-items:center;gap:14px;padding:14px 18px;border-bottom:1px solid var(--line);font-size:12.5px;color:var(--t2)}.inv-p em{flex:none;display:inline-flex;align-items:center;height:36px;padding:0 16px;border-radius:9px;background:var(--ink);color:#fff;font-style:normal;font-size:13.5px;font-weight:560}
.ld{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(12px,1.2vw,22px);align-items:end}
.ld div{padding:clamp(20px,1.6vw,30px);border-radius:16px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln)}.ld div:nth-child(2){padding-top:clamp(40px,3.6vw,70px);background:#fffaf0;box-shadow:inset 0 0 0 1px #f3e2b8}.ld div:nth-child(3){padding-top:clamp(60px,5.6vw,110px);background:#fff5f5;box-shadow:inset 0 0 0 1px #f6d5d6}
.ld em{font:500 12px/1 "Geist Mono",monospace;font-style:normal;color:var(--t3)}.ld p{margin:12px 0 0;font-size:clamp(15px,1vw,19px);line-height:1.36;letter-spacing:-.01em}
.ld>.ld-k{grid-column:1/-1;margin:clamp(10px,1vw,18px) 0 0;font-size:clamp(14px,.9vw,16.5px);color:var(--g2)}
.ag{width:100%;max-width:540px}.ag-g{display:grid;gap:0}.ag-g div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 12px;padding:14px 18px 16px;border-top:1px solid var(--line)}.ag-g div:first-child{border-top:0}
.ag-g b{font-size:13.5px;font-weight:560}.ag-g em{font-style:normal;font-size:13.5px;font-weight:600}
.ag-g i{grid-column:1/-1;display:flex;align-items:center;height:26px;padding:0 9px;border-radius:6px;background:#e9eeff;font-style:normal}.ag-g u{text-decoration:none;font-size:11.5px;font-weight:540;color:#2a4ea8;white-space:nowrap}
.ag-g div:nth-child(2) i{background:#fff4d6}.ag-g div:nth-child(2) u{color:#a86a00}.ag-g div:nth-child(3) i{background:#fdeaea}.ag-g div:nth-child(3) u{color:#c23b3f}
/* ============ /bookkeeping ============ */
.bkp{display:grid;grid-template-columns:auto 40px minmax(0,440px);align-items:center;gap:22px;text-align:left}
.bkp-r{width:250px;padding:22px 20px 26px;background:#fff;font:500 12px/1.5 "Geist Mono",monospace;color:var(--t2);transform:rotate(-3deg);box-shadow:0 30px 50px -30px rgba(30,40,110,.5);clip-path:polygon(0 0,100% 0,100% calc(100% - 8px),95% 100%,90% calc(100% - 8px),85% 100%,80% calc(100% - 8px),75% 100%,70% calc(100% - 8px),65% 100%,60% calc(100% - 8px),55% 100%,50% calc(100% - 8px),45% 100%,40% calc(100% - 8px),35% 100%,30% calc(100% - 8px),25% 100%,20% calc(100% - 8px),15% 100%,10% calc(100% - 8px),5% 100%,0 calc(100% - 8px))}
.bkp-r>b{display:block;font:600 15px/1.2 Inter,sans-serif;color:var(--ink)}.bkp-r>span{display:block;margin-bottom:14px}.bkp-r p{display:flex;justify-content:space-between;gap:10px;margin:0;padding:5px 0;border-top:1px dashed #d6d8dd}
.bkp-r div{display:flex;justify-content:space-between;margin-top:8px;padding-top:10px;border-top:1.5px solid var(--ink);color:var(--ink)}.bkp-r div b{font-size:14px}
.bkp-f .es-r span{color:var(--t2)}.bkp-f .es-r b{white-space:normal;text-align:right}
.bkp-t{padding:14px 18px 16px;border-top:1px solid var(--line)}.bkp-t em{display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:6px;background:#e7f6ec;color:#1c7a43;font-style:normal;font-size:11.5px;font-weight:560}
@media(min-width:1700px){.bkp,.rw-g,.stt{zoom:1.1}}
.jp-r{display:grid;grid-template-columns:minmax(0,.5fr) minmax(0,1fr) 84px;gap:clamp(14px,1.6vw,30px);align-items:center;padding:clamp(16px,1.3vw,24px) clamp(18px,1.6vw,30px);border-top:1px solid var(--line)}
.jp-h{padding-top:12px;padding-bottom:12px;border-top:0;font:500 11.5px/1 "Geist Mono",monospace;color:var(--t3)}
.jp-r b{font-size:clamp(15px,.95vw,18px);font-weight:560;letter-spacing:-.012em}.jp-r div{position:relative;height:16px}
.jp-r div i,.jp-r div u{position:absolute;left:0;top:0;bottom:0;border-radius:8px}.jp-r div i{background:#dfe6fb}.jp-r div u{background:var(--ink)}
.jp-r em{font-style:normal;font-size:clamp(16px,1.1vw,21px);font-weight:600;letter-spacing:-.02em;text-align:right;color:#1c7a43}.jp-r em.y{color:#a86a00;background:none;padding:0}
/* ============ /reviews ============ */
.rvw{display:grid;gap:12px;justify-items:start;width:100%;max-width:400px;padding:22px;border-radius:20px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.06),0 30px 60px -30px rgba(30,40,110,.5);text-align:left}
.rvw time,.rvw>span{font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}.rvw p{margin:0;padding:11px 14px;border-radius:16px 16px 16px 5px;background:var(--blue);color:#fff;font-size:15px;line-height:1.38}
.rvw em{display:inline-flex;align-items:center;height:38px;padding:0 16px;border-radius:10px;background:var(--ink);color:#fff;font-style:normal;font-size:13.5px;font-weight:560}.rvw .sr5 svg{width:26px;height:26px}
.srx{display:grid;gap:12px}.srx .q{display:flex;align-items:center;gap:10px;height:52px;padding:0 20px;border-radius:999px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.1);font-size:16px;color:var(--t2)}
.srx .q svg{width:18px;height:18px;fill:none;stroke:var(--t3);stroke-width:1.6;stroke-linecap:round}
.srx>div:not(.q){display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:14px;align-items:center;padding:clamp(18px,1.5vw,28px) clamp(20px,1.6vw,30px);border-radius:16px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln)}
.srx b{font-size:clamp(17px,1.2vw,22px);font-weight:560;letter-spacing:-.018em}.srx>div>span{font-size:14px;color:var(--t2);white-space:nowrap}
.srx em{display:inline-flex;align-items:center;height:28px;padding:0 11px;border-radius:999px;background:var(--blue);color:#fff;font-style:normal;font-size:12.5px;font-weight:560;white-space:nowrap}
.srx>div.on{background:#fff;box-shadow:inset 0 0 0 2px var(--blue),0 30px 60px -36px rgba(30,40,110,.5)}.srx>div:not(.on):not(.q){opacity:.7}.srx>div:not(.on) b{color:var(--t2)}
/* ============ /review-replies ============ */
.rw-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;width:min(940px,100%);text-align:left}
.rw{padding:20px}.rw-h{display:flex;justify-content:space-between;align-items:center;gap:10px}.rw-h em{display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:6px;font-style:normal;font-size:11.5px;font-weight:560}
.rw.g .rw-h em{background:#e7f6ec;color:#1c7a43}.rw.a .rw-h em{background:#fff4d6;color:#a86a00}
.rw>p{margin:14px 0 16px;font:400 19px/1.3 Georgia,serif;letter-spacing:-.012em}
.rw-r{padding:14px 16px;border-radius:12px;background:#f6f7f9}.rw-r b{font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}.rw-r p{margin:8px 0 0;font-size:14px;line-height:1.42}
.rw.a .rw-r{background:#fffaf0;box-shadow:inset 0 0 0 1px #f3e2b8}
.rpl{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(20px,2.6vw,48px)}.rpl h3{margin:0 0 14px;font:500 12px/1 "Geist Mono",monospace;color:var(--t3)}
.rpl p{margin:0 0 10px;padding:14px 18px;border-radius:14px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln);font-size:clamp(15px,1vw,18.5px);line-height:1.36}.rpl s{color:var(--t3)}
.rpl div:last-child p{background:#f7f9ff;box-shadow:inset 0 0 0 1px #dfe6fb}
/* ============ /win-backs ============ */
.yr{width:100%;text-align:left;overflow:hidden}.yr-g{display:grid;grid-template-columns:repeat(12,minmax(0,1fr))}
.yr-g div{min-height:clamp(150px,12vw,210px);padding:14px 10px;border-left:1px solid var(--line)}.yr-g div:first-child{border-left:0}
.yr-g b{font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}.yr-g .on{background:#f7f9ff}.yr-g .on b{color:var(--blue)}
.yr-g p{margin:14px 0 0;padding-top:12px;border-top:2px solid var(--blue);font-size:clamp(11.5px,.8vw,14px);line-height:1.3;font-weight:520;letter-spacing:-.006em}
.cln{display:grid;grid-template-columns:minmax(0,.8fr) 40px minmax(0,1fr);gap:clamp(14px,1.6vw,28px);align-items:center}
.cln-a{display:grid;gap:12px;padding:10px}.cln-a p{margin:0;padding:14px 16px;font-size:15px;line-height:1.3;box-shadow:0 14px 28px -20px rgba(23,24,26,.5)}
.cln-a .a{background:#fff8c9;font:400 18px/1.25 Georgia,serif;font-style:italic;transform:rotate(-2deg)}.cln-a .b{background:#eceef2;border-radius:14px 14px 14px 4px;transform:rotate(1.2deg);max-width:86%}
.cln-a .c{background:#fff;font:500 12.5px/1.4 "Geist Mono",monospace;box-shadow:inset 0 0 0 1px #c9cbd0;transform:rotate(-.6deg)}
.cln-b .oq-r em{background:#e9eeff;color:#2a4ea8}
/* ============ /maintenance-reminders ============ */
.du{display:grid;gap:14px;width:100%;max-width:470px}
.du-l{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:14px;padding:22px 18px 24px}.du-l span{display:block;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}.du-l b{display:block;margin-top:8px;font-size:21px;font-weight:600;letter-spacing:-.03em}
.du-l i{height:2px;background:repeating-linear-gradient(90deg,#9fb0dd 0 6px,transparent 6px 12px)}.du-l div:last-child b{color:var(--blue)}
.du-m{margin-left:auto;max-width:400px;padding:14px;border-radius:18px 18px 5px 18px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.06),0 24px 44px -26px rgba(30,40,110,.5)}
.du-m p{margin:0 0 12px;font-size:14px;line-height:1.4}.du-m div{display:flex;gap:6px}.du-m span{display:grid;place-items:center;height:32px;padding:0 10px;border-radius:8px;box-shadow:inset 0 0 0 1px rgba(23,24,26,.12);font-size:12px;font-weight:520}.du-m span.on{background:var(--blue);color:#fff;box-shadow:none}
@media(min-width:1700px){.du,.inv,.rvw{zoom:1.12}}
.se-g{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(6px,.8vw,14px);padding:clamp(20px,2vw,36px) clamp(18px,1.6vw,30px) 10px}
.se-g>div>div{display:flex;flex-direction:column;justify-content:flex-end;gap:3px;height:clamp(180px,15vw,260px)}
.se-g i,.se-g u{display:block;border-radius:5px}.se-g i{background:#dcdee3}.se-g u{background:var(--blue)}
.se-g b{display:block;margin-top:10px;text-align:center;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
.se-k{display:flex;gap:22px;padding:10px clamp(18px,1.6vw,30px) 20px;font-size:13px;color:var(--t2)}.se-k span{display:flex;align-items:center;gap:8px}.se-k i{width:10px;height:10px;border-radius:3px;background:#dcdee3}.se-k i.b{background:var(--blue)}
/* ============ /referrals ============ */
.stt{width:min(980px,100%)}.stt div{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:clamp(8px,1.2vw,20px);align-items:end;padding:0 0 0;border-bottom:2px solid #c3cdea}
.stt i{position:relative;display:block;height:clamp(64px,7vw,104px);background:#fff;clip-path:polygon(0 38%,50% 0,100% 38%,100% 100%,0 100%);font-style:normal}
.stt i.n{background:#bcd0ff}.stt i.on{background:var(--blue);height:clamp(78px,8.4vw,124px)}
.stt u{position:absolute;left:0;right:0;bottom:10px;text-align:center;text-decoration:none;font-size:clamp(9.5px,.72vw,12px);font-weight:560;line-height:1.15;color:#1f3f8f;padding:0 4px}.stt i.on u{color:#fff}
.stt p{margin:16px 0 0;font:500 11.5px/1 "Geist Mono",monospace;color:var(--t3)}
.rfc{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(12px,1.2vw,22px)}
.rfc>div{display:flex;flex-direction:column;padding:clamp(20px,1.6vw,30px);border-radius:16px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln)}
.rfc em{font:500 11.5px/1.3 "Geist Mono",monospace;font-style:normal;color:var(--t3)}.rfc b{margin-top:12px;font-size:clamp(17px,1.2vw,23px);font-weight:560;letter-spacing:-.02em;line-height:1.14}
.rfc span{margin:8px 0 clamp(18px,1.6vw,30px);font-size:clamp(14px,.86vw,16px);line-height:1.36;color:var(--g2)}
.rfc .sr5,.rfc p{margin:auto 0 0}.rfc p{padding:10px 12px;border-radius:10px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07);font-size:13px;line-height:1.3}
.rfc p.t{background:#e9eeff;color:#2a4ea8;box-shadow:none;font-weight:540}.rfc p.g{background:#e7f6ec;color:#1c7a43;box-shadow:none;font-weight:560}
/* ============ /campaigns ============ */
.cmp{max-width:500px}.cmp-t{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:14px 18px;border-bottom:1px solid var(--dl);font-size:12.5px;color:#8f9197}
.cmp-t i{display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:999px;background:rgba(109,155,255,.16);color:#a9c4ff;font-style:normal;font-size:11.5px;font-weight:540}.cmp-t b{margin-left:auto;color:#fff;font-weight:600}
.cmp>p{margin:0;padding:18px 18px 22px;border-bottom:1px solid var(--dl);font-size:16px;line-height:1.45;color:#e4e5e7}.cmp .rn-f em{background:#fff;color:var(--ink)}
.fw-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(16px,1.8vw,32px)}
.fw{padding:clamp(20px,1.6vw,30px);border-radius:16px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln)}.fw.v{background:#f7f9ff;box-shadow:inset 0 0 0 1px #dfe6fb}
.fw h3{margin:0 0 16px;font:500 12px/1 "Geist Mono",monospace;color:var(--t3)}.fw div{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.fw i{display:grid;align-content:space-between;height:clamp(90px,8vw,130px);padding:10px;border-radius:10px;font-style:normal;font:500 11px/1 "Geist Mono",monospace;color:var(--t3);box-shadow:inset 0 0 0 1px rgba(23,24,26,.1);background:repeating-linear-gradient(135deg,transparent 0 5px,rgba(23,24,26,.035) 5px 6px)}
.fw i.j{background:#eceef2;box-shadow:none}.fw i.n{background:var(--blue);color:#cfdcff;box-shadow:none}.fw i u{text-decoration:none;font:560 13px/1.1 Inter,sans-serif;color:#fff}

@media(max-width:1180px){.rfc{grid-template-columns:repeat(2,minmax(0,1fr))}.yr-g{grid-template-columns:repeat(6,minmax(0,1fr))}.yr-g div:nth-child(7){border-left:0}.yr-g div:nth-child(n+7){border-top:1px solid var(--line)}
.bkp{grid-template-columns:minmax(0,1fr);justify-items:center}.bkp .es-a{transform:rotate(90deg)}.bkp-f{width:100%;max-width:440px}}
@media(max-width:860px){
.ld{grid-template-columns:minmax(0,1fr)}.ld div:nth-child(n){padding-top:20px}
.jp-r{grid-template-columns:minmax(0,1fr) 72px}.jp-r div{grid-column:1/-1;grid-row:2}.jp-h span:nth-child(2){display:none}
.srx>div:not(.q){grid-template-columns:minmax(0,1fr) auto}.srx .q{font-size:14px;height:46px}
.rw-g,.rpl,.fw-g{grid-template-columns:minmax(0,1fr)}
.yr-g{grid-template-columns:repeat(3,minmax(0,1fr))}.yr-g div{min-height:96px;border-top:1px solid var(--line)}.yr-g div:nth-child(3n+1){border-left:0}.yr-g div:nth-child(-n+3){border-top:0}
.cln{grid-template-columns:minmax(0,1fr)}.cln .es-a{margin:0 auto;transform:rotate(90deg)}
.se-g{gap:4px;padding:18px 12px 8px}.se-g>div>div{height:150px}
.stt u{display:none}.rfc{grid-template-columns:minmax(0,1fr)}
.fw div{gap:5px}.fw i{height:84px;padding:7px 5px}.fw i u{font-size:10.5px}
.du-l b{font-size:18px}
}
"""

# =====================================================================================
# Getting found, team and office, custom.
# =====================================================================================
# ---- /local-search : the profile as people see it; twelve weeks before and after ----
p = BY['local-search']
PROFILE = ('<div class="cd gpf"><div class="gpf-i"><i></i><i></i><i></i></div><div class="gpf-b"><b>Ridgeline Fence</b>%s<span>Fence contractor. Open now.</span>'
           '<div class="gpf-p"><em>New this week</em><p>Cedar privacy fence finished in Monument.</p></div><div class="gpf-q"><p>Do you do gate repairs?</p><p class="me">Yes. Fence and gate repairs across Monument and Colorado Springs.</p></div></div></div><p class="ph-k">Example. Sample data.</p>' % stars(5))
def weeks(marks):
    return ''.join('<i class="%s"></i>' % ('on' if m else '') for m in marks)
WEEKS = ('<div class="wst"><div><h3>A profile last updated two years ago</h3><div>%s</div></div><div class="v"><h3>A profile updated this week</h3><div>%s</div><p>Posts from real jobs, questions answered, hours and services kept right.</p></div></div>'
         % (weeks([1] + [0] * 11), weeks([1] * 12)))
LOCAL = (hero_split('Getting found', p['h1'], p['lede'], '', PROFILE, 'hs-v')
         + problem('local-search')
         + sx('A profile that is updated every week.', 'Twelve weeks, side by side.', WEEKS, 'wh')
         + numbered(p['does'])
         + bigline(p['line'])
         + faq('Questions.', xfaq(p)) + CL)

# ---- /job-photos : one photo fanning out into three posts; a gallery that is three years old against one from last week ----
p = BY['job-photos']
FAN = ('<div class="pfan"><div class="pfan-a"><i></i><span>From the crew, 4:12 PM</span></div><div class="es-a">%s</div><div class="pfan-b">%s</div></div>' % (ARROW, ''.join(
    '<div class="cd"><em>%s</em><i></i><p>%s</p></div>' % x for x in [('Google profile', 'New cedar privacy fence, finished today in Monument.'), ('Your site gallery', 'Cedar privacy fence, 180 ft. Monument.'), ('Facebook and Instagram', 'Another one done. Cedar privacy fence in Monument.')])))
GALLERY = ('<div class="gly"><div><h3>Your gallery is three years old</h3><div>%s</div></div><div class="v"><h3>Your gallery is last week</h3><div>%s</div></div></div>'
           % (''.join('<i><u>2023</u></i>' for _ in range(4)), ''.join('<i><u>%s</u></i>' % d for d in ('Mon', 'Wed', 'Thu', 'Fri'))))
JOB_PHOTOS = (inner_hero('Getting found', ap(p['h1']), ap(p['lede']), BOOK + AUDITLINK, FAN)
              + problem('job-photos')
              + sx('It posts when you finish a job.', 'Not when you remember.', GALLERY, 'wh')
              + H.split('How it runs', 'Your best marketing is work you have already done.', 'You can approve each post first, or let it run.', swap(p['cmp']))
              + qcards(p['faq']) + CL)

# ---- /hiring : seven applicants moving across a board; one applicant's answers ----
p = BY['hiring']
BOARDH = ('<div class="cd knb">%s<div class="knb-g">%s</div></div>' % (head('Applicants', 'Fence installer'), ''.join(
    '<div class="%s"><h3>%s<i>%d</i></h3>%s</div>' % (c, t, len(items), ''.join('<p>%s</p>' % q for q in items)) for c, t, items in [
        ('', 'Applied', ['Applicant 1', 'Applicant 2', 'Applicant 3', 'Applicant 4', 'Applicant 5', 'Applicant 6', 'Applicant 7']),
        ('', 'Asked your questions', ['All seven, within a minute of applying']),
        ('y', 'Fits, booked for a call', ['Applicant 2, Thu 4 PM', 'Applicant 5, Fri 7 AM']),
        ('n', 'Not a fit, told so', ['Five got a clear, polite answer'])])))
APPL = ('<div class="cd apl">%s<dl>%s</dl><p>Booked for a call Thursday at 4 PM. You talk to the ones who fit, first.</p></div>' % (head('Applicant 2', 'Applied 9:12 AM', 'A fit'), ''.join(
    '<div><dt>%s</dt><dd>%s</dd></div>' % x for x in [('Experience', '6 years, wood and vinyl'), ('Licence', 'Valid, clean record'), ('Tools', 'Own hand tools and truck'), ('Availability', 'Can start in two weeks'), ('Pay expectations', 'Inside your range')])))
HIRING = (hero_left('Team and office', p['h1'], p['lede'], BOARDH)
          + problem('hiring')
          + H.split('Your questions, asked for you', 'You call the two.', 'Not ten to find two. Everyone else hears back, including the ones who are not a fit.', APPL)
          + bigline(p['line'])
          + numbered(p['does'])
          + qfold(p['faq']) + CL)

# ---- /team-assistant : a question from the job site; your documents on a shelf, with the answer pulled from one ----
p = BY['team-assistant']
ASKS = ('<div class="tas">%s<span>Example. Sample data.</span></div>' % ''.join('<div class="%s"><p>%s</p><p class="me">%s</p><em>%s</em></div>' % x for x in [
    ('', 'What&rsquo;s the warranty on cedar posts?', 'Five years on posts and rails, two on gates.', 'From: Warranty terms, page 3'),
    ('h', 'Can we go 7 ft on a back fence in Monument?', 'I don&rsquo;t have that one. I&rsquo;ve sent it to the owner.', 'Sent to you')]))
SHELF = ('<div class="shf"><div class="shf-b">%s</div><div class="shf-a"><p>&ldquo;How do we price a double drive gate?&rdquo;</p><div><b>From your price book</b><span>Double drive gate: priced per opening, plus hardware. See the gate page for the current rates.</span></div></div></div>' % ''.join(
    '<i class="%s"><u>%s</u></i>' % x for x in [('on', 'Price book'), ('', 'Procedures'), ('', 'Warranty terms'), ('', 'Supplier list'), ('', 'Past jobs')]))
TEAM_ASSISTANT = (hero_split('Team and office', p['h1'], p['lede'], 'It says when it does not know, and sends the question to you.', ASKS)
                  + problem('team-assistant')
                  + sx('The procedures answer back.', 'Only from what you give it. It does not make up company policy.', SHELF, 'wh')
                  + bigline(p['line'])
                  + H.split('What changes', 'The crew gets answers', 'without waiting for you.', swap(p['cmp']))
                  + qfold(p['faq']) + CL)

# ---- /field-notes : a voice note becoming the job record; spoken in one language, written in another ----
p = BY['field-notes']
wave = [30, 52, 78, 44, 90, 60, 36, 72, 96, 54, 40, 66, 84, 48, 28, 58, 76, 42, 68, 88, 50, 34, 62, 80, 46, 30, 56, 70]
VOICE = ('<div class="vnt"><div class="vnt-a"><b></b><div>%s</div><time>0:58</time></div><div class="es-a">%s</div><div class="cd vnt-b">%s%s</div></div>' % (
    ''.join('<i style="height:%d%%"></i>' % h for h in wave), ARROW, head('Job record', 'Split Rail Dr'), ''.join('<div><h3>%s</h3><p>%s</p></div>' % x for x in [
        ('Notes', 'Fence line done on the north and east sides. Gate drags at the bottom and needs a rehang.'), ('Materials', 'Two posts short. One bag of concrete left over.'), ('Next steps', 'Order two posts. Come back Thursday for the gate.')])))
LANG = ('<div class="lng"><div><em>Spoken, in Spanish</em><p>&ldquo;Faltan dos postes y la puerta roza abajo. Volvemos el jueves.&rdquo;</p></div><div class="es-a">%s</div><div class="v"><em>Written, in English</em><p>Two posts short. Gate drags at the bottom. Back on Thursday.</p></div></div>' % ARROW)
FIELD_NOTES = (inner_hero('Team and office', ap(p['h1']), ap(p['lede']), BOOK + AUDITLINK, VOICE)
               + problem('field-notes')
               + sx('In English and Spanish.', 'Spoken in one, written in whichever you read.', LANG, 'wh')
               + numbered(p['does'][:3])
               + bigline(p['line'])
               + qcards(p['faq']) + CL)

# ---- /reports : the report on a phone; forty charts against the five numbers that matter ----
p = BY['reports']
REPORT_PH = ('<div class="ph"><div class="ph-s rpt"><div class="ph-n"><b>Monday report</b><span>7:00 AM</span></div>%s<p>Two things need you: a quote asking about price, and an invoice 30 days past due.</p></div></div><p class="ph-k">Example. Sample data.</p>' % ''.join(
    '<div><span>%s</span><b>%s</b></div>' % x for x in [('Leads in', '14'), ('Jobs booked', '9'), ('Quotes open', '6'), ('Money owed', '$14,600'), ('Needs you', '2')]))
FORTY = ('<div class="fty"><div>%s</div><div class="v">%s</div></div>' % (
    '<i></i>' * 40, ''.join('<p><b>%s</b>%s</p>' % x for x in [('14', 'leads in'), ('9', 'jobs booked'), ('6', 'quotes open'), ('$14,600', 'owed'), ('2', 'need you')])))
SOURCES = ('<div class="cd srcs">%s%s<div class="srcs-s"><b>What is stuck</b><p>3 quotes with no answer.</p><p>2 invoices past due.</p></div></div>' % (head('Where leads came from', 'Last week'), ''.join(
    '<div class="srcs-r"><b>%s</b><div><i style="width:%d%%"></i></div><em>%d</em></div>' % x for x in [('Google', 100, 6), ('Referrals', 67, 4), ('Facebook', 50, 3), ('Angi', 17, 1)])))
REPORTS = (hero_split('Team and office', p['h1'], p['lede'], 'Read it in two minutes.', REPORT_PH, 'ph-h1')
           + problem('reports')
           + sx('The handful that matter.', 'Not forty charts.', FORTY, 'wh')
           + H.split('What is in it', 'You see the week', 'before it becomes the month.', SOURCES)
           + bigline(p['line'])
           + faq('Questions.', xfaq(p)) + CL)

# ---- /call-review : a dark top with last week's calls, one flagged; the transcript with the moment it was lost ----
p = BY['call-review']
CALLS = ('<div class="ng crv"><div class="ng-h"><b>Last week&rsquo;s calls</b><span>%s</span></div>%s</div>' % (SAMPLE, ''.join(
    '<div class="crv-r %s"><time>%s</time><b>%s</b><span>%s</span><em>%s</em></div>' % x for x in [
        ('', 'Mon 9:14', 'New caller, privacy fence', 'Wanted a quote. Estimate booked for Wednesday.', 'Booked'),
        ('', 'Mon 2:40', 'Existing customer', 'Asked when the crew arrives. Told 1:40 PM.', 'Handled'),
        ('x', 'Tue 11:05', 'New caller, gate repair', 'Asked about financing. Was told to call back. Did not.', 'Job lost at 1:42'),
        ('', 'Wed 4:22', 'Supplier', 'Delivery moved to Friday.', 'Handled'),
        ('u', 'Thu 8:30', 'Existing customer', 'Unhappy about a late start on Tuesday.', 'Flagged for you')])))
TRANS = ('<div class="cd trx">%s%s</div>' % (head('Tue 11:05, gate repair', '3 min 10 sec'), ''.join('<p class="%s"><time>%s</time><i>%s</i><span>%s</span></p>' % x for x in [
    ('', '1:20', 'Caller', 'How much would it be to fix a sagging gate?'), ('', '1:28', 'Office', 'It depends, somebody would have to come look at it.'),
    ('x', '1:42', 'Caller', 'Do you do financing or payment plans?'), ('x', '1:47', 'Office', 'I&rsquo;m not sure, you&rsquo;d have to call back and ask the owner.'), ('', '1:55', 'Caller', 'Okay. I&rsquo;ll think about it.')])))
PATTERN = ('<div class="cd ptn">%s<p><b>&ldquo;Do you do financing?&rdquo;</b>Asked on 11 calls this month. 7 of those callers did not book.</p></div>' % head('A pattern', 'This month'))
CALL_REVIEW = (hero_dark('Team and office', p['h1'], p['lede'], CALLS)
               + problem('call-review')
               + sx(X['call-review'][2], '', TRANS, 'wh')
               + H.split('Across a month', 'You fix the pattern,', 'not just the call. The question that keeps costing you work.', PATTERN)
               + numbered([p['does'][0], p['does'][1], p['does'][3]])
               + qfold(p['faq']) + CL)

# ---- /custom-agents : an agent's log on a dark panel, stopped where it needs you; what it may do and what it asks first ----
p = BY['custom-agents']
LOG = ('<div class="fl">%s%s<div class="rn-f"><span>Stopped at the step you marked for approval.</span><em>Waiting for you</em></div></div>' % (
    '<div class="fd-h"><span class="dot"></span><b>Materials order</b><span>Split Rail Dr</span><span class="tag">%s</span></div>' % SAMPLE,
    frows([('7:02', 'Read the job record', '180 ft of cedar privacy, two gates.'), ('7:02', 'Checked the supplier price list', 'Three items changed price since last order.'),
           ('7:03', 'Wrote the order', 'Pickets, rails, posts, concrete, two gate kits.'), ('7:03', 'Asked before sending', 'Orders over your limit need a yes from you.')])))
LIMITS = ('<div class="lmt"><div><h3>Does on its own</h3>%s</div><div class="a"><h3>Asks you first</h3>%s</div></div>' % (
    ''.join('<p>%s</p>' % t for t in ['Reads and writes', 'Looks things up', 'Fills in forms', 'Uses the tools you connect']), ''.join('<p>%s</p>' % t for t in ['Spending money', 'Sending anything you have marked for approval'])))
CUSTOM_AGENTS = (hero_split('Custom', p['h1'], p['lede'], '', LOG, 'hs-d')
                 + problem('custom-agents')
                 + sx(X['custom-agents'][2], 'Every step is logged in your app.', LIMITS, 'wh')
                 + bigline(p['line'])
                 + H.split('What changes', 'It runs.', 'You check what it did.', swap(p['cmp']))
                 + qcards(p['faq']) + CL)

# ---- /integrations : the tools around one inbox; one lead passing through four of them ----
HUB = ('<div class="hub">%s</div>' % ''.join('<div class="%s">%s</div>' % x for x in [
    ('', 'Google Calendar'), ('', 'Jobber'), ('', 'QuickBooks Online'), ('', 'Your website form'), ('me', '<b>One inbox</b><span>One thread per customer</span>'), ('', 'Angi, Thumbtack, Google and Yelp'),
    ('', 'Missed calls'), ('', 'Your own pay link'), ('', 'Zapier and Make')]))
def group(title, sub, items):
    return ('<section class="itg"><div class="w itg-g"><div class="itg-t"><p class="st-t">%s <span>%s</span></p></div><dl>%s</dl></div></section>' % (title, sub, ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % (ap(a), ap(b)) for a, b in items)))
PASS = ('<ol class="rl rl4">%s</ol>' % ''.join('<li><time>%s</time><b>%s</b></li>' % x for x in [
    ('A call, a text, your website form, Angi, Thumbtack or a Google ad', 'It comes in from anywhere'), ('Answered in seconds, one thread per customer', 'It lands in one inbox'),
    ('Google Calendar, and Jobber if you use it', 'The estimate goes on your calendar'), ('Invoices and payments land in QuickBooks, on the right customer', 'The money shows up in your books')]))
INTEGRATIONS = (inner_hero('Custom', 'Keep the tools you already use.', 'Cinder plugs into your calendar, your books and the places your leads come from, so nothing gets copied over by hand.', BOOK + AUDITLINK, HUB)
                + sx('One lead, start to finish.', 'Nothing gets copied over by hand.', PASS, 'wh')
                + group('Connected both ways.', 'You approve it once. After that, everything lands where it belongs.', [
                    ('Google Calendar', 'Leads only see times you’re actually free, and every booked estimate lands on your calendar with the address and the job.'),
                    ('Jobber', 'Every estimate we book shows up in Jobber as a request on that customer’s record. Nobody retypes a booking.'),
                    ('QuickBooks Online', 'Every invoice you send and every payment you record lands in your books, on the right customer.')])
                + group('Every lead source, one inbox.', 'Wherever a lead comes from, it gets a reply in seconds and shows up in the same place.', [
                    ('Your website form', 'WordPress, Wix, Squarespace, Webflow, Google Forms and the rest. Form fills come straight in.'),
                    ('Angi, Thumbtack, Google and Yelp', 'Forward the lead emails once. Each lead is read, saved and answered for you.'),
                    ('Google Ads lead forms', 'Ad leads go straight to the inbox instead of sitting in a spreadsheet.'),
                    ('Missed calls', 'A missed call on your business number gets a text back right away, from that same number.'),
                    ('Zapier and Make', 'Anything else you use can send leads in too.')])
                + group('Get paid your way.', 'We never hold your money.', [('Your own pay link', 'Square, Stripe, PayPal or your own site. Invoices and deposits go out with the link you already use.')])
                + group('Moving over is the easy part.', 'Bring your customers, jobs and history with you. Duplicates are merged, and every merge is shown so you can undo it.', [
                    ('Jobber and QuickBooks', 'Pulled in directly, photos included.'), ('Housecall Pro and ServiceTitan', 'From their standard exports.'),
                    ('Any spreadsheet', 'Customers, payments and service plans.'), ('Your phone’s contacts', 'Customers without an email still come in.')])
                + qcards([('Do I have to stop using Jobber?', 'No. Cinder can run beside it or replace it. The audit shows which makes sense for you.'), ('Who connects everything?', 'We do, during setup. You approve each connection once.'),
                          ('Don’t see a tool you use?', 'Ask on your audit call. If it can send an email or a form, it can almost always send leads in.')]) + CL)

# ---- /custom-builds : a blank scope sheet being filled in; the four steps from audit to running ----
p = BY['custom-builds']
SCOPE = ('<div class="scp"><div class="scp-a"><span>Tell us the job</span><p>&ldquo;Every Friday I spend three hours matching supplier bills to jobs.&rdquo;</p></div><div class="cd scp-b">%s%s</div></div>' % (head('Scope', 'Written with you', 'Example'), ''.join(
    '<div><h3>%s</h3><p>%s</p></div>' % x for x in [('What it does', 'Reads each supplier bill and files it against the right job.'), ('What it will not do', 'Pay anything. Anything unclear comes to you.'), ('What you get', 'A timeline and a cost, before anything is built.')])))
CUSTOM_BUILDS = (hero_left('Custom', p['h1'], p['lede'], SCOPE)
                 + problem('custom-builds')
                 + numbered(p['does'])
                 + fq('We&rsquo;re trying to take apart your business, find what needs to be fixed, and then implement systems that fix it.')
                 + H.split('What changes', 'The list on this site is where we started,', 'not where we stop.', swap(p['cmp']))
                 + qfold(p['faq']) + CL)

CSS_TEAM = r"""
/* ============ /local-search ============ */
.hs-p:has(.gpf){flex-direction:column}
.gpf{width:100%;max-width:420px;overflow:hidden;text-align:left}.gpf-i{display:grid;grid-template-columns:2fr 1fr 1fr;gap:3px;height:120px}.gpf-i i{background:repeating-linear-gradient(135deg,#e4e7ee 0 2px,#f1f3f7 2px 6px)}
.gpf-b{display:grid;gap:8px;padding:18px}.gpf-b>b{font-size:21px;font-weight:600;letter-spacing:-.03em}.gpf-b>span{font-size:13px;color:var(--t2)}
.gpf-p{margin-top:6px;padding:12px 14px;border-radius:12px;background:#f7f9ff;box-shadow:inset 0 0 0 1px #dfe6fb}.gpf-p em{font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:var(--blue)}.gpf-p p{margin:6px 0 0;font-size:13.5px;font-weight:520}
.gpf-q{display:grid;gap:6px;font-size:13px;line-height:1.36}.gpf-q p{margin:0;width:fit-content;max-width:88%;padding:8px 12px;border-radius:13px 13px 13px 4px;background:#f1f2f5}.gpf-q p.me{margin-left:auto;border-radius:13px 13px 4px 13px;background:var(--blue);color:#fff}
@media(min-width:1700px){.gpf,.tas,.pfan,.vnt,.hub,.knb{zoom:1.1}}
.wst{display:grid;gap:clamp(12px,1.2vw,22px)}.wst>div{padding:clamp(20px,1.6vw,30px);border-radius:16px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln)}.wst>.v{background:#f7f9ff;box-shadow:inset 0 0 0 1px #dfe6fb}
.wst h3,.gly h3{margin:0 0 16px;font:500 12px/1 "Geist Mono",monospace;color:var(--t3)}.wst>div>div{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(4px,.6vw,10px)}
.wst i{height:clamp(40px,4.4vw,72px);border-radius:8px;box-shadow:inset 0 0 0 1px rgba(23,24,26,.1);background:repeating-linear-gradient(135deg,transparent 0 5px,rgba(23,24,26,.035) 5px 6px)}.wst i.on{background:#c9cbd0;box-shadow:none}.wst .v i.on{background:var(--blue)}
.wst p{margin:16px 0 0;font-size:clamp(14.5px,.92vw,17px);color:var(--g2)}
/* ============ /job-photos ============ */
.pfan{display:grid;grid-template-columns:auto 40px minmax(0,1fr);align-items:center;gap:20px;width:min(980px,100%);text-align:left}
.pfan-a{width:230px;padding:10px 10px 14px;background:#fff;box-shadow:0 30px 50px -28px rgba(30,40,110,.5);transform:rotate(-3deg)}.pfan-a i,.pfan-b i{display:block;aspect-ratio:4/3;background:repeating-linear-gradient(135deg,#dfe3ec 0 2px,#eef1f6 2px 7px)}
.pfan-a span{display:block;margin-top:10px;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
.pfan-b{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.pfan-b>div{padding:12px;overflow:hidden}.pfan-b em{display:block;margin-bottom:10px;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:var(--t3)}
.pfan-b i{border-radius:8px}.pfan-b p{margin:10px 0 2px;font-size:13px;line-height:1.36;font-weight:500}
.gly{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(16px,1.8vw,32px)}.gly>div{padding:clamp(20px,1.6vw,30px);border-radius:16px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln)}
.gly>div>div{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.gly i{position:relative;aspect-ratio:1;border-radius:10px;background:repeating-linear-gradient(135deg,#e4e6ea 0 2px,#f1f2f4 2px 7px);filter:grayscale(1)}
.gly u{position:absolute;left:8px;bottom:8px;padding:3px 6px;border-radius:5px;background:rgba(255,255,255,.9);text-decoration:none;font:500 10.5px/1 "Geist Mono",monospace;color:var(--t2)}
.gly .v{background:#f7f9ff;box-shadow:inset 0 0 0 1px #dfe6fb}.gly .v i{filter:none;background:repeating-linear-gradient(135deg,#cfdcff 0 2px,#e6ecff 2px 7px)}.gly .v u{color:var(--blue)}
/* ============ /hiring ============ */
.knb{width:100%;text-align:left;overflow:hidden}.knb-g{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:10px;padding:14px;align-items:start}
.knb-g>div{padding:12px;border-radius:12px;background:#f6f7f9;display:grid;gap:6px}.knb h3{display:flex;justify-content:space-between;margin:0 0 6px;font-size:12.5px;font-weight:600}.knb h3 i{font:500 11px/1.4 "Geist Mono",monospace;font-style:normal;color:var(--t3)}
.knb p{margin:0;padding:9px 11px;border-radius:8px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.06);font-size:12.5px;font-weight:520;line-height:1.3}
.knb .y{background:#eef3ff}.knb .y p{background:var(--blue);color:#fff;box-shadow:none}.knb .n p{color:var(--t2)}
.apl{width:100%;max-width:500px}.apl dl{margin:0;padding:6px 18px}.apl dl div{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1fr);gap:12px;padding:12px 0;border-top:1px solid var(--line);font-size:14px}.apl dl div:first-child{border-top:0}
.apl dt{color:var(--t2)}.apl dd{margin:0;font-weight:540}.apl>p{margin:0;padding:15px 18px 17px;border-radius:0 0 12px 12px;background:#f7f9ff;font-size:13.5px;line-height:1.4}.apl .tag{color:var(--blue)}
/* ============ /team-assistant ============ */
.tas{display:grid;gap:12px;width:100%;max-width:470px}.tas>span{font:500 11px/1 "Geist Mono",monospace;color:var(--t3);text-align:center;margin-top:6px}
.tas>div{display:grid;gap:8px;padding:16px 16px 14px;border-radius:16px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.06),0 24px 44px -28px rgba(30,40,110,.5);font-size:14.5px;line-height:1.38}
.tas p{margin:0;width:fit-content;max-width:86%;padding:9px 13px;border-radius:14px 14px 14px 5px;background:#eceef2}.tas p.me{margin-left:auto;border-radius:14px 14px 5px 14px;background:var(--blue);color:#fff}
.tas em{justify-self:end;display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;background:#e9eeff;color:#2a4ea8;font-style:normal;font-size:11.5px;font-weight:560}.tas .h p.me{background:var(--ink)}.tas .h em{background:#fff4d6;color:#a86a00}
.shf{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(24px,3.4vw,64px);align-items:end}
.shf-b{display:flex;align-items:flex-end;gap:8px;height:clamp(220px,19vw,320px);padding:0 14px;border-bottom:6px solid #d9dce3}
.shf-b i{flex:1;display:flex;align-items:flex-end;justify-content:center;border-radius:6px 6px 0 0;background:#e4e6eb;height:82%}.shf-b i:nth-child(2){height:96%;background:#d6d9e0}.shf-b i:nth-child(3){height:70%}.shf-b i:nth-child(4){height:88%;background:#d6d9e0}.shf-b i:nth-child(5){height:76%}
.shf-b i.on{background:var(--blue);height:100%;transform:translateY(-14px)}.shf-b u{writing-mode:vertical-rl;transform:rotate(180deg);padding:16px 0;text-decoration:none;font-style:normal;font-size:clamp(12px,.9vw,15px);font-weight:560;color:var(--t2);white-space:nowrap}.shf-b i.on u{color:#fff}
.shf-a p{margin:0 0 14px;font:400 clamp(21px,1.7vw,32px)/1.2 Georgia,serif;letter-spacing:-.014em}.shf-a div{padding:clamp(16px,1.4vw,26px);border-radius:14px;background:#f7f9ff;box-shadow:inset 0 0 0 1px #dfe6fb}
.shf-a b{display:block;font:500 12px/1 "Geist Mono",monospace;color:var(--blue)}.shf-a span{display:block;margin-top:10px;font-size:clamp(15px,1vw,18.5px);line-height:1.4}
/* ============ /field-notes ============ */
.vnt{display:grid;grid-template-columns:minmax(0,.8fr) 40px minmax(0,1fr);gap:18px;align-items:center;width:min(980px,100%);text-align:left}
.vnt-a{display:flex;align-items:center;gap:12px;height:72px;padding:0 18px;border-radius:999px;background:#17181a}.vnt-a b{flex:none;width:36px;height:36px;border-radius:50%;background:var(--red);box-shadow:0 0 0 5px rgba(229,72,77,.25)}
.vnt-a div{flex:1;display:flex;align-items:center;gap:3px;height:40px}.vnt-a i{flex:1;border-radius:2px;background:#fff;opacity:.85}.vnt-a time{font:500 12px/1 "Geist Mono",monospace;color:#a3a5aa}
.vnt-b>div:not(.rep-h){padding:14px 18px;border-top:1px solid var(--line)}.vnt-b>div:nth-child(2){border-top:0}.vnt-b h3{margin:0 0 6px;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}.vnt-b p{margin:0;font-size:14px;line-height:1.42}
.lng{display:grid;grid-template-columns:minmax(0,1fr) 40px minmax(0,1fr);gap:clamp(14px,1.6vw,28px);align-items:center}
.lng>div:not(.es-a){padding:clamp(22px,1.8vw,34px);border-radius:16px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln)}.lng>.v{background:#f7f9ff!important;box-shadow:inset 0 0 0 1px #dfe6fb!important}
.lng em{font:500 12px/1 "Geist Mono",monospace;font-style:normal;color:var(--t3)}.lng p{margin:14px 0 0;font:400 clamp(21px,1.7vw,32px)/1.22 Georgia,serif;letter-spacing:-.014em}.lng .v p{font:500 clamp(19px,1.5vw,28px)/1.2 Inter,sans-serif;letter-spacing:-.024em}
/* ============ /reports ============ */
.rpt>div:not(.ph-n){display:flex;justify-content:space-between;align-items:baseline;margin:0 16px;padding:13px 0;border-bottom:1px solid var(--line);font-size:12.5px;color:var(--t2)}.rpt>div b{font-size:22px;font-weight:600;letter-spacing:-.035em;color:var(--ink)}
.rpt>p{margin:14px 16px 0;padding:11px 12px;border-radius:10px;background:#fff4d6;color:#7a4d00;font-size:12px;line-height:1.36}
.fty{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(20px,2.6vw,48px);align-items:center}
.fty>div:first-child{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;opacity:.75}.fty i{aspect-ratio:4/3;border-radius:6px;background:linear-gradient(180deg,transparent 55%,#dcdee3 55%) ,#f1f2f5;box-shadow:inset 0 0 0 1px rgba(23,24,26,.06)}
.fty i:nth-child(3n){background:linear-gradient(180deg,transparent 30%,#dcdee3 30%),#f1f2f5}.fty i:nth-child(4n+1){background:linear-gradient(180deg,transparent 70%,#dcdee3 70%),#f1f2f5}
.fty .v{display:grid;gap:0}.fty p{display:flex;align-items:baseline;gap:14px;margin:0;padding:clamp(10px,.9vw,16px) 0;border-top:1px solid var(--ln);font-size:clamp(15px,1vw,19px);color:var(--g2)}.fty p:first-child{border-top:0}
.fty p b{min-width:3.4em;font-size:clamp(28px,2.5vw,48px);font-weight:560;letter-spacing:-.045em;line-height:1;color:var(--ink)}
.srcs{width:100%;max-width:520px}.srcs-r{display:grid;grid-template-columns:90px minmax(0,1fr) 24px;gap:12px;align-items:center;padding:12px 18px;border-top:1px solid var(--line);font-size:13.5px}.srcs-r:first-of-type{border-top:0}
.srcs-r b{font-weight:540}.srcs-r div{height:12px;border-radius:6px;background:#f1f2f5}.srcs-r i{display:block;height:100%;border-radius:6px;background:var(--blue)}.srcs-r em{font-style:normal;font-weight:600;text-align:right}
.srcs-s{padding:14px 18px 16px;border-top:1px solid var(--line);background:#fffaf0;border-radius:0 0 12px 12px}.srcs-s b{font:500 11px/1 "Geist Mono",monospace;color:#a86a00}.srcs-s p{margin:8px 0 0;font-size:13.5px}
/* ============ /call-review ============ */
.crv-r{display:grid;grid-template-columns:86px minmax(0,.7fr) minmax(0,1.3fr) auto;gap:14px;align-items:center;padding:clamp(13px,1.1vw,19px) 18px;border-top:1px solid var(--dl);font-size:14px}.crv-r:nth-child(2){border-top:0}
.crv-r time{font:500 11.5px/1 "Geist Mono",monospace;color:#7f8187}.crv-r b{font-weight:560;color:#fff}.crv-r span{color:#a3a5aa}
.crv-r em{display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:6px;background:rgba(255,255,255,.08);color:#b9bbc0;font-style:normal;font-size:11.5px;font-weight:540;white-space:nowrap}
.crv-r.x{background:rgba(229,72,77,.1)}.crv-r.x em{background:var(--red);color:#fff}.crv-r.u em{background:var(--amber);color:#3d2a00}
.trx p{display:grid;grid-template-columns:44px 64px minmax(0,1fr);gap:12px;margin:0;padding:clamp(13px,1.1vw,19px) clamp(18px,1.6vw,30px);border-top:1px solid var(--line);font-size:clamp(15px,1vw,18.5px);line-height:1.38}.trx p:first-of-type{border-top:0}
.trx time,.trx i{font:500 11.5px/1.7 "Geist Mono",monospace;font-style:normal;color:var(--t3)}.trx p.x{background:#fff5f5;box-shadow:inset 3px 0 0 var(--red)}.trx p.x time{color:var(--red)}
.ptn{width:100%;max-width:480px}.ptn p{margin:0;padding:18px;font-size:14.5px;line-height:1.45;color:var(--g2)}.ptn p b{display:block;margin-bottom:10px;font:400 24px/1.2 Georgia,serif;color:var(--ink)}
/* ============ /custom-agents ============ */
.lmt{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,.7fr);gap:0;border-radius:18px;overflow:hidden;box-shadow:inset 0 0 0 1px var(--ln)}
.lmt>div{padding:clamp(24px,2.2vw,42px);background:#f7f9ff}.lmt>.a{background:#fffaf0;border-left:2px dashed #e7c877}
.lmt h3{margin:0 0 18px;font:500 12px/1 "Geist Mono",monospace;color:var(--t3)}.lmt p{display:inline-flex;margin:0 8px 8px 0;padding:10px 14px;border-radius:999px;background:#fff;box-shadow:0 0 0 1px rgba(38,109,240,.25);font-size:clamp(15px,1vw,18.5px);font-weight:520;letter-spacing:-.01em}
.lmt .a p{box-shadow:0 0 0 1px #e7c877;color:#7a4d00}
/* ============ /integrations ============ */
.hub{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;width:min(820px,100%)}
.hub div{display:grid;place-items:center;min-height:84px;padding:12px 14px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.06),0 18px 34px -24px rgba(30,40,110,.4);font-size:14.5px;font-weight:560;letter-spacing:-.01em;text-align:center;line-height:1.25}
.hub .me{background:var(--ink);color:#fff;box-shadow:0 0 0 6px rgba(38,109,240,.18),0 30px 50px -24px rgba(30,40,110,.6)}.hub .me b{font-size:18px;font-weight:600}.hub .me span{font-size:12px;color:#a3a5aa;font-weight:450}
.rl4{grid-template-columns:repeat(4,minmax(0,1fr))}.rl4 time{display:block;font:450 clamp(14px,.86vw,16px)/1.36 Inter,sans-serif;color:var(--g2);max-width:17em}.rl4 li{display:flex;flex-direction:column-reverse;justify-content:flex-end;gap:8px}.rl4 b{margin-top:0}
.itg{border-top:1px solid var(--ln)}.itg-g{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.itg-t{padding:clamp(64px,5.4vw,104px) var(--pad)}.itg-t .st-t{margin:0;max-width:13em;font-size:clamp(25px,1.8vw,34px)}
.itg dl{margin:0;padding:clamp(48px,4vw,76px) var(--pad);border-left:1px solid var(--ln);background:#fff}.itg dl div{padding:clamp(14px,1.2vw,22px) 0;border-top:1px solid var(--ln)}.itg dl div:first-child{border-top:0}
.itg dt{font-size:clamp(16px,1.05vw,20px);font-weight:560;letter-spacing:-.014em}.itg dd{margin:5px 0 0;max-width:36em;font-size:clamp(14.5px,.9vw,16.5px);line-height:1.42;color:var(--g2)}
/* ============ /custom-builds ============ */
.scp{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(16px,2vw,36px);align-items:center;width:100%;text-align:left}
.scp-a{padding:clamp(22px,2vw,38px);border-radius:16px;border:1.5px dashed rgba(38,109,240,.5);background:rgba(255,255,255,.5)}.scp-a span{font:500 12px/1 "Geist Mono",monospace;color:var(--blue)}
.scp-a p{margin:14px 0 0;font:400 clamp(21px,1.8vw,34px)/1.2 Georgia,serif;letter-spacing:-.014em}
.scp-b>div:not(.rep-h){padding:16px 18px;border-top:1px solid var(--line)}.scp-b>div:nth-child(2){border-top:0}.scp-b h3{margin:0 0 6px;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}.scp-b p{margin:0;font-size:clamp(14.5px,.95vw,17px);line-height:1.4}

@media(max-width:1180px){.knb-g{grid-template-columns:1fr 1fr}.pfan{grid-template-columns:minmax(0,1fr);justify-items:center}.pfan .es-a,.vnt .es-a{transform:rotate(90deg);margin:0 auto}.vnt{grid-template-columns:minmax(0,1fr)}
.crv-r{grid-template-columns:86px minmax(0,1fr) auto}.crv-r span{grid-column:2/-1;grid-row:2}}
@media(max-width:860px){
.wst>div>div{grid-template-columns:repeat(6,minmax(0,1fr))}
.pfan-b{grid-template-columns:minmax(0,1fr);width:100%}.gly,.shf,.fty,.lng,.lmt,.scp{grid-template-columns:minmax(0,1fr)}.lng .es-a{transform:rotate(90deg);margin:0 auto}
.knb-g{grid-template-columns:minmax(0,1fr)}
.shf-b{height:200px}.lmt>.a{border-left:0;border-top:2px dashed #e7c877}
.fty>div:first-child{grid-template-columns:repeat(10,minmax(0,1fr));gap:4px}
.crv-r{grid-template-columns:minmax(0,1fr) auto;gap:6px 10px}.crv-r time{grid-column:1/-1}.crv-r span{grid-column:1/-1;grid-row:auto}
.trx p{grid-template-columns:40px minmax(0,1fr)}.trx i{display:none}
.hub{gap:8px}.hub div{min-height:70px;font-size:12px;padding:8px}.hub .me b{font-size:14px}
.rl4 li{flex-direction:column}
.itg-g{grid-template-columns:minmax(0,1fr)}.itg-t{padding:56px var(--pad) 8px}.itg dl{border-left:0;background:none;padding:16px var(--pad) 48px}
}
"""

# =====================================================================================
# The rest of the site. Text for the legal pages, the questions and the site check is read from design/mock/legacy (the old pages, saved before they were replaced), so nothing is retyped.
# =====================================================================================
LEG = pathlib.Path(ROOT) / 'design/mock/legacy'
def legacy(name):
    t = (LEG / (name + '.html')).read_text()
    return t[t.index('<main'):t.index('</main>')]
def slug(t):
    return re.sub(r'[^a-z0-9]+', '-', re.sub(r'<[^>]+>|&[a-z]+;', '', t).lower()).strip('-')

# ---- /privacy and /terms : the text exactly as it was, with a contents list beside it ----
def legal(name):
    m = legacy(name); art = m[m.index('<article'):m.index('</article>')]; art = art[art.index('>') + 1:]
    title = re.search(r'<h1>(.*?)</h1>', art).group(1); date = re.search(r'<p class="legal-date">(.*?)</p>', art).group(1)
    body = re.sub(r'<h1>.*?</h1>|<p class="legal-date">.*?</p>', '', art)
    heads = re.findall(r'<h2>(.*?)</h2>', body)
    body = re.sub(r'<h2>(.*?)</h2>', lambda k: '<h2 id="%s">%s</h2>' % (slug(k.group(1)), k.group(1)), body)
    return ('<section class="lgl"><div class="w lgl-g"><aside><span class="lb">%s</span><h1>%s</h1><ol>%s</ol></aside><article>%s</article></div></section>'
            % (date, title, ''.join('<li><a href="#%s">%s</a></li>' % (slug(h), h) for h in heads), body)) + CL

# ---- /questions : every question, grouped, with the group list following you down the page ----
qm = legacy('questions')
QGROUPS = [(h, re.findall(r'<summary>(.*?)</summary><p>(.*?)</p>', blk, re.S)) for h, blk in re.findall(r'<section class="faq"><div class="wrap"><h2[^>]*>(.*?)</h2><div>(.*?)</div></div></section>', qm, re.S)]
assert sum(len(q) for _, q in QGROUPS) >= 50, [(h, len(q)) for h, q in QGROUPS]
QUESTIONS = ('<section class="ih ih-l qh"><div class="w ih-i"><span class="lb">Questions</span><h1>Straight answers.</h1><p class="sub">%d questions owners ask before they book, answered plainly. If yours is not here, ask it on the call.</p><div class="cta">%s</div></div></section>'
             % (sum(len(q) for _, q in QGROUPS), BOOK)
             + '<section class="lk qs"><div class="w lk-g"><aside class="lk-n"><ul>%s</ul></aside><div class="lk-m">%s</div></div></section>' % (
                 ''.join('<li%s><a href="#q-%d">%s</a></li>' % (' class="on"' if i == 0 else '', i + 1, h.rstrip('.')) for i, (h, _) in enumerate(QGROUPS)),
                 ''.join('<article class="lk-b" id="q-%d"><h2>%s</h2>%s</article>' % (i + 1, h, ''.join('<details><summary>%s<i></i></summary><p>%s</p></details>' % qa for qa in qs)) for i, (h, qs) in enumerate(QGROUPS)))
             + CL)

# ---- /404 ----
NOTFOUND = ('<section class="nf"><div class="w nf-i"><b>404</b><h1>This page doesn&rsquo;t exist.</h1><p class="sub">The link may be old or mistyped. Everything else is one click away.</p></div></section>'
            '<section class="rl2"><div class="w rl2-g">%s</div></section>' % ''.join('<a href="%s"><b>%s</b><span>%s</span>%s</a>' % (h, t, x, ARROW) for h, t, x in [
                ('/', 'Home', 'Start from the top.'), ('/everything', 'Everything we build', 'All thirty-two builds on one page.'), ('/free-audit', 'The free audit', 'What we check and what you keep.'), ('/questions', 'Questions', 'The answers owners ask for first.')])
            + CL)

# ---- /audit : the site check itself. The form and the result keep the ids and names audit.js uses ----
am = legacy('audit')
AFORM = am[am.index('<form'):am.index('</form>') + 7]
AOUT = am[am.index('<div class="aud-out"'):am.index('</section>', am.index('<div class="aud-out"'))]
AOUT = AOUT[:AOUT.rindex('</div>')]
assert 'id="aud-form"' in AFORM and 'id="aud-res"' in AOUT and AOUT.count('<div') == AOUT.count('</div>'), (AOUT.count('<div'), AOUT.count('</div>'))
CHECKPAGE = ('<section class="ac2"><div class="w ac2-g"><div class="ac2-t"><span class="lb">Check your site</span><h1>Where are you losing jobs?</h1>'
             '<p class="sub">We load your website the way a homeowner does, check what they run into, and work out what slow replies likely cost you each month from your own numbers. About 20 seconds.</p>%s</div><div class="ac2-p">%s</div></div></section>' % (AFORM, AOUT)
             + sx('What happens next.', '', numbered([('You run the check', 'About 20 seconds. Nothing is texted or emailed to you.'),
                                                       ('We go through it on a call', 'Fifteen minutes. We check the parts a website cannot show: missed calls, after-hours messages, quotes nobody chased.'),
                                                       ('You keep the plan', 'What to fix first, in order, whether or not you work with us.')]).replace('<section class="pg', '<div class="pg').replace('</section>', '</div>').replace('class="w pg-g"', 'class="pg-g"'), 'wh nx3')
             + CL)

# ---- /about : the founder's words as the picture ----
ABOUT = ('<section class="hs ab"><div class="w hs-g"><div class="hs-t"><span class="pill"><i></i>About</span><h1>One founder. A few clients at a time.</h1><p class="sub">Cinder Revenue Company audits service businesses, then fixes what&rsquo;s costing them jobs.</p><div class="cta">%s%s</div></div>'
         '<div class="hs-p"><blockquote>&ldquo;I build and watch every client&rsquo;s system myself, and I only take on a few businesses at a time. If it isn&rsquo;t a fit, I&rsquo;ll say so.&rdquo;<cite><b>Sam Ward</b>Founder, Colorado</cite></blockquote></div></div></section>' % (BOOK, AUDITLINK)
         + statement('Why we exist', 'Most service businesses already get enough leads.', 'The jobs are lost after the phone rings: calls that go unanswered, estimates that never get booked, quotes nobody chases.')
         + '<section class="ab2"><div class="w ab2-g"><p>We start every engagement with a free audit. We walk your business from the first call to the review, show you where jobs slip and what each leak is worth, and you keep the plan whether or not you work with us.</p><p>If you do, we build only the fixes your business needs, and they all run in one app you can check from your phone.</p></div></section>'
         + cells([('find', 'Audit first.', 'We find what&rsquo;s costing you jobs before we build anything.'), ('tool', 'Only what you need.', 'Every build is custom to your business.'),
                  ('chat', 'One app.', 'Everything we build runs in one place you can check from your phone.'), ('cal', 'No contract.', 'Month to month, cancel by text with 30 days&rsquo; notice.')], 'pg-4')
         + dark_split('How I work', 'The person you talk to builds it.', 'No account managers and no handoffs.', [
             ('The person you talk to builds it', 'I scope it, build it and set it up.'), ('I watch every system', 'I check each client&rsquo;s setup myself, so a problem gets caught before it costs you a job.'),
             ('A few businesses at a time', 'I cap how many I take on, so each one gets real attention.'), ('If it isn&rsquo;t a fit, I&rsquo;ll say so', 'The audit is free either way.')],
             '<div class="abm"><b>Colorado</b><span>Based in Colorado. Working with service businesses anywhere in the US.</span></div>')
         + ask('Rather write?', 'Email Sam directly.', 'sam.cinderrevenue@gmail.com', 'mailto:sam.cinderrevenue@gmail.com')
         + CL)

# ---- /story : a long read in three chapters ----
def chapter(n, name):
    return '<section class="chp" data-k="%s" data-n="%s" data-t="%s"></section>' % ({'01': 'a', '02': 'c', '03': 'b'}[n], n, name)
STORY = ('<section class="ih sty"><div class="w ih-i"><span class="lb">Our story</span><h1>The phone was never the job.</h1><p class="sub">Why service businesses lose work they already earned, and what we do about it.</p></div></section>'
         + chapter('01', 'The story')
         + sx('A service business has always been two jobs.', 'Most shops only have someone for the first one.',
              '<div class="tj"><div><em>Job one</em><b>The work</b><p>Fences, roofs, wiring, drains. The thing you are good at, and the reason customers call.</p></div>'
              '<div class="v"><em>Job two</em><b>The desk</b><p>Answering, booking, quoting, chasing, invoicing, asking for the review. None of it is the trade. All of it decides whether you get paid for the trade.</p></div></div>', 'wh')
         + statement('', 'Then the desk got bigger.', 'Leads used to come from one phone. Now they come from calls, texts, forms, Facebook, Google and lead sites, at any hour, and each one expects an answer in minutes.', 'nolb')
         + '<section class="s3"><div class="w s3-g">%s</div></section>' % ''.join('<div><b>%s</b><p>%s</p><span>%s</span></div>' % x for x in [
             ('78%', 'of people have taken their business elsewhere after a company didn&rsquo;t pick up.', 'CallRail, 2025'),
             ('21x', 'more likely to qualify a lead when you reach them within 5 minutes instead of 30.', 'MIT / InsideSales lead response study'),
             ('69%', 'of missed business calls never get a callback within 48 hours.', 'Quo, 16M+ calls, 2026')])
         + statement('', 'And it all lands on someone who is on a roof.', 'Leads don&rsquo;t wait for a good time. They come while you are on a job, at dinner, and after you have gone to bed.', 'nolb')
         + sx('Five things the desk needs', 'that a busy owner can&rsquo;t give it.', '<ol class="fv">%s</ol><p class="fv-k">None of that is skilled work. All of it costs jobs.</p>' % ''.join('<li><b>%s</b><span>%s</span></li>' % x for x in [
             ('Speed', 'A reply while they still care, not tonight.'), ('Coverage', 'Nights, weekends, and every hour you are on a job.'), ('Memory', 'The quote from three weeks ago. The invoice from last month.'),
             ('Handoffs', 'Call to calendar to quote to invoice to review. Every step is a place to drop it.'), ('Time', 'Yours. There is only so much of it.')]), 'wh')
         + chapter('02', 'The approach')
         + statement('', 'The desk can run without a person now.', 'AI can read a message, answer it, book the time, draft the estimate, chase the quote and ask for the review. It does not get tired and it does not forget. What it needs is someone to build it around how your business actually works. That is what we do.', 'nolb')
         + numbered([('Find it first', 'We walk your business from the first call to the review and find where jobs and hours are going. It is free, and you keep the plan.'),
                     ('Build only that', 'We build what the audit calls for and nothing else. No packages. Some businesses need two things, some need twelve.'),
                     ('Then it runs', 'Everything runs in one app on your phone. We watch it, and you see what needs you today.')])
         + fq('If it can be automated, it should be automated. If it&rsquo;s a repetitive task, it should be automated.')
         + cells([('money', 'No ads', 'Everything works on leads and customers you already have.'), ('tool', 'No packages', 'You get what your audit calls for.'), ('find', 'Nothing hidden', 'Every reply, booking and follow-up is in your app.')], 'pg-3')
         + chapter('03', 'The builds')
         + '<section class="sx"><div class="w sx-i"><p class="sx-t">%d builds, and room for yours. <span>The list is where we start, not where we stop. If your business has a job that eats your week and doesn&rsquo;t need a person, we can probably build it.</span></p>%s<p class="sty-l"><a class="btn q" href="/everything">See everything we build</a></p></div></section>' % (len(ALL), BOARD)
         + CL)

# ---- /software : the app, drawn; what you see beside what the customer sees ----
APP = ('<div class="cd app"><div class="app-s"><b>Ridgeline Fence</b>%s</div><div class="app-m"><div class="app-h"><div><b>Good morning, Mike</b><span>6 things need you. Everything else is handled.</span></div><em>Example business, sample data</em></div>'
       '<div class="app-k">%s</div><div class="app-2"><div><h3>Needs you <span>most urgent first</span></h3>%s</div><div><h3>Handled for you <span>today</span></h3>%s</div></div></div></div>' % (
           ''.join('<span class="%s">%s%s</span>' % (c, t, ('<i>%s</i>' % n) if n else '') for c, t, n in [('on', 'Today', ''), ('', 'Inbox', '2'), ('', 'Calendar', ''), ('', 'Quotes', ''), ('', 'Money', '2')]),
           ''.join('<div><span>%s</span><b>%s</b><em>%s</em></div>' % x for x in [('Won, 30 days', '$37,500', '5 jobs, $18,500 collected'), ('First reply', '9s', '41 of 41 leads answered'), ('Owed to you', '$10,700', '$6,100 late')]),
           ''.join('<p><b>%s</b><span>%s</span><em>%s</em></p>' % x for x in [('Tom Becker', 'Asked about financing', 'Reply'), ('Lena Ortiz', 'Opened her quote 3 times', 'Nudge'), ('Priya Shah', 'Estimate done, quote not written', 'Write quote'), ('Henderson family', 'Invoice 3 days late', 'Call')]),
           ''.join('<p><b>%s</b><span>%s</span></p>' % x for x in [('Replied to Tom Becker', '6 seconds after he wrote in'), ('Booked Dana Ruiz', 'Estimate, Friday 8:00 AM'), ('Followed up with Kyle Brandt', 'Quote, day 5'), ('Asked Bill Turner for a review', 'Job paid in full')])))
DUO = ('<div class="duo">%s</div>' % ''.join('<div><div class="duo-t"><b>%s</b><span>%s</span></div><div class="duo-a"><em>What you see</em><p><b>%s</b>%s</p></div><div class="duo-b"><em>What the customer sees</em><p>%s</p></div></div>' % x for x in [
    ('Every lead gets an answer in seconds.', 'Calls, texts, forms and lead sites. Day or night, the reply goes out from your number.', 'Lead answered', 'Tom Becker, website form. Replied in 6 seconds. Nothing for you to do.', 'Hi Tom, this is Ridgeline Fence. What&rsquo;s the address so I can give you a price range?'),
    ('Estimates land on your calendar.', 'Leads pick from times you&rsquo;re actually free. You just show up.', 'Estimate booked', 'Tom Becker, Tue Dec 1 at 10:30 AM. 2210 Aspen Ct, Littleton.', 'You&rsquo;re booked for Tuesday at 10:30. See you then.'),
    ('Every quote gets chased.', 'Day 2, day 5, day 10, then monthly. It stops the moment they answer.', 'Lena opened her quote', 'Third time today. Good moment to call.', 'Hi Lena, any questions on the fence quote? Happy to walk you through the three options.'),
    ('Invoices chase themselves.', 'Reminders go out with your own pay link until it&rsquo;s settled.', 'Payment received', '$5,000 from Bill Turner, invoice #1041.', 'Hi, a quick reminder that invoice #1042 for $6,100 was due Nov 22. You can pay here.')]))
INSIDE = ('<section class="nx"><div class="w nx-i"><p class="nx-t">What runs inside it.</p><div class="nx-g nx5">%s</div></div></section>' % ''.join('<a href="/%s"><b>%s</b><span>%s</span></a>' % (s_, BY[s_]['name'], ap(BY[s_]['short'])) for s_ in ('answering', 'booking', 'follow-up', 'reviews', 'websites')))
SOFTWARE = (inner_hero('The app', 'Everything in one place.', 'Every lead, estimate, quote and invoice, with what needs you at the top. On your phone or your desk.', BOOK + AUDITLINK, APP)
            + statement('', 'It does the work. You do the jobs.', 'If it doesn&rsquo;t need a person, a person shouldn&rsquo;t be doing it.', 'nolb')
            + sx('You only see what needs you.', 'Everything else was handled before you opened it.', DUO + '<p class="rl-k">Example business, sample data.</p>', 'wh')
            + H.split('Built for the truck, not the office', 'The same app on your phone and your desk.', 'What needs you is on top, every lead shows where it came from, and whatever already went out is on the record.',
                      '<div class="cd own">%s<p>If you ever leave, you get every contact, conversation and booked appointment within 3 business days.</p></div>' % head('You own your data', '', ''))
            + INSIDE
            + bigline('It runs while you’re on the job.')
            + faq('Questions.', [('Do I have to switch from what I use now?', 'No. It can work alongside the tools you already use, or replace them. The audit shows which makes sense for you.'), ('Do you take payments?', 'No. Invoices go out with your own pay link.'), ('Who sets it up?', 'We do.')])
            + CL)

# ---- /who-its-for : any business that quotes jobs. No trade is named anywhere (Sam, 27 Nov). ----
QOPT = ('<div class="tpm"><div class="cd wn">%s<p>&ldquo;Standard job, two add-ons. They want it done this month.&rdquo;</p><span>Your notes from the visit</span></div><div class="es-a">%s</div>'
        '<div class="cd tpm-q">%s%s<div class="tpm-s"><em>Sign and pay the deposit</em></div></div></div>'
        % (head('Site visit', '10:20 AM', 'Example'), ARROW, head('Quote', 'From your notes'),
           ''.join('<div class="%s"><span>%s</span><b>%s</b></div>' % x for x in [('', 'Good', 'Standard'), ('on', 'Better', 'Upgraded'), ('', 'Best', 'Premium')])))
WHOFOR = (inner_hero('Who it&rsquo;s for', 'Built for businesses that quote jobs.', 'For owner-run service businesses that sell estimates and quotes. The leaks look the same in every one: missed calls, slow replies, quotes nobody chases.', BOOK + AUDITLINK, QOPT)
          + sx('From the site visit to a signed quote.', '', '<ol class="rl rl4">%s</ol>' % ''.join('<li><time>%s</time><b>%s</b></li>' % x for x in [
              ('Look at the job and note what it needs.', 'Visit the job'), ('Good, Better and Best options, priced the way you price.', 'The quote builds itself'),
              ('The customer picks an option, signs, and pays the deposit to hold the date.', 'They sign on their phone'), ('The order list and the job documents fill in from the same numbers.', 'Materials and paperwork follow')]), 'wh')
          + statement('One system', 'It works for any business that quotes.', 'The same system answers, books, follows up and asks for reviews, whatever you install or fix.')
          + cells([('quote', 'Notes to quote', 'What you saw on site becomes a quote with Good, Better and Best options.'), ('cal', 'Booked and reminded', 'Serious leads pick a time and show up.'),
                   ('plus', 'Material orders', 'Order what each job needs, straight from the job.'), ('find', 'Job paperwork', 'The documents a job needs, filled in for you.')], 'pg-4')
          + sx('You&rsquo;ll recognise it if', 'None of this depends on what you install or fix.', '<div class="trd fit">%s</div>' % ''.join('<div><b>%s</b><span>%s</span></div>' % x for x in [
              ('You quote before you work.', 'An estimate or a proposal comes before the job.'), ('The phone rings while your hands are full.', 'Calls and messages arrive when you can&rsquo;t answer.'),
              ('Leads come from more than one place.', 'Calls, forms, messages and lead sites.'), ('Quotes go quiet.', 'Nobody has time to check in on them.'),
              ('Invoices go out after the job.', 'Sometimes days after.'), ('Some of it is still done by hand.', 'Usually at night.')]), 'wh')
          + ask('Not sure it fits?', 'If you quote jobs, it fits.', 'How the audit works', '/free-audit')
          + CL)

# ---- /whats-new : a dated list of what shipped ----
wm = legacy('whats-new')
LOG_ = [('Nov 24, 2026', [('Today, rebuilt', 'Money won and owed, how fast leads got a reply, and the people who need you, most urgent first.'), ('Numbers', 'Where every job came from, with booking and close rates for each source. One button exports it for your bookkeeper.'),
                          ('Quotes', 'Good, Better and Best options, the deposit to hold the date, and every follow-up sent and still to come.'), ('Inbox', 'Every conversation in one place, with a clear note when it’s your turn to step in.'),
                          ('Money', 'What you’re owed, what came in this month, deposits held and expenses by category, on one screen.')]),
        ('Nov 20, 2026', [('Photos on quotes', 'Each option carries a picture: a past install, this job, or one you upload.')]),
        ('Nov 19, 2026', [('Signed quotes', 'Customers sign on their phone to approve, and the deposit step follows.'), ('Quotes in Spanish', 'The customer’s quote page follows their phone’s language, with a one-tap switch.'), ('Help inside the app', 'Short answers to common questions, each with a button to the screen that does it.')]),
        ('Nov 17, 2026', [('Measure to quote', 'For fence: measure the run on site and the quote builds itself.'), ('Job paperwork', 'The documents a fence job needs, filled in from the job.'), ('Switching over', 'Moving from another system now takes minutes, with every merge shown.')]),
        ('Nov 16, 2026', [('Customers can reschedule', 'They can ask to move or cancel a visit from their own page.'), ('Quotes that expire', 'Expired quotes stop following up on their own.'), ('Billing like the big systems', 'Progress invoices, batch invoicing, statements, late fees and refunds.'),
                          ('Payment reminders by email', 'On top of the texts.'), ('Job costing', 'Expenses, receipts and mileage counted against each job.'), ('Crew tools', 'Dispatch by crew member, timesheets, commissions, and an app that works without signal.')])]
assert all(ap(t).replace('&rsquo;', '’') in wm.replace('&rsquo;', '’') for _, items in LOG_ for t, _ in items)
WHATSNEW = (hero_left('What&rsquo;s new', 'Better every week.', 'What we’ve shipped to the app lately. Every client gets every update, at no extra cost.', '').replace('<div class="ih-p"><div class="w ih-pi"></div></div>', '')
            + '<section class="cg"><div class="w cg-i">%s</div></section>' % ''.join('<div class="cg-d"><time>%s</time><div>%s</div></div>' % (d, ''.join('<p><b>%s</b>%s</p>' % (ap(t), ap(x)) for t, x in items)) for d, items in LOG_)
            + bigline('Every client gets every update.')
            + sx('How updates reach you.', '', numbered([('We build it once', 'A fix one contractor asks for usually helps the rest.'), ('Everyone gets it', 'No versions and no upgrade fee. It’s there the next time you open the app.'),
                                                           ('Nothing to relearn', 'New things show up where you’d expect them, and Help explains each one in a line.')]).replace('<section class="pg', '<div class="pg').replace('</section>', '</div>').replace('class="w pg-g"', 'class="pg-g"'), 'wh nx3')
            + CL)

CSS_REST = r"""
/* ============ legal ============ */
.lgl{background:#fff;border-bottom:1px solid var(--ln)}.lgl-g{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.lgl aside{padding:clamp(72px,6.4vw,122px) var(--pad);border-right:1px solid var(--ln)}.lgl aside>*{position:sticky}.lgl h1{top:96px;margin:18px 0 0;font-size:clamp(38px,3.2vw,60px);line-height:1.05;letter-spacing:-.04em;font-weight:600}
.lgl ol{list-style:none;margin:clamp(28px,2.6vw,48px) 0 0;padding:0;top:200px}.lgl ol a{display:block;padding:9px 0;border-top:1px solid var(--ln);font-size:14.5px;color:var(--g2)}.lgl ol a:hover{color:var(--ink)}
.lgl article{padding:clamp(72px,6.4vw,122px) var(--pad);max-width:46em;font-size:clamp(15.5px,1vw,18px);line-height:1.6;color:#3d3f44}
.lgl article h2{margin:clamp(36px,3vw,56px) 0 12px;font-size:clamp(20px,1.4vw,26px);font-weight:560;letter-spacing:-.02em;color:var(--ink);scroll-margin-top:90px}.lgl article h2:first-of-type{margin-top:28px}
.lgl article p{margin:0 0 14px}.lgl article ul{margin:0 0 14px;padding-left:20px}.lgl article li{margin-bottom:10px}.lgl article strong{color:var(--ink);font-weight:560}.lgl article a{color:var(--blue);text-decoration:underline;text-underline-offset:3px}
/* ============ questions ============ */
.qh{border-bottom:0}.qs .lk-b{padding:0 var(--pad) clamp(48px,4vw,76px)}.qs h2{margin:0;padding:clamp(48px,4vw,76px) 0 clamp(18px,1.6vw,30px);font-size:clamp(25px,1.8vw,34px);font-weight:500;letter-spacing:-.028em;scroll-margin-top:80px}
.qs details{border-top:1px solid var(--ln)}.qs details:last-child{border-bottom:1px solid var(--ln)}
.qs summary{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:clamp(16px,1.3vw,24px) 0;cursor:pointer;list-style:none;font-size:clamp(16px,1.05vw,20px);font-weight:540;letter-spacing:-.014em}.qs summary::-webkit-details-marker{display:none}
.qs summary i{position:relative;flex:none;width:14px;height:14px}.qs summary i::before,.qs summary i::after{content:"";position:absolute;left:0;right:0;top:6px;height:1.5px;background:var(--ink);transition:transform .2s}.qs summary i::after{transform:rotate(90deg)}.qs details[open] summary i::after{transform:rotate(0)}
.qs details p{margin:0;padding:0 40px clamp(18px,1.5vw,28px) 0;max-width:38em;font-size:clamp(15px,.95vw,17.5px);line-height:1.5;color:var(--g2)}
/* ============ 404 ============ */
.nf{background:#fff}.nf-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);text-align:center;padding:clamp(72px,7vw,132px) 24px clamp(64px,6vw,112px)}
.nf-i>b{display:block;font-size:clamp(120px,17vw,320px);line-height:.86;font-weight:600;letter-spacing:-.07em;color:transparent;-webkit-text-stroke:1.5px #c9cbd0}
.nf h1{margin:clamp(20px,2vw,36px) 0 0;font-size:clamp(30px,2.6vw,48px);letter-spacing:-.036em;font-weight:600}
.rl2{border-top:1px solid var(--ln)}.rl2-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.rl2 a{position:relative;display:block;padding:clamp(22px,1.7vw,32px) clamp(20px,1.5vw,28px) clamp(30px,2.4vw,44px);border-left:1px solid var(--ln);transition:background .2s}.rl2 a:first-child{border-left:0}.rl2 a:hover{background:#fff}
.rl2 b{display:block;font-size:clamp(16px,1.05vw,20px);font-weight:560;letter-spacing:-.014em}.rl2 span{display:block;margin-top:6px;font-size:clamp(14px,.86vw,16px);color:var(--g2)}
.rl2 svg{position:absolute;right:clamp(18px,1.4vw,26px);top:clamp(24px,1.8vw,34px);width:16px;height:16px;fill:none;stroke:var(--g3);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s,stroke .2s}.rl2 a:hover svg{stroke:var(--ink);transform:translateX(3px)}
/* ============ the site check ============ */
.ac2{background:#fff;border-bottom:1px solid var(--ln)}.ac2-g{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.ac2-t{padding:clamp(64px,5.6vw,108px) var(--pad)}.ac2-t h1{margin:18px 0 0;text-align:left;font-size:clamp(38px,3.2vw,60px);line-height:1.05;letter-spacing:-.04em;white-space:normal}.ac2-t .sub{margin:16px 0 0;text-align:left;max-width:34em}
.ac2-p{border-left:1px solid var(--ln);background:linear-gradient(180deg,#f6f8ff,#e6ebfd);padding:clamp(40px,4vw,76px) clamp(24px,3vw,56px)}
.tf{margin-top:clamp(28px,2.6vw,48px);display:grid;gap:14px}.tf-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.tf label{display:grid;gap:7px;font-size:13px;font-weight:520;color:var(--t2)}
.tf input,.tf select{width:100%;height:44px;padding:0 13px;border:0;border-radius:10px;background:#fff;box-shadow:inset 0 0 0 1px rgba(23,24,26,.16);font:450 15px/1 Inter,sans-serif;color:var(--ink);appearance:none;-webkit-appearance:none;transition:box-shadow .15s}
.tf select{background-image:linear-gradient(45deg,transparent 50%,#8a8d93 50%),linear-gradient(135deg,#8a8d93 50%,transparent 50%);background-position:calc(100% - 18px) 19px,calc(100% - 13px) 19px;background-size:5px 5px;background-repeat:no-repeat;padding-right:34px}
.tf input:focus,.tf select:focus{outline:0;box-shadow:inset 0 0 0 2px var(--blue)}.tf input::placeholder{color:#b3b5ba}
.tf-hp{position:absolute!important;left:-9999px}.tf-go{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:6px}.tf-go span{font-size:13px;color:var(--t3)}
.tf .btn{height:44px;padding:0 18px;border:0;cursor:pointer;font:560 14.5px/1 Inter,sans-serif}.tf .btn:disabled{opacity:.6;cursor:default}.aud-err{margin:0;font-size:14px;color:#c23b3f}
.aud-out{position:sticky;top:92px}.aud-card{padding:clamp(22px,2vw,34px);border-radius:16px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.06),0 30px 60px -34px rgba(30,40,110,.5)}
.aud-k{margin:0;font:500 12px/1 "Geist Mono",monospace;color:var(--t3)}.aud-list{list-style:none;margin:20px 0 0;padding:0;display:grid;gap:16px}.aud-list li{display:flex;gap:12px;font-size:15px;line-height:1.5;color:var(--g2)}.aud-list b{color:var(--ink);font-weight:560}
.aud-dot{flex:none;width:7px;height:7px;margin-top:8px;border-radius:2px;background:var(--blue)}
.aud-money{margin-top:16px;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.aud-v{font-size:clamp(44px,4.6vw,68px);line-height:1;font-weight:600;letter-spacing:-.045em;font-variant-numeric:tabular-nums}.aud-u{font-size:15px;color:var(--t3)}
.aud-sub{margin:12px 0 0;font-size:15px;line-height:1.45;color:var(--g2)}.aud-checks{list-style:none;margin:22px 0 0;padding:18px 0 0;border-top:1px solid var(--line);display:grid;gap:12px}
.aud-chk{display:flex;gap:12px;font-size:14.5px;line-height:1.45;color:var(--g2)}.aud-chk b{color:var(--ink);font-weight:560;margin-right:2px}
.aud-mark{flex:none;width:18px;height:18px;margin-top:1px;border-radius:5px;box-shadow:inset 0 0 0 1.5px #c9cbd0}.aud-chk.is-ok .aud-mark{background:var(--blue);box-shadow:none}.aud-chk.is-bad .aud-mark{box-shadow:inset 0 0 0 1.5px var(--red);background:#fdeaea}
.aud-fix{margin-top:22px;padding:18px;border-radius:12px;background:#f7f9ff;box-shadow:inset 0 0 0 1px #dfe6fb}.aud-fix ol{margin:12px 0 0;padding-left:20px;display:grid;gap:8px;font-size:14.5px}
.aud-cta{margin-top:22px;width:100%;height:44px;justify-content:center}.aud-fine{margin:14px 0 0;font-size:12.5px;line-height:1.5;color:var(--t3)}
.nx3 .pg{border:1px solid var(--ln);border-radius:16px;overflow:hidden}.nx3 .pg-g{border:0;margin:0 0 -1px -1px}
/* ============ about ============ */
.ab .hs-p blockquote{margin:0;max-width:19em;font:400 clamp(24px,2.1vw,40px)/1.2 Georgia,"Times New Roman",serif;letter-spacing:-.018em;text-wrap:balance}
.ab cite{display:block;margin-top:clamp(22px,2vw,36px);font:450 clamp(13.5px,.82vw,15.5px)/1.4 Inter,sans-serif;font-style:normal;color:var(--t3)}.ab cite b{display:block;color:var(--ink);font-weight:560}
.ab2-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(24px,3.4vw,64px);border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:0 var(--pad) clamp(72px,6vw,112px)}
.ab2 p{margin:0;font-size:clamp(17px,1.2vw,22px);line-height:1.45;letter-spacing:-.012em;color:#3d3f44}
.abm{width:100%;max-width:440px;padding:clamp(28px,2.6vw,48px);border-radius:16px;background:#17181a;box-shadow:inset 0 0 0 1px rgba(255,255,255,.09)}.abm b{display:block;font-size:clamp(34px,3vw,56px);font-weight:600;letter-spacing:-.04em}.abm span{display:block;margin-top:12px;color:#a3a5aa;font-size:15px;line-height:1.45}
/* ============ story ============ */
.sty{border-bottom:0}.sty .ih-i{padding-bottom:clamp(72px,6.4vw,122px)}.sty h1{font-size:clamp(44px,4.4vw,84px);max-width:11em}
.chp{background:var(--dk);color:#fff}.chp-i{display:flex;align-items:baseline;gap:clamp(18px,2vw,36px);border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(36px,3.4vw,64px) var(--pad)}
.chp b{font-size:clamp(56px,6.4vw,120px);line-height:.9;font-weight:600;letter-spacing:-.06em}.chp span{font-size:clamp(19px,1.5vw,28px);font-weight:500;letter-spacing:-.022em;color:#a3a5aa}
.st.nolb .lb{display:none}.st.nolb .st-t{margin-top:0}
.tj{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(16px,1.8vw,32px)}.tj>div{padding:clamp(24px,2.2vw,42px);border-radius:16px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln)}.tj>.v{background:var(--ink);color:#fff;box-shadow:none}
.tj em{font:500 12px/1 "Geist Mono",monospace;font-style:normal;color:var(--t3)}.tj b{display:block;margin:14px 0 12px;font-size:clamp(28px,2.5vw,48px);font-weight:560;letter-spacing:-.04em}.tj p{margin:0;max-width:26em;font-size:clamp(15px,1vw,18.5px);line-height:1.45;color:var(--g2)}.tj .v p{color:#a3a5aa}
.s3{background:var(--dk);color:#fff}.s3-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-left:1px solid var(--dl);border-right:1px solid var(--dl)}
.s3-g div{padding:clamp(40px,3.6vw,68px) var(--pad);border-left:1px solid var(--dl)}.s3-g div:first-child{border-left:0}.s3 b{display:block;font-size:clamp(56px,5.6vw,108px);line-height:.9;font-weight:600;letter-spacing:-.06em}
.s3 p{margin:clamp(18px,1.6vw,30px) 0 0;max-width:17em;font-size:clamp(16px,1.1vw,21px);line-height:1.3;letter-spacing:-.014em}.s3 span{display:block;margin-top:14px;font:500 11.5px/1.4 "Geist Mono",monospace;color:#8f9197}
.fv{list-style:none;margin:0;padding:0;counter-reset:f}.fv li{counter-increment:f;display:grid;grid-template-columns:clamp(40px,3.4vw,64px) minmax(0,.4fr) minmax(0,1fr);gap:12px;align-items:baseline;padding:clamp(16px,1.4vw,26px) 0;border-top:1px solid var(--ln)}
.fv li::before{content:"0" counter(f);font:500 12px/1 "Geist Mono",monospace;color:var(--t3)}.fv b{font-size:clamp(22px,1.9vw,36px);font-weight:560;letter-spacing:-.03em}.fv span{font-size:clamp(15px,1vw,19px);color:var(--g2)}
.fv-k{margin:clamp(24px,2.2vw,40px) 0 0;font-size:clamp(19px,1.4vw,26px);font-weight:500;letter-spacing:-.02em}.sty-l{margin:clamp(24px,2.2vw,40px) 0 0}
/* ============ the app ============ */
.app{display:grid;grid-template-columns:172px minmax(0,1fr);width:min(1120px,100%);overflow:hidden;text-align:left}
.app-s{display:grid;align-content:start;gap:3px;padding:16px 10px;border-right:1px solid var(--line);background:#fafafa}.app-s b{padding:4px 10px 14px;font-size:13.5px;font-weight:620}
.app-s span{display:flex;justify-content:space-between;align-items:center;height:32px;padding:0 10px;border-radius:8px;font-size:13px;font-weight:520;color:var(--t2)}.app-s span.on{background:#fff;color:var(--ink);box-shadow:0 0 0 1px rgba(23,24,26,.07)}
.app-s i{display:grid;place-items:center;min-width:18px;height:18px;border-radius:9px;background:var(--blue);color:#fff;font:600 10.5px/1 Inter,sans-serif;font-style:normal}
.app-m{padding:20px 22px 22px}.app-h{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.app-h b{display:block;font-size:21px;font-weight:600;letter-spacing:-.03em}.app-h span{display:block;margin-top:4px;font-size:13.5px;color:var(--t2)}.app-h em{font:500 11px/1.6 "Geist Mono",monospace;font-style:normal;color:var(--t3);white-space:nowrap}
.app-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0}.app-k div{padding:14px 16px;border-radius:12px;background:#f6f7f9}.app-k span{font-size:12px;color:var(--t2)}.app-k b{display:block;margin:6px 0 4px;font-size:28px;font-weight:600;letter-spacing:-.04em}.app-k em{font-style:normal;font-size:12px;color:var(--t3)}
.app-2{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:10px}.app-2>div{padding:14px 16px 6px;border-radius:12px;box-shadow:inset 0 0 0 1px var(--line)}.app-2 h3{margin:0 0 6px;font-size:13px;font-weight:600}.app-2 h3 span{font-weight:450;color:var(--t3);margin-left:6px}
.app-2 p{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:1px 10px;align-items:center;margin:0;padding:10px 0;border-top:1px solid var(--line);font-size:13px}.app-2 p b{font-weight:560}.app-2 p span{grid-column:1;font-size:12px;color:var(--t2)}
.app-2 p em{grid-row:1/3;grid-column:2;display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:7px;background:var(--ink);color:#fff;font-style:normal;font-size:11.5px;font-weight:560}
@media(min-width:1700px){.app,.tpm{zoom:1.1}}
.duo{display:grid}.duo>div{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1fr) minmax(0,1fr);gap:clamp(14px,1.6vw,28px);align-items:center;padding:clamp(20px,1.8vw,34px) 0;border-top:1px solid var(--ln)}
.duo-t b{display:block;font-size:clamp(18px,1.3vw,25px);font-weight:540;letter-spacing:-.022em;line-height:1.14}.duo-t span{display:block;margin-top:8px;max-width:22em;font-size:clamp(14px,.88vw,16.5px);line-height:1.4;color:var(--g2)}
.duo em{display:block;margin-bottom:10px;font:500 11px/1 "Geist Mono",monospace;font-style:normal;color:var(--t3)}.duo p{margin:0;font-size:14px;line-height:1.4}
.duo-a p{padding:14px 16px;border-radius:14px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln);color:var(--g2)}.duo-a p b{display:block;margin-bottom:3px;color:var(--ink);font-weight:560}
.duo-b p{width:fit-content;max-width:92%;padding:11px 14px;border-radius:16px 16px 16px 5px;background:var(--blue);color:#fff}
.own{max-width:460px}.own p{margin:0;padding:18px;font-size:clamp(15px,1vw,18px);line-height:1.45}.nx5{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:12px!important}.nx5>*::before{display:none!important}
/* ============ trades ============ */
.tpm{display:grid;grid-template-columns:minmax(0,1fr) 40px minmax(0,.8fr);gap:20px;align-items:center;width:min(980px,100%);text-align:left}
.tpm-r{position:relative;height:74px;border-radius:8px;background:#f5c518;box-shadow:0 24px 40px -24px rgba(120,90,0,.6)}
.tpm-r i{position:absolute;inset:0 0 50% 0;background:repeating-linear-gradient(90deg,#17181a 0 1.5px,transparent 1.5px 12px),repeating-linear-gradient(90deg,#17181a 0 2px,transparent 2px 60px);background-size:auto 45%,auto 100%;background-repeat:repeat-x;opacity:.8}
.tpm-r b{position:absolute;right:14px;bottom:10px;font:600 20px/1 "Geist Mono",monospace;color:#17181a}
.tpm-q>div:not(.rep-h){display:flex;justify-content:space-between;gap:12px;padding:12px 18px;border-top:1px solid var(--line);font-size:14px}.tpm-q>div:nth-child(2){border-top:0}.tpm-q span{color:var(--t3);font:500 11.5px/1.6 "Geist Mono",monospace}.tpm-q b{font-weight:540}
.tpm-q .on{background:#f7f9ff;box-shadow:inset 3px 0 0 var(--blue)}.tpm-q .on span{color:var(--blue)}.tpm-s em{display:inline-flex;align-items:center;height:34px;padding:0 14px;border-radius:9px;background:var(--blue);color:#fff;font-style:normal;font-size:13px;font-weight:560}
.trd{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid var(--ln);border-radius:16px;overflow:hidden}.trd div{padding:clamp(22px,1.8vw,34px);border-left:1px solid var(--ln);border-top:1px solid var(--ln);margin:-1px 0 0 -1px;background:var(--g)}
.trd svg{display:block;width:120px;height:64px;margin-bottom:22px;overflow:visible}.trd svg *{fill:none;stroke:var(--ink);stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round}.trd svg .g{stroke:#b4b7bf}
.trd b{display:block;font-size:clamp(19px,1.4vw,26px);font-weight:560;letter-spacing:-.024em}.trd span{display:block;margin-top:8px;max-width:20em;font-size:clamp(14px,.9vw,16.5px);line-height:1.4;color:var(--g2)}
/* ============ what's new ============ */
.ih-l:not(:has(.ih-p)) .ih-i{padding-bottom:clamp(56px,5vw,96px)}
.cg{background:#fff;border-bottom:1px solid var(--ln)}.cg-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.cg-d{display:grid;grid-template-columns:minmax(0,.3fr) minmax(0,1fr);border-top:1px solid var(--ln)}.cg-d:first-child{border-top:0}
.cg-d time{padding:clamp(24px,2.2vw,40px) var(--pad);font:500 13px/1.4 "Geist Mono",monospace;color:var(--t2)}.cg-d>div{border-left:1px solid var(--ln);padding:clamp(12px,1.2vw,22px) var(--pad)}
.cg-d p{display:grid;grid-template-columns:minmax(0,.5fr) minmax(0,1fr);gap:8px 24px;margin:0;padding:clamp(12px,1vw,18px) 0;border-top:1px solid var(--ln);font-size:clamp(14.5px,.92vw,17px);line-height:1.42;color:var(--g2)}.cg-d p:first-child{border-top:0}
.cg-d p b{font-size:clamp(16px,1.05vw,20px);font-weight:560;letter-spacing:-.014em;color:var(--ink)}.cg-d:first-child time{color:var(--blue)}

@media(max-width:1180px){.app{grid-template-columns:minmax(0,1fr)}.app-s{display:flex;overflow:auto;border-right:0;border-bottom:1px solid var(--line);padding:10px}.app-s b{display:none}.app-s span{gap:8px;white-space:nowrap}
.duo>div{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.duo-t{grid-column:1/-1}.nx5{grid-template-columns:repeat(2,minmax(0,1fr))!important}.rl2-g{grid-template-columns:repeat(2,minmax(0,1fr))}.rl2 a:nth-child(odd){border-left:0}.rl2 a:nth-child(n+3){border-top:1px solid var(--ln)}}
@media(max-width:860px){
.lgl-g,.ac2-g,.ab2-g,.tj,.s3-g,.trd,.tpm{grid-template-columns:minmax(0,1fr)}.lgl aside{border-right:0;padding:48px var(--pad) 0}.lgl aside>*{position:static}.lgl ol{display:none}.lgl article{padding:24px var(--pad) 56px}
.ac2-t{padding:48px var(--pad) 36px}.ac2-p{border-left:0;border-top:1px solid var(--ln);padding:28px 14px 40px}.aud-out{position:static}.tf-row{grid-template-columns:minmax(0,1fr)}
.ab .hs-p{padding:40px var(--pad)}.s3-g div{border-left:0;border-top:1px solid var(--dl)}.s3-g div:first-child{border-top:0}
.fv li{grid-template-columns:36px minmax(0,1fr)}.fv span{grid-column:2}
.app-m{padding:14px}.app-k{grid-template-columns:minmax(0,1fr)}.app-2{grid-template-columns:minmax(0,1fr)}.app-h em{display:none}
.duo>div{grid-template-columns:minmax(0,1fr)}.nx5{grid-template-columns:minmax(0,1fr)!important}
.tpm .es-a{transform:rotate(90deg);margin:0 auto}.rl2-g{grid-template-columns:minmax(0,1fr)}.rl2 a{border-left:0;border-top:1px solid var(--ln)}.rl2 a:first-child{border-top:0}
.cg-d{grid-template-columns:minmax(0,1fr)}.cg-d time{padding:24px var(--pad) 0}.cg-d>div{border-left:0;padding-top:6px}.cg-d p{grid-template-columns:minmax(0,1fr);gap:4px}
.qs details p{padding-right:0}.chp b{font-size:56px}
.rl.rl4{grid-template-columns:minmax(0,1fr)}.rl4 li{padding:0 0 26px 22px}
}
"""

# =====================================================================================
# Rhythm. Sam: the pages all followed one pattern below the top. Each build page now gets its own running order,
# its own surfaces (dark, tint, blue) and its own way of moving from one section to the next (sheet, arc, angle, rule, expand).
# The top of each page is left alone. One row per page; nothing here is shared between two pages on purpose.
# =====================================================================================
KIND = {'wbh': 'top', 'wbw': 'wbw', 'wbm': 'wbm', 'wbc': 'wbc', 'scr': 'scr', 'anh': 'top', 'anx': 'anx', 'aq': 'aq', 'fuh': 'top', 'fub': 'fub', 'bkg': 'bkg', 'rvqs': 'rvqs', 'rvt': 'rvt', 'rvd': 'rvd', 'ivc': 'ivc', 'v3': 'v3', 'acd': 'acd', 'ewk': 'ewk', 'rvc': 'rvc', 'rvp': 'rvp', 'rh': 'top', 'ivn': 'ivn', 'ivb': 'ivb', 'ivl': 'ivl', 'lvg': 'lvg', 'lvc': 'lvc', 'hs': 'top', 'ih': 'top', 'dh': 'top', 'st': 'st', 'sx': 'sx', 'sp': 'sp', 'hw': 'hw', 'bl': 'bl', 'pg': 'pg', 'ic': 'ic', 'as': 'as', 'fq': 'fq',
        'fa': 'faq', 'qc': 'faq', 'qf': 'faq', 'cv': 'faq', 'cl': 'cl', 'itg': 'itg'}
RHYTHM = {
    'lead-vetting': ('st lvg acd lvc', {'st': 'v-2 t-rule'}),
    'booking': ('st bkg sx sp ic', {'st': 'v-xl', 'sx': 's-tn t-exp', 'sp': 'v-f'}),
    'estimates': ('st v3 ewk acd', {'st': 's-tn v-xl'}),
    'proposals': ('st bl sx sp', {'bl': 's-dk t-arc', 'sx': 't-sheet'}),
    'follow-up': ('st v3 sx fub ic as', {'st': 'v-2', 'sx': 't-exp'}),
    'invoicing': ('st ivn ivb ivc ivl v3', {'st': 's-tn v-c'}),
    'bookkeeping': ('st sx pg sp', {'st': 'v-xl t-rule', 'sx': 'v-pin', 'pg': 'v-l', 'sp': 's-dkp'}),
    'reviews': ('st rvc rvd rvqs rvt rvp acd v3', {'st': 'v-xl'}),
    'review-replies': ('st sx pg', {'st': 'v-c', 'sx': 'v-pin t-rule', 'pg': 'v-l'}),
    'win-backs': ('bl st sx sp', {'bl': 's-bl', 'st': 't-sheet', 'sx': 's-tn', 'sp': 'v-f'}),
    'maintenance-reminders': ('st sx pg bl', {'st': 'v-2', 'sx': 's-tn t-exp', 'pg': 's-dk', 'bl': 'v-xl'}),
    'referrals': ('sx st sp', {'sx': 't-sheet v-c', 'st': 's-dk t-arc v-xl', 'sp': 't-sheet'}),
    'campaigns': ('st sx pg bl', {'st': 'v-c', 'sx': 's-tn t-angle', 'pg': 'v-l', 'bl': 's-bl t-exp'}),
    'local-search': ('st pg sx bl', {'st': 'v-xl', 'pg': 't-rule', 'sx': 's-tn t-sheet', 'bl': 'v-sf'}),
    'job-photos': ('sx st sp', {'sx': 't-arc', 'st': 's-tn v-2', 'sp': 's-dkp v-f'}),
    'hiring': ('st sp bl pg', {'st': 'v-c t-sheet', 'sp': 'v-f', 'bl': 's-dk t-exp', 'pg': 'v-l'}),
    'team-assistant': ('st bl sx sp', {'st': 'v-2', 'bl': 'v-sf s-tn', 'sx': 't-sheet', 'sp': 'v-f'}),
    'field-notes': ('sx st pg bl', {'sx': 's-tn t-sheet v-c', 'st': 's-dk t-angle', 'pg': 's-dk', 'bl': 'v-l v-xl'}),
    'reports': ('st sx sp bl', {'st': 'v-xl', 'sx': 'v-pin t-rule', 'sp': 's-dkp', 'bl': 's-bl t-arc'}),
    'call-review': ('st sx sp pg', {'st': 'v-c t-arc', 'sx': 'v-pin', 'sp': 'v-f', 'pg': 'v-l t-rule'}),
    'custom-agents': ('st bl sx sp', {'st': 'v-2', 'bl': 's-dk v-sf t-exp', 'sx': 't-sheet', 'sp': 's-dkp'}),
    'integrations': ('sx itg', {'sx': 't-sheet'}),
    'custom-builds': ('st pg fq sp', {'st': 'v-xl', 'pg': 't-rule', 'sp': 'v-f t-sheet'}),
}
assert len({(o, tuple(sorted(m.items()))) for o, m in RHYTHM.values()}) == len(RHYTHM)


def restyle(name, body):
    if name not in RHYTHM:
        return body
    secs = re.findall(r'<section\b.*?</section>', body, re.S)
    assert ''.join(secs) == body, name
    order, mods = RHYTHM[name]; order = order.split()
    kind = lambda x: KIND.get(re.match(r'<section class="([a-z0-9]+)', x).group(1), 'other')
    top = [x for x in secs if kind(x) == 'top']; end = [x for x in secs if kind(x) in ('faq', 'cl')]
    mid = [x for x in secs if x not in top and x not in end]
    assert len(top) == 1 and all(kind(x) in order for x in mid), (name, [kind(x) for x in mid])
    mid.sort(key=lambda x: order.index(kind(x)))
    out_ = []
    for x in top + mid + end:
        k = kind(x)
        if k in mods:
            x = re.sub(r'^<section class="([^"]*)"', lambda m: '<section class="%s %s"' % (m.group(1).strip(), mods[k]), x, count=1)
        out_.append(x)
    return ''.join(out_)


CSS_RHY = r"""
/* ============ surfaces ============ */
.st.s-tn,.sx.s-tn,.bl.s-tn{background:linear-gradient(180deg,#f6f8ff,#e6ebfd)}
.st.s-dk,.bl.s-dk,.pg.s-dk{background:var(--dk);color:#fff;border-color:var(--dl)}
.st.s-dk .st-i,.bl.s-dk .bl-i,.pg.s-dk .pg-g,.pg.s-dk .pg-g>div{border-color:var(--dl)}.st.s-dk .st-t{color:#fff}.st.s-dk .st-t span{color:#8f9197}.st.s-dk .lb{background:rgba(109,155,255,.16);color:#a9c4ff}
.pg.s-dk h3{color:#fff}.pg.s-dk p{color:#8f9197}.pg.s-dk svg{stroke:#fff}.pg.s-dk i{color:#7f8187}
.bl.s-bl{background:var(--blue);color:#fff;border-color:transparent}.bl.s-bl .bl-i{border-color:rgba(255,255,255,.2)}
.sp.s-dkp .sp-p{background:#101010}
/* ============ shapes of the same pieces ============ */
.st.v-c .st-i{text-align:center;padding-bottom:clamp(112px,8.4vw,160px)}.st.v-c .st-t{margin-left:auto;margin-right:auto;text-wrap:balance}
.st.v-2 .st-t{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,76px);max-width:none}.st.v-2 .st-t span{font-size:.62em;line-height:1.36;letter-spacing:-.014em;align-self:end}
.st.v-xl .st-t{max-width:15em;font-size:clamp(36px,3.5vw,68px);line-height:1.04;letter-spacing:-.04em}.st.v-xl .st-t span{display:block;margin-top:.7em;max-width:31em;font-size:.4em;line-height:1.36;letter-spacing:-.012em}
.bl.v-sf p{max-width:19em;font:400 clamp(30px,3vw,58px)/1.14 Georgia,"Times New Roman",serif;letter-spacing:-.022em}
.bl.v-xl p{max-width:13em;font-size:clamp(40px,4.8vw,92px);line-height:1;letter-spacing:-.05em}
.bl.v-l .bl-i{text-align:left;padding-left:var(--pad);padding-right:var(--pad)}.bl.v-l p{margin-left:0}
.sx.v-c .sx-t{margin-left:auto;margin-right:auto;text-align:center;text-wrap:balance}
.sx.v-b .sx-i{display:flex;flex-direction:column-reverse}.sx.v-b .sx-t{margin:clamp(36px,3vw,56px) 0 0}
.pg.v-l .pg-g{grid-template-columns:minmax(0,1fr)}.pg.v-l .pg-g>div{display:grid;grid-template-columns:clamp(48px,5vw,90px) minmax(0,.6fr) minmax(0,1fr);gap:16px;align-items:baseline;min-height:0;padding-top:clamp(22px,1.8vw,34px);padding-bottom:clamp(22px,1.8vw,34px)}
.pg.v-l h3{margin:0;font-size:clamp(19px,1.4vw,26px);letter-spacing:-.022em}.pg.v-l p{margin:0;max-width:34em}.pg.v-l svg{align-self:center}
@media(min-width:1181px){
.sx.v-pin .sx-i{display:grid;grid-template-columns:minmax(0,.4fr) minmax(0,1fr);gap:clamp(28px,3.4vw,64px);align-items:start}.sx.v-pin .sx-t{position:sticky;top:110px;margin:0}
}
@media(min-width:861px){.sp.v-f .sp-t{order:2}.sp.v-f .sp-p{border-left:0;border-right:1px solid var(--ln)}}
/* ============ how one section hands over to the next ============ */
.t-sheet,.t-arc,.t-angle{position:relative;z-index:1;border-top:0!important;background-color:var(--g)}
.sx.wh.t-sheet,.sx.wh.t-arc,.sx.wh.t-angle,.bl.t-sheet,.bl.t-arc,.bl.t-angle,.qf.t-arc,.qc.t-arc{background-color:#fff}
.st.s-dk.t-sheet,.st.s-dk.t-arc,.st.s-dk.t-angle,.bl.s-dk.t-sheet,.bl.s-dk.t-arc,.bl.s-dk.t-angle,.pg.s-dk.t-sheet{background-color:var(--dk)}.bl.s-bl.t-arc,.bl.s-bl.t-sheet{background-color:var(--blue)}
.t-sheet{margin-top:-40px;border-radius:40px 40px 0 0;box-shadow:0 -30px 60px -34px rgba(16,16,16,.3)}
.t-arc{margin-top:-72px;border-radius:50% 50% 0 0/72px 72px 0 0}
.t-angle{margin-top:-5vw;padding-top:5vw;clip-path:polygon(0 5vw,100% 0,100% 100%,0 100%)}
.t-sheet>.w,.t-arc>.w{border-color:transparent!important}
.t-rule{border-top:8px solid var(--ink)!important}
section:has(+ .t-sheet)::after{content:"";display:block;height:40px}section:has(+ .t-arc)::after{content:"";display:block;height:72px}section:has(+ .t-angle)::after{content:"";display:block;height:5vw}
.t-exp{clip-path:inset(0 calc((1 - var(--p,1))*8%) 0 calc((1 - var(--p,1))*8%) round calc((1 - var(--p,1))*48px))}
@media(max-width:860px){
.st.v-2 .st-t{grid-template-columns:minmax(0,1fr);gap:14px}.st.v-2 .st-t span{font-size:.72em}.st.v-xl .st-t{font-size:32px}.st.v-xl .st-t span{font-size:.56em}
.bl.v-xl p{font-size:36px}.bl.v-sf p{font-size:28px}
.pg.v-l .pg-g>div{grid-template-columns:36px minmax(0,1fr);gap:6px 12px}.pg.v-l p{grid-column:2}
.t-sheet{margin-top:-28px;border-radius:28px 28px 0 0}.t-arc{margin-top:-40px;border-radius:50% 50% 0 0/40px 40px 0 0}
}
"""

# =====================================================================================
# Clean pass. Sam: not different designs. He wants what the founder quote on the homepage has: clean, calm, a small amount of
# information. So each build page is now five things and nothing else: its top, the problem set like that quote, its one diagram,
# its one line set the same way, and the questions folded shut. The rhythm rows above are no longer applied.
# =====================================================================================
def calm(big, small=''):
    return ('<section class="fq cq"><div class="w fq-i"><p class="cq-t">%s</p>%s</div></section>' % (big, ('<p class="cq-s">%s</p>' % small) if small else ''))


def pairs(sec):
    for pat in (r'<summary>(.*?)<i></i></summary><p>(.*?)</p>', r'<dt><span>(.*?)</span></dt><dd><span>(.*?)</span></dd>', r'<dt>(.*?)</dt><dd>(.*?)</dd>', r'<h3>(.*?)</h3><p>(.*?)</p>'):
        got = re.findall(pat, sec, re.S)
        if got:
            return got
    return []


OLDLINE = {'booking': ('The lead said yes. Then nobody picked a time.', 'A booked estimate is a job you can still win.'),
           'follow-up': ('A quote nobody chases is a job you gave away.', 'Each quote is followed up on a schedule and stops the moment there is an answer.'),
           'reviews': ('The shop with the reviews gets the call.', 'Most happy customers never leave a review because nobody asked.')}
CLEAN = [k for k in RHYTHM if k != 'integrations']


def clean(name, body):
    if name not in CLEAN:
        return body
    secs = re.findall(r'<section\b.*?</section>', body, re.S)
    kind = lambda x: KIND.get(re.match(r'<section class="([a-z0-9]+)', x).group(1), 'other')
    top = [x for x in secs if kind(x) == 'top'][0]; dia = [x for x in secs if kind(x) == 'sx'][:1]; fa_ = [x for x in secs if kind(x) == 'faq'][0]
    if name in X:
        prob = calm(ap(X[name][0][0]), ap(X[name][0][1]))
        wa, wb = (set(re.findall(r'[a-z]{4,}', t.lower())) for t in (X[name][0][0], BY[name]['line']))
        line_ = calm(ap(X[name][3])) if len(wa & wb) >= .5 * min(len(wa), len(wb)) else calm(ap(BY[name]['line']), ap(X[name][3]))
    else:
        st_ = [x for x in secs if kind(x) == 'st'][0]; m = re.search(r'<p class="st-t">(.*?) <span>(.*?)</span></p>', st_, re.S)
        prob = calm(m.group(1), m.group(2)); line_ = calm(*OLDLINE[name])
    if not dia:
        dia = [x for x in secs if kind(x) == 'sp'][:1]
    dia = [re.sub(r'^<section class="[^"]*"', '<section class="sx wh"', d, count=1) if d.startswith('<section class="sx') else d for d in dia]
    qa = pairs(fa_)[:3]; assert qa, name
    return top + prob + ''.join(dia) + line_ + qfold(qa).replace('<details open>', '<details>') + CL


CSS_CLEAN = r"""
.cq{border-top:1px solid var(--ln)}
.fq .cq-t{margin:0 auto;max-width:19em;font:400 clamp(27px,2.35vw,45px)/1.2 Georgia,"Times New Roman",serif;letter-spacing:-.018em;color:var(--ink);text-wrap:balance}
.fq .cq-t.fill span{color:#c9cbd0;transition:color .25s}.fq .cq-t.fill span.on{color:var(--ink)}
.fq .cq-s{margin:clamp(24px,2vw,38px) auto 0;max-width:34em;font-size:clamp(14.5px,.92vw,17px);line-height:1.5;color:var(--t2);text-wrap:balance}
.cq+.sx{border-top:0}.sx+.cq{border-top:1px solid var(--ln)}
@media(max-width:860px){.fq .cq-t{font-size:25px}}
"""

# =====================================================================================
# Full pass. Sam, after the clean pass: the pages need to be longer, carry more information, have their own designs, and some
# should have stronger transitions. So: every section a page had is back, the per-page rhythm rows are applied again, and each
# page gains what the old copy already had but the new pages never showed: the three signs, what we need from you and what we
# take care of, the points or the before/after if it was missing, its line in the homepage quote setting, and where it leads next.
# =====================================================================================
SIGNS_OLD = {'booking': ['Phone tag to find a time', 'Estimates nobody confirmed', 'Empty driveways'],
             'follow-up': ['Quotes sent and never mentioned again', 'Customers who say they forgot', 'No list of what is still open'],
             'reviews': ['Great jobs with no review to show for them', 'Asking only when you remember', 'A competitor with more stars and no better work']}
SHOWN = {'phone-agent', 'reminders', 'estimates', 'job-updates', 'referrals'}   # pages whose diagram already walks through the four points
YWT = {0: 't-wipe', 2: 't-door'}


SIGN_PIC = {'invoicing': ['<svg viewBox="0 0 296 190"><rect x="8" y="8" width="34" height="24"/><rect x="48" y="8" width="34" height="24"/><rect x="88" y="8" width="34" height="24"/><rect x="128" y="8" width="34" height="24"/><rect x="168" y="8" width="34" height="24"/><rect x="208" y="8" width="34" height="24"/><rect x="248" y="8" width="34" height="24"/><rect x="8" y="38" width="34" height="24"/><rect x="48" y="38" width="34" height="24"/><rect x="88" y="38" width="34" height="24"/><rect x="128" y="38" width="34" height="24"/><rect x="168" y="38" width="34" height="24"/><rect x="208" y="38" width="34" height="24"/><rect x="248" y="38" width="34" height="24"/><rect x="8" y="68" width="34" height="24"/><rect x="48" y="68" width="34" height="24"/><rect x="88" y="68" width="34" height="24"/><rect x="128" y="68" width="34" height="24"/><rect x="168" y="68" width="34" height="24"/><rect x="208" y="68" width="34" height="24"/><rect x="248" y="68" width="34" height="24"/><rect x="8" y="98" width="34" height="24"/><rect x="48" y="98" width="34" height="24"/><rect x="88" y="98" width="34" height="24"/><rect x="128" y="98" width="34" height="24"/><rect x="168" y="98" width="34" height="24"/><rect x="208" y="98" width="34" height="24"/><rect x="248" y="98" width="34" height="24"/><rect x="8" y="128" width="34" height="24"/><rect x="48" y="128" width="34" height="24"/><rect class="k" x="140" y="15" width="10" height="10"/><rect class="k" x="180" y="45" width="10" height="10"/><rect class="k" x="180" y="75" width="10" height="10"/><rect class="r" x="48" y="128" width="34" height="24"/><rect class="k" x="8" y="170" width="8" height="8"/><text x="22" y="178">JOB DONE</text><rect class="r" x="112" y="170" width="8" height="8"/><text x="126" y="178">INVOICED</text></svg>', '<svg viewBox="0 0 296 190"><rect x="8" y="8" width="280" height="150" rx="14"/><path class="d" d="M60 34 H264 a10 10 0 0 1 10 10 V96 a10 10 0 0 1 -10 10 H60 a10 10 0 0 1 -10 -10 V44 a10 10 0 0 1 10 -10 Z"/><path class="g" d="M66 54 H240 M66 70 H214 M66 86 H128"/><path d="M134 79 V93"/><path d="M24 132 H210"/><rect class="d" x="222" y="120" width="52" height="24" rx="7"/><text x="8" y="178">DRAFT, NOT SENT</text></svg>', '<svg viewBox="0 0 296 190"><rect x="8" y="8" width="280" height="150" rx="14"/><path d="M8 45 H288"/><path class="g" d="M26 27 H150"/><text class="q" x="262" y="32">?</text><path d="M8 83 H288"/><path class="g" d="M26 64 H118"/><text class="q" x="262" y="69">?</text><path d="M8 120 H288"/><path class="g" d="M26 102 H168"/><text class="q" x="262" y="107">?</text><path class="g" d="M26 139 H104"/><text class="q" x="262" y="144">?</text><text x="8" y="178">WHO OWES WHAT</text></svg>']}

SIGN_PIC['reviews'] = RVSGP
SIGN_SPLIT = {}   # split signs with a changing line drawing: tried on Booking, Sam rejected it ("looks bad")
SIGN_PIC['estimates'] = ['<svg viewBox="0 0 296 190"><rect x="8" y="8" width="150" height="150" rx="12"/><path class="g" d="M26 36 H120 M26 58 H140 M26 80 H104 M26 102 H132 M26 124 H92"/><circle cx="228" cy="74" r="46"/><path d="M228 74 V42 M228 74 L250 86"/><circle class="k" cx="228" cy="74" r="3"/><text class="q" x="204" y="146">11:40 PM</text><text x="8" y="178">WRITTEN AFTER HOURS</text></svg>', '<svg viewBox="0 0 296 190"><rect class="wf" x="12" y="10" width="208" height="46" rx="9"/><path class="g" d="M28 33 H120"/><text class="q" x="196" y="39">?</text><rect class="wf" x="30" y="42" width="208" height="46" rx="9"/><path class="g" d="M46 65 H160"/><text class="q" x="214" y="71">?</text><rect class="wf" x="48" y="74" width="208" height="46" rx="9"/><path class="g" d="M64 97 H156"/><text class="q" x="232" y="103">?</text><rect class="wf" x="66" y="106" width="208" height="46" rx="9"/><path class="g" d="M82 129 H196"/><text class="q" x="250" y="135">?</text><text x="8" y="178">SITE VISITS, NO PRICE YET</text></svg>', '<svg viewBox="0 0 296 190"><rect x="8" y="8" width="280" height="68" rx="12"/><rect class="k" x="24" y="34" width="14" height="14"/><path class="g" d="M52 41 H170"/><text x="212" y="45">SENT MON</text><rect class="d" x="8" y="90" width="280" height="68" rx="12"/><rect x="24" y="116" width="14" height="14"/><path class="g" d="M52 123 H150"/><text class="q" x="192" y="128">SENT FRI</text><text x="8" y="178">THEY CHOSE BY WEDNESDAY</text></svg>']
SIGN_PIC['lead-vetting'] = ['<svg viewBox="0 0 296 190"><rect class="k" x="16" y="118" width="16" height="16"/><path class="d" d="M32 126 C96 126 110 52 176 52 S236 60 256 52"/><circle cx="262" cy="50" r="15"/><path class="rs" d="M254 42 L270 58 M270 42 L254 58"/><text x="112" y="44">90 MILES</text><path d="M8 150 H288"/><text x="8" y="178">DROVE OUT, NOT A FIT</text></svg>', '<svg viewBox="0 0 296 190"><rect class="wf" x="10" y="10" width="190" height="42" rx="12"/><path class="g" d="M28 31 H140"/><text class="q" x="176" y="37">?</text><rect class="wf" x="54" y="62" width="190" height="42" rx="12"/><path class="g" d="M72 83 H184"/><text class="q" x="220" y="89">?</text><rect class="wf" x="98" y="114" width="190" height="42" rx="12"/><path class="g" d="M116 135 H228"/><text class="q" x="264" y="141">?</text><text x="8" y="178">ASKED AGAIN, EVERY CALL</text></svg>', '<svg viewBox="0 0 296 190"><path d="M8 126 H288"/><rect class="o" x="14" y="88" width="28" height="28" rx="4"/><rect class="o" x="52" y="88" width="28" height="28" rx="4"/><rect class="o" x="90" y="88" width="28" height="28" rx="4"/><rect class="o" x="128" y="88" width="28" height="28" rx="4"/><rect class="o" x="166" y="88" width="28" height="28" rx="4"/><rect class="b" x="204" y="88" width="28" height="28" rx="4"/><rect class="o" x="242" y="88" width="28" height="28" rx="4"/><path class="d" d="M218 80 V52"/><text x="176" y="42">THE GOOD ONE</text><text x="14" y="76">FIRST IN LINE</text><text x="8" y="178">SIXTH IN THE QUEUE</text></svg>']


def signs_split(items, pics):   # three signs stacked on one side; on the other a line drawing that changes with them
    return ('<section class="sg sg3" data-live="3,3,3"><div class="w sg-i"><div class="sg3-l"><p class="sg-t">How you know you have it</p><ol>%s</ol></div>'
            '<div class="sg3-p" aria-hidden="true">%s</div></div></section>'
            % (''.join('<li data-sc="%d"><b>%s</b><u data-at="0"></u></li>' % (k, ap(t)) for k, t in enumerate(items)), ''.join(pics)))

def _scrows(sec):
    # the one-lead walk-through, done like the homepage's dark "Then we build whatever fixes it": the words scroll up on the left,
    # the picture on the right stays put and changes with them. Nothing pins; the page keeps scrolling.
    items = re.findall(r'<li class="sc-c[^"]*">(.*?)</li>', sec, re.S)
    r = sec[sec.index('<div class="sc-r">') + len('<div class="sc-r">'):]
    r = r[:r.rindex('</div></div></div></section>')]
    pics = []
    for ch in r.split('<div class="sc-s')[1:]:
        ch = ch[ch.index('</p>') + 4:]
        pics.append(ch[:ch.rindex('</div>')])
    n = len(items)
    left = ''.join('<div class="scr-x" style="--i:%d"><time>0%d</time>%s<div class="scr-m" aria-hidden="true">%s</div></div>' % (k, k + 1, it, p) for k, (it, p) in enumerate(zip(items, pics)))
    right = ''.join('<div class="scr-k" style="--i:%d">%s</div>' % (k, p) for k, p in enumerate(pics))
    return ('<section class="scr" style="--n:%d"><div class="scr-o"><p>Follow one lead through the business.</p></div>'
            '<div class="w scr-g" data-sp><div class="scr-w">%s</div><div class="scr-a" aria-hidden="true"><div class="scr-f">%s</div></div></div><div class="w scr-e"></div></section>' % (n, left, right))


def signs_pic(items, pics):   # the same three signs, each beside a small line drawing of it
    return ('<section class="sg sgp"><div class="w sg-i"><p class="sg-t">How you know you have it</p><ol>%s</ol></div></section>'
            % ''.join('<li><span aria-hidden="true">%s</span><b>%s</b></li>' % (pic, ap(t)) for pic, t in zip(pics, items)))


def signs_sec(items, v):
    return ('<section class="sg sg%d"><div class="w sg-i"><p class="sg-t">How you know you have it</p><ol>%s</ol></div></section>' % (v, ''.join('<li>%s</li>' % ap(t) for t in items)))


def yw_sec(group, v):
    need, take = pages2.YW[group]
    col = lambda t, items: '<div><h3>%s</h3><ul>%s</ul></div>' % (t, ''.join('<li>%s</li>' % ap(x) for x in items))
    return '<section class="yw yw%d %s"><div class="w yw-g">%s%s</div></section>' % (v, YWT.get(v, ''), col('What we need from you', need), col('What we take care of', take))


def next_sec(name):
    sib = ORDER[BY[name]['group']]; i = sib.index(name); others = [sib[(i + k) % len(sib)] for k in range(1, len(sib))][:3]
    if len(others) < 3:
        others += [x for x in ('answering', 'booking', 'follow-up', 'reviews') if x != name and x not in others][:3 - len(others)]
    return ('<section class="nx"><div class="w nx-i"><p class="nx-t">Works with the rest.</p><div class="nx-g"><div class="on"><b>%s</b><span>%s</span></div>%s</div></div></section>'
            % (BY[name]['name'], ap(BY[name]['short']), ''.join('<a href="/%s"><b>%s</b><span>%s</span></a>' % (o, BY[o]['name'], ap(BY[o]['short'])) for o in others)))


HAND = {'estimates', 'reviews', 'invoicing', 'lead-vetting'}
def full(name, body):
    if name not in CLEAN:
        return body
    i = CLEAN.index(name); body = restyle(name, body)
    secs = re.findall(r'<section\b.*?</section>', body, re.S)
    kind = lambda x: KIND.get(re.match(r'<section class="([a-z0-9]+)', x).group(1), 'other')
    top = [x for x in secs if kind(x) == 'top']; fa_ = [x for x in secs if kind(x) == 'faq']; mid = [x for x in secs if kind(x) not in ('top', 'faq', 'cl')]
    kinds = [kind(x) for x in mid]; p = BY[name]; mods = RHYTHM[name][1]
    sg = signs_sec(X[name][1] if name in X else SIGNS_OLD[name], i % 3)
    if name in SIGN_SPLIT:
        sg = signs_split(X[name][1] if name in X else SIGNS_OLD[name], SIGN_SPLIT[name])
    if name in SIGN_PIC:
        sg = signs_pic(X[name][1] if name in X else SIGNS_OLD[name], SIGN_PIC[name])
    wa = set()
    if name in X:   # a page should not say the same sentence twice
        wa = set(re.findall(r'[a-z]{4,}', X[name][0][0].lower()))
        same = lambda x: len(wa & set(re.findall(r'[a-z]{4,}', re.sub(r'<[^>]+>', ' ', x).lower()))) >= .5 * len(wa)
        mid = [x for x in mid if not (kind(x) == 'bl' and same(x))]
    if name != 'phone-agent':   # its Recents card already shows the three signs
        mid.insert(([kind(x) for x in mid].index('st') + 1) if 'st' in kinds else 1, sg)
    extra = []
    if 'does' in p and 'pg' not in kinds and name not in SHOWN:
        extra.append(numbered(p['does']).replace('<section class="pg ', '<section class="pg %s ' % ('v-l' if i % 2 else ''), 1))
    if 'cmp' in p and not any('class="sw"' in x for x in mid):
        extra.append(H.split('What changes', 'Before and after.' if ap(X[name][3]) in body else ap(X[name][3]), '', swap(p['cmp'])).replace('<section class="sp"', '<section class="sp %s"' % ('v-f' if i % 2 else 's-dkp'), 1))
    if 'bl' not in kinds and 'line' in p:
        lw = set(re.findall(r'[a-z]{4,}', p['line'].lower())); first = ap(p['line']).split('.')[0]
        if not (len(lw & wa) >= .5 * len(lw) or first in body):
            extra.append(calm(ap(p['line'])))
    if name in HAND:   # pages rebuilt by hand carry their own sections; nothing automatic is added to them
        extra = []
    return ''.join(top + mid + extra + [yw_sec(p['group'], (i + 1) % 3)] + fa_ + [next_sec(name), CL])


CSS_FULL = r"""
/* the three signs, three ways */
.sg{border-top:1px solid var(--ln)}.sg-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(64px,5.4vw,104px) var(--pad)}
.sg-t{margin:0 0 clamp(20px,1.8vw,32px);font:500 12px/1 "Geist Mono",monospace;color:var(--t3)}
.sg ol{list-style:none;margin:0;padding:0;counter-reset:g}.sg li{counter-increment:g}
.sgp .sg-i{padding-top:clamp(48px,4.4vw,84px);padding-bottom:0}.sgp ol{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--ln)}
.sgp li{display:grid;align-content:start;gap:clamp(22px,2.2vw,40px);padding:clamp(28px,3vw,56px) clamp(20px,2.4vw,44px) clamp(40px,4vw,72px);border-left:1px solid var(--ln)}.sgp li:first-child{border-left:0;padding-left:0}
.sgp li span{display:block}.sgp svg{display:block;width:100%;max-width:330px;height:auto;overflow:visible}.sgp svg rect,.sgp svg path{fill:none;stroke:#17181a;stroke-width:1;vector-effect:non-scaling-stroke}
.sgp svg .k{fill:#17181a}.sgp svg .r{fill:#e5484e;stroke:#e5484e}.sgp svg .d{stroke-dasharray:4 4}.sgp svg .g{stroke:#c9cbd0;stroke-width:6;stroke-linecap:round}
.sgp svg text{font:500 9.5px/1 "Geist Mono",monospace;letter-spacing:.05em;fill:#75777d}.sgp svg text.q{font-size:15px;fill:#e5484e}
.sgp li b{display:block;max-width:13em;font-size:clamp(20px,1.65vw,30px);line-height:1.12;font-weight:540;letter-spacing:-.03em}
.sgp li b::before{content:"0" counter(g);display:block;margin-bottom:12px;font:500 12px/1 "Geist Mono",monospace;color:var(--red);letter-spacing:0}
@media(max-width:860px){.sgp svg text{display:none}.sgp ol{grid-template-columns:minmax(0,1fr)}.sgp li{grid-template-columns:120px minmax(0,1fr);align-items:center;gap:18px;padding:22px 0;border-left:0;border-top:1px solid var(--ln)}.sgp li:first-child{border-top:0}.sgp .sg-i{padding-bottom:20px}}
.sgp svg circle{fill:none;stroke:#17181a;stroke-width:1;vector-effect:non-scaling-stroke}.sgp svg circle.k{fill:#17181a}.sgp svg .wf{fill:#fff}.sgp svg .b{fill:#266df1;stroke:#266df1}.sgp svg .rs{stroke:#e5484e;stroke-width:1.5}
.sgp li b{font:400 clamp(22px,1.9vw,32px)/1.12 Georgia,"Times New Roman",serif;letter-spacing:-.015em;max-width:12em}.sgp li b::before{font-family:"Geist Mono",monospace}
.sg3{background:var(--dk);color:#fff;border-top:0}.sg3 .sg-i{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(30px,5vw,100px);align-items:center;border-color:var(--dl);padding-top:clamp(40px,4vw,70px);padding-bottom:clamp(90px,9vw,160px)}
.sg3 .sg-t{color:#8f9197}.sg3 ol{border-top:1px solid var(--dl)}.sg3 li{position:relative;padding:clamp(22px,2.2vw,36px) 0 clamp(22px,2.2vw,36px) 0;border-bottom:1px solid var(--dl);transition:opacity .4s}
.sg3 li b{display:block;font:400 clamp(26px,2.5vw,42px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:-.016em}.sg3 li b::before{content:"0" counter(g);display:block;margin-bottom:12px;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.05em;color:#8f9197}
.sg3 li u{position:absolute;left:0;bottom:-1px;height:1px;width:0;background:#fff}.sg3.live li:not(.on){opacity:.36}.sg3.live li.on u{animation:sg3u 4.2s linear both}
.sg3.live li u[data-at]:not(.in){display:block}
.sg3-p{position:relative;aspect-ratio:4/3;border-radius:16px;box-shadow:inset 0 0 0 1px var(--dl);background:#131416}.sg3-p svg{position:absolute;inset:0;width:100%;height:100%}
.sg3-p svg+svg{display:none}.sg3.live .sg3-p svg{display:none}.sg3.live .sg3-p svg.on{display:block}
.sg3-p path,.sg3-p circle,.sg3-p rect{fill:none;stroke:#fff;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round}
.sg3-p text{fill:#8f9197;stroke:none;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.06em;text-anchor:middle}.sg3-p .qm{fill:#e5484e;font-size:20px}
.sg3-p .rx{stroke:#e5484e;stroke-width:1.5}.sg3-p .q{stroke:#e5484e;stroke-dasharray:5 5}.sg3-p .dm{stroke:#5c5e63}.sg3-p .fl{stroke-dasharray:3 7;stroke:#a9abb0}
.sg3.live svg.on path[pathLength],.sg3.live svg.on circle[pathLength]{stroke-dasharray:1;stroke-dashoffset:1;animation:sg3d 1.2s cubic-bezier(.3,.7,.2,1) forwards}
.sg3.live svg.on .fl{animation:sg3f 1.1s linear infinite}.sg3.live svg.on .fl.b{animation-direction:reverse}.sg3.live svg.on .q,.sg3.live svg.on .qm,.sg3.live svg.on .rx{animation:sg3q 1.4s ease-in-out .9s infinite both}
.sg3.live svg.on text:not(.qm){animation:sg3t .6s ease .7s both}
@keyframes sg3d{to{stroke-dashoffset:0}}@keyframes sg3f{to{stroke-dashoffset:-20}}@keyframes sg3q{0%,100%{opacity:1}50%{opacity:.25}}@keyframes sg3t{from{opacity:0}to{opacity:1}}@keyframes sg3u{from{width:0}to{width:100%}}
@media(max-width:860px){.sg3 .sg-i{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){.sg3 *{animation:none!important}.sg3.live svg.on path[pathLength],.sg3.live svg.on circle[pathLength]{stroke-dashoffset:0}}
.sg0 li{display:flex;gap:clamp(18px,2vw,36px);align-items:baseline;padding:clamp(16px,1.5vw,28px) 0;border-top:1px solid var(--ln);font-size:clamp(22px,2vw,38px);line-height:1.12;font-weight:540;letter-spacing:-.03em}
.sg0 li::before{content:"0" counter(g);font:500 12px/1 "Geist Mono",monospace;color:var(--red);letter-spacing:0}
.sg1{background:linear-gradient(180deg,#f6f8ff,#e6ebfd)}.sg1 ol{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(12px,1.2vw,22px)}
.sg1 li{padding:clamp(20px,1.8vw,34px);border-radius:16px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.06),0 20px 40px -28px rgba(30,40,110,.4);font-size:clamp(17px,1.25vw,24px);line-height:1.2;font-weight:540;letter-spacing:-.02em}
.sg1 li::before{content:"";display:block;width:10px;height:10px;margin-bottom:clamp(28px,3vw,56px);border-radius:3px;background:var(--red)}
.sg2{background:var(--dk);color:#fff;border-top:0}.sg2 .sg-i{border-color:var(--dl)}.sg2 .sg-t{color:#8f9197}.sg2 ol{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
.sg2 li{padding:0 clamp(18px,2vw,36px) 0 0;font:400 clamp(21px,1.7vw,32px)/1.2 Georgia,serif;letter-spacing:-.014em}.sg2 li::before{content:counter(g);display:block;margin-bottom:14px;font:500 12px/1 "Geist Mono",monospace;color:#e5484d;letter-spacing:0}
/* what we need, what we take care of, three ways */
.yw{border-top:1px solid var(--ln)}.yw-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.yw-g>div{padding:clamp(64px,5.4vw,104px) var(--pad)}.yw-g>div+div{border-left:1px solid var(--ln)}
.yw h3{margin:0 0 clamp(20px,1.8vw,32px);font-size:clamp(25px,1.8vw,34px);font-weight:500;letter-spacing:-.028em}
.yw ul{list-style:none;margin:0;padding:0}.yw li{padding:clamp(13px,1.1vw,20px) 0;border-top:1px solid var(--ln);font-size:clamp(15.5px,1vw,19px);line-height:1.36;letter-spacing:-.01em}
.yw0{background:var(--dk);color:#fff;border-top:0}.yw0 .yw-g,.yw0 .yw-g>div,.yw0 li{border-color:var(--dl)}.yw0 li{color:#d6d7da}.yw0 .yw-g>div:first-child h3{color:#8f9197}
.yw1 .yw-g{gap:clamp(12px,1.2vw,22px);padding:clamp(64px,5.4vw,104px) var(--pad)}.yw1 .yw-g>div{padding:clamp(22px,2vw,38px);border:0;border-radius:18px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.06),0 20px 40px -28px rgba(30,40,80,.3)}
.yw1 .yw-g>div+div{background:var(--ink);color:#fff}.yw1 .yw-g>div+div li{border-color:rgba(255,255,255,.12)}
.yw2{background:linear-gradient(180deg,#f6f8ff,#e6ebfd)}.yw2 .yw-g>div+div h3{color:var(--blue)}.yw2 li{border-color:rgba(38,109,240,.16)}
/* two more ways in, both driven by the scroll */
.t-wipe{clip-path:circle(calc(6vmax + var(--p,1)*150vmax) at 50% 0)}
.t-door{clip-path:inset(0 calc((1 - var(--p,1))*36%) round calc((1 - var(--p,1))*40px))}
.cq+.yw,.sp+.yw{border-top:1px solid var(--ln)}
@media(max-width:860px){.sg1 ol,.sg2 ol,.yw-g{grid-template-columns:minmax(0,1fr)}.sg2 li{padding:0 0 22px}.sg0 li{font-size:22px}.yw-g>div{padding:44px var(--pad)}.yw-g>div+div{border-left:0;border-top:1px solid var(--ln)}.yw0 .yw-g>div+div{border-color:var(--dl)}.yw1 .yw-g{padding:44px var(--pad)}.yw1 .yw-g>div{padding:22px}}
"""

# =====================================================================================
# Pinned scenes. Sam: the most used pages should be much longer and more intricate, with other pages appearing inside them as
# pictures that build, move and change as you scroll. A stage pins to the screen; each scene is another page's picture, and its
# rows arrive one by one as the scroll moves through it. Without motion, or on a phone, the scenes are simply stacked.
# =====================================================================================
def stage(label, title, scenes):
    caps = ''.join('<li class="sc-c%s"><b>%s</b><span>%s</span>%s</li>' % (' on' if i == 0 else '', t, x, ('<a href="%s">%s %s</a>' % (href, link, ARROW)) if href else '') for i, (t, x, href, link, _) in enumerate(scenes))
    pics = ''.join('<div class="sc-s%s"><p class="sc-k"><b>%s</b> %s</p>%s</div>' % (' on' if i == 0 else '', t, x, g) for i, (t, x, _, _, g) in enumerate(scenes))
    return ('<section class="sc" style="--n:%d"><div class="sc-p"><div class="w sc-g"><div class="sc-l"><span class="lb">%s</span><p class="st-t">%s</p><div class="sc-x"><div class="sc-b"><i></i></div><ol>%s</ol></div></div><div class="sc-r">%s</div></div></div></section>'
            % (len(scenes), label, title, caps, pics))


LEAD = stage('One lead, start to finish', 'Follow one lead through the business.', [
    ('A call rings out. A reply goes out.', 'A missed call at 7:42 PM gets a text back in seconds, with times to pick from.', '', '', THREAD),
    ('It lands on your calendar.', 'The lead picks from times you are actually free. Reminders are set the moment it books.', '/booking', 'Booking', WEEK),
    ('The quote gets chased.', 'Days 2, 5 and 10, then monthly, until it is a yes or a no.', '/follow-up', 'Follow-up', QUOTE),
    ('The invoice goes out and gets paid.', 'Sent the day the job ends, with polite reminders until it is settled.', '/invoicing', 'Invoices', INVOICE),
    ('They get asked for a review.', 'A short text with a direct link, while the job is fresh.', '/reviews', 'Reviews', ASK)])
DAYAPP = stage('One day in the app', 'What it did while you were on the job.', [
    ('Every lead gets an answer in seconds.', 'Calls, texts, forms and lead sites. Day or night, the reply goes out from your number.', '/answering', 'Answering', INBOX),
    ('Estimates land on your calendar.', 'Leads pick from times you&rsquo;re actually free. You just show up.', '/booking', 'Booking', WEEK),
    ('Every quote gets chased.', 'Day 2, day 5, day 10, then monthly. It stops the moment they answer.', '/follow-up', 'Follow-up', OPEN),
    ('Invoices chase themselves.', 'Reminders go out with your own pay link until it&rsquo;s settled.', '/invoicing', 'Invoices', AGING),
    ('Your numbers, every Monday.', 'Leads in, jobs booked, quotes open, money owed and what needs you.', '/reports', 'Reports', REPORT_PH)])


def flag(name, body):
    secs = re.findall(r'<section\b.*?</section>', body, re.S)
    if ''.join(secs) != body:
        return body
    if name == 'answering':
        return ''.join((portal('bubble', '7:42 PM', 'A call rings out.', 'One lead, start to finish.') + LEAD) if x.startswith('<section class="hw"') else x for x in secs)
    if name == 'everything':
        return ''.join((portal('grid', 'What we build', 'Thirty-two builds.', 'Eight parts of a business.') + x) if x.startswith('<section class="bn"') else x for x in secs)
    if name == 'story':
        return re.sub(r'<section class="chp" data-k="(.)" data-n="(..)" data-t="([^"]*)"></section>', lambda m: wash(m.group(1), 'Chapter ' + m.group(2), m.group(3)), body)
    if name == 'software':
        return ''.join((portal('app', 'The app', 'Every lead, estimate, quote and invoice in one place.', 'One day in the app.') + DAYAPP.replace('<section class="sc"', '<section class="sc k2"', 1) + x) if 'class="duo"' in x else x for x in secs).replace(AUDITLINK, '<a class="btn q" href="/day">See one day, start to finish</a>', 1)
    return body


CSS_STAGE = r"""
.sc{background:var(--dk);color:#fff}
.sc-g{border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(72px,6vw,112px) var(--pad)}
.sc .lb{background:rgba(109,155,255,.16);color:#a9c4ff}.sc .st-t{color:#fff;max-width:12em;font-size:clamp(27px,1.95vw,37px)}
.sc-l ol,.sc-b{display:none}
.sc-r{display:grid;gap:clamp(40px,4vw,72px);margin-top:clamp(36px,3vw,56px)}
.sc-s{display:grid;gap:18px;justify-items:center}.sc-s>*{max-width:100%}
.sc-k{justify-self:start;margin:0;max-width:30em;font-size:clamp(15px,1vw,18px);line-height:1.4;color:#a3a5aa}.sc-k b{display:block;margin-bottom:4px;color:#fff;font-size:clamp(18px,1.3vw,24px);font-weight:540;letter-spacing:-.02em}
.sc .ph-k{display:none}
.sc .cd,.sc .rvw,.sc .ph-s{color:var(--ink)}
.sc.live{height:calc(var(--n)*82vh + 100vh)}
.sc.live .sc-p{position:sticky;top:0;height:100vh;display:flex;align-items:center}
.sc.live .sc-g{display:grid;grid-template-columns:minmax(0,.44fr) minmax(0,1fr);gap:clamp(28px,4vw,76px);align-items:center;width:min(1390px,calc(100vw - 200px));height:100%;padding-top:clamp(84px,7vh,110px);padding-bottom:clamp(28px,4vh,56px);box-sizing:border-box}
.sc.live .sc-k{display:none}
.sc.live .sc-x{position:relative;margin-top:clamp(28px,4vh,52px);padding-left:22px}
.sc.live .sc-b{display:block;position:absolute;left:0;top:6px;bottom:6px;width:2px;border-radius:1px;background:rgba(255,255,255,.14)}.sc-b i{display:block;width:100%;height:100%;background:#6d9bff;transform-origin:top;transform:scaleY(0)}
.sc.live ol{display:block;list-style:none;margin:0;padding:0}
.sc.live .sc-c{padding:clamp(9px,1.3vh,14px) 0;cursor:pointer;opacity:.38;transition:opacity .3s}.sc.live .sc-c.on{opacity:1;cursor:default}
.sc-c b{display:block;font-size:clamp(17px,1.25vw,23px);font-weight:540;letter-spacing:-.02em;line-height:1.16}
.sc-c span,.sc-c a{display:block;max-height:0;overflow:hidden;opacity:0;transition:max-height .45s,opacity .35s,margin .45s}
.sc-c span{max-width:24em;font-size:clamp(14px,.9vw,16.5px);line-height:1.4;color:#a3a5aa}
.sc-c a{display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:540;color:#a9c4ff}.sc-c a svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.sc-c.on span{max-height:6em;opacity:1;margin-top:8px}.sc-c.on a{max-height:2em;opacity:1;margin-top:10px}
.sc.live .sc-r{position:relative;display:block;margin:0;height:min(660px,74vh)}
.sc.live .sc-s{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;transform:translateY(56px) scale(.94);transition:opacity .4s,transform .7s cubic-bezier(.2,.7,.2,1);pointer-events:none}
.sc.live .sc-s.on{opacity:1;transform:none;pointer-events:auto}.sc.live .sc-s.past{transform:translateY(-56px) scale(.94)}
.sc.live .bi{opacity:0;transform:translateY(10px);transition:opacity .35s,transform .45s cubic-bezier(.2,.7,.2,1)}.sc.live .bi.in{opacity:1;transform:none}
.sc.live .wkc-g i.bi{transform:scale(.8)}.sc.live .wkc-g i.bi.in{transform:none}
@media(min-width:1700px){.sc.live .sc-s>*{zoom:1.12}}
@media(max-height:760px){.sc.live .sc-s>*{zoom:.86}}
"""

# =====================================================================================
# /day : a whole page that is only pictures and scroll. The sky behind it runs from dawn to night as you scroll, with a sun,
# clouds and stars; each chapter pins, its picture builds, then it clears and the sky changes before the next one arrives.
# Every line is existing copy from the build pages; the pictures are theirs too.
# =====================================================================================
# One side moves, the other stays. Two kinds of section, never both sides changing at once:
#   words()  the words scroll past on one side while one picture stays put on the other;
#   design() the words stay put while an abstract drawing (not a product picture) builds on the other side as you scroll.
# portal() is the homepage clock idea in other shapes: a pinned screen where the next dark section opens out of the light one.
def words(blocks, pic, flip=False):
    return ('<section class="wsc%s"><div class="w wsc-g"><div class="wsc-w">%s</div><div class="wsc-p"><div class="wsc-s">%s</div></div></div></section>'
            % (' f' if flip else '', ''.join('<div>%s<h2>%s</h2><p>%s</p></div>' % (('<time>%s</time>' % t) if t else '', a, b) for t, a, b in blocks), pic))


def design(kind, line_, small, href, link, dark_=False, cls=''):
    return ('<section class="dsn dsn-%s%s __CLS__" data-sp><div class="w dsn-g"><div class="dsn-t"><h2>%s</h2><p>%s</p><a class="btn q" href="%s">%s</a></div><div class="dsn-d">%s</div></div></section>'
            % (kind, ' dk' if dark_ else '', line_, small, href, link, DRAW[kind])).replace('__CLS__', cls)


OBJ = {   # kind: (what is drawn on the dark shape, counter format, counter end)
    'bubble': ('<i class="btl"></i><i class="d" style="--i:0"></i><i class="d" style="--i:1"></i><i class="d" style="--i:2"></i><i class="b b1"></i><i class="b b2"></i>', '0:0#', 9),
    'sheet': ('<i class="hd"></i>' + ''.join('<i class="srw" style="--i:%d;--y:%dpx;--l:%d%%"></i>' % (k, 110 + k * 40, w) for k, w in enumerate((52, 40, 46))) + '<i class="ru"></i><em>[Sent]</em>', '$#', 1850),
    'grid': (''.join('<i style="--i:%d"></i>' % k for k in range(32)), '# of 32', 32),
    'app': (H.mark + '<i class="rg"></i>', 'Cinder', 0),
    'bars': ('<i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i>', '$# a month', 6400),
    'cols': (''.join('<i style="--i:%d"></i>' % k for k in range(5)), '# of 5', 5),
}


def portal(kind, label, line_, title, count=True):
    body, fmt, to = OBJ[kind]
    if not count:
        fmt, to = '', 0
    return ('<section class="pt pt-%s" data-sp><div class="pt-s"><div class="pt-a"><span>[%s]</span><p>%s</p></div><div class="pt-d"><h2>%s</h2></div><div class="pt-o" aria-hidden="true">%s</div>'
            '<b class="pt-n" aria-hidden="true" data-fmt="%s" data-to="%d">%s</b></div></section>' % (kind, label, line_, title, body, fmt, to, fmt.replace('#', '0')))


_SUNY = {'a': 0, 'b': 96, 'c': -210}
def _sun(kind):
    # a flat colour panel with a hairline sun on a horizon: rising, setting, or overhead
    cy = 470 + _SUNY[kind]; cx = 1040
    return ('<svg class="wb-d" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><clipPath id="wbc-%s"><rect width="1440" height="470"/></clipPath></defs><g clip-path="url(#wbc-%s)">'
            '<circle class="s" cx="%d" cy="%d" r="150"/>%s</g><path d="M0 470 H1440"/>%s<rect class="q" x="%d" y="%d" width="7" height="7"/></svg>'
            % (kind, kind, cx, cy, ''.join('<circle class="o" cx="%d" cy="%d" r="%d"/>' % (cx, cy, r) for r in (210, 270, 330, 390)),
               ''.join('<path d="M%d 470 v%d"/>' % (x, 12 if (x // 60) % 4 == 0 else 7) for x in range(60, 1440, 60)), cx - 3.5, cy - 150 - 3.5))


def wash(kind, tag, title, small=''):
    # a soft colour-wash band that opens a chapter, then the page goes back to white
    return '<section class="wb wb-%s"><div class="wb-i"><p class="wb-k">[%s]</p><h2>%s</h2>%s</div></section>' % (kind, tag, title, ('<p>%s</p>' % small) if small else '')


import math
_ticks = ''.join('<line x1="200" y1="%d" x2="200" y2="%d" transform="rotate(%d 200 200)" style="--i:%.1f"/>' % (4, 18 if t % 5 == 0 else 11, t * 6, t * .8) for t in range(60))
_HOPS = [(40, 96, 'Day 2'), (96, 176, 'Day 5'), (176, 300, 'Day 10'), (300, 520, 'Monthly')]
DRAW = {
    'dial': '<svg viewBox="0 0 400 400" aria-hidden="true"><circle class="r0" cx="200" cy="200" r="196"/>%s<circle class="rd" cx="200" cy="200" r="150"/><circle class="rd" cx="200" cy="200" r="104"/><circle class="rd" cx="200" cy="200" r="58"/>'
            '<circle class="r1" cx="200" cy="200" r="150" transform="rotate(-90 200 200)" pathLength="1"/><path class="hx" d="M200 96 A104 104 0 0 1 290 252"/>'
            '<g class="hd"><line x1="200" y1="200" x2="200" y2="50"/><rect x="196.5" y="46.5" width="7" height="7"/></g><rect class="c" x="196.5" y="196.5" width="7" height="7"/></svg>' % _ticks,
    'stack': '<svg class="hop" viewBox="0 0 560 300" aria-hidden="true"><line class="bl" x1="20" y1="240" x2="540" y2="240"/>%s<rect class="sq" x="36.5" y="236.5" width="7" height="7"/><text x="40" y="266">Sent</text></svg>' % ''.join(
        '<path class="hp" style="--i:%d" pathLength="1" d="M%d 240 A%d %d 0 0 1 %d 240"/><line class="dr2" style="--i:%d" x1="%d" y1="%d" x2="%d" y2="240"/><rect class="sq" style="--i:%d" x="%.1f" y="236.5" width="7" height="7"/><text style="--i:%d" x="%d" y="266">%s</text>'
        % (k, a, (b - a) // 2, (b - a) // 2, b, k, (a + b) // 2, 240 - (b - a) // 2, (a + b) // 2, k, b - 3.5, k, b, t) for k, (a, b, t) in enumerate(_HOPS)),
    'dots': '<div class="dts" aria-hidden="true">%s</div>' % ''.join('<i class="%s" style="--i:%d"></i>' % ('b' if ORD % 9 == 0 else '', ORD) for ORD in [92, 32, 57, 22, 0, 99, 67, 90, 42, 14, 59, 78, 89, 24, 38, 26, 107, 87, 47, 1, 25, 48, 86, 10, 101, 75, 16, 52, 2, 56, 102, 77, 21, 49, 33, 60, 84, 51, 88, 66, 106, 58, 44, 62, 29, 20, 95, 34, 43, 31, 63, 65, 3, 61, 94, 45, 35, 76, 96, 100, 40, 36, 69, 13, 23, 39, 104, 18, 91, 37, 17, 71, 5, 82, 103, 105, 79, 73, 85, 98, 81, 80, 28, 15, 72, 97, 54, 70, 93, 30, 8, 53, 55, 11, 4, 27, 64, 7, 74, 46, 12, 68, 9, 6, 83, 50, 19, 41]),
}
DRAW['dotsfs'] = '<div class="dts" aria-hidden="true">%s</div>' % ''.join('<i class="%s" style="--i:%d"></i>' % ('b' if q % 11 == 0 else '', q) for q in [168, 249, 55, 180, 41, 67, 242, 12, 52, 209, 196, 176, 93, 128, 256, 216, 99, 46, 123, 156, 43, 56, 90, 14, 259, 147, 116, 89, 68, 138, 164, 237, 226, 38, 262, 105, 110, 122, 203, 57, 239, 244, 133, 192, 44, 42, 204, 60, 51, 134, 205, 219, 252, 220, 146, 213, 125, 64, 208, 160, 28, 222, 109, 72, 198, 158, 191, 35, 126, 91, 103, 154, 8, 170, 217, 233, 62, 236, 88, 82, 174, 165, 32, 202, 187, 171, 182, 6, 140, 136, 142, 221, 108, 87, 250, 70, 111, 258, 20, 24, 92, 121, 78, 148, 39, 19, 201, 251, 49, 188, 197, 106, 248, 129, 232, 224, 211, 223, 139, 76, 234, 31, 81, 190, 26, 11, 230, 247, 149, 214, 84, 186, 66, 113, 145, 37, 245, 246, 100, 47, 183, 5, 253, 173, 185, 184, 150, 179, 29, 240, 178, 33, 155, 130, 254, 229, 143, 45, 124, 119, 261, 2, 25, 63, 34, 30, 206, 235, 85, 79, 22, 86, 69, 172, 218, 161, 200, 18, 107, 257, 96, 120, 13, 53, 54, 0, 175, 4, 195, 98, 74, 193, 102, 27, 144, 17, 228, 73, 131, 58, 194, 80, 65, 181, 210, 141, 104, 71, 241, 117, 21, 169, 1, 127, 75, 163, 59, 132, 50, 215, 151, 112, 83, 118, 199, 7, 153, 61, 225, 255, 9, 15, 16, 135, 212, 3, 159, 40, 166, 157, 189, 167, 115, 101, 152, 10, 162, 177, 227, 207, 137, 23, 36, 77, 114, 48, 95, 243, 94, 97, 260, 263, 238, 231])

# =====================================================================================
# Line graphs. Sam, on Attio's architecture page: "i really like the way the line graphs look, anywhere we can use some of those
# on our site?" These are ours, in that register: hairlines, dotted drops to the axis, small square nodes, hatching, bracketed
# mono tags. Nothing is traced from theirs. Every chart is sample data and says so. The plot box is 0..100 both ways; the lines are
# an SVG stretched to the box with non-scaling strokes, and every label, node and hatch is HTML placed by percentage, so text and
# nodes keep their size on a phone. The solid line is wiped in left to right by --d; nodes, drops and tags arrive as it passes.
# =====================================================================================
def _dense(pts, n=18):
    xs = [a for a, _ in pts]; ys = [b for _, b in pts]; k = len(pts)
    dl = [(ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]) for i in range(k - 1)]
    m = [dl[0]] + [0 if dl[i - 1] * dl[i] <= 0 else (dl[i - 1] + dl[i]) / 2 for i in range(1, k - 1)] + [dl[-1]]
    for i in range(k - 1):
        if dl[i] == 0:
            m[i] = m[i + 1] = 0
        else:
            a, b = m[i] / dl[i], m[i + 1] / dl[i]; q = a * a + b * b
            if q > 9:
                t = 3 / q ** .5; m[i] = t * a * dl[i]; m[i + 1] = t * b * dl[i]
    out_ = []
    for i in range(k - 1):
        h = xs[i + 1] - xs[i]
        for j in range(n):
            t = j / n; t2 = t * t; t3 = t2 * t
            out_.append((xs[i] + h * t, (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1]))
    return out_ + [pts[-1]]


def _yat(line_, x):
    for (a, b), (c, d) in zip(line_, line_[1:]):
        if a <= x <= c:
            return b if c == a else b + (d - b) * (x - a) / (c - a)
    return line_[-1][1]


_poly = lambda pts: 'M' + ' L'.join('%.2f %.2f' % q for q in pts)
_ln = lambda d, c='ln': '<path class="%s" d="%s"/>' % (c, d)
_nd = lambda x, y, c='': '<i class="nd %s" style="left:%.2f%%;top:%.2f%%;--t:%.3f"></i>' % (c, x, y, min(x / 100, .9))
_pl = lambda x, y, text, c='', t=None: '<b class="lgp %s" style="left:%.2f%%;top:%.2f%%;--t:%.3f">[%s]</b>' % (c, x, y, min(x / 100 if t is None else t, .88), text)
_tk = lambda x, text, c='': '<span class="tk %s" style="left:%.2f%%">%s</span>' % (c, x, text)
_dr = lambda x, y: '<line class="dr" x1="%.2f" y1="%.2f" x2="%.2f" y2="100" style="--t:%.3f"/>' % (x, y, x, x / 100)
_hz = lambda x0, y0, x1, y1, c='', clip='': '<i class="hz %s" style="left:%.2f%%;top:%.2f%%;width:%.2f%%;height:%.2f%%;--t:%.3f%s"></i>' % (c, x0, y0, x1 - x0, y1 - y0, x0 / 100, clip)
_AX = '<path class="ax" d="M0 0 V100 H100"/>'


def _ticks(xs, labels):
    return ''.join(_tk(x, t, 'a' if i == 0 else ('z' if i == len(xs) - 1 else '')) for i, (x, t) in enumerate(zip(xs, labels)))


def _lg(base, solid, html, cap, legend=''):
    return ('<div class="lgr" aria-hidden="true"><p class="cp">%s</p>%s<svg viewBox="0 0 100 100" preserveAspectRatio="none">%s</svg><div class="lgr-w"><svg viewBox="0 0 100 100" preserveAspectRatio="none">%s</svg></div>%s</div>'
            % (cap, ('<p class="lgr-k">%s</p>' % legend) if legend else '', base, solid, html))


def linefig(title, tag, text, chart, cls='', extra=''):
    return ('<section class="lf %s"><div class="w lf-i"><div class="lf-t"><h2>%s</h2><p class="lf-k">[%s]</p><p>%s</p>%s</div><div class="lf-d" data-in>%s<p class="lf-n">Sample data, example business</p></div></div></section>'
            % (cls, title, tag, text, extra, chart))


def _g_follow():   # quotes still open after the quote is sent: followed up on days 2, 5 and 10, against left alone
    T = [0, 25, 50, 75, 100]; yv = lambda v: 100 - v * 9
    fu = _dense([(0, yv(10)), (25, yv(10)), (33.3, yv(7.9)), (50, yv(7.6)), (57, yv(5.6)), (75, yv(5.2)), (79, yv(3.6)), (87.5, yv(2.6)), (100, yv(2))])
    la = _dense([(0, yv(10)), (25, yv(9.8)), (50, yv(9.5)), (75, yv(9.2)), (100, yv(8.7))])
    base = _AX + _ln(_poly(la), 'l2') + ''.join(_dr(x, _yat(fu, x)) for x in T[1:4])
    html = (''.join(_nd(x, _yat(fu, x)) for x in T[1:4]) + _nd(100, yv(2), 'r') + _pl(100, yv(2) - 9, 'Followed up', 'e') + _pl(100, yv(8.7) + 9, 'Left alone', 'g e', .2)
            + _ticks(T, ['Sent', 'Day 2', 'Day 5', 'Day 10', 'Day 30']))
    return _lg(base, _ln(_poly(fu)), html, 'Quotes still waiting on an answer')


def _g_reviews():   # reviews counted over a year: every finished job asked, against asking when you remember
    inc = [3, 2, 3, 4, 3, 3, 4, 2, 3, 3, 4, 3]; tot = float(sum(inc)); yv = lambda v: 96 - v / tot * 84
    pts = [(0, 96)]; v = 0; risers = []
    for i, k in enumerate(inc):
        x = (i + 1) * 100 / 12.0; pts.append((x, yv(v))); v += k; pts.append((x, yv(v))); risers.append((x, yv(v)))
    rem = [(0, 96), (33.3, 96), (33.3, yv(2)), (75, yv(2)), (75, yv(3)), (100, yv(3))]
    base = _AX + _ln(_poly(rem), 'l2') + ''.join(_dr(x, y) for x, y in risers[:-1])
    html = (''.join(_nd(x, y, 'o') for x, y in risers[:-1]) + _nd(100, yv(tot), 'r') + _pl(96, yv(tot) - 2, 'Every job asked', 'e') + _pl(100, yv(3) - 8, 'Asked when you remember', 'g e', .2)
            + _ticks([0, 25, 50, 75, 100], ['Jan', 'Apr', 'Jul', 'Oct', 'Jan']))
    return _lg(base, _ln(_poly(pts)), html, 'Reviews on your profile')


def _g_invoice():   # what one job is owed: reminders on days 3 and 7, paid on day 9, against paid on day 41 when nobody asks
    T = [0, 25, 50, 75, 100]; top = 24
    base = _AX + _ln('M75 %d H100 V100' % top, 'l2')
    html = (_hz(75, top, 100, 100) + _nd(25, top) + _nd(50, top) + _nd(75, top, 'r') + _pl(25, top - 10, 'Reminder', 'g') + _pl(50, top - 10, 'Reminder', 'g') + _pl(75, top - 10, 'Paid')
            + _pl(87.5, (top + 100) / 2.0, 'The wait', 'g', .8) + _pl(98.5, 91, 'If nobody asks', 'g e', .86) + _ticks(T, ['Sent', 'Day 3', 'Day 7', 'Day 9', 'Day 41']))
    return _lg(base, _ln('M0 %d H75 V100' % top), html, 'What you are owed on one job')


def _g_reports():   # eight weeks of the Monday report: leads in, jobs booked, quotes open
    xs = [i * 100 / 7.0 for i in range(8)]; yv = lambda v: 100 - v * 5.6
    leads = _dense([(x, yv(v)) for x, v in zip(xs, [9, 11, 8, 12, 13, 11, 15, 14])]); jobs = _dense([(x, yv(v)) for x, v in zip(xs, [3, 4, 4, 5, 6, 5, 7, 7])])
    quotes = _dense([(x, yv(v)) for x, v in zip(xs, [6.4, 7.2, 6.6, 6.2, 5.4, 4.6, 4, 3])])
    base = _AX + ''.join('<path class="gr" d="M0 %d H100"/>' % y for y in (16, 44, 72)) + _ln(_poly(quotes), 'l2') + ''.join(_dr(x, _yat(jobs, x)) for x in xs[1:-1])
    html = (''.join(_nd(x, _yat(jobs, x), 'o') for x in xs[1:-1]) + _nd(100, yv(14), 'r') + _nd(100, yv(7), 'r')
            + _ticks(xs, ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8']))
    return _lg(base, _ln(_poly(leads)) + _ln(_poly(jobs), 'ln n2'), html, 'The last eight weeks',
               '<b class="lgp"><i></i>Leads in</b><b class="lgp"><i class="o"></i>Jobs booked</b><b class="lgp g"><i class="d"></i>Quotes open</b>')


def _g_answer():   # when leads come in across a day, with the hours you are on a job and the hours you are closed
    hx = lambda h: (h - 6) * 100 / 18.0; yv = lambda v: 100 - v * 12.6
    cur = _dense([(hx(h), yv(v)) for h, v in [(6, .6), (7.5, 2.2), (9, 4.6), (10.5, 5.2), (12, 3.6), (13.5, 3.2), (15, 3.9), (17, 5.4), (18.5, 6.2), (20, 5), (21.5, 3), (23, 1.4), (24, .8)]])
    def under(a, b):   # the area under the curve between two hours, as a clip polygon inside its own box
        x0, x1 = hx(a), hx(b); seg = [(x, y) for x, y in cur if x0 <= x <= x1]; seg = [(x0, _yat(cur, x0))] + seg + [(x1, _yat(cur, x1))]; ty = min(y for _, y in seg)
        poly = ','.join('%.1f%% %.1f%%' % ((x - x0) / (x1 - x0) * 100, (y - ty) / (100 - ty) * 100) for x, y in seg)
        return x0, ty, x1, ';clip-path:polygon(%s,100%% 100%%,0 100%%)' % poly
    a0, at, a1, ac = under(8, 17); b0, bt, b1, bc = under(18, 24)
    hrs = [7.2, 8.6, 9.7, 11, 12.6, 14.2, 15.8, 17.3, 18.4, 19.2, 20.3, 21.8]
    base = _AX + ''.join(_dr(hx(h), _yat(cur, hx(h))) for h in hrs)
    html = (_hz(a0, at, a1, 100, '', ac) + _hz(b0, bt, b1, 100, 'h2', bc) + ''.join(_nd(hx(h), _yat(cur, hx(h))) for h in hrs)
            + _pl((a0 + a1) / 2, 88, 'On a job', 'g') + _pl((b0 + b1) / 2, 88, 'Closed', 'g')
            + _ticks([hx(h) for h in (6, 9, 12, 15, 18, 21, 24)], ['6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM', '12 AM']))
    return _lg(base, _ln(_poly(cur)), html, 'When leads come in', '<b class="lgp"><i class="q"></i>Reply sent</b>')


def _g_audit():   # one business from first lead to paid, with the two biggest drops marked
    v = [100, 84, 70, 64, 30, 27]; yv = lambda a: 100 - a * .84; mid = [10, 30, 50, 70, 90]
    d = 'M0 %.1f' % yv(v[0]) + ''.join(' H%d V%.1f' % (x, yv(v[i + 1])) for i, x in enumerate(mid)) + ' H100'
    base = _AX + '<path class="l2" style="--t:.1" d="M10 %.1f H30"/><path class="l2" style="--t:.7" d="M70 %.1f H90"/>' % (yv(v[0]), yv(v[3]))
    html = (_hz(70, yv(v[3]), 90, yv(v[4])) + _hz(10, yv(v[0]), 30, yv(v[1]), 'h2') + ''.join(_nd(x, yv(v[i]), 'fl' if i == 3 else '') for i, x in enumerate(mid))
            + _pl(80, (yv(v[3]) + yv(v[4])) / 2, 'Fix this first', '', .72) + _pl(20, (yv(v[0]) + yv(v[1])) / 2, 'Then this', 'g', .2)
            + _ticks([0, 20, 40, 60, 80, 100], ['Leads', 'Answered', 'Booked', 'Quoted', 'Won', 'Paid']))
    return _lg(base, _ln(d), html, 'One business, taken apart')


FIGS = {   # page: (section it goes after, the figure)
    'follow-up': ('sg', linefig('Chased until it is a yes or a no.', 'Days 2, 5 and 10, then monthly', 'Each quote is followed up on a schedule and stops the moment there is an answer.', _g_follow())),
    'reports': ('sg', linefig('Your numbers, every Monday.', 'One short report each week', 'Leads in, jobs booked, quotes open, money owed and what needs you.', _g_reports(), 'f')),
    'answering': ('st', linefig('Day or night, the reply goes out from your number.', 'Calls, texts, forms and lead sites', 'Missed calls and new leads get a text back from your business in seconds, even after hours and while you are on a job.', _g_answer())),
    'everything': ('fq', linefig('The audit finds what to fix first.', 'Free, and built around your business', 'Each build is made for the business it goes into. Your free audit decides which ones you need.', _g_audit(), 'f', '<div class="cta">%s</div>' % BOOK)),
}


# ---- /free-audit : rebuilt section by section (Nov 27) ----
_fa_cal = ('<div class="xc"><div class="xc-h">%s</div><div class="xc-g">%s</div><p class="fa-k">[Fifteen minutes]<em>Example week</em></p></div>'
           % (''.join('<span>%s</span>' % d for d in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri')),
              ''.join('<i class="%s"></i>' % ('on' if k == 8 else 'tk' if k in (1, 5, 6, 12, 14) else '') for k in range(15))))
_fa_talk = ('<div class="xt">%s<p class="fa-k">[One call]<em>How your business runs</em></p></div>'
            % ''.join('<div class="%s" style="--i:%d"><i style="width:%d%%"></i>%s</div>' % ('r' if k % 2 else 'l', k, w, '<i style="width:%d%%"></i>' % w2 if w2 else '')
                      for k, (w, w2) in enumerate(((62, 0), (80, 46), (54, 0), (88, 60), (70, 0), (76, 38)))))
_fa_rep = ('<div class="xr"><div class="xr-h"><b></b><span>[Yours]</span></div>%s<div class="xr-f"><i></i><i></i><i></i></div><p class="fa-k">[The plan]<em>You keep it</em></p></div>'
           % ''.join('<div class="xr-r" style="--i:%d"><i style="width:%d%%"></i><b></b></div>' % (k, w) for k, w in enumerate((58, 72, 44, 66, 52))))
FA3 = ('<section class="fa3" data-sp><div class="w fa3-g"><div class="fa3-h"><span class="lb">How it works</span>'
       '<p class="st-t">Fifteen minutes, then it&rsquo;s yours. <span>No slides and no pitch deck. One call about how your business runs, and a short report you keep whether or not you work with us.</span></p></div>%s</div></section>'
       % ''.join('<figure class="fa3-f xf%d" aria-hidden="true">%s</figure><div class="fa3-t t%d"><span>[Step 0%d]</span><h3>%s</h3><p>%s</p></div>' % (k, fig, k, k, h, t)
                 for k, (fig, h, t) in enumerate(((_fa_cal, 'Book a time.', 'Pick a slot. Bring rough numbers: leads a month, your average job, how many quotes you close.'),
                                                  (_fa_talk, 'We walk your business.', 'Calls, forms, texts, estimates, quotes, invoices, reviews and the work done by hand, including after hours.'),
                                                  (_fa_rep, 'You keep the plan.', 'What it&rsquo;s costing you, a number on each finding, and what to fix first.')), 1)))
FAREP = ('<section class="hw far"><div class="w hw-g"><div class="hw-t"><span class="lb">What you leave with</span>'
         '<p class="st-t">A short report with a number on everything. <span>Made from your business, not from a template.</span></p>'
         '<ol>%s</ol></div><div class="hw-r" data-in>%s</div></div></section>'
         % (''.join('<li><div><b>%s</b><span>%s</span></div></li>' % x for x in [
             ('Every finding, mapped.', 'Each place a job or an hour can slip, checked against how you run today.'),
             ('A figure on each.', 'Worked out from your own numbers: leads a month, average job, how many quotes you close.'),
             ('The order to fix them.', 'Ranked by what each one costs you, so the first fix is the one that pays most.'),
             ('A plan that&rsquo;s yours.', 'Take it to anyone, or build it yourself.')]), H.FD))
FAWALK = ('<section class="faw"><div class="w faw-i"><div class="faw-h"><span class="lb">What we look at</span>'
          '<p class="st-t">The whole business, part by part. <span>Not only how fast you answer the phone. Eight places where jobs, money or hours go missing.</span></p></div>'
          '<p class="faw-n">First call</p><div class="faw-g" data-in>%s</div><p class="faw-n b">Last invoice, and after</p></div></section>'
          % ''.join('<div class="faw-c" style="--i:%d"><span>[%02d]</span><b>%s</b><p>%s</p></div>' % (k, k + 1, h, t) for k, (h, t) in enumerate((
              ('Getting found.', 'What your website and your Google listing bring in, and what they lose.'),
              ('How leads come in.', 'Calls, forms, Facebook, Angi, Thumbtack. Where each one lands and who sees it.'),
              ('How they get answered.', 'How long a new lead waits to hear back, including after hours.'),
              ('How estimates get booked.', 'Whether serious leads end up on your calendar and show up.'),
              ('How quotes get followed up.', 'Quotes sent and never chased.'),
              ('How you get paid.', 'When invoices go out, how long they wait, and who reminds anyone.'),
              ('What happens after the job.', 'Finished jobs with no review request, no referral ask and no repeat work.'),
              ('What&rsquo;s done by hand.', 'Every task someone repeats each week that could run on its own.')))))
FAUDIT = (H.inner_hero('The free audit', 'A full audit of your business, free.',
                       'We walk your business from the first call to the last invoice and show you what it&rsquo;s costing you, in dollars a month and hours a week, and what to fix first.',
                       H.BOOK + '<a class="btn q" href="/audit">Check your site in 60 seconds</a>', H.MAP)
          + FA3 + FAREP + FAWALK
          + H.split('What to bring', 'Rough numbers are fine.', 'You don&rsquo;t need a spreadsheet. If you know roughly these four things, we can do the rest on the call.',
                    H.facts('Bring these', 'Rough is fine', [('Leads a month', 'About 100', ''), ('Your average job', 'About $2,400', ''), ('Quotes you close', 'About 1 in 3', ''), ('Where leads come from', 'Google, Facebook, referrals', '')])
                    + '<p class="sd-n">Sample answers</p>')
          + H.faq('Questions.', [('Is it really free?', 'Yes. You keep the plan whether or not you work with us.'),
                                 ('How long is the call?', 'Fifteen minutes.'),
                                 ('Do I need to prepare?', 'Just rough numbers. We do the rest.'),
                                 ('What happens after?', 'If you want the fixes, we build them for your business and price them to it. If not, you keep everything we found.'),
                                 ('Rather write?', 'Email <a href="mailto:sam.cinderrevenue@gmail.com">sam.cinderrevenue@gmail.com</a>.')])
          + H.ask('Start with your website.', 'A free check of your site in 60 seconds, before the call.', 'Check your site', '/audit')
          + ('<section class="bk2" id="book"><div class="w bk2-i"><p class="st-t">Pick a time. <span>Fifteen minutes, on the phone or on video.</span></p>'
             '<iframe src="https://cal.com/audit-call/15min?embed=true&amp;theme=light" title="Book your free audit" loading="lazy"></iframe></div></section>')
          + H.CL)
CSS_FA = r"""
/* ---- three cards, each with a small picture above its line ---- */
.v3-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(64px,6vw,116px) 0 0}.v3 .st-t{max-width:26em;margin:0;padding:0 clamp(22px,3.1vw,60px) clamp(40px,4vw,72px)}
.v3-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--ln);border-bottom:1px solid var(--ln)}
.v3-g>div{padding:clamp(22px,2.2vw,40px) clamp(22px,2.4vw,44px) clamp(30px,3vw,54px);border-right:1px solid var(--ln)}.v3-g>div:last-child{border-right:0}
.v3-p{height:clamp(190px,15vw,240px);margin-bottom:clamp(22px,2vw,36px);display:grid;place-items:center;border-radius:10px;background:var(--g);box-shadow:inset 0 0 0 1px var(--ln)}
.v3-g b{display:block;font-size:clamp(16px,1.1vw,19px);font-weight:560;letter-spacing:-.015em}.v3-g span{display:block;margin-top:8px;max-width:24em;font-size:clamp(14px,.95vw,16.5px);line-height:1.42;color:var(--g2)}
.fv{width:78%;font-size:13px}.fv .hb{margin:0}.fv span{display:inline;margin:0;max-width:none;font-size:inherit;color:inherit}
.fv1>div{display:flex;gap:6px;margin-top:18px;padding-top:14px;border-top:1px solid var(--ink);position:relative}.fv1 i{flex:1;padding:7px 0;border-radius:6px;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;text-align:center}
.fv1 i:first-child{background:var(--ink);color:#fff;box-shadow:none}
.fv2>div{display:grid;gap:6px;margin:14px 0 0 18%}.fv2 span{display:block;padding:8px 10px;border-radius:8px;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);font-weight:520}.fv2 span.k{background:var(--ink);color:#fff;box-shadow:none}
.fv3{display:grid;gap:10px;padding:16px;border-radius:10px;background:#fff;box-shadow:0 0 0 1px var(--ln);box-sizing:border-box}.fv3 p{margin:0;display:flex;justify-content:space-between;font-size:13px}.fv3 p b{font-size:13px;font-weight:560}
.fv3 em{font-style:normal;padding:9px 0;border-radius:7px;background:var(--ink);color:#fff;text-align:center;font-weight:560}.fv3 u{text-decoration:none;font:500 10.5px/1.3 "Geist Mono",monospace;color:var(--g2);text-align:center}
/* ---- a list on the left that steps through on its own; the window on the right follows it ---- */
.acd-g{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln);border-bottom:1px solid var(--ln)}
.acd-t{padding:clamp(48px,5vw,96px) clamp(22px,3.1vw,60px)}.acd-t .st-t{margin:18px 0 clamp(28px,3vw,52px);max-width:14em}
.acd-l>div{position:relative;padding:15px 0 15px 18px;border-left:1px solid var(--ln);color:var(--g3);transition:color .3s}.acd-l b{display:block;font-size:clamp(15.5px,1.05vw,18.5px);font-weight:540;letter-spacing:-.012em}
.acd-l span{display:block;max-height:0;overflow:hidden;font-size:clamp(14px,.95vw,16.5px);line-height:1.42;color:var(--g2);transition:max-height .4s,margin .4s}
.acd-l>div.on{color:var(--ink)}.acd-l>div.on span{max-height:4em;margin-top:6px}.acd-l u{position:absolute;left:-1px;top:0;bottom:0;width:2px;background:var(--ink);transform-origin:top}
.live .acd-l u.in{animation:acdp 4.2s linear both}@keyframes acdp{from{transform:scaleY(0)}}
.acd:not(.live) .acd-l>div{color:var(--ink)}.acd:not(.live) .acd-l span{max-height:none;margin-top:6px}
.acd-p{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:clamp(40px,4vw,80px) clamp(22px,3vw,56px);border-left:1px solid var(--ln);background:linear-gradient(180deg,#f4f5f9,#ececef)}
.acd-p .oq{width:100%;max-width:520px}.acd .oq-r{transition:background .3s,box-shadow .3s,opacity .3s}.acd.live .oq-r:not(.on){opacity:.42}.acd.live .oq-r.on{background:#fff;box-shadow:inset 2px 0 0 var(--ink)}
/* ---- the eight parts as one numbered grid ---- */
.pl8-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(72px,7vw,130px) 0 0;text-align:center}
.pl8 h2{margin:0;font-size:clamp(30px,3vw,54px);line-height:1.04;letter-spacing:-.04em;font-weight:600}.pl8-i>p{margin:14px 0 clamp(48px,5vw,90px);font-size:clamp(15.5px,1.1vw,19px);color:var(--g2)}
.pl8-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--ln);text-align:left}
.pl8-g a{position:relative;display:grid;gap:10px;padding:clamp(18px,1.6vw,28px) clamp(18px,1.8vw,32px) clamp(26px,2.4vw,44px);border-right:1px solid var(--ln);border-bottom:1px solid var(--ln);color:var(--ink);transition:background .2s}
.pl8-g a:nth-child(4n){border-right:0}.pl8-g a:hover{background:#fff}.pl8-g a.on{background:var(--g)}
.pl8-g span{font:500 11px/1 "Geist Mono",monospace;letter-spacing:.05em;color:var(--t3)}.pl8-g b{margin-top:clamp(14px,1.6vw,30px);font-size:clamp(16px,1.15vw,20px);font-weight:560;letter-spacing:-.015em}
.pl8-g em{font-style:normal;font-size:13.5px;color:var(--g2)}
@media(max-width:860px){.v3-g,.acd-g{grid-template-columns:minmax(0,1fr)}.v3-g>div{border-right:0;border-bottom:1px solid var(--ln)}.v3-g>div:last-child{border-bottom:0}.acd-p{border-left:0;border-top:1px solid var(--ln)}
.pl8-g{grid-template-columns:repeat(2,minmax(0,1fr))}.pl8-g a:nth-child(2n){border-right:0}}
/* ---- /estimates ---- */
.v3c .st-t{margin:0 auto;text-align:center}.v3c .v3-i{padding-top:clamp(72px,7vw,130px)}
.ev{width:76%;font-size:13px}.ev1>div{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ev1 i{aspect-ratio:1.2;border-radius:6px;box-shadow:inset 0 0 0 1px var(--ln);background:repeating-linear-gradient(135deg,#fff 0 5px,rgba(23,24,26,.06) 5px 6px)}
.ev1 p{display:flex;align-items:center;justify-content:space-between;height:46px;margin:14px 0 0;padding:0 12px;border-radius:23px;background:var(--ink)}.ev1 u{width:2px;border-radius:1px;background:#fff;text-decoration:none}
.ev2{background:#fff;border-radius:10px;box-shadow:0 0 0 1px var(--ln)}.ev2 p{display:flex;align-items:center;gap:10px;margin:0;padding:11px 14px;border-top:1px solid var(--ln)}.ev2 p:first-child{border-top:0}
.ev2 b{flex:1;font-size:13px;font-weight:540}.ev2 p span{margin:0;font:500 10.5px/1 "Geist Mono",monospace;color:var(--t3)}.ev2 i{width:44px;height:8px;border-radius:2px;background:var(--ink)}
.ev3{display:grid;gap:12px;text-align:center}.ev3 em{font-style:normal;padding:12px 0;border-radius:8px;background:var(--ink);color:#fff;font-weight:560;font-size:14px}.ev3 u{text-decoration:none;font:500 10.5px/1.3 "Geist Mono",monospace;color:var(--g2)}
.ewk{--q:var(--p,1)}.ewk-g{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(56px,6vw,110px) clamp(22px,3.1vw,60px)}
.ewk-f{margin:0 0 30px}.ewk-f .fa-k{margin:0 0 22px}
.ewk-x{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));border-bottom:1px solid var(--ink);padding-bottom:10px}.ewk-x span{font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--t3)}
.ewk-t{margin-top:clamp(30px,3vw,52px)}.ewk-t>b{display:block;margin-bottom:18px;font:400 clamp(20px,1.7vw,28px)/1.1 Georgia,serif;letter-spacing:-.01em}
.ewk-t>div{position:relative;height:30px;margin-right:6.25%}.ewk-t i{position:absolute;left:0;top:14px;height:2px;width:100%;background:var(--ink);transform-origin:left}
.ewk-t.a i{transform:scaleX(clamp(0,calc(var(--q)*1.25),1))}.ewk-t.b i{width:7%;background:#266df1;transform:scaleX(clamp(0,calc(var(--q)*9),1))}
.ewk-t em{position:absolute;top:2px;font-style:normal;font-size:12px;font-weight:560;padding:6px 9px;border-radius:6px;white-space:nowrap}
.ewk-t.a em{left:100%;transform:translateX(-50%);background:var(--ink);color:#fff;opacity:clamp(0,calc(var(--q)*12 - 9.4),1)}
.ewk-t.b em{left:7%;margin-left:8px;background:#266df1;color:#fff;opacity:clamp(0,calc(var(--q)*9 - 1),1)}
.ewk-t u{position:absolute;left:var(--x);top:-12px;transform:translateX(-50%);text-decoration:none;font:500 10.5px/1 "Geist Mono",monospace;color:#e5484e;white-space:nowrap;opacity:clamp(0,calc(var(--q)*12 - 3 - var(--k)*2.9),1)}
.ewk-t u::after{content:"";position:absolute;left:50%;top:22px;width:9px;height:9px;margin-left:-4.5px;border-radius:50%;background:#e5484e;box-shadow:0 0 0 3px #fff}
.ewk-n{margin:30px 0 0;max-width:34em;font-size:14px;line-height:1.45;color:var(--g2)}
.ewk-c{margin-bottom:44px}.ewk-c span{display:block;font-size:clamp(15px,1.05vw,18px);color:var(--g2);text-decoration:line-through;text-decoration-color:#b4b7bf}
.ewk-c h3{margin:12px 0 0;max-width:13em;font:400 clamp(28px,3vw,54px)/1.06 Georgia,"Times New Roman",serif;letter-spacing:-.022em}
@media(min-width:861px){.ewk.sp-live{--q:var(--p,0)}
.ewk.sp-live .ewk-g{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);column-gap:clamp(40px,6vw,110px)}
.ewk.sp-live .ewk-f{grid-column:1;grid-row:1/4;position:sticky;top:calc(50vh - 170px);align-self:start;margin:0}
.ewk.sp-live .ewk-c{grid-column:2;min-height:70vh;margin:0;display:flex;flex-direction:column;justify-content:center}}
.acd-r .acd-t{order:2}.acd-r .acd-p{border-left:0;border-right:1px solid var(--ln)}
.esw{width:100%;max-width:520px}.esw-r{padding:14px 18px;border-top:1px solid var(--ln);transition:opacity .3s,background .3s,box-shadow .3s}.esw-r p{display:flex;justify-content:space-between;gap:14px;margin:0;padding:6px 0;font-size:14px}
.esw-r p b{font-weight:540}.esw-r p span,.esw-r>span{color:var(--g2);font-size:13px}.esw-r p.t b,.esw-r p.t span{font-size:17px;font-weight:600;color:var(--ink)}
.esw-r[data-sc="0"] p{display:block;font:400 17px/1.35 Georgia,serif}.esw-r[data-sc="0"]>span{font:500 10.5px/1 "Geist Mono",monospace;text-transform:uppercase;letter-spacing:.04em}
.esw-r[data-sc="3"]{display:flex;align-items:center;gap:14px}.esw-r em{font-style:normal;padding:9px 14px;border-radius:7px;background:var(--ink);color:#fff;font-weight:560;font-size:13.5px}
.acd.live .esw-r:not(.on){opacity:.4}.acd.live .esw-r.on{background:#fff;box-shadow:inset 2px 0 0 var(--ink)}.acd.live .esw-r[data-sc="3"]:not(.on)>span{visibility:hidden}
@media(max-width:860px){.acd-r .acd-t{order:0}.acd-r .acd-p{border-right:0}.ewk-x span{font-size:9px}}
.wn{padding-bottom:18px}.wn>p{margin:18px 18px 10px;font:400 clamp(18px,1.5vw,24px)/1.3 Georgia,"Times New Roman",serif;letter-spacing:-.01em}.wn>span{display:block;margin:0 18px;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--t3)}
.trd.fit div{padding-top:clamp(26px,2.2vw,40px)}.trd.fit b{position:relative;padding-top:22px}.trd.fit b::before{content:"";position:absolute;left:0;top:0;width:8px;height:8px;background:var(--ink)}
/* ---- /reviews ---- */
.rh{background:radial-gradient(120% 90% at 50% 0,#fff 30%,#eef1fb 78%,#e9e9ee)}.rh-i{position:relative;text-align:center;padding:clamp(120px,13vw,230px) var(--pad) clamp(150px,15vw,260px);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.rh h1{margin:18px auto 0;max-width:11em;font-size:clamp(40px,5.2vw,96px);line-height:.98;letter-spacing:-.05em;font-weight:600}.rh .sub{margin:20px auto 0;max-width:30em}.rh .cta{justify-content:center}
.rh-c{position:absolute;width:clamp(190px,17vw,260px);padding:14px 16px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 24px 50px -30px rgba(38,38,60,.45);text-align:left;font-size:13.5px}
.rh-c span{display:block;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--t3)}.rh-c b{display:block;margin-top:8px;font-size:15.5px;font-weight:560}
.rh-c p{margin:8px 0 0;line-height:1.38}.rh-c .sr5,.rh-c .sr5 svg{color:#f0a001;fill:#f0a001}
.rh-c.c1{left:5%;top:17%}.rh-c.c2{right:4%;top:24%}.rh-c.c3{left:9%;bottom:15%}.rh-c.c4{right:8%;bottom:12%}
.rh{overflow:hidden}.rh-i{padding-top:clamp(96px,9.4vw,160px);padding-bottom:0}.rh-c{z-index:2;width:clamp(176px,15.4vw,224px)}.rh-c.c1{left:1.5%;top:12%}.rh-c.c2{right:1.5%;top:19%}.rh-c.c3{left:1.5%;top:44%;bottom:auto}.rh-c.c4{right:1.5%;top:50%;bottom:auto}.rh h1{max-width:9em}
.rh-w{position:relative;width:min(880px,88%);margin:clamp(52px,5vw,88px) auto 0;border-radius:14px 14px 0 0;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.1),0 -30px 70px -40px rgba(38,38,60,.4);text-align:left}
.rh-wb{display:flex;align-items:center;gap:7px;height:44px;padding:0 16px;border-bottom:1px solid var(--ln);font-size:13px}.rh-wb i{width:10px;height:10px;border-radius:50%;background:#e3e4e8}.rh-wb b{margin-left:10px;font-weight:560}
.rh-wb em{margin-left:auto;font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;color:var(--t3)}
.rh-wg{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.6fr)}.rh-wn{padding:26px 26px 30px;border-right:1px solid var(--ln)}
.rh-wn b{display:block;font-size:clamp(54px,5.4vw,92px);line-height:.9;font-weight:500;letter-spacing:-.05em}.rh-wn span{display:block;margin-top:12px;font-size:15px;color:var(--t2)}
.rh-wn .sr5{margin-top:16px}.rh-wn .sr5 svg,.rh-wl .sr5 svg{fill:#f0a001;color:#f0a001}.rh-wn em{display:block;margin-top:16px;font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;letter-spacing:.04em;text-transform:uppercase;color:var(--t3)}
.rh-wl .rw{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:18px;padding:15px 22px;border-top:1px solid var(--ln)}.rh-wl .rw:first-child{border-top:0}
.rh-wl .rw i{height:7px;width:var(--w);border-radius:4px;background:#e3e4e8}.rh-wl time{font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--t3)}
.srx>div:not(.q) u{grid-column:1/-1;height:5px;border-radius:3px;background:var(--ln);text-decoration:none;position:relative}.srx>div:not(.q) u::after{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--w);min-width:5px;border-radius:3px;background:#b4b7bf}
.srx>div.on u::after{background:#266df1}.srx-k{margin:2px 4px 0;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--t3)}
@media(max-width:1100px){.rh-w{width:100%;margin-top:36px}}@media(max-width:560px){.rh-wg{grid-template-columns:minmax(0,1fr)}.rh-wn{border-right:0;border-bottom:1px solid var(--ln);padding:20px}.rh-wb em{display:none}.rh-wl .rw{padding:13px 16px;gap:12px}}
.rh-n{position:absolute;left:0;right:0;bottom:22px;margin:0;font:500 10.5px/1 "Geist Mono",monospace;color:var(--t3)}
.rvc{--a:clamp(0,calc(var(--p,1)/.5),1);--r:0;background:#fff;border-top:1px solid var(--ln);border-bottom:1px solid var(--ln)}.rvc-i{position:relative;overflow:hidden}
.rvc-f{position:relative;height:min(88vh,860px);border-left:1px solid var(--ln);border-right:1px solid var(--ln);box-sizing:border-box}
.rvc-f::before{content:"";position:absolute;left:0;right:0;top:0;height:54px;border-bottom:1px solid var(--ln);background:radial-gradient(circle,#d7d9e0 1px,transparent 1.4px) 0 0/9px 9px}
.rvc-g{position:absolute;inset:55px 0 0 0}.rvc-g svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.rvc-g path{fill:none;vector-effect:non-scaling-stroke}.rvc-g .hi{stroke:#266df1;stroke-width:2;clip-path:inset(-10% calc((1 - var(--a))*100%) -10% 0)}
.rvc-g .dr{stroke:#266df1;stroke-width:1;opacity:calc((.08 + .34*var(--x))*clamp(0,calc((var(--a) - var(--x))*18),1))}
.rvc-t{position:absolute;left:clamp(22px,4.2vw,60px);top:50%;transform:translateY(-46%);max-width:min(30em,52%);z-index:2}
.rvc-t .lb{background:#e4ebfe;color:#1f4fbe}.rvc-t .st-t{margin:22px 0 0;max-width:15em;font-size:clamp(24px,2.2vw,38px);line-height:1.12}
.rvc-s{display:grid;grid-template-columns:repeat(2,auto);justify-content:start;gap:clamp(22px,2.2vw,36px) clamp(36px,5vw,90px);margin-top:clamp(30px,3.4vw,58px)}
.rvc-s div{padding-left:22px;border-left:2px solid #266df1}.rvc-s b{display:block;font-size:clamp(24px,2.1vw,36px);font-weight:500;letter-spacing:-.02em;line-height:1}.rvc-s span{display:block;margin-top:8px;font-size:clamp(14px,1vw,17px);color:var(--t2)}
.rvc-n{margin:26px 0 0;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;color:var(--t3)}
.rvc-k{display:none}.rvc-g .ar{fill:color-mix(in srgb,#266df1 calc((1 - var(--r)*var(--r))*100%),var(--dk));opacity:clamp(0,calc(var(--r)*2.6),1)}
/* the graph is the hand-over: the view dives in under the curve until the blue is the whole screen, then it darkens into the next section */
.rvc.sp-live .rvc-f{transform-origin:86% 74%;transform:scale(calc(1 + var(--r)*var(--r)*var(--r)*44));will-change:transform}
.rvc.sp-live .rvc-t{opacity:calc(1 - var(--r)*5)}.rvc.sp-live .rvc-f::before{opacity:calc(1 - var(--r)*5)}
.rvc.sp-live .rvc-g .dr{opacity:calc((.08 + .34*var(--x))*clamp(0,calc((var(--a) - var(--x))*18),1)*(1 - var(--r)))}
.rvc.sp-live .rvc-i{background:color-mix(in srgb,#fff calc((1 - clamp(0,calc(var(--r)*3 - 2),1))*100%),var(--dk))}
@media(min-width:861px){.rvc.sp-live{height:240vh;--a:clamp(0,calc(var(--p,0)/.46),1);--r:clamp(0,calc((var(--p,0) - .6)/.4),1)}.rvc.sp-live .rvc-i{position:sticky;top:0;height:100vh;display:flex;align-items:center;justify-content:center}.rvc.sp-live .rvc-f{flex:none;margin:0 auto}}
.rvc{--a:1}.rvc-g .hi{clip-path:none}.rvc-g .dr{opacity:calc(.08 + .34*var(--x))}.rvc-g .lo{stroke:#b4b7bf;stroke-width:1.5;stroke-dasharray:5 5}
.rvc-g .ar{display:none}.rvc-a{position:absolute;inset:0;background:#266df1;opacity:.08;clip-path:polygon(0.00% 91.00%,2.00% 90.99%,4.00% 90.95%,6.00% 90.88%,8.00% 90.76%,10.00% 90.59%,12.00% 90.38%,14.00% 90.10%,16.00% 89.77%,18.00% 89.38%,20.00% 88.93%,22.00% 88.41%,24.00% 87.82%,26.00% 87.16%,28.00% 86.43%,30.00% 85.63%,32.00% 84.75%,34.00% 83.79%,36.00% 82.75%,38.00% 81.63%,40.00% 80.43%,42.00% 79.15%,44.00% 77.78%,46.00% 76.33%,48.00% 74.78%,50.00% 73.15%,52.00% 71.43%,54.00% 69.61%,56.00% 67.70%,58.00% 65.70%,60.00% 63.60%,62.00% 61.41%,64.00% 59.12%,66.00% 56.73%,68.00% 54.23%,70.00% 51.64%,72.00% 48.95%,74.00% 46.15%,76.00% 43.25%,78.00% 40.25%,80.00% 37.14%,82.00% 33.92%,84.00% 30.59%,86.00% 27.16%,88.00% 23.61%,90.00% 19.96%,92.00% 16.19%,94.00% 12.32%,96.00% 8.32%,98.00% 4.22%,100.00% 0.00%,100% 100%,0% 100%)}.rvc-e b{margin-left:9px;padding-left:9px;border-left:1px solid currentColor;font-weight:500;opacity:.8}.rvc-x{position:absolute;left:var(--x);bottom:10px;padding:5px 7px;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);border-radius:5px;font:500 10px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t2);white-space:nowrap}.rvc-x.r{left:auto;right:1%}.rvc-k p,.rvc-m{display:none}
.rvc-h{position:absolute;left:0;right:0;top:0;height:54px;margin:0;padding:0 clamp(22px,4.2vw,60px);display:flex;align-items:center;justify-content:space-between;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t2)}
.rvc-h span{padding:6px 8px;background:#fff}
.rvc-e{position:absolute;padding:7px 11px;border-radius:7px;font-size:13px;font-weight:560;white-space:nowrap;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);color:var(--t2)}
.rvc-e.a{right:9%;top:3.5%;background:#266df1;color:#fff;box-shadow:none}.rvc-e.b{right:14px;top:calc(80% - 44px)}
@media(min-width:861px){.rvc.sp-live{height:280vh;--a:1;--r:clamp(0,calc((var(--p,0) - .2)/.5),1);--e:calc(var(--r)*var(--r)*(3 - 2*var(--r)));--g1:clamp(0,calc((var(--p,0) - .68)/.2),1)}
.rvc.sp-live .rvc-f{transform:none;will-change:auto}.rvc.sp-live .rvc-i{background:#fff}
.rvc.sp-live .rvc-k{display:block;position:absolute;left:0;right:0;top:0;height:200vh;z-index:3;pointer-events:none;will-change:transform;background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px;clip-path:polygon(0% 46%,0.000% 42.17%,8.333% 42.17%,8.333% 38.33%,16.667% 38.33%,16.667% 34.50%,25.000% 34.50%,25.000% 30.67%,33.333% 30.67%,33.333% 26.83%,41.667% 26.83%,41.667% 23.00%,50.000% 23.00%,50.000% 19.17%,58.333% 19.17%,58.333% 15.33%,66.667% 15.33%,66.667% 11.50%,75.000% 11.50%,75.000% 7.67%,83.333% 7.67%,83.333% 3.83%,91.667% 3.83%,91.667% 0.00%,100.000% 0.00%,100% 100%,0% 100%);transform:translateY(calc(100vh - var(--e)*200vh))}
.rvc.sp-live .rvc-k p{display:block;position:absolute;left:0;right:0;top:calc(100vh + 46vh);margin:0 auto;padding:0 24px;max-width:13em;text-align:center;color:var(--ink);font-size:clamp(34px,4.4vw,84px);line-height:1.02;letter-spacing:-.045em;font-weight:600;transform:translateY(-50%)}
.rvc-k p span{color:#a3abbd}
.rvc.sp-live .rvc-m{position:absolute;left:0;right:0;top:calc(100vh + 46vh + clamp(120px,13vw,230px));display:block;text-align:center;opacity:var(--g1)}.rvc-m i{display:none}.rvc-m b{display:block;font-size:clamp(16px,1.2vw,20px);font-weight:560}
.rvc-m em{display:block;margin-top:8px;font-style:normal;font-size:clamp(15px,1.1vw,19px);color:var(--t2)}}
.rvc .rvc-g .hi{stroke:#266df1;stroke-width:1.75}.rvc .rvc-g .dr{stroke:#266df1;opacity:calc(.12 + .3*var(--x))}.rvc.sp-live .rvc-g .dr{opacity:calc(.12 + .3*var(--x))}.rvc .rvc-a{background:#266df1;opacity:.1;-webkit-mask:linear-gradient(90deg,transparent 15%,#000);mask:linear-gradient(90deg,transparent 15%,#000)}.rvc .rvc-e,.rvc .rvc-x,.rvc .rvc-h,.rvc .rvc-g .lo{display:none}.rvc .rvc-s div{border-left-width:1.5px}
.rvs svg path{fill:none;vector-effect:non-scaling-stroke}.rvs .hi2{stroke:#266df1;stroke-width:2}.rvs .lo2{stroke:#17181a;stroke-width:1.5}.rvs .bs{stroke:#17181a;stroke-width:1}
.rvs .vt{stroke:#266df1;stroke-width:1;opacity:.28}.rvs svg .fa{fill:#266df1;opacity:.06}.rvs svg .fb{fill:#17181a;opacity:.07}
.rvs-n{position:absolute;left:var(--x);bottom:var(--y);transform:translate(-100%,-6px);padding-right:7px;font:500 10.5px/1 "Geist Mono",monospace;color:#1f4fbe}
.rvs-m{position:absolute;left:var(--x);bottom:3.2%;transform:translateX(-50%);font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t3)}
.rvs-a,.rvs-b{position:absolute;margin:0}.rvs-a{left:47%;top:6%;max-width:15em}.rvs-a b{display:block;font-size:clamp(52px,6vw,112px);line-height:.92;font-weight:500;letter-spacing:-.05em;color:#266df1}
.rvs-a span{display:block;margin-top:12px;font-size:clamp(15px,1.15vw,19px);line-height:1.3;color:var(--t2)}
.rvs-b{right:3%;bottom:22%;display:flex;align-items:baseline;gap:10px;padding:9px 13px;border-radius:9px;background:#fff;box-shadow:inset 0 0 0 1px var(--ln)}.rvs-b b{font-size:22px;font-weight:560;letter-spacing:-.02em}.rvs-b span{font-size:13.5px;color:var(--t2)}
.rvc .rvc-t{top:39%;max-width:min(24em,29%)}.rvc .rvc-t .st-t{font-size:clamp(22px,1.9vw,32px)}.rvc .rvc-s{gap:clamp(16px,1.6vw,24px) clamp(20px,2.2vw,36px);margin-top:clamp(22px,2.4vw,38px)}.rvc .rvc-s div{padding-left:14px}.rvc .rvc-s span{font-size:13.5px}.rvc .rvc-s b{font-size:clamp(22px,1.8vw,30px)}
.rvc .rvc-f::before{display:none}.rvc .rvc-g{inset:0}
@media(max-width:860px){.rvs-n,.rvs-b{display:none}.rvs-m:nth-of-type(even){display:none}.rvc .rvc-t{top:auto;max-width:none}.rvc .rvc-g{inset:auto 0 0 0;height:62vw}.rvs-a{left:var(--pad);top:auto;bottom:calc(100% + 18px)}.rvs-a b{font-size:46px}.rvs-a b br{display:none}.rvc .rvc-f{padding:44px 0 calc(62vw + 150px)}}
@media(max-width:860px){.rvc-x{display:none}.rvc-e b{display:none}.rvc-e.b{display:none}.rvc-e.a{right:14px;top:-6px}}
.sgp svg .o{fill:none}.sgp svg .f{fill:#17181a}.sgp svg .t{stroke:#e3e4e8;stroke-width:5;stroke-linecap:round}.sgp svg .rb{stroke:#17181a;stroke-width:5;stroke-linecap:round}.sgp svg .kb{stroke:#e5484e;stroke-width:5;stroke-linecap:round}
.sgp svg rect.r{fill:none;stroke:#e5484e}
.rvp .rvp-l .rvp-n b{font:560 clamp(18px,1.45vw,25px)/1.12 Inter,system-ui,sans-serif;letter-spacing:-.025em}
.rq{width:78%;font-size:13px}.rq1{display:grid;justify-items:start}.rq1 p{display:flex;align-items:center;gap:12px;margin:0;padding:11px 14px;border-radius:9px;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);width:100%;box-sizing:border-box}
.rq1 time{font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;color:var(--t3)}.rq1 b{margin:0;font-size:13.5px}.rq1>i{width:1px;height:22px;margin-left:26px;background:var(--ink)}.rq1 p.k{background:#266df1;box-shadow:none}.rq1 p.k b,.rq1 p.k time{color:#fff}
.rq2>div{display:grid;grid-template-columns:repeat(17,minmax(0,1fr));gap:4px}.rq2 i{aspect-ratio:1;border-radius:2px;background:#266df1}.rq2 p{margin:14px 0 0;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--t2)}
.rq3{display:grid;gap:10px}.rq3 .hb{margin:0;max-width:none}.rq3 em{font-style:normal;justify-self:end;padding:9px 16px;border-radius:8px;background:#266df1;color:#fff;font-weight:560}
.rq3>div{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 14px;border-radius:9px;background:#fff;box-shadow:inset 0 0 0 1px var(--ln)}.rq3>div span{margin:0;font-size:13px;font-weight:540;color:var(--ink)}.rq3 .sr5 svg{fill:#f0a001;width:15px;height:15px}
.rvp{background:var(--dk);color:#fff}.rvp-i{border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(72px,7vw,130px) clamp(22px,3.1vw,60px) clamp(64px,6vw,110px)}
.rvp .st-t{margin:0 0 clamp(48px,5vw,90px);max-width:22em;color:#fff}.rvp .st-t span{color:#8f9197}
.rvp-l{position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:clamp(12px,1.4vw,26px)}.rvp-l>i{position:absolute;left:0;right:0;top:5px;height:1px;background:#3a3b40}
.rvp-n{position:relative;padding-top:34px;transition:opacity .4s}.rvp-n::before{content:"";position:absolute;left:0;top:0;width:11px;height:11px;background:#266df1;box-shadow:0 0 0 5px var(--dk)}
.rvp.live .rvp-n[data-hd]:not(.in){opacity:.28}.rvp.live .rvp-n[data-hd]:not(.in)::before{background:#5c5e63}.rvp.live .rvp-n[data-hd].in{animation:none;opacity:1}
.rvp-n span{display:block;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:#8f9197}.rvp-n b{display:block;margin-top:12px;font:400 clamp(20px,1.7vw,30px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:-.012em}
.rvp-n p{margin:12px 0 0;font-size:14px;line-height:1.4;color:#a9abb0}.rvp-n p.hb{max-width:none;background:#266df1;color:#fff;border-radius:12px 12px 12px 3px}.rvp-n .sr5{margin-top:14px}.rvp-n .sr5 svg{fill:#f0a001;width:20px;height:20px}
.rvp-t{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(20px,2.4vw,44px);margin-top:clamp(56px,6vw,100px);padding-top:clamp(24px,2.4vw,40px);border-top:1px solid var(--dl)}
.rvp-t b{display:block;font-size:clamp(16px,1.1vw,19px);font-weight:560}.rvp-t span{display:block;margin-top:8px;font-size:clamp(14px,.95vw,16.5px);line-height:1.42;color:#a9abb0}
.v3d{background:var(--dk);color:#fff}.v3d .st-t{color:#fff}.v3d .v3-i,.v3d .v3-g,.v3d .v3-g>div{border-color:var(--dl)}.v3d .st-t span{color:#8f9197}.v3d .v3-g span{color:#a9abb0}
.v3d .v3-p{background:#17181a;box-shadow:inset 0 0 0 1px var(--dl);color:var(--ink)}
.rv{width:76%;font-size:13px}.rv1{background:#fff;border-radius:10px;overflow:hidden}.rv1 p{display:flex;justify-content:space-between;margin:0;padding:12px 14px}.rv1 p span{margin:0;font-size:13px;color:var(--g2)}.rv1 p b{font-size:13px}
.rv1 p.k{background:#266df1;color:#fff}.rv1 p.k span{color:#fff}.rv2{display:grid;gap:10px}.rv2 .hb{margin:0;max-width:none;background:#2a2b30;color:#fff}.rv2 em{font-style:normal;justify-self:start;padding:8px 12px;border-radius:7px;background:#fff;font-weight:560}
.rv3{display:grid;gap:8px}.rv3>div{display:flex;justify-content:space-between;align-items:center;padding:11px 14px;border-radius:9px;background:#fff}.rv3>div b{font-size:14px}.rv3 .sr5,.rv3 .sr5 svg{color:#f0a001;fill:#f0a001}
.rv3>div.g{background:#232427;color:#8f9197}.rv3>div.g .sr5,.rv3>div.g .sr5 svg{color:#5c5e63;fill:#5c5e63}
.acd.live .srx>[data-sc]{transition:opacity .3s,box-shadow .3s}.acd.live .srx>[data-sc]:not(.on){opacity:.45}.acd .srx>div.on{background:#fff;box-shadow:inset 0 0 0 2px var(--ink),0 30px 60px -36px rgba(45,45,47,.5)}
.acd .acd-p .srx{width:100%;max-width:560px}
@media(max-width:1100px){.rh-i{padding-bottom:40px}.rh-c{position:static;width:auto;margin:10px auto 0;max-width:340px}.rh-c.c1{margin-top:36px}.rh-n{position:static;margin-top:16px}}
.rvp-h{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(30px,5vw,100px);align-items:start;margin-bottom:clamp(56px,6vw,104px)}
.rvp .rvp-h .st-t{margin:0 0 clamp(28px,3vw,48px)}.rvp-h .rvp-t{display:block;margin:0;padding:0;border-top:1px solid var(--dl)}.rvp-h .rvp-t>div{padding:16px 0;border-bottom:1px solid var(--dl)}
.rvq{padding:clamp(18px,1.8vw,28px);border-radius:14px;box-shadow:inset 0 0 0 1px var(--dl)}.rvq+.rvq{margin-top:14px}.rvq.on{box-shadow:inset 0 0 0 1px #266df1}
.rvq p{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:0 0 16px}.rvq p b{font-size:clamp(15px,1.1vw,18px);font-weight:560}
.rvq p span,.rvp-k{font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:#8f9197}
.rvq-g{display:grid;grid-template-columns:repeat(17,minmax(0,1fr));gap:clamp(4px,.45vw,7px)}
.rvq-g i,.rvp-k i{position:relative;aspect-ratio:1;border-radius:3px;box-shadow:inset 0 0 0 1px #3a3b40}.rvq-g i.a,.rvp-k i.a{background:#266df1;box-shadow:none}
.rvq-g i.s::after,.rvp-k i.s::after{content:"";position:absolute;inset:17%;background:#fff;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}
.rvp-k{display:flex;flex-wrap:wrap;align-items:center;gap:10px 22px;margin:18px 0 0}.rvp-k span{display:flex;align-items:center;gap:8px}.rvp-k i{width:14px}.rvp-k em{font-style:normal;margin-left:auto}
.rvp{background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px;color:var(--ink);border-bottom:1px solid var(--ln)}.rvp-i{border-color:var(--ln)}.rvp .st-t{color:var(--ink)}.rvp .st-t span{color:#9a9ca3}
.rvp-h .rvp-t,.rvp-h .rvp-t>div{border-color:var(--ln)}.rvp-t span{color:var(--t2)}.rvq{background:#fff;box-shadow:inset 0 0 0 1px var(--ln),0 20px 40px -32px rgba(30,40,80,.35)}.rvq.on{box-shadow:inset 0 0 0 1.5px #266df1,0 20px 40px -32px rgba(30,40,110,.45)}
.rvq p span,.rvp-k{color:var(--t2)}.rvq-g i,.rvp-k i{box-shadow:inset 0 0 0 1px #d5d8de;background:#fff}.rvq-g i.a,.rvp-k i.a{background:#266df1;box-shadow:none}
.rvp-l>i{background:var(--ink)}.rvp-n::before{box-shadow:0 0 0 5px #fff}.rvp.live .rvp-n[data-hd]:not(.in)::before{background:#c9cbd0}.rvp-n span{color:var(--t3)}.rvp-n p{color:var(--t2)}.rvp-n p.hb{color:#fff}
.rvqs{background:var(--dk);color:#fff}
.rvqs-i{border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(72px,7.4vw,140px) clamp(22px,3.1vw,60px)}
.rvqs-l{display:flex;justify-content:space-between;align-items:baseline;gap:16px;margin:0 0 clamp(22px,2.2vw,36px);font-size:clamp(20px,1.7vw,28px);font-weight:560;letter-spacing:-.025em}
.rvqs-l em{font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;letter-spacing:.04em;text-transform:uppercase;color:var(--t3)}
.rvqs-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(14px,1.6vw,26px)}.rvqs .rvq{margin:0;padding:clamp(22px,2.4vw,40px)}.rvqs .rvq p{margin:0 0 clamp(18px,1.8vw,28px)}.rvqs .rvq p b{font-size:clamp(17px,1.3vw,22px)}
.rvq-f{display:flex;align-items:baseline;gap:12px;margin-top:clamp(22px,2.2vw,36px);padding-top:clamp(16px,1.6vw,24px);border-top:1px solid var(--ln)}.rvq-f b{white-space:nowrap;font-size:clamp(34px,3.4vw,60px);line-height:.95;font-weight:500;letter-spacing:-.04em}
.rvq.on .rvq-f b{color:#266df1}.rvq-f span{font-size:clamp(14px,1vw,17px);color:var(--t2)}.rvqs .rvp-k{margin-top:clamp(18px,1.8vw,28px)}
.rvp{background:#fff}.rvp-i{padding-top:clamp(80px,8vw,150px);padding-bottom:clamp(80px,8vw,150px)}.rvp .st-t{margin:20px 0 clamp(56px,6vw,104px);max-width:18em}.rvp .rvp-t{border-color:var(--ln);margin-top:clamp(64px,7vw,120px)}
.rvp .lb{background:#eeeff2}
main:has(>.rh) .st .st-i{padding-top:clamp(84px,8.5vw,160px);padding-bottom:clamp(84px,8.5vw,160px)}main:has(>.rh) .sgp .sg-i{padding-top:clamp(64px,6vw,110px)}
main:has(>.rh) .acd,main:has(>.rh) .v3{border-top:1px solid var(--ln)}
.rvqs .rvqs-l em,.rvqs .rvp-k,.rvqs .rvq-f span{color:#8f9197}.rvqs .rvq{background:#17181a;box-shadow:inset 0 0 0 1px var(--dl)}.rvqs .rvq.on{box-shadow:inset 0 0 0 1.5px #266df1}.rvqs .rvq-g i,.rvqs .rvp-k i{background:transparent;box-shadow:inset 0 0 0 1px #3a3b40}.rvqs .rvq-g i.a,.rvqs .rvp-k i.a{background:#266df1;box-shadow:none}.rvqs .rvq-f{border-color:var(--dl)}.rvqs .rvq.on .rvq-f b{color:#7fa8f7}
.rh-i{padding-top:clamp(84px,8vw,136px)}.rh-s{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1.08fr);gap:clamp(12px,1.4vw,22px);align-items:start;width:min(1200px,97%);margin:clamp(40px,4vw,68px) auto -54px;text-align:left}
.rh-s .rh-w,.rh-s .rh-j{width:auto;margin:38px 0 0;border-radius:14px;box-shadow:0 0 0 1px rgba(23,24,26,.1),0 30px 60px -36px rgba(38,38,60,.45)}.rh-s .ph2{min-height:430px}
.rjr{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;padding:13px 16px;border-top:1px solid var(--ln)}.rh-j .rh-wb+.rjr{border-top:0}.rjr p{margin:0}.rjr b{display:block;font-size:14px;font-weight:560}.rjr span{display:block;margin-top:3px;font-size:12.5px;color:var(--t2)}
.rjr .c{display:flex;flex-direction:column;align-items:flex-end;gap:5px}.rjr u,.rvt-a u{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;background:#eeeff2;text-decoration:none;font-size:11.5px;font-weight:540;white-space:nowrap}
.rjr u.k,.rvt-a u.k{background:#266df1;color:#fff}.rjr u.s{background:#fff;box-shadow:inset 0 0 0 1px var(--ln)}.rjr u.s::before{content:"";width:10px;height:10px;margin-right:6px;background:#f0a001;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}
.ph2 .rh-b{width:fit-content;margin:8px 0 0;padding:8px 13px;border-radius:8px;background:#266df1;color:#fff;font-size:12.5px;font-weight:560}
.ph2 .rh-r{margin:14px 0 0 auto;width:fit-content;max-width:92%;padding:10px 12px;border-radius:12px 12px 3px 12px;background:var(--ink);color:#fff}.ph2 .rh-r .sr5 svg{fill:#f0a001;width:15px;height:15px}.ph2 .rh-r span{display:block;margin-top:6px;font-size:12.5px;line-height:1.35}
.ph2 .rh-k{margin:12px 0 0;text-align:center;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t2)}
.rvc .rvc-t{top:50%;max-width:min(24em,30%)}
.rvqs-s{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(14px,1.6vw,26px);margin:0 0 clamp(26px,2.8vw,44px);padding:clamp(18px,2vw,30px) 0;border-top:1px solid var(--dl);border-bottom:1px solid var(--dl)}
.rvqs-s div{padding-left:16px;border-left:1.5px solid #3a3b40}.rvqs-s b{display:block;font-size:clamp(24px,2.3vw,40px);line-height:1;font-weight:500;letter-spacing:-.03em}.rvqs-s span{display:block;margin-top:9px;font-size:clamp(13.5px,1vw,16px);color:#a9abb0}
.rvt{--s:5;background:#fff;border-top:1px solid var(--ln)}.rvt-g{display:grid;grid-template-columns:minmax(0,.86fr) minmax(0,1.14fr);gap:clamp(30px,5vw,100px);align-items:center;box-sizing:border-box;border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(64px,6vw,110px) clamp(22px,3.1vw,60px)}
.rvt .lb{background:#eeeff2}.rvt .st-t{margin:20px 0 0;max-width:13em}.rvt ol{list-style:none;margin:clamp(28px,3vw,48px) 0 0;padding:0;border-top:1px solid var(--ln)}
.rvt li{--on:1;position:relative;display:grid;grid-template-columns:7.2em minmax(0,1fr);gap:4px 14px;align-items:baseline;padding:15px 0 15px 16px;border-bottom:1px solid var(--ln);opacity:calc(.3 + .7*var(--on))}
.rvt li::before{content:"";position:absolute;left:0;top:-1px;bottom:-1px;width:2px;background:#266df1;opacity:var(--on)}.rvt li time{font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t3)}
.rvt li b{font-size:clamp(17px,1.35vw,23px);font-weight:560;letter-spacing:-.02em}.rvt li span{grid-column:2;font-size:14.5px;line-height:1.4;color:var(--t2)}
.rvt-p{position:relative;height:min(580px,66vh);border-radius:16px;background:linear-gradient(180deg,#f6f8ff,#e6ebfd)}
.rvt-p>*,.rvt-p .ph2>[style],.rvt-a u[style]{--v:clamp(0,calc((var(--s) - var(--i))*5 + 1),1);opacity:var(--v);transform:translateY(calc((1 - var(--v))*14px))}.rvt-p>.ph2{opacity:1;transform:none}
.rvt-a,.rvt-b{position:absolute;z-index:2;padding:16px 18px}.rvt-a{left:6%;top:11%;width:42%}.rvt-b{left:10%;bottom:11%;width:40%}
.rvt-a span,.rvt-b span{display:block;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t3)}.rvt-a b,.rvt-b b{display:block;margin-top:10px;font-size:16px;font-weight:560}
.rvt-a p{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 0}.rvt-b .sr5{margin-top:10px}.rvt-b .sr5 svg{fill:#f0a001;width:18px;height:18px}.rvt-b em{display:block;margin-top:10px;font-style:normal;font-size:13.5px;color:var(--t2)}
.rvt .ph2{position:absolute;left:auto;right:7%;top:8%;min-height:0;height:84%}
@media(min-width:861px){.rvt.sp-live{height:360vh;--s:calc(var(--p,0)*5.3)}.rvt.sp-live .rvt-i{position:sticky;top:0;height:100vh;display:flex;align-items:center}.rvt.sp-live .rvt-g{flex:none;min-height:100vh}
.rvt.sp-live li{--on:clamp(0,min(calc((var(--s) - var(--i))*8 + 1),calc((var(--i) + 1 - var(--s))*8)),1)}.rvt.sp-live li:last-child{--on:clamp(0,calc((var(--s) - 4)*8 + 1),1)}}
.rvp .rvp-i{padding-top:clamp(48px,5vw,90px);padding-bottom:clamp(64px,6.4vw,120px)}.rvp .rvp-t{margin-top:0;padding-top:0;border-top:0}
main:has(>.rh) .srx>div:not(.on):not(.q){opacity:1}main:has(>.rh) .srx>div:not(.on) b{color:var(--ink)}
@media(max-width:980px){.rh-s{grid-template-columns:minmax(0,1fr);margin-bottom:40px}.rh-s .ph2{justify-self:center;min-height:0;order:-1}.rh-s .rh-w,.rh-s .rh-j{margin-top:0}}
@media(max-width:860px){.rvqs-s{grid-template-columns:repeat(2,minmax(0,1fr))}.rvc .rvc-t{top:auto;max-width:none}.rvq-f{flex-wrap:wrap}.rvt-g{grid-template-columns:minmax(0,1fr)}.rvt-p{height:520px}.rvt-p{height:auto;padding:16px;display:grid;gap:12px}.rvt-p>*,.rvt .ph2{position:relative;inset:auto;width:auto;height:auto}.rvt .ph2{justify-self:center;width:230px;min-height:300px}.rvt li{grid-template-columns:minmax(0,1fr)}.rvt li span{grid-column:1}}
.rvd{background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px;border-top:1px solid var(--ln)}
.rvd-i{min-height:min(78vh,720px);display:grid;align-content:center;justify-items:center;gap:clamp(40px,5vw,84px);padding:clamp(90px,10vw,170px) 24px;text-align:center}
.rvd-s{margin:0;max-width:13em;font:400 clamp(38px,4.8vw,88px)/1.06 Georgia,"Times New Roman",serif;letter-spacing:-.022em;color:var(--ink)}.rvd-s span{color:#a3abbd}
.rvd-c{margin:0}.rvd-c b{display:block;font-size:clamp(16px,1.2vw,20px);font-weight:560}.rvd-c span{display:block;margin-top:8px;font-size:clamp(15px,1.1vw,19px);color:var(--t2)}
.rvqs-g .rvq.on .rvq-g i{opacity:clamp(.12,calc(var(--p,1)*3.2 - .5 - var(--k)*.045),1)}
.rvt.live li[data-hd]:not(.in){opacity:.34;animation:none}.rvt.live li[data-hd].in{animation:none;opacity:1}.rvt li{transition:opacity .35s}.rvt li::before{transition:opacity .35s}.rvt.live li:not(.in)::before{opacity:0}
.rvt li b{font:400 clamp(21px,1.7vw,29px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:-.012em}.rvt-g{padding-top:clamp(84px,8vw,150px);padding-bottom:clamp(84px,8vw,150px)}
.ivc{position:relative;overflow:hidden;background:#1b4fc0;color:#fff;min-height:min(76vh,700px);display:grid;place-items:center;padding:clamp(90px,10vw,170px) 24px clamp(150px,15vw,230px);box-sizing:border-box}
.ivc-g{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.2) 0 1px,transparent 1px calc(100%/24));clip-path:inset(0 calc((1 - clamp(0,calc(var(--p,1)*1.7),1))*100%) 0 0)}
.ivc-g::after{content:"";position:absolute;left:0;right:0;bottom:calc(64px + 30px);height:1px;background:rgba(255,255,255,.75)}
.ivc-g span{position:absolute;left:var(--x);bottom:64px;padding:20px 0 0;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:#fff;white-space:nowrap}
.ivc-g span::before{content:"";position:absolute;left:-4px;top:-4px;width:8px;height:8px;background:#fff}
.ivc-g span b{position:absolute;left:0;bottom:calc(100% + 16px);font:560 clamp(14px,1.15vw,18px)/1.15 Inter,system-ui,sans-serif;letter-spacing:-.01em;text-transform:none;white-space:nowrap}.ivc-g span:last-child b{left:auto;right:0}
.ivc-s{position:relative;margin:0;max-width:13em;text-align:center;font-size:clamp(34px,4.4vw,84px);line-height:1.02;letter-spacing:-.045em;font-weight:600}.ivc-s span{color:#b9cdfb}
@media(max-width:860px){.ivc-g span b{display:none}.ivc-g span:nth-child(2){display:none}}
main:has(>.rh) .st .st-i{text-align:center}main:has(>.rh) .st .lb,.rvc .rvc-t .lb,.rvt .lb,.rvqs-l em{padding:0;border-radius:0;background:none;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--t3)}
main:has(>.rh) .st .lb::before,.rvc .rvc-t .lb::before,.rvt .lb::before,.rvqs-l em::before{content:"["}main:has(>.rh) .st .lb::after,.rvc .rvc-t .lb::after,.rvt .lb::after,.rvqs-l em::after{content:"]"}
main:has(>.rh) .st .st-t{display:block;margin:24px auto 0;max-width:15em;font:400 clamp(34px,4.1vw,70px)/1.07 Georgia,"Times New Roman",serif;letter-spacing:-.022em}
main:has(>.rh) .st .st-t span{display:block;margin:clamp(22px,2.2vw,34px) auto 0;max-width:33em;font:400 clamp(16px,1.2vw,20px)/1.5 Inter,system-ui,sans-serif;letter-spacing:0;color:var(--t2)}
main:has(>.rh) .sgp li b{font:400 clamp(22px,1.9vw,32px)/1.12 Georgia,"Times New Roman",serif;letter-spacing:-.015em;max-width:12em}main:has(>.rh) .sgp li b::before{font-family:"Geist Mono",monospace}
.rvqs-l{display:flex;flex-direction:column-reverse;align-items:center;gap:22px;text-align:center;margin-bottom:clamp(40px,4.4vw,72px);font-size:clamp(34px,4.2vw,76px);line-height:1.02;font-weight:600;letter-spacing:-.045em}
.rvqs-s div:last-child b{color:#e5484e}.rvqs-s div:last-child{border-left-color:#e5484e}
.ivb .ivb-c .ivb-b.b i{background:#266df1;color:#fff}.ivb .ivb-c .ivb-b.y i{background:#f0a001;color:#fff}.ivb .ivb-c .ivb-b.r i{background:#e5484e;color:#fff}
.ivn .ivn-s u::before,.ivb .ivb-l p i,.ivh .ivh-l p i{background:#e5484e;box-shadow:none}.ivn .ivn-s u.b::before,.ivb .ivb-l p.b i,.ivh .ivh-l p.b i{background:#266df1}.ivn .ivn-s u.y::before,.ivb .ivb-l p.y i,.ivh .ivh-l p.y i{background:#f0a001}
.lvg .lb{padding:0;border-radius:0;background:none;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--t3)}.lvg .lb::before{content:"["}.lvg .lb::after{content:"]"}
.bkg{background:#fff;border-top:1px solid var(--ln)}.bkg-i{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(30px,5vw,100px);align-items:center;border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(80px,8vw,150px) clamp(22px,3.1vw,60px)}
.bkg .lb{padding:0;border-radius:0;background:none;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--t3)}.bkg .lb::before{content:"["}.bkg .lb::after{content:"]"}
.bkg .st-t{margin:22px 0 0;max-width:12em;font:400 clamp(30px,3.1vw,54px)/1.08 Georgia,"Times New Roman",serif;letter-spacing:-.02em}.bkg .st-t span{display:block;margin-top:.5em;font:400 clamp(16px,1.2vw,20px)/1.45 Inter,system-ui,sans-serif;letter-spacing:0;color:var(--t2)}
.bkg-s{display:grid;gap:0;margin-top:clamp(28px,3vw,48px);border-top:1px solid var(--ink)}.bkg-s div{display:flex;align-items:baseline;justify-content:space-between;gap:14px;padding:13px 0;border-bottom:1px solid var(--ln)}
.bkg-s b{font-size:clamp(20px,1.7vw,28px);font-weight:500;letter-spacing:-.025em}.bkg-s span{font-size:14.5px;color:var(--t2)}.bkg-s div:last-child b{color:#266df1}
.bkg-k{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;margin:22px 0 0;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t2)}.bkg-k span{display:flex;align-items:center;gap:7px}.bkg-k em{font-style:normal;color:var(--t3);width:100%}
.bkg-k i{width:13px;height:13px;border-radius:3px}.bkg-g i.j,.bkg-k i.j{background:repeating-linear-gradient(135deg,#e3e4e8 0 1px,#f3f3f5 1px 5px);box-shadow:inset 0 0 0 1px #e3e4e8}.bkg-g i.o,.bkg-k i.o{background:#fff;box-shadow:inset 0 0 0 1.5px #266df1;color:#1f4fbe}.bkg-g i.k,.bkg-k i.k{background:#266df1;box-shadow:none;color:#fff}
.bkg-g{display:grid;grid-template-columns:4.2em repeat(5,minmax(0,1fr));gap:5px}.bkg-g b{padding:0 0 10px;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t2);text-align:center}
.bkg-g u{align-self:center;text-decoration:none;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;color:var(--t3)}
.bkg-g i{display:grid;place-items:center;height:clamp(30px,4.4vh,42px);border-radius:6px;box-shadow:inset 0 0 0 1px var(--ln);font-style:normal;font-size:12px;font-weight:560;opacity:clamp(0,calc(var(--p,1)*4.4 - var(--k)*.14),1)}
@media(max-width:860px){.bkg-i{grid-template-columns:minmax(0,1fr)}.bkg-g{grid-template-columns:3.4em repeat(5,minmax(0,1fr));gap:3px}.bkg-g i{font-size:0;height:26px}}
.rlb{--q:clamp(0,calc(var(--p,1)*1.6 - .2),1)}.rlb-s{position:relative;height:64px;margin:clamp(10px,1.4vw,24px) 0 0}
.rlb-s span{position:absolute;left:7px;bottom:16px;width:calc(40% - 0px);height:9px;border:1px solid var(--ink);border-bottom:0;opacity:clamp(0,calc(var(--q)*5 - 2.2),1)}
.rlb-s b{position:absolute;left:0;bottom:20px;font-size:clamp(17px,1.3vw,22px);font-weight:560;letter-spacing:-.02em;white-space:nowrap}.rlb-s em{position:absolute;left:8.4em;bottom:23px;font-style:normal;font-size:14.5px;color:var(--t2);white-space:nowrap}
.rlx{position:relative;border-top-color:#dcdee3;counter-reset:r}.rlx::before{content:"";position:absolute;left:0;top:-2px;height:2px;width:calc(var(--q)*100%);background:var(--ink)}
.rlx li{counter-increment:r;--on:clamp(0,calc(var(--q)*5.2 - var(--i,0)),1)}.rlx li:nth-child(2){--i:1}.rlx li:nth-child(3){--i:2}.rlx li:nth-child(4){--i:3}.rlx li:nth-child(5){--i:4}
.rlx li::before{background:#fff;box-shadow:inset 0 0 0 2px #c9cbd0;border-radius:3px;z-index:1}.rlx li::after{content:"";position:absolute;left:0;top:-8px;width:14px;height:14px;border-radius:3px;background:var(--ink);opacity:var(--on);z-index:2}
.rlx li:last-child::before{background:#fff;box-shadow:inset 0 0 0 2px #c9cbd0}.rlx li:last-child::after{background:#266df1}
.rlx time,.rlx b{opacity:calc(.3 + .7*var(--on))}.rlx time::before{content:"0" counter(r) "  "}.rlx b{font:400 clamp(20px,1.6vw,28px)/1.14 Georgia,"Times New Roman",serif;letter-spacing:-.012em}
@media(max-width:860px){.rlb-s{display:none}.rlx::before{display:none}.rlx li{--on:1}.rlx li::after{left:-8px;top:0}}
.bkw{--q:clamp(0,calc(var(--p,1)*1.7 - .25),1);position:relative;width:100%;max-width:480px;padding-bottom:58px}.bkw .bkd{position:relative;z-index:2;max-width:none}
.bkw .bkd-t b{font-size:clamp(28px,2.6vw,42px)}.bkw .bkd-b p+p{opacity:clamp(0,calc(var(--q)*5.4 - var(--i,0)),1)}.bkw .bkd-b p:nth-child(3){--i:1}.bkw .bkd-b p:nth-child(4){--i:2}.bkw .bkd-b p:nth-child(5){--i:3}
.bkw .bkd-b p:nth-child(5) b{color:#1f4fbe}
.bkd-r{position:absolute;left:14px;right:14px;bottom:0;z-index:1;display:flex;align-items:center;gap:14px;margin:0;padding:26px 16px 14px;border-radius:0 0 12px 12px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 18px 34px -24px rgba(30,40,80,.4);font-size:13.5px;
transform:translateY(calc((1 - clamp(0,calc(var(--q)*5.4 - 4),1))*-46px));opacity:clamp(0,calc(var(--q)*5.4 - 4),1)}
.bkd-r time{font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t3);white-space:nowrap}.bkd-r span{flex:1;font-weight:540}.bkd-r i{flex:none;width:9px;height:9px;border-radius:50%;background:#266df1}
main:has(.bkw) .sp .lb{padding:0;border-radius:0;background:none;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--t3)}main:has(.bkw) .sp .lb::before{content:"["}main:has(.bkw) .sp .lb::after{content:"]"}
main:has(.bkw) .fa-g{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
main:has(.bkw) .fa-t{display:grid;align-content:center;min-height:clamp(420px,46vw,640px);padding:clamp(56px,6vw,110px) clamp(22px,3.1vw,60px);background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}
main:has(.bkw) .fa-t .st-t{margin:0;font:400 clamp(52px,6.4vw,112px)/.98 Georgia,"Times New Roman",serif;letter-spacing:-.03em}
main:has(.bkw) .fa-t .st-t::before{content:"[Booking]";display:block;margin-bottom:26px;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--t3)}
main:has(.bkw) .fa dl{display:grid;align-content:center;padding:clamp(40px,4vw,72px) clamp(22px,3.1vw,60px);counter-reset:q;background:#fff}
main:has(.bkw) .fa dl div{display:grid;grid-template-columns:3.2em minmax(0,1fr);gap:8px 0;padding:clamp(22px,2.2vw,36px) 0;counter-increment:q}
main:has(.bkw) .fa dl div::before{content:"0" counter(q);grid-row:1/3;padding-top:.5em;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.06em;color:var(--t3)}
main:has(.bkw) .fa dt{font-size:clamp(20px,1.7vw,29px);line-height:1.15;font-weight:560;letter-spacing:-.025em}main:has(.bkw) .fa dd{grid-column:2;font-size:clamp(15.5px,1.1vw,18.5px);line-height:1.45;color:var(--t2)}
@media(max-width:860px){main:has(.bkw) .fa-g{grid-template-columns:minmax(0,1fr)}main:has(.bkw) .fa-t{min-height:0;padding:56px var(--pad)}main:has(.bkw) .fa dl{padding:20px var(--pad) 48px}}
main:has(.bkw) .ic-g{grid-template-columns:minmax(0,1fr)}main:has(.bkw) .ic-t{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:end;gap:20px;padding:clamp(80px,8vw,150px) clamp(22px,3.1vw,60px) clamp(40px,4.4vw,76px)}
main:has(.bkw) .ic-t .lb{justify-self:start;align-self:start;padding:0;border-radius:0;background:none;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--t3)}main:has(.bkw) .ic-t .lb::before{content:"["}main:has(.bkw) .ic-t .lb::after{content:"]"}
main:has(.bkw) .ic-t .st-t{grid-column:1/-1;margin:0;max-width:13em;font-size:clamp(34px,4.2vw,76px);line-height:1.02;letter-spacing:-.045em;font-weight:600}
main:has(.bkw) .ic ul{grid-template-columns:repeat(3,minmax(0,1fr));align-content:stretch;padding:0;border-left:0;border-top:1px solid var(--ln);counter-reset:c}
main:has(.bkw) .ic li{display:block;counter-increment:c;padding:clamp(22px,2.2vw,36px) clamp(22px,2.4vw,44px) clamp(34px,3.4vw,60px);border-top:0;border-right:1px solid var(--ln);border-bottom:1px solid var(--ln);font-size:clamp(17px,1.25vw,22px);line-height:1.28;font-weight:540;letter-spacing:-.018em}
main:has(.bkw) .ic li:nth-child(3n){border-right:0}main:has(.bkw) .ic li:nth-child(n+4){border-bottom:0}
main:has(.bkw) .ic li svg{display:none}main:has(.bkw) .ic li::before{content:"0" counter(c);display:flex;align-items:center;gap:10px;margin-bottom:clamp(34px,3.8vw,68px);font:500 11px/1 "Geist Mono",monospace;letter-spacing:.06em;color:var(--t3)}
main:has(.bkw) .ic li span{display:block;max-width:15em}main:has(.bkw) .ic li:last-child{background:var(--ink);color:#fff}main:has(.bkw) .ic li:last-child::before{color:#a9abb0}
@media(max-width:860px){main:has(.bkw) .ic ul{grid-template-columns:minmax(0,1fr)}main:has(.bkw) .ic li{border-right:0;border-bottom:1px solid var(--ln)!important}main:has(.bkw) .ic li::before{margin-bottom:18px}main:has(.bkw) .ic-t{grid-template-columns:minmax(0,1fr);padding:56px var(--pad) 32px}}
.pt-fu .pt-d h2 u{position:relative;text-decoration:none;white-space:nowrap}.pt-fu .pt-d h2 u::after{content:"";position:absolute;left:0;right:0;bottom:-.06em;height:.07em;min-height:3px;background:#266df1;transform-origin:0 50%;transform:scaleX(clamp(0,calc(var(--p,1)*2.4 - .5),1))}
.ic-fu .ic-g{grid-template-columns:minmax(0,.82fr) clamp(90px,10vw,170px) minmax(0,1.18fr)}.ic-fu .ic-t{align-self:center}.ic-fu .ic-t .st-t{font-size:clamp(30px,3vw,52px);line-height:1.04;letter-spacing:-.04em;font-weight:600}
.ic-fu .ic-t .lb{padding:0;border-radius:0;background:none;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--t3)}.ic-fu .ic-t .lb::before{content:"["}.ic-fu .ic-t .lb::after{content:"]"}
.icf-l{align-self:center;width:100%;height:500px;overflow:visible;clip-path:inset(-6px calc((1 - clamp(0,calc(var(--p,1)*2.2 - .35),1))*100%) -6px -6px)}.icf-l path{fill:none;stroke:#17181a;stroke-width:1;vector-effect:non-scaling-stroke}.icf-l circle{fill:#17181a}
.ic-fu ul{align-content:center;padding:clamp(56px,5vw,96px) var(--pad);border-left:0;background:none}.ic-fu li{box-sizing:border-box;height:100px;align-items:center;padding:0 0 0 4px;border-top:1px solid var(--ln)}.ic-fu li:first-child{border-top:1px solid var(--ln)}.ic-fu li:last-child{border-bottom:1px solid var(--ln)}
.ic-fu ul{padding-top:calc((100% - 500px)/2)}.ic-fu .ic-g{align-items:center}.ic-fu ul{padding:0 var(--pad) 0 0;height:500px;align-content:stretch;margin:clamp(56px,5vw,96px) 0}
.ic-fu li svg{stroke:#266df1}
.as-fu .as-i{display:grid;justify-content:center;justify-items:center;gap:clamp(26px,2.6vw,40px);padding:clamp(84px,8vw,150px) var(--pad);text-align:center}.as.as-fu .as-i .bs{justify-self:center;margin:0 auto;max-width:18em;font-size:clamp(30px,3.4vw,58px);line-height:1.05;letter-spacing:-.04em;font-weight:600}
.as-fu .bs span{display:block;margin:20px auto 0;max-width:30em;font-size:clamp(16px,1.2vw,20px);line-height:1.45;letter-spacing:0;font-weight:400;color:var(--t2)}
@media(max-width:860px){.ic-fu .ic-g{grid-template-columns:minmax(0,1fr)}.icf-l{display:none}.ic-fu ul{height:auto;margin:0;padding:8px var(--pad) 40px}.ic-fu li{height:auto;padding:16px 0}.pt-fu .pt-d h2 u{white-space:normal}}
.fu-lab{margin:0;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--t3)}.fu-lab::before{content:"["}.fu-lab::after{content:"]"}
.fuh{border-bottom:1px solid var(--ln)}.fuh-g{display:grid;grid-template-columns:minmax(0,.92fr) minmax(0,1.08fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln);min-height:min(86vh,800px)}
.fuh-t{align-self:center;padding:clamp(70px,7vw,130px) clamp(22px,3.1vw,60px)}.fuh h1{white-space:normal;text-wrap:balance;margin:22px 0 0;max-width:8em;font-size:clamp(46px,5.4vw,96px);line-height:.98;letter-spacing:-.05em;font-weight:600}
.fuh .sub{margin:clamp(20px,2vw,30px) 0 0;max-width:24em;font-size:clamp(16.5px,1.2vw,20px);line-height:1.45;color:var(--t2)}.fuh .cta{margin-top:clamp(26px,2.6vw,40px);display:flex;flex-wrap:wrap;justify-content:flex-start;gap:8px}.fuh-t{text-align:left}.fuh-t>*{margin-left:0}.fcol{min-width:0}
.fuh-p{display:grid;align-content:center;justify-items:center;padding:clamp(40px,4vw,80px) clamp(22px,3vw,56px);border-left:1px solid var(--ln);background:linear-gradient(180deg,#f6f8ff,#e7ecfd)}
.fuh-c{width:100%;max-width:470px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 30px 60px -34px rgba(38,46,90,.45)}
.fuh-h{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 20px;border-bottom:1px solid var(--ln)}.fuh-h b{font-size:14.5px;font-weight:600}.fuh-h em{margin-left:10px;font-style:normal;font-size:13.5px;color:var(--t2)}.fuh-h strong{font-size:22px;font-weight:560;letter-spacing:-.02em}
.fuh-l{position:relative;list-style:none;margin:0;padding:18px 20px 20px 46px}.fuh-l::before{content:"";position:absolute;left:26px;top:28px;bottom:34px;width:1px;background:#d5d8de}
.fuh-l li{position:relative;padding:0 0 16px}.fuh-l li::before{content:"";position:absolute;left:-25px;top:3px;width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 1.5px #17181a}
.fuh-l li.r::before{background:#17181a}.fuh-l li.k::before{background:#266df1;box-shadow:none}.fuh-l li.k{padding-bottom:0}
.fuh-l time{display:block;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t3)}.fuh-l b{display:block;margin-top:6px;font-size:14px;font-weight:560}.fuh-l li.k b{color:#1f4fbe}
.fuh-l .hb{display:inline-block;margin:8px 0 0;max-width:85%;padding:8px 12px;border-radius:12px 12px 12px 3px;background:#eef0f3;font-size:13px;line-height:1.35}.fuh-l .hb.c{background:#17181a;color:#fff;border-radius:12px 12px 3px 12px}
.fus{background:#f6f7f9;border-top:1px solid var(--ln)}.fus-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.fus-t{padding:clamp(80px,8vw,150px) clamp(22px,3.1vw,60px)}.fus ol{list-style:none;margin:clamp(24px,2.6vw,40px) 0 0;padding:0;counter-reset:s}.fus li{counter-increment:s;padding:clamp(18px,1.8vw,28px) 0;border-top:1px solid #dfe1e6}
.fus li b{display:block;max-width:14em;font:400 clamp(26px,2.5vw,42px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:-.016em}.fus li b::before{content:"0" counter(s);display:block;margin-bottom:12px;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.06em;color:var(--t3)}
.fus-p{display:grid;align-content:center;justify-items:center;padding:clamp(40px,4vw,80px) clamp(22px,3vw,56px);border-left:1px solid var(--ln);background:#fff}
.fus-c{--q:clamp(0,calc(var(--p,1)*1.8 - .3),1);width:100%;max-width:430px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.09),0 28px 56px -36px rgba(30,40,80,.4);padding-bottom:18px}
.fus-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:15px 18px;border-bottom:1px solid var(--ln)}.fus-h b{font-size:14px;font-weight:600}.fus-h span{font-size:13px;color:var(--t2)}
.fus .m{margin:16px 18px 0 auto;width:fit-content;max-width:78%;padding:9px 12px;border-radius:12px 12px 3px 12px;background:#17181a;color:#fff;font-size:13.5px;line-height:1.38}.fus .m time{display:block;margin-bottom:5px;font:500 10px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:#a9abb0}
.fus .m.i{margin:0 auto 0 18px;border-radius:12px 12px 12px 3px;background:#eef0f3;color:var(--ink);opacity:clamp(0,calc(var(--q)*4 - 2.6),1)}.fus .m.i time{color:var(--t3)}
.fus .gap{position:relative;height:clamp(110px,11vw,160px);margin:0 18px}.fus .gap::before{content:"";position:absolute;left:50%;top:12px;bottom:12px;border-left:1.5px dashed #c9cbd0;transform-origin:50% 0;transform:scaleY(clamp(0,calc(var(--q)*2.4 - .3),1))}
.fus .gap span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:6px 10px;border-radius:6px;background:#fff;box-shadow:inset 0 0 0 1px #f3c2c4;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:#e5484e;white-space:nowrap;opacity:clamp(0,calc(var(--q)*4 - 1.4),1)}
.fus .end{margin:16px 18px 0;padding-top:12px;border-top:1px solid var(--ln);font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t3);opacity:clamp(0,calc(var(--q)*4 - 3),1)}
.fub{border-top:1px solid var(--ln)}.fub-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(80px,8vw,150px) clamp(22px,3.1vw,60px)}
.fub-t{display:grid;gap:22px;margin-bottom:clamp(36px,4vw,64px)}.fub-t .st-t{margin:0;max-width:14em;font-size:clamp(32px,3.6vw,62px);line-height:1.03;letter-spacing:-.045em;font-weight:600}
.fub-b{--q:clamp(0,calc(var(--p,1)*1.8 - .2),1);display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:12px;padding:12px;border-radius:16px;background:#f1f2f5;box-shadow:inset 0 0 0 1px var(--ln)}
.fcol{display:grid;align-content:start;gap:8px;padding:6px}.fch{display:flex;align-items:center;gap:8px;margin:2px 2px 0;font-size:13.5px}.fch b{font-weight:600}.fch i{font-style:normal;padding:2px 7px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);font-size:11.5px;color:var(--t2)}
.fch::before{content:"";width:8px;height:8px;border-radius:50%;background:#17181a}.fcol.y .fch::before{background:#f0a001}.fcol.k .fch::before{background:#266df1}
.fcn{margin:0 2px 6px;font-size:13px;line-height:1.4;color:var(--t2);max-width:24em}
.fqc{display:grid;gap:5px;padding:13px 14px;border-radius:10px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.07),0 6px 14px -10px rgba(30,40,80,.35);opacity:clamp(0,calc(var(--q)*6 - var(--k)),1);transform:translateY(calc((1 - clamp(0,calc(var(--q)*6 - var(--k)),1))*10px))}
.fqc b{font-size:14px;font-weight:560}.fqc span{font-size:12.5px;color:var(--t3)}.fqc em{justify-self:start;margin-top:4px;padding:3px 8px;border-radius:6px;background:#eef0f3;font-style:normal;font-size:12px;font-weight:540}.fqc em.y{background:#fdf1d6;color:#8a5a00}.fqc em.k{background:#266df1;color:#fff}
@media(max-width:960px){.fuh-g,.fus-g{grid-template-columns:minmax(0,1fr)}.fuh-p,.fus-p{border-left:0;border-top:1px solid var(--ln)}.fub-b{grid-template-columns:minmax(0,1fr)}}
.anh{border-bottom:1px solid var(--ln);background:linear-gradient(180deg,#fff 0,#fff 55%,#eef2fd 100%)}.anh-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(70px,7vw,130px) clamp(22px,3.1vw,60px) clamp(56px,5vw,90px)}
.anh-t{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:clamp(30px,4vw,80px);align-items:end}.anh h1{white-space:normal;margin:22px 0 0;max-width:9em;font-size:clamp(46px,5.6vw,100px);line-height:.98;letter-spacing:-.05em;font-weight:600}
.anh .sub{margin:0;max-width:24em;font-size:clamp(16.5px,1.2vw,20px);line-height:1.45;color:var(--t2)}.anh .cta{display:flex;flex-wrap:wrap;justify-content:flex-start;gap:8px;margin-top:24px}
.anh-f{display:grid;grid-template-columns:minmax(0,1fr) clamp(80px,8vw,130px) minmax(0,1.25fr) clamp(80px,8vw,130px) minmax(0,1fr);align-items:center;margin-top:clamp(50px,5vw,90px)}
.anf{align-self:stretch;display:flex;flex-direction:column;gap:10px;padding:18px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 26px 50px -34px rgba(38,46,90,.45)}
.anf-k{display:flex;align-items:center;gap:8px;margin:0;font-size:13.5px;font-weight:600}.anf-k i{width:8px;height:8px;border-radius:50%;background:#17181a}.anf-k i.r{background:#e5484e}.anf-k i.b{background:#266df1}
.anf time{font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t3)}.anf-m{margin:0;font-size:14px;line-height:1.42;color:var(--t2)}.anf strong{font-size:clamp(24px,2vw,32px);font-weight:560;letter-spacing:-.025em;color:#1f4fbe}
.anf .hb{margin:0;max-width:92%;padding:9px 12px;font-size:13px;line-height:1.38;border-radius:12px}.anf .hb.me{align-self:flex-end;background:#17181a;color:#fff;border-radius:12px 12px 3px 12px}.anf .hb.in{background:#eef0f3;border-radius:12px 12px 12px 3px}
.anf.k{box-shadow:0 0 0 1.5px #266df1,0 26px 50px -34px rgba(38,46,90,.45)}
.anc{position:relative;display:grid;justify-items:center;gap:10px;padding:0 6px}.anc b{font:500 11px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--ink);white-space:nowrap}
.anc i{position:relative;display:block;width:100%;height:1px;background:#d5d8de}.anc i::after{content:"";position:absolute;left:0;top:-1px;height:3px;width:0;background:#266df1;transition:width .9s cubic-bezier(.3,.7,.2,1)}.anc.in i::after,.anh-f:not(.live) .anc i::after{width:100%}
.anc i::before{content:"";position:absolute;right:-1px;top:-4px;border:4.5px solid transparent;border-left:7px solid #266df1;border-right:0}
.anx{border-top:1px solid var(--ln)}.anx-g{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.anx-t{padding:clamp(80px,8vw,150px) clamp(22px,3.1vw,60px)}.anx-t .st-t{margin:20px 0 clamp(28px,3vw,48px);max-width:11em;font:400 clamp(30px,3.1vw,54px)/1.08 Georgia,"Times New Roman",serif;letter-spacing:-.02em}
.anx-l{display:grid;align-content:center;padding:clamp(60px,6vw,110px) clamp(22px,3.1vw,60px);border-left:1px solid var(--ln);background:#fff}
.anx-l p{display:grid;grid-template-columns:10em minmax(0,1fr);gap:20px;align-items:baseline;margin:0;padding:clamp(16px,1.6vw,24px) 0;border-bottom:1px solid var(--ln)}
.anx-l p.h{padding-top:0;border-bottom-color:var(--ink)}.anx-l p.h span{font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--t3)}
.anx-l em{font-style:normal;font-size:clamp(15px,1.1vw,18px);font-weight:600;letter-spacing:-.01em}.anx-l p:not(.h) span{font-size:clamp(15.5px,1.1vw,18.5px);line-height:1.42;color:var(--t2)}
.aq{border-top:1px solid var(--ln)}.aq-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(80px,8vw,150px) 0 0}
.aq-t{margin:0 0 clamp(36px,4vw,64px);padding:0 clamp(22px,3.1vw,60px);font-size:clamp(34px,4vw,72px);line-height:1;letter-spacing:-.045em;font-weight:600}
.aq dl{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));margin:0;border-top:1px solid var(--ln);counter-reset:q}.aq dl div{counter-increment:q;padding:clamp(22px,2.2vw,34px) clamp(16px,1.6vw,26px) clamp(40px,4vw,72px);border-right:1px solid var(--ln)}.aq dl div:last-child{border-right:0}
.aq dt{font:400 clamp(20px,1.6vw,27px)/1.14 Georgia,"Times New Roman",serif;letter-spacing:-.012em}.aq dt::before{content:"0" counter(q);display:block;margin-bottom:clamp(26px,3vw,52px);font:500 11px/1 "Geist Mono",monospace;letter-spacing:.06em;color:var(--t3)}
.aq dd{margin:14px 0 0;font-size:clamp(14.5px,1vw,16.5px);line-height:1.45;color:var(--t2)}
@media(max-width:1060px){.aq dl{grid-template-columns:repeat(2,minmax(0,1fr))}.aq dl div{border-bottom:1px solid var(--ln)}}
@media(max-width:960px){.anh-t,.anx-g{grid-template-columns:minmax(0,1fr)}.anh-f{grid-template-columns:minmax(0,1fr)}.anc{padding:14px 0;grid-template-columns:auto 1fr;align-items:center;justify-items:start}.anc i{height:1px}.anx-l{border-left:0;border-top:1px solid var(--ln)}.anx-l p{grid-template-columns:minmax(0,1fr);gap:6px}.anx-l p.h{display:none}}
@media(max-width:620px){.aq dl{grid-template-columns:minmax(0,1fr)}.aq dl div{border-right:0}}
.scr{position:relative;background:var(--dk);color:#fff}
.scr::after,.sn::before{content:"";position:absolute;left:max(100px,calc((100vw - 1390px)/2));right:max(100px,calc((100vw - 1390px)/2));height:240px;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px)}
.sn::before{top:0;-webkit-mask-image:linear-gradient(180deg,#000,transparent);mask-image:linear-gradient(180deg,#000,transparent)}.scr::after{bottom:0;-webkit-mask-image:linear-gradient(0deg,#000,transparent);mask-image:linear-gradient(0deg,#000,transparent)}
.scr-o,.scr-g,.scr-e,.sn-i{position:relative;z-index:1}
.scr-o{display:grid;place-items:center;min-height:80vh;padding:0 24px;text-align:center}.scr-o p{margin:0;max-width:13em;font:400 clamp(34px,3.8vw,70px)/1.08 Georgia,"Times New Roman",serif;letter-spacing:-.022em;text-wrap:balance}
.scr-g{display:grid;grid-template-columns:minmax(0,.82fr) minmax(0,1.18fr);align-items:start;gap:clamp(32px,4vw,80px);padding:0 var(--pad);box-sizing:border-box;border-left:1px solid var(--dl);border-right:1px solid var(--dl)}
.scr-w{padding:22vh 0 34vh}.scr-x{display:block;min-height:78vh;opacity:clamp(.28,calc(1.4 - max(calc((var(--p,0)*(var(--n)*78 - 44) - 11)/78 - var(--i)),calc((var(--p,0)*(var(--n)*78 - 44) - 11)/78*-1 + var(--i)))*1.6),1);transition:opacity .2s}.scr-g:not(.sp-live) .scr-x{opacity:1}
.scr-x time{display:block;margin-bottom:22px;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.06em;color:#8f9197}
.scr-x b{display:block;max-width:10em;font:400 clamp(38px,4.2vw,76px)/1.02 Georgia,"Times New Roman",serif;letter-spacing:-.028em}
.scr-x span{display:block;margin-top:clamp(40px,12vh,130px);max-width:18em;font-size:clamp(17px,1.4vw,24px);line-height:1.32;font-weight:500;letter-spacing:-.012em}
.scr-x a{display:inline-flex;align-items:center;gap:6px;margin-top:22px;color:#a9c4ff;font-size:15px;font-weight:540;text-decoration:none}.scr-x a svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.6}
.scr-m{display:none}
.scr-a{position:sticky;top:0;height:100vh;display:flex;align-items:center;justify-content:center}.scr-f{position:relative;width:100%;height:min(560px,72vh)}
.scr-k{position:absolute;inset:0;display:grid;place-items:center;--d:calc((var(--p,0)*(var(--n)*78 - 44) - 11)/78 - var(--i));--v:clamp(0,calc((.56 - max(var(--d),calc(var(--d)*-1)))*12),1);opacity:var(--v);transform:translateY(calc(var(--d)*-46px)) scale(calc(.96 + var(--v)*.04));pointer-events:none}
.scr-k>*{max-width:100%}.scr-g:not(.sp-live) .scr-k{opacity:0}.scr-g:not(.sp-live) .scr-k:first-child{opacity:1;transform:none}
.scr .cd,.scr .rvw,.scr .ph-s{color:var(--ink)}.scr .ph-k{display:none}.scr-e{height:clamp(60px,7vw,120px);border-left:1px solid var(--dl);border-right:1px solid var(--dl)}
@media(max-width:860px){.scr-g{grid-template-columns:minmax(0,1fr)}.scr-a{display:none}.scr-w{padding:20px 0 40px}.scr-x{min-height:0;padding:40px 0;border-top:1px solid var(--dl)}.scr-x b{font-size:34px}.scr-x span{margin-top:14px;font-size:16px;font-weight:400;color:#a3a5aa}.scr-m{display:block;margin-top:24px}.scr-m>*{max-width:100%}.scr-o{min-height:50vh}}
.dy-c .dc-r:not(.dc-x):not(.ok)>div:first-child b::before{content:"";display:inline-block;width:9px;height:9px;margin-right:10px;border-radius:50%;background:var(--c);vertical-align:1px}
.dy-c .dc-r:nth-child(3){--c:#f0a001}.dy-c .dc-r:nth-child(4){--c:#e5484e}.dy-c .dc-r:nth-child(5){--c:#8b5cf6}.dy-c .dc-r:nth-child(6){--c:#0ea5a0}
.dy-c .dc-r:not(.ok) .dc-k i{background:var(--c,#e5484e)}.dy-c .dc-r:not(.ok):not(.dc-x) .dc-k{background-color:color-mix(in srgb,var(--c) 6%,#fff)}
.dy-c .dc-r.ok .dc-k{background-color:#eef3ff}.dy-c .dc-r.ok .dc-k i{background:#266df1}
.sn{position:relative}.sn-i{padding-top:clamp(140px,14vw,240px)}
.anx .anx-g{background:#fcfcfd radial-gradient(circle,#d3d6de .8px,transparent 1.2px) 0 0/10px 10px}.anx .anx-l{background:none;align-content:center;border-left-color:transparent}.anx .anx-l>p{background:#fff;padding-left:18px;padding-right:18px}
.anx .anx-l>p.h{background:none}.anx .mr{background:#fff}
.anx-l>p:not(.h){opacity:clamp(0,calc(var(--p,1)*9 - var(--r,0)),1);transform:translateX(calc((1 - clamp(0,calc(var(--p,1)*9 - var(--r,0)),1))*18px))}.anx-l>p:nth-child(3){--r:1}.anx-l>p:nth-child(4){--r:2}.anx-l>p:nth-child(5){--r:3}.anx-l>p:nth-child(6){--r:4}.anx-l>p:nth-child(7){--r:5}
.dc[data-in] .dc-k i{clip-path:inset(0 calc((1 - clamp(0,calc(var(--p,1)*2.6 - .3),1))*100%) 0 0 round 7px)}.dc[data-in] .dc-k i.d{clip-path:none;transform:scale(clamp(0,calc(var(--p,1)*3 - .5),1))}
.dc[data-in] .dc-k{--w:1}.dc[data-in] .dc-r .dc-k i:not(.d){transform-origin:0 50%}
.aq dl[data-in]>div{opacity:clamp(0,calc(var(--p,1)*8 - var(--r,0)),1);transform:translateY(calc((1 - clamp(0,calc(var(--p,1)*8 - var(--r,0)),1))*22px))}.aq dl>div:nth-child(2){--r:1}.aq dl>div:nth-child(3){--r:2}.aq dl>div:nth-child(4){--r:3}.aq dl>div:nth-child(5){--r:4}

@media(max-width:860px){.rvqs-g{grid-template-columns:minmax(0,1fr)}.rvqs-l{display:block}.rvqs-l em{display:block;margin-top:10px}}
@media(max-width:860px){.rvp-h{grid-template-columns:minmax(0,1fr)}.rvq p{display:block}.rvq p span{display:block;margin-top:8px}.rvp-k em{margin-left:0}}
@media(max-width:860px){.rvc-f{height:auto;padding:84px 0 46vw}.rvc-t{position:relative;top:auto;transform:none;max-width:none;left:0;padding:0 var(--pad)}.rvc-g{top:auto;height:56vw}.rvp-l{grid-template-columns:minmax(0,1fr);gap:28px}.rvp-l>i{left:5px;right:auto;top:0;bottom:0;width:1px;height:auto}.rvp-n{padding:0 0 0 30px}.rvp-t{grid-template-columns:minmax(0,1fr)}}
/* ---- /invoicing ---- */
.ivn-g{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);align-items:center;gap:clamp(30px,5vw,100px);border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(72px,8vw,150px) clamp(22px,3.1vw,60px)}
.ivn .st-t{margin:0;max-width:15em}.ivn-n{padding-left:clamp(24px,3vw,56px);border-left:1px solid var(--ln)}
.ivn-n b{display:block;font-size:clamp(64px,8vw,150px);line-height:.9;letter-spacing:-.055em;font-weight:500}.ivn-n span{display:block;margin-top:16px;font-size:clamp(16px,1.2vw,21px);color:var(--g2)}
.ivn-n em{display:block;margin-top:18px;font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;letter-spacing:.04em;color:var(--t3)}
.ivb{--a:clamp(0,calc(var(--p,1)/.45),1);--r:0;border-top:1px solid var(--ln)}.ivb-i{position:relative;overflow:hidden;background:#fff}
.ivb-f{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(30px,5vw,90px);align-items:end;height:min(86vh,820px);box-sizing:border-box;padding:clamp(56px,6vw,100px) clamp(22px,3.1vw,60px) 0;border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.ivb-t{align-self:center}.ivb-t .st-t{margin:20px 0 26px;max-width:14em}.ivb-t .fa-k{display:grid;gap:8px;margin:0}
.ivb-c{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(14px,2vw,36px);align-items:end;height:100%;border-bottom:1px solid var(--ink)}
.ivb-b{--v:clamp(0,calc(var(--a)*3.4 - var(--i)),1);position:relative;height:calc(var(--h)*.78);display:flex;flex-direction:column;justify-content:flex-end}
.ivb-b>div{flex:1;display:flex;flex-direction:column-reverse;gap:2px;transform-origin:bottom;transform:scaleY(var(--v))}
.ivb-b i{flex:1;display:flex;align-items:flex-end;padding:10px 12px;font-style:normal;font-size:12.5px;font-weight:540;color:#fff;background:#266df1;min-height:0;overflow:hidden;box-shadow:0 2px 0 #fff}
.ivb-b.b i{background:#cfdcfd;color:#1f4fbe}.ivb-b.y i{background:#7fa8f7;color:#fff}.ivb-b.r i{background:#266df1}.ivb-b i:last-child{border-radius:6px 6px 0 0}
.ivb-b em{display:block;margin-bottom:10px;font-style:normal;font-size:clamp(20px,1.9vw,32px);font-weight:500;letter-spacing:-.02em;opacity:var(--v)}
.ivb-b>b{position:absolute;left:0;top:calc(100% + 12px);font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--t2);white-space:nowrap}
.ivb-f{padding-bottom:46px}
.ivb-c{position:relative}.ivb-y{position:absolute;left:0;right:0;bottom:calc(var(--y)*1);height:0;border-top:1px dashed #d5d8de;font:500 10.5px/1 "Geist Mono",monospace;color:var(--t3);text-indent:-3.2em;opacity:clamp(0,calc(var(--a)*4),1)}
.ivb-y{line-height:0}.ivb-tot{position:absolute;right:0;top:0;padding:8px 12px;border-radius:8px;background:var(--ink);color:#fff;font-size:13.5px;font-weight:560;opacity:clamp(0,calc(var(--a)*6 - 5),1);transform:translateY(calc((1 - clamp(0,calc(var(--a)*6 - 5),1))*8px))}
.ivb-b i:last-child{border-radius:9px 9px 0 0}.ivb-c{margin-left:3.2em}
.ivb-n{display:none}
@media(min-width:861px){.ivb.sp-live{height:280vh;--a:clamp(0,calc(var(--p,0)/.36),1);--r:clamp(0,calc((var(--p,0) - .46)/.38),1);--e:calc(var(--r)*var(--r)*(3 - 2*var(--r)));--w:clamp(0,calc((var(--p,0) - .84)/.12),1)}
.ivb.sp-live .ivb-i{position:sticky;top:0;height:100vh;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,#fff calc((1 - clamp(0,calc(var(--r)*4 - 3),1))*100%),var(--dk))}
/* the hand-over, in three beats: everything but the oldest bar steps back, the view goes into that bar, and the next line arrives on it */
.ivb.sp-live .ivb-f{flex:none;margin:0 auto;transform-origin:88.5% 74%;transform:scale(calc(1 + var(--e)*var(--e)*var(--e)*52));will-change:transform}
.ivb.sp-live .ivb-t,.ivb.sp-live .ivb-b>b,.ivb.sp-live .ivb-y,.ivb.sp-live .ivb-tot,.ivb.sp-live .ivb-b:not(.r){opacity:calc(1 - var(--r)*4.5)}.ivb.sp-live .ivb-b em{opacity:calc(var(--v) - var(--r)*4.5)}
.ivb.sp-live .ivb-b.r i{color:rgba(255,255,255,calc(1 - var(--r)*4));box-shadow:0 2px 0 rgba(255,255,255,calc(1 - var(--r)*3));background:color-mix(in srgb,#266df1 calc((1 - var(--e)*var(--e))*100%),var(--dk))}
.ivb.sp-live .ivb-n{display:block;position:absolute;left:0;right:0;top:50%;margin:0 auto;padding:0 24px;max-width:13em;text-align:center;color:#fff;font-size:clamp(34px,4.4vw,84px);line-height:1.02;letter-spacing:-.045em;font-weight:600;
opacity:var(--w);transform:translateY(calc(-50% + (1 - var(--w))*40px))}}
.ivn-g{row-gap:clamp(44px,5vw,84px)}.ivn-r{grid-column:1/-1;position:relative;height:74px}
.ivn-r>i{position:absolute;left:0;right:0;top:0;height:14px;border-bottom:1px solid var(--ink);background:repeating-linear-gradient(90deg,var(--ink) 0 1px,transparent 1px calc(100%/60));clip-path:inset(0 calc((1 - var(--q,1))*100%) 0 0)}
.ivn-r span{--o:clamp(0,calc(var(--q,1)*4 - 1 - var(--k)*.8),1);position:absolute;left:var(--l);width:var(--w);top:22px;height:10px;border:1px solid var(--ink);border-top:0;opacity:var(--o)}
.ivn-r span b{position:absolute;left:0;top:20px;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--t2);white-space:nowrap}
.ivn-r span em{position:absolute;right:0;top:18px;font-style:normal;font-size:14px;font-weight:560}
.ivb-g{display:none}
@media(min-width:861px){.ivb.sp-live{--g1:clamp(0,calc((var(--p,0) - .74)/.14),1)}
.ivb.sp-live .ivb-g{display:block;position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.2) 0 1px,transparent 1px calc(100%/22));clip-path:inset(0 calc((1 - var(--g1))*100%) 0 0)}
.ivb-g span{position:absolute;left:var(--x);bottom:11vh;padding-left:10px;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:#fff;white-space:nowrap;opacity:clamp(0,calc(var(--g1)*3 - 2),1)}
.ivb-g span::before{content:"";position:absolute;left:-4px;top:1px;width:8px;height:8px;background:#fff}
.ivb.sp-live .ivb-i{background:color-mix(in srgb,#fff calc((1 - clamp(0,calc(var(--r)*4 - 3),1))*100%),color-mix(in srgb,#1b4fc0 calc((1 - clamp(0,calc((var(--p,0) - .93)/.07),1))*100%),var(--dk)))}
.ivb.sp-live .ivb-b.r i{background:color-mix(in srgb,#266df1 calc((1 - var(--e)*var(--e))*100%),#1b4fc0)}}
.ivl-d{position:relative;height:150px;margin-bottom:26px}.ivl-d svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.ivl-d path{fill:none;vector-effect:non-scaling-stroke;stroke:#fff;stroke-width:1}
.ivl-d .m{stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--p,1))}.ivl-d .rl{stroke:#5c5e63;stroke-dasharray:3 5}.ivl-d .dp{stroke:#5c5e63;stroke-dasharray:3 5;opacity:clamp(0,calc(var(--p,1)*5 - 1.5 - var(--k)),1)}
.ivl-d .n{position:absolute;left:var(--x);top:8px;transform:translateX(-50%);padding-top:38px;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:#e3e4e7;white-space:nowrap;opacity:clamp(0,calc(var(--p,1)*5 - .5 - var(--k)),1)}
.ivl-d .n::before{content:"";position:absolute;left:50%;top:24px;width:9px;height:9px;margin-left:-4.5px;background:#fff;box-shadow:0 0 0 5px var(--dk)}.ivl-d .n:first-of-type{transform:none}.ivl-d .n:first-of-type::before{left:0;margin-left:0}
.ivl-d .p{position:absolute;left:2%;bottom:-2px;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:#8f9197;background:var(--dk);padding-right:10px}
.ivl{background:var(--dk);color:#fff}.ivl-i{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(30px,5vw,100px);align-items:center;border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(72px,7vw,130px) clamp(22px,3.1vw,60px)}
.ivl .st-t{margin:0;color:#fff;max-width:12em}.ivl .st-t span{color:#8f9197}.ivl-k{margin:26px 0 0;max-width:24em;font-size:clamp(14.5px,1vw,17px);line-height:1.45;color:#a9abb0}
.ivl-m{display:grid;gap:14px}.ivl-r{display:grid;grid-template-columns:5.4em minmax(0,1fr);align-items:start;gap:16px;margin-left:calc(var(--k)*clamp(18px,4vw,70px))}
.ivl-r span,.ivl-p span{padding-top:14px;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:#8f9197}
.ivl-r p{margin:0;padding:14px 16px;border-radius:14px 14px 14px 4px;background:#232427;font-size:clamp(14.5px,1.05vw,17.5px);line-height:1.4}
.ivl-r[style*="--k:1"] p{background:#2f2a1c;box-shadow:inset 0 0 0 1px #f0a001}.ivl-r[style*="--k:2"] p{background:#33201f;box-shadow:inset 0 0 0 1px #e5484e}
.ivl-p{display:flex;align-items:center;gap:16px;margin:8px 0 0 calc(3*clamp(18px,4vw,70px))}.ivl-p span{padding:0;width:5.4em}.ivl-p b{padding:10px 18px;border-radius:999px;background:#266df1;font-size:15px;font-weight:560}
.iv{width:78%;font-size:13px}.iv1{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.iv1 i{padding:16px 0 12px;border-radius:7px;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;text-align:center;color:var(--t3)}
.iv1 i.on{background:var(--ink);color:#fff;box-shadow:none}.iv1 p{grid-column:1/-1;display:flex;justify-content:flex-end;gap:6px;margin:8px 0 0}.iv1 p b{padding:6px 9px;border-radius:6px;background:#fff;box-shadow:inset 0 0 0 1px var(--ln);font-size:12px;font-weight:540}.iv1 p b.k{background:#266df1;color:#fff;box-shadow:none}
.iv2{display:grid;gap:10px}.iv2 .hb{margin:0;max-width:none}.iv2 em{font-style:normal;justify-self:end;padding:9px 16px;border-radius:8px;background:#266df1;color:#fff;font-weight:560}
.iv3{background:#fff;border-radius:10px;box-shadow:0 0 0 1px var(--ln)}.iv3 p{display:flex;align-items:center;gap:10px;margin:0;padding:11px 14px;border-top:1px solid var(--ln)}.iv3 p:first-child{border-top:0}
.iv3 p span{flex:1;margin:0;font-size:13px;color:var(--ink)}.iv3 p b{font-size:13px;font-weight:560}.iv3 i{width:9px;height:9px;border-radius:50%;background:#266df1}.iv3 i.y{background:#f0a001}.iv3 i.r{background:#e5484e}
@media(max-width:860px){.ivn-g,.ivb-f,.ivl-i{grid-template-columns:minmax(0,1fr)}.ivn-n{padding:26px 0 0;border-left:0;border-top:1px solid var(--ln)}.ivb-f{height:auto;padding-bottom:46px}.ivb-c{height:320px}
.ivl-r{margin-left:0;grid-template-columns:minmax(0,1fr);gap:6px}.ivl-r span{padding-top:0}.ivl-p{margin-left:0}}
.ivn-c{grid-column:1/-1;--q:clamp(0,calc(var(--p,1)*1.55),1)}.ivn-r{height:84px}.ivn-r span em{right:auto;left:0;top:38px}
.ivn-s{position:relative;height:clamp(170px,16vw,240px)}
.ivn-s .gy{position:absolute;left:0;right:0;bottom:var(--y);height:0;border-top:1px dashed #d5d8de;opacity:clamp(0,calc(var(--q)*4),1)}
.ivn-s .gy b{position:absolute;right:0;bottom:6px;font:500 10.5px/1 "Geist Mono",monospace;color:var(--t3)}
.ivn-s u{--g:clamp(0,calc(var(--q)*4 - .3 - var(--k)*.4),1);position:absolute;left:var(--x);bottom:0;width:1px;height:calc(var(--h)*var(--g));background:var(--ink);text-decoration:none}
.ivn-s u::before{content:"";position:absolute;left:-5px;top:-5px;width:11px;height:11px;background:#266df1}.ivn-s u.b::before{background:#cfdcfd;box-shadow:inset 0 0 0 1px #7fa8f7}.ivn-s u.y::before{background:#7fa8f7}
.ivn-s u b{position:absolute;left:14px;top:-10px;font-size:14.5px;line-height:1;font-weight:560;white-space:nowrap;opacity:calc(var(--g)*3 - 2)}
.ivn-s u em{position:absolute;left:14px;top:10px;font:500 10px/1 "Geist Mono",monospace;font-style:normal;letter-spacing:.04em;text-transform:uppercase;color:var(--t3);white-space:nowrap;opacity:calc(var(--g)*3 - 2)}
.ivb-l{margin-top:28px;max-width:460px;border-top:1px solid var(--ink)}
.ivb-l p{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr) 4.8em 4.4em;align-items:center;gap:10px;margin:0;padding:8px 0;border-bottom:1px solid var(--ln);font-size:13.5px;line-height:1.2;opacity:clamp(0,calc(var(--a)*9 - 1.5 - var(--k)),1)}
.ivb-l p.h{opacity:1;padding:9px 0}.ivb-l p.h span,.ivb-l p.h em,.ivb-l p.h b,.ivb-l u{font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;letter-spacing:.04em;text-transform:uppercase;color:var(--t3);text-decoration:none}
.ivb-l span{display:flex;align-items:center;gap:9px;font-weight:540}.ivb-l i{flex:none;width:9px;height:9px;background:#266df1}.ivb-l .b i{background:#cfdcfd;box-shadow:inset 0 0 0 1px #7fa8f7}.ivb-l .y i{background:#7fa8f7}
.ivb-l em{font-style:normal;color:var(--t2)}.ivb-l b{text-align:right;font-weight:560}
.ivb-b i{justify-content:space-between;gap:8px}.ivb-b i u{text-decoration:none;font-weight:600}
@media(min-width:861px){.ivb.sp-live .ivb-g{background:repeating-linear-gradient(90deg,rgba(255,255,255,.2) 0 1px,transparent 1px calc(100%/24))}
.ivb.sp-live .ivb-g::after{content:"";position:absolute;left:0;right:0;bottom:calc(11vh + 30px);height:1px;background:rgba(255,255,255,.75)}
.ivb-g span{padding:20px 0 0}.ivb-g span::before{left:-4px;top:-4px}
.ivb-g span b{position:absolute;left:0;bottom:calc(100% + 16px);font:560 clamp(14px,1.15vw,18px)/1.15 Inter,system-ui,sans-serif;letter-spacing:-.01em;text-transform:none;white-space:nowrap}.ivb-g span:last-child b{left:auto;right:0}}
.ivl-s{margin-top:34px;max-width:340px;border-top:1px solid var(--dl)}.ivl-s p{display:flex;align-items:center;gap:12px;margin:0;padding:12px 0;border-bottom:1px solid var(--dl);font-size:14.5px}
.ivl-s p span{flex:1;font-weight:540;color:#fff}.ivl-s p em,.ivl-s p.h span{font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;letter-spacing:.05em;text-transform:uppercase;color:#8f9197}
.ivl-s i{position:relative;flex:none;width:34px;height:20px;border-radius:999px;background:#3a3b40}.ivl-s i::after{content:"";position:absolute;left:3px;top:3px;width:14px;height:14px;border-radius:50%;background:#fff}
.ivl-s i.on{background:#266df1}.ivl-s i.on::after{left:17px}.ivl-s .off span{color:#8f9197}
.hs-p:has(.ivh){padding-left:clamp(18px,2vw,30px);padding-right:clamp(18px,2vw,30px)}
.ivh{position:relative;width:100%;max-width:620px;height:590px}.ivh-l{position:absolute;left:0;right:0;top:0}
.ivh-l p{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr) 4.8em 4.6em;gap:10px;align-items:center;margin:0;padding:10px 18px;border-top:1px solid var(--line);font-size:13px;line-height:1.2}
.ivh-l p span{display:flex;align-items:center;gap:9px;font-weight:540}.ivh-l i{flex:none;width:9px;height:9px;background:#266df1}.ivh-l .b i{background:#cfdcfd;box-shadow:inset 0 0 0 1px #7fa8f7}.ivh-l .y i{background:#7fa8f7}
.ivh-l em{font-style:normal;color:var(--t2)}.ivh-l u{font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--t3);text-decoration:none}.ivh-l p b{text-align:right;font-weight:560}
.ivh .inv{position:absolute;left:0;top:172px;width:61%;max-width:none;box-shadow:0 0 0 1px rgba(23,24,26,.08),0 26px 54px -26px rgba(30,40,80,.5)}
.ivh-i p{display:flex;justify-content:space-between;margin:0;padding:9px 18px;border-bottom:1px solid var(--line);font-size:13px;color:var(--t2)}.ivh-i b{color:var(--ink);font-weight:540}
.ivh .ph2{position:absolute;right:0;top:150px;width:36%;min-height:390px}.ivh .ph2 .hb{max-width:100%;font-size:12.5px}
.ivh .ph2 .ivh-k{width:fit-content;margin:10px 0 0 auto;padding:8px 12px;border-radius:999px;background:#266df1;color:#fff;font-size:12.5px;font-weight:560}
@media(max-width:1080px){.ivh .ph2{display:none}.ivh .inv{width:84%}}
@media(min-width:861px) and (max-height:770px){.ivh{zoom:.86}.ivb-l{margin-top:18px}.ivb-l p{padding:6px 0}.ivb-t .st-t{margin:16px 0 18px}}
@media(max-width:860px){.ivn-s u b,.ivn-s u em{display:none}.ivn-s{height:150px}.ivn-r{height:118px}.ivn-r span[style*="--k:1"] b{top:58px;left:auto;right:0}.ivn-r span[style*="--k:1"] em{top:76px;left:auto;right:0}.ivl-d .n:first-of-type{font-size:0}.ivb-b i{padding:8px;font-size:11px}
.ivb-l p,.ivh-l p{grid-template-columns:minmax(0,1fr) 4.8em 4.6em}.ivb-l em,.ivh-l em{display:none}.ivb-b i u{display:none}
.ivh{height:auto;max-width:460px}.ivh-l{position:relative;height:126px;overflow:hidden}.ivh .inv{position:relative;top:auto;width:100%;margin-top:-26px}.ivl-s{max-width:none}}
/* ---- /lead-vetting ---- */
.lvg{--a:clamp(0,calc(var(--p,1)/.45),1);--r:0;border-top:1px solid var(--ln)}.lvg-i{position:relative;overflow:hidden;background:#fff}
.lvg-f{box-sizing:border-box;border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(56px,6vw,100px) clamp(22px,3.1vw,60px) clamp(56px,6vw,90px)}
.lvg-t{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:20px 40px}.lvg-t .lb{grid-column:1/-1;justify-self:start}.lvg-t .st-t{margin:0;max-width:22em}.lvg-t .fa-k{display:grid;gap:8px;margin:0;text-align:right}
.lvg-c{position:relative;margin-top:clamp(44px,5vw,84px);padding-top:52px;display:grid;gap:clamp(40px,6.4vh,76px);padding-bottom:34px}
.lvg-q{position:absolute;left:var(--x);top:0;bottom:0;width:0;border-left:1px dashed #c9ccd3;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--t3);white-space:nowrap}
.lvg-q{text-indent:8px}
.lvg-l{--v:clamp(0,calc(var(--a)*1.5 - var(--k)*.13),1);position:relative;height:26px}
.lvg-l b{position:absolute;left:0;top:50%;transform:translateY(-50%);max-width:19%;font:400 clamp(17px,1.5vw,25px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:-.01em;line-height:1.15;background:#fff;padding-right:10px;z-index:1}
.lvg-l i{position:absolute;left:20%;top:12px;height:2px;width:calc((var(--to) - 20%)*var(--v));background:var(--ink)}
.lvg-l.ok i{background:#266df1}.lvg-l.no i{background:#b4b7bf}
.lvg-l em{position:absolute;left:var(--to);top:50%;transform:translate(0,-50%);font-style:normal;font-size:clamp(12.5px,.95vw,15px);font-weight:560;padding:6px 10px;border-radius:6px;white-space:nowrap;opacity:clamp(0,calc(var(--v)*8 - 7),1);z-index:1}
.lvg-l.ok em{transform:translate(-100%,-50%);background:#266df1;color:#fff}.lvg-l.no em{margin-left:12px;background:#fff;box-shadow:inset 0 0 0 1px #e5484e;color:#b3262b}
.lvg-l.no::after{content:"";position:absolute;left:var(--to);top:8px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#e5484e;opacity:clamp(0,calc(var(--v)*8 - 7),1)}
.lvg-l u{position:absolute;right:0;top:50%;transform:translateY(-50%);text-decoration:none;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--t3);opacity:clamp(0,calc(var(--v)*8 - 7),1)}
@media(min-width:861px){.lvg.sp-live{height:230vh;--a:clamp(0,calc(var(--p,0)/.44),1);--r:clamp(0,calc((var(--p,0) - .6)/.4),1)}
.lvg.sp-live .lvg-i{position:sticky;top:0;height:100vh;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,#fff calc((1 - clamp(0,calc(var(--r)*3.4 - 2.4),1))*100%),var(--dk))}
.lvg.sp-live .lvg-f{flex:none;margin:0 auto}
/* the hand-over: the two lines that made it through thicken until they are the whole screen */
.lvg.sp-live .lvg-l.ok i{z-index:5;transform:scale(calc(1 + var(--r)*3.2),calc(1 + var(--r)*var(--r)*900));background:color-mix(in srgb,#266df1 calc((1 - var(--r)*var(--r))*100%),var(--dk))}
.lvg.sp-live .lvg-l.ok em{z-index:6;opacity:calc(clamp(0,calc(var(--v)*8 - 7),1) - var(--r)*6)}}
.acd-w .acd-g{grid-template-columns:minmax(0,.62fr) minmax(0,1.38fr)}.acd-w .lc-g{width:100%}.acd-w .lc [data-sc]{transition:background .3s,box-shadow .3s,opacity .3s}
.acd-w.live .lc [data-sc]:not(.on){opacity:.4}.acd-w.live .lc [data-sc].on{background:#fff;box-shadow:inset 2px 0 0 var(--ink)}
.lvc{background:var(--dk);color:#fff}.lvc-i{border-left:1px solid var(--dl);border-right:1px solid var(--dl);padding:clamp(72px,7vw,130px) 0 0}
.lvc .st-t{margin:0;padding:0 clamp(22px,3.1vw,60px) clamp(48px,5vw,90px);max-width:20em;color:#fff}
.lvc-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--dl)}.lvc-g div{padding:clamp(26px,2.6vw,48px) clamp(22px,2.6vw,48px) clamp(40px,4vw,72px);border-right:1px solid var(--dl)}.lvc-g div:last-child{border-right:0}
.lvc-g span{display:block;font-size:clamp(14px,1vw,16.5px);color:#8f9197;text-decoration:line-through;text-decoration-color:#5c5e63}.lvc-g b{display:block;margin-top:16px;font:400 clamp(24px,2.3vw,40px)/1.08 Georgia,"Times New Roman",serif;letter-spacing:-.018em}
@media(max-width:860px){.lvg-t{grid-template-columns:minmax(0,1fr)}.lvg-t .fa-k{text-align:left}.lvg-q{font-size:8px;text-indent:3px}.lvg-l b{max-width:none;top:-8px;transform:none;font-size:12.5px;background:none}.lvg-l i{left:0;width:calc(var(--to)*var(--v))}.lvg-l u{display:none}
.lvg-l em{font-size:10.5px;padding:4px 6px}.lvg-c{gap:44px}.acd-w .acd-g,.lvc-g{grid-template-columns:minmax(0,1fr)}.lvc-g div{border-right:0;border-bottom:1px solid var(--dl)}}
/* ---- live windows on the inner pages ---- */
.lvh>*{min-width:0}.lvh>.cd,.lvh>div:first-child{flex:0 1 auto}
.sdw{flex:none;width:clamp(210px,17vw,250px);box-sizing:border-box;padding:14px 12px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px rgba(23,24,26,.16),0 30px 60px -34px rgba(38,38,40,.4);font-size:13px;text-align:left;min-height:170px}
.sdw>p:first-child{margin:0 0 12px;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--g2)}
.sdw.log{background:#17181a;color:#e3e4e7;border-radius:10px;box-shadow:0 30px 60px -34px rgba(38,38,40,.5);min-height:200px}.sdw.log>p:first-child{color:#fff}
.lvs{display:grid;grid-template-columns:auto repeat(auto-fit,minmax(0,1fr));grid-auto-flow:column;align-items:stretch;border-top:1px solid var(--ln);border-left:1px solid var(--ln);border-right:1px solid var(--ln);box-sizing:border-box}
.lvs>p{margin:0;padding:18px clamp(16px,2vw,36px);display:flex;align-items:center;font:500 11px/1.3 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--g2);border-right:1px solid var(--ln)}
.lvs>div{padding:16px clamp(14px,1.6vw,28px);border-right:1px solid var(--ln);display:grid;gap:5px;align-content:center;min-width:0}.lvs>div:last-child{border-right:0}
.lvs span{font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--t3)}.lvs b{font-size:14px;font-weight:540;line-height:1.3}
@media(max-width:860px){.sdw{width:min(100%,300px);min-height:0}.lvs{grid-auto-flow:row;grid-template-columns:minmax(0,1fr)}.lvs>p,.lvs>div{border-right:0;border-bottom:1px solid var(--ln);padding:13px var(--pad)}}

.lvh{display:flex;align-items:flex-end;justify-content:center;gap:clamp(16px,2vw,32px);width:100%}
.lvh .wk{flex:0 1 640px;width:auto;min-width:0}.lvh .ph2{margin-bottom:-18px}
.wkc-g i.em{background:repeating-linear-gradient(135deg,transparent 0 5px,rgba(23,24,26,.035) 5px 6px)}
.wkc-g i.of{background:#fff;box-shadow:inset 0 0 0 1px var(--ink);color:var(--ink)}
.live .wkc-g i[data-at].in{animation:hmin .35s both}
.bkd{width:100%;max-width:440px}.bkd-b{padding:18px 18px 8px}.bkd-t{margin:0 0 12px;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t3)}
.bkd-t b{display:block;margin-top:10px;font:400 clamp(24px,2vw,32px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:-.015em;text-transform:none;color:var(--ink)}
.bkd-b p+p{display:flex;justify-content:space-between;gap:16px;margin:0;padding:12px 0;border-top:1px solid var(--ln);font-size:14px}.bkd-b p span{color:var(--g2)}.bkd-b p+p b{font-weight:540;text-align:right}
@media(max-width:860px){.lvh{flex-direction:column;align-items:center}.lvh .wk{flex:none;width:100%}.lvh .ph2{width:min(100%,300px);min-height:0;margin:0}}

/* ---- /free-audit ---- */
.fa-k{margin:18px 0 0;display:flex;justify-content:space-between;font:500 11.5px/1 "Geist Mono",monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--ink)}.fa-k em{font-style:normal;color:var(--t3)}
.fa3{--l1:clamp(0,calc(var(--p,1)*4.4),1);--l2:clamp(0,calc((var(--p,1) - .4)*3.4),1);--l3:clamp(0,calc((var(--p,1) - .76)*4.8),1)}
.fa3-g{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(56px,6vw,110px) clamp(22px,3.1vw,60px)}
.fa3-h{max-width:46em;margin-bottom:clamp(36px,4vw,72px)}.fa3-h .st-t{margin-top:18px}
.fa3-f{margin:0 0 22px;max-width:520px}
.fa3-t{margin-bottom:56px}.fa3-t span{font:500 11.5px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--t3)}
.fa3-t h3{margin:14px 0 0;font:400 clamp(30px,3.3vw,60px)/1.04 Georgia,"Times New Roman",serif;letter-spacing:-.025em}
.fa3-t p{margin:16px 0 0;max-width:24em;font-size:clamp(15.5px,1.1vw,20px);line-height:1.42;color:var(--g2)}
.xc-h,.xc-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}.xc-h span{padding:0 0 10px 2px;font:500 11px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t3)}
.xc-g{border-top:1px solid var(--ink);border-left:1px solid var(--ln)}.xc-g i{position:relative;aspect-ratio:1.15;border-right:1px solid var(--ln);border-bottom:1px solid var(--ln)}
.xc-g i.tk::after{content:"";position:absolute;inset:7px;border:1px solid var(--ln);border-radius:5px;background:repeating-linear-gradient(135deg,transparent 0 5px,rgba(0,0,0,.05) 5px 6px)}
.xc-g i.on::after{content:"";position:absolute;inset:7px;border-radius:5px;background:var(--ink);opacity:clamp(0,calc(var(--l1)*4 - 1.6),1);transform:scale(calc(.82 + .18*clamp(0,calc(var(--l1)*4 - 1.6),1)))}
.xc-g i.on::before{content:"";position:absolute;inset:7px;border:1px solid var(--ink);border-radius:5px}
.xt{display:grid;gap:12px}.xt>div{--o:clamp(0,calc(var(--l2)*7 - var(--i)),1);width:62%;padding:15px 16px;border:1px solid var(--ink);border-radius:14px 14px 14px 3px;display:grid;gap:8px;opacity:var(--o);transform:translateY(calc((1 - var(--o))*14px))}
.xt>div.r{justify-self:end;border-color:var(--ln);border-radius:14px 14px 3px 14px;background:var(--g)}.xt>div i{display:block;height:1px;background:var(--ink)}.xt>div.r i{background:#b4b7bf}
.xr{border:1px solid var(--ink);border-radius:10px;padding:22px 22px 18px;background:#fff}.xr .fa-k{margin-top:16px}
.xr-h{display:flex;justify-content:space-between;align-items:center;padding-bottom:16px;border-bottom:1px solid var(--ink)}.xr-h b{width:34%;height:9px;background:var(--ink);border-radius:2px}
.xr-h span{font:500 11px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;opacity:clamp(0,calc(var(--l3)*8 - 6.6),1)}
.xr-r{--o:clamp(0,calc(var(--l3)*7 - var(--i)),1);display:flex;justify-content:space-between;align-items:center;padding:15px 0;border-bottom:1px solid var(--ln)}
.xr-r i{height:1px;background:var(--ink);transform-origin:left;transform:scaleX(var(--o))}.xr-r b{width:13%;height:9px;border-radius:2px;background:var(--ink);opacity:var(--o)}
.xr-f{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding-top:16px;opacity:clamp(0,calc(var(--l3)*7 - 5),1)}.xr-f i{height:34px;border-radius:5px;background:var(--ink)}.xr-f i+i{background:none;border:1px solid var(--ink)}
@media(min-width:861px){
.fa3.sp-live .fa3-g{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);column-gap:clamp(40px,6vw,110px)}
.fa3.sp-live .fa3-h{grid-column:1/-1}
.fa3.sp-live .fa3-f{grid-column:1;grid-row:2/5;position:sticky;top:calc(50vh - 200px);align-self:start;width:100%;max-width:none;margin:0}
.fa3.sp-live .fa3-t{grid-column:2;min-height:76vh;margin:0;display:flex;flex-direction:column;justify-content:center}
.fa3.sp-live .t1{grid-row:2}.fa3.sp-live .t2{grid-row:3}.fa3.sp-live .t3{grid-row:4}
.fa3.sp-live .xf1{opacity:calc(1 - clamp(0,calc((var(--p,0) - .34)*14),1))}
.fa3.sp-live .xf2{opacity:calc(clamp(0,calc((var(--p,0) - .4)*14),1)*(1 - clamp(0,calc((var(--p,0) - .7)*14),1)))}
.fa3.sp-live .xf3{opacity:clamp(0,calc((var(--p,0) - .76)*14),1)}}
.far .fd-r,.far .fd-f{--o:clamp(0,calc(var(--p,1)*8 - var(--k,0)),1);opacity:var(--o);transform:translateY(calc((1 - var(--o))*10px))}
.far .fd-r:nth-child(3){--k:1}.far .fd-r:nth-child(4){--k:2}.far .fd-r:nth-child(5){--k:3}.far .fd-r:nth-child(6){--k:4}.far .fd-f{--k:5.4}
.faw-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(56px,6vw,110px) clamp(22px,3.1vw,60px)}
.faw-h{max-width:46em;margin-bottom:clamp(40px,4.4vw,80px)}.faw-h .st-t{margin-top:18px}
.faw-g{--gap:clamp(44px,4.2vw,76px);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));row-gap:var(--gap);margin-right:34px}
.faw-c{--o:clamp(0,calc(var(--p,1)*9 - var(--i)),1);position:relative;padding:26px 22px 0 0}
.faw-c::before{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:var(--ink);transform-origin:left;transform:scaleX(var(--o))}
.faw-c::after{content:"";position:absolute;left:0;top:-3px;width:7px;height:7px;background:var(--ink);opacity:var(--o)}
.faw-c>*{opacity:var(--o)}
.faw-c span{font:500 11.5px/1 "Geist Mono",monospace;letter-spacing:.05em;color:var(--t3)}
.faw-c b{display:block;margin-top:14px;font:400 clamp(21px,1.75vw,31px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:-.015em}
.faw-c p{margin:10px 0 0;font-size:clamp(14px,.95vw,16.5px);line-height:1.42;color:var(--g2)}
.faw-c:nth-child(5){grid-column:4}.faw-c:nth-child(6){grid-column:3}.faw-c:nth-child(7){grid-column:2}.faw-c:nth-child(8){grid-column:1}
.faw-c:nth-child(n+5){grid-row:2}.faw-c:nth-child(n+5)::before{transform-origin:right}.faw-c:nth-child(n+5)::after{left:auto;right:0}.faw-c:nth-child(n+5){padding:26px 0 0 22px;text-align:left}
.faw-g>.faw-c:nth-child(4)>i{display:none}
.faw-g{position:relative}.faw-g::after{content:"";position:absolute;right:-34px;top:0;width:34px;height:calc(50% + var(--gap)/2 + 1px);border:1px solid var(--ink);border-left:0;border-radius:0 34px 34px 0;opacity:clamp(0,calc(var(--p,1)*9 - 3.6),1);box-sizing:border-box}
.faw-n{margin:0 0 18px;font:500 11.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t3)}.faw-n.b{margin:clamp(26px,2.6vw,46px) 0 0}
@media(max-width:860px){.faw-g{grid-template-columns:minmax(0,1fr);row-gap:0;margin:0;border-left:1px solid var(--ink)}.faw-g::after{display:none}
.faw-c,.faw-c:nth-child(n+5){grid-column:1;grid-row:auto;padding:0 0 30px 22px}.faw-c::before{display:none}.faw-c::after,.faw-c:nth-child(n+5)::after{left:-4px;right:auto;top:2px}
.fa3-f{max-width:none}}
"""

# ---- every build page's first screen plays: its own window fills in row by row, and a second window beside or under it runs in step ----
SIDE = {
    'phone-agent': ('log', '&gt; On the call', [(0, '2:14 PM', 'Call answered'), (1, '2:14 PM', 'Job type and address taken'), (3, '2:15 PM', 'Estimate time offered'), (4, '2:16 PM', 'Booked, summary sent to you')]),
    'website-chat': ('phone', 'Visitor, 10:04 PM', [(0, 'c', 'Do you do vinyl fencing?'), (1, 'o', 'Yes. Want a time for a free estimate?'), (3, 'c', 'Thursday morning?'), (4, 'o', 'Thursday 9 AM is yours.')]),
    'social-messages': ('log', '&gt; One inbox', [(0, 'Facebook', 'Message answered'), (1, 'Instagram', 'Message answered'), (2, 'Google', 'Message answered'), (4, 'All three', 'Same reply, same speed')]),
    'lead-vetting': ('phone', 'New lead', [(0, 'o', 'What kind of fence, and roughly how long?'), (1, 'c', 'Privacy fence, about 180 ft'), (2, 'o', 'When do you want it done?'), (4, 'c', 'This month'), (5, 'o', 'Good fit. Wed 2 PM for an estimate?')]),
    'after-hours': ('own', 'Your phone, 11:40 PM', [(1, 'Not urgent', 'Three calls answered and booked'), (4, 'Urgent', 'Gate stuck open, customer waiting')]),
    'reminders': ('log', '&gt; What ran', [(0, 'Mon', 'Booking confirmed'), (1, 'Wed', 'Reminder sent'), (3, 'Thu 7 AM', 'Reminder sent'), (4, 'Thu 7 AM', 'Customer confirmed')]),
    'dispatch': ('own', 'Your phone', [(1, 'Job running long', 'Crew 2, about 40 minutes'), (3, 'Next job moved', 'Customer told the new time'), (5, 'Day adjusted', 'No calls made')]),
    'job-updates': ('phone', 'Customer&rsquo;s phone', [(0, 'o', 'Your crew is booked for Thursday.'), (1, 'o', 'On the way. About 20 minutes out.'), (3, 'o', 'Job done. Photos attached.'), (4, 'c', 'Looks great, thank you')]),
    'estimates': ('log', '&gt; One draft', [(0, '10:20 AM', 'Voice note in'), (1, '10:21 AM', 'Line items priced your way'), (3, '10:24 AM', 'Draft ready for you'), (4, '10:31 AM', 'Approved and sent')]),
    'proposals': ('own', 'Your phone', [(1, 'Proposal opened', 'Twice, last at 8:12 PM'), (4, 'Option picked', 'Better, signed')]),
    'invoicing': ('log', '&gt; What ran', [(0, 'Fri', 'Job finished'), (1, 'Fri', 'Invoice sent'), (3, 'Day 3', 'Friendly reminder'), (4, 'Day 10', 'Firmer reminder'), (5, 'Day 11', 'Paid')]),
    'bookkeeping': ('log', '&gt; One receipt', [(0, 'Receipt', 'Read'), (1, 'Receipt', 'Labelled: materials'), (2, 'Receipt', 'Put against the job'), (4, 'Month end', 'Costs by job ready')]),
    'review-replies': ('own', 'Your phone', [(1, 'Five stars', 'Reply posted'), (4, 'One star', 'Draft waiting for you')]),
    'win-backs': ('phone', 'Past customer&rsquo;s phone', [(1, 'o', 'Hi, it&rsquo;s Ridgeline Fence. It&rsquo;s been a year since your fence went in. Anything need a look?'), (4, 'c', 'Actually the gate is sagging')]),
    'maintenance-reminders': ('log', '&gt; Due dates', [(0, 'Job done', 'Next service date set'), (2, 'When due', 'Reminder sent'), (4, 'Same week', 'Visit booked')]),
    'referrals': ('phone', 'Customer&rsquo;s phone', [(1, 'o', 'Glad you&rsquo;re happy with the fence. Know a neighbor who needs one?'), (3, 'c', 'My neighbor asked about it, actually'), (4, 'o', 'Send them this link and we&rsquo;ll take it from there.')]),
    'campaigns': ('log', '&gt; One send', [(0, 'List', 'People it fits picked'), (2, 'Message', 'Sent'), (4, 'Replies', 'Landing in your inbox')]),
    'websites': ('log', '&gt; One visitor', [(0, '10:02 PM', 'Lands on your site'), (1, '10:03 PM', 'Reads about the work'), (3, '10:04 PM', 'Books an estimate')]),
    'local-search': ('log', '&gt; This week', [(0, 'Mon', 'Photos added'), (1, 'Wed', 'Post published'), (3, 'Fri', 'Questions answered')]),
    'job-photos': ('log', '&gt; One photo', [(0, 'Photo', 'In from the job'), (1, 'Post', 'Google'), (2, 'Post', 'Facebook'), (3, 'Post', 'Instagram')]),
    'hiring': ('phone', 'Applicant&rsquo;s phone', [(0, 'o', 'Thanks for applying. A few quick questions.'), (1, 'o', 'How many years installing fence?'), (2, 'c', 'Six, wood and vinyl'), (4, 'o', 'Can you do a call Thursday at 4 PM?'), (5, 'c', 'Yes')]),
    'team-assistant': ('phone', 'Crew phone', [(0, 'c', 'What do we do when the customer adds a gate on site?'), (2, 'o', 'From your playbook: the answer, and the page it came from.')]),
    'field-notes': ('log', '&gt; One minute', [(0, 'Voice note', 'Recorded on site'), (1, 'Notes', 'Written up'), (3, 'Job', 'Record updated')]),
    'reports': ('own', 'Your phone, Monday', [(1, 'Your week', 'One page, ready to read')]),
    'call-review': ('log', '&gt; Last month', [(0, 'Calls', 'Read'), (2, 'Lost jobs', 'The moment flagged'), (4, 'Pattern', 'Sent to you')]),
    'custom-agents': ('log', '&gt; Your task', [(0, 'Run', 'Started'), (1, 'Limits', 'Inside the ones you set'), (3, 'Done', 'Summary sent')]),
    'custom-builds': ('log', '&gt; Your process', [(0, 'Described', 'Once'), (2, 'Built', 'Around how you work'), (4, 'Running', 'Adjusted with you')]),
}
def _side(kind, title, rows, strip=False):
    if strip:   # under a split hero: a ruled strip that fills in cell by cell
        return ('<div class="w lvs" aria-hidden="true"><p>%s</p>%s</div>'
                % (title.replace('&gt; ', ''), ''.join('<div data-hd="%d"><span>%s</span><b>%s</b></div>' % (at, {'o': 'Sent', 'c': 'Reply'}.get(a, a), b) for at, a, b in rows)))
    if kind == 'phone':
        return '<div class="ph2" aria-hidden="true"><p>%s</p>%s</div>' % (title, ''.join('<p class="hb %s" data-at="%d">%s</p>' % (a, at, b) for at, a, b in rows))
    if kind == 'own':
        return '<div class="sdw own" aria-hidden="true"><p>%s</p>%s</div>' % (title, ''.join('<p class="hn" data-at="%d"><b>%s</b>%s</p>' % (at, a, b) for at, a, b in rows))
    return '<div class="sdw log" aria-hidden="true"><p>%s</p>%s</div>' % (title, ''.join('<p class="hl" data-at="%d"><time>%s</time>%s</p>' % (at, a, b) for at, a, b in rows))


def liven(name, body):
    if name not in SIDE:
        return body
    m = re.match(r'<section class="(\w+)([^"]*)"(.*?)</section>', body, re.S)
    if not m or 'data-live' in m.group(0):
        return body
    kind, title, rows = SIDE[name]; hero = m.group(0); last = max(r[0] for r in rows)
    # rows of the page's own window arrive one after another
    cnt = {}
    for c in re.findall(r'<(?:div|li|p|tr|a) class="([\w-]+)', hero):
        cnt[c] = cnt.get(c, 0) + 1
    rep = [c for c, v in sorted(cnt.items(), key=lambda x: -x[1]) if 3 <= v <= 8 and c not in ('cta', 'on', 'cd', 'n')]
    if rep:
        k = [0]
        def tag(mm):
            k[0] += 1; return '%s data-hd="%d"' % (mm.group(0), min(k[0] - 1, 6))
        hero = re.sub(r'<(?:div|li|p|tr|a) class="%s[^"]*"' % re.escape(rep[0]), tag, hero); last = max(last, min(k[0] - 1, 6))
    if m.group(1) == 'ih' and '<div class="ih-p"><div class="w ih-pi">' in hero:
        a, b = hero.split('<div class="ih-p"><div class="w ih-pi">', 1); pic = b[:b.rindex('</div></div></section>')]
        hero = '%s<div class="ih-p"><div class="w ih-pi"><div class="lvh">%s%s</div></div></div></section>' % (a, pic, _side(kind, title, rows))
    else:
        hero = hero[:-len('</section>')] + _side(kind, title, rows, True) + '</section>'
    hero = hero.replace('<section class="%s%s"' % (m.group(1), m.group(2)), '<section class="%s%s" data-live="%d"' % (m.group(1), m.group(2), last + 3), 1)
    return hero + body[len(m.group(0)):]


def plug(name, body):
    if name not in BY:
        return body
    g0 = BY[name]['group']
    grid = ('<section class="pl8"><div class="w pl8-i"><h2>It works with the rest.</h2><p>Every build runs in the one app, alongside the others.</p><div class="pl8-g">%s</div></div></section>'
            % ''.join('<a href="/%s" class="%s"><span>[%02d]</span><b>%s</b><em>%d builds</em></a>' % (ORDER[g][0] if g != g0 else next((x for x in ORDER[g] if x != name), ORDER[g][0]), 'on' if g == g0 else '', k + 1, gn, len(ORDER[g]))
                      for k, (g, gn) in enumerate(GROUPS)))
    body, n = re.subn(r'<section class="nx">(?:(?!</section>).)*Works with the rest\.(?:(?!</section>).)*</section>', lambda m: grid, body, flags=re.S)
    if not n and 'class="pl8"' not in body:
        i = body.rfind('<section class="cl'); body = body[:i] + grid + body[i:]
    return body


import drawings as DW
DWX = {  # pages that are not builds: (label, line, title)
    'free-audit': ('The free audit', 'The business, taken apart.', 'Every part of it, checked.'),
    'who-its-for': ('Who it&rsquo;s for', 'Any business that quotes.', 'Built around how you quote.'),
    'about': ('About', 'Colorado.', 'Working with service businesses anywhere in the US.'),
    'whats-new': ('What&rsquo;s new', 'What shipped.', 'Every change, with its date.'),
    'questions': ('Questions', 'Asked before the call.', 'Straight answers.'),
    'integrations': ('Custom', 'Integrations.', 'It works with what you already use.'),
}
GNAME = dict(GROUPS)
TKINDS = ['rect', 'iris', 'doors', 'blinds', 'thru', 'rise', 'slash']
_TORDER = [x for g, _ in GROUPS for x in ORDER[g]] + ['free-audit', 'who-its-for', 'about', 'whats-new', 'questions']
def dportal(slug, label, line_, title):
    i = _TORDER.index(slug) if slug in _TORDER else len(slug)
    return ('<section class="pt pt-dw k-%s%s" style="%s"><div class="pt-s"><div class="pt-a"><span>[%s]</span><p>%s</p></div><div class="pt-d"><h2>%s</h2></div>'
            '<div class="pt-o" aria-hidden="true">%s</div></div></section>' % (TKINDS[i % 7], ' t-blue' if i % 5 == 2 else '', DW.focal(slug), label, line_, title, DW.svg(slug)))


def trans(name, body):
    # one transition per page, drawn for that page: the drawing builds as you scroll, then one part of it grows into the next screen
    if name not in DW.D or name in ('reviews', 'invoicing', 'lead-vetting'):   # these hand over through their own graph
        return body
    body = re.sub(r'<section class="pt pt-(?:bubble|sheet|grid|app|bars|cols)" data-sp>.*?</section>', '', body, flags=re.S) if name in BY and name != 'answering' else body
    if 'class="pt ' in body:
        return body
    secs = re.findall(r'<section\b.*?</section>', body, re.S)
    if ''.join(secs) != body or len(secs) < 2:
        return body
    hit = [i for i, x in enumerate(secs) if re.match(r'<section class="st\b', x)]
    at = (hit[0] + 1) if hit and name in BY else 1
    if name in DWX:
        label, line_, title = DWX[name]
    else:
        g = BY[name]['group']; plain = re.sub(r'<[^>]+>', '', body)
        short = ap(BY[name]['short']); x3 = ap(X[name][3]) if name in X and isinstance(X[name][3], str) else ''
        title = short if short and re.sub(r'<[^>]+>', '', short) not in plain else (x3 or short or GLINE[g])
        label, line_ = GNAME[g], BY[name]['name'] + '.'
    secs.insert(at, dportal(name, label, line_, title))
    return ''.join(secs)


def figs(name, body):
    if name not in FIGS:
        return body
    after, fig = FIGS[name]; secs = re.findall(r'<section\b.*?</section>', body, re.S); assert ''.join(secs) == body, name
    hit = [i for i, x in enumerate(secs) if re.match(r'<section class="%s\b' % after, x)]; assert hit, (name, after)
    secs.insert(hit[0] + 1, fig)
    return ''.join(secs)


CSS_LINE = r"""
.lf{background:#fff;border-top:1px solid var(--ln)}
.lf-i{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(36px,5.4vw,104px);align-items:center;border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(80px,7vw,136px) var(--pad)}
.lf-i::before,.lf-i::after{content:"";position:absolute;top:-3px;width:5px;height:5px;background:var(--ink)}.lf-i::before{left:-3px}.lf-i::after{right:-3px}
.lf h2{margin:0;max-width:11em;font:400 clamp(30px,2.9vw,54px)/1.08 Georgia,"Times New Roman",serif;letter-spacing:-.022em;text-wrap:balance}
.lf-k{margin:clamp(12px,1vw,18px) 0 0;font:500 11.5px/1.5 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--t3)}
.lf-t>p:not(.lf-k){margin:clamp(18px,1.6vw,30px) 0 0;max-width:25em;font-size:clamp(15.5px,1.05vw,19px);line-height:1.5;color:var(--t2)}
.lf .cta{margin-top:clamp(22px,2vw,36px);justify-content:flex-start}
.lf.f .lf-d{justify-self:start}.lf.f .lf-t{order:2}
.lf-d{--d:clamp(0,calc((var(--p,1) - .3)*1.75),1);width:100%;max-width:540px;justify-self:end}
.lf-n{margin:0;text-align:right;font:500 11px/1 "Geist Mono",monospace;color:var(--t3)}
.lgr{--k:var(--ink);--bg:#fff;--soft:#eceef2;position:relative;aspect-ratio:16/10;margin:34px 0 46px}
.lgr svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.lgr svg *{vector-effect:non-scaling-stroke;fill:none}
.lgr-w{position:absolute;inset:0;clip-path:inset(-14px calc((1 - var(--d,1))*(100% + 14px) - 14px) -14px -14px)}
.lgr .ax{stroke:var(--k);stroke-width:1}.lgr .gr{stroke:#c4c7cd;stroke-width:1;stroke-dasharray:1.5 5}
.lgr .ln{stroke:var(--k);stroke-width:1.25;stroke-linejoin:round}.lgr .ln.n2{stroke-width:1.1}
.lgr .l2{stroke:#9a9da5;stroke-width:1.2;stroke-dasharray:5 4;opacity:clamp(0,calc(var(--p,1)*5 - 1),1)}
.lgr .l2[style]{opacity:clamp(0,calc((var(--d,1) - var(--t))*8),1)}
.lgr .dr{stroke:#a3a6ad;stroke-width:1;stroke-dasharray:1.5 3.5;opacity:clamp(0,calc((var(--d,1) - var(--t))*14),1)}
.lgr .nd{--q:clamp(0,calc((var(--d,1) - var(--t))*14 + .02),1);position:absolute;width:5px;height:5px;margin:-2.5px 0 0 -2.5px;background:var(--k);opacity:var(--q);transform:scale(calc(.4 + var(--q)*.6))}
.lgr .nd.o{width:4px;height:4px;margin:-2px 0 0 -2px;border-radius:50%}
.lgr .nd.r,.lgr .nd.fl{width:13px;height:13px;margin:-6.5px 0 0 -6.5px;border-radius:50%;background:var(--bg);box-shadow:inset 0 0 0 1.5px var(--k)}
.lgr .nd.r::after,.lgr .nd.fl::after{content:"";position:absolute;inset:4.5px;border-radius:50%;background:var(--k)}
.lgr .nd.fl{box-shadow:inset 0 0 0 1.5px var(--k),0 0 0 3px var(--bg),0 0 0 4px var(--k)}
.lgr .lgp{position:absolute;padding:4px 6px 3px;border-radius:3px;background:var(--k);color:var(--bg);font:500 9.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;white-space:nowrap;transform:translate(-50%,-50%);opacity:clamp(0,calc((var(--d,1) - var(--t))*10 + .02),1)}
.lgr .lgp.g{background:var(--soft);color:var(--k)}.lgr .lgp.e{transform:translate(-100%,-50%)}
.lgr .tk{position:absolute;top:calc(100% + 13px);transform:translateX(-50%);font:500 10.5px/1 "Geist Mono",monospace;color:var(--t3);white-space:nowrap}
.lgr .tk::before{content:"";position:absolute;left:50%;top:-13px;height:5px;border-left:1px solid var(--k)}
.lgr .tk.a{transform:none}.lgr .tk.a::before{left:0}.lgr .tk.z{transform:translateX(-100%)}.lgr .tk.z::before{left:auto;right:0}
.lgr .cp{position:absolute;left:0;bottom:calc(100% + 14px);margin:0;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--t3)}
.lgr .hz{position:absolute;background:repeating-linear-gradient(135deg,transparent 0 5px,rgba(23,24,26,.2) 5px 6px);opacity:clamp(0,calc((var(--d,1) - var(--t))*6),1)}
.lgr .hz.h2{background:repeating-linear-gradient(45deg,transparent 0 8px,rgba(23,24,26,.13) 8px 9px)}
.lgr-k{position:absolute;right:0;bottom:calc(100% + 8px);display:flex;gap:6px;margin:0}
.lgr-k .lgp{position:static;display:inline-flex;align-items:center;gap:7px;transform:none;opacity:1}
.lgr-k i{width:14px;border-top:1.6px solid currentColor}.lgr-k i.o{border-top-width:1.1px}.lgr-k i.d{border-top:1.2px dashed currentColor}.lgr-k i.q{width:6px;height:6px;border:0;background:currentColor}
.lf.dk{background:var(--dk);color:#fff;border-top:0}.lf.dk .lf-i{border-color:var(--dl)}.lf.dk .lf-i::before,.lf.dk .lf-i::after{background:#fff}
.lf.dk .lf-t>p:not(.lf-k){color:#a3a5aa}.lf.dk .lf-k,.lf.dk .lf-n,.lf.dk .lgr .cp,.lf.dk .lgr .tk{color:#7f8187}
.lf.dk .lgr{--k:#fff;--bg:var(--dk);--soft:#2b2c30}.lf.dk .lgr .lgp.g{color:#e3e4e7}.lf.dk .lgr .l2{stroke:#6f7279}.lf.dk .lgr .hz{background:repeating-linear-gradient(135deg,transparent 0 5px,rgba(255,255,255,.2) 5px 6px)}
@media(max-width:1100px){.lf-i{grid-template-columns:minmax(0,1fr)}.lf-d,.lf.f .lf-d{justify-self:start}.lf.f .lf-t{order:0}.lf h2{max-width:14em}}
@media(max-width:860px){.lf-i{padding:56px var(--pad) 52px;gap:30px}.lf h2{font-size:28px}.lgr{aspect-ratio:5/4}
.lgr .lgp,.lgr .tk,.lgr .cp{font-size:9.5px;letter-spacing:.02em}.lgr-k{left:0;right:auto;flex-wrap:wrap}.lgr:has(.lgr-k) .cp{display:none}}
"""


def spine(title, events):
    return ('<section class="spn" data-sp><div class="spn-s"><p class="spn-h">%s</p><div class="spn-b"><div class="spn-l"><i></i></div><ol>%s</ol></div></div></section>'
            % (title, ''.join('<li class="%s" style="--i:%d"><time>%s</time><b>%s</b></li>' % ('l' if n % 2 == 0 else 'r', n, t, x) for n, (t, x) in enumerate(events))))


def dayline(title, small, href, link, events):
    # the whole day as one stepped line: it climbs a step each time something is handled; the last moment is the one that rang a person
    hx = lambda h: (h - 6) * 100 / 21.0; lv = lambda k: 88 - k * 14; xs = [hx(h) for h, _, _ in events]; n = len(xs) - 1
    cur = _dense([(0, lv(0) - 7)] + [(x, lv(i + 1) + (0 if i < n - 1 else 0)) for i, x in enumerate(xs[:n])] + [(xs[n], lv(n) - 3), (100, lv(n) - 4)]); d = _poly(cur)
    base = _AX + ''.join('<path class="gr" d="M0 %d H100"/>' % lv(k) for k in range(1, n + 1)) + ''.join(_dr(x, lv(i + 1)) for i, x in enumerate(xs[:n])) + _dr(xs[n], lv(n) - 3)
    lab = ''.join('<div class="dln-l" style="left:%.2f%%;top:%d%%;--t:%.3f"><time>%s</time><b>%s</b></div>' % (x, lv(i + 1), x / 100, events[i][1], events[i][2]) for i, x in enumerate(xs[:n]))
    lab += '<div class="dln-l n" style="left:%.2f%%;top:%d%%;--t:.9"><time>%s</time><b>%s</b></div>' % (xs[n], lv(n) - 3, events[n][1], events[n][2])
    html = ''.join(_nd(x, lv(i + 1)) for i, x in enumerate(xs[:n])) + _nd(xs[n], lv(n) - 3, 'fl') + lab + _ticks([hx(h) for h in range(6, 28, 3)], ['6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM', '12 AM', '3 AM'])
    lst = '<ol class="dln-o">%s</ol>' % ''.join('<li><time>%s</time>%s</li>' % (t, x) for _, t, x in events)
    return ('<section class="dln" data-sp><div class="dln-s"><div class="w dln-i"><div class="dln-t"><h2>%s</h2><div><p>%s</p><a class="btn q" href="%s">%s</a></div></div>%s%s</div></div></section>'
            % (title, small, href, link, _lg(base, _ln(d), html, 'Handled without you, across one day'), lst))


def ch(n, html):
    return html.replace('<section ', '<section data-ch="%d" ' % n, 1)


_arc = lambda h: -21 + (h - 6) * 2.0
DHERO_ART = ('<div class="dh-g" aria-hidden="true"></div><div class="dh-a" aria-hidden="true"><i class="arc"></i>%s<i class="sun"></i></div>'
             % ''.join('<i class="hr" style="--a:%.1fdeg"><span>%s</span></i>' % (_arc(h), t) for h, t in zip(range(6, 28, 3), ['6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM', '12 AM', '3 AM'])))
CHB = '<nav class="chb" aria-label="Parts of the day">%s</nav>' % ''.join('<a href="#">%s <i>[0%d]</i></a>' % (t, i + 1) for i, t in enumerate(['The day', 'Morning', 'Afternoon', 'Evening', 'Night']))


DAYP = ('<div class="dayp2">'
        + '<section class="dhero">%s<div class="w dhero-i"><span class="lb">A day with it running</span><h1>One day, start to finish.</h1><p class="sub">Scroll through a day at an example business. The pictures are sample data.</p><div class="cta">%s</div></div></section>' % (DHERO_ART, BOOK)
        + ch(0, spine('One day at an example business', [('6:31 AM', 'A form came in. Answered and booked.'), ('9:12 AM', 'A missed call. A text back in 9 seconds.'), ('12:40 PM', 'One job ran long. Two stops moved.'),
                                                          ('4:12 PM', 'The job ended. The invoice went out.'), ('6:05 PM', 'Monday&rsquo;s quote got its check-in.'), ('2:07 AM', 'An urgent call. Booked for 7 AM, nobody woken.')]).replace('data-sp', 'data-sp data-cv', 1))
        + ch(1, wash('a', '9:12 AM', 'The phone rings while you&rsquo;re on a roof.', 'It still gets answered.'))
        + ch(1, words([('', 'A reply goes out in seconds.', 'Sorry we missed you, with times to pick from. No callback list.'),
                       ('', 'It all lands in your app.', 'The thread, the lead and what happens next, in one place.')], THREAD))
        + ch(2, design('dial', 'One job running long should not cost you the afternoon.', 'The day adjusts without you making the calls.', '/dispatch', 'Scheduling and dispatch'))
        + ch(2, portal('sheet', '4:12 PM', 'The job ended.', 'Invoices go out when the job is done.'))
        + ch(2, words([('', 'Friendly first, firmer later.', 'And never from you personally.'),
                       ('', 'They stop the moment it is paid.', 'You can stop them for one customer in one tap.'),
                       ('', 'You get paid without being the one who asks.', 'What is outstanding, by customer and by age.')], INVOICE, True))
        + ch(3, wash('b', '6:05 PM', 'A quote nobody chases is a job you gave away.'))
        + ch(3, design('stack', 'Days 2, 5 and 10, then monthly, until it&rsquo;s a yes or a no.', 'Each quote is followed up on a schedule and stops the moment there is an answer.', '/follow-up', 'Follow-up', False, 'f'))
        + ch(3, dayline('Six things handled without you. Not one woke you up.', 'The whole day on one line. Sample data from an example business.', '/reports', 'Reports',
                        [(6.52, '6:31 AM', 'Form answered and booked'), (9.2, '9:12 AM', 'Missed call texted back'), (12.67, '12:40 PM', 'Two stops moved'), (16.2, '4:12 PM', 'Invoice sent'),
                         (18.08, '6:05 PM', 'Quote check-in sent'), (26.12, '2:07 AM', 'Urgent call, first slot booked')]))
        + ch(4, design('dotsfs', 'Nobody gets woken up at 2 AM.', 'The urgent call gets the first slot. The quote request gets the next open one.', '/after-hours', 'After hours', True, 'fs'))
        + CHB + '</div>' + CL)

CSS_DAY = r"""
.dayp2{background:#fff}
.dhero{background:#fff;border-bottom:1px solid var(--ln)}.dhero-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);text-align:center;padding:clamp(96px,12vh,180px) 24px clamp(88px,11vh,160px);min-height:calc(100vh - 61px);box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center}
.dhero h1{margin:20px auto 0;max-width:10em;font-size:clamp(44px,5.4vw,104px);line-height:.98;letter-spacing:-.05em;font-weight:600;white-space:normal}
.dhero .sub{margin:20px auto 0}.dhero em{margin-top:clamp(40px,6vh,80px);font:500 12px/1 "Geist Mono",monospace;font-style:normal;color:var(--t3)}
/* words scroll, the picture stays */
.wsc{background:#fff;border-bottom:1px solid var(--ln)}
.wsc-g{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.wsc-w>div{display:flex;flex-direction:column;justify-content:center;min-height:88vh;padding:0 var(--pad)}
.wsc time{margin-bottom:22px;font:500 13px/1 "Geist Mono",monospace;color:var(--t3)}
.wsc h2,.dsn h2{margin:0;max-width:12em;font:400 clamp(30px,3.1vw,58px)/1.12 Georgia,"Times New Roman",serif;letter-spacing:-.022em;text-wrap:balance}
.wsc p,.dsn p{margin:clamp(16px,1.4vw,26px) 0 0;max-width:23em;font-size:clamp(16px,1.15vw,21px);line-height:1.45;color:var(--t2)}
.wsc-p{border-left:1px solid var(--ln);background:var(--pn)}
.wsc-s{position:sticky;top:60px;height:calc(100vh - 60px);display:flex;align-items:center;justify-content:center;padding:0 clamp(20px,3vw,56px);box-sizing:border-box}.wsc-s>*{max-width:100%}
.wsc.f .wsc-w{order:2}.wsc.f .wsc-p{border-left:0;border-right:1px solid var(--ln)}
/* the words stay, a drawing builds */
.dsn{background:#fff;border-bottom:1px solid var(--ln)}.dsn.dk{background:var(--dk);color:#fff;border-bottom:0}
.dsn-g{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);align-items:center;border-left:1px solid var(--ln);border-right:1px solid var(--ln);min-height:88vh;box-sizing:border-box}.dsn.dk .dsn-g{border-color:var(--dl)}
.dsn-t{padding:0 var(--pad)}.dsn .btn{margin-top:clamp(22px,2vw,36px)}.dsn.dk p{color:#a3a5aa}
.dsn-d{display:flex;align-items:center;justify-content:center;height:100%;padding:clamp(28px,4vw,72px);box-sizing:border-box;border-left:1px solid var(--ln)}.dsn.dk .dsn-d{border-color:var(--dl)}
.dsn.sp-live{height:300vh}.dsn.sp-live .dsn-g{position:sticky;top:0;height:100vh;padding-top:60px}
.dsn svg{width:min(560px,100%);height:auto;overflow:visible}
.dsn svg circle,.dsn svg line,.dsn svg path{fill:none;stroke:var(--ink);stroke-width:1}
.dsn svg line[style]{opacity:clamp(.16,calc(var(--p,1)*52 - var(--i)),1)}.dsn .rd{stroke:#a3a6ad;stroke-dasharray:1.5 5}
.dsn .r1{stroke-width:1.5;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--p,1))}
.dsn .hx{stroke-width:1.5;stroke-dasharray:3 4;opacity:clamp(0,calc(var(--p,1)*4 - 1.4),1)}
.dsn .hd{transform-origin:200px 200px;transform:rotate(calc(var(--p,1)*360deg))}.dsn .hd rect,.dsn .c{fill:var(--ink)}
.dsn .hop{flex:none;width:min(640px,100%);aspect-ratio:560/300}.hop .bl{stroke:var(--ink)}
.hop .hp{--q:clamp(0,calc(var(--p,1)*4.6 - var(--i) - .1),1);stroke-width:1.25;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--q))}
.hop .dr2{stroke:#a3a6ad;stroke-dasharray:1.5 4;opacity:clamp(0,calc(var(--p,1)*4.6 - var(--i) - .6),1)}
.hop .sq{fill:var(--ink);opacity:clamp(0,calc(var(--p,1)*4.6 - var(--i,-1) - .9),1)}
.hop text{font:500 10.5px "Geist Mono",monospace;fill:var(--t3);text-anchor:middle;opacity:clamp(0,calc(var(--p,1)*4.6 - var(--i,-1) - .9),1)}
.stk{display:flex;flex-direction:column-reverse;align-items:center;gap:10px;width:min(520px,100%)}
.stk i{--q:clamp(0,calc(var(--p,1)*11.5 - var(--i)),1);height:clamp(26px,3.6vh,40px);border-radius:10px;background:#eceef2;opacity:var(--q);transform:translateY(calc((1 - var(--q))*-90px)) rotate(calc((1 - var(--q))*-4deg))}
.stk i.k{background:var(--ink)}.stk i.b{background:#9a9da5}.stk i.o{background:none;box-shadow:inset 0 0 0 1.5px var(--ink)}
.dts{display:grid;grid-template-columns:repeat(12,1fr);gap:clamp(8px,1.1vw,18px);width:min(560px,100%)}
.dts i{position:relative;aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.1)}
.dts i::after{content:"";position:absolute;inset:0;border-radius:50%;background:#fff;opacity:clamp(0,calc(var(--p,1)*var(--n) - var(--i)),1);transform:scale(clamp(.2,calc(var(--p,1)*var(--n) - var(--i)),1))}
.dts i.b::after{background:none;box-shadow:inset 0 0 0 1.5px #fff}
/* the clock's recipe with other objects: a drawn thing does its job, then its dark body becomes the next screen */
.pt{background:var(--dk);color:#fff}.pt-s{display:grid;place-items:center;padding:clamp(96px,10vw,180px) 24px;text-align:center}.pt-a,.pt-o,.pt-n{display:none}
.pt h2{margin:0 auto;max-width:13em;font-size:clamp(34px,4.4vw,84px);line-height:1.02;letter-spacing:-.045em;font-weight:600;text-wrap:balance}
.pt.sp-live{height:300vh;background:#fff}
.pt.sp-live .pt-s{--cy:61%;--w:300px;--h:100px;--r:30px;position:sticky;top:0;height:100vh;height:100svh;padding:0;overflow:hidden;box-sizing:border-box}
.pt.sp-live .pt-a{display:block;position:absolute;left:0;right:0;top:clamp(92px,14vh,170px);padding:0 24px;color:var(--ink);opacity:var(--f,1);transform:translateY(calc((1 - var(--f,1))*-36px))}
.pt-a span{font:500 11.5px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--t3)}
.pt-a p{margin:16px auto 0;max-width:15em;font:400 clamp(28px,2.9vw,52px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:-.02em;text-wrap:balance}
.pt.sp-live .pt-d{--gx:var(--g,0);--gy:var(--g,0);--x:calc((50% - var(--w)/2)*(1 - var(--gx)));position:absolute;inset:0;display:grid;place-items:center;padding:0 24px;background:var(--dk);
clip-path:inset(calc((var(--cy) - var(--h)/2)*(1 - var(--gy))) var(--x) calc((100% - var(--cy) - var(--h)/2)*(1 - var(--gy))) var(--x) round calc(var(--r)*(1 - var(--g,0))))}
.pt.sp-live .pt-d h2{opacity:var(--t,0);transform:translateY(calc((1 - var(--t,0))*40px))}
.pt.sp-live .pt-o{display:block;position:absolute;left:50%;top:var(--cy);width:var(--w);height:var(--h);transform:translate(-50%,-50%);opacity:var(--f,1)}
.pt.sp-live .pt-n{display:block;position:absolute;left:0;right:0;top:calc(var(--cy) + var(--h)/2 + 24px);font:500 13px/1 "Geist Mono",monospace;letter-spacing:.02em;color:var(--t2);opacity:var(--f,1)}
.pt-o i{position:absolute}
/* a reply being typed */
.pt-bubble.sp-live .pt-s{--w:min(420px,80vw);--h:128px;--r:38px}
.pt-bubble .btl{right:30px;bottom:-9px;width:26px;height:26px;border-radius:3px;background:var(--dk);transform:rotate(45deg)}
.pt-bubble .d{left:calc(42px + var(--i)*24px);top:50%;width:11px;height:11px;margin-top:-5.5px;border-radius:50%;background:#fff;opacity:calc(clamp(.22,calc(var(--a,0)*7 - var(--i) - .4),1)*clamp(0,calc((.6 - var(--a,0))*14),1))}
.pt-bubble .b{left:42px;height:2px;background:#fff}.pt-bubble .b1{top:50px;width:calc(clamp(0,calc((var(--a,0) - .58)*5),1)*66%)}.pt-bubble .b2{top:78px;width:calc(clamp(0,calc((var(--a,0) - .76)*5),1)*42%)}
/* an invoice writing itself, then unfolding sideways before it opens */
.pt-sheet.sp-live .pt-s{--w:min(290px,66vw);--h:372px;--r:12px;--cy:63%}
.pt-sheet.sp-live .pt-d{--gx:min(calc(var(--g,0)*3.2),1);--gy:clamp(0,calc(var(--g,0)*1.5 - .5),1)}
.pt-sheet .hd{left:24px;top:30px;width:34%;height:2px;background:#fff}
.pt-sheet .srw{left:24px;right:24px;top:var(--y);height:1px;opacity:clamp(0,calc(var(--a,0)*5 - var(--i) - .6),1)}
.pt-sheet .srw::before,.pt-sheet .srw::after{content:"";position:absolute;top:0;height:1px;background:rgba(255,255,255,.75)}.pt-sheet .srw::before{left:0;width:var(--l)}.pt-sheet .srw::after{right:0;width:16%}
.pt-sheet .ru{left:24px;right:24px;top:240px;border-top:1px dashed rgba(255,255,255,.4)}
.pt-sheet em{position:absolute;left:24px;bottom:28px;padding:5px 7px 4px;border:1px solid rgba(255,255,255,.55);border-radius:3px;font:500 10.5px/1 "Geist Mono",monospace;font-style:normal;letter-spacing:.05em;text-transform:uppercase;color:#fff;opacity:clamp(0,calc((var(--a,0) - .88)*12),1)}
.pt-sheet.sp-live .pt-n{left:50%;right:auto;width:var(--w);top:calc(var(--cy) + var(--h)/2 - 112px);transform:translateX(-50%);box-sizing:border-box;padding-right:24px;text-align:right;font-size:22px;letter-spacing:-.01em;color:#fff}
/* thirty-two tiles filling in, then closing up into one screen */
.pt-grid.sp-live .pt-s{--w:min(560px,84vw);--h:min(280px,42vw);--cy:62%}
.pt-grid.sp-live .pt-d{z-index:2;background:none;clip-path:none}
.pt-grid.sp-live .pt-o{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:calc((1 - var(--g,0))*8px);opacity:1;top:calc(var(--cy) + (50% - var(--cy))*var(--g,0));width:calc(var(--w) + (100% - var(--w))*var(--g,0));height:calc(var(--h) + (100% - var(--h))*var(--g,0))}
.pt-grid .pt-o i{position:static;background:var(--dk);border-radius:calc((1 - var(--g,0))*5px);box-shadow:0 0 0 calc(var(--g,0)*1px) var(--dk);opacity:clamp(.09,calc(var(--a,0)*36 - var(--i) + var(--g,0)*60),1)}
/* three bars filling, one per leak, then closing up into one screen */
.pt-bars.sp-live .pt-s{--w:min(520px,84vw);--h:min(210px,40vw);--cy:62%}
.pt-bars.sp-live .pt-d{z-index:2;background:none;clip-path:none}
.pt-bars.sp-live .pt-o{display:grid;grid-template-rows:repeat(3,minmax(0,1fr));gap:calc((1 - var(--g,0))*14px);opacity:1;top:calc(var(--cy) + (50% - var(--cy))*var(--g,0));width:calc(var(--w) + (100% - var(--w))*var(--g,0));height:calc(var(--h) + (100% - var(--h))*var(--g,0))}
.pt-bars .pt-o i{position:relative;box-shadow:inset 0 0 0 1px var(--ink),0 0 0 calc(var(--g,0)*1px) var(--dk);border-radius:calc((1 - var(--g,0))*3px);overflow:hidden}
.pt-bars .pt-o i::after{content:"";position:absolute;inset:0;background:var(--dk);transform-origin:left;transform:scaleX(clamp(0,calc(var(--a,0)*3.3 - var(--i) + var(--g,0)*6),1))}
/* a drawing made for the page: it draws itself, then one part of it fills and grows into the next screen */
.pt-dw.sp-live .pt-s{--W:min(860px,86vw,calc((100vh - 330px)*1.75));--H:calc(var(--W)*4/7);--cy:calc(50% + 70px)}
.pt-dw.sp-live .pt-o{width:var(--W);height:var(--H);z-index:2}
.pt-dw svg{display:block;width:100%;height:100%;overflow:visible}
.pt-dw svg *{fill:none;stroke:var(--ink);stroke-width:.85;stroke-linecap:round;stroke-linejoin:round}
.pt-dw svg .s{stroke-dasharray:1;stroke-dashoffset:clamp(0,calc(1 - (var(--a,0)*1.12*var(--n) - var(--i))),1)}
.pt-dw svg .g{stroke:#b4b7bf}
.pt-dw svg .da{stroke:#b4b7bf;stroke-dasharray:3 4;opacity:clamp(0,calc(var(--a,0)*1.12*var(--n) - var(--i)),1)}
.pt-dw svg .nd{fill:var(--ink);stroke:none;opacity:clamp(0,calc(var(--a,0)*1.12*var(--n) - var(--i)),1)}
.pt-dw.sp-live .pt-d{--L:calc(50% - var(--W)/2 + var(--fx)*var(--W));--T:calc(var(--cy) - var(--H)/2 + var(--fy)*var(--W));--k:calc(1 - var(--g,0));z-index:1;
opacity:clamp(0,calc(var(--a,0)*9 - 7.9 + var(--g,0)*20),1);
clip-path:inset(calc(var(--T)*var(--k)) calc((100% - var(--L) - var(--fw)*var(--W))*var(--k)) calc((100% - var(--T) - var(--fh)*var(--W))*var(--k)) calc(var(--L)*var(--k)) round calc(var(--fr)*var(--W)*var(--k)))}
@media(max-width:860px){.pt-dw.sp-live .pt-s{--W:min(86vw,calc((100vh - 300px)*1.75));--cy:58%}.pt-dw svg *{stroke-width:1.7}}
/* seven ways a drawing hands over to the next screen */
.pt-dw.t-blue .pt-d{background:none}
.pt-dw.k-iris.sp-live .pt-d{clip-path:circle(calc(var(--fh)*var(--W)*.5*var(--k) + 150vmax*var(--g,0)) at calc(var(--L) + var(--fw)*var(--W)/2) calc(var(--T) + var(--fh)*var(--W)/2))}
.pt-dw.k-rise.sp-live .pt-d{opacity:1;clip-path:inset(calc(var(--k)*100%) 0 0 0 round calc(var(--k)*56px) calc(var(--k)*56px) 0 0)}
.pt-dw.k-blinds.sp-live .pt-d{opacity:1;clip-path:none;-webkit-mask:repeating-linear-gradient(180deg,#000 0 calc(var(--g,0)*12.6vh),transparent 0 12.5vh);mask:repeating-linear-gradient(180deg,#000 0 calc(var(--g,0)*12.6vh),transparent 0 12.5vh)}
.pt-dw.k-slash.sp-live .pt-d{opacity:1;clip-path:polygon(calc(100% - var(--g,0)*170%) 0,100% 0,100% 100%,calc(150% - var(--g,0)*170%) 100%)}
.pt-dw.k-doors.sp-live .pt-d{opacity:1;clip-path:none;z-index:0}
.pt-dw.k-doors.sp-live .pt-s::before,.pt-dw.k-doors.sp-live .pt-s::after{content:"";position:absolute;top:0;bottom:0;width:50.2%;background:#fff;z-index:1}
.pt-dw.k-doors.sp-live .pt-s::before{left:0;transform:translateX(calc(var(--g,0)*-100%));box-shadow:1px 0 0 var(--ln)}.pt-dw.k-doors.sp-live .pt-s::after{right:0;transform:translateX(calc(var(--g,0)*100%))}
.pt-dw.k-doors.sp-live .pt-a{z-index:2}
.pt-dw.k-thru.sp-live .pt-d{clip-path:none;opacity:clamp(0,calc(var(--g,0)*1.7 - .25),1)}
.pt-dw.k-thru.sp-live .pt-o{opacity:calc(1 - var(--g,0)*.9);transform-origin:calc((var(--fx) + var(--fw)/2)*100%) calc((var(--fy) + var(--fh)/2)*175%);transform:translate(-50%,-50%) scale(calc(1 + var(--g,0)*var(--g,0)*22))}
/* five columns filling, then closing up into one screen */
.pt-cols.sp-live .pt-s{--w:min(420px,80vw);--h:min(150px,34vw);--cy:62%}
.pt-cols.sp-live .pt-d{z-index:2;background:none;clip-path:none}
.pt-cols.sp-live .pt-o{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:calc((1 - var(--g,0))*12px);opacity:1;top:calc(var(--cy) + (50% - var(--cy))*var(--g,0));width:calc(var(--w) + (100% - var(--w))*var(--g,0));height:calc(var(--h) + (100% - var(--h))*var(--g,0))}
.pt-cols .pt-o i{position:relative;box-shadow:inset 0 0 0 1px var(--ink),0 0 0 calc(var(--g,0)*1px) var(--dk);border-radius:calc((1 - var(--g,0))*3px);overflow:hidden}
.pt-cols .pt-o i::after{content:"";position:absolute;inset:0;background:var(--dk);transform-origin:bottom;transform:scaleY(clamp(0,calc(var(--a,0)*5.4 - var(--i) + var(--g,0)*8),1))}
/* fine vertical lines along the top and bottom of dark sections on the build pages */
.yw0,.sg2,.sx.dk,.lf.dk{background-image:linear-gradient(180deg,rgba(16,16,16,0) 0,var(--dk) 180px,var(--dk) calc(100% - 180px),rgba(16,16,16,0) 100%),repeating-linear-gradient(90deg,rgba(255,255,255,.075) 0 1px,transparent 1px 7px)}
/* an app icon being pressed, then opening */
.pt-app.sp-live .pt-s{--w:168px;--h:168px;--r:40px}
.pt-app .mk{position:absolute;left:27%;top:27%;width:46%;height:46%;color:#fff;transform:scale(calc(1 - var(--a,0)*.1))}
.pt-app .rg{inset:-24px;border:1px solid var(--ink);border-radius:58px;opacity:calc(1 - var(--a,0));transform:scale(calc(1.5 - var(--a,0)*.5))}
/* colour-wash bands that open a chapter */
.wb{position:relative;z-index:3;display:grid;place-items:center;min-height:clamp(400px,68vh,740px);padding:80px 24px;box-sizing:border-box;overflow:hidden;text-align:center;color:var(--ink)}
.wb-i{position:relative;z-index:1}
.wb-k{margin:0;font:500 11.5px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:rgba(23,24,26,.6)}
.wb h2{margin:18px auto 0;max-width:14em;font:400 clamp(34px,3.8vw,70px)/1.07 Georgia,"Times New Roman",serif;letter-spacing:-.024em;text-wrap:balance}
.wb-i>p:not(.wb-k){margin:20px auto 0;font-size:clamp(15.5px,1.1vw,19px);color:rgba(23,24,26,.66)}
.wb-a{background:radial-gradient(60% 90% at 18% 10%,#c3ccdb 0,rgba(195,204,219,0) 72%),radial-gradient(55% 90% at 88% 90%,#aab6cc 0,rgba(170,182,204,0) 72%),radial-gradient(50% 70% at 70% 0,#f4f5f7 0,rgba(244,245,247,0) 72%),#e2e5ea}
.wb-b{background:radial-gradient(60% 95% at 82% 14%,#8f9bb8 0,rgba(143,155,184,0) 72%),radial-gradient(60% 90% at 10% 92%,#a7a9c4 0,rgba(167,169,196,0) 72%),radial-gradient(50% 70% at 40% 0,#eceef2 0,rgba(236,238,242,0) 72%),#d5d8e0}
.wb-c{background:radial-gradient(60% 90% at 50% 110%,#b4c0d2 0,rgba(180,192,210,0) 72%),radial-gradient(55% 80% at 0 0,#d2d5dc 0,rgba(210,213,220,0) 72%),radial-gradient(55% 80% at 100% 0,#c9cedb 0,rgba(201,206,219,0) 72%),#eceef1}
.spn.sp-live[data-cv]{height:410vh}.sp-live[data-cv]+.wb{margin-top:-70vh}
/* whole-screen pieces: a line down the middle with the day branching off it; a field of dots behind centred words */
.spn{background:#fff;border-bottom:1px solid var(--ln)}
.spn-s{padding:clamp(64px,7vw,120px) 24px}.spn-h{margin:0 0 clamp(28px,4vh,56px);text-align:center;font:500 13px/1 "Geist Mono",monospace;color:var(--t3)}
.spn-b{position:relative;max-width:1100px;margin:0 auto}.spn-l{position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:var(--ln)}
.spn-l i{display:block;height:100%;background:var(--ink);transform-origin:top;transform:scaleY(var(--p,1))}
.spn-l::after{content:"";position:absolute;left:50%;top:calc(var(--p,1)*100%);width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:var(--ink);box-shadow:0 0 0 5px #fff}
.spn ol{list-style:none;margin:0;padding:0;display:grid}
.spn li{--q:clamp(0,calc(var(--p,1)*6.4 - var(--i) - .1),1);position:relative;width:50%;box-sizing:border-box;padding:clamp(14px,2.4vh,30px) clamp(28px,3.4vw,60px);opacity:var(--q)}
.spn li.l{text-align:right;transform:translateX(calc((1 - var(--q))*-40px))}.spn li.r{margin-left:50%;transform:translateX(calc((1 - var(--q))*40px))}
.spn li::before{content:"";position:absolute;top:50%;width:clamp(16px,2vw,34px);border-top:1.5px solid var(--ink)}.spn li.l::before{right:0}.spn li.r::before{left:0}
.spn time{display:block;font:500 12.5px/1 "Geist Mono",monospace;color:var(--t3)}
.spn b{display:block;margin-top:10px;font:400 clamp(21px,2.1vw,38px)/1.14 Georgia,"Times New Roman",serif;letter-spacing:-.018em}
.spn.sp-live{height:340vh}.spn.sp-live .spn-s{position:sticky;top:0;height:100vh;box-sizing:border-box;padding-top:clamp(84px,11vh,120px);padding-bottom:4vh;display:flex;flex-direction:column}
.spn.sp-live .spn-b{flex:1;width:100%}.spn.sp-live ol{height:100%;grid-template-rows:repeat(6,1fr)}.spn.sp-live li{display:flex;flex-direction:column;justify-content:center;padding-top:0;padding-bottom:0}
.dsn.f .dsn-t{order:2}.dsn.f .dsn-d{border-left:0;border-right:1px solid var(--ln)}
.dts{--n:118}.dsn.fs .dts{--n:290;grid-template-columns:repeat(24,1fr);width:100%;gap:clamp(6px,1vw,16px)}
.dsn.fs .dsn-g{display:block;position:relative;overflow:hidden}.dsn.fs .dsn-d{position:absolute;inset:60px 0 0;border:0;padding:clamp(20px,3vw,48px);align-items:center}
.dsn.fs .dsn-t{position:relative;z-index:1;display:grid;align-content:center;justify-items:center;min-height:88vh;height:100%;box-sizing:border-box;text-align:center;padding:60px 24px 0}
.dsn.fs .dsn-t::before{content:"";position:absolute;left:50%;top:50%;width:min(820px,86vw);height:min(460px,64vh);transform:translate(-50%,-46%);background:radial-gradient(closest-side,var(--dk) 58%,transparent);z-index:-1}
.dsn.fs.sp-live .dsn-g{position:sticky;top:0;height:100vh}.dsn.fs.sp-live .dsn-t{min-height:0}
.dsn.fs h2{max-width:14em}.dsn.fs p{margin-left:auto;margin-right:auto}
/* the day as one line: a whole-screen stepped line graph that is wiped in by the scroll */
.dln{--d:clamp(0,calc(var(--p,1)*1.3 - .1),1);background:#fff;border-bottom:1px solid var(--ln)}
.dln-i{border-left:1px solid var(--ln);border-right:1px solid var(--ln);padding:clamp(64px,6vw,112px) var(--pad);box-sizing:border-box}
.dln-t{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.5fr);gap:clamp(24px,4vw,80px);align-items:end}
.dln h2{margin:0;max-width:15em;font:400 clamp(30px,3.1vw,58px)/1.1 Georgia,"Times New Roman",serif;letter-spacing:-.022em;text-wrap:balance}
.dln-t p{margin:0;max-width:22em;font-size:clamp(15px,1.05vw,19px);line-height:1.45;color:var(--t2)}.dln .btn{margin-top:clamp(14px,1.4vw,22px)}
.dln .lgr{aspect-ratio:21/9;margin:clamp(56px,7vh,84px) 0 30px}
.dln-l{position:absolute;box-sizing:border-box;padding:14px 0 0 14px;white-space:nowrap;opacity:clamp(0,calc((var(--d,1) - var(--t))*12),1)}
.dln-l time{display:block;font:500 12px/1 "Geist Mono",monospace;color:var(--t3)}
.dln-l b{display:block;margin-top:7px;font:400 clamp(15px,1.3vw,22px)/1.14 Georgia,"Times New Roman",serif;letter-spacing:-.012em}
.dln-l.n{padding:0 16px 0 0;transform:translate(-100%,16px);text-align:right;white-space:nowrap}.dln-l.n time{color:var(--ink)}
.dln-o{display:none}
.dln.sp-live{height:300vh}.dln.sp-live .dln-s{position:sticky;top:0;height:100vh}
.dln.sp-live .dln-i{display:flex;flex-direction:column;height:100%;padding-top:clamp(92px,12vh,128px);padding-bottom:clamp(84px,11vh,104px)}
.dln.sp-live .lgr{flex:1;min-height:0;aspect-ratio:auto;margin-bottom:26px}
/* the top of /day: graph paper and the day's arc, with a marker that moves along it as the page starts to scroll */
.dhero{position:relative;overflow:hidden}.dhero-i{position:relative;padding-bottom:clamp(170px,26vh,280px)}
.dh-g{position:absolute;inset:0;background-image:linear-gradient(var(--ln) 1px,transparent 1px),linear-gradient(90deg,var(--ln) 1px,transparent 1px);background-size:56px 56px;background-position:50% 0;opacity:.7;-webkit-mask-image:radial-gradient(ellipse 58% 52% at 50% 40%,transparent 46%,#000 100%);mask-image:radial-gradient(ellipse 58% 52% at 50% 40%,transparent 46%,#000 100%)}
.dh-a{position:absolute;left:50%;top:calc(100% - clamp(150px,23vh,250px));width:240vw;height:240vw;margin-left:-120vw;pointer-events:none}
.dh-a .arc{position:absolute;inset:0;border-radius:50%;border:1px dashed #a9acb3}
.dh-a .hr,.dh-a .sun{position:absolute;left:50%;top:0;width:0;height:50%;transform-origin:50% 100%;transform:rotate(var(--a))}
.dh-a .hr::before{content:"";position:absolute;left:-.5px;top:-5px;height:11px;border-left:1px solid var(--ink)}
.dh-a .hr span{position:absolute;left:0;top:18px;transform:translateX(-50%);font:500 10.5px/1 "Geist Mono",monospace;color:var(--t3);white-space:nowrap}
.dh-a .sun{--a:calc(-20deg + var(--h,0)*40deg)}
.dh-a .sun::before{content:"";position:absolute;left:-8px;top:-8px;width:16px;height:16px;box-sizing:border-box;border-radius:50%;background:#fff;border:1.5px solid var(--ink)}
.dh-a .sun::after{content:"";position:absolute;left:-3px;top:-3px;width:6px;height:6px;border-radius:50%;background:var(--ink)}
/* where you are in the day, along the bottom */
.chb{position:fixed;left:50%;bottom:0;z-index:40;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));width:min(780px,calc(100vw - 460px));background:#fff;box-shadow:0 0 0 1px var(--ln);transform:translate(-50%,110%);transition:transform .35s cubic-bezier(.2,.7,.2,1),background .25s}
.chb.on{transform:translate(-50%,0)}
.chb a{display:flex;justify-content:center;gap:7px;padding:13px 6px 12px;font:500 10.5px/1 "Geist Mono",monospace;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;color:var(--t3);transition:background .25s,color .25s}
.chb a+a{border-left:1px solid var(--ln)}.chb i{font-style:normal;opacity:.6}.chb a.on{background:var(--ink);color:#fff}
.chb.dk{background:#1a1b1e;box-shadow:0 0 0 1px #2c2d31}.chb.dk a{color:#8f9197}.chb.dk a+a{border-color:#2c2d31}.chb.dk a.on{background:#fff;color:var(--ink)}
@media(max-width:1000px){.chb{display:none}}
@media(max-width:860px){.dln-i{padding:56px var(--pad)}.dln-t{grid-template-columns:minmax(0,1fr);gap:16px}.dln h2{font-size:28px}.dln .lgr{aspect-ratio:4/3;margin-top:44px}.dln-l{display:none}.dln-o{display:block;list-style:none;margin:34px 0 0;padding:0}.dln-o li{display:flex;gap:14px;align-items:baseline;padding:11px 0;border-top:1px solid var(--ln);font-size:15.5px;line-height:1.3}.dln-o time{flex:none;width:5.4em;font:500 11.5px/1 "Geist Mono",monospace;color:var(--t3)}.dln-o li:last-child time{color:var(--ink)}
.dln .tk:nth-of-type(even){display:none}.dh-a .hr:nth-of-type(odd) span{display:none}.dh-a .hr span{font-size:9.5px}.dh-g{background-size:40px 40px}}
@media(max-width:860px){.wb{min-height:56vh}.wb h2{font-size:32px}.pt-a p{font-size:27px}.wsc-g,.dsn-g{grid-template-columns:minmax(0,1fr)}.wsc-p{order:-1;border:0!important;border-bottom:1px solid var(--ln)!important}.wsc-s{position:static;height:auto;padding:28px 14px}.wsc-w>div{min-height:0;padding:44px var(--pad)}.wsc.f .wsc-w{order:0}
.spn li,.spn li.r{width:auto;margin:0;text-align:left;transform:none;opacity:1;padding:16px 0 16px 28px}.spn-l{left:0}.spn li::before{left:0!important;right:auto!important;width:16px}.dsn.f .dsn-t{order:0}.dsn.fs .dsn-t{min-height:70vh}.dsn.fs .dts{grid-template-columns:repeat(12,1fr)}
.dsn-g{min-height:0}.dsn-t{padding:56px var(--pad) 8px}.dsn-d{border-left:0;padding:28px var(--pad) 56px}.wsc h2,.dsn h2{font-size:28px}}
"""

out = pathlib.Path(ROOT) / 'site'
_home = H.HOME.replace(H.WHAT, portal('bars', 'One example business', 'Three leaks. It adds up.', 'That is what an audit finds.') + H.WHAT)
assert _home != H.HOME
CSS = H.mono(CSS + CSS_DESK + CSS_CAL + CSS_AFT + CSS_TEAM + CSS_REST + CSS_RHY + CSS_CLEAN + CSS_FULL + CSS_STAGE + CSS_DAY + CSS_LINE + CSS_FA)
(out / 'assets/light-pages.css').write_text(CSS.strip() + '\n')
V = hashlib.sha1(CSS.encode()).hexdigest()[:8]
PCSS = 'light-pages.css?v=' + V
# =====================================================================================
# /patterns : every section pattern from Attio's site, redrawn in Cinder's style, numbered, so Sam can pick. Not linked, not indexed.
# =====================================================================================
import random as _rnd
def _pzl(n, name, where):
    return '<div class="pz-lab"><span>P%02d</span><b>%s</b><em>%s</em></div>' % (n, name, where)
def _pzfig(n, tag, cap):
    return '<p class="pz-cap"><span>fig. %02d</span><b>[%s]</b>%s</p>' % (n, tag, cap)
_PZ = []
def pz(n, theme, name, where, inner, extra=''):
    _PZ.append((n, name))
    return '<section class="pz-s %s" id="p%02d"%s><div class="w pz-i">%s%s</div></section>' % (theme, n, extra, _pzl(n, name, where), inner)

# P01 announcement bar and header
PZ01 = pz(1, 'wh', 'Announcement bar', 'Top of every page, for one current message',
  '<div class="pz-ann"><span class="pz-new">New</span><span>The free audit now checks your after-hours calls too.</span><a>Read how it works</a></div>'
  '<div class="pz-mh"><p class="fu-lab">After hours</p><h2>Everything after hours, covered.</h2></div>')
# P02 chapter header with sub-label and numbered chapter nav
PZ02 = pz(2, 'wh', 'Chapter header and chapter nav', 'Long pages: the day, the audit, our story',
  '<div class="pz-chn"><a class="on"><i>01</i>The problem</a><a><i>02</i>How it works</a><a><i>03</i>What you get</a><a><i>04</i>Questions</a></div>'
  '<div class="pz-ch"><p class="fu-lab">The problem</p><h2>For years, a missed call has meant a missed job.</h2><p class="pz-sub">Introduction</p>'
  '<div class="pz-cols"><p>Most calls after five go to voicemail. Most voicemails are never left. The ones that are get heard the next morning, after the customer has already called someone else.</p>'
  '<p>None of that is anyone&rsquo;s fault. There are only so many hours, and you spend the good ones on the job.</p></div></div>')
# P03 statement between rules
PZ03 = pz(3, 'wh', 'Statement line', 'Between two sections on any page, once',
  '<div class="pz-st" data-in><p>Nobody was built to answer the phone at 2 AM.</p></div>')
# P04 ring diagram: you vs everything else
_rings = ''.join('<circle class="pz-rg" style="--i:%d" cx="300" cy="300" r="%d"/>' % (k, 34 + k * 26) for k in range(10))
PZ04 = pz(4, 'dk', 'Ring figure', 'Team assistant, our story, the homepage',
  '<div class="pz-two"><div><h2>You can only be in one place.</h2><p>What you get to yourself sits in the middle. Everything the system handles grows around it, ring by ring, without asking more of you.</p></div>'
  '<figure class="pz-fig" data-in><svg viewBox="0 0 600 600" aria-hidden="true">%s<circle class="pz-core" cx="300" cy="300" r="22"/></svg>'
  '<span class="pz-tg" style="left:50%%;top:50%%">[You]</span><span class="pz-tg o" style="left:88%%;top:14%%">[Cinder] Calls, texts, follow-ups</span></figure></div>%s'
  % (_rings, _pzfig(1, 'You', 'Rings grow out from you as more of the work is handled.')))
# P05 overlapping rings: one system
_r2 = ''.join('<circle class="pz-rg" style="--i:%d" cx="%d" cy="300" r="%d"/>' % (k, cx, 40 + k * 30) for cx in (220, 380) for k in range(7))
PZ05 = pz(5, 'gy', 'Overlapping rings', 'Integrations, Team assistant',
  '<div class="pz-two r"><figure class="pz-fig" data-in><svg viewBox="0 0 600 600" aria-hidden="true">%s</svg>'
  '<span class="pz-tg d" style="left:24%%;top:50%%">[Your crew]</span><span class="pz-tg d" style="left:76%%;top:50%%">[The app]</span><span class="pz-tg b" style="left:50%%;top:50%%">One system</span></figure>'
  '<div><h2>Your crew and the app, in one place.</h2><p>What your crew knows and what the app does overlap in the middle. That overlap is where nothing falls through.</p></div></div>%s'
  % (_r2, _pzfig(2, 'One system', 'Two sets of rings overlap into one shared system.')))
# P06 a figure that sharpens as you scroll
_rr = _rnd.Random(7)
def _blob(j):
    import math
    pts = []
    for k in range(40):
        a = k / 40 * 2 * math.pi
        r = 150 + (_rr.uniform(-1, 1) * j)
        pts.append('%.1f,%.1f' % (300 + r * math.cos(a), 300 + r * math.sin(a)))
    return ' '.join(pts)
_bl = ''.join('<polygon class="pz-bl" style="--k:%d" points="%s"/>' % (k, _blob(j)) for k, j in enumerate((46, 24, 9, 0)))
PZ06 = pz(6, 'wh', 'Figure that sharpens as you scroll', 'Reports, the free audit',
  '<div class="pz-two"><div><h2>Messy at first. Clean by week twelve.</h2><p>The shape is your week. Every job handled without you smooths it out a little more.</p>'
  '<div class="pz-wk"><span style="--k:0">Week 1</span><span style="--k:1">Week 4</span><span style="--k:2">Week 12</span><span style="--k:3">Week 52</span></div></div>'
  '<figure class="pz-fig pz-sh" data-in><svg viewBox="0 0 600 600" aria-hidden="true">%s</svg></figure></div>%s'
  % (_bl, _pzfig(3, 'Your week', 'The outline goes from rough to round as more gets handled.')))
# P07 stacked layers with a numbered list
PZ07 = pz(7, 'dt', 'Stacked layers', 'Custom builds, Everything we build, the app',
  '<div class="pz-two"><figure class="pz-fig pz-ly" data-in>%s</figure>'
  '<div><h2>Three layers. One business.</h2><ol class="pz-ol"><li><span>[01]</span><b>Your business</b><p>Your services, your area, your prices, your rules.</p></li>'
  '<li><span>[02]</span><b>The app</b><p>Every lead, job, quote and invoice in one place.</p></li><li><span>[03]</span><b>What runs</b><p>Replies, reminders, follow-ups and invoices that go out on their own.</p></li></ol></div></div>%s'
  % (''.join('<div class="pz-pl" style="--k:%d"><i></i><span>%s</span></div>' % (k, t) for k, t in enumerate(['What runs', 'The app', 'Your business'])),
     _pzfig(4, 'Layers', 'Three layers stacked; they part as you scroll.')))
# P08 hub and spokes
_hub = [('Phone', 18, 22), ('Website', 82, 22), ('Google', 92, 55), ('Calendar', 78, 88), ('Invoices', 22, 88), ('Texts', 8, 55)]
PZ08 = pz(8, 'dk', 'Hub and spokes', 'Integrations, the app page',
  '<div class="pz-hd"><h2>Everything points to one app.</h2><p>Your phone, site, Google profile, calendar and invoices all read and write to the same place.</p></div>'
  '<figure class="pz-fig pz-hub" data-in><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">%s%s</svg><div class="pz-hc"><b>Your app</b><span>One record per customer</span></div>%s</figure>%s'
  % (''.join('<path class="pz-sp" style="--i:%d" pathLength="1" d="M50 55L%d %d"/>' % (k, x, y) for k, (_, x, y) in enumerate(_hub)),
     ''.join('<path class="pz-sd" style="--dl:%.1fs" pathLength="1" d="M%d %dL50 55"/>' % (k * .6, x, y) for k, (_, x, y) in enumerate(_hub)),
     ''.join('<span class="pz-hn" style="left:%d%%;top:%d%%">%s</span>' % (x, y, n) for n, x, y in _hub), _pzfig(5, 'Hub', 'Six sources, one centre; dots travel inward.')))
# P09 globe of connected tools
_gl = ''.join('<ellipse class="pz-gm" style="animation-delay:-%.1fs" cx="200" cy="200" rx="180" ry="180"/>' % (k * 2) for k in range(6))
_gt = ''.join('<ellipse class="pz-gp" cx="200" cy="200" rx="180" ry="%d"/>' % r for r in (40, 90, 140))
PZ09 = pz(9, 'dk', 'Globe of connected tools', 'Integrations',
  '<div class="pz-two r"><figure class="pz-fig pz-gb" data-in><svg viewBox="0 0 400 400" aria-hidden="true"><circle class="pz-go" cx="200" cy="200" r="180"/>%s%s</svg>%s</figure>'
  '<div><h2>Works with what you already use.</h2><p>No switching. The app connects to the calendar, inbox and books you already have.</p></div></div>%s'
  % (_gt, _gl, ''.join('<span class="pz-gn" style="left:%d%%;top:%d%%"><i>0%d</i>%s</span>' % (x, y, k + 1, n) for k, (n, x, y) in enumerate([('Google Calendar', 70, 24), ('QuickBooks', 22, 34), ('Jobber', 64, 66), ('Gmail', 30, 74), ('Housecall Pro', 50, 46)])),
     _pzfig(6, 'Connected', 'A turning globe; each tool you use is a point on it.')))
# P10 steep curve
PZ10 = pz(10, 'wh', 'Steep curve', 'Reports, the homepage',
  '<div class="pz-two"><div><h2>Handled without you, month by month.</h2><p>Replies, reminders and follow-ups that went out on their own. It climbs as more of the business runs.</p></div>'
  '<figure class="pz-fig pz-cv" data-in><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path class="pz-ax" d="M0 60H100M0 0V60"/>'
  '<path class="pz-cl" pathLength="1" d="M0 59 C30 58 50 56 62 50 C74 44 84 28 100 2"/><path class="pz-ch" d="M0 59 C30 58 50 56 62 50 C74 44 84 28 100 2 V60 H0Z"/></svg>'
  '%s</figure></div>%s'
  % (''.join('<span class="pz-cm" style="left:%d%%;top:%.1f%%;--i:%d"><i></i>%s</span>' % (x, y, k, t) for k, (x, y, t) in enumerate([(10, 97, '12'), (40, 94, '180'), (62, 83, '950'), (82, 55, '2,400'), (100, 4, '5,000')])),
     _pzfig(7, 'Handled', 'Sample data, example business.')))
# P11 numbered problem list
PZ11 = pz(11, 'wh', 'Numbered problem list', 'Any page&rsquo;s &ldquo;the problem&rdquo; section',
  '<div class="pz-hd"><h2>Five reasons the phone wins.</h2></div><div class="pz-pl5">%s</div>'
  % ''.join('<div data-in style="--i:%d"><span>0%d</span><h3>%s</h3><p>%s</p></div>' % (k, k + 1, h, t) for k, (h, t) in enumerate([
      ('Timing', 'Calls come in while you are on a job.'), ('Hours', 'Half of them come in after you close.'), ('Memory', 'Callbacks get written on a hand and washed off.'),
      ('Speed', 'Whoever answers first usually gets the job.'), ('Follow-up', 'A quote with no follow-up is a quote you gave away.')])))
# P12 three pillars with a chip row
PZ12 = pz(12, 'gy', 'Three pillars and a chip row', 'Everything we build, the audit',
  '<div class="pz-chips">%s</div><div class="pz-p3">%s</div>'
  % (''.join('<span>%s</span>' % t for t in ('Answering', 'Booking', 'Reminders', 'Quotes', 'Invoices', 'Reviews', 'Reports', 'Websites')),
     ''.join('<div><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, h, t) for k, (h, t) in enumerate([
         ('Get the work', 'Every call, form and message answered, and the good ones booked.'), ('Do the work', 'The day planned, the crew told, the customer kept in the loop.'), ('Get paid', 'Invoices out the day the job ends, chased until they are paid.')]))))
# P13 numbered tabs that switch the panel (no script: radio buttons)
_TB = [('Answer', 'Every call answered', [('6:14 PM', 'New number', 'Booked Tue 9 AM'), ('7:02 PM', 'Kim A.', 'Booked Wed 2 PM'), ('8:30 PM', 'Existing customer', 'Answered')]),
       ('Book', 'Times offered, picked, confirmed', [('Tue 9 AM', 'New number', 'Confirmed'), ('Wed 2 PM', 'Kim A.', 'Confirmed'), ('Thu 8 AM', 'Dana R.', 'Reminder sent')]),
       ('Quote', 'Followed up until a yes or a no', [('Day 2', 'Quote #1042', 'Checked in'), ('Day 5', 'Quote #1042', 'Questions answered'), ('Day 10', 'Quote #1042', 'Accepted')]),
       ('Invoice', 'Sent the day the job ends', [('Fri', 'Split Rail Dr', 'Sent'), ('Mon', 'Split Rail Dr', 'Reminder'), ('Wed', 'Split Rail Dr', 'Paid')]),
       ('Review', 'Asked at the right moment', [('Thu', 'Kim A.', 'Asked'), ('Thu', 'Kim A.', 'Left 5 stars'), ('Fri', 'Kim A.', 'Replied to')])]
PZ13 = pz(13, 'wh', 'Numbered tabs', 'The homepage, Everything we build, Dispatch',
  '<div class="pz-tabs">%s<div class="pz-tl">%s</div><div class="pz-tb">%s</div></div><p class="pz-note">Click a tab. Sample data.</p>'
  % (''.join('<input type="radio" name="pz-t" id="pz-t%d"%s>' % (k, ' checked' if k == 0 else '') for k in range(5)),
     ''.join('<label for="pz-t%d"><i>%d</i>%s</label>' % (k, k + 1, n) for k, (n, _, _) in enumerate(_TB)),
     ''.join('<div class="pz-tp pz-tp%d"><div class="pz-tph"><b>%s</b><span>Example business</span></div>%s</div>' % (k, h, ''.join('<div class="r"><time>%s</time><span>%s</span><em>%s</em></div>' % r for r in rows)) for k, (_, h, rows) in enumerate(_TB))))
# P14 stats row that counts up
PZ14 = pz(14, 'dk', 'Stats row', 'The homepage, Reports, the audit',
  '<div class="pz-hd"><h2>One month at an example business.</h2></div><div class="pz-stats">%s</div><p class="pz-note">Sample data, example business.</p>'
  % ''.join('<div><b data-count="%d" data-suf="%s">%d%s</b><span>%s</span></div>' % (n, s, n, s, t) for n, s, t in ((412, '', 'Calls and messages answered'), (9, ' sec', 'Average first reply'), (63, '', 'Estimates booked'), (0, '', 'Times you were woken up'))))
# P15 approval cards
PZ15 = pz(15, 'gy', 'Drafts waiting for a yes', 'Proposals, Win-backs, Review replies',
  '<div class="pz-two"><div><h2>Drafted. You make the call.</h2><p>Anything you want to see first waits for one tap. Everything else just goes.</p></div>'
  '<div class="pz-ap" data-in>%s</div></div>'
  % ''.join('<div class="pz-ac" style="--i:%d"><p class="h"><b>%s</b><span>%s</span></p><p class="m">%s</p><p class="f"><a class="y">Send</a><a>Edit</a><a>Skip</a></p></div>' % (k, a, b, c) for k, (a, b, c) in enumerate([
      ('Win-back', 'Kim A., last job 14 months ago', 'Hi Kim, it has been a while since the install. Want us to take a look before winter? We have Thursday at 9 open.'),
      ('Review reply', '5 stars from Dana R.', 'Thanks Dana. Glad the crew left it clean. We appreciate you.')])))
# P16 floating card cluster
PZ16 = pz(16, 'dt', 'Floating card cluster', 'Lead vetting, Messages, the homepage',
  '<div class="pz-fc" data-in><div class="pz-fk a"><b>Jordan P.</b><span>New lead, Facebook</span><p><i class="b">Within 12 mi</i><i>Wants this week</i></p></div>'
  '<div class="pz-fk b"><b>Dana R.</b><span>Property manager</span><p><i class="b">3 units</i><i>Repeat work</i></p></div>'
  '<div class="pz-fk c"><b>Unknown number</b><span>Voicemail, 0:18</span><p><i class="u">Outside your area</i></p></div><h2>Good fits rise to the top.</h2></div>')
# P17 question and answer panel
PZ17 = pz(17, 'wh', 'Question and answer panel', 'Reports, Team assistant, the app',
  '<div class="pz-two"><div><h2>Ask your business a question.</h2><p>Plain words in, a straight answer out, from your own numbers.</p></div>'
  '<div class="pz-qa" data-in><p class="q">Which quotes are still open from last month?</p><p class="th"><i></i><i></i><i></i>Looking through 38 quotes</p>'
  '<div class="a"><p>Four are still open, worth about a week of work. Two have had no follow-up yet.</p><div class="pz-bars">%s</div></div></div></div>'
  % ''.join('<span style="--h:%d%%"><i></i><em>%s</em></span>' % (h, t) for h, t in ((90, 'Split Rail'), (64, 'Oak St'), (40, 'Hill Rd'), (22, 'Main St'))))
# P18 board by stage
_BD = [('New', [('Jordan P.', 'Facebook lead')]), ('Estimate booked', [('Kim A.', 'Wed 2 PM'), ('New number', 'Tue 9 AM')]), ('Quoted', [('Dana R.', 'Day 5 check-in')]), ('Won', [('Maria L.', 'Starts Mon')])]
PZ18 = pz(18, 'gy', 'Board by stage', 'Quotes, Dispatch, the app',
  '<div class="pz-hd"><h2>Every job, by where it stands.</h2></div><div class="pz-bd" data-in>%s</div>'
  % ''.join('<div class="col" style="--i:%d"><p><b>%s</b><span>%d</span></p>%s</div>' % (k, n, len(c), ''.join('<div class="cd"><b>%s</b><span>%s</span></div>' % x for x in c)) for k, (n, c) in enumerate(_BD)))
# P19 alternating split rows
PZ19 = pz(19, 'wh', 'Alternating split rows', 'Any service page, three features in a row',
  '<div class="pz-zz">%s</div>'
  % ''.join('<div class="row%s" data-in><div><span>[0%d]</span><h3>%s</h3><p>%s</p></div><div class="pic"><div class="m">%s</div></div></div>' % (' r' if k % 2 else '', k + 1, h, t, m) for k, (h, t, m) in enumerate([
      ('Confirmation the moment it books', 'Time, address and what to expect, by text.', '<p class="b">Booked: Wed 2:00 PM<br>14 Split Rail Dr</p>'),
      ('Reminders before the visit', 'The day before and the morning of.', '<p class="b">Reminder: tomorrow at 2 PM. Reply 1 to confirm.</p><p class="y">1</p>'),
      ('One tap to move it', 'They pick a new time. Your calendar updates.', '<p class="b">Moved to Thu 9:00 AM</p>')])))
# P20 dated update cards
PZ20 = pz(20, 'gy', 'Dated update cards', 'Our story, a what&rsquo;s-new page',
  '<div class="pz-hd"><h2>Better every month.</h2></div><div class="pz-cg">%s</div>'
  % ''.join('<div><time>%s</time><b>%s</b><p>%s</p></div>' % x for x in (('Nov 2026', 'After hours, rebuilt', 'Urgent calls now take the first slot instead of waking anyone.'), ('Oct 2026', 'One inbox for DMs', 'Facebook, Instagram and Google messages in one thread.'), ('Sep 2026', 'Quote follow-ups', 'Days 2, 5 and 10, then monthly, until a yes or a no.'), ('Aug 2026', 'Morning summary', 'What came in overnight, at 7 AM.'))))
# P21 tool strip
PZ21 = pz(21, 'wh', 'Tool strip', 'The homepage, Integrations',
  '<div class="pz-ts"><div class="pz-tt">%s%s</div></div>'
  % tuple([''.join('<span>%s</span>' % t for t in ('Google Calendar', 'QuickBooks', 'Jobber', 'Gmail', 'Housecall Pro', 'Google Business Profile', 'Facebook Lead Ads', 'Instagram', 'Thumbtack', 'Angi'))] * 2))
# P22 horizon ending
PZ22 = pz(22, 'dk pz-hzs', 'Horizon ending', 'The last section of every page',
  '<div class="pz-hz"><div class="pz-fl"></div><div class="pz-mks">' + ''.join('<i style="--x:%dvw;animation-delay:-%.1fs"></i>' % (x, d) for x, d in ((-26, 0), (-12, 1.1), (0, 2.2), (12, 3.3), (26, 4.4), (-4, 5.5))) + '</div><div class="pz-ht"><h2>Your phone should not be your second job.</h2><div class="cta">%s%s</div></div></div>%s'
  % (BOOK, AUDITLINK, _pzfig(8, 'The horizon', 'A floor running to the horizon, with markers coming toward you.')))
PATTERNS = ('<section class="pz-top"><div class="w pz-ti"><p class="fu-lab">Patterns</p><h1>Every section, our way.</h1><p class="sub">Each pattern from Attio&rsquo;s site, redrawn in our style with sample data. Pick the ones you want; each says where it could go.</p>'
            '<div class="pz-ix">%s<a href="#dz"><i>D01</i>Diagram upgrades</a></div><p class="pz-have">Already on the site: card marquee (After hours), bento grid (After hours), steps beside a sticky panel (After hours, Answering), live workflow (After hours), line graphs (Follow-up, Reports), chapter bar (A day with it), heat map (After hours).</p></div></section>'
            % '%%IX%%' + PZ01 + PZ02 + PZ03 + PZ04 + PZ05 + PZ06 + PZ07 + PZ08 + PZ09 + PZ10 + PZ11 + PZ12 + PZ13 + PZ14 + PZ15 + PZ16 + PZ17 + PZ18 + PZ19 + PZ20 + PZ21 + PZ22)

# diagram upgrades: our existing diagrams redrawn in Attio's technical register (hairlines, square nodes, hatching, measured spans)
def _dzl(n, name, where):
    return '<div class="pz-lab"><span>D%02d</span><b>%s</b><em>%s</em></div>' % (n, name, where)
HATCH = '<defs><pattern id="dzh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" stroke-width="1"/></pattern></defs>'
# D01 the reply race as a measured timeline
DZ01 = ('<section class="pz-s wh" id="d01"><div class="w pz-i">' + _dzl(1, 'Reply race, measured', 'Upgrade for: Messages (the race), Answering') +
  '<div class="dz-race" data-in><div class="dz-trk"><b>Them</b><div class="dz-ln"><i class="dz-n" style="left:0"></i><i class="dz-ht"></i><i class="dz-n e" style="left:100%"></i>'
  '<span class="dz-t" style="left:0">[9:14 PM] Message in</span><span class="dz-t r" style="left:100%">[12:26 AM] First reply</span></div></div>'
  '<div class="dz-dim"><i></i><span>3 h 12 min</span><i></i></div>'
  '<div class="dz-trk"><b>You</b><div class="dz-ln"><i class="dz-n" style="left:0"></i><i class="dz-bar"></i><i class="dz-n b" style="left:.4%"></i>'
  '<span class="dz-t" style="left:0">[9:14 PM] Message in</span><span class="dz-t b" style="left:3%">[9:14 PM +9 s] Replied, two times offered</span></div></div></div>'
  '<p class="figc"><span>fig. D1</span><b>[The race]</b>Hatched: time nobody answered. Sample data.</p></div></section>')
# D02 the heat map, annotated
_rr2 = _rnd.Random(3)
_dhm = [[(1 if _rr2.random() < (.5 if h < 4 else .18) else 0) + (1 if _rr2.random() < (.25 if h < 3 else .05) else 0) for h in range(12)] for d in range(30)]
for d, h in ((4, 6), (13, 8), (21, 7)):
    _dhm[d][h] = 9
DZ02 = ('<section class="pz-s wh" id="d02"><div class="w pz-i">' + _dzl(2, 'Heat map, annotated', 'Upgrade for: After hours (a month of nights)') +
  '<div class="dz-hm" data-in><div class="dz-ax">%s</div><div class="dz-g">%s<div class="dz-band">' % (''.join('<span>%s</span>' % t for t in ('6 PM', '', '', '9 PM', '', '', '12 AM', '', '', '3 AM', '', '5 AM')),
   ''.join('<div class="c">%s</div>' % ''.join('<i class="%s"></i>' % ('u' if v == 9 else 'b' if v > 1 else 'a' if v else '') for v in col) for col in _dhm)) + \
  '<span>[Midnight to 5 AM] Quiet, 9 in 30 nights</span></div>'
  '<span class="dz-call" style="left:15%;top:58%">[Nov 5, 12:07 AM] Urgent, first slot</span><span class="dz-call" style="left:45%;top:75%">[Nov 14, 2:07 AM] Urgent, first slot</span></div>'
  '<div class="dz-tx"><span>Nov 1</span><span>Nov 15</span><span>Nov 30</span></div></div>'
  '<p class="figc"><span>fig. D2</span><b>[A month of nights]</b>Square cells, bracketed callouts, hatched quiet hours. Sample data.</p></div></section>')
# D03 one message as a schematic: square nodes and elbow connectors
_sn = [('[01] In', 'Any channel', 6, 50), ('[02] Reply', '9 seconds', 30, 50), ('[03] Sort', 'Your rules', 54, 50)]
_se = [('Booked', 'b', 18), ('Answered', 'a', 39), ('First slot', 'u', 61), ('Polite no', 'n', 82)]
DZ03 = ('<section class="pz-s dk" id="d03"><div class="w pz-i">' + _dzl(3, 'Workflow as a schematic', 'Upgrade for: After hours (one message), Lead vetting') +
  '<div class="dz-sc" data-in><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="dz-w" pathLength="1" d="M20 50H30"/><path class="dz-w" pathLength="1" d="M44 50H54"/>%s</svg>%s%s</div>'
  '<p class="figc dkc"><span>fig. D3</span><b>[One message]</b>Square nodes, right-angle connectors, mono labels, one accent per outcome.</p></div></section>'
  % (''.join('<path class="dz-w" style="--i:%d" pathLength="1" d="M68 50H72V%dH78"/>' % (k + 1, y) for k, (_, _, y) in enumerate(_se)),
     ''.join('<div class="dz-nd" style="left:%d%%;top:%d%%"><i></i><b>%s</b><span>%s</span></div>' % (x, y, a, b) for a, b, x, y in _sn),
     ''.join('<div class="dz-out x%s" style="top:%d%%;--i:%d"><i></i><b>%s</b></div>' % (c, y, k, n) for k, (n, c, y) in enumerate(_se))))
# D04 the day as a measured chart
DZ04 = ('<section class="pz-s gy" id="d04"><div class="w pz-i">' + _dzl(4, 'Day chart, measured', 'Upgrade for: Answering (one day), Website chat (overnight)') +
  '<div class="dz-day" data-in><div class="dz-pl"><i class="dz-hb" style="left:12%%;width:22%%"><span>[On a job]</span></i><i class="dz-hb" style="left:45%%;width:20%%"><span>[On a job]</span></i><i class="dz-hb k" style="left:75%%;width:25%%"><span>[Closed]</span></i>'
  '<i class="dz-bl"></i>%s<div class="dz-dm" style="left:12%%;width:22%%"><span>4 h, 4 calls missed</span></div></div>'
  '<div class="dz-x">%s</div></div><p class="figc"><span>fig. D4</span><b>[One day]</b>Square marks are calls; red outlines went unanswered. Hatched: hours nobody could answer. Sample data.</p></div></section>'
  % (''.join('<i class="dz-mk%s" style="--i:%d;left:%.1f%%"></i>' % (' m' if (12 <= x <= 34 or 45 <= x <= 65 or x >= 75) else '', k, x) for k, x in enumerate((8, 15, 19, 26, 31, 38, 47, 52, 58, 63, 70, 78, 84, 91))),
     ''.join('<span>%s</span>' % t for t in ('7 AM', '10 AM', '1 PM', '4 PM', '7 PM', '10 PM'))))
DIAGRAMS = ('<section class="pz-s wh pz-dh" id="dz"><div class="w pz-i"><p class="fu-lab">Diagram upgrades</p><h2>Our diagrams, in Attio&rsquo;s technical register.</h2>'
            '<p>Same diagrams, same data. Square nodes instead of dots, hatching for lost time, measured spans, bracketed callouts.</p></div></section>' + DZ01 + DZ02 + DZ03 + DZ04)

PATTERNS = PATTERNS.replace('%%IX%%', ''.join('<a href="#p%02d"><i>P%02d</i>%s</a>' % (n, n, nm) for n, nm in _PZ))


# numbered figure captions under the diagrams on the finished pages (Attio's fig. 01 [tag] line, in our type)
FIGC = {
  'index': [('hq', 'The audit', 'One call, a written report, the build, then it runs.', 0), ('pv', 'What we build', 'Eight parts of the business, stacked.', 1)],
  'answering': [('dy', 'One day', 'When calls come in across a day. Sample data, example business.', 0), ('anx', 'Every lead', 'What happens after the reply.', 0)],
  'websites': [('wbw', 'Before and after', 'The same business, two websites.', 0), ('wbm', 'Site map', 'Every page carries the same button.', 1), ('wbc', 'Checklist', 'What every site we build has.', 0)],
  'phone-agent': [('pam', 'Recents', 'Missed calls in one evening. Example business.', 0), ('pax', 'Call summary', 'A call becomes a few lines you can read.', 1), ('paf', 'After the call', 'Every call ends one of two ways.', 0)],
  'website-chat': [('wcp', 'Overnight', 'Forms that waited for morning. Sample data.', 0), ('wcx', 'One question', 'A visitor at 10 PM, booked before they close the tab.', 0), ('wcs', 'Sources', 'Answers come only from your own information.', 0)],
  'social-messages': [('smr', 'The race', 'Reply time against the competition.', 0), ('smd', 'Sorted', 'A message, its details, a booking.', 1)],
  'job-updates': [('jut', 'Two taps', 'What the crew does, and what the customer hears.', 0), ('juc', 'One afternoon', 'The same visit with and without updates. Sample data.', 1), ('jud', 'Eight exceptions', 'Each one gets its own message.', 0)],
  'dispatch': [('dpm', 'One crew', 'Six stops, two orders. Sample data.', 0), ('dpk', 'One afternoon', 'Before and after a job runs long. Sample data.', 1)],
  'reminders': [('rmt', 'Booked to the door', 'Four touches per appointment. Spans not to scale.', 0), ('rmk', 'One month', 'An example business. Sample data.', 1), ('rmf', 'Freed slot', 'A cancellation, offered and filled.', 0)],
  'after-hours': [('ahu', 'Seven ways in', 'Real after-hours messages from one example night.', 0), ('ahk', 'One message', 'Each step ticks to completed as you scroll.', 1), ('ahm', 'A month of nights', 'Thirty nights, hour by hour. Sample data.', 0), ('ahg', 'The details', 'Five parts of the after-hours setup.', 0), ('ahn', 'Your morning', 'The 7 AM summary. Example business.', 1)]}
def figcap(slug, html):
    n = 0
    for cls, tag, cap, dk in FIGC.get(slug, []):
        m = re.search(r'<section class="(?:[^"]* )?%s(?: [^"]*)?"' % re.escape(cls), html)
        if not m:
            continue
        e = html.find('</section>', m.end())
        n += 1
        c = '<p class="figc%s"><span>fig. %02d</span><b>[%s]</b>%s</p>' % (' dkc' if dk else '', n, tag, cap)
        k = e - 6 if html[e - 6:e] == '</div>' else e
        html = html[:k] + c + html[k:]
    return html

# ---- the full picture: on every finished page, everything we know that the page does not already show ----
_GQ = [('What does the audit cost?', 'Nothing. It is free, and you keep the plan whether or not you work with us.'),
       ('What happens in the audit?', 'You bring rough numbers: leads a month, your average job, how many quotes you close. We walk your business from the first call to the review, including after hours, and show you where jobs are going.'),
       ('Do I have to buy a package?', 'No. There are no packages. We build what your audit calls for and nothing else.'),
       ('How is it priced?', 'Every fix is scoped after the audit, only if you want it, and priced to your business&rsquo;s size.'),
       ('Do you run ads?', 'No. Everything we build works on leads and customers you already have.'),
       ('Who builds it?', 'Sam does. He builds and watches every client&rsquo;s system himself, and takes on a few businesses at a time.'),
       ('Where do I see what it is doing?', 'In one app on your phone. Every reply, booking and follow-up is there.'),
       ('Does it work with the tools I already use?', 'Yes. It connects to your calendar, your books and your lead sources.')]
_LQ = {}
for _m in re.finditer(r'<summary>([^<]*)</summary><p>(.*?)</p>', (LEG / 'questions.html').read_text()):
    _q = _m.group(1)
    if ': ' in _q:
        _g, _qq = _q.split(': ', 1); _LQ.setdefault(_g, []).append((_qq, re.sub(r'<[^>]+>', '', _m.group(2))))
_LQN = {'phone-agent': 'Phone agent', 'website-chat': 'Website chat', 'social-messages': 'Messages and DMs', 'after-hours': 'After hours', 'reminders': 'Reminders'}
_FXSET = {'websites': (['The work you do and the towns you cover', 'Photos from real jobs, if you have them', 'Your logo and colours, if you have them'],
                       ['Write every page from your call', 'Build it to load fast on a phone', 'Connect the booking button to your calendar']),
          'answering': (pages2.YW['desk'][0], pages2.YW['desk'][1])}
_FXSIGN = {'after-hours': ['Being on call for every call', 'Emergencies you found out about in the morning', 'Weekend quote requests answered on Monday']}
def _fxn(t):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>|&[a-z]+;', ' ', t)).lower()[:30]
def fullpic(slug, body):
    """Sections only for what the page is missing: everything it does, the signs, before and after, getting set up, and working with us."""
    have = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>|&[a-z]+;', ' ', body)).lower()
    miss = lambda t: _fxn(t)[:24] not in have
    p = BY.get(slug, {}); out = ''
    does = [d for d in p.get('does', [])]
    if does and any(miss(a) or miss(b) for a, b in does):
        out += ('<section class="fx fx-a"><div class="w fx-i"><div class="fx-h"><p class="fu-lab">In full</p><h2>Everything it does.</h2></div><div class="fx-d">%s</div></div></section>'
                % ''.join('<div><span>[%02d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, ap(a), ap(b)) for k, (a, b) in enumerate(does)))
    signs = _FXSIGN.get(slug) or ([s for s in X[slug][1]] if slug in X else [])
    signs = [s for s in signs if miss(s)]
    cmp = [c for c in p.get('cmp', []) if miss(c[0]) or miss(c[1])]
    if signs or cmp:
        out += ('<section class="fx fx-b"><div class="w fx-i fx-two">%s%s</div></section>'
                % (('<div><p class="fu-lab">Sound familiar</p><h2>Signs it&rsquo;s costing you.</h2><ul class="fx-s">%s</ul></div>' % ''.join('<li>%s</li>' % ap(s) for s in signs)) if signs else '',
                   ('<div><p class="fu-lab">Before and after</p><h2>What it changes.</h2><div class="fx-c">%s</div></div>' % ''.join('<div><s>%s</s><b>%s</b></div>' % (ap(a), ap(b)) for a, b in cmp)) if cmp else ''))
    st = _FXSET.get(slug) or (pages2.YW[p['group']] if p.get('group') in pages2.YW else None)
    if st and any(miss(s) for s in st[0] + st[1]):
        out += ('<section class="fx fx-c2"><div class="w fx-i"><div class="fx-h"><p class="fu-lab">Getting set up</p><h2>What it takes from you. Not much.</h2></div>'
                '<div class="fx-st"><div class="fx-k"><p>What we need from you</p><ol>%s</ol></div><div class="fx-k d"><p>What we take care of</p><ol>%s</ol></div></div>'
                '<div class="fx-path"><div><span>[01]</span><b>The free audit</b><em>Fifteen minutes, one call</em></div><i></i><div><span>[02]</span><b>Built and tested with you</b><em>Before it takes a real lead</em></div><i></i><div><span>[03]</span><b>Live, and watched</b><em>Adjusted over the first weeks</em></div></div></div></section>'
                % (''.join('<li>%s</li>' % ap(s) for s in st[0]), ''.join('<li>%s</li>' % ap(s) for s in st[1])))
    qs = [q for q in _LQ.get(_LQN.get(slug, ''), []) + _GQ if miss(q[0])]
    if qs:
        out += ('<section class="fx fx-q"><div class="w fx-i"><div class="fx-h"><p class="fu-lab">Working with us</p><h2>Everything else you&rsquo;d ask.</h2></div><dl class="fx-ql">%s</dl></div></section>'
                % ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % (ap(q), ap(a)) for q, a in qs))
    if not out:
        return body
    k = out.find('<section class="fx fx-q"'); main, tail = (out[:k], out[k:]) if k >= 0 else (out, '')
    i = body.find('<section class="pl8"')
    if i < 0:
        i = body.rfind('<section class="cl')
    body = body[:i] + tail + body[i:]
    m = re.search(r'<section class="(?:ahq|rmq|smq|paq|wcq|aq|fq fq-t)[" ]', body)
    j = m.start() if m else body.find(tail) if tail else i
    return body[:j] + main + body[j:]

# ---- the numbers: sourced industry figures on each finished page, each page in its own layout ----
_SRC = {'invoca': ('Invoca, home services call data', 'https://www.invoca.com/blog/how-much-missed-sales-calls-cost-home-services-businesses'),
        'pmmag': ('pmmag.com, missed-call study, 2026', 'https://www.pmmag.com/articles/107694-the-hidden-cost-of-missed-calls-for-plumbers'),
        'mit': ('Lead Response Management Study (MIT, InsideSales)', 'https://resources.rework.com/libraries/lead-management/lead-response-time'),
        'hbr': ('Harvard Business Review, lead response study', 'https://www.retellai.com/blog/speed-to-lead'),
        'sd': ('Service Direct, home service call survey', 'https://www.abby.com/blog/are-your-home-service-calls-performing-well/'),
        'workato': ('Workato, lead response study of 114 companies', 'https://workato.com/the-connector/lead-response-time-study'),
        'callrail': ('CallRail, home services marketing statistics 2026', 'https://callrail.com/blog/home-services-marketing-statistics'),
        'np': ('Neil Patel, survey of 500 marketers', 'https://neilpatel.com/marketing-stats/response-time-new-leads/'),
        'bit': ('Behavioural Insights Team, cited by NSW Government', 'https://www.nsw.gov.au/departments-and-agencies/behavioural-insights-unit/blog/using-reminders-to-cut-missed-hospital-appointments'),
        'bmc': ('BMC Ophthalmology, SMS reminder study', 'https://pubmed.ncbi.nlm.nih.gov/18513438/'),
        'hcp': ('Housecall Pro, homeowner survey', 'https://www.housecallpro.com/wp-content/uploads/2022/09/2020-consumer-survey-ebook.pdf'),
        'localiq': ('LocaliQ review of 100 home services listings', 'https://www.wordstream.com/blog/ai-visibility'),
        'bl': ('BrightLocal, Local Consumer Review Survey 2026', 'https://www.brightlocal.com/?p=132601'),
        'blr': ('BrightLocal, Local Consumer Review Survey 2026', 'https://www.brightlocal.com/research/consumer-review-survey/')}
def _sl(k):
    n, u = _SRC[k]
    return '<a class="evd-s" href="%s" target="_blank" rel="noopener">%s</a>' % (u, n)
EVID = {
 'answering': ('bars', 'What happens to a call nobody picks up.', 'Three numbers from people who measure calls for a living.',
               [(27, '%', 'of calls to home services businesses are never answered.', 'invoca'), (85, '%', 'of those callers hang up and call the next company instead of waiting.', 'pmmag'),
                (21, '&times;', 'more likely to qualify a lead reached in 5 minutes than one reached in 30.', 'mit')]),
 'phone-agent': ('gap', 'You probably answer fewer calls than you think.', 'Owners asked to guess their answer rate said 97%. The call data says something else.',
                 [(97, '%', 'What owners estimate they answer', 'sd'), (73, '%', 'What home services businesses actually answer', 'invoca'), (85, '%', 'of unanswered callers call the next company', 'pmmag')]),
 'website-chat': ('nums', 'Your website is where they decide.', 'And most businesses answer a question long after the visitor has left.',
                  [(98, '%', 'of consumers search online before hiring a home services business.', 'callrail'), (3, '%', 'of businesses reply to a new lead within 5 minutes.', 'np'),
                   (7, '&times;', 'more likely to qualify a lead contacted within an hour than one contacted an hour later.', 'hbr')]),
 'social-messages': ('ladder', 'Every minute a message waits costs you.', 'How the odds of turning an enquiry into a job fall as the reply gets slower.',
                     [('5 min', 'The window. Reach them here and you are 21 times more likely to qualify them than at 30 minutes.', 'mit'),
                      ('10 min', 'Wait 10 minutes instead of 5 and the odds of qualifying fall to a quarter.', 'workato'),
                      ('1 hour', 'Let it pass an hour and the odds fall sevenfold compared with a reply inside it.', 'hbr'),
                      ('11:54', 'Hours and minutes the average company in one study took to send a personal reply.', 'workato')]),
 'after-hours': ('nums', 'Closed is when the phone keeps ringing.', 'The same rules apply at 9 PM as at 9 AM. Most businesses just are not there.',
                 [(27, '%', 'of calls to home services businesses go unanswered, before counting nights and weekends.', 'invoca'),
                  (85, '%', 'of callers who reach nobody call the next company.', 'pmmag'), (21, '&times;', 'better odds when the reply comes in the first 5 minutes.', 'mit')]),
 'reminders': ('journey', 'People want to be reminded. It works.', 'Three messages homeowners ask for, placed where they land in the week. And what reminders do to no-shows.',
               [(69, 'Booked', 'Want a confirmation by text or email', 'hcp'), (56, 'Day before', 'Want a reminder the day before', 'hcp'),
                (61, 'On the way', 'Want an &ldquo;on my way&rdquo; text', 'hcp'), (38, '', 'fewer missed appointments when patients got a text reminder, in one clinical study.', 'bmc')]),
 'websites': ('waffle', 'Being found is not the same as being chosen.', 'Nearly everyone looks you up first. Most listings let them down.',
              [(98, '%', 'Search online before hiring a home services business', 'callrail'), (85, '%', 'Home services listings with wrong or missing details', 'localiq'),
               (45, '%', 'Now ask AI tools for local business recommendations', 'bl')]),
}
def evidence(slug, body):
    if slug not in EVID:
        return body
    kind, h, sub, rows = EVID[slug]
    if kind == 'bars':
        inner = '<div class="evd-b" data-in=".15">%s</div>' % ''.join('<div class="r" style="--w:%d;--i:%d"><b data-count="%d" data-suf="%s">%d%s</b><div class="t"><i class="bar"><u></u></i><p>%s</p>%s</div></div>' % (min(n, 100), k, n, html_unescape_suf(s), n, s, t, _sl(src)) for k, (n, s, t, src) in enumerate(rows))
    elif kind == 'compare':
        inner = '<div class="evd-c" data-in=".15">%s</div>' % ''.join('<div class="col%s" style="--w:%d;--i:%d"><div class="tube"><i></i><b data-count="%d" data-suf="%s">%d%s</b></div><p>%s</p>%s</div>' % (' k' if k == 1 else '', n, k, n, html_unescape_suf(s), n, s, t, _sl(src)) for k, (n, s, t, src) in enumerate(rows))
    elif kind == 'nums':
        inner = '<div class="evd-n">%s</div>' % ''.join('<div><b data-count="%d" data-suf="%s">%d%s</b><p>%s</p>%s</div>' % (n, html_unescape_suf(s), n, s, t, _sl(src)) for n, s, t, src in rows)
    elif kind == 'gap':
        (a, _, ta, sa), (b, _, tb, sb), (c, _, tc, sc) = rows
        ticks = ''.join('<i style="--x:%d"><em>%d</em></i>' % (x, x) for x in range(0, 101, 10))
        inner = ('<div class="evd-g" data-in=".2"><div class="gp-rl">%s</div>'
                 '<div class="gp-row"><p class="gp-lb"><b>%d%%</b>%s<br>%s</p><div class="gp-tr"><u class="h" style="--w:%d"></u></div></div>'
                 '<div class="gp-row k"><p class="gp-lb"><b>%d%%</b>%s<br>%s</p><div class="gp-tr"><u style="--w:%d"></u></div></div>'
                 '<div class="gp-br" style="--a:%d;--b:%d"><span>The gap: %d points</span></div>'
                 '<div class="gp-nx"><b>%d%%</b><p>%s</p>%s</div></div>') % (ticks, a, ta, _sl(sa), a, b, tb, _sl(sb), b, a, b, a - b, c, tc, _sl(sc))
    elif kind == 'waffle':
        cols = []
        for k, (n, s_, t, src) in enumerate(rows):
            cells = ''.join('<i%s style="--k:%d"></i>' % (' class="f"' if j < n else '', j) for j in range(100))
            cols.append('<div class="wf wf%d"><b data-count="%d" data-suf="%%">%d%%</b><div class="gr">%s</div><p>%s</p>%s</div>' % (k, n, n, cells, t, _sl(src)))
        inner = '<div class="evd-w" data-in=".2">%s</div>' % ''.join(cols)
    elif kind == 'journey':
        st = ''.join('<div class="sp" style="--h:%d;--i:%d"><b>%d%%</b><i class="stem"></i><i class="dot"></i><em>%s</em><p>%s</p>%s</div>' % (n, k, n, lab, t, _sl(src)) for k, (n, lab, t, src) in enumerate(rows[:3]))
        n, _, t, src = rows[3]
        inner = ('<div class="evd-j" data-in=".2"><div class="tl"><i class="ax"></i><span class="yl">100%%</span><span class="yl y5">50%%</span>%s</div>'
                 '<div class="res"><p class="fu-lab">The result</p><b data-count="%d" data-suf="%%">%d%%</b><p>%s</p>%s</div></div>') % (st, n, n, t, _sl(src))
    else:
        inner = '<div class="evd-l" data-in=".15"><i class="ln"></i>%s</div>' % ''.join('<div class="st" style="--i:%d"><i class="sq"></i><b>%s</b><p>%s</p>%s</div>' % (k, a, t, _sl(src)) for k, (a, t, src) in enumerate(rows))
    theme = {'bars': 'wh', 'compare': 'dt', 'nums': 'dk', 'ladder': 'gy', 'gap': 'dt', 'waffle': 'dt', 'journey': 'wh'}[kind]
    sec = ('<section class="evd evd-%s %s"><div class="w evd-i"><div class="evd-h"><div><p class="fu-lab">The numbers</p><h2>%s</h2></div><p>%s</p></div>%s'
           '<p class="evd-x">Industry research, not results from our clients. Links open the source.</p></div></section>' % (kind, theme, h, sub, inner))
    m = re.search(r'<section class="fx[" ]', body) or re.search(r'<section class="(?:ahq|rmq|smq|paq|wcq|aq|fq fq-t)[" ]', body)
    i = m.start() if m else body.find('<section class="pl8"')
    return body[:i] + sec + body[i:]
def html_unescape_suf(s):
    return {'&times;': '×'}.get(s, s)

# ---- full capability sections: how it runs, every situation, what you decide, more questions ----
import importlib.util as _ilu
_cs = _ilu.spec_from_file_location('capabilities', str(pathlib.Path(ROOT) / 'design/capabilities.py')); _cm = _ilu.module_from_spec(_cs); _cs.loader.exec_module(_cm)
CAP = _cm.CAP
_CPH = [('How it runs, start to finish.', 'Every step, in the order it happens. You only step in where you choose to.'),
        ('From the first message to the finished job.', 'What happens at each step, and what you see.'),
        ('The whole thing, step by step.', 'Nothing hidden. This is exactly what it does.')]
_CPL = [('Every situation, and what happens.', 'The normal days and the awkward ones. Each is handled the same way every time.'),
        ('What it does when things are not simple.', 'Real situations owners ask us about, and what happens in each one.')]
def capsec(slug, body):
    if slug not in CAP or slug in ('job-updates', 'dispatch'):
        return body
    c = CAP[slug]; i = list(CAP).index(slug); fv = i % 3; lv = (i // 3) % 2
    h, sub = _CPH[fv]; lh, lsub = _CPL[lv]
    steps = c['flow']
    if fv == 0:
        fl = ('<section class="cp cp-f0"><div class="w cp-i"><div class="cp-h"><div><p class="fu-lab">How it runs</p><h2>%s</h2></div><p>%s</p></div>'
              '<div class="cp-rw" data-in=".25"><i class="cp-ln"></i>%s</div></div></section>') % (h, sub, ''.join(
              '<div class="cp-st" style="--k:%d"><i class="cp-nd"></i><span class="cp-no">%02d</span><b>%s</b><p>%s</p></div>' % (k, k + 1, a, b) for k, (a, b) in enumerate(steps)))
    elif fv == 1:
        n = len(steps)
        boxes = ''.join('<div class="cp-bx" style="--k:%d"><span>%02d</span><b>%s</b></div>' % (k, k + 1, a) for k, (a, b) in enumerate(steps))
        fl = ('<section class="cp cp-f1"><div class="w cp-i"><div class="cp-h"><div><p class="fu-lab">How it runs</p><h2>%s</h2></div><p>%s</p></div>'
              '<div class="cp-sp" data-sp="all" style="--n:%d"><div class="cp-stk"><div class="cp-sch"><i class="cp-vl"><u></u></i>%s</div></div>'
              '<div class="cp-sr">%s</div></div></div></section>') % (h, sub, n, boxes, ''.join(
              '<div class="cp-ss"><span class="cp-no">%02d</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps)))
    else:
        fl = ('<section class="cp cp-f2"><div class="w cp-i"><div class="cp-h"><div><p class="fu-lab">How it runs</p><h2>%s</h2></div><p>%s</p></div>'
              '<div class="cp-nr" data-in=".2">%s</div></div></section>') % (h, sub, ''.join(
              '<div class="cp-r" style="--k:%d"><span class="cp-big">%02d</span><i class="cp-tk"></i><b>%s</b><p>%s</p></div>' % (k, k + 1, a, b) for k, (a, b) in enumerate(steps)))
    if lv == 0:
        lg = ''.join('<div class="cp-c" style="--k:%d"><span class="cp-if">If</span><b>%s</b><p>%s</p></div>' % (k, a, b) for k, (a, b) in enumerate(c['handles']))
        lg = '<div class="cp-g" data-in=".15">%s</div>' % lg
    else:
        lg = ''.join('<div class="cp-lr" style="--k:%d"><b>%s</b><i class="cp-cn"><u></u></i><p>%s</p></div>' % (k, a, b) for k, (a, b) in enumerate(c['handles']))
        lg = '<div class="cp-ld" data-in=".15">%s</div>' % lg
    led = ('<section class="cp cp-l cp-l%d"><div class="w cp-i"><div class="cp-h"><div><p class="fu-lab">Every situation</p><h2>%s</h2></div><p>%s</p></div>%s</div></section>') % (lv, lh, lsub, lg)
    dec = ''.join('<li><i></i>%s</li>' % d for d in c['decide'])
    qs = ''.join('<details><summary>%s<i></i></summary><p>%s</p></details>' % (q, a) for q, a in c['faq'])
    dq = ('<section class="cp cp-d"><div class="w cp-i cp-dg"><div class="cp-dl"><p class="fu-lab">You decide</p><h2>You make the calls. It follows them.</h2>'
          '<ul class="cp-ul">%s</ul><p class="cp-nt">Change any of these by sending us a text. Most changes are live the same day.</p></div>'
          '<div class="cp-qq"><p class="fu-lab">More questions</p>%s</div></div></section>') % (dec, qs)
    m0 = re.search(r'<section class="yw[ "]', body)
    if m0 and not re.search(r'<section class="evd[ "]', body):
        body = body[:m0.start()] + ((led + fl) if body[m0.start():m0.start() + 30].startswith('<section class="yw yw0') else (fl + led)) + body[m0.start():]
        k = body.find('<section class="pl8"')
        return body[:k] + dq + body[k:]
    mq = re.search(r'<section class="fx fx-q[" ]', body)
    if mq:
        body = body[:mq.start()] + dq + body[mq.start():]
        dq = ''
    if slug == 'after-hours':
        fl = ''   # the page already walks the same steps in its workflow window
        mb = body.find('<section class="fx fx-b')
        if mb > 0:
            body = body[:mb] + led + body[mb:]
            led = ''
    blk = (led + fl + dq) if re.search(r'<section class="evd evd-\w+ dk"', body) else (fl + led + dq)
    m = re.search(r'<section class="evd[ "]', body) or re.search(r'<section class="fx fx-a[" ]', body) or re.search(r'<section class="fx fx-q[" ]', body) or re.search(r'<section class="(?:ahq|rmq|smq|paq|wcq|aq|fq fq-t)[" ]', body)
    k = m.start() if m else body.find('<section class="pl8"')
    if k < 0:
        k = body.rfind('<section class="cl')
    return body[:k] + blk + body[k:]


# ---- /dispatch rebuilt: live day board hero, route split, playhead sweep into black, detail grid ----
p = BY['dispatch']
def _hx(h):
    return ('%d AM' % h) if h < 12 else ('12 PM' if h == 12 else '%d PM' % (h - 12))
def _jb(cls, lane, a, b, who, what):
    return ('<div class="dpj %s jt-%s" style="--y:%d;--a:%.3f;--b:%.3f"><b>%s</b><span>%s</span></div>' % (cls, what.lower(), lane, (a - 7) / 10, (b - 7) / 10, who, what))
_DPJ = [('', 0, 8, 10.5, 'Kim A.', 'Install'), ('', 0, 11, 12.5, 'Ortiz', 'Repair'), ('', 0, 13.5, 15, 'Lee', 'Estimate'),
        ('dpj-run', 1, 8, 10, 'Jordan P.', 'Repair'), ('dpj-push', 1, 10.5, 13, 'Patel', 'Install'), ('dpj-move', 1, 14, 15, 'New number', 'Estimate'),
        ('', 2, 8.5, 10, 'Rivera', 'Service'), ('', 2, 11, 12, 'Chen', 'Estimate')]
_DPL = [('10:12 AM', 'Crew two is running about 45 minutes long', 'dl1'), ('10:13 AM', 'Patel moved to 11:15. Customer told by text', 'dl2'),
        ('10:13 AM', 'New number moved to crew three, same time. Customer told', 'dl3'), ('10:14 AM', 'Day rebuilt. Calls you made: 0', 'dl4')]
DPHERO = ('<section class="dph"><div class="w dph-t"><p class="fu-lab">Scheduling and dispatch</p><h1>%s</h1><p class="sub">%s</p><div class="cta">%s%s</div></div>'
          '<div class="w dph-p"><div class="dph-w"><div class="dph-bar"><i></i><i></i><i></i>@@MARK@@<b>Cinder Revenue</b><span>Today &middot; three crews</span><em>Example business. Sample data.</em></div>'
          '<div class="dph-in"><div class="dph-bd"><div class="dph-hd"><span></span><div>%s</div></div>'
          '<div class="dph-ln"><span>Crew one</span><span>Crew two</span><span>Crew three</span><div class="dph-tr"><i class="dph-ph"><u></u></i>%s</div></div></div>'
          '<div class="dph-log"><p class="dph-lt">Changes today</p>%s<div class="dph-sum"><span>Jobs moved</span><b class="dsa">0</b><b class="dsb">2</b><span>Customers told</span><b class="dsa">0</b><b class="dsb">2</b><span>Calls you made</span><b>0</b></div></div></div></div></div></section>'
          % (ap(p['h1']), ap(p['lede']), BOOK, AUDITLINK, ''.join('<span style="--x:%.3f">%s</span>' % ((h - 7) / 10, _hx(h)) for h in range(7, 18, 2)),
             ''.join(_jb(*j) for j in _DPJ), ''.join('<p class="%s"><span>%s</span>%s</p>' % (c, t, x) for t, x, c in _DPL)))
DPHERO = DPHERO.replace('@@MARK@@', H.mark)
_dpw = ap(p['line']).split()
DPSTATE = ('<section class="dpst"><div class="w dpst-i" data-in=".1" style="--n:%d"><p class="fu-lab">The problem</p><h2>%s</h2><p class="dpst-s">%s</p>'
           '<div class="jus-sg"><p>Sound familiar</p><ul>%s</ul></div></div></section>'
           % (len(_dpw), ' '.join('<span style="--k:%d">%s</span>' % (k, w) for k, w in enumerate(_dpw)), ap(X['dispatch'][0][1]), ''.join('<li><i></i>%s</li>' % ap(t) for t in X['dispatch'][1])))
# routes: the same six stops, two ways. Coordinates on a 600x440 board.
_DPS = [(90, 330, 'A'), (170, 120, 'B'), (300, 250, 'C'), (420, 90, 'D'), (500, 300, 'E'), (250, 380, 'F')]
_tang = 'M40 220 L%d %d L%d %d L%d %d L%d %d L%d %d L%d %d' % tuple(v for k in (3, 5, 1, 4, 0, 2) for v in _DPS[k][:2])
_clean = 'M40 220 L%d %d L%d %d L%d %d L%d %d L%d %d L%d %d' % tuple(v for k in (1, 3, 4, 2, 5, 0) for v in _DPS[k][:2])
_DPSTEP = [('Stops are grouped by area', 'Jobs on the same side of town go to the same crew on the same day.'),
           ('Matched by skill and equipment', 'A job only goes to someone who can do it, with what they need on the truck.'),
           ('Ordered to cut the driving', 'The stops run in a line, not back and forth across town.')]
_DPISO = '<svg viewBox="130 85 740 460" aria-hidden="true"><path class="ig" d="M500.0 110.0 L832.6 302.0 L500.0 494.0 L167.4 302.0 Z"/><path class="is" d="M500.0 110.0 L167.4 302.0"/><path class="is" d="M500.0 110.0 L832.6 302.0"/><path class="is" d="M583.1 158.0 L250.6 350.0"/><path class="is" d="M416.9 158.0 L749.4 350.0"/><path class="is" d="M666.3 206.0 L333.7 398.0"/><path class="is" d="M333.7 206.0 L666.3 398.0"/><path class="is" d="M749.4 254.0 L416.9 446.0"/><path class="is" d="M250.6 254.0 L583.1 446.0"/><path class="is" d="M832.6 302.0 L500.0 494.0"/><path class="is" d="M167.4 302.0 L500.0 494.0"/><path class="ib l" d="M476.4 115.6 L500.0 129.2 L500.0 154.8 L476.4 141.2 Z"/><path class="ib r" d="M523.6 115.6 L500.0 129.2 L500.0 154.8 L523.6 141.2 Z"/><path class="ib t" d="M500.0 102.0 L523.6 115.6 L500.0 129.2 L476.4 115.6 Z"/><path class="ib l" d="M505.5 142.0 L529.1 155.6 L529.1 171.6 L505.5 158.0 Z"/><path class="ib r" d="M552.7 142.0 L529.1 155.6 L529.1 171.6 L552.7 158.0 Z"/><path class="ib t" d="M529.1 128.4 L552.7 142.0 L529.1 155.6 L505.5 142.0 Z"/><path class="ib l" d="M447.3 132.4 L470.9 146.0 L470.9 171.6 L447.3 158.0 Z"/><path class="ib r" d="M494.5 132.4 L470.9 146.0 L470.9 171.6 L494.5 158.0 Z"/><path class="ib t" d="M470.9 118.8 L494.5 132.4 L470.9 146.0 L447.3 132.4 Z"/><path class="ib l" d="M476.4 158.8 L500.0 172.4 L500.0 188.4 L476.4 174.8 Z"/><path class="ib r" d="M523.6 158.8 L500.0 172.4 L500.0 188.4 L523.6 174.8 Z"/><path class="ib t" d="M500.0 145.2 L523.6 158.8 L500.0 172.4 L476.4 158.8 Z"/><path class="ib l" d="M393.3 168.4 L416.9 182.0 L416.9 202.8 L393.3 189.2 Z"/><path class="ib r" d="M440.4 168.4 L416.9 182.0 L416.9 202.8 L440.4 189.2 Z"/><path class="ib t" d="M416.9 154.8 L440.4 168.4 L416.9 182.0 L393.3 168.4 Z"/><path class="ib l" d="M559.6 168.4 L583.1 182.0 L583.1 202.8 L559.6 189.2 Z"/><path class="ib r" d="M606.7 168.4 L583.1 182.0 L583.1 202.8 L606.7 189.2 Z"/><path class="ib t" d="M583.1 154.8 L606.7 168.4 L583.1 182.0 L559.6 168.4 Z"/><path class="ib l" d="M364.2 180.4 L387.8 194.0 L387.8 219.6 L364.2 206.0 Z"/><path class="ib r" d="M411.3 180.4 L387.8 194.0 L387.8 219.6 L411.3 206.0 Z"/><path class="ib t" d="M387.8 166.8 L411.3 180.4 L387.8 194.0 L364.2 180.4 Z"/><path class="ib l" d="M588.7 194.8 L612.2 208.4 L612.2 219.6 L588.7 206.0 Z"/><path class="ib r" d="M635.8 194.8 L612.2 208.4 L612.2 219.6 L635.8 206.0 Z"/><path class="ib t" d="M612.2 181.2 L635.8 194.8 L612.2 208.4 L588.7 194.8 Z"/><path class="ib l" d="M422.4 194.8 L446.0 208.4 L446.0 219.6 L422.4 206.0 Z"/><path class="ib r" d="M469.5 194.8 L446.0 208.4 L446.0 219.6 L469.5 206.0 Z"/><path class="ib t" d="M446.0 181.2 L469.5 194.8 L446.0 208.4 L422.4 194.8 Z"/><path class="ib l" d="M559.6 206.8 L583.1 220.4 L583.1 236.4 L559.6 222.8 Z"/><path class="ib r" d="M606.7 206.8 L583.1 220.4 L583.1 236.4 L606.7 222.8 Z"/><path class="ib t" d="M583.1 193.2 L606.7 206.8 L583.1 220.4 L559.6 206.8 Z"/><path class="ib l" d="M310.2 221.2 L333.7 234.8 L333.7 250.8 L310.2 237.2 Z"/><path class="ib r" d="M357.3 221.2 L333.7 234.8 L333.7 250.8 L357.3 237.2 Z"/><path class="ib t" d="M333.7 207.6 L357.3 221.2 L333.7 234.8 L310.2 221.2 Z"/><path class="ib l" d="M476.4 226.0 L500.0 239.6 L500.0 250.8 L476.4 237.2 Z"/><path class="ib r" d="M523.6 226.0 L500.0 239.6 L500.0 250.8 L523.6 237.2 Z"/><path class="ib t" d="M500.0 212.4 L523.6 226.0 L500.0 239.6 L476.4 226.0 Z"/><path class="ib l" d="M642.7 226.0 L666.3 239.6 L666.3 250.8 L642.7 237.2 Z"/><path class="ib r" d="M689.8 226.0 L666.3 239.6 L666.3 250.8 L689.8 237.2 Z"/><path class="ib t" d="M666.3 212.4 L689.8 226.0 L666.3 239.6 L642.7 226.0 Z"/><path class="ib l" d="M505.5 242.8 L529.1 256.4 L529.1 267.6 L505.5 254.0 Z"/><path class="ib r" d="M552.7 242.8 L529.1 256.4 L529.1 267.6 L552.7 254.0 Z"/><path class="ib t" d="M529.1 229.2 L552.7 242.8 L529.1 256.4 L505.5 242.8 Z"/><path class="ib l" d="M447.3 233.2 L470.9 246.8 L470.9 267.6 L447.3 254.0 Z"/><path class="ib r" d="M494.5 233.2 L470.9 246.8 L470.9 267.6 L494.5 254.0 Z"/><path class="ib t" d="M470.9 219.6 L494.5 233.2 L470.9 246.8 L447.3 233.2 Z"/><path class="ib l" d="M339.3 242.8 L362.8 256.4 L362.8 267.6 L339.3 254.0 Z"/><path class="ib r" d="M386.4 242.8 L362.8 256.4 L362.8 267.6 L386.4 254.0 Z"/><path class="ib t" d="M362.8 229.2 L386.4 242.8 L362.8 256.4 L339.3 242.8 Z"/><path class="ib l" d="M281.1 238.0 L304.6 251.6 L304.6 267.6 L281.1 254.0 Z"/><path class="ib r" d="M328.2 238.0 L304.6 251.6 L304.6 267.6 L328.2 254.0 Z"/><path class="ib t" d="M304.6 224.4 L328.2 238.0 L304.6 251.6 L281.1 238.0 Z"/><path class="ib l" d="M671.8 242.8 L695.4 256.4 L695.4 267.6 L671.8 254.0 Z"/><path class="ib r" d="M718.9 242.8 L695.4 256.4 L695.4 267.6 L718.9 254.0 Z"/><path class="ib t" d="M695.4 229.2 L718.9 242.8 L695.4 256.4 L671.8 242.8 Z"/><path class="ib l" d="M476.4 259.6 L500.0 273.2 L500.0 284.4 L476.4 270.8 Z"/><path class="ib r" d="M523.6 259.6 L500.0 273.2 L500.0 284.4 L523.6 270.8 Z"/><path class="ib t" d="M500.0 246.0 L523.6 259.6 L500.0 273.2 L476.4 259.6 Z"/><path class="ib l" d="M559.6 269.2 L583.1 282.8 L583.1 298.8 L559.6 285.2 Z"/><path class="ib r" d="M606.7 269.2 L583.1 282.8 L583.1 298.8 L606.7 285.2 Z"/><path class="ib t" d="M583.1 255.6 L606.7 269.2 L583.1 282.8 L559.6 269.2 Z"/><path class="ib l" d="M227.0 259.6 L250.6 273.2 L250.6 298.8 L227.0 285.2 Z"/><path class="ib r" d="M274.1 259.6 L250.6 273.2 L250.6 298.8 L274.1 285.2 Z"/><path class="ib t" d="M250.6 246.0 L274.1 259.6 L250.6 273.2 L227.0 259.6 Z"/><path class="ib l" d="M422.4 286.0 L446.0 299.6 L446.0 315.6 L422.4 302.0 Z"/><path class="ib r" d="M469.5 286.0 L446.0 299.6 L446.0 315.6 L469.5 302.0 Z"/><path class="ib t" d="M446.0 272.4 L469.5 286.0 L446.0 299.6 L422.4 286.0 Z"/><path class="ib l" d="M530.5 276.4 L554.0 290.0 L554.0 315.6 L530.5 302.0 Z"/><path class="ib r" d="M577.6 276.4 L554.0 290.0 L554.0 315.6 L577.6 302.0 Z"/><path class="ib t" d="M554.0 262.8 L577.6 276.4 L554.0 290.0 L530.5 276.4 Z"/><path class="ib l" d="M256.1 286.0 L279.7 299.6 L279.7 315.6 L256.1 302.0 Z"/><path class="ib r" d="M303.2 286.0 L279.7 299.6 L279.7 315.6 L303.2 302.0 Z"/><path class="ib t" d="M279.7 272.4 L303.2 286.0 L279.7 299.6 L256.1 286.0 Z"/><path class="ib l" d="M755.0 286.0 L778.5 299.6 L778.5 315.6 L755.0 302.0 Z"/><path class="ib r" d="M802.1 286.0 L778.5 299.6 L778.5 315.6 L802.1 302.0 Z"/><path class="ib t" d="M778.5 272.4 L802.1 286.0 L778.5 299.6 L755.0 286.0 Z"/><path class="ib l" d="M696.8 290.8 L720.3 304.4 L720.3 315.6 L696.8 302.0 Z"/><path class="ib r" d="M743.9 290.8 L720.3 304.4 L720.3 315.6 L743.9 302.0 Z"/><path class="ib t" d="M720.3 277.2 L743.9 290.8 L720.3 304.4 L696.8 290.8 Z"/><path class="ib l" d="M227.0 307.6 L250.6 321.2 L250.6 332.4 L227.0 318.8 Z"/><path class="ib r" d="M274.1 307.6 L250.6 321.2 L250.6 332.4 L274.1 318.8 Z"/><path class="ib t" d="M250.6 294.0 L274.1 307.6 L250.6 321.2 L227.0 307.6 Z"/><path class="ib l" d="M393.3 293.2 L416.9 306.8 L416.9 332.4 L393.3 318.8 Z"/><path class="ib r" d="M440.4 293.2 L416.9 306.8 L416.9 332.4 L440.4 318.8 Z"/><path class="ib t" d="M416.9 279.6 L440.4 293.2 L416.9 306.8 L393.3 293.2 Z"/><path class="ib l" d="M725.9 302.8 L749.4 316.4 L749.4 332.4 L725.9 318.8 Z"/><path class="ib r" d="M773.0 302.8 L749.4 316.4 L749.4 332.4 L773.0 318.8 Z"/><path class="ib t" d="M749.4 289.2 L773.0 302.8 L749.4 316.4 L725.9 302.8 Z"/><path class="ib l" d="M476.4 317.2 L500.0 330.8 L500.0 346.8 L476.4 333.2 Z"/><path class="ib r" d="M523.6 317.2 L500.0 330.8 L500.0 346.8 L523.6 333.2 Z"/><path class="ib t" d="M500.0 303.6 L523.6 317.2 L500.0 330.8 L476.4 317.2 Z"/><path class="ib l" d="M642.7 312.4 L666.3 326.0 L666.3 346.8 L642.7 333.2 Z"/><path class="ib r" d="M689.8 312.4 L666.3 326.0 L666.3 346.8 L689.8 333.2 Z"/><path class="ib t" d="M666.3 298.8 L689.8 312.4 L666.3 326.0 L642.7 312.4 Z"/><path class="ib l" d="M281.1 334.0 L304.6 347.6 L304.6 363.6 L281.1 350.0 Z"/><path class="ib r" d="M328.2 334.0 L304.6 347.6 L304.6 363.6 L328.2 350.0 Z"/><path class="ib t" d="M304.6 320.4 L328.2 334.0 L304.6 347.6 L281.1 334.0 Z"/><path class="ib l" d="M505.5 334.0 L529.1 347.6 L529.1 363.6 L505.5 350.0 Z"/><path class="ib r" d="M552.7 334.0 L529.1 347.6 L529.1 363.6 L552.7 350.0 Z"/><path class="ib t" d="M529.1 320.4 L552.7 334.0 L529.1 347.6 L505.5 334.0 Z"/><path class="ib l" d="M671.8 329.2 L695.4 342.8 L695.4 363.6 L671.8 350.0 Z"/><path class="ib r" d="M718.9 329.2 L695.4 342.8 L695.4 363.6 L718.9 350.0 Z"/><path class="ib t" d="M695.4 315.6 L718.9 329.2 L695.4 342.8 L671.8 329.2 Z"/><path class="ib l" d="M339.3 338.8 L362.8 352.4 L362.8 363.6 L339.3 350.0 Z"/><path class="ib r" d="M386.4 338.8 L362.8 352.4 L362.8 363.6 L386.4 350.0 Z"/><path class="ib t" d="M362.8 325.2 L386.4 338.8 L362.8 352.4 L339.3 338.8 Z"/><path class="ib l" d="M642.7 355.6 L666.3 369.2 L666.3 380.4 L642.7 366.8 Z"/><path class="ib r" d="M689.8 355.6 L666.3 369.2 L666.3 380.4 L689.8 366.8 Z"/><path class="ib t" d="M666.3 342.0 L689.8 355.6 L666.3 369.2 L642.7 355.6 Z"/><path class="ib l" d="M393.3 355.6 L416.9 369.2 L416.9 394.8 L393.3 381.2 Z"/><path class="ib r" d="M440.4 355.6 L416.9 369.2 L416.9 394.8 L440.4 381.2 Z"/><path class="ib t" d="M416.9 342.0 L440.4 355.6 L416.9 369.2 L393.3 355.6 Z"/><path class="ib l" d="M559.6 365.2 L583.1 378.8 L583.1 394.8 L559.6 381.2 Z"/><path class="ib r" d="M606.7 365.2 L583.1 378.8 L583.1 394.8 L606.7 381.2 Z"/><path class="ib t" d="M583.1 351.6 L606.7 365.2 L583.1 378.8 L559.6 365.2 Z"/><path class="ib l" d="M422.4 372.4 L446.0 386.0 L446.0 411.6 L422.4 398.0 Z"/><path class="ib r" d="M469.5 372.4 L446.0 386.0 L446.0 411.6 L469.5 398.0 Z"/><path class="ib t" d="M446.0 358.8 L469.5 372.4 L446.0 386.0 L422.4 372.4 Z"/><path class="ib l" d="M588.7 377.2 L612.2 390.8 L612.2 411.6 L588.7 398.0 Z"/><path class="ib r" d="M635.8 377.2 L612.2 390.8 L612.2 411.6 L635.8 398.0 Z"/><path class="ib t" d="M612.2 363.6 L635.8 377.2 L612.2 390.8 L588.7 377.2 Z"/><path class="ib l" d="M530.5 372.4 L554.0 386.0 L554.0 411.6 L530.5 398.0 Z"/><path class="ib r" d="M577.6 372.4 L554.0 386.0 L554.0 411.6 L577.6 398.0 Z"/><path class="ib t" d="M554.0 358.8 L577.6 372.4 L554.0 386.0 L530.5 372.4 Z"/><path class="ib l" d="M393.3 394.0 L416.9 407.6 L416.9 428.4 L393.3 414.8 Z"/><path class="ib r" d="M440.4 394.0 L416.9 407.6 L416.9 428.4 L440.4 414.8 Z"/><path class="ib t" d="M416.9 380.4 L440.4 394.0 L416.9 407.6 L393.3 394.0 Z"/><path class="ib l" d="M559.6 389.2 L583.1 402.8 L583.1 428.4 L559.6 414.8 Z"/><path class="ib r" d="M606.7 389.2 L583.1 402.8 L583.1 428.4 L606.7 414.8 Z"/><path class="ib t" d="M583.1 375.6 L606.7 389.2 L583.1 402.8 L559.6 389.2 Z"/><path class="ib l" d="M505.5 420.4 L529.1 434.0 L529.1 459.6 L505.5 446.0 Z"/><path class="ib r" d="M552.7 420.4 L529.1 434.0 L529.1 459.6 L552.7 446.0 Z"/><path class="ib t" d="M529.1 406.8 L552.7 420.4 L529.1 434.0 L505.5 420.4 Z"/><path class="ib l" d="M447.3 430.0 L470.9 443.6 L470.9 459.6 L447.3 446.0 Z"/><path class="ib r" d="M494.5 430.0 L470.9 443.6 L470.9 459.6 L494.5 446.0 Z"/><path class="ib t" d="M470.9 416.4 L494.5 430.0 L470.9 443.6 L447.3 430.0 Z"/><path class="ib l" d="M476.4 446.8 L500.0 460.4 L500.0 476.4 L476.4 462.8 Z"/><path class="ib r" d="M523.6 446.8 L500.0 460.4 L500.0 476.4 L523.6 462.8 Z"/><path class="ib t" d="M500.0 433.2 L523.6 446.8 L500.0 460.4 L476.4 446.8 Z"/><path class="id l" d="M197.9 289.2 L221.5 302.8 L221.5 315.6 L197.9 302.0 Z"/><path class="id r" d="M245.0 289.2 L221.5 302.8 L221.5 315.6 L245.0 302.0 Z"/><path class="id t" d="M221.5 275.6 L245.0 289.2 L221.5 302.8 L197.9 289.2 Z"/><path class="dtg" d="M209.0 278.0 L250.6 254.0 L333.7 302.0 L333.7 302.0 L500.0 398.0 L541.6 374.0 L583.1 350.0 L416.9 254.0 L541.6 182.0 L583.1 158.0 L666.3 206.0 L375.3 374.0 L333.7 398.0 L416.9 446.0 L707.8 278.0 L749.4 254.0 L583.1 158.0 L375.3 278.0 L416.9 254.0 L500.0 302.0 L541.6 278.0"/><path class="dcl" d="M209.0 278.0 L250.6 254.0 L333.7 302.0 L375.3 278.0 L416.9 254.0 L500.0 302.0 L541.6 278.0 L500.0 302.0 L416.9 254.0 L541.6 182.0 L583.1 158.0 L749.4 254.0 L707.8 278.0 L541.6 374.0 L583.1 350.0 L500.0 302.0 L375.3 374.0"/><g class="dst"><rect x="535.6" y="176.0" width="12" height="12"/><text x="552.6" y="173.0">A</text></g><g class="dst"><rect x="535.6" y="272.0" width="12" height="12"/><text x="552.6" y="269.0">B</text></g><g class="dst"><rect x="535.6" y="368.0" width="12" height="12"/><text x="552.6" y="365.0">C</text></g><g class="dst"><rect x="369.3" y="272.0" width="12" height="12"/><text x="386.3" y="269.0">D</text></g><g class="dst"><rect x="701.8" y="272.0" width="12" height="12"/><text x="718.8" y="269.0">E</text></g><g class="dst"><rect x="369.3" y="368.0" width="12" height="12"/><text x="386.3" y="365.0">F</text></g></svg>'
DPMAP = ('<section class="dpm"><div class="w dpm-i"><div class="dpm-h"><p class="fu-lab">Routes</p><h2>%s</h2></div>'
         '<div class="dpm-sp" data-sp="all"><div class="dpm-tx">%s</div><div class="dpm-st"><div class="dpm-card"><div class="dpm-top"><b>Crew two</b><span>Six stops</span><em>Sample data</em></div>'
         '%s<div class="dpm-ft"><span>Miles driven</span><b class="dpm-mi"></b><span class="dpm-tag">Before</span><span class="dpm-tag2">After</span></div></div></div></div></div></section>'
         % (ap(p['does'][1][0]) + '.', ''.join('<div class="dpm-s"><span>0%d</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(_DPSTEP)), _DPISO))
DPSWEEP = ('<section class="dpw" data-in=".05"><div class="dpw-a"><div class="w dpw-i"><h2>%s</h2></div></div>'
           '<div class="dpw-b"><div class="w dpw-i"><h2>%s</h2></div></div><i class="dpw-ph"><span></span></i></section>' % (ap(X['dispatch'][3]), ap(X['dispatch'][3])))
def _mini(rows, lab):
    return '<div class="dpk-tl"><p>%s</p><div class="dpk-hr">%s</div>%s</div>' % (lab, ''.join('<span>%s</span>' % _hx(h) for h in (8, 10, 12, 14, 16)),
        ''.join('<div class="dpk-ln"><span>%s</span><div>%s</div></div>' % (who, ''.join('<i class="%s" style="--a:%.3f;--b:%.3f">%s</i>' % (c, (a - 8) / 9, (b - 8) / 9, t) for a, b, t, c in js)) for who, js in rows))
_BEF = [('Crew two', [(8, 10, 'Repair', ''), (10.5, 13, 'Install', ''), (14, 15, 'Estimate', '')]), ('Crew three', [(8.5, 10, 'Service', ''), (11, 12, 'Estimate', '')])]
_AFT = [('Crew two', [(8, 10.75, 'Repair', 'run'), (11.25, 13.75, 'Install', 'mv')]), ('Crew three', [(8.5, 10, 'Service', ''), (11, 12, 'Estimate', ''), (14, 15, 'Estimate', 'mv')])]
DPBLACK = ('<section class="dpk"><div class="w dpk-i"><div class="dpk-h"><p class="fu-lab">What changes</p><h2>One update instead of six phone calls.</h2>'
           '<p>A job runs 45 minutes long. Here is the same afternoon, before and after it is rebuilt.</p></div>'
           '<div class="dpk-d" data-in=".15">%s<div class="dpk-mid"><i></i><span>Rebuilt at 10:13 AM</span><i></i></div>%s</div>'
           '<div class="dpk-n"><div><b data-count="2" data-suf="">2</b><p>Jobs moved, on their own</p></div><div><b data-count="2" data-suf="">2</b><p>Customers told the new time</p></div><div><b>0</b><p>Calls you had to make</p></div></div>'
           '<div class="dpk-c">%s</div><p class="dpk-x">Example business. Sample data.</p></div></section>'
           % (_mini(_BEF, 'Before'), _mini(_AFT, 'After'), ''.join('<div><s>%s</s><b>%s</b></div>' % (ap(a), ap(b)) for a, b in p['cmp'])))
DPGRID = ('<section class="dpg"><div class="w dpg-i"><div class="dpg-h"><p class="fu-lab">The details</p><h2>Built around how your crews already work.</h2></div><div class="dpg-g">'
          '<div class="dpg-c dpg-sk"><div class="dpg-v"><div class="dpg-job"><span>New job</span><b>Install, two people</b><p><i>Ladder</i><i>Two people</i><i>East side</i></p></div><i class="dpg-cn"></i>'
          '<div class="dpg-cr"><b>Crew one</b><p><i class="ok">Ladder</i><i class="ok">Two people</i><i class="ok">East side</i></p></div></div><h3>Matched by skill</h3><p>A job only goes to a crew that can do it, with the right gear.</p></div>'
          '<div class="dpg-c dpg-ph"><div class="dpg-v"><div class="dpg-phn"><p class="dpg-pt">Crew two &middot; today</p><div><b>8:00</b><span>Jordan P.<em>Repair</em></span></div><div class="up"><b>11:15</b><span>Patel<em>Moved from 10:30</em></span></div><div class="gone"><b>2:00</b><span>New number<em>Now with crew three</em></span></div></div></div><h3>On every phone</h3><p>Each crew sees its own day, updated the moment it changes.</p></div>'
          '<div class="dpg-c dpg-bf"><div class="dpg-v"><div class="dpg-set"><div><span>Who does which jobs</span><b>By skill</b></div><div><span>Areas and hours</span><b>Per crew</b></div><div><span>Buffer between jobs</span><b>20 min</b></div><div><span>Tell customers about changes</span><i class="tg on"></i></div><div><span>Who can change the schedule</span><b>You, office</b></div></div></div><h3>Your rules</h3><p>Who does what, where, the buffer, who is told and who can move things. You set all five.</p></div>'
          '<div class="dpg-c dpg-ed"><div class="dpg-v"><div class="dpg-sum"><p>End of day &middot; 5:30 PM</p><div><span>Jobs done</span><b>7 of 8</b></div><div><span>Moved</span><b>2</b></div><div><span>Rebooked</span><b>1</b></div><div><span>Miles</span><b>88</b></div></div></div><h3>The day, summed up</h3><p>What got done, what moved and why, in one message.</p></div>'
          '</div><p class="dpg-x">Example business. Sample data.</p></div></section>')
def _mb(x, w, y, cls='', t=''):
    return '<rect class="mb %s" x="%d" y="%d" width="%d" height="26" rx="3"/>%s' % (cls, x, y, w, ('<text x="%d" y="%d">%s</text>' % (x + 7, y + 17, t)) if t else '')
def _lanes(n=2, labels=('Crew 1', 'Crew 2')):
    o = ''.join('<path class="ml" d="M58 %d H270"/>' % (y + 34) for y in (16, 62)[:n])
    o += ''.join('<text class="mlb" x="4" y="%d">%s</text>' % (y + 17, labels[i]) for i, y in enumerate((16, 62)[:n]))
    o += ''.join('<path class="mt" d="M%d 8 V112"/>' % x for x in range(60, 271, 42))
    return o
def _arr(x1, y1, x2, y2):
    return '<path class="ma" d="M%d %d L%d %d"/><path class="mah" d="M%d %d l-5 -3 M%d %d l-5 3"/>' % (x1, y1, x2, y2, x2, y2, x2, y2)
def mini(k):
    o = _lanes()
    if k == 0:   # job runs long
        o += _mb(62, 80, 16, '', 'Repair') + '<rect class="mh" x="142" y="16" width="30" height="26"/>' + _mb(150, 60, 62, 'gh') + _mb(174, 60, 16, 'mv', 'Install') + _arr(150, 4, 172, 4)
    elif k == 1: # sick
        o += _mb(62, 60, 62, 'gh') + _mb(150, 60, 62, 'gh') + _mb(62, 54, 16, '', 'Job') + _mb(120, 60, 16, 'mv', 'Moved') + _mb(186, 60, 16, 'mv', 'Moved') + '<path class="mx" d="M4 70 H50"/>'
    elif k == 2: # urgent
        o += _mb(62, 64, 16, '', 'Job') + _mb(198, 64, 16, '', 'Job') + _mb(130, 64, 16, 'up', 'Urgent') + _mb(62, 100, 62, '', 'Job')
    elif k == 3: # part first
        o += _mb(70, 60, 16, 'gh') + _mb(196, 64, 16, 'mv', 'After part') + _arr(132, 29, 192, 29) + _mb(62, 80, 62, '', 'Job')
    elif k == 4: # opposite sides -> reorder
        o += _mb(70, 60, 16, 'mv', 'East') + _mb(140, 60, 16, 'mv', 'East') + _mb(70, 60, 62, '', 'West') + _mb(140, 60, 62, '', 'West') + _mb(210, 54, 16, 'gh')
    elif k == 5: # two people
        o += _mb(120, 80, 16, 'mv', 'Install') + _mb(120, 80, 62, 'mv', 'Install') + '<path class="mlk" d="M160 42 V62"/>' + _mb(62, 50, 16, '', 'Job') + _mb(210, 54, 62, '', 'Job')
    elif k == 6: # not home
        o += _mb(62, 60, 16, 'gh', 'Not home') + '<path class="mx" d="M64 18 L120 40 M120 18 L64 40"/>' + _mb(128, 60, 16, 'mv', 'Next') + _arr(190, 4, 140, 4) + _mb(62, 90, 62, '', 'Job')
    else:        # end of day
        o = ''.join('<g class="mc"><rect x="10" y="%d" width="12" height="12"/><path d="M13 %d l3 3 l6 -7"/><text x="32" y="%d">%s</text><text class="mr" x="270" y="%d">%s</text></g>' % (y, y + 6, y + 10, a, y + 10, b)
                    for y, a, b in ((14, 'Jobs done', '7 of 8'), (42, 'Moved', '2'), (70, 'Rebooked', '1'), (98, 'Miles', '85')))
    return '<svg viewBox="0 0 276 120" aria-hidden="true">%s</svg>' % o

def _qblock(t, qs, off):
    return '<div class="juq-b"><p class="fu-lab">%s</p>%s</div>' % (t, ''.join('<details><summary><span>%02d</span>%s<i></i></summary><p>%s</p></details>' % (off + k + 1, ap(q), a if '&' in a else ap(a)) for k, (q, a) in enumerate(qs)))
_DCAP = CAP['dispatch']
DPSIT = ('<section class="dps"><div class="w dps-i"><div class="dps-h"><p class="fu-lab">Every situation</p><h2>The day changes. The board keeps up.</h2>'
         '<p>Eight things that happen on a normal week, and what the board does about each one.</p></div><div class="dps-g" data-in=".1">%s</div><p class="dps-x">Drawings, not to scale. Sample data.</p></div></section>'
         % ''.join('<div class="dps-c" style="--k:%d"><div class="dps-v">%s</div><span>[%02d]</span><h3>%s</h3><p>%s</p></div>' % (k, mini(k), k + 1, ap(a), ap(b)) for k, (a, b) in enumerate(_DCAP['handles'])))
_DW = pages2.YW['cal']
_DQ1 = [(a, b) for a, b in p['faq'] if 'package' not in a]
_DQ1 += [(a, b) for a, b in _DCAP['faq'] if a.lower() not in {q.lower() for q, _ in _DQ1}]
DPQ = ('<section class="dpq2"><div class="w dpq-i"><div class="dpq-l"><h2>Questions.</h2><div class="dpq-set"><p class="fu-lab">Getting set up</p><div class="jse-path"><i class="jse-pl"></i>'
       '<div><b>[01] The free audit</b><span>Fifteen minutes, one call</span></div><div><b>[02] Built and tested with you</b><span>On a real week of jobs</span></div><div><b>[03] Live, and watched</b><span>Adjusted over the first weeks</span></div></div>'
       '<div class="dpq-two"><div><p>What we need from you</p><ul>%s</ul></div><div><p>What we take care of</p><ul>%s</ul></div></div></div></div>'
       '<div class="dpq-r">%s%s</div></div></section>'
       % (''.join('<li>%s</li>' % ap(t) for t in _DW[0]), ''.join('<li>%s</li>' % ap(t) for t in _DW[1]),
          _qblock('About dispatch', _DQ1, 0), _qblock('Working with us', _GQ, len(_DQ1))))
DISPATCH = DPHERO + DPSTATE + DPMAP + DPSWEEP + DPBLACK + DPGRID + DPSIT + DPQ + CL

# ---- Dispatch, round 3 ----
import math as _dm
def _pol(ang, r, cx=300, cy=300):
    a = _dm.radians(ang - 90); return (cx + r * _dm.cos(a), cy + r * _dm.sin(a))
_RS = [('A', 28, 175), ('B', 82, 118), ('C', 138, 222), ('D', 196, 150), ('E', 255, 205), ('F', 318, 112)]
def _radar():
    o = []
    for r, lab in ((80, '5 MI'), (160, '10 MI'), (240, '15 MI')):
        o.append('<circle class="rd-r" cx="300" cy="300" r="%d"/>' % r)
        o.append('<text class="rd-l" x="%d" y="296">[%s]</text>' % (300 + r + 6, lab))
    o.append('<path class="rd-x" d="M300 44 V556 M44 300 H556"/>')
    for a in range(0, 360, 30):
        x1, y1 = _pol(a, 244); x2, y2 = _pol(a, 254); o.append('<path class="rd-t" d="M%.1f %.1f L%.1f %.1f"/>' % (x1, y1, x2, y2))
    w1, w2 = _pol(-14, 250), _pol(14, 250)
    o.append('<g class="rd-sw"><path d="M300 300 L%.1f %.1f A250 250 0 0 1 %.1f %.1f Z"/><path class="rd-swl" d="M300 300 L300 50"/></g>' % (w1[0], w1[1], w2[0], w2[1]))
    pts = {l: _pol(a, r) for l, a, r in _RS}
    tang = ['C', 'A', 'F', 'E', 'D', 'B']; clean = ['A', 'B', 'C', 'D', 'E', 'F']
    td = 'M300 300 ' + ' '.join('L%.1f %.1f' % pts[l] for l in tang)
    cd = 'M300 300 ' + ' '.join('L%.1f %.1f' % pts[l] for l in clean) + ' L300 300'
    o.append('<path class="rd-tg" d="%s"/><path class="rd-cl" pathLength="1" d="%s"/>' % (td, cd))
    for l, a, r in _RS:
        x, y = pts[l]
        o.append('<g class="rd-st"><rect x="%.1f" y="%.1f" width="12" height="12"/><text x="%.1f" y="%.1f">[%s]</text></g>' % (x - 6, y - 6, x + 12, y - 8, l))
    o.append('<rect class="rd-dp" x="292" y="292" width="16" height="16"/><text class="rd-dpl" x="314" y="326">[YARD]</text>')
    return '<svg viewBox="0 0 640 600" aria-hidden="true">%s</svg>' % ''.join(o)
DPMAP = ('<section class="dpm dpr"><div class="w dpm-i"><div class="dpr-h"><div><p class="fu-lab">Routes</p><h2>%s.</h2></div><p>The same six stops for crew two, in two orders. Scroll, and the day straightens out.</p></div>'
         '<div class="dpr-g" data-in=".1"><div class="dpr-v">%s</div><div class="dpr-side"><div class="dpr-k"><p><i class="k1"></i>[Before] Stops in the order they were booked</p><p><i class="k2"></i>[After] Stops grouped and put in a line</p></div>'
         '<div class="dpr-mi"><span>[Miles driven today]</span><b class="dpm-mi"></b></div>%s</div></div><p class="dpr-x">Example business. Sample data.</p></div></section>'
         % (ap(p['does'][1][0]), _radar(), ''.join('<div class="dpr-s"><span>0%d</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(_DPSTEP))))
_HUB = [('Crew two', 'Running long', 'c2'), ('Crew three', 'Takes the 2 PM', 'c3'), ('Patel', 'Now 11:15', 'cu'), ('New number', 'Now with crew three', 'cu'), ('Your office', 'Board updated', 'of'), ('Your phone', 'One summary', 'yo')]
def _hub():
    o = ['<circle class="hb-r" cx="500" cy="250" r="190"/><circle class="hb-r2" cx="500" cy="250" r="120"/>']
    n = len(_HUB); nodes = []
    for k, (a, b, c) in enumerate(_HUB):
        ang = -150 + k * (300 / (n - 1)) + 90
        x = 500 + 190 * _dm.cos(_dm.radians(ang - 90)); y = 250 + 190 * _dm.sin(_dm.radians(ang - 90)); nodes.append((x, y))
    # before: you call each one in turn
    yx, yy = 90, 250
    for k, (x, y) in enumerate(nodes):
        o.append('<path class="hb-call" style="--k:%d" d="M%d %d C %.1f %d, %.1f %.1f, %.1f %.1f"/>' % (k, yx, yy, yx + 160, yy, x - 160, y, x - 8, y))
        o.append('<text class="hb-ct" style="--k:%d" x="%.1f" y="%.1f">[Call %d &middot; 10:%02d]</text>' % (k, yx + (x - yx) * .3, yy + (y - yy) * .3 - 5, k + 1, 15 + k * 5))
    o.append('<rect class="hb-you" x="%d" y="%d" width="14" height="14"/><text class="hb-yl" x="%d" y="%d">[YOU, ON THE PHONE]</text>' % (yx - 7, yy - 7, yx - 7, yy + 28))
    # after: one update, all at once
    for k, (x, y) in enumerate(nodes):
        o.append('<path class="hb-sp" pathLength="1" d="M500 250 L%.1f %.1f"/>' % (x, y))
    o.append('<rect class="hb-c" x="490" y="240" width="20" height="20"/><text class="hb-cl" x="500" y="290">[ONE UPDATE &middot; 10:13]</text>')
    for k, ((x, y), (a, b, c)) in enumerate(zip(nodes, _HUB)):
        right = x >= 500
        o.append('<g class="hb-n %s"><rect x="%.1f" y="%.1f" width="12" height="12"/><text x="%.1f" y="%.1f" text-anchor="%s"><tspan class="hb-a">%s</tspan><tspan class="hb-b" x="%.1f" dy="15">%s</tspan></text></g>'
                 % (c, x - 6, y - 6, x + (16 if right else -16), y - 2, 'start' if right else 'end', a, x + (16 if right else -16), b))
    return '<svg viewBox="0 0 860 500" aria-hidden="true">%s</svg>' % ''.join(o)
DPBLACK = ('<section class="dpk"><div class="w dpk-i"><div class="dpk-h"><p class="fu-lab">What changes</p><h2>One update instead of six phone calls.</h2>'
           '<p>A job runs 45 minutes long. Without a board, you call everyone it touches, one at a time. With one, everyone hears at once.</p></div>'
           '<div class="dph2" data-in=".15"><div class="dph2-v">%s</div><div class="dph2-r"><div><span>[Time on the phone]</span><b class="dpa">26 min</b><b class="dpb">0 min</b></div>'
           '<div><span>[People told]</span><b>6</b></div><div><span>[Calls you made]</span><b class="dpa">6</b><b class="dpb">0</b></div></div></div>'
           '<div class="dpk-c">%s</div><p class="dpk-x">Example business. Sample data.</p></div></section>'
           % (_hub(), ''.join('<div><s>%s</s><b>%s</b></div>' % (ap(a), ap(b)) for a, b in p['cmp'])))
DPGRID = ('<section class="dpg"><div class="w dpg-i"><div class="dpg-h"><p class="fu-lab">The details</p><h2>Built around how your crews already work.</h2></div><div class="dpb3">'
          '<div class="dpb3-c dpb3-ph"><div class="dpb3-v"><div class="dpb3-phone"><div class="dpb3-pt"><b>Crew two</b><span>Thursday</span></div>'
          '<div class="dpb3-nt"><i></i><div><b>Patel moved to 11:15</b><span>The job before is running long</span></div></div>'
          '<div class="dpb3-j jt-repair"><b>8:00</b><div><p>Jordan P.</p><span>Repair &middot; 14 Elm Ct</span></div><em>Running long</em></div>'
          '<div class="dpb3-j jt-install up"><b>11:15</b><div><p>Patel</p><span>Install &middot; 2 Oak Way</span></div><em>Moved</em></div>'
          '<div class="dpb3-j jt-estimate gone"><b>2:00</b><div><p>New number</p><span>Estimate</span></div><em>To crew three</em></div>'
          '<div class="dpb3-j jt-service"><b>3:30</b><div><p>Rivera</p><span>Service &middot; 90 Pine St</span></div></div></div></div>'
          '<div class="dpb3-t"><h3>On every phone</h3><p>Each crew sees its own day, and the change lands the moment it happens. No group text, no call.</p></div></div>'
          '<div class="dpb3-c dpb3-sk"><div class="dpb3-v"><div class="dpb3-job"><span>[New job]</span><b>Install, two people</b><p><i class="t1">Ladder</i><i class="t2">Two people</i><i class="t3">East side</i></p></div>'
          '<i class="dpb3-cn"></i><div class="dpb3-cr"><span>[Matched]</span><b>Crew one</b><p><i class="t1">Ladder</i><i class="t2">Two people</i><i class="t3">East side</i></p></div></div>'
          '<div class="dpb3-t"><h3>Matched by skill</h3><p>A job only goes to a crew that can do it.</p></div></div>'
          '<div class="dpb3-c dpb3-ru"><div class="dpb3-v"><div class="dpg-set"><div><span>Who does which jobs</span><b>By skill</b></div><div><span>Areas and hours</span><b>Per crew</b></div><div><span>Buffer between jobs</span><b>20 min</b></div><div><span>Tell customers about changes</span><i class="tg on"></i></div><div><span>Who can change the schedule</span><b>You, office</b></div></div></div>'
          '<div class="dpb3-t"><h3>Your rules</h3><p>Five settings. You choose every one.</p></div></div>'
          '<div class="dpb3-c dpb3-ed"><div class="dpb3-sum"><div><span>[Jobs done]</span><b>7<small>/8</small></b></div><div><span>[Moved]</span><b>2</b></div><div><span>[Rebooked]</span><b>1</b></div><div><span>[Miles]</span><b>85</b></div>'
          '<div class="dpb3-bars"><span>[Hours on jobs, by crew]</span><p><em>Crew one</em><i style="--w:86;--c:#266df1"></i></p><p><em>Crew two</em><i style="--w:74;--c:#f0a001"></i></p><p><em>Crew three</em><i style="--w:68;--c:#0ea5a0"></i></p></div></div>'
          '<div class="dpb3-t"><h3>The day, summed up</h3><p>What got done, what moved and why, in one message at 5:30.</p></div></div>'
          '</div><p class="dpg-x">Example business. Sample data.</p></div></section>')
# the board that keeps up: one board, eight states
_B0 = {'b1': (0, 8, 10.5, 'install', 'Kim A.'), 'b2': (0, 11, 12.5, 'repair', 'Ortiz'), 'b3': (0, 13.5, 15, 'estimate', 'Lee'),
       'b4': (1, 8, 10, 'repair', 'Jordan P.'), 'b5': (1, 10.5, 13, 'install', 'Patel'), 'b6': (1, 14, 15, 'estimate', 'New number'),
       'b7': (2, 8.5, 10, 'service', 'Rivera'), 'b8': (2, 11, 12, 'estimate', 'Chen')}
_BS = [{'b4': (1, 8, 10.75, 'repair run', 'Jordan P.'), 'b5': (1, 11.25, 13.75, 'install mv', 'Patel'), 'b6': (1, 14.25, 15.25, 'estimate mv', 'New number')},
       {'b7': (0, 15.25, 16.75, 'service mv', 'Rivera'), 'b8': (1, 15.25, 16.25, 'estimate mv', 'Chen'), 'lane2': 'out'},
       {'b9': (2, 12.25, 13.25, 'urgent', 'Urgent')},
       {'b6': (1, 14, 15, 'estimate wait', 'Waiting on part')},
       {'b2': (2, 11, 12.5, 'repair mv', 'Ortiz'), 'b8': (0, 11, 12, 'estimate mv', 'Chen')},
       {'b10': (2, 10.5, 13, 'install mv', 'Patel'), 'b5': (1, 10.5, 13, 'install mv', 'Patel'), 'b8': (2, 13.25, 14.25, 'estimate mv', 'Chen')},
       {'b3': (0, 13.5, 15, 'estimate gone', 'Not home'), 'b2': (0, 11, 12.5, 'repair', 'Ortiz')},
       {'done': 1}]
def _bstyle():
    allb = dict(_B0); allb['b9'] = (2, 12.25, 13.25, 'urgent', 'Urgent'); allb['b10'] = (2, 10.5, 13, 'install', 'Patel')
    css = ['.dpv .%s{--y:%d;--a:%.3f;--b:%.3f}' % (bid, ln, (a - 7) / 10, (b - 7) / 10) for bid, (ln, a, b, cls, who) in allb.items()]
    for k, st in enumerate(_BS):
        for bid, v in st.items():
            if bid.startswith('b'):
                ln, a, b, cls, who = v
                css.append('.dpv[data-st="%d"] .%s{--y:%d;--a:%.3f;--b:%.3f;opacity:1%s}' % (k, bid, ln, (a - 7) / 10, (b - 7) / 10, ';background:var(--jc);color:#fff;box-shadow:none' if any(t in cls for t in ('mv', 'urgent', 'run')) else ''))
    return ''.join(css)
def _bblocks():
    o = []
    allb = dict(_B0); allb['b9'] = (2, 12.25, 13.25, 'urgent', 'Urgent'); allb['b10'] = (2, 10.5, 13, 'install', 'Patel')
    for bid, (ln, a, b, cls, who) in allb.items():
        o.append('<div class="dpj2 %s jt-%s"><b>%s</b></div>' % (bid, cls.split()[0], who))
    return ''.join(o)
_DSITX = [(k, a, b) for k, (a, b) in enumerate(CAP['dispatch']['handles'])]
DPSIT = ('<section class="dps"><div class="w dps-i"><div class="dps-h"><p class="fu-lab">Every situation</p><h2>The day changes. The board keeps up.</h2></div>'
         '<div class="dpv-sp" data-sp="all"><div class="dpv-st"><div class="dpv" data-st="-1"><div class="dpv-bar"><i></i><i></i><i></i><b>Today</b><span class="dpv-now">A normal Thursday</span></div>'
         '<div class="dpv-hd"><span></span><div>%s</div></div><div class="dpv-ln"><span>Crew one</span><span>Crew two</span><span class="l2">Crew three</span><div class="dpv-tr">%s</div></div>'
         '<div class="dpv-done"><b>7 of 8 done</b><span>2 moved &middot; 1 rebooked &middot; 85 miles</span></div></div><p class="dpv-x">Example business. Sample data.</p></div>'
         '<div class="dpv-tx">%s</div></div></div>'
         '<script>(function(){var g=document.querySelector(".dpv-sp"),b=document.querySelector(".dpv"),n=document.querySelector(".dpv-now"),L=%s;if(!g||!b)return;var last=-9;'
         'var ss=g.querySelectorAll(".dpv-s");function f(){var m=innerHeight*.55,i=-1;for(var k=0;k<ss.length;k++){var r=ss[k].getBoundingClientRect();if(r.top<m)i=k}if(i!==last){last=i;b.setAttribute("data-st",i);n.textContent=i<0?"A normal Thursday":L[i];for(var k=0;k<ss.length;k++)ss[k].classList.toggle("on",k===i)}requestAnimationFrame(f)}requestAnimationFrame(f)})();</script>'
         '<style>%s</style></section>'
         % (''.join('<span style="--x:%.3f">%s</span>' % ((h - 7) / 10, _hx(h)) for h in range(7, 18, 2)), _bblocks(),
            ''.join('<div class="dpv-s"><span>[%02d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, ap(a), ap(b)) for k, a, b in _DSITX),
            __import__('json').dumps([a for k, a, b in _DSITX]), _bstyle()))
_DQ1 = [q for q in CAP['dispatch']['faq'] if q[0] in ('Does my team need a new app?', 'Does it track my team\'s location?')]
_DQ1 = [(a, b) for a, b in p['faq'] if 'package' not in a] + _DQ1 + [q for q in _GQ if q[0] in ('What does the audit cost?', 'Who builds it?')]
DPQ = ('<section class="dpq2"><div class="w dpq-i"><div class="dpq-l"><h2>Questions.</h2><div class="dpq-set"><p class="fu-lab">Getting set up</p><div class="jse-path"><i class="jse-pl"></i>'
       '<div><b>[01] The free audit</b><span>Fifteen minutes, one call</span></div><div><b>[02] Built and tested with you</b><span>On a real week of jobs</span></div><div><b>[03] Live, and watched</b><span>Adjusted over the first weeks</span></div></div>'
       '<div class="dpq-two"><div><p>What we need from you</p><ul>%s</ul></div><div><p>What we take care of</p><ul>%s</ul></div></div></div></div>'
       '<div class="dpq-r">%s</div></div></section>'
       % (''.join('<li>%s</li>' % ap(t) for t in _DW[0]), ''.join('<li>%s</li>' % ap(t) for t in _DW[1]), _qblock('Short answers', _DQ1, 0)))
DISPATCH = DPHERO + DPSTATE + DPMAP + DPSWEEP + DPBLACK + DPGRID + DPSIT + DPQ + CL

# ---- Dispatch round 4: red / blue / green only, solid; rebuilt crew section ----
DPGRID = ('<section class="dpz"><div class="w dpz-i"><div class="dpz-h"><p class="fu-lab">The details</p><h2>Built around how your crews already work.</h2>'
          '<p>Your rules decide who gets each job. The crew sees it on their phone. You get the day in one message.</p></div>'
          '<div class="dpz-f" data-in=".15"><div class="dpz-g">'
          # rules
          '<div class="dpz-c dpz-ru"><div class="dpz-ct"><i class="sq sq-k"></i>Your rules</div>'
          '<p><span>Who does which jobs</span><b class="dzc dzc-b">By skill</b></p><p><span>Areas and hours</span><b class="dzc dzc-b">Per crew</b></p>'
          '<p><span>Buffer between jobs</span><b class="dzc dzc-k">20 min</b></p><p><span>Tell customers about changes</span><i class="tg2"></i></p>'
          '<p><span>Who can change the schedule</span><b class="dzc dzc-k">You, office</b></p></div>'
          # match
          '<div class="dpz-m"><div class="dpz-c dpz-job"><div class="dpz-ct"><i class="sq sq-r"></i>New job</div><h4>Install, two people</h4>'
          '<p class="tags"><i>Ladder</i><i>Two people</i><i>East side</i></p></div>'
          '<div class="dpz-ln"><span>Matched by skill</span></div>'
          '<div class="dpz-c dpz-crew"><div class="dpz-ct"><i class="sq sq-b"></i>Crew one</div><h4>Free at 11:15</h4>'
          '<p class="tags tags-on"><i>Ladder</i><i>Two people</i><i>East side</i></p></div></div>'
          # phone
          '<div class="dpz-ph"><div class="dpz-pt"><b>Crew one</b><span>Thursday</span></div>'
          '<div class="dpz-nt"><i></i><div><b>New job at 11:15</b><span>Install, 2 Oak Way</span></div></div>'
          '<div class="dpz-j jt-repair"><b>8:00</b><p>Jordan P.<span>Repair</span></p></div>'
          '<div class="dpz-j jt-install dpz-new"><b>11:15</b><p>Patel<span>Install</span></p><em>New</em></div>'
          '<div class="dpz-j jt-urgent"><b>1:30</b><p>Leak call<span>Urgent</span></p></div>'
          '<div class="dpz-j jt-service"><b>3:30</b><p>Rivera<span>Service</span></p></div></div>'
          '</div>'
          # summary
          '<div class="dpz-s"><div class="dpz-st"><i class="sq sq-g"></i>5:30 PM &middot; the day, summed up</div>'
          '<div class="dpz-n"><p><span>[Jobs done]</span><b class="dz-g">7<small>/8</small></b></p><p><span>[Moved]</span><b class="dz-b">2</b></p><p><span>[Rebooked]</span><b class="dz-r">1</b></p><p><span>[Miles]</span><b>85</b></p></div>'
          '<div class="dpz-bars"><p><em>Crew one</em><i style="--w:86" class="dzb1"></i><u>6.9 h</u></p><p><em>Crew two</em><i style="--w:74" class="dzb2"></i><u>5.9 h</u></p><p><em>Crew three</em><i style="--w:68" class="dzb3"></i><u>5.4 h</u></p></div></div>'
          '</div>'
          '<div class="dpz-k"><p><b>Your rules</b>Five settings. You choose every one.</p><p><b>Matched by skill</b>A job only goes to a crew that can do it.</p>'
          '<p><b>On every phone</b>Each crew sees its own day. No group text, no call.</p><p><b>Summed up</b>What got done and what moved, in one message at 5:30.</p></div>'
          '<p class="dpg-x">Example business. Sample data.</p></div></section>')
DISPATCH = DPHERO + DPSTATE + DPMAP + DPSWEEP + DPBLACK + DPGRID + DPSIT + DPQ + CL


# ---- /job-updates rebuilt: self-playing customer thread, one-tap split, progress-bar transition, afternoon two ways ----
p = BY['job-updates']
_JM = [('o', 'Booked: Thursday, 1 to 3 PM. Alex will be with you.', 'Mon 10:02 AM'),
       ('o', 'Alex is on the way. Arriving about 2:10 PM.', 'Thu 1:48 PM'),
       ('o', 'Running about 15 minutes behind. New arrival 2:25 PM.', 'Thu 2:02 PM'),
       ('c', 'No problem, thanks for the heads-up', 'Thu 2:03 PM'),
       ('o', 'Work has started. Should be done around 4 PM.', 'Thu 2:31 PM'),
       ('o', 'All done. Photos of the finished work below.', 'Thu 3:54 PM')]
_JO = [('Mon 10:02 AM', 'Booking confirmed', 'Sent automatically', 'jo1'), ('Thu 1:48 PM', 'On the way, arriving 2:10', 'Sent when Alex tapped', 'jo2'),
       ('Thu 2:02 PM', 'Running late, new time 2:25', 'Sent when the job before ran over', 'jo3'), ('Thu 2:31 PM', 'Work started', 'Logged on arrival', 'jo5'),
       ('Thu 3:54 PM', 'Done, two photos sent', 'Invoice drafted', 'jo6')]
JUHERO = ('<section class="juh"><div class="w juh-t"><p class="fu-lab">Job updates</p><h1>%s</h1><p class="sub">%s</p><div class="cta">%s%s</div></div>'
          '<div class="w juh-p"><div class="juh-row">'
          '<div class="juh-col juh-a"><p class="juh-cap">Alex&rsquo;s phone</p><div class="juh-tp"><p class="juh-tpt">Next job</p><div class="juh-tj"><b>Kim A.</b><span>Thu 2:10 PM</span><span>14 Elm Ct</span></div>'
          '<div class="juh-btn jbo">On my way<em>Sent</em></div><div class="juh-btn jbd">Done<em>Sent</em></div><p class="juh-tn">Two taps. Nothing to type.</p></div></div>'
          '<i class="juh-wire jw1"><u></u></i>'
          '<div class="juh-col juh-c"><p class="juh-cap">Kim&rsquo;s phone</p><div class="juh-trk"><i class="juh-fill"></i>%s</div>'
          '<div class="juh-ph"><div class="juh-top"><span>Cinder Revenue</span><em>Text message</em></div><div class="juh-th">%s<div class="juh-pics jux6"><i></i><i></i></div></div></div></div>'
          '<i class="juh-wire jw2"><u></u></i>'
          '<div class="juh-col juh-o"><p class="juh-cap">Your office</p><div class="juh-ow"><div class="juh-obar">@@MARK@@<b>Cinder Revenue</b><span>Kim A. &middot; updates</span></div>'
          '<div class="juh-ol">%s</div><div class="juh-os"><div><span>Texts your office typed</span><b>0</b></div><div><span>Calls from Kim</span><b>0</b></div></div></div></div>'
          '</div><p class="juh-x">Example business. Sample data.</p></div></section>'
          % (ap(p['h1']), ap(p['lede']), BOOK, AUDITLINK,
             ''.join('<span class="jt%d" style="--x:%d"><i></i>%s</span>' % (k, k, t) for k, t in enumerate(('Booked', 'On the way', 'Started', 'Done'))),
             ''.join('<div class="jux jux%d %s"><p>%s</p><span>%s</span></div>' % (k + 1, c, ap(t), when) for k, (c, t, when) in enumerate(_JM)),
             ''.join('<div class="juh-oi %s"><span>%s</span><b>%s</b><em>%s</em></div>' % (c, t, ap(x), ap(y)) for t, x, y, c in _JO)))
JUHERO = JUHERO.replace('@@MARK@@', H.mark)
_juw = ap(p['line']).split()
JUSTATE = ('<section class="dpst jus"><div class="w dpst-i" data-in=".1" style="--n:%d"><p class="fu-lab">The problem</p><h2>%s</h2><p class="dpst-s">%s</p></div></section>'
           % (len(_juw), ' '.join('<span style="--k:%d">%s</span>' % (k, w) for k, w in enumerate(_juw)), ap(X['job-updates'][0][1])))
_JT = [('On my way', 'One tap when the crew leaves.', 'The customer gets a text with a real arrival time, worked out from where they are.'),
       ('Running late', 'Nobody taps anything.', 'If the job before runs over, the next customer hears about it before they start to wonder.'),
       ('Started', 'Logged when the crew arrives.', 'The customer knows work has begun and roughly when it will finish.'),
       ('Done', 'One tap when the work is finished.', 'A done message goes out, with photos if the crew took them, and the job is closed for invoicing.')]
_JISO = '<svg viewBox="135 95 730 450" aria-hidden="true"><path class="ig" d="M500.0 120.0 L853.3 324.0 L500.0 528.0 L146.7 324.0 Z"/><path class="is" d="M500.0 120.0 L146.7 324.0"/><path class="is" d="M500.0 120.0 L853.3 324.0"/><path class="is" d="M588.3 171.0 L235.0 375.0"/><path class="is" d="M411.7 171.0 L765.0 375.0"/><path class="is" d="M676.7 222.0 L323.3 426.0"/><path class="is" d="M323.3 222.0 L676.7 426.0"/><path class="is" d="M765.0 273.0 L411.7 477.0"/><path class="is" d="M235.0 273.0 L588.3 477.0"/><path class="is" d="M853.3 324.0 L500.0 528.0"/><path class="is" d="M146.7 324.0 L500.0 528.0"/><path class="ib l" d="M473.5 131.9 L500.0 147.2 L500.0 167.6 L473.5 152.3 Z"/><path class="ib r" d="M526.5 131.9 L500.0 147.2 L500.0 167.6 L526.5 152.3 Z"/><path class="ib t" d="M500.0 116.6 L526.5 131.9 L500.0 147.2 L473.5 131.9 Z"/><path class="ib l" d="M505.9 155.7 L532.4 171.0 L532.4 186.3 L505.9 171.0 Z"/><path class="ib r" d="M558.9 155.7 L532.4 171.0 L532.4 186.3 L558.9 171.0 Z"/><path class="ib t" d="M532.4 140.4 L558.9 155.7 L532.4 171.0 L505.9 155.7 Z"/><path class="ib l" d="M441.1 155.7 L467.6 171.0 L467.6 186.3 L441.1 171.0 Z"/><path class="ib r" d="M494.1 155.7 L467.6 171.0 L467.6 186.3 L494.1 171.0 Z"/><path class="ib t" d="M467.6 140.4 L494.1 155.7 L467.6 171.0 L441.1 155.7 Z"/><path class="ib l" d="M473.5 174.4 L500.0 189.7 L500.0 205.0 L473.5 189.7 Z"/><path class="ib r" d="M526.5 174.4 L500.0 189.7 L500.0 205.0 L526.5 189.7 Z"/><path class="ib t" d="M500.0 159.1 L526.5 174.4 L500.0 189.7 L473.5 174.4 Z"/><path class="ib l" d="M561.8 182.9 L588.3 198.2 L588.3 218.6 L561.8 203.3 Z"/><path class="ib r" d="M614.8 182.9 L588.3 198.2 L588.3 218.6 L614.8 203.3 Z"/><path class="ib t" d="M588.3 167.6 L614.8 182.9 L588.3 198.2 L561.8 182.9 Z"/><path class="ib l" d="M417.6 206.7 L444.1 222.0 L444.1 237.3 L417.6 222.0 Z"/><path class="ib r" d="M470.6 206.7 L444.1 222.0 L444.1 237.3 L470.6 222.0 Z"/><path class="ib t" d="M444.1 191.4 L470.6 206.7 L444.1 222.0 L417.6 206.7 Z"/><path class="ib l" d="M352.8 206.7 L379.3 222.0 L379.3 237.3 L352.8 222.0 Z"/><path class="ib r" d="M405.8 206.7 L379.3 222.0 L379.3 237.3 L405.8 222.0 Z"/><path class="ib t" d="M379.3 191.4 L405.8 206.7 L379.3 222.0 L352.8 206.7 Z"/><path class="ib l" d="M594.2 201.6 L620.7 216.9 L620.7 237.3 L594.2 222.0 Z"/><path class="ib r" d="M647.2 201.6 L620.7 216.9 L620.7 237.3 L647.2 222.0 Z"/><path class="ib t" d="M620.7 186.3 L647.2 201.6 L620.7 216.9 L594.2 201.6 Z"/><path class="ib l" d="M529.4 206.7 L555.9 222.0 L555.9 237.3 L529.4 222.0 Z"/><path class="ib r" d="M582.4 206.7 L555.9 222.0 L555.9 237.3 L582.4 222.0 Z"/><path class="ib t" d="M555.9 191.4 L582.4 206.7 L555.9 222.0 L529.4 206.7 Z"/><path class="ib l" d="M385.2 210.1 L411.7 225.4 L411.7 256.0 L385.2 240.7 Z"/><path class="ib r" d="M438.2 210.1 L411.7 225.4 L411.7 256.0 L438.2 240.7 Z"/><path class="ib t" d="M411.7 194.8 L438.2 210.1 L411.7 225.4 L385.2 210.1 Z"/><path class="ib l" d="M561.8 220.3 L588.3 235.6 L588.3 256.0 L561.8 240.7 Z"/><path class="ib r" d="M614.8 220.3 L588.3 235.6 L588.3 256.0 L614.8 240.7 Z"/><path class="ib t" d="M588.3 205.0 L614.8 220.3 L588.3 235.6 L561.8 220.3 Z"/><path class="ib l" d="M296.8 239.0 L323.3 254.3 L323.3 269.6 L296.8 254.3 Z"/><path class="ib r" d="M349.8 239.0 L323.3 254.3 L323.3 269.6 L349.8 254.3 Z"/><path class="ib t" d="M323.3 223.7 L349.8 239.0 L323.3 254.3 L296.8 239.0 Z"/><path class="ib l" d="M473.5 223.7 L500.0 239.0 L500.0 269.6 L473.5 254.3 Z"/><path class="ib r" d="M526.5 223.7 L500.0 239.0 L500.0 269.6 L526.5 254.3 Z"/><path class="ib t" d="M500.0 208.4 L526.5 223.7 L500.0 239.0 L473.5 223.7 Z"/><path class="ib l" d="M650.2 223.7 L676.7 239.0 L676.7 269.6 L650.2 254.3 Z"/><path class="ib r" d="M703.2 223.7 L676.7 239.0 L676.7 269.6 L703.2 254.3 Z"/><path class="ib t" d="M676.7 208.4 L703.2 223.7 L676.7 239.0 L650.2 223.7 Z"/><path class="ib l" d="M264.4 257.7 L290.9 273.0 L290.9 288.3 L264.4 273.0 Z"/><path class="ib r" d="M317.4 257.7 L290.9 273.0 L290.9 288.3 L317.4 273.0 Z"/><path class="ib t" d="M290.9 242.4 L317.4 257.7 L290.9 273.0 L264.4 257.7 Z"/><path class="ib l" d="M441.1 242.4 L467.6 257.7 L467.6 288.3 L441.1 273.0 Z"/><path class="ib r" d="M494.1 242.4 L467.6 257.7 L467.6 288.3 L494.1 273.0 Z"/><path class="ib t" d="M467.6 227.1 L494.1 242.4 L467.6 257.7 L441.1 242.4 Z"/><path class="ib l" d="M682.6 257.7 L709.1 273.0 L709.1 288.3 L682.6 273.0 Z"/><path class="ib r" d="M735.6 257.7 L709.1 273.0 L709.1 288.3 L735.6 273.0 Z"/><path class="ib t" d="M709.1 242.4 L735.6 257.7 L709.1 273.0 L682.6 257.7 Z"/><path class="ib l" d="M296.8 261.1 L323.3 276.4 L323.3 307.0 L296.8 291.7 Z"/><path class="ib r" d="M349.8 261.1 L323.3 276.4 L323.3 307.0 L349.8 291.7 Z"/><path class="ib t" d="M323.3 245.8 L349.8 261.1 L323.3 276.4 L296.8 261.1 Z"/><path class="ib l" d="M473.5 271.3 L500.0 286.6 L500.0 307.0 L473.5 291.7 Z"/><path class="ib r" d="M526.5 271.3 L500.0 286.6 L500.0 307.0 L526.5 291.7 Z"/><path class="ib t" d="M500.0 256.0 L526.5 271.3 L500.0 286.6 L473.5 271.3 Z"/><path class="ib l" d="M650.2 266.2 L676.7 281.5 L676.7 307.0 L650.2 291.7 Z"/><path class="ib r" d="M703.2 266.2 L676.7 281.5 L676.7 307.0 L703.2 291.7 Z"/><path class="ib t" d="M676.7 250.9 L703.2 266.2 L676.7 281.5 L650.2 266.2 Z"/><path class="ib l" d="M561.8 279.8 L588.3 295.1 L588.3 320.6 L561.8 305.3 Z"/><path class="ib r" d="M614.8 279.8 L588.3 295.1 L588.3 320.6 L614.8 305.3 Z"/><path class="ib t" d="M588.3 264.5 L614.8 279.8 L588.3 295.1 L561.8 279.8 Z"/><path class="ib l" d="M240.9 303.6 L267.4 318.9 L267.4 339.3 L240.9 324.0 Z"/><path class="ib r" d="M293.9 303.6 L267.4 318.9 L267.4 339.3 L293.9 324.0 Z"/><path class="ib t" d="M267.4 288.3 L293.9 303.6 L267.4 318.9 L240.9 303.6 Z"/><path class="ib l" d="M176.1 303.6 L202.6 318.9 L202.6 339.3 L176.1 324.0 Z"/><path class="ib r" d="M229.1 303.6 L202.6 318.9 L202.6 339.3 L229.1 324.0 Z"/><path class="ib t" d="M202.6 288.3 L229.1 303.6 L202.6 318.9 L176.1 303.6 Z"/><path class="ib l" d="M417.6 303.6 L444.1 318.9 L444.1 339.3 L417.6 324.0 Z"/><path class="ib r" d="M470.6 303.6 L444.1 318.9 L444.1 339.3 L470.6 324.0 Z"/><path class="ib t" d="M444.1 288.3 L470.6 303.6 L444.1 318.9 L417.6 303.6 Z"/><path class="ib l" d="M352.8 298.5 L379.3 313.8 L379.3 339.3 L352.8 324.0 Z"/><path class="ib r" d="M405.8 298.5 L379.3 313.8 L379.3 339.3 L405.8 324.0 Z"/><path class="ib t" d="M379.3 283.2 L405.8 298.5 L379.3 313.8 L352.8 298.5 Z"/><path class="ib l" d="M594.2 293.4 L620.7 308.7 L620.7 339.3 L594.2 324.0 Z"/><path class="ib r" d="M647.2 293.4 L620.7 308.7 L620.7 339.3 L647.2 324.0 Z"/><path class="ib t" d="M620.7 278.1 L647.2 293.4 L620.7 308.7 L594.2 293.4 Z"/><path class="ib l" d="M529.4 308.7 L555.9 324.0 L555.9 339.3 L529.4 324.0 Z"/><path class="ib r" d="M582.4 308.7 L555.9 324.0 L555.9 339.3 L582.4 324.0 Z"/><path class="ib t" d="M555.9 293.4 L582.4 308.7 L555.9 324.0 L529.4 308.7 Z"/><path class="ib l" d="M770.9 303.6 L797.4 318.9 L797.4 339.3 L770.9 324.0 Z"/><path class="ib r" d="M823.9 303.6 L797.4 318.9 L797.4 339.3 L823.9 324.0 Z"/><path class="ib t" d="M797.4 288.3 L823.9 303.6 L797.4 318.9 L770.9 303.6 Z"/><path class="ib l" d="M208.5 317.2 L235.0 332.5 L235.0 358.0 L208.5 342.7 Z"/><path class="ib r" d="M261.5 317.2 L235.0 332.5 L235.0 358.0 L261.5 342.7 Z"/><path class="ib t" d="M235.0 301.9 L261.5 317.2 L235.0 332.5 L208.5 317.2 Z"/><path class="ib l" d="M385.2 317.2 L411.7 332.5 L411.7 358.0 L385.2 342.7 Z"/><path class="ib r" d="M438.2 317.2 L411.7 332.5 L411.7 358.0 L438.2 342.7 Z"/><path class="ib t" d="M411.7 301.9 L438.2 317.2 L411.7 332.5 L385.2 317.2 Z"/><path class="ib l" d="M738.5 312.1 L765.0 327.4 L765.0 358.0 L738.5 342.7 Z"/><path class="ib r" d="M791.5 312.1 L765.0 327.4 L765.0 358.0 L791.5 342.7 Z"/><path class="ib t" d="M765.0 296.8 L791.5 312.1 L765.0 327.4 L738.5 312.1 Z"/><path class="ib l" d="M296.8 330.8 L323.3 346.1 L323.3 371.6 L296.8 356.3 Z"/><path class="ib r" d="M349.8 330.8 L323.3 346.1 L323.3 371.6 L349.8 356.3 Z"/><path class="ib t" d="M323.3 315.5 L349.8 330.8 L323.3 346.1 L296.8 330.8 Z"/><path class="ib l" d="M473.5 341.0 L500.0 356.3 L500.0 371.6 L473.5 356.3 Z"/><path class="ib r" d="M526.5 341.0 L500.0 356.3 L500.0 371.6 L526.5 356.3 Z"/><path class="ib t" d="M500.0 325.7 L526.5 341.0 L500.0 356.3 L473.5 341.0 Z"/><path class="ib l" d="M650.2 330.8 L676.7 346.1 L676.7 371.6 L650.2 356.3 Z"/><path class="ib r" d="M703.2 330.8 L676.7 346.1 L676.7 371.6 L703.2 356.3 Z"/><path class="ib t" d="M676.7 315.5 L703.2 330.8 L676.7 346.1 L650.2 330.8 Z"/><path class="ib l" d="M329.2 359.7 L355.7 375.0 L355.7 390.3 L329.2 375.0 Z"/><path class="ib r" d="M382.2 359.7 L355.7 375.0 L355.7 390.3 L382.2 375.0 Z"/><path class="ib t" d="M355.7 344.4 L382.2 359.7 L355.7 375.0 L329.2 359.7 Z"/><path class="ib l" d="M264.4 344.4 L290.9 359.7 L290.9 390.3 L264.4 375.0 Z"/><path class="ib r" d="M317.4 344.4 L290.9 359.7 L290.9 390.3 L317.4 375.0 Z"/><path class="ib t" d="M290.9 329.1 L317.4 344.4 L290.9 359.7 L264.4 344.4 Z"/><path class="ib l" d="M505.9 349.5 L532.4 364.8 L532.4 390.3 L505.9 375.0 Z"/><path class="ib r" d="M558.9 349.5 L532.4 364.8 L532.4 390.3 L558.9 375.0 Z"/><path class="ib t" d="M532.4 334.2 L558.9 349.5 L532.4 364.8 L505.9 349.5 Z"/><path class="ib l" d="M441.1 344.4 L467.6 359.7 L467.6 390.3 L441.1 375.0 Z"/><path class="ib r" d="M494.1 344.4 L467.6 359.7 L467.6 390.3 L494.1 375.0 Z"/><path class="ib t" d="M467.6 329.1 L494.1 344.4 L467.6 359.7 L441.1 344.4 Z"/><path class="ib l" d="M296.8 368.2 L323.3 383.5 L323.3 409.0 L296.8 393.7 Z"/><path class="ib r" d="M349.8 368.2 L323.3 383.5 L323.3 409.0 L349.8 393.7 Z"/><path class="ib t" d="M323.3 352.9 L349.8 368.2 L323.3 383.5 L296.8 368.2 Z"/><path class="ib l" d="M473.5 363.1 L500.0 378.4 L500.0 409.0 L473.5 393.7 Z"/><path class="ib r" d="M526.5 363.1 L500.0 378.4 L500.0 409.0 L526.5 393.7 Z"/><path class="ib t" d="M500.0 347.8 L526.5 363.1 L500.0 378.4 L473.5 363.1 Z"/><path class="ib l" d="M561.8 376.7 L588.3 392.0 L588.3 422.6 L561.8 407.3 Z"/><path class="ib r" d="M614.8 376.7 L588.3 392.0 L588.3 422.6 L614.8 407.3 Z"/><path class="ib t" d="M588.3 361.4 L614.8 376.7 L588.3 392.0 L561.8 376.7 Z"/><path class="ib l" d="M417.6 395.4 L444.1 410.7 L444.1 441.3 L417.6 426.0 Z"/><path class="ib r" d="M470.6 395.4 L444.1 410.7 L444.1 441.3 L470.6 426.0 Z"/><path class="ib t" d="M444.1 380.1 L470.6 395.4 L444.1 410.7 L417.6 395.4 Z"/><path class="ib l" d="M352.8 410.7 L379.3 426.0 L379.3 441.3 L352.8 426.0 Z"/><path class="ib r" d="M405.8 410.7 L379.3 426.0 L379.3 441.3 L405.8 426.0 Z"/><path class="ib t" d="M379.3 395.4 L405.8 410.7 L379.3 426.0 L352.8 410.7 Z"/><path class="ib l" d="M529.4 395.4 L555.9 410.7 L555.9 441.3 L529.4 426.0 Z"/><path class="ib r" d="M582.4 395.4 L555.9 410.7 L555.9 441.3 L582.4 426.0 Z"/><path class="ib t" d="M555.9 380.1 L582.4 395.4 L555.9 410.7 L529.4 395.4 Z"/><path class="ib l" d="M385.2 424.3 L411.7 439.6 L411.7 460.0 L385.2 444.7 Z"/><path class="ib r" d="M438.2 424.3 L411.7 439.6 L411.7 460.0 L438.2 444.7 Z"/><path class="ib t" d="M411.7 409.0 L438.2 424.3 L411.7 439.6 L385.2 424.3 Z"/><path class="ib l" d="M473.5 437.9 L500.0 453.2 L500.0 473.6 L473.5 458.3 Z"/><path class="ib r" d="M526.5 437.9 L500.0 453.2 L500.0 473.6 L526.5 458.3 Z"/><path class="ib t" d="M500.0 422.6 L526.5 437.9 L500.0 453.2 L473.5 437.9 Z"/><path class="ib l" d="M505.9 456.6 L532.4 471.9 L532.4 492.3 L505.9 477.0 Z"/><path class="ib r" d="M558.9 456.6 L532.4 471.9 L532.4 492.3 L558.9 477.0 Z"/><path class="ib t" d="M532.4 441.3 L558.9 456.6 L532.4 471.9 L505.9 456.6 Z"/><path class="ib l" d="M441.1 456.6 L467.6 471.9 L467.6 492.3 L441.1 477.0 Z"/><path class="ib r" d="M494.1 456.6 L467.6 471.9 L467.6 492.3 L494.1 477.0 Z"/><path class="ib t" d="M467.6 441.3 L494.1 456.6 L467.6 471.9 L441.1 456.6 Z"/><path class="ib l" d="M473.5 480.4 L500.0 495.7 L500.0 511.0 L473.5 495.7 Z"/><path class="ib r" d="M526.5 480.4 L500.0 495.7 L500.0 511.0 L526.5 495.7 Z"/><path class="ib t" d="M500.0 465.1 L526.5 480.4 L500.0 495.7 L473.5 480.4 Z"/><path class="ih l" d="M706.1 298.5 L732.6 313.8 L732.6 339.3 L706.1 324.0 Z"/><path class="ih r" d="M759.1 298.5 L732.6 313.8 L732.6 339.3 L759.1 324.0 Z"/><path class="ih t" d="M732.6 283.2 L759.1 298.5 L732.6 313.8 L706.1 298.5 Z"/><path class="id l" d="M208.5 290.0 L235.0 305.3 L235.0 320.6 L208.5 305.3 Z"/><path class="id r" d="M261.5 290.0 L235.0 305.3 L235.0 320.6 L261.5 305.3 Z"/><path class="id t" d="M235.0 274.7 L261.5 290.0 L235.0 305.3 L208.5 290.0 Z"/><path class="irt" d="M276.2 296.8 L323.3 324.0 L411.7 273.0 L500.0 324.0 L588.3 273.0 L676.7 324.0 L704.6 307.9"/><path class="ird" d="M276.2 296.8 L323.3 324.0 L411.7 273.0 L500.0 324.0 L588.3 273.0 L676.7 324.0 L704.6 307.9" pathLength="1"/><g class="ivn"><path d="M-15 0 L0 -8.5 L15 0 L0 8.5 Z"/><path class="ivt" d="M-15 0 L0 8.5 L15 0 L15 5 L0 13.5 L-15 5 Z"/></g></svg>'
_JC = [('jc1', 13.7, 30.9, 'Thu 1:48 PM', 'Alex is on the way. Arriving about 2:10.'), ('jc2', 56.1, 33.2, 'Thu 2:02 PM', 'Running about 15 minutes behind. New arrival 2:25.'),
       ('jc3', 75.9, 31.2, 'Thu 2:31 PM', 'Alex has arrived. Work has started.'), ('jc4', 75.9, 31.2, 'Thu 3:54 PM', 'All done. Two photos of the finished work.')]
JUTAP = ('<section class="jut"><div class="w jut-i"><div class="jut-h"><p class="fu-lab">One tap</p><h2>Your crew taps twice. The customer hears four times.</h2></div>'
         '<div class="jut-sp" data-sp="all"><div class="jut-st"><div class="jut-scene"><div class="jut-top"><b>Alex &rarr; Kim A.</b><span>Thursday</span><em>Sample data</em></div>'
         '<div class="jut-map">%s%s<span class="jut-lb" style="left:9.7%%;top:46.9%%">Crew</span><span class="jut-lb jut-lh" style="left:86.9%%;top:51.2%%">Kim&rsquo;s house</span></div>'
         '<div class="jut-ft"><div><span>Kim sees</span><b class="jut-eta">Arriving in 20 min</b></div><div class="jut-bt"><i class="jb1">On my way</i><i class="jb2">Done</i></div></div></div></div>'
         '<div class="jut-tx">%s</div></div></div>'
         '<script>(function(){var sp=document.querySelector(".jut-sp"),pa=document.querySelector(".ird"),v=document.querySelector(".ivn"),e=document.querySelector(".jut-eta");if(!sp||!pa||!v||!e)return;var L=pa.getTotalLength(),last=-1;'
         'function f(){var t=parseFloat(getComputedStyle(sp).getPropertyValue("--p"))||0;t=Math.min(Math.max((t-.04)*1.45,0),1);if(t!==last){last=t;var q=pa.getPointAtLength(L*t);v.setAttribute("transform","translate("+q.x.toFixed(1)+" "+q.y.toFixed(1)+")");'
         'var m=Math.round(20-20*t);e.textContent=t>=1?"Arrived":"Arriving in "+m+" min"}requestAnimationFrame(f)}requestAnimationFrame(f)})();</script></section>'
         % (_JISO, ''.join('<div class="jut-msg %s" style="left:%.1f%%;top:%.1f%%"><span>%s</span><p>%s</p>%s</div>' % (c, x, y, t, ap(m), '<u><i></i><i></i></u>' if c == 'jc4' else '') for c, x, y, t, m in _JC),
            ''.join('<div class="jut-s"><span>0%d</span><h3>%s</h3><b>%s</b><p>%s</p></div>' % (k + 1, a, b, c) for k, (a, b, c) in enumerate(_JT))))
JUBAR = ('<section class="jub" data-in=".02"><div class="jub-lab">%s</div><i class="jub-bar"></i>'
         '<div class="jub-tx"><div class="w"><h2>%s</h2></div></div></section>'
         % (''.join('<span style="--k:%d"><i></i>%s</span>' % (k, t) for k, t in enumerate(('Booked', 'On the way', 'Started', 'Done'))), ap(X['job-updates'][3])))
def _juline(ev, lab, cls):
    return ('<div class="juk-tl %s"><p>%s</p><div class="juk-ax">%s%s</div></div>'
            % (cls, lab, ''.join('<span style="--x:%.3f">%s</span>' % ((h - 12) / 5, ('12 PM' if h == 12 else '%d PM' % (h - 12))) for h in range(12, 18)),
               ''.join('<div class="juk-ev %s" style="--x:%.3f;--k:%d"><i></i><b>%s</b></div>' % (c, (t - 12) / 5, k, ap(x)) for k, (t, x, c) in enumerate(ev))))
_WO = [(12.05, 'Waiting at home', ''), (13.5, 'Calls: where are you?', 'bad'), (14.6, 'Calls again', 'bad'), (15.2, 'Crew arrives, no warning', ''), (16.9, 'Not sure if it is done', 'bad')]
_WI = [(12.05, 'Told: 1 to 3 PM', 'good'), (13.8, 'On the way, 2:10', 'good'), (14.05, 'Running late, 2:25', 'good'), (14.5, 'Work started', 'good'), (15.9, 'Done, with photos', 'good')]
JUBLACK = ('<section class="juk"><div class="w juk-i"><div class="juk-h"><p class="fu-lab">What changes</p><h2>One customer&rsquo;s afternoon, two ways.</h2>'
           '<p>The same visit, the same 15-minute delay. The only difference is what the customer was told.</p></div>'
           '<div class="juk-d" data-in=".15">%s%s</div>'
           '<div class="juk-n"><div><b>2</b><s>0</s><p>&ldquo;Where are you&rdquo; calls to your office</p></div><div><b data-count="5" data-suf="">5</b><p>Updates the customer got</p></div><div><b>0</b><p>Texts anyone in your office sent</p></div></div>'
           '<div class="juk-c">%s</div><p class="juk-x">Example business. Sample data.</p></div></section>'
           % (_juline(_WO, 'Without updates', 'wo'), _juline(_WI, 'With updates', 'wi'), ''.join('<div><s>%s</s><b>%s</b></div>' % (ap(a), ap(b)) for a, b in p['cmp'])))
_JG = [('On the way', 'Alex is on the way. Arriving about 2:10 PM.', 'Sent when the crew taps'),
       ('Running late', 'Running about 15 minutes behind. New arrival 2:25 PM.', 'Sent when the job before runs over'),
       ('Part ordered', 'The part is ordered and due Tuesday. We will be back Wednesday morning.', 'Sent when a return visit is booked'),
       ('Weather delay', 'Rain is forecast Thursday. Can we move you to Friday, 9 AM?', 'Sent when outdoor work moves'),
       ('Started', 'Work has started. Should be done around 4 PM.', 'Sent when the crew arrives'),
       ('Done', 'All done. Photos of the finished work below.', 'Sent when the crew taps done')]
JUGRID = ('<section class="jug"><div class="w jug-i"><div class="jug-h"><p class="fu-lab">Every message</p><h2>Six messages. Each one sent at the right moment.</h2><p>Written in your words. You approve every one before it goes live.</p></div>'
          '<div class="jug-g">%s</div><p class="jug-x">Example messages. Your wording replaces these.</p></div></section>'
          % ''.join('<div class="jug-c"><div class="jug-v"><div class="jug-b%s"><p>%s</p></div>%s</div><h3>%s</h3><p>%s</p></div>'
                    % (' jdn' if k == 5 else '', ap(m), '<div class="jug-pics"><i></i><i></i></div>' if k == 5 else '', ap(t), ap(w)) for k, (t, m, w) in enumerate(_JG)))
JUQ = ('<section class="rmq juq"><div class="w rmq-g"><div class="rmq-t"><h2>Questions.</h2><p>Short answers.</p></div><div class="rmq-l">%s</div></div></section>'
       % ''.join('<details%s><summary><span>0%d</span>%s<i></i></summary><p>%s</p></details>' % (' open' if k == 0 else '', k + 1, ap(q), ap(a)) for k, (q, a) in enumerate(p['faq'])))
JOB_UPDATES = JUHERO + JUSTATE + JUTAP + JUBAR + JUBLACK + JUGRID + JUQ + CL


# ---- Job updates, full pass: every section drawn for this page; shared kit folded in ----
_JCAP = CAP['job-updates']
_jsg = ''.join('<li><i></i>%s</li>' % ap(t) for t in X['job-updates'][1])
JUSTATE = ('<section class="dpst jus"><div class="w dpst-i" data-in=".1" style="--n:%d"><p class="fu-lab">The problem</p><h2>%s</h2><p class="dpst-s">%s</p>'
           '<div class="jus-sg"><p>Sound familiar</p><ul>%s</ul></div></div></section>'
           % (len(_juw), ' '.join('<span style="--k:%d">%s</span>' % (k, w) for k, w in enumerate(_juw)), ap(X['job-updates'][0][1]), _jsg))
import math as _jm
def _clk(t, r):
    a = _jm.radians((t % 12) / 12 * 360 - 90); return (300 + r * _jm.cos(a), 300 + r * _jm.sin(a))
_CW = [(13.5, 'Calls: where are you?'), (14.6, 'Calls again'), (16.9, 'Not sure it is done')]
_CI = [(12.08, 'Told: 1 to 3 PM'), (13.8, 'On the way, 2:10'), (14.03, 'Running late, 2:25'), (14.52, 'Work started'), (15.9, 'Done, with photos')]
def _clock():
    o = ['<circle class="ck-o" cx="300" cy="300" r="250"/><circle class="ck-r1" cx="300" cy="300" r="214"/><circle class="ck-r2" cx="300" cy="300" r="160"/>']
    for h in range(12):
        x1, y1 = _clk(h, 238); x2, y2 = _clk(h, 250); o.append('<path class="ck-t" d="M%.1f %.1f L%.1f %.1f"/>' % (x1, y1, x2, y2))
        lx, ly = _clk(h, 274); o.append('<text class="ck-h" x="%.1f" y="%.1f">%d</text>' % (lx, ly + 4, 12 if h == 0 else h))
    for m in range(60):
        if m % 5:
            x1, y1 = _clk(m / 5, 244); x2, y2 = _clk(m / 5, 250); o.append('<path class="ck-m" d="M%.1f %.1f L%.1f %.1f"/>' % (x1, y1, x2, y2))
    a0, a1 = _clk(13, 187), _clk(15, 187)
    o.append('<path class="ck-win" d="M%.1f %.1f A187 187 0 0 1 %.1f %.1f"/>' % (a0[0], a0[1], a1[0], a1[1]))
    w0, w1 = _clk(12, 160), _clk(16, 160)
    o.append('<path class="ck-arc" pathLength="1" d="M%.1f %.1f A160 160 0 0 1 %.1f %.1f"/>' % (w0[0], w0[1], w1[0], w1[1]))
    for k, (t, lab) in enumerate(_CW):
        x, y = _clk(t, 214); o.append('<rect class="ck-bad" style="--k:%d" x="%.1f" y="%.1f" width="14" height="14"/>' % (k, x - 7, y - 7))
    for k, (t, lab) in enumerate(_CI):
        x, y = _clk(t, 160); o.append('<rect class="ck-good" style="--k:%d" x="%.1f" y="%.1f" width="13" height="13"/>' % (k, x - 6.5, y - 6.5))
    return '<svg viewBox="0 0 600 600" aria-hidden="true">%s</svg>' % ''.join(o)
_JST = [('jwo', 13.5, 'Kim calls the office.', 'She took the afternoon off. Nobody has said when anyone is coming, so someone in your office stops what they are doing to find out.', ''),
        ('jwo', 14.6, 'She calls again.', 'The crew is running late and nobody told her. She is annoyed before the work has even started.', ''),
        ('jwo', 16.9, 'Nobody says it is done.', 'The crew packs up and leaves. Kim is not sure the job is finished, or what was done. A good job turns into a three-star review.', ''),
        ('jrw', 12.0, 'Same afternoon. This time she is told.', 'Rewind to noon. The same visit, the same 15-minute delay. The only difference is what Kim hears.', ''),
        ('jwi', 12.08, 'She knows the window.', 'A confirmation with the time and who is coming.', 'Thursday, 1 to 3 PM. Alex will be with you.'),
        ('jwi', 13.8, 'She knows he is coming.', 'Alex taps once when he leaves. Kim gets a real arrival time.', 'Alex is on the way. Arriving about 2:10.'),
        ('jwi', 14.03, 'She hears about the delay first.', 'The job before runs over. Nobody taps anything. Kim is told before she starts to wonder.', 'Running about 15 minutes behind. New arrival 2:25.'),
        ('jwi', 14.52, 'She knows work has started.', 'Logged when the crew arrives, with a rough finish time.', 'Work has started. Should be done around 4 PM.'),
        ('jwi', 15.9, 'She sees it is done.', 'Alex taps done. Photos go out and the job is closed for invoicing.', 'All done. Photos of the finished work below.')]
def _tlab(t):
    h = int(t); m = round((t % 1) * 60)
    return '%d:%02d PM' % (h - 12 if h > 12 else 12, m)
_JTAG = ['CALL', 'CALL', 'NO WORD', '', 'TOLD', 'ON THE WAY', 'LATE, 2:25', 'STARTED', 'DONE']
def _clock2():
    o = ['<circle class="cz-d1" cx="300" cy="300" r="250"/><circle class="cz-d2" cx="300" cy="300" r="214"/><circle class="cz-l" cx="300" cy="300" r="160"/><circle class="cz-d3" cx="300" cy="300" r="96"/>']
    for h in range(12):
        x1, y1 = _clk(h, 242); x2, y2 = _clk(h, 258); o.append('<path class="cz-t" d="M%.1f %.1f L%.1f %.1f"/>' % (x1, y1, x2, y2))
        lx, ly = _clk(h, 280); o.append('<text class="cz-h" x="%.1f" y="%.1f">%02d</text>' % (lx, ly + 4, 12 if h == 0 else h))
    w0, w1 = _clk(12, 160), _clk(16, 160)
    o.append('<path class="cz-arc" pathLength="1" d="M%.1f %.1f A160 160 0 0 1 %.1f %.1f"/>' % (w0[0], w0[1], w1[0], w1[1]))
    o.append('<g class="cz-hand"><path d="M300 300 L300 44"/><rect x="296" y="40" width="8" height="8"/></g>')
    for k, (kind, t, _, _, _) in enumerate(_JST):
        if kind == 'jrw':
            continue
        r = 214 if kind == 'jwo' else 160
        x, y = _clk(t, r)
        lx, ly = _clk(t, r + (-58 if kind == 'jwi' else 0))
        o.append('<g class="cz-n %s" style="--k:%d"><rect x="%.1f" y="%.1f" width="11" height="11"/>' % (kind, k, x - 5.5, y - 5.5))
        # label: placed beside the node, outward for the outer ring, inward for the inner ring
        ang = (t % 12) / 12 * 360
        right = ang < 180
        tx = x + (14 if right else -14) if kind == 'jwo' else x + (-14 if right else 14)
        anchor = ('start' if right else 'end') if kind == 'jwo' else ('end' if right else 'start')
        o.append('<text x="%.1f" y="%.1f" text-anchor="%s"><tspan class="cz-tm">[%s]</tspan> %s</text></g>' % (tx, y + 4, anchor, _tlab(t).replace(' PM', ''), _JTAG[k]))
    return '<svg viewBox="0 0 600 600" aria-hidden="true">%s</svg>' % ''.join(o)
JUBLACK = ('<section class="juc"><div class="w juc-i"><div class="juc-h"><p class="fu-lab">What changes</p><h2>One customer&rsquo;s afternoon, two ways.</h2>'
           '<p>The same visit and the same 15-minute delay. Keep scrolling and watch the afternoon play out twice.</p></div>'
           '<div class="jcs" data-sp="all" style="--n:%d"><div class="jcs-st"><div class="jcs-ck">%s'
           '<div class="jcs-mid"><p><span>[CALLS TO YOUR OFFICE]</span><b class="jcs-calls">0</b></p><p class="jcs-u"><span>[UPDATES KIM GOT]</span><b class="jcs-ups">0</b></p></div></div>'
           '<div class="jcs-now"><span class="jcs-tm">12:00 PM</span><b class="jcs-lb">Thursday afternoon</b></div></div>'
           '<div class="jcs-tx">%s<div class="jcs-s jcs-end"><span class="jcs-tag">[The difference]</span><h3>Two calls became none.</h3><div class="jcs-cmp">%s</div><p class="juc-x">Example business. Sample data.</p></div></div></div></div>'
           '<script>(function(){var g=document.querySelector(".jcs");if(!g)return;var S=%s,N=S.length+1,h=g.querySelector(".cz-hand"),arc=g.querySelector(".cz-arc"),c=g.querySelector(".jcs-calls"),u=g.querySelector(".jcs-ups"),tm=g.querySelector(".jcs-tm"),lb=g.querySelector(".jcs-lb"),last=-2;'
           'function f(){var p=parseFloat(getComputedStyle(g).getPropertyValue("--p"))||0,s=p*N*1.02-.25;g.style.setProperty("--s",s.toFixed(3));var i=Math.max(-1,Math.min(S.length,Math.floor(s+.5)));'
           'if(i!==last){last=i;var st=i>=0&&i<S.length?S[i]:null,t=st?st[1]:(i<0?12:16);if(h)h.style.transform="rotate("+((t%%12)/12*360)+"deg)";'
           'var calls=0,ups=0;for(var k=0;k<=Math.min(i,S.length-1);k++){if(S[k][0]=="jwo")calls++;if(S[k][0]=="jwi")ups++}calls=Math.min(calls,2);if(i>=3)calls=0;c.textContent=("0"+calls).slice(-2);u.textContent=("0"+ups).slice(-2);var ns=g.querySelectorAll(".cz-n,.rz-n,.rz-r");for(var q=0;q<ns.length;q++){ns[q].classList.toggle("cur",+ns[q].style.getPropertyValue("--k")===i)}g.classList.toggle("jcs-on",i>=3);'
           'var lastWi=12;for(var k=0;k<=Math.min(i,S.length-1);k++){if(S[k][0]=="jwi")lastWi=S[k][1]}if(i>=S.length)lastWi=16;if(arc)arc.style.strokeDashoffset=i>=4?(1-(lastWi-12)/4).toFixed(3):1;'
           'tm.textContent=st?st[4]:(i<0?"12:00 PM":"4:00 PM");lb.textContent=st?st[2]:(i<0?"Thursday afternoon":"End of the visit")}requestAnimationFrame(f)}requestAnimationFrame(f)})();</script></section>'
           % (len(_JST) + 1, _clock2(),
              ''.join(('<div class="jcs-s %s" style="--k:%d">%s<span class="jcs-time">%s</span><h3>%s</h3><p>%s</p>%s</div>'
                       % (kind, k, ('<span class="jcs-tag">[Without updates]</span>' if k == 0 else '<span class="jcs-tag">[With updates]</span>' if kind == 'jrw' else ''),
                          ('Rewind' if kind == 'jrw' else _tlab(t)), ap(h3), ap(body), ('<div class="jcs-msg"><p>%s</p>%s</div>' % (ap(msg), '<u><i></i><i></i></u>' if k == 8 else '') if msg else '')))
                      for k, (kind, t, h3, body, msg) in enumerate(_JST)),
              ''.join('<div><s>%s</s><b>%s</b></div>' % (ap(a), ap(b)) for a, b in p['cmp']),
              str([[kind, t, h3, '', ('Rewind' if kind == 'jrw' else _tlab(t))] for kind, t, h3, body, msg in _JST]).replace("'", '"')))
_JDM = {'Running late': 'Running about 15 minutes behind. New arrival 2:25 PM.',
        'A part needs ordering': 'The part is ordered and due Tuesday. We will be back Wednesday at 9 AM.',
        'A multi-day job': 'Day one is done. Tomorrow we start at 8 AM on the second half.',
        "They're not home": 'We are at the door and nobody is home. Reply here to let us in or pick a new time.',
        'A question during the job': 'Alex asks: is it all right to park in the driveway?',
        'Weather delays outdoor work': 'Rain is forecast Thursday. Can we move you to Friday at 9 AM?',
        'A change to the scope': 'We found more to fix than planned. It adds about two hours. Reply YES and we will send the new price.',
        'Finished work': 'All done. Photos of the finished work are below.'}
JUDAY = ('<section class="jud"><div class="w jud-i"><div class="jud-h"><p class="fu-lab">Every situation</p><h2>When the day does not go to plan.</h2>'
         '<p>Eight things that go sideways on a normal week. Each one gets its own message, sent at the moment it happens.</p></div>'
         '<div class="jud-r" data-in=".1"><i class="jud-ln"></i>%s</div><p class="jud-x">Example messages. Your wording replaces these.</p></div></section>'
         % ''.join('<div class="jud-row" style="--k:%d"><div class="jud-a"><span>[%02d]</span><b>%s</b><p>%s</p></div><i class="jud-n"></i><div class="jud-m"><p>%s</p>%s</div></div>'
                   % (k, k + 1, ap(a), ap(b), ap(_JDM.get(a, b)), '<u><i></i><i></i></u>' if a == 'Finished work' else '') for k, (a, b) in enumerate(_JCAP['handles'])))
_JSET = [('Which updates get sent', '<span class="jch on">On the way</span><span class="jch on">Running late</span><span class="jch on">Started</span><span class="jch on">Done</span>'),
         ('What each one says', '<span class="jed">&ldquo;Alex is on the way. Arriving about 2:10.&rdquo;</span>'),
         ('Whether photos are sent', '<i class="tg on"></i>'),
         ('Who sends scope changes', '<span class="jdd">Office approves first</span>'),
         ('Which jobs get daily updates', '<span class="jdd">Jobs longer than a day</span>')]
_JW = pages2.YW['cal']
JUSET = ('<section class="jse"><div class="w jse-i"><div class="jse-h"><p class="fu-lab">You decide</p><h2>You make the calls. It follows them.</h2></div><div class="jse-g">'
         '<div class="jse-win"><div class="jse-bar">@@MARK@@<b>Cinder Revenue</b><span>Settings &middot; job updates</span></div>%s<p class="jse-nt">Change any of these by sending us a text. Most changes are live the same day.</p></div>'
         '<div class="jse-set"><p class="fu-lab">Getting set up</p><div class="jse-path"><i class="jse-pl"></i>'
         '<div><b>[01] The free audit</b><span>Fifteen minutes, one call</span></div><div><b>[02] Built and tested with you</b><span>Before it texts a real customer</span></div><div><b>[03] Live, and watched</b><span>Adjusted over the first weeks</span></div></div>'
         '<div class="jse-two"><div><p>What we need from you</p><ul>%s</ul></div><div><p>What we take care of</p><ul>%s</ul></div></div></div></div></div></section>'
         % (''.join('<div class="jse-row"><span>%s</span><div>%s</div></div>' % (ap(a), b) for a, b in _JSET),
            ''.join('<li>%s</li>' % ap(t) for t in _JW[0]), ''.join('<li>%s</li>' % ap(t) for t in _JW[1]))).replace('@@MARK@@', H.mark)
_JQ1 = [(a, b) for a, b in p['faq'] if 'package' not in a]
_JQ1 += [(a, b) for a, b in _JCAP['faq'] if a.lower() not in {q.lower() for q, _ in _JQ1}]
_JQ2 = _GQ
def _qblock(t, qs, off):
    return '<div class="juq-b"><p class="fu-lab">%s</p>%s</div>' % (t, ''.join('<details><summary><span>%02d</span>%s<i></i></summary><p>%s</p></details>' % (off + k + 1, ap(q), a if '&' in a else ap(a)) for k, (q, a) in enumerate(qs)))
JUQ = ('<section class="juq2"><div class="w juq-i"><h2>Questions.</h2><div class="juq-g">%s%s</div></div></section>' % (_qblock('About job updates', _JQ1, 0), _qblock('Working with us', _JQ2, len(_JQ1))))
JOB_UPDATES = JUHERO + JUSTATE + JUTAP + JUBAR + JUBLACK + JUDAY + JUSET + JUQ + CL

# ---- Job updates round 4: one rich app window up top; afternoon diagram builds ring by ring ----
_JL = [('Kim A.', '2:10 PM', 'Live', 'live'), ('Lee', '3:30 PM', 'On the way', 'blue'), ('Ortiz', '11:00 AM', 'Done', 'purple'), ('Rivera', '9:00 AM', 'Done', 'purple'), ('Chen', '4:15 PM', 'Booked', 'grey')]
JUHERO = ('<section class="dph jh2"><div class="w dph-t"><p class="fu-lab">Job updates</p><h1>%s</h1><p class="sub">%s</p><div class="cta">%s%s</div></div>'
          '<div class="dph-p"><div class="dph-w jh-w"><div class="dph-bar"><i></i><i></i><i></i>@@MARK@@<b>Cinder Revenue</b><span>Job updates &middot; Thursday</span><em>Example business. Sample data.</em></div>'
          '<div class="jh-in"><div class="jh-list"><p class="jh-lt">Today&rsquo;s visits</p>%s</div>'
          '<div class="jh-th"><div class="jh-tt"><b>Kim A.</b><span>14 Elm Ct &middot; Repair with Alex</span></div><div class="juh-th">%s<div class="juh-pics jux6"><i></i><i></i></div></div></div>'
          '<div class="jh-side"><p class="jh-lt">Status</p><div class="juh-trk">%s<i class="juh-fill"></i></div>'
          '<div class="jh-st"><div><span>Texts your office typed</span><b>0</b></div><div><span>Calls from Kim</span><b>0</b></div><div><span>Updates sent for you</span><b class="jh-up">5</b></div></div>'
          '<div class="jh-crew"><i></i><div><b>Alex</b><span>Two taps today. Nothing typed.</span></div></div></div></div></div></div></section>'
          % (ap(p['h1']), ap(p['lede']), BOOK, AUDITLINK,
             ''.join('<div class="jh-li%s"><div><b>%s</b><span>%s</span></div><em class="jc-%s">%s</em></div>' % (' on' if k == 0 else '', a, b, c, t) for k, (a, b, t, c) in enumerate(_JL)),
             ''.join('<div class="jux jux%d %s"><p>%s</p><span>%s</span></div>' % (k + 1, c, ap(t), when) for k, (c, t, when) in enumerate(_JM)),
             ''.join('<span class="jt%d" style="--x:%d"><i></i>%s</span>' % (k, k, t) for k, t in enumerate(('Booked', 'On the way', 'Started', 'Done'))))).replace('@@MARK@@', H.mark)
def _rings():
    o = []
    ks = [k for k, st in enumerate(_JST) if st[0] != 'jrw']
    radii = {k: 122 + i * 18 for i, k in enumerate(ks)}
    o.append('<circle class="rz-c" cx="300" cy="300" r="104"/>')
    for h in range(12):
        x1, y1 = _clk(h, 262); x2, y2 = _clk(h, 272); o.append('<path class="rz-t" d="M%.1f %.1f L%.1f %.1f"/>' % (x1, y1, x2, y2))
        lx, ly = _clk(h, 288); o.append('<text class="rz-h" x="%.1f" y="%.1f">%02d</text>' % (lx, ly + 4, 12 if h == 0 else h))
    for k in ks:
        kind, t, h3, body, msg = _JST[k]; r = radii[k]
        o.append('<circle class="rz-r %s" style="--k:%d" cx="300" cy="300" r="%d" pathLength="1" transform="rotate(-90 300 300)"/>' % (kind, k, r))
        x, y = _clk(t, r)
        lab = _JTAG[k]
        o.append('<g class="rz-n %s" style="--k:%d"><rect x="%.1f" y="%.1f" width="12" height="12"/><text x="%.1f" y="%.1f"><tspan class="rz-tm">[%s]</tspan> %s</text></g>'
                 % (kind, k, x - 6, y - 6, x + 14, y + 4, _tlab(t).replace(' PM', ''), lab))
    return '<svg viewBox="0 0 600 600" aria-hidden="true">%s</svg>' % ''.join(o)
JUBLACK = JUBLACK.replace(_clock2(), _rings()).replace('<div class="jcs-now">', '<!--JCSFIG--><div class="jcs-now">')
_JQ6 = [(a, b) for a, b in p['faq'] if 'package' not in a][:2] + [q for q in CAP['job-updates']['faq'] if q[0] in ('Will this cut calls to the office?', 'Can customers reply?')] + [q for q in _GQ if q[0] in ('What does the audit cost?', 'Who builds it?')]
JUQ = ('<section class="juq2"><div class="w juq-i juq-one"><h2>Questions.</h2><div>%s</div></div></section>' % _qblock('Short answers', _JQ6, 0))
JOB_UPDATES = JUHERO + JUSTATE + JUTAP + JUBAR + JUBLACK + JUDAY + JUSET + JUQ + CL

# ---- Job updates round 5: the afternoon as stacked plates, like the homepage build, with this page's own drawings ----
_JP = [('Booked.', 'Mon 10:02 AM', 'Thursday, 1 to 3 PM. Alex will be with you.'),
       ('On the way.', 'Thu 1:48 PM', 'Alex is on the way. Arriving about 2:10.'),
       ('Running late.', 'Thu 2:02 PM', 'Running about 15 minutes behind. New arrival 2:25.'),
       ('Started.', 'Thu 2:31 PM', 'Work has started. Should be done around 4 PM.'),
       ('Done.', 'Thu 3:54 PM', 'All done. Photos of the finished work below.')]
def _jp_inner(k):
    if k == 0:   # calendar, one day marked
        o = ''.join('<path class="ds" d="M-84 %d H84"/>' % y for y in (-42, 0, 42))
        o += ''.join('<path class="ds" d="M%d -84 V84"/>' % x for x in (-48, -12, 24, 60))
        return o + '<rect class="q" x="-10" y="-38" width="32" height="34"/>'
    if k == 1:   # a route from the crew to the house
        return ('<path class="ds" d="M-70 60 C -20 60, -40 -10, 10 -10 S 50 -60, 70 -64"/><rect class="q" x="-76" y="54" width="12" height="12"/>'
                '<rect x="62" y="-72" width="16" height="16"/>')
    if k == 2:   # a clock with the fifteen minutes marked
        return ('<circle r="62"/><circle class="ds" r="80"/><path d="M0 0 V-46 M0 0 L30 18"/>'
                '<path class="hl" d="M0 -62 A62 62 0 0 1 62 0"/>')
    if k == 3:   # work in progress
        return ''.join('<rect x="-80" y="%d" width="160" height="14"/>' % y for y in (-40, -10, 20)) + '<rect class="q" x="-80" y="-40" width="110" height="14"/><rect class="q" x="-80" y="-10" width="70" height="14"/>'
    return ('<rect x="-62" y="-62" width="56" height="56"/><path class="hl" d="M-50 -34 l12 12 l24 -26"/>'
            '<rect class="ds" x="8" y="-62" width="56" height="42"/><rect class="ds" x="8" y="-12" width="56" height="42"/><rect class="ds" x="-62" y="6" width="56" height="24"/>')
def _jp_stack():
    ys = [430 - k * 64 for k in range(5)]
    guides = ''.join('<path class="gd" d="M%d %d V%d"/>' % (x, ys[-1] - 40, ys[0] + 40) for x in (78, 362))
    plates = ''.join('<g class="jp" style="--i:%d;--y:%d"><rect class="pl" x="-104" y="-104" width="208" height="208"/>%s</g>' % (k, y, _jp_inner(k)) for k, y in enumerate(ys))
    thread = '<path class="jth" d="M220 %d V%d"/>' % (ys[-1] - 20, ys[0] + 20)
    labels = ''.join('<text style="--i:%d" x="376" y="%d"><tspan class="jtm">%s</tspan> %s</text>' % (k, y + 4, t.split(' ', 1)[1], w.rstrip('.').upper()) for k, (y, (w, t, m)) in enumerate(zip(ys, _JP)))
    end = '<g class="jend"><text x="220" y="%d" text-anchor="middle">[CALLS FROM KIM] 00</text></g>' % (ys[-1] - 70)
    return '<svg class="jst-d" viewBox="50 70 470 470" aria-hidden="true">%s%s%s%s%s</svg>' % (guides, thread, plates, labels, end)
JUBLACK = ('<section class="juc jst"><div class="jst-o"><p>Without updates, Kim calls your office twice. With them, she hears five times and never calls.</p></div>'
           '<div class="jst-p" data-sp="all"><div class="w jst-g"><div class="jst-w">%s'
           '<div class="jst-x jst-end"><b>Two calls became none.</b><div class="jst-cmp">%s</div></div></div>'
           '<div class="jst-a"><div>%s<!--JCSFIG--></div></div></div></div><div class="w jst-sp" aria-hidden="true"></div></section>'
           % (''.join('<div class="jst-x"><b>%s<sup>[0%d]</sup></b><span class="jst-t">%s</span><p>%s</p></div>' % (w, k + 1, t, ap(m)) for k, (w, t, m) in enumerate(_JP)),
              ''.join('<div><s>%s</s><span>%s</span></div>' % (ap(a), ap(b)) for a, b in p['cmp']), _jp_stack()))
JOB_UPDATES = JUHERO + JUSTATE + JUTAP + JUBAR + JUBLACK + JUDAY + JUSET + JUQ + CL

# ---- Job updates round 6: updates travel down a line to Kim (no plates) ----
def _jdrop():
    o = []
    top, bot = 70, 420
    o.append('<path class="jd-ln" d="M200 %d V%d"/>' % (top + 12, bot - 34))
    o.append('<rect class="jd-crew" x="192" y="%d" width="16" height="16"/><text class="jd-l" x="222" y="%d"><tspan class="jd-m">[CREW]</tspan> ALEX</text>' % (top - 8, top + 4))
    o.append('<circle class="jd-ring" cx="200" cy="%d" r="46"/><circle class="jd-kim" cx="200" cy="%d" r="24"/><text class="jd-l" x="258" y="%d"><tspan class="jd-m">[CUSTOMER]</tspan> KIM A.</text>' % (bot, bot, bot + 4))
    # the call line that never gets used
    o.append('<path class="jd-call" d="M176 %d C 90 %d, 60 250, 60 200"/><rect class="jd-off" x="52" y="186" width="16" height="16"/><text class="jd-l jd-ol" x="40" y="176" text-anchor="middle"><tspan class="jd-m">[YOUR OFFICE]</tspan></text>' % (bot - 10, bot - 10))
    o.append('<text class="jd-cn" x="40" y="226" text-anchor="middle">[CALLS] 00</text>')
    for k, (w, t, m) in enumerate(_JP):
        o.append('<g class="jd-pk" style="--k:%d"><rect x="-7" y="-7" width="14" height="14"/></g>' % k)
        o.append('<g class="jd-in" style="--k:%d"><rect x="150" y="%d" width="9" height="9"/><text x="168" y="%d"><tspan class="jd-m">[%s]</tspan> %s</text></g>' % (k, 488 + k * 24, 497 + k * 24, t.split(' ', 1)[1], w.rstrip('.').upper()))
    return '<svg class="jd" viewBox="0 20 400 610" aria-hidden="true">%s</svg>' % ''.join(o)
JUBLACK = ('<section class="juc jdp"><div class="w jdp-i"><div class="jdp-h"><p class="fu-lab">What changes</p><h2>Without updates, Kim calls twice. With them, she never has to.</h2></div>'
           '<div class="jdp-g" data-sp="all"><div class="jdp-w">%s<div class="jdp-x jdp-end"><span class="jdp-t">The difference</span><h3>Two calls became none.</h3><div class="jdp-cmp">%s</div></div></div>'
           '<div class="jdp-a"><div>%s<!--JCSFIG--></div></div></div></div></section>'
           % (''.join('<div class="jdp-x"><span class="jdp-t">[0%d] %s</span><h3>%s</h3><p>%s</p></div>' % (k + 1, t, w, ap(m)) for k, (w, t, m) in enumerate(_JP)),
              ''.join('<div><s>%s</s><span>%s</span></div>' % (ap(a), ap(b)) for a, b in p['cmp']), _jdrop()))
JOB_UPDATES = JUHERO + JUSTATE + JUTAP + JUBAR + JUBLACK + JUDAY + JUSET + JUQ + CL

# ---- Job updates round 7: a staircase of blocks, one step up per update ----
def _jstair():
    import math
    S = 50; C = math.cos(math.radians(30)); OX, OY = 170, 420
    def P(x, y, z=0): return (OX + (x - y) * C * S, OY + (x + y) * .5 * S - z * S)
    def pt(q): return '%.1f %.1f' % q
    o = []
    for i in range(-1, 3):
        o.append('<path class="js-fl" d="M%s L%s"/>' % (pt(P(i, 1.5)), pt(P(i, -7))))
    for j in [1.5 - n for n in range(0, 9)]:
        o.append('<path class="js-fl" d="M%s L%s"/>' % (pt(P(-1, j)), pt(P(2, j))))
    blocks, tops = [], []
    for k, (w, t, m) in enumerate(_JP):
        x0, y0, h = 0, -k * 1.3, .6 * (k + 1)
        a, b, c, e = P(x0, y0, h), P(x0 + 1, y0, h), P(x0 + 1, y0 + 1, h), P(x0, y0 + 1, h)
        b0, c0, e0 = P(x0 + 1, y0, 0), P(x0 + 1, y0 + 1, 0), P(x0, y0 + 1, 0)
        cls = ' js-last' if k == 4 else ''
        g = ('<path class="js-l" d="M%s L%s L%s L%s Z"/><path class="js-r" d="M%s L%s L%s L%s Z"/><path class="js-t" d="M%s L%s L%s L%s Z"/>'
             % (pt(e), pt(c), pt(c0), pt(e0), pt(b), pt(c), pt(c0), pt(b0), pt(a), pt(b), pt(c), pt(e)))
        g += ''.join('<path class="js-hk" d="M%s L%s"/>' % (pt(P(x0 + .15, y0 + 1, z)), pt(P(x0 + .85, y0 + 1, z))) for z in [n * .6 for n in range(1, k + 1)])
        blocks.append('<g class="js-b%s" style="--k:%d">%s</g>' % (cls, k, g))
        tops.append(P(x0 + .5, y0 + .5, h))
    o += blocks[::-1]
    lx = max(q[0] for q in tops) + 70
    for k, (w, t, m) in enumerate(_JP):
        q = tops[k]
        o.append('<g class="js-lb" style="--k:%d"><circle class="js-dot" cx="%.1f" cy="%.1f" r="2.5"/><path class="js-ld" d="M%.1f %.1f H%.1f"/><text x="%.1f" y="%.1f"><tspan class="js-tm">[%s]</tspan> %s</text></g>'
                 % (k, q[0], q[1], q[0] + 4, q[1], lx - 8, lx, q[1] + 4, t.split(' ', 1)[1], w.rstrip('.').upper()))
    o.append('<path class="js-path" d="M%s"/>' % ' L'.join(pt(q) for q in tops))
    q = tops[-1]
    o.append('<text class="js-end" x="%.1f" y="%.1f">[CALLS FROM KIM] 00</text>' % (lx, q[1] - 34))
    return '<svg class="js" viewBox="20 40 620 440" aria-hidden="true">%s</svg>' % ''.join(o)
JUBLACK = JUBLACK.replace(_jdrop(), _jstair())
JOB_UPDATES = JUHERO + JUSTATE + JUTAP + JUBAR + JUBLACK + JUDAY + JUSET + JUQ + CL

# ---- Job updates round 8: say each thing once ----
# 1. the problem: statement only (the before/after lines live in the dark section)
JUSTATE = re.sub(r'<div class="jus-sg">.*?</ul></div>', '', JUSTATE, flags=re.S)
# 2. one tap: the crew side only; customer messages are shown in the hero
JUTAP = re.sub(r'<div class="jut-msg [^"]*" style="[^"]*"><span>.*?</p>(?:<u><i></i><i></i></u>)?</div>', '', JUTAP, flags=re.S)
# 3. the afternoon: what Kim did not have to do, instead of the same texts again
_JNO = ['She knows the day and the window. Nothing to confirm.',
        'She stops watching the window and gets on with her afternoon.',
        'She knew before 2:10 came and went.',
        'She can plan the rest of her day around 4 PM.',
        'She sees the finished work before she walks outside.']
_JAV = {2: 'No call at 2:15', 4: 'No call at 4:20'}
for _k, (_w, _t, _m) in enumerate(_JP):
    JUBLACK = JUBLACK.replace('<h3>%s</h3><p>%s</p></div>' % (_w, ap(_m)),
                              '<h3>%s</h3><p class="jdp-no">%s</p>%s</div>' % (_w, _JNO[_k], ('<em class="jdp-av">%s</em>' % _JAV[_k]) if _k in _JAV else ''))
# 4. every situation: no repeat of running late or done
_JDAYX = {'Running late': ('The crew is early', 'They are asked first, before anyone turns up.', 'Alex can be there at 1:30 instead of 2:10. Reply YES if that works.'),
          'Finished work': ('The visit is moved', 'The new time goes out the moment the office changes it.', 'Your visit has moved to Friday at 9 AM. Reply here if that does not work.')}
_jdh = [(_JDAYX[a][0], _JDAYX[a][1]) if a in _JDAYX else (a, b) for a, b in _JCAP['handles']]
_jdm = dict(_JDM); _jdm.update({v[0]: v[2] for v in _JDAYX.values()})
JUDAY = ('<section class="jud"><div class="w jud-i"><div class="jud-h"><p class="fu-lab">Every situation</p><h2>When the day does not go to plan.</h2>'
         '<p>Eight things that go sideways on a normal week. Each one gets its own message, sent at the moment it happens.</p></div>'
         '<div class="jud-r" data-in=".1"><i class="jud-ln"></i>%s</div><p class="jud-x">Example messages. Your wording replaces these.</p></div></section>'
         % ''.join('<div class="jud-row" style="--k:%d"><div class="jud-a"><span>[%02d]</span><b>%s</b><p>%s</p></div><i class="jud-n"></i><div class="jud-m"><p>%s</p></div></div>'
                   % (k, k + 1, ap(a), ap(b), ap(_jdm.get(a, b))) for k, (a, b) in enumerate(_jdh)))
JUSET = JUSET.replace('&ldquo;Alex is on the way. Arriving about 2:10.&rdquo;', '&ldquo;Hi Kim, Alex is heading over now.&rdquo;')
# 5. questions: drop the one that restates the page
_JQ6 = [q for q in _JQ6 if q[0] != 'Will this cut calls to the office?']
JUQ = ('<section class="juq2"><div class="w juq-i juq-one"><h2>Questions.</h2><div>%s</div></div></section>' % _qblock('Short answers', _JQ6, 0))
# 6. staircase: every step is drawn as an outline from the start; blocks drop into them
def _jghost(svg):
    import re as _r
    gh = ''.join('<path class="js-gh" d="%s"/>' % d for d in _r.findall(r'<path class="js-[lrt]" d="([^"]+)"/>', svg))
    return svg.replace('<g class="js-b', gh + '<g class="js-b', 1)
JUBLACK = JUBLACK.replace(_jstair(), _jghost(_jstair()))
JOB_UPDATES = JUHERO + JUSTATE + JUTAP + JUBAR + JUBLACK + JUDAY + JUSET + JUQ + CL

PAGES = [
    ('everything', 'Everything we build', 'Every build Cinder makes for service businesses, in eight parts of the business. Each one is made for the business it goes into, and your free audit decides which ones you need.', EVERYTHING),
    ('websites', 'Websites', 'A website built for your business that loads fast on a phone, says what you do, and books the estimate from the page.', WEBSITES),
    ('phone-agent', 'Phone agent', 'A voice assistant answers the calls you cannot, takes the details and books the estimate. It says who it is and hands the call to you when someone asks for a person.', PHONE_AGENT),
    ('website-chat', 'Website chat', 'A chat on your website answers questions from your own information and offers a time for an estimate, including at night.', WEBSITE_CHAT),
    ('social-messages', 'Messages and DMs', 'Messages from Facebook, Instagram and your Google profile land in one inbox and get a reply in seconds.', SOCIAL),
    ('lead-vetting', 'Lead vetting', 'Every new lead is asked your questions first, so good fits are booked and poor fits get a polite no before anyone drives out.', LEAD_VETTING),
    ('after-hours', 'After hours', 'Calls and messages that come in after you close get handled, and nobody gets woken up.', AFTER_HOURS),
    ('booking', 'Booking', 'Serious leads pick a time for their estimate themselves, from times you are actually free, get reminded, and show up.', BOOKING),
    ('reminders', 'Reminders', 'Every appointment gets a confirmation and reminders, and a customer who cannot make it can move it without calling you.', REMINDERS),
    ('dispatch', 'Scheduling and dispatch', 'Jobs are placed on the calendar by who can do them, where they are and how long they take, and the day is rebuilt when something changes.', DISPATCH),
    ('job-updates', 'Job updates', 'Customers are told when the crew is on the way, when the job starts and when it is done, without anyone in your office sending a text.', JOB_UPDATES),
    ('estimates', 'Estimates', 'Measurements, photos and your notes become a draft estimate using your own prices. You check it and send it the same day.', ESTIMATES),
    ('proposals', 'Proposals', 'An approved estimate becomes a clean proposal with scope, photos, options and a way to say yes from a phone.', PROPOSALS),
    ('follow-up', 'Follow-up', 'Quotes and invoices get followed up on a schedule until the customer says yes, no, or paid.', FOLLOW_UP),
    ('invoicing', 'Invoices', 'The invoice is sent when the job is marked done, and polite reminders go out until it is settled.', INVOICING),
    ('bookkeeping', 'Bookkeeping prep', 'Receipts, supplier bills and job costs are read, labelled and filed against the right job, ready for your bookkeeper.', BOOKKEEPING),
    ('reviews', 'Reviews', 'Every finished job gets asked for a review, and your name keeps showing up where people look.', REVIEWS),
    ('review-replies', 'Review replies', 'New reviews get a reply drafted in your voice. Good ones are answered quickly, and a bad one comes to you first.', REVIEW_REPLIES),
    ('win-backs', 'Win-backs', 'Past customers and quotes that went quiet get a message from you at the right moment, written for them.', WIN_BACKS),
    ('maintenance-reminders', 'Service reminders', 'Work that comes around again, such as servicing, sealing, staining or inspections, gets a reminder when it is due.', MAINT),
    ('referrals', 'Referrals', 'After a good job and a good review, the customer is asked if they know someone who needs the same thing.', REFERRALS),
    ('campaigns', 'Email and text campaigns', 'Seasonal offers, openings in the schedule and news go to your own customers by email and text. No ad platform involved.', CAMPAIGNS),
    ('local-search', 'Local search', 'Your Google Business Profile gets regular posts, fresh photos, answered questions and correct details, without you logging in.', LOCAL),
    ('job-photos', 'Job photos to posts', 'The crew takes a photo when the job is done. It becomes a post for your profile, your site and your social pages.', JOB_PHOTOS),
    ('hiring', 'Hiring', 'Applicants are asked your questions, the ones who fit are booked for a call, and everyone gets an answer.', HIRING),
    ('team-assistant', 'Team assistant', 'Your price book, procedures and past jobs become something the crew can ask by text, and get your answer back.', TEAM_ASSISTANT),
    ('field-notes', 'Field notes', 'The crew records a voice note at the job. It comes back as clean notes, a materials list and next steps on the job record.', FIELD_NOTES),
    ('reports', 'Reports', 'One short report each week: leads in, jobs booked, quotes open, money owed and what needs you.', REPORTS),
    ('call-review', 'Call review', 'Calls are transcribed and summarised. The ones where a job was lost, or a customer was unhappy, are flagged for you.', CALL_REVIEW),
    ('custom-agents', 'Custom agents', 'An AI agent built to do one job in your business the way you do it, with your rules and your tools.', CUSTOM_AGENTS),
    ('integrations', 'Integrations', 'Cinder plugs into your calendar, your books and the places your leads come from, so nothing gets copied over by hand.', INTEGRATIONS),
    ('custom-builds', 'Custom builds', 'If your business has a job that eats your week and is not on the list, tell us. If it does not need a person, we can build it.', CUSTOM_BUILDS),
    ('software', 'The app', 'Every lead, estimate, quote and invoice in one place, with what needs you at the top. On your phone or your desk.', SOFTWARE),
    ('who-its-for', 'Who it is for', 'For owner-run service businesses that sell estimates and quotes. It works for any business that quotes jobs.', WHOFOR),
    ('story', 'Our story', 'Why service businesses lose work they already earned, and what we do about it.', STORY),
    ('about', 'About', 'Cinder Revenue Company audits service businesses, then fixes what is costing them jobs. One founder, a few clients at a time.', ABOUT),
    ('questions', 'Questions', 'The questions owners ask before they book a free audit, answered plainly.', QUESTIONS),
    ('whats-new', 'What is new', 'What we have shipped to the app lately. Every client gets every update.', WHATSNEW),
    ('audit', 'Check your site', 'A free check of your website: what a homeowner runs into, what slow replies likely cost you each month, and what to fix first.', CHECKPAGE),
    ('privacy', 'Privacy policy', 'How Cinder Revenue Company collects and uses information through this website.', legal('privacy')),
    ('terms', 'Terms of use', 'The terms that apply to your use of the Cinder Revenue Company website.', legal('terms')),
    ('404', 'Page not found', 'This page does not exist.', NOTFOUND),
    ('day', 'One day, start to finish', 'A scroll through one day at an example business: what gets answered, booked, chased and paid while the owner is on the job.', DAYP),
    ('answering', 'Answering', 'Missed calls and new leads get a text back from your business in seconds, even after hours and while you are on a job.', ANSWERING),
]
if __name__ == '__main__':
    SIDE.pop('websites', None); SIDE.pop('phone-agent', None); SIDE.pop('website-chat', None); SIDE.pop('social-messages', None); SIDE.pop('after-hours', None); SIDE.pop('reminders', None); SIDE.pop('dispatch', None); SIDE.pop('job-updates', None)
    for slug, title, desc, body in PAGES:
        _b = plug(slug, liven(slug, trans(slug, figs(slug, full(slug, flag(slug, body))))))
        _b = re.sub(r'(<section class="pt [^"]*") data-sp', r'\1', _b)
        if slug == 'answering':
            _b = re.sub(r'<section class="sc"[^>]*>.*?</section>', lambda m: _scrows(m.group(0)), _b, count=1, flags=re.S)
            _b = re.sub(r'<section class="pt [^"]*"[^>]*>.*?</section>', '', _b, count=1, flags=re.S)
            _b = _b.replace('<section class="sn"><div class="w sn-i"><b>78%</b>', '<section class="sn"><div class="w sn-i"><b data-count="78" data-suf="%">78%</b>', 1)
            _b = _b.replace('<div class="cd dc">', '<div class="cd dc" data-in>', 1).replace('<div class="anx-l">', '<div class="anx-l" data-in>', 1).replace('<dl>', '<dl data-in>', 1)
            _b = _b.replace('<section class="dy">', '<section class="dy dy-c">', 1)
        if slug == 'reminders':
            _b = re.sub(r'<section class="pt [^"]*"[^>]*>.*?</section>', '', _b, count=1, flags=re.S)   # the circle opening into black is this page's transition
        if slug == 'after-hours':
            _b = re.sub(r'<section class="pt [^"]*"[^>]*>.*?</section>', '', _b, count=1, flags=re.S)   # the sort and the lifting sheet are this page's transition
        if slug == 'social-messages':
            _b = re.sub(r'<section class="pt [^"]*"[^>]*>.*?</section>', '', _b, count=1, flags=re.S)   # the inbox merge is this page's transition
        if slug == 'website-chat':
            _b = re.sub(r'<section class="pt [^"]*"[^>]*>.*?</section>', '', _b, count=1, flags=re.S)   # the day-to-night clock is this page's transition
        if slug == 'phone-agent':
            _b = re.sub(r'<section class="pt [^"]*"[^>]*>.*?</section>', '', _b, count=1, flags=re.S)   # the rings are this page's transition
        if slug in ('dispatch', 'job-updates'):
            _b = re.sub(r'<section class="pt [^"]*"[^>]*>.*?</section>', '', _b, count=1, flags=re.S)   # the playhead sweep is this page's transition
        if slug == 'websites':
            _b = re.sub(r'<section class="pt [^"]*"[^>]*>.*?</section>', '', _b, count=1, flags=re.S)   # the tap is this page's transition
        if slug == 'follow-up':
            _b = _b.replace('<section class="pt ', '<section data-in class="pt pt-fu ', 1).replace('gets chased until it&rsquo;s settled.</h2>', 'gets chased <u>until it&rsquo;s settled.</u></h2>', 1)
            _b = _b.replace('<section class="ic">', '<section class="ic ic-fu" data-in>', 1)
            _b = re.sub(r'(<section class="ic ic-fu" data-in>.*?</div>)(<ul>)', lambda m: m.group(1) + '<svg class="icf-l" viewBox="0 0 200 500" preserveAspectRatio="none" aria-hidden="true"><path d="M0 250 C110 250 90 50 200 50"/><path d="M0 250 C110 250 90 150 200 150"/><path d="M0 250 C110 250 90 250 200 250"/><path d="M0 250 C110 250 90 350 200 350"/><path d="M0 250 C110 250 90 450 200 450"/><circle cx="2" cy="250" r="3"/></svg>' + m.group(2), _b, count=1, flags=re.S)
            _b = _b.replace('<section class="as">', '<section class="as as-fu">', 1)
            _b = re.sub(r'<section class="sg sg2">.*?</section>', lambda m: FUSIGNS, _b, count=1, flags=re.S)   # no stops: the transition band scrolls past like any other section
        if slug in ('answering', 'websites', 'phone-agent', 'website-chat', 'social-messages', 'after-hours', 'reminders'):
            _b = evidence(slug, fullpic(slug, _b))
        _b = capsec(slug, _b)
        if slug == 'job-updates':
            _b = figcap(slug, _b)
            _m = re.search(r'<p class="figc dkc"><span>fig\. 02</span>.*?</p>', _b)
            if _m:
                _b = _b.replace(_m.group(0), '').replace('<!--JCSFIG-->', _m.group(0))
        if slug != 'job-updates':
            _b = figcap(slug, _b)
        doc = page(title, desc, '/' + slug, _b, css=PCSS, index=(slug not in ('404', 'day', 'terms')))
        if slug == 'audit':
            doc = doc.replace('</body>', '<script src="/audit.js" defer></script></body>')
        (out / (slug + '.html')).write_text(doc)
    (out / 'free-audit.html').write_text(page('The free audit', 'A free fifteen-minute audit of your service business. We walk it from the first call to the last invoice, put a number on what it is costing you, and tell you what to fix first. You keep the plan.', '/free-audit', trans('free-audit', FAUDIT), css=PCSS))
    (out / 'index.html').write_text(page('Find out what your business is losing', H.DESC, '/', figcap('index', fullpic('index', _home)), css=PCSS))
    (out / 'patterns.html').write_text(page('Patterns', 'Section patterns for review.', '/patterns', PATTERNS.replace('<section class="pz-s dk pz-hzs"', DIAGRAMS + '<section class="pz-s dk pz-hzs"', 1) + CL, index=False, css=PCSS))
    print('pages', [p[0] for p in PAGES], V)
