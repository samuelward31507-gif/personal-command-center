# Proposals, rebuilt on the kit. Signature: a proposal the customer opens on a phone, picks Better and signs with a finger. Prefix xo-.
AKNEW.add('proposals')
_XO_OPT = [('Good', 'Standard', ['Standard materials', 'One add-on', 'Old one removed']),
           ('Better', 'Upgraded', ['Upgraded materials', 'Two add-ons', 'Old one removed']),
           ('Best', 'Premium', ['Premium materials', 'Three add-ons', 'Finish included'])]
def _xo_phone():
    opts = ''.join('<div class="xo-op o%d"><b>%s</b><span>%s</span>%s</div>' % (k, n, s, ''.join('<i>%s</i>' % x for x in xs)) for k, (n, s, xs) in enumerate(_XO_OPT))
    sig = '<svg class="xo-sg" viewBox="0 0 220 60"><path pathLength="1" d="M8 40c14-22 22-30 26-24s-10 30-2 30 18-34 26-30-6 26 2 26 14-18 22-18 4 14 12 14 12-10 20-12 8 8 16 8 20-4 32-10 22-6 40-8"/></svg>'
    phone = ('<div class="xo-ph"><div class="xo-sc"><div class="xo-top"><span>%s</span><div><b>Cinder Revenue</b><em>Proposal for Jordan P.</em></div></div>'
             '<p class="xo-lb">New install &middot; 14 Oak St</p><div class="xo-ops">%s</div>'
             '<div class="xo-sig ak-h"><p>Sign here</p>%s<i></i></div><button class="xo-ac" type="button">Accept Better</button></div></div>' % (_MK, opts, sig))
    side = ('<div class="xo-sd"><div class="xo-ev ak-card ak-h e1">%s<div><b>Proposal opened</b><span>Twice, last at 8:12 PM</span></div></div>'
            '<div class="xo-ev ak-card ak-h e2">%s<div><b>Option picked</b><span>Better</span></div></div>'
            '<div class="xo-ev ak-card ak-h e3">%s<div><b>Signed from a phone</b><span>Deposit requested</span></div></div></div>' % (ak_ic('search', 'b'), ak_ic('check', 'p'), ak_ic('flag', 'g')))
    steps = [['wait', 600], ['add', '.e1', 'on', 900], ['move', '.o1', 900], ['click', '.o1'], ['add', '.o1', 'k', 200], ['add', '.e2', 'on', 600],
             ['add', '.xo-sig', 'on', 300], ['move', '.xo-sig i', 700], ['add', '.xo-sig', 'dr', 1300], ['move', '.xo-ac', 700], ['click', '.xo-ac'],
             ['add', '.xo-ac', 'ok', 0], ['text', '.xo-ac', 'Accepted', 300], ['add', '.e3', 'on', 3200]]
    return ak_play('<div class="xo-hw">%s%s</div>' % (phone, side), steps, cls='xo-pl')
def _xo_vs():
    return ('<div class="xo-vs"><div class="xo-bad"><p class="ak-lab">[Before]</p><div class="xo-tx"><p>Here is the price for 14 Oak St. Let me know</p></div>'
            '<ul><li>One number, take it or leave it</li><li>No idea if they saw it</li><li>Nothing to show their partner</li></ul></div>'
            '<div class="xo-good ak-card"><p class="ak-lab">[After]</p><div class="xo-mini"><b>Cinder Revenue</b><span>Proposal &middot; New install</span>%s</div>'
            '<ul><li>Three options, so the choice is which</li><li>You see when it is opened</li><li>Signed from a phone</li></ul></div></div>'
            % ''.join('<i class="%s">%s</i>' % ('k' if k == 1 else '', n) for k, (n, s, xs) in enumerate(_XO_OPT)))

