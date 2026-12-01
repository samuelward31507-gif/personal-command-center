# Invoicing, laid out like Attio's Reporting page. Prefix xi-.
# 1 centred hero inside rings, five floating money cards with coloured dots
# 2 big-number proof: QuickBooks late payments
# 3 "Money, from every angle": a 2x2 of chart cards
# 4 split: open an invoice, see every reminder and the day it was paid
# 5 "The reminders do the asking": three-up
# 6 "Does the maths": six small chart cards
AKNEW.add('invoicing')


def _xi_spark(pts, col, area=False, w=150, h=46):
    mx = max(pts); mn = min(pts)
    xy = [(w * i / (len(pts) - 1), h - 4 - (h - 10) * (v - mn) / ((mx - mn) or 1)) for i, v in enumerate(pts)]
    d = 'M' + ' L'.join('%.1f %.1f' % p for p in xy)
    a = ('<path d="%s L%d %d L0 %d Z" fill="%s" opacity=".14"/>' % (d, w, h, h, col)) if area else ''
    return '<svg viewBox="0 0 %d %d" class="xi-sp">%s<path d="%s" fill="none" stroke="%s" stroke-width="1.6" stroke-linejoin="round"/></svg>' % (w, h, a, d, col)


def _xi_bars(vals, col, w=150, h=50, stack=None):
    n = len(vals); bw = w / n * .62; mx = max(vals)
    o = ''
    for i, v in enumerate(vals):
        x = i * w / n + (w / n - bw) / 2; bh = (h - 2) * v / mx
        o += '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="1.5" fill="%s" opacity="%.2f"/>' % (x, h - bh, bw, bh, col, .35 + .65 * (i + 1) / n)
    return '<svg viewBox="0 0 %d %d" class="xi-sp">%s</svg>' % (w, h, o)


def _xi_chart(kind, vals, col, labels, w=232, h=92, area=False):
    # a small but complete chart: light gridlines, axis labels, the line or bars, the last value marked
    mx = max(vals) * 1.12; n = len(vals); o = []
    for g in range(4):
        y = 6 + (h - 24) * g / 3.0
        o.append('<line x1="0" x2="%d" y1="%.1f" y2="%.1f" class="gl"/>' % (w, y, y))
    X = lambda i: 8 + (w - 16) * i / (n - 1.0) if kind == 'line' else 4 + (w - 8) * (i + .5) / n
    Y = lambda v: 6 + (h - 24) * (1 - v / mx)
    if kind == 'line':
        d = 'M' + ' L'.join('%.1f %.1f' % (X(i), Y(v)) for i, v in enumerate(vals))
        if area:
            o.append('<path d="%s L%.1f %d L%.1f %d Z" fill="%s" opacity=".12"/>' % (d, X(n - 1), h - 18, X(0), h - 18, col))
        o.append('<path d="%s" fill="none" stroke="%s" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' % (d, col))
        o.append('<circle cx="%.1f" cy="%.1f" r="3.5" fill="#fff" stroke="%s" stroke-width="2"/>' % (X(n - 1), Y(vals[-1]), col))
    else:
        bw = (w - 8) / n * .58
        for i, v in enumerate(vals):
            o.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="2" fill="%s" opacity="%.2f"/>' % (X(i) - bw / 2, Y(v), bw, h - 18 - Y(v), col, .3 + .7 * (i == n - 1) + .25 * (i < n - 1)))
    for i, l in labels:
        o.append('<text x="%.1f" y="%d" class="al">%s</text>' % (X(i), h - 4, l))
    return '<svg viewBox="0 0 %d %d" class="xi-ch2">%s</svg>' % (w, h, ''.join(o))


