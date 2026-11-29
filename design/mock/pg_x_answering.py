# Answering, laid out like Attio's MCP page. Prefix xa-.
# 1 centred hero: a missed-call card in the middle with the places leads come from orbiting it, soft light
# 2 split: "Nothing gets lost when you can't pick up", three ruled rows on the right
# 3 "Your business, wherever you are": a big inbox window, the text back and the booking
# 4 three-up: replies, collects the details, books or passes to you
# 5 big-number proof: unanswered calls
# 6 numbered steps: live in a day
AKNEW.add('answering')


def _xa_hero():
    orb = [('phone', 'b', 0), ('msg', 'p', 60), ('globe', 'g', 120), ('mail', 'o', 180), ('star', 'o', 240), ('bolt', 'b', 300)]
    o = ''.join('<span class="xa-o" style="--a:%ddeg">%s</span>' % (a, ak_ic(i, c)) for i, c, a in orb)
    card = ('<div class="xa-mc ak-card"><div class="xa-m1">%s<div><b>Missed call &middot; (555) 014-2290</b><span>While you were on a job &middot; 2:14 PM</span></div></div>'
            '<div class="xa-m2"><em>Texted back &middot; 4 seconds later</em><p>Hi, it&rsquo;s your business. Sorry we missed you, we&rsquo;re on a job. What can we help with?</p></div></div>' % ak_ic('phone', 'o'))
    stage = '<div class="xa-st" aria-hidden="true"><div class="xa-ring">%s</div></div>' % o
    return ak_hero_center('Answering', 'Every missed call gets a text back.', 'A text from your business number, in seconds. No robot on the phone, just a quick, friendly message. After hours, on weekends and while you&rsquo;re on a job.',
                          around=stage, cls='xa-h', after=card)


def _xa_rows():
    rows = [('bolt', 'Back in seconds.', 'A text goes out before they&rsquo;ve had time to dial the next company.'),
            ('msg', 'In your words.', 'You write the reply once. Every caller gets it, the way you&rsquo;d say it.'),
            ('phone', 'From your number.', 'The text comes from the number they called, so they know who it is.')]
    r = ''.join('<div class="xa-r">%s<div><b>%s</b><p>%s</p></div></div>' % (ak_ic(i, 'ln'), a, b) for i, a, b in rows)
    return ('<section class="xa-s"><div class="w xa-si"><div class="xa-sl">%s</div><div class="xa-sr">%s</div></div></section>'
            % (ak_h('Nothing gets lost when you can&rsquo;t pick up.', 'Every caller hears from you, without you stopping work.'), r))


def _xa_inbox():
    convs = [('J', 'Jordan P.', 'Missed call &middot; texted back', 'now', 'b', 'Texted', ' xa-nw ak-h'), ('#', '(555) 014-7781', 'Missed call &middot; texted back', '1:02 PM', 'b', 'Texted', ''),
             ('D', 'Dana R.', 'Can you send the invoice again?', '11:40 AM', 'o', 'For you', ''), ('O', 'Owen B.', 'Thanks, see you Monday.', 'Yesterday', '', 'Done', ''),
             ('L', 'Lena K.', 'Perfect, thank you.', 'Yesterday', 'g', 'Booked', '')]
    ls = ''.join('<div class="xa-cv%s"><i>%s</i><div><b>%s</b><span class="xa-ls">%s</span></div><em>%s</em><u class="ak-chip %s xa-lc">%s</u></div>'
                 % (x, a_, b_, c, d, cl, t) for a_, b_, c, d, cl, t, x in convs)
    th = ('<div class="xa-th"><div class="xa-tsys ak-h m0">%s Missed call from Jordan P. &middot; 2:14 PM</div>'
          '<p class="o ak-h m1">Hi, it&rsquo;s your business. Sorry we missed you, we&rsquo;re on a job. What can we help with?</p>'
          '<p class="i ak-h m2">Hi, I need an estimate for a full replacement at 14 Oak St.</p>'
          '<p class="o ak-h m3">Happy to. I can do Wed at 1 PM, Thu at 2 PM or Fri at 8 AM. Which suits you?</p>'
          '<p class="i ak-h m4">Thursday at 2 works.</p>'
          '<div class="xa-bk ak-h m5">%s<div><b>Estimate booked &middot; Thu 2:00 PM</b><span>14 Oak St &middot; reminder set</span></div></div>'
          '<div class="xa-em ak-g g0"><p>Select a conversation</p></div></div>' % (ak_ic('phone'), ak_ic('cal', 'g')))
    body = '<div class="xa-ib"><div class="xa-il"><div class="xa-ih"><b>Inbox</b><span class="ak-chip">Today</span></div>%s</div>%s</div>' % (ls, th)
    steps = [['wait', 700], ['add', '.xa-nw', 'on', 900], ['move', '.xa-nw', 900], ['click', '.xa-nw'], ['add', '.xa-nw', 'sel', 200], ['add', '.m0', 'on', 500], ['add', '.m1', 'on', 1300],
             ['add', '.m2', 'on', 1400], ['add', '.m3', 'on', 1400], ['add', '.m4', 'on', 1000], ['add', '.m5', 'on', 300], ['text', '.xa-nw .xa-ls', 'Estimate booked, Thu 2 PM', 0],
             ['text', '.xa-nw .xa-lc', 'Booked', 0], ['rm', '.xa-nw .xa-lc', 'b', 0], ['add', '.xa-nw .xa-lc', 'g', 600], ['move', '.m5', 900], ['wait', 2000], ['cur', 88, 92, 700], ['wait', 500]]
    return ('<section class="xa-w"><div class="w xa-wi"><h2 class="ak-t c">Your business, wherever you are. <span>Every missed call becomes a conversation, then a booking.</span></h2></div>'
            '<div class="w xa-wv">%s</div></section>' % ak_win(ak_play(body, steps, cls='xa-pl'), 'Inbox'))


