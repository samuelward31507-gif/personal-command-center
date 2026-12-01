# Reminders, laid out like Attio's Enrichment page. Prefix xm-.
# 1 centred hero, then a board: booked, confirmed, reminded, done, cards filling in
# 2 "Ready before they forget": three cards side by side (confirmation, day before, on my way)
# 3 split: moves without the phone call, a table of replies in the grey panel
# 4 "Put your own spin on it": the messages, one being written
# 5 sourced fact in serif (BMC)
# 6 four steps: from booked to done
AKNEW.add('reminders')


def _xm_board():
    cols = [('Booked', 'b', [('Jordan P.', 'Thu 2:00 PM', '14 Oak St'), ('Priya S.', 'Fri 8:00 AM', '9 Birch Ct')]),
            ('Confirmed', 'p', [('Dana R.', 'Wed 1:00 PM', 'Elm Ave'), ('Marcus T.', 'Wed 3:30 PM', 'Pine Rd'), ('Lena K.', 'Thu 9:00 AM', 'Maple Dr')]),
            ('Reminded', 'o', [('Owen B.', 'Tomorrow 8:00 AM', 'Birch Ln'), ('Chris M.', 'Tomorrow 11:00 AM', 'Ash St')]),
            ('Done', 'g', [('Sam W.', 'Today 10:00 AM', 'Lake Rd'), ('Ava L.', 'Today 1:30 PM', 'Hill St')])]
    tag = {'b': 'Confirmation sent', 'p': 'Confirmed', 'o': 'Reminder sent', 'g': 'Showed up'}
    out = ''
    for ci, (name, c, cards) in enumerate(cols):
        cs = ''.join('<div class="xm-c ak-card j%d%d"><b>%s</b><span>%s %s</span><span>%s %s</span><em class="ak-chip %s">%s</em></div>'
                     % (ci, k, n, ak_ic('cal'), t, ak_ic('pin'), a, c, tag[c]) for k, (n, t, a) in enumerate(cards))
        out += '<div class="xm-col c%d"><p><i class="%s"></i>%s<span class="n%d">%d</span></p>%s</div>' % (ci, c, name, ci, len(cards), cs)
    toast = '<div class="xm-toast ak-h">%s<div><b>Jordan P. confirmed</b><span>Thu 2:00 PM &middot; replied by text</span></div></div>' % ak_ic('msg', 'p')
    board = '<div class="xm-bh"><b>Appointments</b><span class="ak-chip">This week</span><u>%s</u></div><div class="xm-cols">%s</div>%s' % (_EX, out, toast)
    steps = [['wait', 900], ['add', '.xm-toast', 'on', 1200], ['move', '.j00', 900], ['click', '.j00'], ['add', '.ak-cur', 'dn', 0],
             ['drag', '.j00', '.xm-col.c1', 1100, '.xm-col.c1 > .xm-c'], ['text', '.j00 em', 'Confirmed', 0], ['rm', '.j00 em', 'b', 0], ['add', '.j00 em', 'p', 0],
             ['text', '.n0', '1', 0], ['text', '.n1', '4', 600], ['rm', '.xm-toast', 'on', 600], ['move', '.j21', 900], ['click', '.j21'], ['add', '.ak-cur', 'dn', 0],
             ['drag', '.j21', '.xm-col.c3', 1100, '.xm-col.c3 > .xm-c'], ['text', '.j21 em', 'Showed up', 0], ['rm', '.j21 em', 'o', 0], ['add', '.j21 em', 'g', 0],
             ['text', '.n2', '1', 0], ['text', '.n3', '3', 1800], ['cur', 90, 92, 700], ['wait', 700]]
    return '<div class="xm-bd">%s</div>' % ak_play(board, steps, cls='xm-pl')


def _xm_three():
    cards = [('Booked.', 'A confirmation the moment they book.', '<p class="xm-b">Thanks Jordan, you&rsquo;re booked for <b>Thu 2:00 PM</b> at 14 Oak St. Reply C to confirm.</p><em>Sent 2:16 PM</em>'),
             ('The day before.', 'A reminder when it&rsquo;s still easy to move.', '<p class="xm-b">Hi Jordan, see you tomorrow at <b>2:00 PM</b>. Need a different time? Reply M.</p><p class="xm-r">C</p><em>Wed 7:00 PM &middot; Confirmed</em>'),
             ('On the way.', 'A heads-up when the crew leaves.', '<p class="xm-b">Sam is on the way, about <b>20 minutes</b> out.</p><em>Thu 1:40 PM</em>')]
    cs = ''.join('<div class="xm-tc"><div class="xm-tv"><div class="ak-card xm-th">%s</div></div><b>%s</b><p>%s</p></div>' % (v, a, b) for a, b, v in cards)
    return ('<section class="xm-t"><div class="w xm-ti">%s</div><div class="w xm-tg">%s</div></section>'
            % (ak_h('Ready before they forget.', 'Three messages people actually want, sent at the moments that matter.'), cs))


