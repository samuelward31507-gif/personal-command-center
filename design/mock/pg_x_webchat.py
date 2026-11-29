# Website chat, laid out like Attio's Web Agent page. Prefix xw-.
# 1 centred hero on a fine grid with visitors' questions scattered around it (Attio scatters the sites it reads)
# 2 split: ready for the next visitor, a chat window booking a time in the grey panel
# 3 "Answers in your words": question cards, one typing
# 4 "You can always check": three-up
# 5 sourced fact in serif (CallRail)
# 6 2x2: every visitor, not just 9 to 5
# 7 two circles: the only limit is what they think to ask
AKNEW.add('website-chat')


def _xw_hero():
    qs = [('Do you work weekends?', 4, 10), ('Do you cover Lakewood?', 70, 6), ('How soon can you come out?', 24, 22), ('Are you insured?', 80, 20),
          ('Can I get an estimate?', 6, 46), ('What areas do you serve?', 76, 46), ('Do you offer a warranty?', 22, 70), ('Is Thursday free?', 74, 66), ('Do you do repairs too?', 8, 86), ('How long does it take?', 60, 86)]
    sc = ''.join('<span class="xw-q" style="left:%d%%;top:%d%%;--d:%.1fs">%s %s</span>' % (x, y, k * .7, ak_ic('msg'), q) for k, (q, x, y) in enumerate(qs))
    return ak_hero_center('Website chat', 'One answer.<br>Every visitor.', 'A chat on your website answers from your own information and offers a time for an estimate, day or night.',
                          around='<div class="xw-sc" aria-hidden="true">%s</div>' % sc, bg='ak-grid', cls='xw-h')


def _xw_chat():
    w = ('<div class="xw-cw ak-card"><div class="xw-ch"><span>%s</span><div><b>Your business</b><em><i></i>Replies in seconds</em></div></div><div class="xw-cb">'
         '<p class="v">Hi, do you cover Lakewood? And can someone look at a replacement?</p>'
         '<p class="a">Yes, Lakewood is in our area. A replacement starts with a free estimate at your place. Want to pick a time?</p>'
         '<div class="xw-ts"><span>Wed 1 PM</span><span class="on">Thu 2 PM</span><span>Fri 8 AM</span></div>'
         '<p class="v">Thursday works.</p><div class="xw-ok">%s<div><b>Booked &middot; Thu 2:00 PM</b><span>We&rsquo;ll text you a reminder the night before.</span></div></div></div>'
         '<div class="xw-in"><span>Type a message&hellip;</span><b>%s</b></div></div>' % (_MK, ak_ic('cal', 'g'), ak_ic('up')))
    note = '<div class="xw-nt ak-card"><p>%s New lead &middot; 9:42 PM</p><b>Jordan P. &middot; Lakewood</b><span>Replacement &middot; booked Thu 2 PM</span></div>' % ak_ic('bolt', 'b')
    return ak_bigsplit('Ready for the next visitor.', 'Questions answered and a time booked, while they&rsquo;re still on your site.',
                       [('Answers from your information.', 'Your services, your area, your hours. Nothing made up.'), ('Offers a real time.', 'From your calendar, the same way Booking does.'),
                        ('Lands in your inbox.', 'Every chat becomes a lead with the details filled in.')],
                       '<div class="xw-cv">%s%s<p class="xw-ex">%s</p></div>' % (w, note, _EX), cls='xw-b')


def _xw_answers():
    q = ('<div class="xw-qa"><div class="xw-qc ak-card"><p>Question 1</p><b>What areas do you cover?</b><span>Lakewood, Arvada, Golden and Wheat Ridge.</span></div>'
         '<div class="xw-qc ak-card k"><em>%s Writing</em><p>Question 2</p><b class="ak-type" data-p="How soon can you come out?">How soon can you come out?</b><span>Usually within two working days. Pick a time and it&rsquo;s held for you.</span></div>'
         '<div class="xw-add">+ Add question</div></div>' % ak_ic('spark', 'p'))
    return ('<section class="xw-a"><div class="w xw-ai">%s</div><div class="w xw-av">%s</div></section>'
            % (ak_h('Answers in your words.', 'You write the answers once. It uses them for every visitor.', cls='c'), q))


