# Service reminders, rebuilt on the kit. Signature: a job's timeline runs forward two years to its due date, a reminder goes out and the visit books itself. Prefix xz-.
AKNEW.add('maintenance-reminders')
def _xz_hero():
    marks = ''.join('<i class="xz-tk" style="left:%d%%"><span>%s</span></i>' % (k * 25, y) for k, y in enumerate(['Jun 2025', 'Dec 2025', 'Jun 2026', 'Dec 2026', 'Jun 2027']))
    tl = ('<div class="xz-tl"><div class="xz-ln"><i class="xz-fill"></i>%s<b class="xz-a">Job finished<em>Split Rail Dr &middot; Upgraded</em></b><b class="xz-b ak-h">Service due<em>Two years later</em></b><u class="xz-now"></u></div></div>' % marks)
    phone = ('<div class="xz-ph ak-h"><p class="xz-m">Your install on Split Rail Dr is two years old this month, which is when it&rsquo;s due for service. Want us to do it?</p>'
             '<div class="xz-ts"><u class="t0">Tue 9 AM</u><u class="t1">Wed 2 PM</u><u class="t2">Thu 11 AM</u></div><em class="ak-chip g ak-h xz-bk">Visit booked, Wed 2 PM</em></div>')
    inner = ak_win('<div class="xz-hw">%s%s</div>' % (tl, phone), who='Service reminders')
    steps = [['wait', 700], ['add', '.xz-ln', 'run', 2200], ['add', '.xz-b', 'on', 500], ['add', '.xz-ph', 'on', 1100],
             ['move', '.xz-ts .t1', 800], ['click', '.xz-ts .t1'], ['add', '.xz-ts .t1', 'k', 300], ['add', '.xz-bk', 'on', 3400]]
    return ak_play(inner, steps, cls='xz-pl')
def _xz_year():
    data = [(3, 1), (4, 1), (8, 0), (10, 0), (11, 0), (9, 1), (8, 1), (7, 2), (5, 3), (3, 4), (2, 4), (2, 3)]
    m = 'JFMAMJJASOND'
    bars = ''.join('<div class="xz-c"><i class="r" style="height:%d%%"></i><i class="n" style="height:%d%%"></i><span>%s</span></div>' % (r * 8, n * 8, m[k]) for k, (n, r) in enumerate(data))
    return ('<div class="xz-yr ak-card"><div class="xz-yh"><b>A year of work</b><span><i class="n"></i>New jobs<i class="r"></i>Repeat visits</span></div><div class="xz-bars">%s</div><p class="xz-nt">Example business, sample data</p></div>' % bars)

def _xz_story_vis():
    jobs = [('Split Rail Dr', 'Install', 'Jun 2025', 'Jun 2027', 2), ('Elm Ave', 'Repair', 'Aug 2025', 'Aug 2026', 1), ('Oak St', 'Upgrade', 'Oct 2025', 'Oct 2026', 1), ('Hill St', 'Install', 'Jan 2026', 'Jan 2028', 2)]
    rows = ''.join('<div class="xzs-r"><div><b>%s</b><span>%s &middot; done %s</span></div><em class="xzs-due">Due %s</em><em class="xzs-sent">Reminder sent</em><em class="xzs-bk">Booked</em></div>' % (a, t, d, du) for a, t, d, du, n in jobs)
    m = 'JFMAMJJASOND'; base = [3, 4, 8, 10, 11, 9, 8, 7, 5, 3, 2, 2]; rep = [2, 2, 1, 0, 0, 1, 1, 2, 3, 4, 4, 3]
    bars = ''.join('<div class="xzs-c"><i class="n" style="height:%d%%"></i><i class="p" style="height:%d%%"></i><span>%s</span></div>' % (b * 7, r * 7, m[k]) for k, (b, r) in enumerate(zip(base, rep)))
    return '<div class="xzs"><div class="xzs-ls">%s</div><div class="xzs-ch"><b>Your year</b><div class="xzs-bars">%s</div></div><p class="xzs-lb">Example business, sample data</p></div>' % (rows, bars)
MAINT = (ak_hero_center('Service reminders', 'Reminded when it is time.<br>Booked from the message.', 'Servicing, seasonal checks and inspections get a reminder when they are due, with times to pick from.', below=_xz_hero(), cls='xz-h')
         + ak_bigsplit('A steady off-season.', 'Repeat work fills the weeks new jobs do not.', [
             ('Due dates from the job', 'Set when the job is finished, by the type of work.'), ('Service plans', 'If you sell them, renewals and visits run themselves.')], _xz_year())
         + ak_story('Finished jobs become next year&rsquo;s work.', 'Nobody has to remember a thing.', [
             ('Jobs you finished', 'Every one of them will need a visit again.'), ('Each gets a due date', 'Set by the type of work the day it is done.'),
             ('Reminders go out when due', 'With open times from your calendar.'), ('Visits get booked', 'From the message, without a call.'),
             ('The off-season fills', 'Repeat visits land in the months that used to be quiet.')], _xz_story_vis())
         + ak_steps('From a finished job to the next visit.', 'Set once per type of work.', [
             ('Job finished', 'The next service date is set by the type of work.'), ('Due', 'A reminder goes out in your words.'),
             ('Times offered', 'Real open times from your calendar.'), ('Booked', 'The visit lands on your calendar the same week.')])
         + ak_vgrid('Every situation, and what happens.', 'Handled the same way every time.', [
 (mc('Owen B.', 'No answer', 'Next season', mc_steps([('Mar 2', 'Reminder sent', 1), ('Mar 9', 'One more', 1), ('Oct 1', 'Waits for fall', 0)], 'b'), 'b'), 'They do not answer', 'One more reminder, then it waits for next season.'),
 (mc('14 Oak St', 'Moved', 'New owner', mc_flow('Jordan P.', 'Ask new owner', 'g'), 'g'), 'They moved house', 'The reminder stops, and the new owner can be asked.'),
 (mc('Priya S.', 'Pushed', 'May', mc_chat([('i', 'Not yet, maybe May?'), ('o', 'Done, we will ask in May.')]), 'p'), 'Not ready yet', 'Pushed to the month they pick.'),
 (mc('Service plan', 'Auto-booked', '2 visits a year', mc_cal((0,), (8, 22)), 'o'), 'A plan customer', 'Visits book themselves on the plan dates.'),
 (mc('Before the season', 'On time', 'Sent Sept 15', mc_bars([2, 3, 9, 14, 6, 2], 'b', ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], 2), 'b'), 'Seasonal work', 'Sent before the season, not during it.'),
 (mc('Visit', 'Routed', 'Crew B', mc_list([('Area', 'Golden'), ('Covered by', 'Crew B'), ('Booked', 'Tue 9:00 AM')]), 'g'), 'A different crew member', 'The visit goes to whoever covers that area.')], 3)
         + ak_faq('Questions.', [
             ('How does it know when something is due?', 'You tell us how often each kind of work needs doing. The date is set when the job is finished.'),
             ('Can I offer a service plan?', 'Yes, if you sell them. Renewals and visits then run on their own.'),
             ('Will it remind people who already booked?', 'No. Once a visit is on the calendar, the reminders stop.'),
             ('Does it work for old jobs?', 'Yes. Past jobs from your records get due dates during the build.')])
         + CL + ak_js())
