# Call review, rebuilt (Dec 1) on the kit from the existing page's facts. Prefix xcr-.
AKNEW.add('call-review')

_XCR_CALLS = [('Mon 9:14', 'New caller, new install', 'Wanted a quote. Estimate booked for Wednesday.', 'Booked', 'g', 0),
              ('Mon 2:40', 'Existing customer', 'Asked when the crew arrives. Told 1:40 PM.', 'Handled', '', 1),
              ('Tue 11:05', 'New caller, repair', 'Asked about financing. Was told to call back. Did not.', 'Job lost at 1:42', 'r', 2),
              ('Wed 4:22', 'Supplier', 'Delivery moved to Friday.', 'Handled', '', 3),
              ('Thu 8:30', 'Existing customer', 'Unhappy about a late start on Tuesday.', 'Flagged for you', 'o', 4)]
_XCR_TX = [('1:20', 'Caller', 'How much would a repair cost?', ''), ('1:28', 'Office', 'It depends, somebody would have to come look at it.', ''),
           ('1:42', 'Caller', 'Do you do financing or payment plans?', 'k'), ('1:47', 'Office', 'I&rsquo;m not sure, you&rsquo;d have to call back and ask the owner.', 'r'),
           ('1:55', 'Caller', 'Okay. I&rsquo;ll think about it.', '')]


def _xcr_hero():
    rows = ''.join('<div class="xcr-cl%s">%s<div><p><b>%s</b><em>%s</em></p><span>%s</span></div><u class="ak-chip %s">%s</u></div>'
                   % (' on' if k == 2 else '', ak_ic('phone', c or 'ln'), who, t, x, c, tag) for t, who, x, tag, c, k in _XCR_CALLS)
    tx = ''.join('<div class="xcr-tl %s"><em>%s</em><b>%s</b><p>%s</p></div>' % (c, t, w, x) for t, w, x, c in _XCR_TX[1:4])
    side = ('<div class="xcr-sd"><div class="xcr-sh"><b>Tue 11:05 &middot; repair</b><span>3 min 10 sec</span></div><div class="xcr-sm"><p>Summary</p>Asked about price and financing. Told to call back. Did not book.</div>'
            '%s<div class="xcr-fl">%s<span>Job lost at 1:42</span></div></div>' % (tx, ak_ic('flag', 'r')))
    body = '<div class="xcr-hb"><div class="xcr-cls"><p class="xcr-lh">Last week&rsquo;s calls</p>%s</div>%s</div>' % (rows, side)
    win = aw('Inbox', 'Calls &nbsp;/&nbsp; <b>Last week</b>', body, aw_btn('Patterns') + aw_btn('Share with team', True), frame='win')
    return ak_hero_center('Call review', 'Every call read. The ones that matter, flagged.',
                          'Calls are transcribed and summarised. The ones where a job was lost, or a customer was unhappy, are flagged for you.',
                          below='<div class="xcr-hv">%s</div>' % win, cls='xcr-h')


def _xcr_serif():
    return ('<section class="xcr-se"><div class="w xcr-sei"><p class="xcr-st">Somewhere in last month&rsquo;s calls is the job you didn&rsquo;t get. '
            '<span>Nobody has hours to listen back, so the same calls keep going wrong the same way.</span></p></div></section>')


def _xcr_wave():
    import math
    n = 96
    bars = ''
    for i in range(n):
        h = 6 + abs(math.sin(i * .37) * 18 + math.sin(i * 1.3) * 9) + (8 if 40 < i < 60 else 0)
        cls = 'k' if 51 <= i <= 56 else ('p' if i < 51 else '')
        bars += '<rect class="%s" x="%.1f" y="%.1f" width="5" height="%.1f" rx="2.5"/>' % (cls, i * 10, 40 - h / 2, h)
    tx = ''.join('<div class="xcw-l %s"><em>%s</em><b>%s</b><p>%s</p></div>' % (c, t, w, x) for t, w, x, c in _XCR_TX)
    return ('<section class="xcw"><div class="w">%s</div><div class="w xcw-i xjz-anim"><div class="xcw-c"><div class="xcw-hd"><div><b>Tue 11:05 &middot; New caller, repair</b><span>3 min 10 sec</span></div>'
            '<em class="ak-chip r">Job lost</em></div><div class="xcw-wv"><svg viewBox="0 0 960 80" preserveAspectRatio="none">%s</svg><i class="xcw-ph"></i>'
            '<div class="xcw-mk"><b>1:42</b><span>The moment it slipped</span></div></div><div class="xcw-tm"><span>0:00</span><span>1:00</span><span>2:00</span><span>3:10</span></div>'
            '<div class="xcw-b"><div class="xcw-tx">%s</div><div class="xcw-bt"><p>What to say instead</p><b>&ldquo;Good question. I&rsquo;ll have the owner call you today about payment options. What time suits you?&rdquo;</b>'
            '<span>Keeps the caller, and books the next step.</span><div class="xcw-sc"><span>Did it book?</span><em class="n">No</em><span>Price handled?</span><em class="n">No</em><span>Next step clear?</span><em class="n">No</em></div></div></div>'
            '<p class="xcw-ex">Example business, sample data</p></div></div></section>'
            % (ak_h('Every call read.', 'The moment it was lost, flagged.', cls='c'), bars, tx))


