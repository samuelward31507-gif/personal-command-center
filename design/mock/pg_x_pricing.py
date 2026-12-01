# How pricing works: no numbers, ever. A quote that only lists what the audit found. Prefix xq-.
AKNEW.add('pricing')
_XQ_ROWS = [('msg', 'b', 'Missed calls texted back', 'Found in the audit: calls after 5 PM go to voicemail', 'y'),
            ('doc', 'p', 'Quote follow-up', 'Found in the audit: most quotes get one email, then nothing', 'y'),
            ('star', 'o', 'Review asks after each job', 'Found in the audit: reviews come in a few a year', 'y'),
            ('phone', '', 'Phone agent', 'Not needed: your office answers in the day', 'n')]
def _xq_quote():
    rows = ''.join('<div class="xq-r ak-h r%d %s">%s<div><b>%s</b><span>%s</span></div><em class="ak-chip %s">%s</em></div>'
                   % (k, 'no' if s == 'n' else '', ak_ic(i, c), t, d, 'g' if s == 'y' else '', 'In the plan' if s == 'y' else 'Left out')
                   for k, (i, c, t, d, s) in enumerate(_XQ_ROWS))
    inner = ('<div class="xq-q ak-card"><div class="xq-qh"><div><b>Your plan</b><span>Example business, sample data</span></div><em class="ak-chip">Draft</em></div>'
             '<div class="xq-rs">%s</div><div class="xq-qf"><span class="xq-n">Priced for these builds only</span><button class="btn xq-ok" type="button">Approve plan</button></div></div>' % rows)
    steps = [['wait', 700]] + sum([[['add', '.r%d' % k, 'on', 650]] for k in range(4)], []) + [
        ['move', '.xq-ok', 900], ['click', '.xq-ok'], ['add', '.xq-q', 'ok', 0], ['text', '.xq-qh .ak-chip', 'Approved', 0], ['text', '.xq-ok', 'Approved', 2600]]
    return ak_play(inner, steps, cls='xq-pl')

def _xq_serif():
    return ('<section class="xq-se"><div class="w xq-sei"><p class="xq-st">A package asks you to fit it. '
            '<span>A plan is built to fit you, so the quote only covers what your business needs.</span></p></div></section>')


def _xq_vs():
    names = ['Missed-call text back', 'Website chat', 'Booking', 'Reminders', 'Estimates', 'Proposals', 'Follow-up', 'Invoices', 'Reviews', 'Campaigns', 'Local search', 'Reports']
    pick = {0, 6, 8}
    pk = ''.join('<div class="xqv-t%s"><span>%s</span><em>%s</em></div>' % (' on' if k in pick else '', n, 'Used' if k in pick else 'Paid for, unused') for k, n in enumerate(names))
    pl = ''.join('<div class="xqv-p"><i>%s</i><span>%s</span><em>From your audit</em></div>' % (ak_ic('check', 'g'), names[k]) for k in sorted(pick))
    return ('<section class="xqv"><div class="w xqv-i"><div class="xqv-h"><p class="xqv-k">Why there is no package</p><h2>You pay for what the audit found.</h2>'
            '<p>A bundle prices in the things you will never switch on. Your plan lists only what your audit found, and the quote covers only that.</p></div>'
            '<div class="xqv-g"><div class="xqv-c"><p class="xqv-l">A typical package</p><div class="xqv-ts">%s</div></div>'
            '<div class="xqv-c on"><p class="xqv-l g">Your plan</p><div class="xqv-ps">%s</div><div class="xqv-q"><b>Quote</b><span>Priced for these builds only</span></div></div></div>'
            '<p class="xqv-ex">Illustration, example business</p></div></section>' % (pk, pl))


PRICING = (ak_hero_center('How pricing works', 'No packages.<br>A plan for your business.', 'There are no prices on this site because there is no package to buy. The audit finds what is costing you, and the quote covers only that.', below=_xq_quote(), cls='xq-h')
           + _xq_serif() + _xq_vs()
           + ak_grid4('What sets the price.', 'Four things, all visible in your plan.', [
               ('Scope', mc('Builds in the plan', 'Listed', '3 builds', mc_list([('Missed-call text back', 'Build 1'), ('Quote follow-up', 'Build 2'), ('Invoice reminders', 'Build 3')]), 'b'), 'How many builds', 'One fix costs less than a full front desk. The plan lists each one.'),
               ('Tools', mc('Connections', 'In the plan', '4 tools', mc_chips(['Google Calendar', 'Jobber', 'Gmail', 'Your phone line']), 'p'), 'What it connects to', 'Your calendar, your CRM, your phone line. More connections take more work.'),
               ('Volume', mc('Texts handled', 'Per week', 'About 120', mc_bars([80, 95, 110, 104, 120], 'g', ['W1', 'W2', 'W3', 'W4', 'W5']), 'g'), 'How much it handles', 'A few leads a week is not the same as hundreds of texts a day.'),
               ('Custom', mc('Build type', '', 'Proven or new', mc_rows([('Proven build', 'Shorter', 35, 'g'), ('From scratch', 'Longer', 90, 'o')]), 'o'), 'How custom it is', 'Something nobody has built before takes longer than a proven build.')])
           + ak_faq('Questions about price.', [
               ('Why are there no prices on the site?', 'Every business needs something different. A price list would mean selling you a package, and we would rather build what the audit shows you need.'),
               ('Is the audit really free?', 'Yes. Fifteen minutes, and you keep what we find whether or not you work with us.'),
               ('Do I have to buy anything after the audit?', 'No. You leave with the plan either way.'),
               ('Can I pay on the site?', 'No. Nothing is sold on this site. Everything starts with a conversation.')])
           + CL + ak_js())
