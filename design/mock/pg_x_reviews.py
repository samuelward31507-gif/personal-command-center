# Reviews, laid out like Attio's Sequences page. Prefix xv-.
# 1 centred hero, then a big window: customers on the left, the ask sequence on the right
# 2 sourced fact in serif (BrightLocal)
# 3 "Zero-touch asks": three-up (asked when done, one ask any channel, sent at the right time)
# 4 split: asks that sound like you, the message with their details filled in
# 5 two cards: the journey of an ask, and the numbers
# 6 two cards: one-click control, never asked twice
AKNEW.add('reviews')
_ST = '&#9733;'


def _xv_win():
    people = [('Dana R.', 'Reviewed', 'g', _ST * 5, 'Today'), ('Marcus T.', 'Reminder in 2 days', 'b', '', 'Yesterday'), ('Priya S.', 'Asked', 'b', '', 'Yesterday'),
              ('Owen B.', 'Reviewed', 'g', _ST * 5, 'Mon'), ('Lena K.', 'Paused by you', '', '', 'Mon'), ('Chris M.', 'Asked', 'b', '', 'Sun')]
    ls = ''.join('<div class="xv-p r%d%s"><i>%s</i><div><b>%s</b><span class="ak-chip %s c%d">%s</span></div><em>%s</em><u class="u%d">%s</u></div>'
                 % (k, ' on' if k == 1 else '', a[0], a, c, k, s, d, k, st) for k, (a, s, c, st, d) in enumerate(people))
    steps = [('Trigger', 'Job marked done', 'Pine Rd &middot; Marcus T.', 'check', 'g'),
             ('Step 1 &middot; 2 hours later', 'Thank-you text with your review link', 'Hi Marcus, thanks for having us out today. If you have a minute, a quick review helps a lot: g.page/r/&hellip;', 'msg', 'b'),
             ('Wait 3 days', '', '', '', ''),
             ('Step 2 &middot; if no review yet', 'One gentle reminder', 'Hi Marcus, just in case this got buried. No pressure at all.', 'bell', 'p'),
             ('Then', 'Stop. Never asked twice.', '', 'off', '')]
    st = ''
    for k, (lab, t, x, ic, c) in enumerate(steps):
        if not t:
            st += '<div class="xv-w"><i></i><span>%s</span></div>' % lab
            continue
        st += '<div class="xv-s vs%d"><p>%s</p><div class="ak-card">%s<div><b>%s</b>%s</div></div></div>' % (k, lab, ak_ic(ic, c), t, ('<span>%s</span>' % x) if x else '')
    body = ('<div class="xv-wb"><div class="xv-l"><div class="xv-lh"><b>Review asks</b><span class="ak-chip">This week &middot; 14</span></div>%s</div><div class="xv-r"><div class="xv-rh"><b>Marcus T.</b><span>Pine Rd &middot; New install</span></div>%s</div></div>' % (ls, st))
    toast = '<div class="xv-toast ak-h">%s<div><b>New review from Owen B.</b><span>%s &middot; &ldquo;On time and spotless.&rdquo;</span></div></div>' % (ak_ic('star', 'o'), _ST * 5)
    steps = [['wait', 900], ['add', '.xv-s.vs3', 'hi', 700], ['add', '.xv-s.vs1', 'dim', 300], ['wait', 600], ['text', '.c1', 'Reviewed', 0], ['rm', '.c1', 'b', 0], ['add', '.c1', 'g', 0],
             ['text', '.u1', '\u2605' * 5, 900],
             ['move', '.r4', 900], ['click', '.r4'], ['rm', '.r1', 'on', 0], ['add', '.r4', 'on', 300], ['text', '.c4', 'Ask sent just now', 0], ['add', '.c4', 'b', 1000],
             ['add', '.xv-toast', 'on', 1400], ['move', '.xv-toast', 900], ['wait', 1600], ['cur', 90, 92, 700], ['wait', 800]]
    return ak_win(ak_play(body + toast, steps, cls='xv-pl'), 'Reviews', cls='xv-win')


