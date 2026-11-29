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
            ('Reminded', 'o', [('Owen B.', 'Tomorrow 8:00 AM', 'Cedar Ln'), ('Chris M.', 'Tomorrow 11:00 AM', 'Ash St')]),
            ('Done', 'g', [('Sam W.', 'Today 10:00 AM', 'Lake Rd'), ('Ava L.', 'Today 1:30 PM', 'Hill St')])]
    tag = {'b': 'Confirmation sent', 'p': 'Replied C', 'o': 'Reminder sent', 'g': 'Showed up'}
    out = ''
    for name, c, cards in cols:
        cs = ''.join('<div class="xm-c ak-card"><b>%s</b><span>%s %s</span><span>%s %s</span><em class="ak-chip %s">%s</em></div>'
                     % (n, ak_ic('cal'), t, ak_ic('pin'), a, c, tag[c]) for n, t, a in cards)
        out += '<div class="xm-col"><p><i class="%s"></i>%s<span>%d</span></p>%s</div>' % (c, name, len(cards), cs)
    return '<div class="xm-bd"><div class="xm-bh"><b>Appointments</b><span class="ak-chip">This week</span><u>%s</u></div><div class="xm-cols">%s</div></div>' % (_EX, out)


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
    rs = ''.join('<div><b>%s</b><span>%s</span><em class="ak-chip %s">%s</em></div>' % r for r in rows)
    vis = '<div class="xm-tb ak-card"><div class="xm-tbh"><span>Customer</span><span>Appointment</span><span>Reply</span></div>%s</div>' % rs
    return ak_bigsplit('Moves without the phone call.', 'Customers confirm, move or cancel by replying. Your calendar keeps up.',
                       [('Confirmed by reply.', 'One letter back and it&rsquo;s marked confirmed.'), ('Moved by reply.', 'They pick a new time from the ones you have free.'),
                        ('Cancelled slots reoffered.', 'The gap goes to the next person who wanted it sooner.')], vis, cls='xm-b')


def _xm_spin():
    m = ('<div class="xm-ed"><div class="xm-e ak-card"><p>Message 1 &middot; When they book</p><b>Thanks {first name}, you&rsquo;re booked for {time}. Reply C to confirm.</b></div>'
         '<div class="xm-e ak-card k"><em>%s Writing</em><p>Message 2 &middot; <span>The day before, 7:00 PM</span></p><b class="ak-type" data-p="Hi {first name}, see you tomorrow at {time}. Reply M to move it.|Quick reminder: {crew} will be there at {time}. Pets inside, please.">Hi {first name}, see you tomorrow at {time}. Reply M to move it.</b></div>'
         '<div class="xm-add">+ Add a message</div></div>' % ak_ic('spark', 'p'))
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