def _xi_hero():
    rings = ''.join('<circle cx="600" cy="420" r="%d"/>' % r for r in range(110, 760, 46))
    bg = '<svg class="xi-rings" viewBox="0 0 1200 840" preserveAspectRatio="xMidYMid slice" aria-hidden="true">%s</svg>' % rings
    lab = [(0, 'Jun'), (4, 'Aug'), (8, 'Oct')]
    cards = [('tl', 'Days to get paid', '4.2', '<em class="ak-chip g">&darr; 9.8 days</em>', _xi_chart('line', [14, 13, 11.5, 12, 9.4, 8.1, 7, 5.6, 4.2], '#266df0', lab), '#266df0'),
             ('tc', 'Paid this month', '$18,420', '<em class="ak-chip g">+12%</em>', _xi_chart('bar', [9.1, 10.4, 11.2, 12.6, 13.9, 16.4, 18.4], '#6e56cf', [(0, 'Apr'), (3, 'Jul'), (6, 'Oct')]), '#6e56cf'),
             ('tr', 'Reminders sent', '23 this week', '<em class="ak-chip">Mon&ndash;Fri</em>', _xi_chart('bar', [3, 5, 4, 6, 5], '#e8833a', [(0, 'M'), (1, 'T'), (2, 'W'), (3, 'T'), (4, 'F')]), '#e8833a'),
             ('bl', 'Overdue', '2 invoices', '<em class="ak-chip r">$1,240</em>', '<div class="xi-od"><div><span>Elm Ave</span><i style="--w:.85"></i><b>12 days</b></div><div><span>Birch Ln</span><i style="--w:.35"></i><b>5 days</b></div></div>', '#e5487d'),
             ('br', 'Deposits collected', '$9,600', '<em class="ak-chip g">9 of 11 jobs</em>', _xi_chart('line', [2, 2.4, 2.2, 3.4, 3.1, 4.6, 4.2, 5.8, 6.4], '#1a9f4f', lab, area=True), '#1a9f4f')]
    fl = ''.join('<div class="xi-fc ak-card %s" aria-hidden="true"><div class="xi-fh"><p>%s</p>%s</div><b>%s</b>%s<i class="xi-dot" style="background:%s"></i></div>' % (c[0], c[1], c[3], c[2], c[4], c[5]) for c in cards)
    return ak_hero_center('Invoices', 'Invoices go out.<br>Money comes in.',
                          'The invoice goes when the job is marked done. Polite reminders follow until it&rsquo;s paid. You stop chasing.',
                          around=bg + fl, cls='xi-h', after='<p class="xi-ex">%s</p>' % _EX)


def _xi_angles():
    # 1 aging bars
    age = [('Current', 64, '#266df0'), ('1&ndash;15 days', 22, '#6e56cf'), ('16&ndash;30 days', 9, '#e8833a'), ('30+ days', 5, '#e5487d')]
    v1 = '<div class="xi-age ak-card"><p>Who owes you</p>%s</div>' % ''.join('<div><span>%s</span><i style="--w:%.2f;background:%s"></i><b>%d%%</b></div>' % (a, b / 64.0, c, b) for a, b, c in age)
    # 2 donut: how they paid
    segs = [(.46, '#266df0', 'Card'), (.31, '#6e56cf', 'Bank'), (.15, '#1a9f4f', 'Check'), (.08, '#e8833a', 'Cash')]
    o, acc = '', 0
    for f, c, _ in segs:
        o += '<circle r="15.9" cx="21" cy="21" fill="none" stroke="%s" stroke-width="6" stroke-dasharray="%.2f %.2f" stroke-dashoffset="%.2f"/>' % (c, f * 100 - 1, 100 - f * 100 + 1, 25 - acc * 100)
        acc += f
    v2 = ('<div class="xi-dn ak-card"><p>How they paid</p><div><svg viewBox="0 0 42 42">%s</svg><ul>%s</ul></div></div>'
          % (o, ''.join('<li><i style="background:%s"></i>%s<b>%d%%</b></li>' % (c, n, round(f * 100)) for f, c, n in segs)))
    # 3 the same numbers for everyone
    v3 = ('<div class="xi-sm ak-card"><p>This month</p><b>$18,420</b><span class="ak-chip g">%s 12%% on last month</span>%s<div class="xi-av"><i>JP</i><i>MR</i><i>AK</i><em>Everyone sees this</em></div></div>'
          % (ak_ic('up'), _xi_spark([9, 10, 9.5, 11.4, 12, 13.5, 14.2, 15.9, 18.4], '#266df0', area=True, w=240, h=60)))
    # 4 reminders timeline
    tl = [('Day 0', 'Invoice sent', 'b'), ('Day 3', 'Friendly reminder', ''), ('Day 7', 'Second reminder', ''), ('Day 8', 'Paid', 'g')]
    v4 = '<div class="xi-rt ak-card"><p>Elm Ave &middot; $613</p>%s</div>' % ''.join('<div><em>%s</em><i class="%s"></i><span>%s</span></div>' % x for x in tl)
    cells = [('Who owes you, and how long.', 'Every open invoice, grouped by how late it is.', v1), ('Paid however they like.', 'Card, bank, check or cash, all on the record.', v2),
             ('Everyone sees the same numbers.', 'You, your office and your accountant, one page.', v3), ('No more Friday chasing.', 'Reminders go out on a schedule you set.', v4)]
    cs = ''.join('<div class="xi-ac"><div class="xi-av2">%s</div><b>%s</b><p>%s</p></div>' % (v, a, b) for a, b, v in cells)
    return ('<section class="xi-a"><div class="w xi-ai"><h2 class="ak-t c">Money, from every angle. <span>The answer ready the moment you ask.</span></h2></div>'
            '<div class="w xi-ag">%s</div></section>' % cs)


