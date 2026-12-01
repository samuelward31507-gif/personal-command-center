# Estimates, laid out like Attio's Ask page. Prefix xe-.
# 1 centred hero over a field of dots that rise into bars, an ask box typing the request
# 2 grey band: one line and the buttons
# 3 tabs by kind of job, each a card: words on the left, the draft with lines to accept on the right
# 4 dark band: dashed curtain, "Built from / Your price list.", five columns
# 5 the app home: good morning, drafts to check today, ask box
# 6 three-up: your prices, your yes, options
# 7 sourced fact in serif (Housecall Pro, 87%)
# 8 starter grid: estimates for every kind of job, drifting
AKNEW.add('estimates')


def _xe_hero():
    pr = random.Random(7)
    cols = []
    for i in range(64):
        h = 0.25 + 0.75 * abs(math.sin(i / 6.5)) * (0.55 + 0.45 * pr.random())
        cols.append('<i style="--h:%.2f;--d:%.2fs"></i>' % (h, (i % 16) * 0.12))
    field = '<div class="xe-field" aria-hidden="true">%s</div>' % ''.join(cols)
    opts = ''.join('<div class="xe-o ak-h o%d%s"><span>%s</span><b>%s</b><em>%s</em></div>' % (k, ' k' if k == 1 else '', a, b, c) for k, (a, b, c) in enumerate(
        [('Basic', '$6,480', 'Standard materials'), ('Better', '$7,920', 'Upgraded materials'), ('Best', '$9,350', 'Premium materials')]))
    card = ('<div class="xe-ask ak-card"><div class="xe-in"><span class="xe-typ"></span></div>'
            '<div class="xe-askb"><span class="ak-chip">%s Photos &middot; 6</span><span class="ak-chip">%s Measurements</span><b class="xe-go">%s</b></div>'
            '<div class="xe-out"><div class="xe-oh"><b>Draft &middot; 14 Oak St &middot; Full replacement</b><span class="ak-chip b">From your price list</span></div>'
            '<div class="xe-os">%s</div><div class="xe-of"><span class="xe-st ak-h">%s Sent to Jordan P. &middot; 3:42 PM</span><i>Edit</i><b class="xe-ap">Approve and send</b></div></div></div>'
            % (ak_ic('cam'), ak_ic('doc'), ak_ic('up'), opts, ak_ic('check')))
    steps = [['wait', 600], ['type', '.xe-typ', 'Estimate for 14 Oak St from today\u2019s visit. Three options.', 30], ['move', '.xe-go', 800], ['click', '.xe-go'],
             ['add', '.xe-ask', 'open', 500], ['add', '.xe-o.o0', 'on', 300], ['add', '.xe-o.o1', 'on', 300], ['add', '.xe-o.o2', 'on', 700],
             ['move', '.xe-o.o1', 700], ['wait', 500], ['move', '.xe-ap', 700], ['click', '.xe-ap'], ['add', '.xe-st', 'on', 2600], ['cur', 88, 90, 600]]
    ask = ak_play(card, steps, cls='xe-pa')
    return ak_hero_center('Estimates', 'The estimate goes out the same day.',
                          'Your measurements, photos and notes become a priced draft, using your own price list. You check it and send it.',
                          around=field, cls='xe-h', after=ask)