def _xw_trio():
    v1 = ('<div class="xw-v1 ak-card"><p>Do you work weekends?</p><span>Saturdays, 8 to 1. Sundays for urgent jobs only.</span>'
          '<em class="ak-chip b">%s From: your services page</em></div>' % ak_ic('doc'))
    v2 = ('<div class="xw-v2 ak-card"><p>Can you match a quote from another company?</p><span>That&rsquo;s one for Sam. Can I take your number so he can call you back?</span>'
          '<em class="ak-chip o">%s Passed to you</em></div>' % ak_ic('user'))
    v3 = ('<div class="xw-v3 ak-card"><p>Chats this week</p>%s</div>' % ''.join('<div><i class="%s"></i><b>%s</b><span>%s</span></div>' % x for x in [
        ('g', 'Jordan P.', 'Booked'), ('b', 'Visitor, Arvada', 'Question answered'), ('o', 'Dana R.', 'Call back asked'), ('g', 'Owen B.', 'Booked')]))
    return ak_feature('You can always check.', 'Every answer comes from your information, and you can read every chat.',
                      [(v1, 'It tells you where the answer came from.', 'Only your own information. Never a guess.'),
                       (v2, 'It says when it doesn&rsquo;t know.', 'Anything it can&rsquo;t answer is passed to you with their number.'),
                       (v3, 'You see every conversation.', 'Read any chat, any time, and change an answer for next time.')], cls='xw-f')


def _xw_grid():
    def mini(t, s, c):
        return '<div class="xw-g ak-card"><span class="ak-chip %s">%s</span><b>%s</b></div>' % (c, s, t)
    cells = [('9 AM', mini('Jordan P. asked about Lakewood', 'Answered', 'b'), 'Before they call.', 'Most people look you up before they pick up the phone.'),
             ('9 PM', mini('Dana R. booked Thursday', 'Booked', 'g'), 'After you close.', 'The chat answers while you&rsquo;re at dinner.'),
             ('1 PM', mini('Owen B. asked about weekends', 'Answered', 'b'), 'While you&rsquo;re on a job.', 'Nobody waits for you to climb down.'),
             ('SAT', mini('Priya S. wants a call back', 'Passed to you', 'o'), 'On the weekend.', 'The questions keep coming. So do the answers.')]
    return ak_grid4('Every visitor, the same answer.', 'Not just the ones who visit 9 to 5.', cells, cls='xw-g4')


def _xw_venn():
    qa = [('Do you cover Golden?', 'Yes. Golden, Lakewood, Arvada and Wheat Ridge are all in our area.', 'From: your service area'),
          ('How long does a replacement take?', 'Most are done in one day. Bigger jobs take two, and we&rsquo;ll tell you at the estimate.', 'From: your services page'),
          ('Can I book for Saturday?', 'Yes. I have Saturday at 9 or 11. Want me to hold one?', 'From: your calendar'),
          ('Do you work with insurance claims?', 'That&rsquo;s one for Sam. Can I take your number so he can call you back?', 'Passed to you')]
    chips = ['Are you insured?', 'Do you do repairs?', 'What are your hours?', 'Can you send photos?', 'Do you offer plans?', 'How soon can you come?', 'Do you take card?', 'Is the estimate free?']
    ring = ''.join('<span class="xw-rc" style="left:%.1fpx;top:%.1fpx">%s</span>' % (360 * math.cos(math.pi * (k * 45 + 22.5) / 180), 175 * math.sin(math.pi * (k * 45 + 22.5) / 180), q) for k, q in enumerate(chips))
    card = ('<div class="xw-bc ak-card"><div class="xw-bq"><span class="xw-qq"></span></div><div class="xw-ba"><span>%s</span><p class="xw-aa"></p><em class="ak-chip b xw-as"></em></div></div>' % _MK)
    steps = []
    for q, ans, src in qa:
        steps += [['rm', '.xw-ba', 'on', 0], ['type', '.xw-qq', q, 40], ['text', '.xw-aa', ans, 0], ['text', '.xw-as', src, 0], ['add', '.xw-ba', 'on', 3400], ['text', '.xw-qq', '', 200]]
    vis = ak_play('<div class="xw-ring" aria-hidden="true">%s</div>%s' % (ring, card), steps + [['cur', 120, 120, 0]], cls='xw-big')
    return ('<section class="xw-vn"><div class="w xw-vi">%s%s'
            '<div class="xw-vc"><div><b>Ask anything.</b><p>Areas, hours, how long a job takes.</p></div><div><b>Book a time.</b><p>From your real calendar, in the same chat.</p></div>'
            '<div><b>Leave a message.</b><p>Anything else comes to you with their number.</p></div></div></div></section>'
            % (ak_h('The only limit is what they think to ask.', 'And what you&rsquo;ve told it to answer.', cls='c'), vis))


WEBSITE_CHAT = (_xw_hero() + _xw_chat() + _xw_answers() + _xw_trio()
                + ak_quote('98% of consumers search online before hiring a home services business.', 'Your website is where they decide.',
                           'CallRail', 'Home services marketing statistics 2026', _SRC['callrail'][1])
                + _xw_grid() + _xw_venn() + CL + ak_js())
