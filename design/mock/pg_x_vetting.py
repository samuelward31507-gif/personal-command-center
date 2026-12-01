# Lead vetting, laid out like Attio's Custom Agents page. Prefix xl-.
# 1 centred hero with two floating cards joined by dotted lines (a lead in, a decision out)
# 2 drifting cards: the questions asked every time
# 3 big-number proof: Siro close rates
# 4 split: from your rules to live; the rule written in a sentence
# 5 dark curtain: runs on your rules
# 6 three-up: any logic you'd use
# 7 "Watch it work": a big window with a lead and the decision path
# 8 three-up columns: every lead, the same standard
AKNEW.add('lead-vetting')


def _xl_hero():
    a = ('<div class="xl-fa ak-card">%s<div><b>New lead &middot; Dana R.</b><span>Replacement &middot; Lakewood &middot; This month</span></div></div>' % ak_ic('bolt', 'b'))
    b = ('<div class="xl-fb ak-card">%s<div><b>Good fit &middot; booked Thu 2 PM</b><span>Matches your area, job and timing</span></div></div>' % ak_ic('check', 'g'))
    c = ('<div class="xl-fc ak-card">%s<div><b>Outside your area</b><span>Polite no sent, kindly worded</span></div></div>' % ak_ic('off', 'o'))
    lines = ('<svg class="xl-ln" viewBox="0 0 1200 700" preserveAspectRatio="none" aria-hidden="true"><path class="g" d="M186 300 V96 Q186 66 216 66 H984 Q1014 66 1014 96 V150"/>'
             '<path class="o" d="M186 380 V604 Q186 634 216 634 H984 Q1014 634 1014 604 V520"/></svg>'
             '<span class="xl-lt g">Matches your rules</span><span class="xl-lt o">Doesn&rsquo;t</span>')
    return ak_hero_center('Lead vetting', 'Only drive out for jobs you want.',
                          'Every new lead is asked your questions first. Good fits get booked. Poor fits get a polite no before anyone gets in the truck.',
                          around=lines + a + b + c, bg='ak-dots', cls='xl-h')


def _xl_cards():
    cards = [('pin', 'b', 'Area check', 'Inside the towns you cover.'), ('tool', 'o', 'Job type', 'The work you actually want.'), ('cash', 'g', 'Job size', 'Above the minimum you set.'),
             ('clock', 'p', 'Timing', 'Now, this month or someday.'), ('home', 'b', 'Owner or renter', 'The person who can say yes.'), ('cam', 'o', 'Photos first', 'A look before you drive.'),
             ('repeat', 'g', 'Repeat customer', 'Known people skip the line.'), ('filter', 'p', 'Spam and sales', 'Vendors never reach you.'), ('user', 'b', 'Duplicate check', 'Same person, one lead.'),
             ('bolt', 'o', 'Urgent jobs', 'Flagged to you straight away.'), ('msg', 'g', 'Follow-up questions', 'Asked only if needed.'), ('flag', 'p', 'Your own rule', 'Anything you&rsquo;d ask yourself.')]
    return ak_cards('Your questions, asked every time.', 'Every lead gets the same checks, in the same order, before it reaches your calendar.', cards, cls='xl-k')


def _xl_rule():
    vis = ('<div class="xl-rv"><div class="xl-pr ak-card"><span class="ak-type" data-p="Only book replacements in Lakewood, Arvada and Golden. Anything under $1,500, offer a phone call instead.|If they rent, ask for the owner&rsquo;s number before booking.|Send me anything marked urgent straight away.">Only book replacements in Lakewood, Arvada and Golden. Anything under $1,500, offer a phone call instead.</span>'
           '<div><span class="ak-chip">%s Your rules</span><b>%s</b></div></div>'
           '<div class="xl-bl">%s</div><p class="xl-ex">%s</p></div>'
           % (ak_ic('user'), ak_ic('up'), ''.join('<div class="ak-card">%s<b>%s</b><span>%s</span></div>' % (ak_ic(i, c), a, x) for i, c, a, x in [
               ('pin', 'b', 'Area', 'Lakewood, Arvada, Golden'), ('tool', 'o', 'Job', 'Replacements'), ('cash', 'g', 'Minimum', '$1,500, else a phone call')]), _EX))
    return ak_bigsplit('From your rules to live, in an afternoon.', 'Say it the way you&rsquo;d tell a new hire.',
                       [('Say it in a sentence.', 'Your area, your jobs, your minimum, in plain words.'), ('See it as steps.', 'Each rule becomes a check you can read and change.'),
                        ('Runs on every lead.', 'From the first one tonight to the hundredth this month.')], vis, cls='xl-b')