def _xm_table():
    rows = [('Jordan P.', 'Thu 2 PM', 'g', 'Confirmed'), ('Dana R.', 'Wed 1 PM', 'p', 'Moved to Thu 9 AM'), ('Owen B.', 'Fri 8 AM', 'g', 'Confirmed'),
            ('Chris M.', 'Fri 11 AM', 'o', 'No reply yet'), ('Lena K.', 'Mon 9 AM', 'g', 'Confirmed'), ('Ava L.', 'Mon 1 PM', 'r', 'Cancelled, slot reoffered')]
    rs = ''.join('<div class="t%d"><b>%s</b><span>%s</span><em class="ak-chip %s">%s</em></div>' % ((k,) + r) for k, r in enumerate(rows))
    vis = '<div class="xm-tb ak-card"><div class="xm-tbh"><span>Customer</span><span>Appointment</span><span>Reply</span></div>%s</div>' % rs
    steps = [['wait', 900], ['move', '.t3', 800], ['add', '.t3', 'hl', 700], ['text', '.t3 em', 'Confirmed', 0], ['rm', '.t3 em', 'o', 0], ['add', '.t3 em', 'g', 900], ['rm', '.t3', 'hl', 0],
             ['move', '.t5', 800], ['add', '.t5', 'hl', 700], ['text', '.t5 em', 'Slot given to Priya S.', 0], ['rm', '.t5 em', 'r', 0], ['add', '.t5 em', 'b', 1000], ['rm', '.t5', 'hl', 0],
             ['move', '.t1', 800], ['add', '.t1', 'hl', 1800], ['rm', '.t1', 'hl', 0], ['cur', 88, 92, 700], ['wait', 900]]
    vis = ak_play(vis, steps, cls='xm-tp')
    return ak_bigsplit('Moves without the phone call.', 'Customers confirm, move or cancel by replying. Your calendar keeps up.',
                       [('Confirmed by reply.', 'One letter back and it&rsquo;s marked confirmed.'), ('Moved by reply.', 'They pick a new time from the ones you have free.'),
                        ('Cancelled slots reoffered.', 'The gap goes to the next person who wanted it sooner.')], vis, cls='xm-b')


def _xm_spin():
    m = ('<div class="xm-ed"><div class="xm-e ak-card"><p>Message 1 &middot; When they book</p><b>Thanks {first name}, you&rsquo;re booked for {time}. Reply C to confirm.</b></div>'
         '<div class="xm-e ak-card k"><em>%s Writing</em><p>Message 2 &middot; <span>The day before, 7:00 PM</span></p><b class="ak-type" data-p="Hi {first name}, see you tomorrow at {time}. Reply M to move it.|Quick reminder: {crew} will be there at {time}. Pets inside, please.">Hi {first name}, see you tomorrow at {time}. Reply M to move it.</b></div>'
         '<div class="xm-e ak-card ak-h e3"><p>Message 3 &middot; <span>When the crew leaves</span></p><b class="xm-t3"></b></div>'
         '<div class="xm-add">+ Add a message</div></div>' % ak_ic('spark', 'p'))
    m = m.replace('<b class="ak-type" data-p="Hi {first name}, see you tomorrow at {time}. Reply M to move it.|Quick reminder: {crew} will be there at {time}. Pets inside, please.">Hi {first name}, see you tomorrow at {time}. Reply M to move it.</b>', '<b class="xm-t2">Hi {first name}, see you tomorrow at {time}. Reply M to move it.</b>')
    steps = [['wait', 800], ['move', '.xm-add', 900], ['click', '.xm-add'], ['rm', '.xm-e.k', 'k', 0], ['add', '.e3', 'on', 0], ['add', '.e3', 'k', 500], ['move', '.xm-t3', 700], ['click', '.xm-t3'],
             ['type', '.xm-t3', '{crew} is on the way, about {minutes} minutes out.', 34], ['wait', 2200], ['cur', 88, 90, 700], ['wait', 600]]
    m = ak_play(m, steps, cls='xm-ep')
    return ('<section class="xm-s"><div class="w xm-si">%s</div><div class="w xm-sv">%s</div></section>'
            % (ak_h('Put your own spin on it.', 'Your words, your timing, your sign-off.', cls='c'), m))


