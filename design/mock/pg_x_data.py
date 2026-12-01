# Your data: rebuilt from the published privacy policy (Nov 1, 2026) and how the site actually works. No certifications, durations or numbers that the policy does not state. Prefix xy-.
# 1 split hero: the Customers record in the app, with an ownership panel
# 2 dotted serif statement
# 3 full-width line drawing: where a message goes, and where it never goes (draws in view)
# 4 scroll story: one customer's message, start to finish
# 5 colour-wash split: a phone showing opt-in, a text, STOP and the confirmation
# 6 four-box short version with product cards
# 7 dark: what this website itself collects, kept or not kept
# 8 control: ask, we check, it's done; with the request panel
# 9 questions
AKNEW.add('data')


def _xy_hero():
    rows = [('Jordan P.', 'Website chat', 'Booked Thu', 0), ('Dana R.', 'Missed call', 'Estimate sent', 1), ('Priya S.', 'Instagram', 'Paid', 2),
            ('Owen B.', 'Phone', 'Service due', 3), ('Maya L.', 'Text', 'New lead', 4), ('Kim L.', 'Website chat', 'Quote sent', 0), ('Marcus T.', 'Referral', 'Booked Mon', 1), ('Ana G.', 'Phone', 'Paid', 2)]
    tr = ''.join('<div class="xy-tr">%s<b>%s</b><span>%s</span><em>%s</em></div>' % (aw_av(n, k), n, s, st) for n, s, st, k in rows)
    body = ('<div class="xy-hb"><div class="xy-tb"><div class="xy-th"><span></span><span>Name</span><span>Came in by</span><span>Status</span></div>%s</div>'
            '<div class="xy-pan"><p>Who this record belongs to</p><b>Your business</b>'
            '<div class="xy-pl"><span>Used for</span><em>Running your system</em></div><div class="xy-pl"><span>Sold</span><em class="n">Never</em></div>'
            '<div class="xy-pl"><span>Our marketing</span><em class="n">Never</em></div><div class="xy-pl"><span>Shared with</span><em>Services that run it</em></div>'
            '<div class="xy-pb">%s<span>Ask to see, correct or delete</span></div></div></div>' % (tr, ak_ic('mail', 'b')))
    win = aw('Customers', 'Records &nbsp;/&nbsp; <b>Customers</b>', body, aw_btn('Filter') + aw_btn('Export'), frame='win')
    return ak_hero_split('Your data', 'Your customers stay yours.',
                         'The leads, customers and conversations your system handles belong to your business. We use them only to run it. Never sold, never used for our marketing.',
                         '<div class="xy-hv">%s</div>' % win, cls='xy-h')


def _xy_serif():
    return ('<section class="xy-se"><div class="w xy-sei"><p class="xy-st">A business that answers your calls hears a lot about your customers. '
            '<span>That is exactly why none of it is ours to keep, sell or use.</span></p>'
            '<p class="xy-src">From our <a href="/privacy">privacy policy</a>, written in plain words below.</p></div></section>')


def _xy_flow():
    # one message comes in on the left, reaches your business, and fans out only to the services that run it; the never-routes are drawn and crossed out
    ins = [('Phone', 'phone', 46), ('Text', 'msg', 106), ('Website chat', 'globe', 166), ('Messages and DMs', 'mail', 226)]
    svc = [('Hosting', 'globe', 30), ('Database', 'chart', 82), ('Text delivery', 'msg', 134), ('Email delivery', 'mail', 186), ('Scheduling', 'cal', 238), ('Payments', 'cash', 290)]
    bad = [('Advertisers', 284), ('Data brokers', 340), ('Our own marketing', 396)]
    paths = ''.join('<path class="a" pathLength="1" d="M190 %d C 290 %d, 300 160, 400 160"/>' % (y + 16, y + 16) for _, _, y in ins)
    paths += ''.join('<path class="b" pathLength="1" d="M560 160 C 640 160, 650 %d, 740 %d"/>' % (y + 16, y + 16) for _, _, y in svc)
    paths += ''.join('<path class="c" pathLength="1" d="M480 216 C 480 %d, 470 %d, 420 %d"/>' % (y - 20, y, y) for _, y in bad)
    paths += ''.join('<g class="x"><circle cx="420" cy="%d" r="9"/><path d="M416 %d l8 8 M424 %d l-8 8"/></g>' % (y, y - 4, y - 4) for _, y in bad)
    nin = ''.join('<div class="xy-fi" style="top:%dpx">%s<span>%s</span></div>' % (y, ak_ic(i, 'b'), t) for t, i, y in ins)
    nsv = ''.join('<div class="xy-fs" style="top:%dpx">%s<span>%s</span></div>' % (y, ak_ic(i, 'g'), t) for t, i, y in svc)
    nbd = ''.join('<div class="xy-fb" style="top:%dpx"><s>%s</s><em>Never</em></div>' % (y - 14, t) for t, y in bad)
    return ('<section class="xy-fl"><div class="w">%s</div><div class="w"><div class="xy-fw xjz-anim"><svg class="xy-fsv" viewBox="0 0 960 450" aria-hidden="true">%s</svg>'
            '<p class="xy-fh l">Where messages come from</p><p class="xy-fh r">Who helps run it</p>%s'
            '<div class="xy-fc"><i>%s</i><b>Your business</b><span>Leads, customers, conversations</span></div>%s%s'
            '<p class="xy-fn">Service providers get only what they need to do their part. We may also share information if the law requires it.</p></div></div></section>'
            % (ak_h('Where a message goes.', 'And where it never goes.'), paths, nin, _MK, nsv, nbd))