def _xe_tabs():
    def draft(title, lines, total):
        ls = ''.join('<div class="xe-dl"><span>%s</span><b>%s</b><em class="ak-chip g">%s Add</em></div>' % (a, b, ak_ic('check')) for a, b in lines)
        return ('<div class="xe-dr"><p class="xe-me">%s</p><div class="xe-dh">%s<b>%s</b></div>%s<div class="xe-dt"><span>Total</span><b>%s</b></div></div>'
                % (title[0], ak_ic('doc', 'b'), title[1], ls, total))
    tabs = [('Replacement', 'Three options on one page.', 'The draft lays out a basic, a better and a best version, each priced from your list, so they pick instead of shopping around.',
             draft(('Draft it from this morning&rsquo;s visit, three options', 'Oak St &middot; Full replacement'), [('Basic option', '$6,480'), ('Better option', '$7,920'), ('Best option', '$9,350')], 'From $6,480')),
            ('Repair', 'A repair priced before you leave the driveway.', 'Parts and time come from your price list. Your notes become the line descriptions.',
             draft(('Price the repair from my notes', 'Elm Ave &middot; Repair'), [('Parts, as noted', '$214'), ('Labour, 2.5 hours', '$310'), ('Call-out', '$89')], '$613')),
            ('New install', 'Measurements in, quantities out.', 'It works out the materials from what you measured and adds your markup, the way you would.',
             draft(('Quote the new install, as measured', 'Pine Rd &middot; New install'), [('Materials, as measured', '$2,944'), ('Labour', '$1,850'), ('Removal and haul-away', '$420')], '$5,214')),
            ('Service plan', 'Turn one visit into a yearly plan.', 'A second option offers the same work as a plan, so the next visit is already agreed.',
             draft(('Add a yearly plan option', 'Birch Ct &middot; Service'), [('One visit', '$189'), ('Yearly plan, two visits', '$329'), ('Plan, paid monthly', '$29/mo')], 'Two options')),
            ('Follow-up', 'Changes sent back in minutes.', 'They ask for a change, you say what, and the revised estimate goes back while they still remember you.',
             draft(('Swap to the better option, remove the haul-away', 'Pine Rd &middot; Revised'), [('Better option', '$7,920'), ('Removal and haul-away', '&minus;$420'), ('Revision note', 'Added')], '$7,500'))]
    return ak_tabs('Every kind of estimate, drafted for you.', tabs, cls='xe-tb', sub='Pick the kind of job. Watch the draft fill in from your own prices.')


def _xe_home():
    rows = [('Oak St &middot; Full replacement', 'Draft ready', 'b', 'From today&rsquo;s visit'), ('Elm Ave &middot; Repair', 'Viewed twice', 'o', 'Sent yesterday'),
            ('Pine Rd &middot; New install', 'Approved', 'g', 'Deposit requested'), ('Birch Ct &middot; Service plan', 'Sent', '', '2 options')]
    rs = ''.join('<div class="xe-hr">%s<b>%s</b><span>%s</span><em class="ak-chip %s">%s</em></div>' % (ak_ic('doc'), a, d, c, b) for a, b, c, d in rows)
    body = ('<div class="xe-hm"><aside>%s</aside><div class="xe-hb"><h4>Good morning, Jordan</h4>'
            '<div class="xe-hask"><span class="xe-ht"></span><div><span class="ak-chip">%s Auto</span><b class="xe-hgo">%s</b></div></div>'
            '<div class="xe-hl"><p>Estimates <span>Today</span></p><div class="xe-hr xe-nw ak-h">%s<b>Elm Ave &middot; Repair, revised</b><span>Same as May, plus the new part</span><em class="ak-chip b xe-nc">Draft ready</em></div>%s</div></div></div>'
            % (''.join('<span class="%s">%s%s</span>' % ('on' if k == 1 else '', ak_ic(i), t) for k, (i, t) in enumerate([('home', 'Home'), ('doc', 'Estimates'), ('cal', 'Calendar'), ('cash', 'Invoices'), ('user', 'Customers')])),
               ak_ic('spark'), ak_ic('up'), ak_ic('doc'), rs))
    steps = [['wait', 500], ['cur', 50, 30, 700], ['click', '.xe-hask'], ['type', '.xe-ht', 'Price the Elm Ave repair the same as last time, plus the new part', 30],
             ['move', '.xe-hgo', 700], ['click', '.xe-hgo'], ['add', '.xe-nw', 'on', 1200], ['move', '.xe-nw', 800], ['click', '.xe-nw'], ['add', '.xe-nw', 'sel', 500],
             ['text', '.xe-nc', 'Sent', 0], ['rm', '.xe-nc', 'b', 0], ['add', '.xe-nc', 'g', 1400], ['move', '.xe-hr:nth-child(4)', 800], ['wait', 900], ['cur', 85, 88, 700], ['wait', 1200]]
    body = ak_play(body, steps, cls='xe-hp')
    return ('<section class="xe-hs"><div class="w xe-hsi"><h2 class="ak-t c">Estimates built for how you work <span>and what you sell.</span></h2></div>'
            '<div class="w xe-hsw">%s</div></section>' % ak_win(body, 'Estimates'))


