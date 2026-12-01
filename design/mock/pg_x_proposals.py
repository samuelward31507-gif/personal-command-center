# Proposals, rebuilt on the kit. Signature: a proposal the customer opens on a phone, picks Better and signs with a finger. Prefix xo-.
AKNEW.add('proposals')
_XO_OPT = [('Good', 'Standard', ['Standard materials', 'One add-on', 'Old one removed']),
           ('Better', 'Upgraded', ['Upgraded materials', 'Two add-ons', 'Old one removed']),
           ('Best', 'Premium', ['Premium materials', 'Three add-ons', 'Finish included'])]
def _xo_phone():
    opts = ''.join('<div class="xo-op o%d"><b>%s</b><span>%s</span>%s</div>' % (k, n, s, ''.join('<i>%s</i>' % x for x in xs)) for k, (n, s, xs) in enumerate(_XO_OPT))
    sig = '<svg class="xo-sg" viewBox="0 0 220 60"><path pathLength="1" d="M8 40c14-22 22-30 26-24s-10 30-2 30 18-34 26-30-6 26 2 26 14-18 22-18 4 14 12 14 12-10 20-12 8 8 16 8 20-4 32-10 22-6 40-8"/></svg>'
    phone = ('<div class="xo-ph"><div class="xo-sc"><div class="xo-top"><span>%s</span><div><b>Ridgeline Services</b><em>Proposal for Jordan P.</em></div></div>'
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
            '<div class="xo-good ak-card"><p class="ak-lab">[After]</p><div class="xo-mini"><b>Ridgeline Services</b><span>Proposal &middot; New install</span>%s</div>'
            '<ul><li>Three options, so the choice is which</li><li>You see when it is opened</li><li>Signed from a phone</li></ul></div></div>'
            % ''.join('<i class="%s">%s</i>' % ('k' if k == 1 else '', n) for k, (n, s, xs) in enumerate(_XO_OPT)))

def _xo_story_vis():
    cards = ''.join('<div class="xos-c c%d"><p class="ak-lab">[%s]</p><b>%s</b>%s</div>' % (k, n, s_, ''.join('<i>%s</i>' % x for x in xs)) for k, (n, s_, xs) in enumerate(_XO_OPT))
    doc = ('<div class="xos-d"><div class="xos-dh"><b>Ridgeline Services</b><span>Proposal &middot; Better &middot; 14 Oak St</span></div>'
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