def _xv_trio():
    v1 = ('<div class="xv-v1"><div class="ak-card"><span>%s</span><b>Job marked done</b><em class="ak-chip">Trigger</em></div><i></i><div class="ak-card k"><span>%s</span><b>Ask for a review</b><em class="ak-chip g">2 hours later</em></div></div>'
          % (ak_ic('check', 'g'), ak_ic('star', 'o')))
    def app(cls, glyph, name, line):
        return '<div class="xv-ap %s"><span class="xv-ai">%s</span><div><b>%s</b><p>%s</p></div></div>' % (cls, glyph, name, line)
    v2 = ('<div class="xv-v2">%s%s%s</div>' % (
        app('t', '<svg viewBox="0 0 120 120"><path d="M60 28c-19.3 0-35 12.5-35 28 0 8.9 5.2 16.9 13.3 22-.7 4.7-3.2 9.1-7.1 12.1 6.9.4 13.5-2.1 18.4-6.2 3.3.8 6.8 1.2 10.4 1.2 19.3 0 35-12.5 35-28S79.3 28 60 28z" fill="#fff"/></svg>', 'Text &middot; now', 'Thanks for having us out, Marcus. A quick review helps a lot&hellip;'),
        app('e', '<svg viewBox="0 0 120 120"><rect x="24" y="35" width="72" height="51" rx="9" fill="#fff"/><path d="M27 41l33 24 33-24" fill="none" stroke="#a9c1ee" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>', 'Email &middot; 2 hours later', 'How did we do on Pine Rd? Leave us a review'),
        app('i', '<svg viewBox="0 0 120 120"><path d="M36 24h37l15 15v53a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V30a6 6 0 0 1 6-6z" fill="#fff"/><path d="M73 24v11a4 4 0 0 0 4 4h11" fill="#f7d9be"/><g stroke="#f1b88a" stroke-width="4.5" stroke-linecap="round"><path d="M42 52h26M42 62h33M42 72h20"/></g><rect x="42" y="80" width="34" height="7" rx="3.5" fill="#ee7a2c"/></svg>', 'On the invoice', 'Scan to leave a review &middot; QR code')))
    v3 = '<div class="xv-v3">%s</div>' % ''.join('<div class="ak-card%s"><i>%s</i><div><b>%s</b><span>%s</span></div></div>' % (c, n[0], n, s) for n, s, c in [
        ('Dana R.', 'Ask sent at 6:10 PM', ' f'), ('Owen B.', 'Ask sent at 5:45 PM', ''), ('Priya S.', 'Ask goes at 6:30 PM', ' k')])
    return ak_feature('Zero-touch asks.', 'The reviews keep coming while you keep working.',
                      [(v1, 'Asked when the job is done.', 'Mark it done, and the thank-you and link go out on their own.'),
                       (v2, 'One ask, any channel.', 'By text, by email, or a code on the invoice they already have.'),
                       (v3, 'Sent at the right moment.', 'Early evening, when people sit down and actually reply.')], cls='xv-f')


def _xv_warm():
    msg = ('<div class="xv-msg ak-card"><div class="xv-mh"><span>To</span><b class="xv-var">Marcus</b><span>&middot; Text</span></div>'
           '<p>Hi <b class="xv-var">Marcus</b>, thanks for having us out to <b class="xv-var">Pine Rd</b> today. If you&rsquo;re happy with the <b class="xv-var">new install</b>, a quick review helps a small business like ours more than you&rsquo;d think: <u>g.page/r/&hellip;</u></p>'
           '<p class="xv-sig">&mdash; <b class="xv-var">Sam</b> at <b class="xv-var">your business</b></p></div>')
    return ak_bigsplit('Asks that sound like you.', 'Every message feels one-to-one, even when you finished six jobs today.',
                       [('Their details, filled in.', 'Name, street and the job, from the job itself.'), ('Your words, not a script.', 'You write it once. It goes out the way you&rsquo;d say it.'),
                        ('The right place to post.', 'One tap to your Google profile, or wherever you want reviews.')], msg, cls='xv-b', flip=True)


def _xv_track():
    j = ''.join('<div class="ak-card%s"><i>%s</i><b>%s</b><span>%s</span></div>' % x for x in [('', 'D', 'Dana R.', 'Asked'), ('', 'D', 'Dana R.', 'Opened the link'), (' g', 'D', 'Dana R.', 'Posted %s' % (_ST * 5))])
    nums = [('Asked', '42', ''), ('Opened', '31', ''), ('Reviewed', '19', 'g'), ('Average', '4.9', 'o')]
    n = ''.join('<div class="%s"><span>%s</span><b>%s</b></div>' % (c, a, b) for a, b, c in nums)
    return ('<section class="xv-t"><div class="w xv-ti">%s</div><div class="w xv-tg2"><div><div class="xv-tv"><div class="xv-jr">%s</div></div><b>Track every ask.</b><p>See who was asked, who opened it and who posted.</p></div>'
            '<div><div class="xv-tv"><div class="xv-nb ak-card"><p>This month <span>%s</span></p><div>%s</div></div></div><b>See what&rsquo;s working.</b><p>Asks, reviews and your average, without opening Google.</p></div></div></section>'
            % (ak_h('Every review, on the record.', 'Track asks, opens and reviews for every job.'), j, _EX, n))


def _xv_control():
    v1 = ('<div class="xv-c1 ak-card"><div><i>L</i><b>Lena K.</b><span>Ask scheduled for 6:30 PM</span></div><div class="xv-cb"><span>Pause</span><span>Send now</span><span>Skip</span></div></div>')
    v2 = ('<div class="xv-c2"><div class="ak-card"><b>Owen B.</b><span>Reviewed on Mon</span></div><svg viewBox="0 0 120 40" aria-hidden="true"><path d="M0 20 H120"/></svg><div class="ak-card x"><b>New job, Owen B.</b><span>No second ask. Already reviewed.</span></div></div>')
    return ('<section class="xv-o"><div class="w xv-og"><div><div class="xv-tv">%s</div><b>One-tap control.</b><p>Pause, send now or skip any ask, right from the job.</p></div>'
            '<div><div class="xv-tv">%s</div><b>Never asked twice.</b><p>Someone who already reviewed you won&rsquo;t be asked again.</p></div></div></section>' % (v1, v2))


REVIEWS = (ak_hero_center('Reviews', 'More five-star reviews,<br>every week.', 'Every finished job gets a thank-you and your review link at the right moment, in your words.',
                          below=_xv_win(), cls='xv-h')
           + ak_quote('74% of people look for reviews written in the last three months.', 'A good year of work doesn&rsquo;t count if nobody asked recently.',
                      'BrightLocal', 'Local Consumer Review Survey 2026', _SRC['blr'][1])
           + _xv_trio() + _xv_warm() + _xv_track() + _xv_control() + CL + ak_js())
