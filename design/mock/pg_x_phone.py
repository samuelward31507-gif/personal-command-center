# Phone agent, laid out like Attio's Call Intelligence page. Prefix xp-.
# 1 split hero: words left, a live call card right (summary / transcript, waveform)
# 2 big-number proof: the answer-rate gap
# 3 "From hello to booked": three-up
# 4 split: one call, every detail; speaker tracks with marked moments
# 5 tabs: how different calls go
# 6 two cards: handed over, actions triggered
# 7 questions
AKNEW.add('phone-agent')


def _xp_wave(n=56, seed=3):
    pr = random.Random(seed)
    return '<div class="xp-wv" aria-hidden="true">%s</div>' % ''.join('<i style="--h:%.2f;--d:%.2fs"></i>' % (.2 + .8 * pr.random() * abs(math.sin(i / 4.0)), i * .04) for i in range(n))


def _xp_hero():
    card = ('<div class="xp-call ak-card"><div class="xp-ch"><span class="xp-live"><i></i>On a call &middot; 1:42</span><span class="xp-tabs"><b>Summary</b><em>Transcript</em></span></div>%s'
            '<div class="xp-sum"><p class="xp-sl">Caller</p><p><b>Jordan P.</b> &middot; new customer</p><p class="xp-sl">Needs</p><p>Estimate for a full replacement at <b>14 Oak St</b>. Wants it done before winter.</p>'
            '<p class="xp-sl">Next step</p><div class="xp-bk">%s<div><b>Estimate booked &middot; Thu 2:00 PM</b><span>Confirmation text sent</span></div></div></div>'
            '<div class="xp-ft"><span class="ak-chip">%s Says it&rsquo;s an assistant</span><span class="ak-chip">%s Puts you on if asked</span></div></div>'
            % (_xp_wave(), ak_ic('cal', 'g'), ak_ic('eye'), ak_ic('phone')))
    side = ('<div class="xp-side ak-card"><p>Calls today</p>%s</div>'
            % ''.join('<div><i class="%s"></i><span>%s</span><em>%s</em></div>' % x for x in [('g', 'Booked an estimate', '9:12'), ('b', 'Question answered', '10:40'), ('o', 'Put through to you', '11:05'), ('g', 'Booked an estimate', '12:31')]))
    return ak_hero_split('Phone agent', 'Every call answered. Every detail written down.',
                         'When you can&rsquo;t pick up, a voice assistant answers in your business&rsquo;s name, takes the details and books the estimate. It says who it is, and puts the call through when someone asks for a person.',
                         '<div class="xp-hv">%s%s<p class="xp-ex">%s</p></div>' % (card, side, _EX), cls='xp-h')


def _xp_trio():
    v1 = ('<div class="xp-t1 ak-card"><div class="xp-tt"><span>Summary</span><b>Transcript</b></div>'
          '<p><i class="a">A</i><span>Thanks for calling. I&rsquo;m the assistant for your business. How can I help?</span></p>'
          '<p><i class="c">J</i><span>Hi, I need someone to look at <u>a full replacement</u>.</span></p><div class="xp-sk"><i></i><i></i></div></div>')
    v2 = ('<div class="xp-t2"><div class="ak-card xp-n">%s</div><i></i><div class="ak-card xp-n k">%s</div><span class="ak-chip g">%s Saved to Jordan P.</span></div>' % (ak_ic('phone', 'b'), _MK, ak_ic('check')))
    v3 = ('<div class="xp-t3 ak-card">%s</div>' % ''.join('<div>%s<span><b>%s</b> %s</span></div>' % (ak_ic(i, c), a, b) for i, c, a, b in [
        ('phone', 'b', 'Call', 'from Jordan P., 1:42'), ('cal', 'g', 'Estimate', 'booked for Thu 2 PM'), ('bell', 'p', 'Reminder', 'set for Wed 7 PM')]))
    return ak_feature('From hello to booked, every word lives in Cinder.', 'Read it, search it, or just see what happened next.',
                      [(v1, 'Every call, every detail.', 'Each call is recorded, written out and summed up in a few lines.'),
                       (v2, 'No more lost call notes.', 'The details land on the customer&rsquo;s record, not on a sticky note.'),
                       (v3, 'What happened, not just what was said.', 'The booking, the reminder and the follow-up sit right beside the call.')], cls='xp-f')


