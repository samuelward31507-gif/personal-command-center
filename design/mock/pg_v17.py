# Homepage hero, version 17: a workflow canvas instead of the audit dashboard. One lead runs through the
# workflow on its own: nodes tick off, lines light up, the run log on the right fills in. Two runs: one books,
# one gets a polite no. Classes start with wf-. Example business, sample data.

_WN = {  # node: (x, y, title, sub, icon colour, glyph)
    0: (24, 92, 'New lead', 'Call, text, form, DM', '#266df0', 'M-4 4 L4 -4 M-1 -4 H4 V1'),
    1: (284, 92, 'Text back', 'From your number', '#266df0', 'M-5 -3 H5 V3 H-1 L-4 6 V3 H-5 Z'),
    2: (544, 92, 'Ask your questions', 'Job, address, budget', '#1d1e20', 'M-2.5 -2 Q-2.5 -5 0 -5 Q2.5 -5 2.5 -2.5 Q2.5 -0.5 0 0.5 V2 M0 4.5 V5'),
    3: (24, 232, 'Inside your range?', '$3,000 to $15,000', '#f0a001', 'M-5 -4 H5 L1 1 V5 L-1 4 V1 Z'),
    4: (284, 232, 'Book the estimate', 'Into your calendar', '#266df0', 'M-5 -4 H5 V5 H-5 Z M-5 -1 H5 M-2 -6 V-3 M2 -6 V-3'),
    5: (544, 232, 'Reminder', 'A text the day before', '#1d1e20', 'M0 -5 A5 5 0 1 1 -0.1 -5 M0 -2 V0 L2 1.5'),
    6: (284, 346, 'Polite no', 'Nobody drives out', '#9a9da3', 'M-4 -4 L4 4 M4 -4 L-4 4'),
}
_NW, _NH = 192, 54
_WL = {  # line: path, from, to
    'a': 'M216 119 H284', 'b': 'M476 119 H544', 'c': 'M640 146 V170 Q640 186 624 186 H136 Q120 186 120 202 V232',
    'd': 'M216 259 H284', 'e': 'M476 259 H544', 'f': 'M120 286 V357 Q120 373 136 373 H284'}
_WRUNS = [
    dict(who='Maria L.', len=7, steps={0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5}, lines={'a': 1, 'b': 2, 'c': 3, 'd': 4, 'e': 5}, dim=[6], result='Booked',
         log=[(0, 'Trigger', '2:41 PM', 'Website form, quote request from Maria L.'),
              (1, 'Text', '2:41 PM', '&ldquo;Thanks Maria, got your request. Is this for your home or a business?&rdquo;'),
              (2, 'Reply', '2:43 PM', 'Maria: &ldquo;Home. Around $8k.&rdquo;'),
              (3, 'Check', '2:43 PM', 'Inside your range'),
              (4, 'Booked', '2:44 PM', 'Fri 1 PM estimate, on your calendar'),
              (5, 'Reminder', '2:44 PM', 'Text set for Thu 9 AM')],
         nxt=('Reminder', 'Thu 9 AM'), time='2:58'),
    dict(who='Pat D.', len=6, steps={0: 0, 1: 1, 2: 2, 3: 3, 6: 4}, lines={'a': 1, 'b': 2, 'c': 3, 'f': 4}, dim=[4, 5], result='Polite no',
         log=[(0, 'Trigger', '11:05 AM', 'Facebook lead ad from Pat D.'),
              (1, 'Text', '11:05 AM', '&ldquo;Hi Pat, thanks for reaching out. What&rsquo;s the job?&rdquo;'),
              (2, 'Reply', '11:07 AM', 'Pat: &ldquo;Small fix, maybe a few hundred.&rdquo;'),
              (3, 'Check', '11:07 AM', 'Outside your range'),
              (4, 'Reply', '11:07 AM', 'A clear, polite no. You never see it.')],
         nxt=('Nothing else', 'The run is finished'), time='2:02'),
]


