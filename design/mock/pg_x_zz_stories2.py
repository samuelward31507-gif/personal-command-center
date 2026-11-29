# Second-moment scroll stories for the first batch of pages and Pricing. Loaded after the page files (name sorts after them), then spliced in.
def _phone(inner, cls=''):
    return '<div class="xst-ph %s"><div class="xst-sc">%s</div></div>' % (cls, inner)

# ---- Answering: a missed call, start to finish
def _xas_vis():
    return _phone('<div class="xas-call"><span>(555) 014-7781</span><b class="xas-st"><i class="a">Calling&hellip;</i><i class="b">Missed call</i></b></div>'
                  '<p class="xas-m xas-o xas-k2">Hi, it&rsquo;s Ridgeline Services. Sorry we missed you, we&rsquo;re on a job. How can we help?<em>Sent 8 seconds later</em></p>'
                  '<p class="xas-m xas-i xas-k3">Need a quote for a fence repair. Thursday any good?</p>'
                  '<p class="xas-m xas-o xas-k3b">Thursday works. Pick a time: <u>9 AM</u> <u class="k">2 PM</u> <u>4 PM</u></p>'
                  '<div class="xas-bk xas-k4">%s<div><b>Estimate booked</b><span>Thu 2:00 PM &middot; you never picked up</span></div></div>' % ak_ic('cal', 'g')) + '<div class="xas-roof xas-k1">%s<span>You, on a roof</span></div>' % ak_ic('tool', 'o')
ST_ANSWERING = ak_story('A missed call, start to finish.', 'You never touch your phone.', [
    ('The phone rings', 'You are on a job and can&rsquo;t pick up.'), ('It goes unanswered', 'Most callers don&rsquo;t leave a message. They call the next company.'),
    ('A text goes back in seconds', 'From your business number, in your words.'), ('They answer the text', 'People who would never leave a voicemail will reply to a text.'),
    ('Booked', 'An estimate on your calendar from a call you missed.')], _xas_vis())

# ---- After hours: one night
def _xhs_vis():
    ev = [('9:41 PM', 'Jordan P. booked Thu 2 PM', 'g', 1), ('11:40 PM', 'Dana R. water leak, passed to you', 'o', 2), ('1:22 AM', 'Sales call screened out', '', 2), ('5:58 AM', 'Owen B. moved to Tuesday', 'b', 3)]
    rows = ''.join('<div class="xhs-e w%d"><em>%s</em><span class="%s">%s</span></div>' % (w, t, c, x) for t, x, c, w in ev)
    return ('<div class="xhs"><div class="xhs-sky"></div><div class="xhs-moon"></div><div class="xhs-sun"></div><p class="xhs-t"><span class="a">6:00 PM &middot; closed</span><span class="b">7:00 AM &middot; open</span></p>'
            '<div class="xhs-ev">%s</div><div class="xhs-sum"><b>While you slept</b><span>2 booked &middot; 1 urgent passed to you &middot; 1 screened out</span><em>Example business, sample data</em></div></div>' % rows)
ST_AFTER = ak_story('One night, while you sleep.', 'Scroll from close to open.', [
    ('6 PM: you close', 'The phone, the website and your messages keep coming in.'), ('9:41 PM', 'A missed call gets a text back and books Thursday.'),
    ('11:40 PM', 'Something urgent reaches you. Everything else waits for morning.'), ('5:58 AM', 'A customer moves their visit without calling you.'),
    ('7 AM: one summary', 'You start the day knowing what happened overnight.')], _xhs_vis())

# ---- Lead vetting: a stack sorted
def _xls_vis():
    L = [('Dana R.', 'Lakewood &middot; replacement', 'y'), ('Mike T.', 'Outside your area', 'n'), ('Priya S.', 'Golden &middot; new install', 'y'),
         ('Sam K.', 'Just browsing, next year', 'n'), ('Owen B.', 'Arvada &middot; repair', 'y'), ('Kim L.', 'Job you don&rsquo;t do', 'n')]
    cards = ''.join('<div class="xls-c %s c%d"><b>%s</b><span>%s</span></div>' % (s, k, n, x) for k, (n, x, s) in enumerate(L))
    return ('<div class="xls"><div class="xls-q"><b>Asked first</b><span>Your area &#10003;</span><span>Your kind of job &#10003;</span><span>Timing &#10003;</span><span>Owner &#10003;</span></div>'
            '<p class="xls-h y">Book</p><p class="xls-h n">Polite no</p>%s<div class="xls-f">%s<div><b>Every drive this week</b><span>To a job you want</span></div></div></div>' % (cards, ak_ic('truck', 'g')))
ST_VETTING = ak_story('Six leads in. Three worth the drive.', 'Sorted before anyone gets in the truck.', [
    ('Leads pile up', 'From your site, your ads and your messages.'), ('Each gets your questions', 'Area, job, timing, and whether they own the place.'),
    ('Good fits go to book', 'They pick a time for the estimate.'), ('The rest get a polite no', 'Kindly worded, so nobody feels brushed off.'),
    ('A week of good drives', 'Every visit is to a job you actually want.')], _xls_vis())