def _xl_logic():
    v1 = ('<div class="xl-v1">%s</div>' % ''.join('<div class="ak-card"><span>%s</span><b>%s</b></div>' % (ak_ic(i, c), t) for i, c, t in [('phone', 'b', 'Missed call'), ('msg', 'p', 'Facebook message'), ('globe', 'g', 'Website form')]))
    v2 = ('<div class="xl-v2"><div class="ak-card xl-q">%s<b>Is it a fit?</b></div><svg class="xl-br" viewBox="0 0 300 70" aria-hidden="true"><path d="M150 0 V18 Q150 28 140 28 H60 Q50 28 50 38 V70"/><path d="M150 0 V70"/><path d="M150 0 V18 Q150 28 160 28 H240 Q250 28 250 38 V70"/></svg>'
          '<div class="xl-v2r"><div class="ak-card g">%s<b>Book it</b><span>All rules pass</span></div><div class="ak-card">%s<b>Ask you</b><span>One unsure</span></div><div class="ak-card o">%s<b>Polite no</b><span>Outside your rules</span></div></div></div>'
          % (ak_ic('split', 'p'), ak_ic('cal', 'g'), ak_ic('user', 'b'), ak_ic('msg', 'o')))
    v3 = ('<div class="xl-v3 ak-card"><p>Your questions</p>%s<div class="xl-add">+ Add a question</div></div>'
          % ''.join('<div><i>%d</i>%s</div>' % (k + 1, q) for k, q in enumerate(['Which town is the job in?', 'What kind of job is it?', 'When do you want it done?'])))
    return ak_feature('Any logic you&rsquo;d use.', 'Start from any lead, branch the way you think, ask your own questions.',
                      [(v1, 'Starts from any lead.', 'Calls, messages, forms and chats all go through the same checks.'),
                       (v2, 'Branches like you would.', 'Book it, check with you first, or send a polite no.'),
                       (v3, 'Your own questions.', 'Add, remove or reorder them whenever you like.')], cls='xl-f')


def _xl_watch():
    ans = [('Town', 'Lakewood'), ('Job', 'Full replacement'), ('Timing', 'This month'), ('Owner', 'Yes'), ('Photos', '3 sent')]
    a = ''.join('<div><span>%s</span><b class="v%d"></b><em class="ak-chip g ak-h k%d">%s</em></div>' % (k_, i, i, ak_ic('check')) for i, (k_, v) in enumerate(ans))
    path = [('bolt', 'b', 'Lead arrived', 'Facebook message &middot; 8:14 PM'), ('list', 'p', 'Asked 5 questions', 'Answered in 3 minutes'), ('check', 'g', 'Good fit', 'All your rules passed'), ('cal', 'g', 'Booked', 'Thu 2:00 PM &middot; reminder set')]
    p = ''.join('<div class="xl-ps ak-h p%d">%s<div><b>%s</b><span>%s</span></div></div>' % (i, ak_ic(ic, c), a_, b_) for i, (ic, c, a_, b_) in enumerate(path))
    body = ('<div class="xl-ww"><div class="xl-wl"><div class="xl-wh"><i>D</i><div><b>Dana R.</b><span>Lead &middot; today</span></div><span class="ak-chip xl-dc">Checking</span></div>'
            '<p class="xl-wk">Answers</p>%s</div><div class="xl-wr"><p class="xl-wk">What happened</p>%s<div class="xl-bt ak-h"><b class="xl-bb">%s Booked &middot; Thu 2:00 PM</b><span>Confirmation sent to Dana</span></div></div></div>' % (a, p, ak_ic('cal')))
    steps = [['wait', 500], ['add', '.p0', 'on', 600]]
    for i, (k_, v) in enumerate(ans):
        steps += [['type', '.v%d' % i, v, 38], ['add', '.k%d' % i, 'on', 250]]
        if i == 0:
            steps += [['add', '.p1', 'on', 300]]
    steps += [['text', '.xl-dc', 'Good fit', 0], ['add', '.xl-dc', 'g', 0], ['add', '.p2', 'on', 700], ['add', '.p3', 'on', 500], ['add', '.xl-bt', 'on', 700],
              ['move', '.xl-bb', 900], ['click', '.xl-bb'], ['wait', 2200], ['cur', 88, 92, 700], ['wait', 600]]
    return ('<section class="xl-w"><div class="w xl-wi"><h2 class="ak-t c">Watch it work. <span>Every answer, every check and the decision, on the lead.</span></h2></div>'
            '<div class="w xl-wv">%s</div></section>' % ak_win(ak_play(body, steps, cls='xl-pl'), 'Leads'))