def _wf_canvas(k, r):
    o = ['<svg class="wf-cv" viewBox="14 62 732 342" aria-hidden="true">']
    for name, d in _WL.items():
        o.append('<path class="wf-l0" d="%s"/>' % d)
        if name in r['lines']:
            o.append('<path class="wf-l1" pathLength="1" data-at="%d" d="%s"/>' % (r['lines'][name], d))
    for n, (x, y, t, s, c, g) in _WN.items():
        at = r['steps'].get(n)
        dim = ' dim' if n in r['dim'] else ''
        o.append('<g class="wf-n%s">' % dim)
        if at is not None:
            o.append('<rect class="wf-ring" data-at="%d" data-to="%d" x="%d" y="%d" width="%d" height="%d" rx="11"/>' % (at, at + 1, x - 4, y - 4, _NW + 8, _NH + 8))
        o.append('<rect class="wf-b" x="%d" y="%d" width="%d" height="%d" rx="8"/>' % (x, y, _NW, _NH))
        o.append('<rect x="%d" y="%d" width="20" height="20" rx="5" fill="%s"/><path class="wf-gl" transform="translate(%d %d)" d="%s"/>' % (x + 12, y + 17, c, x + 22, y + 27, g))
        o.append('<text class="wf-t" x="%d" y="%d">%s</text><text class="wf-s" x="%d" y="%d">%s</text>' % (x + 42, y + 24, t, x + 42, y + 40, s))
        if n == 0:
            o.append('<rect class="wf-tg" x="%d" y="%d" width="54" height="17" rx="5"/><text class="wf-tgt" x="%d" y="%d">Trigger</text>' % (x, y - 24, x + 27, y - 12))
        if at is not None:
            bx, by = x + _NW - 74, y - 24
            o.append('<g class="wf-ok" data-at="%d"><rect x="%d" y="%d" width="74" height="17" rx="5"/><path d="M%d %d l2.5 2.5 l4.5 -5"/><text x="%d" y="%d">Done</text></g>' % (at, bx, by, bx + 9, by + 8.5, bx + 44, by + 12))
        o.append('</g>')
    o.append('</svg>')
    order = sorted(r['steps'], key=lambda n: r['steps'][n])
    m = ['<svg class="wf-cvm" viewBox="0 0 260 %d" aria-hidden="true">' % (len(order) * 84 + 10)]
    for i, n in enumerate(order):
        x, y, t, sub, c, g = _WN[n]; at = r['steps'][n]; Y = 24 + i * 84
        if i:
            m.append('<path class="wf-l0" d="M40 %d V%d"/><path class="wf-l1" pathLength="1" data-at="%d" d="M40 %d V%d"/>' % (Y - 30, Y, at, Y - 30, Y))
        m.append('<rect class="wf-ring" data-at="%d" data-to="%d" x="6" y="%d" width="248" height="62" rx="11"/><rect class="wf-b" x="10" y="%d" width="240" height="54" rx="8"/>' % (at, at + 1, Y - 4, Y))
        m.append('<rect x="22" y="%d" width="20" height="20" rx="5" fill="%s"/><path class="wf-gl" transform="translate(32 %d)" d="%s"/>' % (Y + 17, c, Y + 27, g))
        m.append('<text class="wf-t" x="52" y="%d">%s</text><text class="wf-s" x="52" y="%d">%s</text>' % (Y + 24, t, Y + 40, sub))
        m.append('<g class="wf-ok" data-at="%d"><rect x="196" y="%d" width="46" height="17" rx="5"/><text x="219" y="%d">Done</text></g>' % (at, Y + 18, Y + 30))
    m.append('</svg>')
    return '<div class="wf-sc" data-sc="%d">%s%s</div>' % (k, ''.join(o), ''.join(m))