def _xo_story_vis():
    cards = ''.join('<div class="xos-c c%d"><p class="ak-lab">[%s]</p><b>%s</b>%s</div>' % (k, n, s_, ''.join('<i>%s</i>' % x for x in xs)) for k, (n, s_, xs) in enumerate(_XO_OPT))
    doc = ('<div class="xos-d"><div class="xos-dh"><b>Cinder Revenue</b><span>Proposal &middot; Better &middot; 14 Oak St</span></div>'
           '<div class="xos-sc"><p><b>Included</b>Upgraded materials, two add-ons, old one removed and hauled away</p><p><b>Not included</b>Permit fees, if the city asks for one</p><p><b>When</b>Two days, starting the week you pick</p></div>'
           '<div class="xos-sg"><span>Signed, Jordan P.</span><svg viewBox="0 0 220 60"><path pathLength="1" d="M8 40c14-22 22-30 26-24s-10 30-2 30 18-34 26-30-6 26 2 26 14-18 22-18 4 14 12 14 12-10 20-12 8 8 16 8 20-4 32-10 22-6 40-8"/></svg></div>'
           '<em class="xos-st">Signed</em></div>')
    toast = '<div class="xos-t ak-card">%s<div><b>Deposit requested</b><span>Job booked for Thursday</span></div></div>' % ak_ic('cal', 'g')
    return '<div class="xos"><div class="xos-cs">%s</div>%s%s</div>' % (cards, doc, toast)