def _xe_trio():
    v1 = ('<div class="xe-pl ak-card"><p>Your price list</p>%s</div>'
          % ''.join('<div class="%s"><span>%s</span><b>%s</b></div>' % ('on' if k == 1 else '', a, b) for k, (a, b) in enumerate([('Materials, per ft', '$46'), ('Labour, per hour', '$124'), ('Call-out', '$89'), ('Haul-away', '$420')])))
    v2 = ('<div class="xe-ok ak-card"><p>Oak St &middot; 3 options</p><div class="xe-okl"><i></i><i></i><i></i></div><div class="xe-okb"><span>Edit</span><b>%s Approve and send</b></div></div>' % ak_ic('check'))
    v3 = '<div class="xe-op">%s</div>' % ''.join('<div class="ak-card%s"><span>%s</span><b>%s</b></div>' % (' on' if k == 1 else '', a, b) for k, (a, b) in enumerate([('Basic', '$6,480'), ('Better', '$7,920'), ('Best', '$9,350')]))
    return ak_feature('Real numbers. Your yes.', 'Every price comes from your list, and nothing leaves without you.',
                      [(v1, 'Your prices, not guesses.', 'Each line is priced from your own list, at your own markup.'),
                       (v2, 'Nothing goes out without you.', 'You read the draft, change what you like and approve it.'),
                       (v3, 'Options, not one number.', 'Three versions on one page, so the question is which, not whether.')], cls='xe-f')


def _xe_starters():
    cards = [('repeat', 'b', 'Full replacement', 'Three options from one visit.'), ('tool', 'o', 'Repair visit', 'Parts and time from your notes.'),
             ('spark', 'p', 'Add-on upgrade', 'Offered beside the main job.'), ('cal', 'g', 'Seasonal service', 'Priced as a one-off or a plan.'),
             ('bolt', 'o', 'Emergency call-out', 'Your after-hours rate applied.'), ('split', 'b', 'Two-visit job', 'Both visits on one estimate.'),
             ('doc', 'g', 'Materials only', 'For the customer doing the work.'), ('move', 'p', 'Revised estimate', 'Their changes, sent back fast.'),
             ('home', 'b', 'Whole-property job', 'Several areas, one total.'), ('heart', 'o', 'Repeat customer', 'Last job&rsquo;s prices, ready to reuse.')]
    return ak_cards('From one estimate to every estimate.', 'Start from the kind of job. Your prices and wording fill the rest.', cards, cls='xe-k')


ESTIMATES = (_xe_hero() + ak_band('Built from your price list. Checked by you. Sent the same day.', cls='xe-bd') + _xe_tabs()
             + ak_vgrid('Built from', 'your price list.', [
 (mc('Price list', 'Yours', '142 items', mc_list([('Standard item', '$34'), ('Premium item', '$89'), ('Add-on kit', '$140')]), 'b'), 'Your prices.', 'Every line priced from your list.'),
 (mc('Materials', 'Measured', 'Measured', mc_rows([('Main material', '15', 100, 'g'), ('Fittings', '16', 100, 'g'), ('Add-ons', '1', 10, 'g')]), 'g'), 'Your materials.', 'Quantities from what you measured.'),
 (mc('Labour', 'Your rate', '14 hours', mc_bars([6, 8], 'p', ['Day 1', 'Day 2']), 'p'), 'Your labour rates.', 'Hours times your rate.'),
 (mc('Markup', 'Your way', 'Applied', mc_flow('Cost', '+ your markup', 'o'), 'o'), 'Your markup.', 'Applied the way you do it.'),
 (mc('Wording', 'Yours', 'In plain words', mc_doc('Remove the old one, haul away', [94, 70, 52]), 'r'), 'Your wording.', 'Descriptions in your words.'),
 (mc('Estimate #1042', 'Ready', 'For your check', mc_doc('New install, 14 Oak St', [88, 72, 60], 'READY', 'g'), 'g'), 'Ready for your check.', 'Nothing goes out until you have looked.')], 3, dark=True)
             + _xe_home() + _xe_trio()
             + ak_quote('87% of homeowners say they want a choice when they&rsquo;re shown an estimate.', 'One price is a yes or a no. Three is a which one.',
                        'Housecall Pro', 'Survey of 400+ homeowners', _SRC['hcpc'][1])
             + _xe_starters() + CL + ak_js())
