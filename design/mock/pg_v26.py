# Booking, laid out like Attio's Workflows page, with our product and words. Prefix: bw.
# 1 split hero: pill, headline, two buttons; a live node flow on the right (trigger, steps, two branches)
# 2 two rows of situation cards moving sideways
# 3 five columns over the fine vertical-line band
# 4 a centred serif quote, from a sourced survey, not a made-up customer
# 5 split: three steps on the left with a progress rule, a live thread on the right that changes with each step
# 6 dark band: lines falling to an arc, "Runs on your calendar", five icon columns
# 7 "Built for the messy weeks": three cards, each with a small flow
# 8 "Your rules by default": three columns
_BZ_I = {
    'bolt': '<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>', 'cal': '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    'list': '<path d="M8 7h11M8 12h11M8 17h11"/><circle cx="4.5" cy="7" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="17" r="1"/>',
    'tap': '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11l4.3.9a2 2 0 0 1 1.6 2.2l-.6 4.4A2 2 0 0 1 15.3 20H11a2 2 0 0 1-1.6-.8L6 14.5a1.4 1.4 0 0 1 2-2L9 13.5"/>',
    'lock': '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 'bell': '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    'clock': '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', 'car': '<path d="M5 16V12l2-5h10l2 5v4"/><path d="M4 16h16v2H4z"/><circle cx="8" cy="16" r="1.5"/><circle cx="16" cy="16" r="1.5"/>',
    'user': '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>', 'team': '<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5"/><circle cx="17" cy="8" r="2.4"/><path d="M16.5 13.2c2.2.2 3.7 1.5 4.2 3.8"/>',
    'off': '<circle cx="12" cy="12" r="8"/><path d="M6.5 17.5 17.5 6.5"/>', 'move': '<path d="M4 12h16M15 7l5 5-5 5"/>', 'split': '<path d="M12 4v6M12 10 6 16v4M12 10l6 6v4"/>',
    'eye': '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>', 'pause': '<rect x="6.5" y="5" width="3.5" height="14" rx="1"/><rect x="14" y="5" width="3.5" height="14" rx="1"/>',
}


def _bz_ic(k, c=''):
    return '<span class="bz-ic %s"><svg viewBox="0 0 24 24" aria-hidden="true">%s</svg></span>' % (c, _BZ_I[k])


def _bz_hero():
    nodes = [('t', 'bolt', 'b', 'When a lead says yes', 'On the phone, in a message, or on your website.'),
             ('a', 'cal', 'o', 'Check your calendar', 'Your hours, booked jobs and the drive between them.'),
             ('a', 'list', 'p', 'Offer three open times', 'Real times you can do, sent in your words.'),
             ('a', 'tap', 'g', 'They pick Thu 2 PM', 'The slot locks so nobody else gets it.')]
    n = ''.join('<div class="bz-n" data-k="%d">%s<div class="bz-nc">%s<div><b>%s</b><span>%s</span></div></div><em class="bz-st"><i class="d">Completed</i><i class="r">Running</i></em></div>'
                % (k, '<p class="bz-trig">Trigger</p>' if t == 't' else '', _bz_ic(ic, c), a, b) for k, (t, ic, c, a, b) in enumerate(nodes))
    leaves = ('<div class="bz-lv"><div class="bz-leaf" data-k="4">%s<b>Add to your calendar</b></div><div class="bz-leaf" data-k="5">%s<b>Reminder the night before</b></div></div>'
              % (_bz_ic('cal', 'g'), _bz_ic('bell', 'b')))
    flow = '<div class="bz-fl" id="bzf" aria-hidden="true">%s<svg class="bz-br" viewBox="0 0 420 70" preserveAspectRatio="none"><path d="M210 0 V24 Q210 34 200 34 H80 Q70 34 70 44 V70 M210 24 Q210 34 220 34 H340 Q350 34 350 44 V70"/></svg>%s</div>' % (n, leaves)
    js = ('<script>(function(){var f=document.getElementById("bzf");if(!f)return;var N=f.querySelectorAll("[data-k]"),k=0;'
          'function set(s){[].forEach.call(N,function(e){var i=+e.dataset.k;e.className=e.className.replace(/ (done|run)/g,"");if(i<s||(s>=6&&i>=4))e.className+=" done";else if(i==s||(s==4&&i==5))e.className+=" run"})}'
          'if(matchMedia("(prefers-reduced-motion: reduce)").matches){set(6);return}'
          'function n(){set(k);k=k>=6?0:(k==4?6:k+1);setTimeout(n,k==0?3200:1300)}n()})()</script>')
    return ('<section class="bz-h"><div class="w bz-hi"><div class="bz-ht"><a class="hm-p" href="/free-audit">Booking<i></i></a><h1>Estimates on your calendar, booked for you.</h1>'
            '<p>Serious leads pick a time you&rsquo;re actually free, get reminded and show up. Nobody plays phone tag.</p><div class="cta">%s%s</div></div>%s</div>%s</section>' % (BOOK, AUDITLINK, flow, js))