# ---- Phone agent: one call
def _xps_vis():
    lines = [('a', 'Ridgeline Services, this is the assistant. How can I help?', 1), ('c', 'My gate won&rsquo;t latch. Can someone look at it?', 1),
             ('a', 'Sure. What&rsquo;s the address, and is this week okay?', 2), ('c', '22 Elm Ave. Thursday afternoon is best.', 2), ('a', 'Booked for Thursday at 2. You&rsquo;ll get a text.', 3)]
    tx = ''.join('<p class="xps-l %s w%d"><b>%s</b>%s</p>' % (w, k, 'Assistant' if w == 'a' else 'Caller', t) for w, t, k in lines)
    return ('<div class="xps"><div class="xps-hd"><i></i><b>Incoming call</b><span>(555) 014-2210</span><em class="xps-live">Answered</em></div><div class="xps-tx">%s</div>'
            '<div class="xps-sum">%s<div><b>Summary sent to you</b><span>Gate repair &middot; 22 Elm Ave &middot; Thu 2 PM &middot; recording attached</span></div></div></div>' % (tx, ak_ic('msg', 'p')))
ST_PHONE = ak_story('One call, while your hands are full.', 'Picked up on the first ring.', [
    ('It rings', 'Your phone forwards to the assistant when you can&rsquo;t answer.'), ('It listens', 'It finds out what they need in plain words.'),
    ('It asks your questions', 'Address, timing, the details you always ask.'), ('It books the visit', 'Into your calendar, with a text to confirm.'),
    ('You get the summary', 'What they need, when, and the recording, by text.')], _xps_vis())

# ---- Website chat: a visitor at 9:40 PM
def _xws_vis():
    return ('<div class="xws"><div class="xws-site"><div class="xws-bar"><i></i><i></i><i></i><span>ridgelineservices.com</span></div><div class="xws-hero"><b></b><b></b><b></b><u></u></div>'
            '<em class="xws-clock">9:40 PM</em></div><div class="xws-chat"><p class="xws-m v x1">Do you cover Golden?</p><p class="xws-m a x2">Yes. Golden, Lakewood and Arvada are all in our area.<em>From: your service area</em></p>'
            '<p class="xws-m v x3">Great. Can someone look at my fence this week?</p><p class="xws-m a x3b">Thursday at 2 or Friday at 9 are open. Which works?</p></div>'
            '<div class="xws-in">%s<div><b>New lead in your inbox</b><span>Golden &middot; fence &middot; booked Thu 2 PM &middot; full chat attached</span></div></div></div>' % ak_ic('mail', 'b'))
ST_WEBCHAT = ak_story('A visitor at 9:40 PM.', 'Your website, still working.', [
    ('Someone finds your site', 'Late, after the office is closed.'), ('They ask a question', 'Answered from your own site, not guesswork.'),
    ('They ask for a visit', 'Real open times from your calendar.'), ('They pick one', 'Booked before they close the tab.'),
    ('It lands in your inbox', 'With the whole conversation, ready for the morning.')], _xws_vis())

# ---- Reviews: a profile that keeps getting newer
def _xvs_vis():
    rv = [('Dana R.', 'today', 3), ('Owen B.', 'yesterday', 3), ('Priya S.', '3 days ago', 2), ('Marcus T.', 'last week', 2)]
    new = ''.join('<div class="xvs-r w%d"><b>%s</b><span class="xvs-s">&#9733;&#9733;&#9733;&#9733;&#9733;</span><em>%s</em></div>' % (w, n, d) for n, d, w in rv)
    return ('<div class="xvs"><div class="xvs-p"><div><b>Ridgeline Services</b><span class="xvs-n"><i class="a">4.6 &middot; 38 reviews</i><i class="b">4.8 &middot; 52 reviews</i></span></div><em class="xvs-new"><i class="a">Newest: 8 months ago</i><i class="b">Newest: today</i></em></div>'
            '<div class="xvs-job">%s<div><b>Job marked done</b><span>Thank-you and review link sent</span></div></div><div class="xvs-ls">%s<div class="xvs-old"><b>Ken W.</b><span class="xvs-s">&#9733;&#9733;&#9733;&#9733;&#9733;</span><em>8 months ago</em></div></div>'
            '<p class="xvs-lb">Example business, sample data</p></div>' % (ak_ic('check', 'g'), new))
ST_REVIEWS = ak_story('A profile that keeps getting newer.', 'People trust recent reviews.', [
    ('Before', 'Good work, but the newest review is months old.'), ('A job is finished', 'The thank-you and review link go out on their own.'),
    ('A review comes in', 'The same day, while the job is fresh.'), ('Then another', 'Every finished job gets asked, every time.'),
    ('Always recent', 'Your newest review is from this week.')], _xvs_vis())