def _xi_open():
    days = [(3, 0), (5, 1), (4, 0), (6, 1), (8, 2), (7, 1), (9, 2), (11, 2), (10, 1), (12, 3)]
    mx = 14
    bars = ''.join('<div class="xi-cb%s" style="--h:%.3f;--o:%.3f"><i></i><u></u></div>' % (' on' if k == 7 else '', v / mx, o / mx, ) for k, (v, o) in enumerate(days))
    tip = ('<div class="xi-tip ak-card"><p>Week of Oct 20</p><div><i style="background:#266df0"></i>Paid<b>$11,240</b></div><div><i style="background:#e5487d"></i>Overdue<b>$613</b></div>'
           '<div class="xi-tl"><span>Pine Rd &middot; paid in 2 days</span><span>Oak St &middot; paid same day</span><span>Elm Ave &middot; 2 reminders</span></div></div>')
    vis = ('<div class="xi-ch ak-card"><div class="xi-chh"><b>Paid by week</b><span class="ak-chip">Last 10 weeks</span></div><div class="xi-cbs">%s</div>%s'
           '<div class="xi-chx"><span>Aug</span><span>Sep</span><span>Oct</span></div></div>' % (bars, tip))
    return ak_bigsplit('Open any number.', 'See how it moved, and the invoices that moved it.',
                       [('Rewind to any week.', 'What was paid, what was late and what was chased.'), ('Know what&rsquo;s coming in.', 'Sent, viewed and due, before you plan the week.'),
                        ('Down to the invoice.', 'Click a bar to see the jobs behind it.')], vis, cls='xi-b')


def _xi_trio():
    v1 = ('<div class="xi-v1"><div class="ak-card xi-jd">%s<b>Job marked done</b><span>Pine Rd</span></div><i></i><div class="ak-card xi-iv">%s<b>Invoice sent</b><span>$5,214 &middot; 0:02 later</span></div></div>'
          % (ak_ic('check', 'g'), ak_ic('doc', 'b')))
    v2 = ('<div class="xi-v2">%s</div>' % ''.join('<div class="ak-card%s"><em>%s</em><p>%s</p></div>' % (c, a, b) for a, b, c in [
        ('Day 3', 'Hi Sam, a quick reminder about your invoice for the Elm Ave repair.', ''), ('Day 7', 'Just checking this reached you. You can pay here in a tap.', ''), ('Paid', 'Thanks Sam, payment received.', ' g')]))
    v3 = ('<div class="xi-v3 ak-card"><p>Invoice &middot; Elm Ave</p><b>$613.00</b><span>Due today</span><div class="xi-pay">Pay now</div><em>Card or bank transfer</em></div>')
    return ak_feature('The reminders do the asking.', 'Polite, on schedule and in your words, until it&rsquo;s paid.',
                      [(v1, 'Sent when the job is done.', 'Marked done on site, invoiced before you&rsquo;re back in the truck.'),
                       (v2, 'Reminded until it&rsquo;s paid.', 'Friendly nudges on the days you choose. They stop the moment it&rsquo;s settled.'),
                       (v3, 'Paid in a tap.', 'A link in every invoice and every reminder.')], cls='xi-f')


def _xi_maths():
    cards = [('Invoices sent', '38 this month', _xi_spark([20, 24, 22, 27, 30, 29, 34, 38], '#266df0', w=220, h=56)),
             ('Average invoice', '$1,486', _xi_bars([9, 11, 10, 13, 12, 14, 15], '#6e56cf', w=220, h=56)),
             ('Paid on first reminder', '71%', _xi_spark([52, 55, 60, 58, 64, 67, 71], '#1a9f4f', area=True, w=220, h=56)),
             ('Money in', '$18,420', _xi_bars([6, 7, 9, 8, 11, 12, 14, 13, 16], '#266df0', w=220, h=56)),
             ('Deposits taken', '9 of 11 jobs', _xi_bars([3, 4, 3, 5, 6, 5, 7], '#e8833a', w=220, h=56)),
             ('Days to get paid', '4.2', _xi_spark([14, 12, 11, 9, 8, 6.5, 5, 4.2], '#e5487d', w=220, h=56))]
    cs = ''.join('<div class="xi-mc"><div class="ak-card"><p>%s</p><b>%s</b>%s</div></div>' % c for c in cards)
    return ('<section class="xi-m"><div class="w xi-mi">%s<p class="xi-ex2">%s</p></div><div class="w xi-mg">%s</div></section>'
            % (ak_h('It does the maths.', 'What came in, what&rsquo;s late and how fast you get paid, worked out as it happens.'), _EX, cs))


INVOICING = (_xi_hero()
             + ak_stat('Late money is getting later.', 'In QuickBooks&rsquo; 2026 survey, 59% of small businesses had invoices more than 30 days overdue, up from 47% a year before.',
                       '59%', 'of small businesses had invoices overdue by 30+ days. They were owed $17.7K on average.', _SRC['qbl'][0], _SRC['qbl'][1], cls='xi-st')
             + _xi_angles() + _xi_open() + _xi_trio() + _xi_maths() + CL + ak_js())