def _xp_tracks():
    pr = random.Random(5)
    def track(seed):
        r = random.Random(seed); x = 0; o = ''
        while x < 96:
            w = 2 + r.random() * 9; o += '<i style="left:%.1f%%;width:%.1f%%"></i>' % (x, w); x += w + 1 + r.random() * 8
        return o
    marks = [(14, 'Name'), (31, 'Address'), (52, 'The job'), (71, 'Timing'), (88, 'Booked')]
    vis = ('<div class="xp-tr ak-card"><div class="xp-trh"><b>Jordan P. &middot; 3:08</b><span class="ak-chip">Today, 9:12 AM</span></div>'
           '<div class="xp-row"><span>Assistant</span><div class="xp-bar a">%s</div></div><div class="xp-row"><span>Jordan</span><div class="xp-bar c">%s</div></div>'
           '<div class="xp-mk">%s</div><div class="xp-ph"><i></i></div>'
           '<div class="xp-q"><p><b>Moment</b> 1:12</p><p>&ldquo;It&rsquo;s 14 Oak Street, the house with the blue door.&rdquo;</p></div></div>'
           % (track(1), track(2), ''.join('<em style="left:%d%%">%s</em>' % m for m in marks)))
    return ak_bigsplit('One call. Every detail on record.', 'Skip straight to the part you need.',
                       [('Jump to the moment.', 'Name, address, the job and the booking are marked on the call.'), ('Leave every call with a next step.', 'Booked, called back or put through. Never just &ldquo;missed&rdquo;.'),
                        ('Ready before you are back.', 'The summary is waiting when you get off the ladder.')], vis, cls='xp-b')


def _xp_tabs():
    def t(lines, outcome, c):
        ls = ''.join('<p class="%s"><i>%s</i><span>%s</span></p>' % (w, 'A' if w == 'a' else 'C', x) for w, x in lines)
        return '<div class="xp-tx">%s<div class="xp-out ak-chip %s">%s</div></div>' % (ls, c, outcome)
    tabs = [('New estimate', 'A new customer, booked.', 'It asks your questions, checks your calendar and books the visit while they&rsquo;re still on the line.',
             t([('c', 'I&rsquo;d like a quote for a replacement.'), ('a', 'Happy to help. What&rsquo;s the address?'), ('c', '14 Oak Street.'), ('a', 'I can do Thursday at 2 or Friday at 8. Which suits you?')], 'Booked &middot; Thu 2:00 PM', 'g')),
            ('Existing customer', 'Known callers, known history.', 'It recognises the number, knows the last job and picks up where you left off.',
             t([('c', 'Hi, it&rsquo;s Dana, you did my repair in May.'), ('a', 'Hi Dana. Is this about the Elm Ave job?'), ('c', 'Yes, I want the yearly plan you mentioned.'), ('a', 'I&rsquo;ll book that and send the details by text.')], 'Plan booked &middot; text sent', 'g')),
            ('Urgent', 'Urgent calls reach you.', 'Your rules decide what counts as urgent. Those come straight to your phone with a summary.',
             t([('c', 'Water is coming through the ceiling.'), ('a', 'That sounds urgent. I&rsquo;m putting you through to Sam now.'), ('c', 'Thank you.')], 'Put through to you', 'o')),
            ('Wants a person', 'Ask for a person, get one.', 'If someone wants to talk to a human, it says so and puts the call through, or books a call back.',
             t([('c', 'Can I talk to a real person?'), ('a', 'Of course. I&rsquo;m an assistant. Let me put you through to Sam.')], 'Put through to you', 'o')),
            ('Sales calls', 'Sales pitches don&rsquo;t reach you.', 'Vendors and robocalls get a polite no. You see them in the list, not on your phone.',
             t([('c', 'I&rsquo;m calling about your business listing&hellip;'), ('a', 'Thanks, we&rsquo;re not interested. Have a good day.')], 'Screened out', ''))]
    return ak_tabs('Take a look at how calls go.', tabs, cls='xp-tb', sub='Every call follows your rules. Pick one to see how it plays out.')


