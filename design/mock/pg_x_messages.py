# Messages and DMs, laid out like Attio's homepage: centred hero over a big product window with panels either side,
# then the platform section (a chapter list stuck on the left, each chapter a heading, a big panel and two points). Prefix xs-.
AKNEW.add('social-messages')
_XS_CH = [('fb', 'Facebook', '#266df0'), ('ig', 'Instagram', '#e5487d'), ('gp', 'Google', '#1a9f4f'), ('tx', 'Text', '#6e56cf'), ('em', 'Email', '#e8833a')]


def _xs_dot(k):
    d = dict((a, (b, c)) for a, b, c in _XS_CH)[k]
    return '<i class="xs-ch" style="background:%s" title="%s"></i>' % (d[1], d[0])


def _xs_hero():
    convs = [('ig', 'Maya L.', 'Do you do weekend estimates?', 'now', 'b', 'New', ' xs-nw ak-h'), ('fb', 'Jordan P.', 'Thursday at 2 works.', '2 min', 'g', 'Booked', ''),
             ('gp', 'Visitor', 'Are you open on Saturdays?', '6 min', 'b', 'Replied', ''), ('tx', 'Dana R.', 'Can you resend the invoice?', '14 min', 'o', 'For you', ''),
             ('em', 'Owen B.', 'Thanks, see you Monday.', '1 h', '', 'Done', ''), ('fb', 'Chris M.', 'What areas do you cover?', '2 h', 'b', 'Replied', '')]
    ls = ''.join('<div class="xs-cv%s">%s<div><b>%s</b><span class="xs-lm">%s</span></div><em>%s</em><u class="ak-chip %s xs-lc">%s</u></div>'
                 % (x, _xs_dot(c), n, m, t, cl, st) for c, n, m, t, cl, st, x in convs)
    nav = ('<div class="xs-nv"><p class="xs-nh">%s<b>Inbox</b></p><span class="on">%s All messages<em>12</em></span><span>%s Needs you<em>1</em></span><p class="xs-ns">Channels</p>%s</div>'
           % (_MK, ak_ic('msg'), ak_ic('user'), ''.join('<span>%s%s<em>%d</em></span>' % (_xs_dot(a_), b_, n_) for (a_, b_, c_), n_ in zip(_XS_CH, [3, 4, 1, 3, 1]))))
    th = ('<div class="xs-th"><div class="xs-thh">%s<b>Maya L.</b><span>via Instagram</span><em class="ak-chip">Arvada</em></div>'
          '<div class="xs-em ak-g">Pick a conversation</div>'
          '<p class="i ak-h t0">Hi, do you do weekend estimates? Our place is in Arvada.</p>'
          '<p class="o ak-h t1">Hi Maya, yes, Saturdays 8 to 1, and Arvada is in our area. I have Sat at 9 or 11. Which works?</p><em class="xs-tm ak-h t2">%s Replied in 8 seconds</em>'
          '<p class="i ak-h t3">11 please</p><div class="xs-bk ak-h t4">%s<b>Booked &middot; Sat 11:00 AM</b></div>'
          '<div class="xs-cmp"><span>Reply to Maya&hellip;</span><b>%s</b></div></div>' % (_xs_dot('ig'), ak_ic('bolt'), ak_ic('cal', 'g'), ak_ic('up')))
    body = '<div class="xs-wb">%s<div class="xs-l"><div class="xs-lh"><b>All messages</b><span class="ak-chip">Today</span></div>%s</div>%s</div>' % (nav, ls, th)
    steps = [['wait', 700], ['add', '.xs-nw', 'on', 1000], ['move', '.xs-nw', 900], ['click', '.xs-nw'], ['add', '.xs-nw', 'sel', 200], ['add', '.t0', 'on', 900], ['add', '.t1', 'on', 500],
             ['add', '.t2', 'on', 0], ['text', '.xs-nw .xs-lc', 'Replied', 1500], ['add', '.t3', 'on', 600], ['add', '.t4', 'on', 0], ['text', '.xs-nw .xs-lc', 'Booked', 0],
             ['rm', '.xs-nw .xs-lc', 'b', 0], ['add', '.xs-nw .xs-lc', 'g', 0], ['text', '.xs-nw .xs-lm', 'Booked Sat 11 AM', 700], ['move', '.t4', 900], ['wait', 1800], ['cur', 90, 92, 700], ['wait', 500]]
    win = ak_win(ak_play(body, steps, cls='xs-pl'), 'Messages', cls='xs-win')
    return ak_hero_center('Messages', 'Every message answered. One inbox.', 'Facebook, Instagram, your Google profile, texts and email land in one place and get a reply in seconds.',
                          below='<div class="xs-hw">%s</div>' % win, cls='xs-h')