def _xcr_pattern():
    wk = [(3, 2), (2, 1), (4, 3), (2, 1)]
    mx = 5.0
    b = ''.join('<div class="xcy-w"><div class="xcy-bb"><i class="a" style="height:%d%%"></i><i class="l" style="height:%d%%"></i></div><span>Week %d</span></div>'
                % (a / mx * 100, l / mx * 100, k + 1) for k, (a, l) in enumerate(wk))
    r, c = 52, 2 * 3.14159 * 52
    donut = ('<svg class="xcy-dn" viewBox="0 0 140 140"><circle cx="70" cy="70" r="%d" class="bg"/><circle cx="70" cy="70" r="%d" class="fg" style="stroke-dasharray:%.1f %.1f"/></svg>'
             '<div class="xcy-dt"><b>7 of 11</b><span>did not book</span></div>' % (r, r, c * 7 / 11, c))
    return ('<section class="xcy"><div class="w xcy-i"><div class="xcy-t"><p class="xcy-k">Across a month</p><h2>You fix the pattern, not just the call.</h2>'
            '<p>The question that keeps costing you work, found across every call instead of the one you overheard.</p>'
            '<div class="xcy-q"><span>A pattern this month</span><b>&ldquo;Do you do financing?&rdquo;</b><p>Asked on 11 calls this month. 7 of those callers did not book.</p></div></div>'
            '<div class="xcy-v"><div class="xcy-d">%s</div><div class="xcy-ch"><p><i class="a"></i>Asked <i class="l"></i>Did not book</p><div class="xcy-ws">%s</div></div>'
            '<p class="xcy-ex">Example business, sample data</p></div></div></section>' % (donut, b))


def _xcr_story():
    sc = [('Did it book?', 'No', 'n'), ('Was price handled?', 'No', 'n'), ('Was the next step clear?', 'No', 'n')]
    s = ''.join('<div class="xcs-r"><span>%s</span><em class="%s">%s</em></div>' % x for x in sc)
    vis = ('<div class="xcs"><div class="xcs-a xcs-k0"><i class="xcs-rec"></i><b>Recording</b><span>Callers hear the notice your state requires</span></div>'
           '<div class="xcs-b xcs-k1"><p>Scored</p>%s</div>'
           '<div class="xcs-c xcs-k2"><p>Patterns this month</p><div><u>Financing asked, 11 calls</u><u>Price not given, 6 calls</u><u class="g">Booked on first call, 24 calls</u></div></div>'
           '<div class="xcs-d xcs-k3"><b>The short version</b><span>What&rsquo;s working: first-call bookings. What&rsquo;s costing jobs: financing questions.</span></div>'
           '<div class="xcs-e xcs-k4"><p>Coaching</p><b>At 1:42, offer a call from the owner about payment options.</b></div>'
           '<p class="xcs-ex">Example business, sample data</p></div>' % s)
    return ak_story('How it runs.', 'Nothing hidden. This is exactly what it does.', [
        ('Calls are recorded', 'With the notice your area requires.'),
        ('Each call is scored', 'Did it book? Was price handled? Was the next step clear?'),
        ('Patterns are found', 'Across a week and a month, not one call.'),
        ('You get the short version', 'What&rsquo;s working, what&rsquo;s costing jobs.'),
        ('Coaching is specific', 'The exact moment, and what to say instead.')], vis, cls='xcr-so')


def _xcr_change():
    rows = [('Nobody knows what was said.', 'Every call has a summary.'), ('You hear about problems from the customer.', 'You see them the same day.'),
            ('Training is guesswork.', 'Training uses real calls.'), ('Coaching from the one call you overheard.', 'Read three calls, not three hundred.')]
    r = ''.join('<div class="xcr-cr"><span>%s</span><i>&rarr;</i><b>%s</b></div>' % x for x in rows)
    return ('<section class="xcr-ch"><div class="w xcr-chi"><div>%s</div><div><div class="xcr-cr xcr-chd"><span>Before</span><i></i><b>With call review</b></div>%s</div></div></section>'
            % (ak_h('What changes.', 'The calls stop being a mystery.'), r))