def _xy_story():
    vis = ('<div class="xys"><div class="xys-m xys-k0">%s<div><b>Maya L.</b><span>Hi, do you do repairs in Golden this week?</span></div><em>8:14 PM</em></div>'
           '<div class="xys-r xys-k1"><p>Replied in 9 seconds</p><span>Yes, we cover Golden. Thursday at 2 or Friday at 9?</span></div>'
           '<div class="xys-rec xys-k2"><div class="xys-rh">%s<div><b>Maya L.</b><span>Customer record</span></div><u>Your business</u></div>'
           '<div class="xys-rl"><span>Phone</span><em>(555) 014-3321</em></div><div class="xys-rl"><span>Job</span><em>Repair, Golden</em></div><div class="xys-rl"><span>Booked</span><em>Thu 2:00 PM</em></div></div>'
           '<div class="xys-use xys-k3"><p>Used for</p><div><span class="y">Her booking</span><span class="y">Her reminder</span><span class="y">Her invoice</span><span class="n">Ads</span><span class="n">Selling</span><span class="n">Our marketing</span></div></div>'
           '<div class="xys-del xys-k4">%s<div><b>Deleted on request</b><span>Asked by email. Confirmed back.</span></div></div>'
           '<p class="xys-ex">Example business, sample data</p></div>' % (aw_av('Maya L.', 4), aw_av('Maya L.', 4), ak_ic('check', 'g')))
    return ak_story('One customer&rsquo;s message, start to finish.', 'What happens to it, step by step.', [
        ('It comes in', 'A customer messages your business. It reaches your system, nobody else.'),
        ('It gets answered', 'The reply is written to help that customer, in your words.'),
        ('It is kept on your record', 'Name, number and job sit on your customer record, under your business.'),
        ('It is used for that customer only', 'Their booking, reminder and invoice. Never ads, never sold, never our marketing.'),
        ('It can be deleted', 'Ask, and what we hold is shown, corrected or deleted.')], vis, cls='xy-so')


def _xy_texts():
    ph = ('<div class="xyt-ph"><div class="xyt-sb"><span>9:41</span><span>Messages</span></div><div class="xyt-who"><i>C</i><b>Your business</b></div>'
          '<div class="xyt-form"><p>On your website</p><span>Phone</span><b>(555) 014-3321</b><label><i></i>Text me about my request</label></div>'
          '<p class="xyt-m i">Thanks Maya, you&rsquo;re booked for Thursday at 2 PM. Reply STOP to opt out, HELP for help.</p>'
          '<p class="xyt-m o">STOP</p><p class="xyt-m i">You&rsquo;re unsubscribed. No more texts will be sent.</p></div>')
    rules = [('Only people who agreed', 'Texts go to people who gave their number and agreed to hear from you.'),
             ('STOP always works', 'Reply STOP to opt out at any time, or HELP for help.'),
             ('Never a condition', 'Agreeing to texts is never a condition of buying anything.'),
             ('Consent stays private', 'Numbers and consent are never shared for anyone&rsquo;s marketing. Only the service that delivers the texts sees them.')]
    rl = ''.join('<div class="xyt-r"><i>%02d</i><div><b>%s</b><p>%s</p></div></div>' % (k + 1, a, b) for k, (a, b) in enumerate(rules))
    return ('<section class="xyt"><div class="w xyt-i"><div class="xyt-l">%s<div class="xyt-rs">%s</div></div><div class="xyt-v">%s</div></div></section>'
            % (ak_h('Texts are handled carefully.', 'The rules every number we run follows.'), rl, ph))


def _xy_grid():
    return ak_grid4('The short version.', 'Four things to know.', [
        ('Ownership', mc('Owner', '', 'Your business', mc_list([('Leads', 'Yours'), ('Conversations', 'Yours'), ('Customer list', 'Yours')]), 'b'), 'Yours, not ours', 'The leads and conversations your system handles belong to your business. We use them only to run it.'),
        ('Selling', mc('Sold to anyone', 'Never', '0 times', mc_list([('Used for our marketing', 'No'), ('Sold or rented', 'No')]), 'o'), 'Never sold', 'We do not sell personal information, and we never use your customers for our own marketing.'),
        ('Sharing', mc('Shared with', 'Only to run it', 'Service providers', mc_chips(['Hosting', 'Database', 'Texts', 'Email', 'Scheduling', 'Payments'], 'p'), 'p'), 'Only to do the work', 'Shared only with the services that run it, and only what each needs.'),
        ('Control', mc('Your request', 'Done', 'Delete my data', mc_list([('Request received', 'By email'), ('Deleted', 'Confirmed to you')]), 'g'), 'Ask and it is done', 'Ask to see, correct or delete what we hold, by email.')], cls='xy-g4')


