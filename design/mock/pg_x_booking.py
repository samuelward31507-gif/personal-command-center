# Booking, rebuilt on the kit. Signature: a text thread on the left books a slot that locks onto the week on the right. Prefix xb-.
AKNEW.add('booking')
_XB_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
_XB_JOBS = [(0, 1, 3, 'Pine Rd', 'Install', 'b'), (1, 0, 2, 'Elm Ave', 'Repair', 'o'), (1, 4, 2, 'Ash St', 'Estimate', 'p'),
            (2, 2, 2, 'Birch Ln', 'Repair', 'o'), (3, 0, 3, 'Maple Dr', 'Install', 'b'), (4, 1, 2, 'Hill St', 'Estimate', 'p'), (4, 4, 2, 'Lake Rd', 'Repair', 'o')]
_XB_OFFER = [(2, 5, 'Wed 1 PM'), (3, 6, 'Thu 2 PM'), (4, 6, 'Fri 2 PM')]
def _xb_week(live=True):
    hours = ''.join('<i style="top:%.2f%%">%s</i>' % (k * 100 / 9, h) for k, h in enumerate(['8', '9', '10', '11', '12', '1', '2', '3', '4']))
    jobs = ''.join('<b class="xb-j %s" style="left:%.2f%%;top:%.2f%%;height:%.2f%%">%s<span>%s</span></b>' % (c, d * 20, s * 100 / 9, n * 100 / 9 - 1.2, a, t) for d, s, n, a, t, c in _XB_JOBS)
    offer = ''.join('<b class="xb-o ak-h o%d" style="left:%.2f%%;top:%.2f%%;height:%.2f%%">%s</b>' % (k, d * 20, s * 100 / 9, 200 / 9 - 1.2, t) for k, (d, s, t) in enumerate(_XB_OFFER)) if live else ''
    new = '<b class="xb-j g xb-new ak-h" style="left:60%%;top:%.2f%%;height:%.2f%%">Jordan P.<span>Estimate &middot; 14 Oak St</span></b>' % (600 / 9, 200 / 9 - 1.2)
    return ('<div class="xb-wk"><div class="xb-dh">%s</div><div class="xb-gr"><div class="xb-hr">%s</div><div class="xb-cs">%s%s%s%s</div></div></div>'
            % (''.join('<span>%s</span>' % d for d in _XB_DAYS), hours, ''.join('<em style="left:%d%%"></em>' % (k * 20) for k in range(1, 5)), jobs, offer, new if live else ''))
def _xb_hero():
    thread = ('<div class="xb-th"><div class="xb-tt"><i>J</i><div><b>Jordan P.</b><span>Text &middot; new lead</span></div></div><div class="xb-ms">'
              '<p class="xb-m in ak-h m1">Need an estimate for a replacement. 14 Oak St.</p>'
              '<p class="xb-m out ak-h m2">Thanks Jordan. Pick a time that suits you:<span class="xb-ch">%s</span></p>'
              '<p class="xb-m in ak-h m3">Thu 2 PM works.</p>'
              '<p class="xb-m out ak-h m4">Booked for Thursday, 2:00 PM. You&rsquo;ll get a reminder the night before.</p></div></div>'
              % ''.join('<u class="c%d">%s</u>' % (k, t) for k, (d, s, t) in enumerate(_XB_OFFER)))
    toast = '<div class="xb-to ak-h">%s<div><b>Added to your calendar</b><span>Thu 2:00 PM &middot; 14 Oak St</span></div></div>' % ak_ic('cal', 'g')
    inner = ak_win('<div class="xb-hw">%s<div class="xb-cal"><div class="xb-ct"><b>This week</b><em class="ak-chip">Your calendar</em></div>%s</div>%s</div>' % (thread, _xb_week(), toast), who='Booking')
    steps = [['wait', 500], ['add', '.m1', 'on', 900], ['add', '.m2', 'on', 300], ['add', '.o0', 'on', 120], ['add', '.o1', 'on', 120], ['add', '.o2', 'on', 900],
             ['move', '.xb-ch .c1', 900], ['click', '.xb-ch .c1'], ['add', '.xb-ch .c1', 'k', 300], ['add', '.m3', 'on', 600],
             ['rm', '.o0', 'on', 0], ['rm', '.o2', 'on', 0], ['add', '.o1', 'lk', 500], ['rm', '.o1', 'on', 0], ['add', '.xb-new', 'on', 500], ['add', '.m4', 'on', 400], ['add', '.xb-to', 'on', 3200]]
    return ak_play(inner, steps, cls='xb-pl')