def _xa_trio():
    v1 = ('<div class="xa-v1"><div class="ak-card k">%s<b>Missed call</b><span>2:14 PM</span></div><div class="ak-card">%s<b>Text sent</b><span>2:14 PM</span></div></div>' % (ak_ic('phone', 'o'), ak_ic('msg', 'b')))
    v2 = ('<div class="xa-v2 ak-card"><p>Jordan P.</p>%s</div>' % ''.join('<div><span>%s</span><b>%s</b></div>' % x for x in [('Job', 'Full replacement'), ('Address', '14 Oak St'), ('Timing', 'Before winter')]))
    v3 = ('<div class="xa-v3"><span class="ak-chip g">%s Booked Thu 2 PM</span><span class="ak-chip o">%s Passed to you</span><span class="ak-chip b">%s Question answered</span></div>'
          % (ak_ic('cal'), ak_ic('user'), ak_ic('check')))
    return ak_feature('Endless calls, one way of handling them.', 'Every caller gets the same quick, polite answer.',
                      [(v1, 'Texts them back.', 'Every missed call gets an answer in seconds, from your number.'),
                       (v2, 'Collects the details.', 'The job, the address and the timing, saved on the lead.'),
                       (v3, 'Books or passes it to you.', 'Simple jobs get a time. Anything else comes to you.')], cls='xa-f')


ANSWERING = (_xa_hero() + _xa_rows() + _xa_inbox() + _xa_trio()
             + ak_stat('What happens to a call nobody picks up.', 'Most callers don&rsquo;t leave a message. They call the next company.', '27%',
                       'of calls to home services businesses are never answered.', _SRC['invoca'][0], _SRC['invoca'][1],
                       left=('<div class="xa-more"><div><b>85%%</b><p>of those callers call the next company instead of waiting. <a href="%s" rel="nofollow noopener" target="_blank">%s</a></p></div>'
                             '<div><b>21&times;</b><p>more likely to qualify a lead reached in 5 minutes than one reached in 30. <a href="%s" rel="nofollow noopener" target="_blank">%s</a></p></div></div>'
                             % (_SRC['pmmag'][1], _SRC['pmmag'][0], _SRC['mit'][1], _SRC['mit'][0])), cls='xa-stat')
             + ak_steps('Live in a day.', 'No new number, no new app, no setup on your side.',
                        [('We connect your number.', 'The one your customers already call.'), ('You approve the words.', 'Read the reply, change anything, then say go.'),
                         ('It starts texting back.', 'The next missed call gets an answer in seconds.')], cls='xa-sp')
             + CL + ak_js())