# ---- Messages: five channels into one inbox
def _xss_vis():
    ch = [('Facebook', 3, '#266df0'), ('Instagram', 4, '#e5484e'), ('Google', 1, '#1a9f4f'), ('Text', 3, '#6e56cf'), ('Email', 1, '#f0a001')]
    nodes = ''.join('<div class="xss-ch c%d"><i style="background:%s"></i><b>%s</b><em>%d</em></div>' % (k, c, n, u) for k, (n, u, c) in enumerate(ch))
    lines = ''.join('<path pathLength="1" d="M%d 40 C %d 140, 300 120, 300 210"/>' % (x, x) for x in (60, 180, 300, 420, 540))
    rows = ''.join('<div class="xss-r r%d"><i style="background:%s"></i><b>%s</b><span>Replied in %s</span></div>' % (k, c, n, t) for k, (n, c, t) in enumerate([('Maya L.', '#e5484e', '8 seconds'), ('Jordan P.', '#6e56cf', '6 seconds'), ('Visitor', '#1a9f4f', '9 seconds')]))
    return ('<div class="xss"><div class="xss-top">%s</div><svg class="xss-ln" viewBox="0 0 600 220" preserveAspectRatio="none">%s</svg>'
            '<div class="xss-in"><div class="xss-ih"><b>One inbox</b><em class="xss-z"><i class="a">12 waiting</i><i class="b">All answered</i></em></div>%s</div></div>' % (nodes, lines, rows))
ST_MESSAGES = ak_story('Five places to check. Now one.', 'Every message answered in seconds.', [
    ('Messages everywhere', 'Facebook, Instagram, Google, texts and email, each with its own unread count.'), ('Pulled into one place', 'Nothing to log into, nothing to check twice.'),
    ('One list', 'Newest first, with where it came from.'), ('Answered in seconds', 'In your words, with real times to book.'),
    ('Nothing waiting', 'Every channel at zero.')], _xss_vis())

# ---- Pricing: audit to plan to quote
def _xqs_vis():
    f = [('Calls after 5 PM go to voicemail', 'y'), ('Quotes get one email, then nothing', 'y'), ('Reviews come in a few a year', 'y'), ('Office answers the phone in the day', 'n')]
    rows = ''.join('<div class="xqs-r r%d %s"><span>%s</span><em class="a">Found</em><em class="b">%s</em></div>' % (k, s, t, 'In the plan' if s == 'y' else 'Left out') for k, (t, s) in enumerate(f))
    return ('<div class="xqs"><div class="xqs-hd"><b class="a">Audit notes</b><b class="b">Your plan</b><span>Example business, sample data</span></div>%s'
            '<div class="xqs-q"><b>Quote</b><span>Priced for these three builds only</span><i></i></div>'
            '<div class="xqs-d"><button type="button">Yes, go ahead</button><button type="button">Change it</button><button type="button">Keep the plan</button></div></div>' % rows)
ST_PRICING = ak_story('From fifteen minutes to a quote.', 'What happens after you book.', [
    ('The audit', 'Fifteen minutes. We write down what is costing you.'), ('Findings become a plan', 'Each one becomes a build, in plain words.'),
    ('Only what you need', 'Anything that is fine as it is stays out.'), ('A quote for that plan', 'Priced for those builds. Nothing else is on it.'),
    ('You decide', 'Say yes, change it, or keep the plan and do it yourself.')], _xqs_vis())

# ---- splice into the page bodies
PHONE_AGENT = PHONE_AGENT.replace(_xp_trio() + _xp_tracks(), _xp_trio() + _xp_tracks() + ST_PHONE, 1)
WEBSITE_CHAT = WEBSITE_CHAT.replace(_xw_trio(), _xw_trio() + ST_WEBCHAT, 1)
LEAD_VETTING = LEAD_VETTING.replace(_xl_rule(), _xl_rule() + ST_VETTING, 1)
ANSWERING = ANSWERING.replace(_xa_trio(), _xa_trio() + ST_ANSWERING, 1)
AFTER_HOURS = AFTER_HOURS.replace(_xh_chart(), _xh_chart() + ST_AFTER, 1)
REVIEWS = REVIEWS.replace(_xv_trio(), ST_REVIEWS + _xv_trio(), 1)
SOCIAL = SOCIAL.replace(_xs_chapters(), _xs_chapters() + ST_MESSAGES, 1)
_i = PRICING.find('<section class="ak-g4')
PRICING = PRICING[:_i] + ST_PRICING + PRICING[_i:]
for _n, _b, _s in [('PHONE_AGENT', PHONE_AGENT, ST_PHONE), ('WEBSITE_CHAT', WEBSITE_CHAT, ST_WEBCHAT), ('LEAD_VETTING', LEAD_VETTING, ST_VETTING), ('ANSWERING', ANSWERING, ST_ANSWERING),
                   ('AFTER_HOURS', AFTER_HOURS, ST_AFTER), ('REVIEWS', REVIEWS, ST_REVIEWS), ('SOCIAL', SOCIAL, ST_MESSAGES), ('PRICING', PRICING, ST_PRICING)]:
    assert _s in _b, 'story not spliced into ' + _n