def _xb_panel(kind):
    if kind == 'offer':
        return ('<div class="xb-p1"><div class="xb-day"><b>Thursday</b>%s</div></div>' % ''.join(
            '<div class="xb-r %s"><i>%s</i><span>%s</span></div>' % (c, t, x) for t, x, c in [
                ('8:00', 'Maple Dr &middot; Install', 'b'), ('11:00', 'Drive, 25 min', 'dr'), ('11:30', 'Lunch', 'gy'), ('2:00', 'Open, offered to Jordan', 'of'), ('4:00', 'Drive home', 'dr')]))
    if kind == 'lock':
        return ('<div class="xb-p2"><div class="xb-lk ak-card">%s<div><b>Thu 2:00 PM is held</b><span>For Jordan P. until they confirm. Nobody else can take it.</span></div></div>'
                '<div class="xb-lk2"><s>Dana R. asked for Thu 2 PM</s><b>Offered Thu 3:30 PM instead</b></div></div>' % ak_ic('lock', 'b'))
    return ('<div class="xb-p3"><p class="xb-m out">Reminder: estimate tomorrow, Thu 2:00 PM at 14 Oak St. Reply C to confirm or M to move it.</p><p class="xb-m in">C</p>'
            '<em class="ak-chip g">Confirmed</em></div>')

def _xb_story_vis():
    days = ''.join('<span>%s</span>' % d for d in _XB_DAYS)
    base = [(0, 1, 3, 'Pine Rd', 'Install', 'b'), (2, 2, 2, 'Birch Ln', 'Repair', 'o'), (4, 4, 2, 'Lake Rd', 'Repair', 'o')]
    new = [(1, 0, 2, 'Jordan P.', 'Estimate', 1), (3, 5, 2, 'Dana R.', 'Estimate', 1), (1, 4, 2, 'Owen B.', 'Estimate', 2), (3, 1, 2, 'Lena K.', 'Estimate', 2), (0, 5, 2, 'Chris M.', 'Estimate', 3), (4, 0, 2, 'Priya S.', 'Estimate', 3)]
    blk = lambda d, st, n, a, t, c, extra='': '<b class="xb-j %s %s" style="left:%.2f%%;top:%.2f%%;height:%.2f%%">%s<span>%s</span></b>' % (c, extra, d * 20, st * 100 / 9, n * 100 / 9 - 1.4, a, t)
    out = ''.join(blk(*b) for b in base)
    out += ''.join(blk(d, st, n, a, t, 'g', 'xbs-n w%d' % w) + '<i class="xbs-bell w%d" style="left:calc(%.2f%% + 20%% - 26px);top:calc(%.2f%% + 4px)"></i>' % (w, d * 20, st * 100 / 9) for d, st, n, a, t, w in new)
    out += ''.join('<i class="xbs-dr" style="left:%.2f%%;top:%.2f%%;height:%.2f%%"></i>' % (d * 20, st * 100 / 9, 100 / 9 - 1.4) for d, st in [(0, 4), (1, 2), (2, 4), (3, 3), (4, 2)])
    leads = ''.join('<u class="xbs-l w%d">%s</u>' % (w, a) for d, st, n, a, t, w in new)
    return ('<div class="xbs"><div class="xbs-top"><b>This week</b><div class="xbs-ls">%s</div><em class="ak-chip g xbs-full">Week full &middot; no phone tag</em></div>'
            '<div class="xbs-dh">%s</div><div class="xbs-cs">%s%s</div></div>' % (leads, days, ''.join('<em style="left:%d%%"></em>' % (k * 20) for k in range(1, 5)), out))