def _xcr_cases():
    return ak_vgrid('What it does when things are not simple.', 'Real situations owners ask about.', [
        (mc('Tue 11:05', 'Flagged', 'Slipped at 1:42', mc_steps([('1:20', 'Price asked', 1), ('1:42', 'Financing asked', 1), ('1:55', 'Caller left', 0)], 'r'), 'r'), 'A call that should have booked', 'Flagged with where it slipped.'),
        (mc('Price question', 'Better answer', 'Shown', mc_chat([('i', 'How much would it cost?'), ('o', 'Most run $400 to $900. Want a free look?')]), 'o'), 'A price question handled badly', 'Shown, with a better answer.'),
        (mc('Objection', 'Every week', '&ldquo;Too expensive&rdquo;', mc_bars([3, 4, 3, 5], 'p', ['W1', 'W2', 'W3', 'W4']), 'p'), 'The same objection every week', 'Named, with a way to answer it.'),
        (mc('Mon 9:14', 'Saved', 'Great call', mc_list([('Booked', 'Yes'), ('Price handled', 'Yes'), ('Shared with team', 'Yes')]), 'g'), 'A great call', 'Saved as an example for the team.'),
        (mc('Thu 3:10', 'Caught', 'No callback', mc_flow('Missed', 'Follow-up', 'b'), 'b'), 'A missed follow-up', 'Caught and sent to follow-up.'),
        (mc('Wed 4:50', 'Private', 'Rushed call', mc_doc('Note for you only', [88, 64, 40], 'PRIVATE', 'r'), 'r'), 'A rude or rushed call', 'Flagged to you privately.'),
        (mc('New hire', 'Closer look', 'First 20 calls', mc_line([4, 5, 6, 6, 7, 8, 8], 'g'), 'g'), 'A new hire&rsquo;s first calls', 'Reviewed more closely.'),
        (mc('Lead sources', 'Call quality', 'By source', mc_rows([('Google', 'Good', 85, 'g'), ('Referrals', 'Good', 90, 'g'), ('Lead site', 'Poor', 30, 'r')]), 'o'), 'A lead source that sends poor calls', 'Shown, so you can change it.')], 4)


def _xcr_decide():
    panel = ('<div class="xcr-set"><div class="xcr-sh"><b>Call review settings</b><span class="ak-chip g">Live</span></div>'
             '<div class="xcr-sl"><span>A good call means</span><div class="xcr-chips"><u class="on">Booked</u><u class="on">Price handled</u><u class="on">Next step clear</u><u>Name taken</u></div></div>'
             '<div class="xcr-sl"><span>Which calls are reviewed</span><div class="xcr-seg"><u class="on">All</u><u>New callers</u><u>New hires</u></div></div>'
             '<div class="xcr-sl"><span>Who sees results</span><div class="xcr-ppl">%s%s</div></div>'
             '<div class="xcr-sl"><span>Flagged to you</span><em>Lost jobs, unhappy customers</em></div>'
             '<div class="xcr-sl"><span>Coaching shared</span><em>Weekly, great calls included</em></div>'
             '<p class="xcr-sn">Change any of these by sending us a text. Most changes are live the same day.</p></div>' % (aw_av('Sam W.', 0), aw_av('Office', 2)))
    return ('<section class="xcr-dec"><div class="w xcr-deci"><div>%s<p class="xcr-dp">Recording follows the rules in your state, including telling callers. Only the people you choose see the calls. '
            'Calls the phone agent takes are reviewed too.</p></div>%s</div></section>' % (ak_h('You make the calls.', 'It follows them.'), panel))


CALL_REVIEW = (_xcr_hero() + _xcr_serif() + _xcr_wave() + _xcr_pattern() + _xcr_story() + _xcr_change() + _xcr_cases() + _xcr_decide()
               + ak_faq('Questions about call review.', [
                   ('Is recording calls allowed?', 'Rules vary by state. We set it up to follow yours, including the notice callers hear.'),
                   ('Does someone listen to every call?', 'Every call is scored. You only listen to the ones that matter.'),
                   ('Who sees the calls?', 'Only the people you choose.'),
                   ('Will my team feel watched?', 'It&rsquo;s framed as coaching, and great calls are shared as much as bad ones.'),
                   ('Does it work on calls the phone agent takes?', 'Yes, those are reviewed too.'),
                   ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.')])
               + CL + ak_js()
               + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.3});document.querySelectorAll(".xcw-i").forEach(function(e){io.observe(e)})})();</script>')