def _xp_follow():
    v1 = ('<div class="xp-f1"><div class="xp-f1a ak-card"><span class="xp-live"><i></i>Putting Dana through to you</span><div class="xp-wv2">%s</div></div>'
          '<div class="xp-f1b ak-card"><p>%s Summary &middot; read before you answer</p>%s<div class="xp-f1c"><b>%s Answer</b><span>Call back at 5</span></div></div></div>'
          % (''.join('<i style="--h:%.2f"></i>' % (.3 + .7 * abs(math.sin(i * .7))) for i in range(28)), ak_ic('doc', 'b'),
             ''.join('<div class="xp-sr"><em>%s</em><strong>%s</strong></div>' % x for x in [('Caller', 'Dana R., customer since May'), ('Issue', 'Water through the ceiling'), ('Urgent', 'Yes, by your rules')]),
             ak_ic('phone')))
    v2 = ('<div class="xp-f2"><svg class="xp-fl" viewBox="0 0 340 250" aria-hidden="true"><path d="M110 125 C 150 125, 150 40, 196 40"/><path d="M110 125 H196"/><path d="M110 125 C 150 125, 150 210, 196 210"/></svg>'
          '<div class="xp-fn ak-card">%s<b>Call</b><span>Jordan P. &middot; 3:08</span></div>'
          '<div class="xp-fo a ak-card">%s<div><b>Estimate booked</b><span>Thu 2:00 PM</span></div></div>'
          '<div class="xp-fo b ak-card">%s<div><b>Reminder set</b><span>Wed 7:00 PM</span></div></div>'
          '<div class="xp-fo c ak-card">%s<div><b>Customer saved</b><span>14 Oak St &middot; new</span></div></div></div>'
          % (ak_ic('phone', 'b'), ak_ic('cal', 'g'), ak_ic('bell', 'p'), ak_ic('user', 'o')))
    return ('<section class="xp-o"><div class="w xp-oi">%s</div><div class="w xp-og"><div><div class="xp-ov">%s</div><b>Handed over, not dropped.</b><p>When it puts a call through, you read the summary before you say hello.</p></div>'
            '<div><div class="xp-ov">%s</div><b>The next steps happen on their own.</b><p>One call becomes a booking, a reminder and a customer record.</p></div></div></section>'
            % (ak_h('Follow-up without friction.', 'A call doesn&rsquo;t end when you hang up.'), v1, v2))


PHONE_AGENT = (_xp_hero()
               + ak_stat('You answer fewer calls than you think.', 'Owners asked to guess said 97%. The call data says something else.', '73%',
                         'of calls to home services businesses are actually answered. 85% of those who reach nobody call the next company.',
                         _SRC['invoca'][0], _SRC['invoca'][1],
                         left='<p class="xp-src">Also: <a href="%s" rel="nofollow noopener" target="_blank">%s</a> &middot; <a href="%s" rel="nofollow noopener" target="_blank">%s</a></p>' % (_SRC['sd'][1], _SRC['sd'][0], _SRC['pmmag'][1], _SRC['pmmag'][0]), cls='xp-st')
               + _xp_trio() + _xp_tracks()
               + ak_vgrid('Runs on', 'your answers.', [
 (mc('Hours', 'Set by you', 'Mon to Sat', mc_bars([0, 9, 9, 9, 9, 9, 5], 'b', ['S', 'M', 'T', 'W', 'T', 'F', 'S']), 'b'), 'Your hours.', 'When it picks up, and when it doesn&rsquo;t.'),
 (mc('Services', 'Yours', '3 of 5 on', mc_toggles([('Repairs', 1), ('New installs', 1), ('Small jobs', 0)]), 'g'), 'Your services.', 'What you do, and what you don&rsquo;t.'),
 (mc('Area', 'Covered', 'Golden', mc_chips(['Golden', 'Arvada', 'Lakewood']), 'p'), 'Your area.', 'The towns you cover.'),
 (mc('Calendar', 'Booked in', 'Wed 2:00 PM', mc_cal((0,), (9, 15, 16)), 'o'), 'Your calendar.', 'Real times, booked straight in.'),
 (mc('Urgent', 'Passed to you', 'Water leak', mc_flow('Call', 'Your phone', 'r'), 'r'), 'Your rules.', 'What counts as urgent.'),
 (mc('Your words', 'Yours', 'Sounds like you', mc_chat([('i', 'Do you come out on weekends?'), ('o', 'Saturdays, yes. Want this one?')]), 'b'), 'Your words.', 'Answers in the way you talk to customers.')], 3, dark=True)
               + _xp_tabs() + _xp_follow()
               + ak_faq('Questions.', [('Does it pretend to be a person?', 'No. It says it&rsquo;s an assistant for your business at the start of every call.'),
                                       ('Can someone reach me instead?', 'Yes. Ask for a person and it puts the call through, or books a call back if you can&rsquo;t take it.'),
                                       ('When does it answer?', 'Only when you choose: when you don&rsquo;t pick up, after hours, or both.'),
                                       ('What does it say?', 'Your answers, your hours and your services. You approve the script before it goes live.')])
               + CL + ak_js())