def _xs_chapters():
    def pw(inner, who):
        return '<div class="xs-pn">%s</div>' % ak_win(inner, who, cls='xs-pw')
    rows = [('ig', 'Maya L.', '0:08'), ('fb', 'Jordan P.', '0:06'), ('gp', 'Visitor', '0:11'), ('tx', 'Dana R.', '0:07'), ('em', 'Owen B.', '0:09')]
    c1 = pw('<div class="xs-p1"><div class="xs-race"><div><span>Your reply</span><i class="a" style="--w:.06"></i><b>8 sec</b></div><div><span>Typical business</span><i style="--w:1"></i><b>11 h 54 m</b></div></div>'
            '<div class="xs-rl"><p>First replies today</p>%s</div><p class="xs-pc">Typical figure from Workato&rsquo;s study of 114 companies.</p></div>'
            % ''.join('<div>%s<b>%s</b><span class="ak-chip g">%s</span></div>' % (_xs_dot(c), n, t) for c, n, t in rows), 'Response times')
    c2 = pw('<div class="xs-p2"><div class="xs-cht"><p class="o">Which town is the job in?</p><p class="i">Arvada</p><p class="o">What kind of job is it?</p><p class="i">A repair round the side</p>'
            '<p class="o">Could you send a photo or two?</p><div class="xs-ph"><i></i><i></i></div></div>'
            '<div class="xs-ld"><p>Lead details</p>%s</div></div>' % ''.join('<div><span>%s</span><b>%s</b></div>' % x for x in [('Name', 'Maya L.'), ('Town', 'Arvada'), ('Job', 'Gate repair'), ('Photos', '2'), ('Fit', '<em class="ak-chip g">Good fit</em>')]), 'Maya L.')
    days = ['Thu', 'Fri', 'Sat', 'Mon']
    cal = ''.join('<div><p>%s</p>%s</div>' % (d, ''.join('<i class="%s">%s</i>' % (('on' if (d == 'Fri' and t == '8 AM') else ('x' if (d, t) in [('Thu', '10 AM'), ('Sat', '8 AM'), ('Mon', '2 PM')] else '')), t) for t in ['8 AM', '10 AM', '2 PM'])) for d in days)
    c3 = pw('<div class="xs-p3"><div class="xs-cht"><p class="i">Can someone come look this week?</p><p class="o">I have Thu at 2 or Fri at 8. Which suits you?</p><p class="i">Fri 8 please</p>'
            '<div class="xs-bk">%s<b>Booked &middot; Fri 8:00 AM</b></div></div><div class="xs-cal"><p>Your calendar</p><div>%s</div></div></div>' % (ak_ic('cal', 'g'), cal), 'Booking')
    c4 = pw('<div class="xs-p4"><div class="xs-ho"><p>%s Needs you &middot; 3:12 PM</p><b>Dana R. &middot; Text</b><span>Wants to change the colour on the quote. Prefers a call after 5.</span>'
            '<div><em class="ak-chip o">For you</em><em class="ak-chip">Summary of 14 messages</em></div></div>'
            '<div class="xs-rp"><p class="o">Sure Dana, I&rsquo;ll call you at 5:15.</p><div class="xs-cmp"><span>Reply from your phone&hellip;</span><b>%s</b></div></div></div>' % (ak_ic('user', 'o'), ak_ic('up')), 'Needs you')
    seq = [('Day 0', 'Hi Maya, here are the times for Saturday.', ''), ('Day 1', 'Just checking you saw the times for Saturday?', ''), ('Replied', 'Sorry, yes, 11 is great.', ' g'), ('Stopped', 'No more nudges. She replied.', ' x')]
    c5 = pw('<div class="xs-p5">%s</div>' % ''.join('<div class="xs-sq%s"><em>%s</em><p>%s</p></div>' % (c, a_, b_) for a_, b_, c in seq), 'Follow-up')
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
          + ak_vgrid('Runs on', 'every channel.', [
 (mc('Facebook', 'Replied', '6 sec', mc_chat([('i', 'Do you do repairs?'), ('o', 'We do. Want a time this week?')]), 'b'), 'Facebook.', 'Messages to your page.'),
 (mc('Instagram', 'Replied', '9 sec', mc_chat([('i', 'How much for a repair?'), ('o', 'Depends on size. Can I get a photo?')]), 'p'), 'Instagram.', 'Direct messages.'),
 (mc('Google', 'Replied', '7 sec', mc_chat([('i', 'Are you open Saturday?'), ('o', 'Yes, 8 to 2. Book a slot?')]), 'g'), 'Google.', 'Enquiries from your profile.'),
 (mc('Text', 'Replied', '5 sec', mc_chat([('i', 'Can someone come out Thursday?'), ('o', 'Thu 2 PM or 4 PM?')]), 'o'), 'Text.', 'Your business number.'),
 (mc('Email', 'Replied', '1 min', mc_doc('Re: Quote request', [92, 80, 46]), 'r'), 'Email.', 'Your enquiries inbox.'),
 (mc('All channels', 'One inbox', '5 threads', mc_rows([('Facebook', '2', 40, 'b'), ('Google', '2', 40, 'g'), ('Text', '1', 20, 'o')]), 'g'), 'One inbox.', 'Every thread in one place.')], 3, dark=True)
          + CL + ak_js())
