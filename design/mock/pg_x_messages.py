# Messages and DMs, laid out like Attio's homepage: centred hero over a big product window with panels either side,
# then the platform section (a chapter list stuck on the left, each chapter a heading, a big panel and two points). Prefix xs-.
AKNEW.add('social-messages')
_XS_CH = [('fb', 'Facebook', '#266df0'), ('ig', 'Instagram', '#e5487d'), ('gp', 'Google', '#1a9f4f'), ('tx', 'Text', '#6e56cf'), ('em', 'Email', '#e8833a')]


def _xs_dot(k):
    d = dict((a, (b, c)) for a, b, c in _XS_CH)[k]
    return '<i class="xs-ch" style="background:%s" title="%s"></i>' % (d[1], d[0])


def _xs_hero():
    convs = [('ig', 'Maya L.', 'Do you do weekend estimates?', '0:08', 'Replied'), ('fb', 'Jordan P.', 'Thursday at 2 works.', '2 min', 'Booked'),
             ('gp', 'Visitor', 'Are you open on Saturdays?', '6 min', 'Replied'), ('tx', 'Dana R.', 'Can you resend the invoice?', '14 min', 'For you'), ('em', 'Owen B.', 'Thanks, see you Monday.', '1 h', 'Done')]
    tags = {'Replied': 'b', 'Booked': 'g', 'For you': 'o', 'Done': ''}
    ls = ''.join('<div class="xs-cv%s">%s<div><b>%s</b><span>%s</span></div><em>%s</em><u class="ak-chip %s">%s</u></div>'
                 % (' on' if k == 0 else '', _xs_dot(c), n, m, t, tags[s], s) for k, (c, n, m, t, s) in enumerate(convs))
    th = ('<div class="xs-th"><div class="xs-thh">%s<b>Maya L.</b><span>via Instagram</span></div>'
          '<p class="i">Hi, do you do weekend estimates? Our place is in Arvada.</p>'
          '<p class="o">Hi Maya, yes, Saturdays 8 to 1, and Arvada is in our area. I have Sat at 9 or 11. Which works?</p><em class="xs-tm">Replied in 8 seconds</em>'
          '<p class="i">11 please</p><div class="xs-bk">%s<b>Booked &middot; Sat 11:00 AM</b></div></div>' % (_xs_dot('ig'), ak_ic('cal', 'g')))
    side = ''.join('<span>%s%s</span>' % (_xs_dot(a), b) for a, b, c in _XS_CH)
    win = ak_win('<div class="xs-wb"><aside><p>Inbox</p>%s</aside><div class="xs-l">%s</div>%s</div>' % (side, ls, th), 'Messages', cls='xs-win')
    fl = ('<div class="xs-fl l ak-card">%s<div><b>New message</b><span>Instagram &middot; just now</span></div></div>'
          '<div class="xs-fl r ak-card">%s<div><b>Replied in 8 seconds</b><span>Average today: 11 seconds</span></div></div>' % (ak_ic('msg', 'p'), ak_ic('bolt', 'g')))
    return ak_hero_center('Messages', 'Every message answered. One inbox.', 'Facebook, Instagram, your Google profile, texts and email land in one place and get a reply in seconds.',
                          below='<div class="xs-hw">%s%s</div>' % (fl, win), cls='xs-h')