REMINDERS = (ak_hero_center('Reminders', 'Every appointment, confirmed.', 'A confirmation when they book, a reminder the day before and a heads-up when you&rsquo;re on the way. They move it by reply, not by calling you.',
                            below=_xm_board(), cls='xm-h')
             + _xm_three() + _xm_table() + _xm_spin()
             + ak_quote('In one clinical study, a single text reminder cut missed appointments by 38%.', 'A reminder costs nothing. A no-show costs the morning.',
                        'BMC Ophthalmology', 'SMS reminder study', _SRC['bmc'][1])
             + ak_steps('From booked to done.', 'Every step covered, without anyone in your office sending a text.',
                        [('Confirm on booking.', 'They know it&rsquo;s real the moment they book.'), ('Remind the day before.', 'Early evening, when it&rsquo;s still easy to move.'),
                         ('Text when you&rsquo;re on the way.', 'No more waiting at the window.'), ('Move it themselves.', 'A new time from your free slots, by reply.')], cls='xm-sp n4')
             + CL + ak_js())


def _xm_week():
    # one appointment across a week: each message lands on its day, drawn as a line that fills on view
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    dl = ''.join('<div class="xmw-dy"><b>%s</b></div>' % d for d in days)
    ev = [(5, 'Mon 2:10 PM', 'Confirmation', 'Thanks Jordan, you&rsquo;re booked for Thu at 2 PM. Reply C to confirm.', 'b', 'Confirmed'),
          (50, 'Wed 5:30 PM', 'The day before', 'See you tomorrow at 2 PM. Need a different time? Reply M.', 'p', 'Replied C'),
          (68, 'Thu 1:40 PM', 'On the way', 'Sam is on the way, about 20 minutes out.', 'o', 'Seen'),
          (74, '', 'Thu 2:00 PM', 'Showed up. Slot kept.', 'g', '')]
    pts = ''.join('<div class="xmw-e %s e%d" style="left:%d%%"><i></i><em>%s</em><div class="xmw-b"><b>%s</b><p>%s</p>%s</div></div>'
                  % (c, k, x, t, a, m, ('<span>%s</span>' % r) if r else '') for k, (x, t, a, m, c, r) in enumerate(ev))
    chart = ('<div class="xmw-ch"><p>Missed appointments, relative</p><div class="xmw-br"><span>No reminder</span><i style="--v:1"></i><b>100</b></div>'
             '<div class="xmw-br g"><span>One text reminder</span><i style="--v:.62"></i><b>62</b></div>'
             '<a href="%s" target="_blank" rel="noopener">BMC Ophthalmology, SMS reminder study</a></div>' % _SRC['bmc'][1])
    return ('<section class="xmw"><div class="w xmw-i"><div class="xmw-h"><div><p class="xmw-k">From booked to done</p><h2>One appointment, one week.</h2>'
            '<p class="xmw-s">Every message lands when it is still useful, and nobody in your office sends any of them.</p></div>%s</div>'
            '<div class="xmw-tl xjz-anim"><div class="xmw-ds">%s</div><div class="xmw-ln"><i></i></div>%s</div><p class="xmw-ex">Example business, sample data</p></div></section>'
            % (chart, dl, pts))


REMINDERS = (ak_hero_center('Reminders', 'Every appointment, confirmed.', 'A confirmation when they book, a reminder the day before and a heads-up when you&rsquo;re on the way. They move it by reply, not by calling you.',
                            below=_xm_board(), cls='xm-h')
             + _xm_three() + _xm_table() + _xm_spin()
             + ak_quote('In one clinical study, a single text reminder cut missed appointments by 38%.', 'A reminder costs nothing. A no-show costs the morning.',
                        'BMC Ophthalmology', 'SMS reminder study', _SRC['bmc'][1])
             + _xm_week()
             + ak_faq('Questions about reminders.', [
                 ('Can I change the wording?', 'Yes. Your words, your timing and your sign-off.'),
                 ('What if they reply with something else?', 'It lands in your inbox with the appointment attached, so you can answer.'),
                 ('Can they move it without calling?', 'Yes. They reply and pick a new time from your free slots.'),
                 ('What happens to a cancelled slot?', 'It is offered to the next person who wanted to come in sooner.'),
                 ('Do people have to agree to texts?', 'Yes. Only people who gave their number and agreed get them, and STOP always works.')])
             + CL + ak_js()
             + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.3});document.querySelectorAll(".xmw .xjz-anim").forEach(function(e){io.observe(e)})})();</script>')