def _xl_std():
    c = [('eye', 'Decided by your rules.', 'Not a mood, not a busy day. The same checks for every lead.'), ('list', 'It shows its reasoning.', 'See which answer passed or failed which rule.'),
         ('user', 'Always in your hands.', 'Overrule any decision. Book the no, or turn down the yes.')]
    return ('<section class="xl-s"><div class="w xl-si">%s<div class="xl-sg">%s</div></div></section>'
            % (ak_h('Every lead, the same standard.', 'Not just the ones you had time to call back.'), ''.join('<div>%s<b>%s</b><p>%s</p></div>' % (ak_ic(i, 'ln'), a, b) for i, a, b in c)))


LEAD_VETTING = (_xl_hero() + _xl_cards()
                + ak_stat('Most visits don&rsquo;t end in a yes.', 'So every drive should be to a job you want.', '27<small>/100</small>',
                          'in-home consultations ended in a commitment in 2026. The other 73 still cost the drive and the time on site.',
                          'Siro, home improvement close rate benchmarks, 2026', 'https://www.siro.ai/in-home-insider/benchmarks', cls='xl-st')
                + _xl_rule()
                + ak_dark('Runs on', 'Your rules.', [('pin', 'Your area.', 'The towns you cover.'), ('tool', 'Your jobs.', 'The work you want.'), ('cash', 'Your minimum.', 'Smaller jobs, a phone call.'),
                                                   ('cal', 'Your calendar.', 'Good fits, booked straight in.'), ('msg', 'Your wording.', 'A no that keeps your name good.')], art='curtain')
                + _xl_logic() + _xl_watch() + _xl_std() + CL + ak_js())


# ---- v2 sections (Dec 1): real app hero, service-area map, serif statement
def _xl_hero2():
    cols = [('New', '', [('Dana R.', 'Replacement &middot; Lakewood', 'Just in', '')]),
            ('Asking questions', 'b', [('Priya S.', 'New install &middot; Golden', '3 of 5 answered', 'b'), ('Sam K.', 'Not sure yet', '2 of 5 answered', 'b')]),
            ('Booked', 'g', [('Owen B.', 'Repair &middot; Arvada', 'Thu 2:00 PM', 'g'), ('Kim L.', 'Replacement &middot; Golden', 'Fri 9:00 AM', 'g'), ('Marcus T.', 'Repair &middot; Lakewood', 'Mon 11:00 AM', 'g')]),
            ('Polite no', 'o', [('Mike T.', 'Outside your area', 'No sent, kindly', 'o'), ('Ana G.', 'Job you don&rsquo;t do', 'Pointed elsewhere', 'o')])]
    def card(n, x, s, c, k):
        return '<div class="xlh-c">%s<div><b>%s</b><span>%s</span></div><em class="ak-chip %s">%s</em></div>' % (aw_av(n, k), n, x, c, s)
    body = '<div class="xlh-b">%s</div>' % ''.join(
        '<div class="xlh-col"><p><i class="d %s"></i>%s<em>%d</em></p>%s</div>' % (c, t, len(cs), ''.join(card(*x, k=i + j) for j, x in enumerate(cs))) for i, (t, c, cs) in enumerate(cols))
    win = aw('Inbox', 'Leads &nbsp;/&nbsp; <b>This week</b>', body, aw_btn('Your rules') + aw_btn('New lead', True), badge=('Inbox', '1'), frame='win')
    return ak_hero_center('Lead vetting', 'Only drive out for jobs you want.',
                          'Every new lead is asked your questions first. Good fits get booked. Poor fits get a polite no before anyone gets in the truck.',
                          below='<div class="xlh-v">%s</div>' % win, cls='xl-h2')