def _xs_chapters():
    def panel(inner, c=''):
        return '<div class="xs-pn %s">%s</div>' % (c, inner)
    c1 = panel('<div class="xs-race"><div><span>Your reply</span><i class="a" style="--w:.06"></i><b>8 sec</b></div><div><span>Typical business</span><i style="--w:1"></i><b>11 h 54 m</b></div></div>'
               '<p class="xs-pc">Time to a first personal reply. Typical figure from Workato&rsquo;s study of 114 companies.</p>')
    c2 = panel('<div class="xs-qs">%s</div>' % ''.join('<div class="ak-card"><em>%s</em><b>%s</b><span>%s</span></div>' % x for x in [
        ('Asked', 'Which town is the job in?', 'Arvada'), ('Asked', 'What kind of job?', 'Repair, side gate'), ('Asked', 'Any photos?', '2 photos sent')]))
    c3 = panel('<div class="xs-bkp"><p class="i">Can someone come look this week?</p><p class="o">I have Thu at 2 or Fri at 8. Which suits you?</p>'
               '<div class="xs-slots"><span>Thu 2 PM</span><span class="on">Fri 8 AM</span></div><div class="xs-bk">%s<b>Booked &middot; Fri 8:00 AM</b></div></div>' % ak_ic('cal', 'g'))
    c4 = panel('<div class="xs-ho ak-card"><p>%s Passed to you &middot; 3:12 PM</p><b>Dana R. &middot; Text</b><span>Wants to change the colour on the quote. Needs your call.</span>'
               '<div><em class="ak-chip o">For you</em><em class="ak-chip">Summary attached</em></div></div>' % ak_ic('user', 'o'))
    c5 = panel('<div class="xs-fu">%s</div>' % ''.join('<div class="ak-card%s"><em>%s</em><p>%s</p></div>' % x for x in [
        ('', 'Day 1', 'Hi Maya, just checking you saw the times for Saturday?'), (' g', 'Replied', 'Sorry, yes, 11 is great.')]))
    chs = [('Reply in seconds', 'Reply in seconds.', 'Before they message the next company.', c1, [('Every channel, one speed.', 'Facebook at midnight gets the same answer as a text at noon.'), ('In your words.', 'Your answers, your tone, your sign-off.')]),
           ('Ask your questions', 'Ask your questions.', 'The same ones you&rsquo;d ask, every time.', c2, [('Area, job and timing.', 'Asked in a natural back-and-forth.'), ('Photos when it helps.', 'So you see the job before you drive.')]),
           ('Book the visit', 'Book the visit.', 'From your real calendar, in the same chat.', c3, [('No back and forth.', 'Real times, picked in one reply.'), ('Reminders follow.', 'The booking gets a confirmation and a reminder.')]),
           ('Hand it to you', 'Hand it to you.', 'Anything that needs you comes to you, summed up.', c4, [('A summary, not a scroll.', 'Read two lines, not forty messages.'), ('Reply from anywhere.', 'Answer from your phone. It lands in the right chat.')]),
           ('Follow up', 'Follow up.', 'Quiet conversations get a polite nudge.', c5, [('Once, politely.', 'Never a pest.'), ('Stops when they reply.', 'Or when you say so.')])]
    return ak_chapters(chs, cls='xs-ch2')


SOCIAL = (_xs_hero()
          + ak_stat('Every minute a message waits costs you.', 'In one study of 114 companies, the average first personal reply took nearly 12 hours.', '11:54',
                    'hours and minutes the average company took to send a personal reply to a new lead.', _SRC['workato'][0], _SRC['workato'][1],
                    left=('<div class="xs-lad">%s</div>' % ''.join('<div><b>%s</b><p>%s <a href="%s" rel="nofollow noopener" target="_blank">%s</a></p></div>' % (a, b, _SRC[s][1], _SRC[s][0]) for a, b, s in [
                        ('5 min', 'Reach them here and you are 21 times more likely to qualify them than at 30 minutes.', 'mit'),
                        ('1 hour', 'Past an hour, the odds fall sevenfold compared with a reply inside it.', 'hbr')])), cls='xs-st')
          + _xs_chapters()
          + ak_dark('Runs on', 'Every channel.', [('msg', 'Facebook.', 'Messages to your page.'), ('cam', 'Instagram.', 'Direct messages.'), ('pin', 'Google.', 'Enquiries from your profile.'),
                                                  ('phone', 'Text.', 'Your business number.'), ('mail', 'Email.', 'Your enquiries inbox.')], art='curtain')
          + CL + ak_js())
