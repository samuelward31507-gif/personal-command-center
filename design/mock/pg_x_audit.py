# Free check page (Dec 1): the working form and result panel are untouched (AFORM, AOUT). New sections below it. Prefix xau-.
AKNEW.add('audit')

def _xau_scan():
    pins = [(1, 'Tap to call', 'Is your number one tap away on a phone?', 96, 20), (2, 'Booking', 'Can a homeowner pick a time without calling?', 17, 56),
            (3, 'Texting', 'Can they text you instead of calling?', 31, 56), (4, 'Load time', 'Does it open fast on a phone?', 97, 2),
            (5, 'Reviews', 'Are your reviews where they can see them?', 4, 78)]
    pn = ''.join('<i class="xau-pin" style="left:%d%%;top:%d%%">%d</i>' % (x, y, n) for n, t, d, x, y in pins)
    lg = ''.join('<div class="xau-lg"><i>%d</i><div><b>%s</b><span>%s</span></div></div>' % (n, t, d) for n, t, d, x, y in pins)
    site = ('<div class="xau-site"><div class="xau-bar"><i></i><i></i><i></i><span>yourwebsite.com</span><em>1.9s</em></div>'
            '<div class="xau-pg"><div class="xau-nav"><b></b><u></u><u></u><u></u><s>(555) 014-3321</s></div><div class="xau-hero"><b></b><b class="s"></b><div><u class="k">Book a visit</u><u>Text us</u></div></div>'
            '<div class="xau-rv"><span>&#9733;&#9733;&#9733;&#9733;&#9733;</span><b></b><b class="s"></b></div><div class="xau-rv"><span>&#9733;&#9733;&#9733;&#9733;&#9733;</span><b></b><b class="s"></b></div></div>%s</div>' % pn)
    return ('<section class="xau-s"><div class="w">%s<div class="xau-si">%s<div class="xau-lgs">%s<div class="xau-money"><b>A monthly dollar figure</b><span>For slow replies and quotes nobody chased, worked out from your own numbers.</span></div></div></div></div></section>'
            % (ak_h('What the check looks at.', 'Your homepage, the way a homeowner sees it.'), site, lg))

def _xau_call():
    it = [('phone', 'Missed calls', 'How many ring out, and when.'), ('moon', 'After-hours messages', 'What happens to a lead at 9 PM.'), ('doc', 'Quotes nobody chased', 'How many go quiet, and what they were worth.'),
          ('cash', 'Invoices', 'How long it takes to get paid.'), ('star', 'Reviews', 'Whether happy customers are ever asked.'), ('clock', 'Your hours', 'Where your week actually goes.')]
    sp = [[3, 5, 2, 6, 4, 7, 5], [1, 0, 2, 4, 6, 3, 1], [5, 4, 4, 3, 2, 2, 1], [2, 3, 5, 4, 6, 5, 7], [1, 1, 2, 1, 3, 2, 4], [6, 7, 8, 7, 9, 8, 9]]
    col = ['#e5484e', '#8b5cf6', '#e8833a', '#266df1', '#f0a001', '#1a9f4f']
    bar = lambda v, c: '<svg class="xau-sp" viewBox="0 0 98 34">%s</svg>' % ''.join('<rect x="%d" y="%d" width="10" height="%d" rx="2" fill="%s" opacity="%s"/>' % (k * 14, 32 - x * 3.4, max(2, x * 3.4), c, '1' if k == 6 else '.45') for k, x in enumerate(v))
    c = ''.join('<div class="xau-c">%s<b>%s</b><span>%s</span></div>' % (bar(sp[k], col[k]), b, d) for k, (a, b, d) in enumerate(it))
    return ('<section class="xau-d"><div class="w xau-di"><div><p class="xau-k">On the call</p><h2>The parts a website can&rsquo;t show.</h2>'
            '<p class="xau-p">Fifteen minutes with Sam. Bring rough numbers: leads a month, your average job, how many quotes you close.</p>%s</div><div class="xau-cs">%s</div></div></section>' % (BOOK, c))

def _xau_next():
    st = [('You run the check', 'About 20 seconds. Nothing is texted or emailed to you.', 'Now'), ('We go through it on a call', 'Fifteen minutes. Missed calls, after-hours messages, quotes nobody chased.', '15 min'),
          ('You keep the plan', 'What to fix first, in order, whether or not you work with us.', 'Yours')]
    s = ''.join('<div class="xau-n"><em>%s</em><i>%d</i><b>%s</b><p>%s</p></div>' % (t, k + 1, a, b) for k, (a, b, t) in enumerate(st))
    return '<section class="xau-nx"><div class="w">%s<div class="xau-ns">%s</div></div></section>' % (ak_h('What happens next.', 'Three steps, and you keep everything.', cls='c'), s)

CHECKPAGE = (('<section class="ac2"><div class="w ac2-g"><div class="ac2-t"><span class="lb">Check your site</span><h1>Where are you losing jobs?</h1>'
              '<p class="sub">We load your website the way a homeowner does, check what they run into, and work out what slow replies likely cost you each month from your own numbers. About 20 seconds.</p>%s</div><div class="ac2-p">%s</div></div></section>' % (AFORM, AOUT))
             + _xau_scan() + _xau_call() + _xau_next() + CL)