def _bz_marquee():
    cards = [('bolt', 'b', 'A slot just opened', 'It&rsquo;s offered to the next lead who needs one.'), ('move', 'o', 'They need to move it', 'They reply to the text and pick a new time.'),
             ('team', 'p', 'Two people, one slot', 'The first to confirm gets it. The other gets the next.'), ('split', 'g', 'A job needing two visits', 'Both are booked together, in order.'),
             ('car', 'b', 'Far from your other jobs', 'Steered to a day you&rsquo;re already in that area.'), ('user', 'o', 'A job that needs you', 'Only booked into your own calendar.'),
             ('off', 'p', 'Weekends and holidays', 'Only booked if you&rsquo;ve opened them.'), ('clock', 'g', 'They want a time you don&rsquo;t have', 'It offers the closest ones instead.')]
    def row(cs, rev):
        one = ''.join('<div class="bz-mc">%s<b>%s</b><span>%s</span><em>%s Cinder</em></div>' % (_bz_ic(ic, c), a, b, _MK) for ic, c, a, b in cs)
        return '<div class="bz-mr%s"><div class="bz-mt">%s%s</div></div>' % (' rev' if rev else '', one, one)
    return ('<section class="bz-m"><div class="w bz-mh"><p class="fu-lab">Every situation</p><h2>The normal days and the awkward ones. <span>Each handled the same way, every time.</span></h2></div>'
            '<div class="bz-mw" aria-label="Booking situations">%s%s</div></section>' % (row(cards, False), row(cards[4:] + cards[:4], True)))


def _bz_cols():
    c = [('Offer', 'Three real times, sent in seconds.'), ('Lock', 'The picked slot is held for them.'), ('Confirm', 'A text with the time and what to expect.'),
         ('Remind', 'The night before. They reply C.'), ('Reschedule', 'They move it themselves, no call.')]
    return ('<section class="bz-c"><div class="w bz-ci"><h2>Every step of a booking, handled. <span>Beside you and your crew.</span></h2>'
            '<div class="bz-cg">%s</div></div><div class="w bz-lines" aria-hidden="true"></div></section>' % ''.join('<div><b>%s</b><span>%s</span></div>' % x for x in c))


def _bz_quote():
    return ('<section class="bz-q"><div class="w bz-qi" data-in=".1"><p class="bz-qq">&ldquo;56%% of homeowners want a reminder the day before their appointment. 69%% want a confirmation the moment they book.&rdquo;</p>'
            '<p class="bz-qa"><b>Housecall Pro</b><span>Homeowner survey &middot; <a href="%s" rel="nofollow noopener" target="_blank">source</a></span></p>'
            '<p class="bz-qs">And in one clinical study, a single text reminder cut missed appointments by 38%%. <a href="%s" rel="nofollow noopener" target="_blank">BMC Ophthalmology</a></p></div></section>'
            % (_SRC['hcp'][1], _SRC['bmc'][1]))


