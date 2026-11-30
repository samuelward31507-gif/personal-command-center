# Referrals, rebuilt on the kit. Hero: a five-star review turns into an ask, a neighbour, a booked lead and a thank-you. Story: one house becomes a street. Prefix xrf-.
AKNEW.add('referrals')
def _xrf_hero():
    feed = ('<div class="xrf-f"><div class="xrf-rv ak-h r1"><b>Owen B.</b><span class="xrf-s">&#9733;&#9733;&#9733;&#9733;&#9733;</span><p>Fence looks great. Crew was spotless.</p></div>'
            '<p class="xrf-m xrf-o ak-h r2">Glad you&rsquo;re happy with it, Owen. Know a neighbour who needs one?</p>'
            '<p class="xrf-m xrf-i ak-h r3">My neighbour asked about it, actually.</p>'
            '<p class="xrf-m xrf-o ak-h r4">Send them this link and we&rsquo;ll take it from there. <u>cinderrevenue.com/r/owen</u></p></div>')
    side = ('<div class="xrf-sd"><div class="xrf-ld ak-card ak-h r5">%s<div><b>New lead: Hill St</b><span>Referred by Owen B. &middot; estimate Thu</span></div></div>'
            '<div class="xrf-ty ak-card ak-h r6">%s<div><b>Thank-you sent</b><span>To Owen, the same day</span></div></div></div>' % (ak_ic('user', 'b'), ak_ic('heart', 'g')))
    inner = ak_win('<div class="xrf-hw">%s%s</div>' % (feed, side), who='Referrals')
    steps = [['wait', 500]] + [['add', '.r%d' % k, 'on', ms] for k, ms in [(1, 1000), (2, 1100), (3, 900), (4, 1000), (5, 900), (6, 3400)]]
    return ak_play(inner, steps, cls='xrf-pl')
def _xrf_street():
    xs = [70, 170, 270, 370, 470, 570]
    st = ['', 'xrf-n1', 'xrf-n2', '', 'xrf-n3', '']
    houses = ''.join('<g class="xrf-h %s %s" transform="translate(%d 110)"><path d="M-34 0 L0 -30 L34 0 V44 H-34 Z"/><rect x="-8" y="20" width="16" height="24" rx="2"/></g>'
                     % ('xrf-me' if k == 0 else '', st[k], x) for k, x in enumerate(xs))
    arcs = ''.join('<path class="xrf-a %s" pathLength="1" d="M%d 100 Q %d 20 %d 100"/>' % (c, a, (a + b) / 2, b) for c, a, b in [('xrf-n1', 70, 170), ('xrf-n2', 170, 270), ('xrf-n3', 270, 470)])
    tags = ''.join('<em class="xrf-tg %s" style="left:%.1f%%">%s</em>' % (c, x / 6.4, t) for c, x, t in [('xrf-me', 70, 'Your customer'), ('xrf-n1', 170, 'Referred by Owen'), ('xrf-n2', 270, 'Referred by Hill St'), ('xrf-n3', 470, 'Referred by Elm Ave')])
    return ('<div class="xrf-st"><svg viewBox="0 0 640 200" preserveAspectRatio="xMidYMid meet"><path class="xrf-rd" d="M0 168 H640"/>%s%s</svg>%s'
            '<div class="xrf-ask">Know a neighbour who needs one?</div><p class="xrf-lb">Example business, sample data</p></div>' % (arcs, houses, tags))
REFERRALS = (ak_hero_split('Referrals', 'Happy customers get asked to send a neighbour.', 'Right after a good job and a good review, the customer is asked if they know someone who needs the same thing.', _xrf_hero(), cls='xrf-hs')
             + ak_story('One customer becomes a street.', 'Asked once, at the right moment.', [
                 ('One happy customer', 'The job is done and they say so in a review.'), ('They are asked', 'While they are still pleased, not three weeks later.'),
                 ('A neighbour books', 'From a link they forwarded. You know who sent them.'), ('Then the next one', 'Each new customer gets asked too.'),
                 ('A street of your work', 'Every lead shows who referred it.')], _xrf_street())
             + ak_dark('How it works', 'Asking happens every time.', [
                 ('star', 'Five stars', 'The ask goes out right after they say they are happy.'), ('repeat', 'Easy to pass on', 'A link or a card they can forward.'),
                 ('user', 'Tracked', 'The referrer is on the lead.'), ('heart', 'Thanked', 'Whatever you choose to offer, sent the same day.'), ('check', 'Once', 'Asked once. Never nagged.')], art='arc')
             + ak_cards('Every situation, and what happens.', 'Handled the same way every time.', [
                 ('star', 'g', 'A customer who loved the work', 'Asked to pass your name on.'), ('home', 'b', 'A neighbour asked who did it', 'Sent your details by the customer.'),
                 ('msg', 'o', 'They say no thanks', 'Never asked again.'), ('heart', 'p', 'A referral books', 'The thank-you goes out the same day.'),
                 ('user', 'b', 'A repeat referrer', 'You see who sends you the most work.'), ('bell', 'o', 'A complaint, not a review', 'No ask. It comes to you instead.')])
             + ak_faq('Questions.', [
                 ('Do I have to offer a reward?', 'No. A thank-you is enough for many people. If you want to offer something, we set it up your way.'),
                 ('Will it ask unhappy customers?', 'No. It only asks after a good review or a job marked as happy.'),
                 ('How do I know who referred whom?', 'The referrer is saved on the new lead.'),
                 ('Does it work with Reviews?', 'Yes. The ask goes out right after the review comes in.')])
             + CL + ak_js())