PROPOSALS = (ak_hero_split('Proposals', 'A proposal that looks like you spent an hour on it.', 'An approved estimate becomes a clean proposal with scope, options and a way to say yes from a phone.', _xo_phone(), cls='xo-h')
             + ak_bigsplit('Two contractors, the same price.', 'The clearer proposal wins.', [
                 ('Scope in plain words', 'What is included, what is not, and when.'), ('Options side by side', 'Good, better and best, so the choice is which, not whether.'),
                 ('You see when it is opened', 'So the follow-up is timed, not guessed.')], _xo_vs())
             + ak_story('From three options to a signed job.', 'Scroll through one proposal.', [
                 ('Three ways to say yes', 'Good, better and best, side by side, so the question is which, not whether.'),
                 ('They pick one', 'They tap the one that fits, and it is marked as their pick.'),
                 ('The scope is spelled out', 'What is included, what is not, and when. Nothing for them to wonder about.'),
                 ('Signed from a phone', 'No printing, no scanning, no second visit.'),
                 ('Straight onto the calendar', 'The deposit is requested and the job is booked.')], _xo_story_vis())
             + ak_steps('From estimate to signed.', 'You only step in where you choose to.', [
                 ('Drafted', 'Your scope, your photos and your terms, in plain words.'), ('Options laid out', 'So they choose, instead of comparing you to someone else.'),
                 ('Sent and tracked', 'You know when they open it.'), ('Signed', 'From a phone, with the deposit if you take one.')])
             + ak_cards('What it does when things are not simple.', 'Real situations owners ask about.', [
                 ('search', 'b', 'Comparing three companies', 'A clearer proposal that makes the choice easy.'), ('chart', 'p', 'A job with phases', 'Each phase priced and timed.'),
                 ('cash', 'o', 'They want to finance it', 'The monthly amount beside the total, if you offer financing.'), ('user', 'g', 'A partner who missed the visit', 'Everything they need to say yes without a second visit.'),
                 ('msg', 'b', 'A question about scope', 'Answered in the proposal or passed to you.'), ('repeat', 'p', 'A change before signing', 'A new version, with the change shown.'),
                 ('clock', 'o', 'Opened, no reply', 'A follow-up while it is fresh.'), ('check', 'g', 'Signed', 'Booked, with the deposit requested.')])
             + ak_faq('Questions.', [
                 ('Can it use my branding?', 'Yes. Your logo, your colours and your terms.'),
                 ('Does it chase the proposal?', 'That is the Follow-up build. They work together.'),
                 ('What do you need from me?', 'Your price book or a few recent quotes, how you scope a job, and a final check on everything that goes out.'),
                 ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for.')])
             + CL + ak_js())


# ---- v2 sections (Dec 1)
def _xo_serif():
    return ('<section class="xo-se"><div class="w xo-sei"><p class="xo-st">One number is a yes or a no. '
            '<span>Three options turn it into which one.</span></p></div></section>')


def _xo_builder():
    # the proposal being built from an approved estimate: line items on the left, the three options decided by ticks
    items = [('Remove and haul away the old one', 1, 1, 1), ('Standard materials', 1, 0, 0), ('Upgraded materials', 0, 1, 0), ('Premium materials', 0, 0, 1),
             ('Add-on: hardware', 1, 1, 1), ('Add-on: post caps', 0, 1, 1), ('Add-on: finish coat', 0, 0, 1), ('Two-year workmanship cover', 0, 1, 1)]
    tick = lambda v: '<i class="y">&#10003;</i>' if v else '<i class="n">&ndash;</i>'
    rows = ''.join('<div class="xob-r"><span>%s</span>%s%s%s</div>' % (t, tick(a), tick(b), tick(c)) for t, a, b, c in items)
    body = ('<div class="xob"><div class="xob-l"><div class="xob-hd"><div><p>From estimate #1042</p><b>New install &middot; 14 Oak St</b><span>Jordan P. &middot; approved by you today</span></div>'
            '<em class="ak-chip g">Ready to send</em></div><div class="xob-th"><span>What is included</span><b>Good</b><b class="k">Better</b><b>Best</b></div>%s'
            '<div class="xob-ft"><span>Photos from the visit</span><div class="xob-ph"><i></i><i></i><i></i><i></i></div></div></div>'
            '<div class="xob-rt"><p>Customer sees</p><div class="xob-pv"><b>Cinder Revenue</b><span>Proposal for Jordan P.</span><div class="xob-o"><u>Good</u><u class="k">Better</u><u>Best</u></div>'
            '<div class="xob-ln"><i></i><i></i><i class="s"></i></div><div class="xob-btn">Accept Better</div></div>'
            '<div class="xob-ck">%s<span>Your terms and logo added</span></div><div class="xob-ck">%s<span>Scope in plain words</span></div><div class="xob-ck">%s<span>You check it before it goes</span></div></div></div>'
            % (rows, ak_ic('check', 'g'), ak_ic('check', 'g'), ak_ic('check', 'g')))
    win = aw('Quotes', 'Quotes &nbsp;/&nbsp; <b>Proposal for Jordan P.</b>', body, aw_btn('Preview') + aw_btn('Send proposal', True), frame='win')
    return ('<section class="xo-bw"><div class="w xo-bwh">%s</div><div class="w xo-bwv">%s</div></section>'
            % (ak_h('Built from the estimate you already approved.', 'Your items, your photos, three ways to say yes.', cls='c'), win))


def _xo_track():
    # after it is sent: a timeline drawn as a line with the moments on it
    ev = [('Tue 4:10 PM', 'Sent', 'Proposal sent by text and email', 'b', 4), ('Tue 8:12 PM', 'Opened', 'Jordan opened it on a phone', 'b', 18),
          ('Tue 8:15 PM', 'Better, viewed', 'Looked at Better for 3 minutes', 'p', 33), ('Wed 7:40 AM', 'Opened again', 'Forwarded to a partner, opened on a laptop', 'b', 52),
          ('Wed 12:02 PM', 'Signed', 'Better, signed from a phone', 'g', 74), ('Wed 12:03 PM', 'Deposit and booking', 'Deposit requested, job on Thursday', 'g', 94)]
    dots = ''.join('<div class="xot-d %s" style="left:%d%%"><i></i><em>%s</em><b>%s</b><span>%s</span></div>' % (c, x, t, a, b) for t, a, b, c, x in ev)
    return ('<section class="xot"><div class="w xot-i"><div class="xot-h"><p class="xot-k">After you send it</p><h2>You see every step it takes.</h2>'
            '<p>Opened, which option they lingered on, who else looked, and the moment it is signed. So any follow-up is timed, not guessed.</p></div>'
            '<div class="xot-tl xjz-anim"><div class="xot-ln"><i></i></div>%s</div><p class="xot-ex">Example business, sample data</p></div></section>' % dots)


PROPOSALS = (ak_hero_split('Proposals', 'A proposal that looks like you spent an hour on it.', 'An approved estimate becomes a clean proposal with scope, options and a way to say yes from a phone.', _xo_phone(), cls='xo-h')
             + _xo_serif()
             + ak_bigsplit('Two contractors, the same price.', 'The clearer proposal wins.', [
                 ('Scope in plain words', 'What is included, what is not, and when.'), ('Options side by side', 'Good, better and best, so the choice is which, not whether.'),
                 ('You see when it is opened', 'So the follow-up is timed, not guessed.')], _xo_vs())
             + _xo_builder()
             + ak_story('From three options to a signed job.', 'Scroll through one proposal.', [
                 ('Three ways to say yes', 'Good, better and best, side by side, so the question is which, not whether.'),
                 ('They pick one', 'They tap the one that fits, and it is marked as their pick.'),
                 ('The scope is spelled out', 'What is included, what is not, and when. Nothing for them to wonder about.'),
                 ('Signed from a phone', 'No printing, no scanning, no second visit.'),
                 ('Straight onto the calendar', 'The deposit is requested and the job is booked.')], _xo_story_vis(), cls='xo-so')
             + _xo_track()
             + ak_vgrid('What it does when things are not simple.', 'Real situations owners ask about.', [
 (mc('Jordan P.', 'Chose you', 'Easy to compare', mc_rows([('Yours', 'Clear', 100, 'g'), ('Company B', 'One price', 45, 'o'), ('Company C', 'PDF', 30, 'o')]), 'g'), 'Comparing three companies', 'A clearer proposal that makes the choice easy.'),
 (mc('Phases', 'Priced and timed', '3 phases', mc_steps([('Wk 1', 'Prep', 1), ('Wk 2', 'Main work', 1), ('Wk 3', 'Finish', 0)], 'p'), 'p'), 'A job with phases', 'Each phase priced and timed.'),
 (mc('Financing', 'If you offer it', '$148 / month', mc_list([('Total', '$5,320'), ('Over', '36 months')]), 'o'), 'They want to finance it', 'The monthly amount beside the total, if you offer financing.'),
 (mc('Forwarded', 'Opened by partner', 'Laptop, 7:40 AM', mc_flow('Jordan', 'Partner', 'b'), 'b'), 'A partner who missed the visit', 'Everything they need to say yes without a second visit.'),
 (mc('Question', 'Answered', 'Scope', mc_chat([('i', 'Does this include haul away?'), ('o', 'Yes, it is in Included, line 1.')]), 'b'), 'A question about scope', 'Answered in the proposal or passed to you.'),
 (mc('Version 2', 'Change shown', 'Add-on removed', mc_flow('Version 1', 'Version 2', 'p'), 'p'), 'A change before signing', 'A new version, with the change shown.'),
 (mc('Opened 3 times', 'No reply', 'Follow-up sent', mc_steps([('Tue', 'Opened', 1), ('Wed', 'Opened', 1), ('Thu', 'Nudge sent', 1)], 'o'), 'o'), 'Opened, no reply', 'A follow-up while it is fresh.'),
 (mc('Signed', 'Booked', 'Thu, deposit asked', mc_doc('Proposal, Better', [90, 70, 52], 'SIGNED', 'g'), 'g'), 'Signed', 'Booked, with the deposit requested.')], 4)
             + ak_faq('Questions.', [
                 ('Can it use my branding?', 'Yes. Your logo, your colours and your terms.'),
                 ('Does it chase the proposal?', 'That is the Follow-up build. They work together.'),
                 ('Can I change it before it goes out?', 'Yes. Nothing is sent until you have checked it, unless you tell us otherwise.'),
                 ('What do you need from me?', 'Your price book or a few recent quotes, how you scope a job, and a final check on everything that goes out.'),
                 ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for.')])
             + CL + ak_js()
             + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.35});document.querySelectorAll(".xot .xjz-anim").forEach(function(e){io.observe(e)})})();</script>')