BOOKING = (ak_hero_center('Booking', 'Booked on your calendar.<br>Without the phone tag.', 'Serious leads pick a time you are actually free, get reminded, and show up.', below=_xb_hero(), cls='xb-h')
           + ak_chapters([
               ('Offer', 'Three real times.', 'Not a link to a calendar.', _xb_panel('offer'), [('Checks your week', 'Your hours, your booked jobs and the drive between them.'), ('Sends it in your words', 'Times you can actually do, in a text that sounds like you.')]),
               ('Lock', 'They tap one. It locks.', 'Nobody else gets it.', _xb_panel('lock'), [('Held while they confirm', 'Two people asking for one slot never both get it.'), ('Lands on your calendar', 'With the address and the job, so the crew sees it too.')]),
               ('Remind', 'Reminded the night before.', 'They confirm with one letter.', _xb_panel('remind'), [('Reply C to confirm', 'Or M to pick a new time without calling you.'), ('Moves rebook themselves', 'The freed slot goes to the next lead who needs one.')])])
           + ak_story('Watch a week fill up.', 'Without you picking up the phone.', [
               ('Monday morning', 'A few jobs on the calendar and room for more.'),
               ('Leads say yes', 'From calls, messages and your website, each gets three real times.'),
               ('Each one picks', 'The slot locks the moment they tap it, so nothing is double-booked.'),
               ('Reminders go out', 'The night before, every booking gets a reminder they confirm with one letter.'),
               ('A full week', 'Drive time kept between jobs, and not one round of phone tag.')], _xb_story_vis(), cls='xbs-so')
           + ak_quote('56% of homeowners want a reminder the day before their appointment, and 69% want a confirmation the moment they book.', 'A booking is not done when they pick a time.', 'Housecall Pro', 'Homeowner survey', 'https://www.housecallpro.com/wp-content/uploads/2022/09/2020-consumer-survey-ebook.pdf')
           + ak_vgrid('Built for the messy weeks.', 'The normal days and the awkward ones, each handled the same way every time.', [
 (mc('Thu 2:00 PM', 'Refilled', 'Slot opened', mc_flow('Cancelled', 'Dana R.', 'g'), 'b'), 'A slot just opened', 'It is offered to the next lead who needs one.'),
 (mc('Owen B.', 'Moved', 'Wed to Fri', mc_chat([('i', 'Can we move it to Friday?'), ('o', 'Fri 9:00 or 1:00?')]), 'p'), 'They need to move it', 'They reply to the text and pick a new time.'),
 (mc('Fri 9:00 AM', 'First to confirm', 'Two people', mc_list([('Kim L.', 'Booked'), ('Ana G.', 'Offered Fri 1:00')]), 'o'), 'Two people, one slot', 'The first to confirm gets it. The other gets the next.'),
 (mc('Install', 'In order', 'Two visits', mc_steps([('Tue', 'Measure', 1), ('Thu', 'Install', 1)], 'g'), 'g'), 'A job needing two visits', 'Both are booked together, in order.'),
 (mc('Arvada', 'Clustered', 'Tuesday', mc_bars([1, 4, 0, 1, 0], 'b', ['M', 'T', 'W', 'T', 'F'], 1), 'b'), 'Far from your other jobs', 'Steered to a day you are already in that area.'),
 (mc('Your calendar', 'Only you', 'Big install', mc_toggles([('Crew calendars', 0), ('Your calendar', 1)]), 'p'), 'A job that needs you', 'Only booked into your own calendar.'),
 (mc('Weekends', 'Closed', 'Only if opened', mc_cal((0, 6), (3, 10, 17)), 'o'), 'Weekends and holidays', 'Only booked if you have opened them.'),
 (mc('Asked for Mon 7 AM', 'Nearest offered', 'Mon 8:00 AM', mc_chips(['Mon 8:00', 'Mon 10:00', 'Tue 7:30']), 'g'), 'A time you do not have', 'It offers the closest ones instead.')], 4)
           + ak_grid4('Runs on your rules.', 'Set once, changed any time.', [
               ('Hours', mc('Your hours', 'Mon&ndash;Sat', '7 AM &ndash; 5 PM', mc_bars([10, 10, 10, 10, 10, 6, 1], 'b', ['M', 'T', 'W', 'T', 'F', 'S', 'S'], 0), 'b'), 'Your hours', 'Only the times you work.'), ('Drive', mc('Between jobs', 'By area', '20&ndash;45 min', mc_rows([('Same area', '20 min', 44, 'o'), ('Across town', '45 min', 100, 'o')]), 'o'), 'Your drive time', 'Room between jobs, by area.'),
               ('Length', mc('Job lengths', '3 kinds', '1&ndash;6 hours', mc_rows([('Estimate', '1 hr', 17, 'p'), ('Repair', '2 hrs', 33, 'p'), ('Full job', '6 hrs', 100, 'p')]), 'p'), 'Your job lengths', 'Each kind of job gets its own time.'), ('Off', mc('This month', 'Sundays off', '8 booked', mc_cal((0,), (2, 4, 10, 12, 16, 19, 23, 25)), 'g'), 'Your days off', 'Blocked means blocked.')])
           + ak_faq('Questions.', [
               ('Does it use my calendar?', 'Yes. It reads the calendar you already use and books into it, so there is one calendar for you and the crew.'),
               ('Can I approve bookings first?', 'Yes. Hold every booking for your yes, or let it book on its own.'),
               ('What if they never confirm?', 'It follows up once, then frees the slot for someone else if they still do not answer.'),
               ('Can I pause it?', 'Any time, for a day or a week.')])
           + CL + ak_js())