def _xy_site():
    rows = [('Forms and emails', 'Name, company, email, phone, website and your message', 'Kept', 'k', 'To reply and prepare for your call'),
            ('Booking a call', 'The time you pick and what you enter', 'Kept', 'k', 'To hold the call'),
            ('The free audit', 'Your public homepage and the numbers you type', 'Not saved', 'n', 'A scrambled IP and the time, only to limit how often it runs'),
            ('Chat on this site', 'Your messages, to write a reply', 'Not stored', 'n', 'A scrambled IP and the time, only to limit use'),
            ('Server logs', 'IP address, browser and pages requested', 'Kept by our host', 'k', 'To keep the site secure and working'),
            ('Analytics', 'Page views, clicks and rough city, with a random ID', 'Counted', 'k', 'No cookies, no ad networks, never sold')]
    tr = ''.join('<div class="xyd-r"><b>%s</b><span>%s</span><em class="%s">%s</em><p>%s</p></div>' % (a, b, c, s, d) for a, b, s, c, d in rows)
    return ('<section class="xyd"><div class="w xyd-i"><div class="xyd-h"><h2>And on this website.</h2><p>What cinderrevenue.com itself collects when you use it, row by row.</p></div>'
            '<div class="xyd-t"><div class="xyd-r xyd-hd"><b>When you</b><span>What it sees</span><em>Kept?</em><p>Why</p></div>%s</div></div></section>' % tr)


def _xy_control():
    steps = [('mail', 'b', 'You ask', 'Email sam.cinderrevenue@gmail.com. Say whether you want to see, correct or delete your information, or stop being contacted.'),
             ('search', 'p', 'We find it', 'Everything we hold about you, across the systems we run.'),
             ('check', 'g', 'It is done', 'Shown, corrected or deleted, and confirmed back to you.')]
    st = ''.join('<div class="xyc-s s%d"><i>%s</i><b>%s</b><p>%s</p></div>' % (k, ak_ic(ic, c), a, b) for k, (ic, c, a, b) in enumerate(steps))
    panel = ('<div class="xyc-p"><div class="xyc-ph"><b>Request</b><span class="ak-chip g">Done</span></div><div class="xyc-pr"><span>From</span><em>maya@example.com</em></div>'
             '<div class="xyc-pr"><span>Asked for</span><em>Delete my information</em></div><div class="xyc-opts"><u>Show me</u><u>Correct it</u><u class="on">Delete it</u><u>Stop contacting me</u></div>'
             '<div class="xyc-pr"><span>Found in</span><em>Customer record, messages, booking</em></div><div class="xyc-ok">%s<span>Deleted and confirmed by email</span></div>'
             '<p class="xyc-ex">Example request, sample data</p></div>' % ak_ic('check', 'g'))
    keep = ('<div class="xyc-k"><b>How long it is kept</b><p>Only as long as it is needed for the work, then deleted or anonymized. Client records are kept for the engagement and for tax and legal requirements.</p>'
            '<b>If a business that uses Cinder contacted you</b><p>That business owns your information. Contact them first, and we will help them handle it.</p></div>')
    return ('<section class="xyc"><div class="w">%s</div><div class="w xyc-i"><div class="xyc-l"><div class="xyc-ss">%s</div>%s</div>%s</div></section>'
            % (ak_h('Ask and it is done.', 'See it, correct it, delete it, or stop hearing from us.'), st, keep, panel))


DATA = (_xy_hero() + _xy_serif() + _xy_flow() + _xy_story() + _xy_texts() + _xy_grid() + _xy_site() + _xy_control()
        + ak_faq('Questions about data.', [
            ('Who owns the leads my system handles?', 'Your business. We process them on your behalf, only to run your system.'),
            ('Who can see my customers?', 'Your team, and us only as needed to build and run your system.'),
            ('Do you sell data or use it for ads?', 'No. We do not sell personal information, and we never use your customers for our own marketing.'),
            ('Which services see it?', 'The providers that run it: hosting, the database, scheduling, email and text delivery, and payment processing. Each gets only what it needs.'),
            ('What happens to the chat on this site?', 'Messages are sent to the AI to write a reply and are not stored. We keep a scrambled form of your IP address and the time, only to limit how often it can be used.'),
            ('Do you use advertising cookies?', 'No. Analytics use a random ID in your browser and a rough city. No cookies, no advertising networks.'),
            ('Is it secure?', 'We use reputable providers, encrypted connections and access controls. No system is perfectly secure, but we take reasonable steps.'),
            ('Where is the full policy?', 'Read the <a href="/privacy">privacy policy</a>. Questions go to sam.cinderrevenue@gmail.com.')])
        + CL + ak_js()
        + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.3});document.querySelectorAll(".xy-fl .xjz-anim").forEach(function(e){io.observe(e)})})();</script>')