def _bz_split():
    steps = [('Three real times, not a link.', 'It checks your calendar and the drive between jobs, then offers times you can actually do.'),
             ('They tap one. It locks.', 'It lands on your calendar with the address and the job, so nobody else gets it.'),
             ('Reminded the night before.', 'They reply C to confirm, or pick a new time without calling you.')]
    st = ''.join('<div class="bz-s%s" data-s="%d"><b>%s</b><p>%s</p><i></i></div>' % (' on' if k == 0 else '', k, a, b) for k, (a, b) in enumerate(steps))
    thread = ('<div class="bz-tw"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><em>Jordan P.</em><u>%s</u></div><div class="bz-tb">'
              '<p class="bq-m them">Need an estimate for a replacement. 14 Oak St.</p>'
              '<div class="bz-x x0"><p class="bq-m you">Thanks Jordan. Pick a time that suits you:</p><div class="bq-ch"><span>Wed 1 PM</span><span class="bz-pk">Thu 2 PM</span><span>Fri 8 AM</span></div></div>'
              '<div class="bz-x x1"><p class="bq-m them">Thu 2 PM works.</p><div class="bz-lock">%s<b>Thursday, 2:00 PM</b><span>14 Oak St &middot; Full replacement</span></div></div>'
              '<div class="bz-x x2"><div class="bq-rm"><b>Reminder sent</b><span>Wed 7:00 PM</span></div><p class="bq-m them">C</p><div class="bq-ok">Confirmed</div></div>'
              '</div></div>' % (_MK, _EX, _bz_ic('lock', 'b')))
    js = ('<script>(function(){var r=document.getElementById("bzs");if(!r)return;var S=r.querySelectorAll(".bz-s"),t=r.querySelector(".bz-tw");'
          'function f(){var m=innerHeight*.55,a=0;for(var i=0;i<S.length;i++)if(S[i].getBoundingClientRect().top<m)a=i;for(var j=0;j<S.length;j++)S[j].classList.toggle("on",j==a);t.className="bz-tw s"+a}'
          'addEventListener("scroll",f,{passive:true});f()})()</script>')
    return ('<section class="bz-sp" id="bzs"><div class="w bz-si"><div class="bz-sl"><h2>From yes to booked, before they ask anyone else. <span>Offer it. Lock it. Remind it.</span></h2>%s</div>'
            '<div class="bz-sr"><div class="bz-sk">%s</div></div></div>%s</section>' % (st, thread, js))


def _bz_dark():
    lines = ''
    for i in range(121):
        x = i * 10
        y = 210 - 150 * math.sin(math.pi * i / 120.0)
        lines += '<path d="M%d 0 V%.1f"/>' % (x, y)
    cols = [('clock', 'Your hours.', 'Only the times you work.'), ('car', 'Your drive time.', 'Room between jobs, by area.'), ('list', 'Your job lengths.', 'Each kind of job, its own time.'),
            ('team', 'Your crew.', 'Each person, their own calendar.'), ('off', 'Your days off.', 'Blocked means blocked.')]
    return ('<section class="bz-d"><svg class="bz-arc" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">%s</svg>'
            '<div class="w bz-di"><p class="bz-dk">Runs on</p><h2>Your calendar.</h2></div>'
            '<div class="w bz-dg">%s</div></section>' % (lines, ''.join('<div>%s<b>%s</b><span>%s</span></div>' % (_bz_ic(ic, 'dk'), a, b) for ic, a, b in cols)))


def _bz_three():
    def mini(rows):
        return '<div class="bz-mf">%s</div>' % ''.join('<div class="bz-mn%s">%s<span>%s</span><i></i></div>' % (' t' if k == 0 else '', _bz_ic(ic, c), t) for k, (ic, c, t) in enumerate(rows))
    cards = [(mini([('bolt', 'b', 'Lead says yes'), ('list', 'p', 'Offer three times'), ('cal', 'g', 'Booked')]), 'Book from any ask.', 'Phone, messages, your website form or a quote they approved.'),
             (mini([('move', 'o', 'They need to move it'), ('cal', 'g', 'Find the next slot'), ('bell', 'b', 'New reminder')]), 'Handle any change.', 'Moves, cancels and no-shows are picked up and rebooked.'),
             (mini([('team', 'p', 'Two people, one slot'), ('lock', 'b', 'First to confirm'), ('clock', 'o', 'Next slot for the other')]), 'Never double-booked.', 'One calendar, one truth, for you and the crew.')]
    return ('<section class="bz-t"><div class="w bz-ti"><h2>Built for the messy weeks. <span>Book from any ask. Handle any change. Never double-book.</span></h2>'
            '<div class="bz-tg">%s</div></div></section>' % ''.join('<div class="bz-tc">%s<b>%s</b><p>%s</p></div>' % x for x in cards))


def _bz_trust():
    c = [('eye', 'Every booking on the record.', 'See what was offered, what they picked and every reminder sent.'), ('user', 'Your rules, not ours.', 'Your hours, your job lengths, how far ahead people can book.'),
         ('pause', 'Pause it any time.', 'Hold bookings for your yes first, or switch it off for a week.')]
    return ('<section class="bz-u"><div class="w bz-ui"><h2>Yours by default. <span>Your rules. Every step on record. Pause anytime.</span></h2>'
            '<div class="bz-ug">%s</div></div></section>' % ''.join('<div>%s<b>%s</b><p>%s</p></div>' % (_bz_ic(ic, 'ln'), a, b) for ic, a, b in c))


BOOKING = (_bz_hero() + _bz_marquee() + _bz_cols() + _bz_quote() + _bz_split() + _bz_dark() + _bz_three() + _bz_trust() + CL)