def _wf_panel(k, r):
    segs = ''.join('<i data-at="%d"></i>' % a for a, *_ in r['log'])
    log = ''.join('<div class="wf-lg" data-at="%d"><p><span class="wf-c%d">%s</span><time>%s</time></p><b>%s</b></div>' % (a, a % 3, lab, t, txt) for a, lab, t, txt in r['log'])
    last = r['len'] - 1
    return ('<div class="wf-pn" data-sc="%d"><div class="wf-ph"><span class="wf-av">%s</span><b>%s</b><em>New lead</em></div>'
            '<div class="wf-st"><div><span>Status</span><b class="wf-run" data-at="0" data-to="%d"><i></i>Running</b><b class="wf-dn" data-at="%d"><i></i>%s</b></div>'
            '<div><span>Steps</span><b>%d</b></div><div><span>Time</span><b>%s</b></div></div>'
            '<p class="wf-k">Details</p><div class="wf-bar">%s</div><div class="wf-log">%s</div>'
            '<div class="wf-nx"><span>Next step</span><b>%s</b><em>%s</em></div></div>'
            % (k, r['who'][0], r['who'], last, last, r['result'], len(r['log']), r['time'], segs, log, r['nxt'][0], r['nxt'][1]))


def _wf_hero():
    side = [('Inbox', 3), ('Calls', 0), ('Calendar', 0), ('Estimates', 0), ('Invoices', 0), ('Reports', 0)]
    fav = ['New lead to booked', 'Quote check-ins', 'Unpaid invoices', 'Review requests']
    sd = ''.join('<p><i></i>%s%s</p>' % (a, '<em>%d</em>' % n if n else '') for a, n in side)
    fv = ''.join('<p class="%s"><u></u>%s</p>' % ('on' if k == 0 else '', a) for k, a in enumerate(fav))
    runs = ''.join(_wf_canvas(k, r) for k, r in enumerate(_WRUNS))
    pans = ''.join(_wf_panel(k, r) for k, r in enumerate(_WRUNS))
    cur = '<svg class="wf-ptr" viewBox="0 0 16 20" aria-hidden="true"><path d="M1 1 L1 15 L5 11.5 L8 18 L10.5 17 L7.6 10.6 L13 10.6 Z"/></svg>'
    tb = ('<div class="wf-tb"><span>100%<svg viewBox="0 0 10 10"><path d="M2 4 L5 7 L8 4"/></svg></span><i></i>'
          '<svg viewBox="0 0 16 16"><path d="M5 9 V4 a1 1 0 0 1 2 0 V8 V3 a1 1 0 0 1 2 0 V8 V4 a1 1 0 0 1 2 0 V9 q0 5 -4 5 q-3 0 -4.5 -3 L3 8.5 a1 1 0 0 1 1.7 -1 Z"/></svg>'
          '<b><svg viewBox="0 0 16 16"><path d="M4 2 V13 L7 10.5 L9 15 L10.8 14.2 L8.8 9.8 L12.5 9.8 Z"/></svg></b></div>')
    return ('<div class="wf-x"><div class="w wf-s" data-live="7,6" data-from="4,3"><div class="zz-win wf-win"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><span>Workflows &middot; New lead to booked</span><em>Example business, sample data</em></div>'
            '<div class="wf-g"><div class="wf-sd"><div class="wf-sb">%s</div><p class="wf-k">Automations</p><p class="wf-sub"><i></i>Follow-ups</p><p class="wf-sub on"><i></i>Workflows</p>'
            '<p class="wf-k">Favourites</p><div class="wf-fv">%s</div></div>'
            '<div class="wf-cw"><div class="wf-cvw">%s%s</div>%s</div>%s</div></div></div></div>'
            % (H.mark, sd, fv, runs, cur, tb, pans))


_i = H.HERO.index('<div class="hm-x"'); _j = H.HERO.rindex('</section>')
_home = _home.replace(H.HERO, H.HERO[:_i] + _wf_hero() + H.HERO[_j:], 1)
