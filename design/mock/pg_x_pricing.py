# How pricing works: no numbers, ever. A quote that only lists what the audit found. Prefix xq-.
AKNEW.add('pricing')
_XQ_ROWS = [('msg', 'b', 'Missed calls texted back', 'Found in the audit: calls after 5 PM go to voicemail', 'y'),
            ('doc', 'p', 'Quote follow-up', 'Found in the audit: most quotes get one email, then nothing', 'y'),
            ('star', 'o', 'Review asks after each job', 'Found in the audit: reviews come in a few a year', 'y'),
            ('phone', '', 'Phone agent', 'Not needed: your office answers in the day', 'n')]
def _xq_quote():
    rows = ''.join('<div class="xq-r xq-row-%d %s">%s<div><b>%s</b><span>%s</span></div><em class="ak-chip %s">%s</em></div>'
                   % (k, 'xq-excluded' if s == 'n' else '', ak_ic(i, c), t, d, 'g' if s == 'y' else '', 'In the plan' if s == 'y' else 'Left out')
                   for k, (i, c, t, d, s) in enumerate(_XQ_ROWS))
    inner = ('<div class="xq-q"><div class="xq-qh"><b>Your plan</b><em class="ak-chip">Draft</em></div>'
             '<div class="xq-rs">%s</div><div class="xq-qf"><p class="xq-n">Quote covers the builds in your plan.</p></div></div>' % rows)
    steps = [['wait', 750], ['move', '.xq-row-1', 650], ['add', '.xq-row-1', 'xq-highlight', 1250],
             ['rm', '.xq-row-1', 'xq-highlight', 50], ['move', '.xq-qf', 700],
             ['text', '.xq-qf .xq-n', 'Next step · Approve, request a change or keep the plan', 2300]]
    return ak_play(aw('Today', 'Today / Audit plan', inner, frame='win'), steps, cls='xq-pl')
PRICING = (ak_hero_center('How pricing works', 'No packages.<br>A plan for your business.', 'There are no prices on this site because there is no package to buy. The audit finds what is costing you, and the quote covers only that.', below=_xq_quote(), cls='xq-h')
           + ak_steps('From audit to quote.', 'Nothing starts until you say yes.', [
               ('Free audit', 'Fifteen minutes with Sam. We look at how leads, quotes and jobs move through your business.'),
               ('Written plan', 'You get the list of what we would build and why, in plain words.'),
               ('Quote for that plan', 'Priced for those builds only. Nothing you do not need.'),
               ('You decide', 'Say yes, change it, or keep the plan and do it yourself.')])
           + '''<section class="xq-statement"><div class="w"><p class="xcx-se">The audit finds the work. The quote follows the plan.</p></div></section>'''
           + ak_grid4('What sets the price.', 'Four things, all visible in your plan.', [
               ('Scope', ak_ic('tool', 'b'), 'How many builds', 'One fix costs less than a full front desk. The plan lists each one.'),
               ('Tools', ak_ic('repeat', 'p'), 'What it connects to', 'Your calendar, your CRM, your phone line. More connections take more work.'),
               ('Volume', ak_ic('chart', 'g'), 'How much it handles', 'A few leads a week is not the same as hundreds of texts a day.'),
               ('Custom', ak_ic('spark', 'o'), 'How custom it is', 'Something nobody has built before takes longer than a proven build.')])
           + ak_faq('Questions about price.', [
               ('Why are there no prices on the site?', 'Every business needs something different. A price list would mean selling you a package, and we would rather build what the audit shows you need.'),
               ('Is the audit really free?', 'Yes. Fifteen minutes, and you keep what we find whether or not you work with us.'),
               ('Do I have to buy anything after the audit?', 'No. You leave with the plan either way.'),
               ('Can I pay on the site?', 'No. Nothing is sold on this site. Everything starts with a conversation.'),
               ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.')])
           + ak_motion('.xq-pl', '.xq-statement', 'xq-seen')
           + CL + ak_js())