def _xl_serif():
    return ('<section class="xl-se"><div class="w xl-sei"><p class="xl-st">A drive to a job you were never going to get costs the same as one you win. '
            '<span>So every lead is asked first, the same way, every time.</span></p></div></section>')


def _xl_map():
    # a service area drawn as a line map; leads land as pins inside or outside it
    streets = ''.join('<path d="M%d 0 V420"/>' % x for x in range(40, 640, 60)) + ''.join('<path d="M0 %d H640"/>' % y for y in range(30, 420, 60))
    area = 'M150 90 C 230 50, 380 60, 450 110 C 520 160, 520 270, 450 320 C 380 370, 220 370, 160 310 C 100 250, 90 130, 150 90 Z'
    towns = [('Golden', 210, 150), ('Arvada', 370, 130), ('Lakewood', 300, 280)]
    pins = [(250, 190, 'g', 'Priya S.', 'Golden &middot; install', 0), (400, 170, 'g', 'Owen B.', 'Arvada &middot; repair', 1), (330, 250, 'g', 'Dana R.', 'Lakewood', 2),
            (560, 80, 'o', 'Mike T.', 'Outside your area', 3), (80, 360, 'o', 'Jo W.', 'Outside your area', 4), (590, 330, 'o', 'Ray P.', 'Outside your area', 5)]
    tl = ''.join('<text class="tn" x="%d" y="%d">%s</text>' % (x, y, t) for t, x, y in towns)
    pn = ''.join('<g class="pn %s p%d" transform="translate(%d %d)"><circle r="14" class="h"/><circle r="6"/></g>' % (c, k, x, y) for x, y, c, _, _, k in pins)
    lb = ''.join('<div class="xlm-l %s p%d" style="left:%.1f%%;top:%.1f%%"><b>%s</b><span>%s</span></div>' % (c, k, x / 6.4, y / 4.2, n, t) for x, y, c, n, t, k in pins if k in (0, 3, 5))
    rules = [('pin', 'Your area', 'Golden, Arvada and Lakewood. Anything outside gets a kind no.'), ('tool', 'Your jobs', 'Replacements, installs and repairs. Not the work you turn down.'),
             ('cash', 'Your minimum', 'Smaller jobs get a phone call instead of a drive.'), ('cal', 'Your calendar', 'Good fits pick a real open time.'),
             ('msg', 'Your wording', 'A no that keeps your name good.')]
    rl = ''.join('<div class="xlm-r">%s<div><b>%s</b><p>%s</p></div></div>' % (ak_ic(i, 'ln'), a, b) for i, a, b in rules)
    return ('<section class="xlm"><div class="w xlm-i"><div class="xlm-t"><p class="xlm-k">Runs on your rules</p><h2>Your area, drawn on a map.</h2>'
            '<p class="xlm-s">Leads inside the line get asked the rest of your questions. Leads outside it get a polite no in seconds.</p><div class="xlm-rs">%s</div></div>'
            '<div class="xlm-v xjz-anim"><svg viewBox="0 0 640 420" aria-hidden="true"><g class="st">%s</g><path class="ar" d="%s"/><path class="ao" d="%s"/>%s%s</svg>%s'
            '<div class="xlm-lg"><span><i class="g"></i>Inside: asked and booked</span><span><i class="o"></i>Outside: polite no</span><em>Example business, sample data</em></div></div></div></section>'
            % (rl, streets, area, area, tl, pn, lb))


LEAD_VETTING = (_xl_hero2() + _xl_cards()
                + ak_stat('Most visits don&rsquo;t end in a yes.', 'So every drive should be to a job you want.', '27<small>/100</small>',
                          'in-home consultations ended in a commitment in 2026. The other 73 still cost the drive and the time on site.',
                          'Siro, home improvement close rate benchmarks, 2026', 'https://www.siro.ai/in-home-insider/benchmarks', cls='xl-st')
                + _xl_serif() + _xl_rule() + _xl_map()
                + _xl_logic() + _xl_watch() + CL + ak_js()
                + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.3});document.querySelectorAll(".xlm .xjz-anim").forEach(function(e){io.observe(e)})})();</script>')
