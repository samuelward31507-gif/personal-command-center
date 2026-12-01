# Bookkeeping prep, rebuilt on the kit. Signature: a receipt photo is read line by line, labelled, and dropped onto the job it belongs to. Prefix xn-.
AKNEW.add('bookkeeping')
_XN_JOBS = [('Install &middot; Split Rail Dr', 62, 'j0'), ('Repair &middot; Elm Ave', 28, 'j1 xn-j1'), ('Replacement &middot; Oak St', 44, 'j2')]
def _xn_hero():
    lines = [('Rails, 2x4x8', '$268.00'), ('Posts, 4x4x8', '$96.40'), ('Screws, exterior', '$48.20')]
    rc = ('<div class="xn-rc"><i class="xn-scan"></i><b>Supplier receipt</b><span>Tue 2:14 PM</span>%s<p class="xn-tot"><span>Total</span><span>$412.60</span></p></div>'
          % ''.join('<p class="xn-ln ak-h l%d"><span>%s</span><span>%s</span></p>' % (k, a, b) for k, (a, b) in enumerate(lines)))
    tags = ('<div class="xn-tg"><em class="ak-chip ak-h t0">Materials</em><em class="ak-chip b ak-h t1">Job: Split Rail Dr</em><em class="ak-chip g ak-h t2">Filed 2:15 PM</em></div>')
    jobs = ''.join('<div class="xn-j %s"><div><b>%s</b><span class="xn-c">Costs this month</span></div><div class="xn-bar"><i style="width:%d%%"></i></div></div>' % (c, n, w, ) for n, w, c in _XN_JOBS)
    inner = ak_win('<div class="xn-hw"><div class="xn-l">%s%s</div><div class="xn-r"><p class="xn-h2">Costs by job</p>%s<div class="xn-mail ak-card ak-h">%s<div><b>Supplier bill from email</b><span>Filed to Elm Ave without forwarding</span></div></div></div></div>'
                   % (rc, tags, jobs, ak_ic('mail', 'p')), who='Bookkeeping')
    steps = [['wait', 500], ['add', '.xn-rc', 'sc', 1300], ['add', '.l0', 'on', 300], ['add', '.l1', 'on', 300], ['add', '.l2', 'on', 500], ['add', '.xn-tot', 'on', 600],
             ['add', '.t0', 'on', 500], ['add', '.t1', 'on', 600], ['add', '.xn-rc', 'fly', 700], ['add', '.j0', 'up', 500], ['add', '.t2', 'on', 900],
             ['add', '.xn-mail', 'on', 600], ['add', '.j1', 'up', 3000]]
    return ak_play(inner, steps, cls='xn-pl')
def _xn_profit():
    rows = [('Full install', 74, 'Made more than planned'), ('Small install', 52, 'On plan'), ('Large install', 18, 'Materials ran over'), ('Repair', 61, 'On plan')]
    return ('<div class="xn-pf ak-card"><div class="xn-pfh"><b>What each job made</b><em class="ak-chip">This month</em></div>%s<p class="xn-pfn">Example business, sample data</p></div>'
            % ''.join('<div class="xn-pr%s"><span>%s</span><div class="xn-pb"><i style="width:%d%%"></i></div><em>%s</em></div>' % (' bad' if w < 25 else '', n, w, x) for n, w, x in rows))

def _xn_story_vis():
    import random
    rnd = random.Random(7); tiles = ''
    for k in range(9):
        col = k % 3; row = k // 3
        tiles += ('<i class="xns-r" style="--x:%d%%;--y:%d%%;--r:%ddeg;--cx:%d%%;--cy:%d%%;--d:%.2fs"><b></b><b></b><b></b></i>'
                  % (rnd.randint(18, 70), rnd.randint(16, 60), rnd.randint(-28, 28), 8 + col * 31, 26 + row * 15, k * .04))
    cols = ''.join('<div class="xns-col" style="left:%d%%"><b>%s</b><u><i style="width:%d%%"></i></u></div>' % (6 + k * 31, n, w) for k, (n, w) in enumerate([('Split Rail Dr', 78), ('Elm Ave', 34), ('Oak St', 56)]))
    return ('<div class="xns">%s%s<div class="xns-sum ak-card"><b>November, ready</b><span>27 receipts, 6 bills, 3 jobs</span><em class="ak-chip g xns-sent">Sent to your bookkeeper</em></div><p class="xns-lb">Example business, sample data</p></div>' % (cols, tiles))
BOOKKEEPING = (ak_hero_split('Bookkeeping prep', 'Receipts sorted before your accountant asks.', 'Receipts, supplier bills and job costs are read, labelled and filed against the right job, ready for your bookkeeper.', _xn_hero(), cls='xn-h')
               + ak_story('From a shoebox to a file.', 'Scroll through one month.', [
                   ('A month of paper', 'Receipts in the truck, bills in email, nothing in order.'), ('Sorted by job', 'Each one is read and filed against the job it was for.'),
                   ('Costs add up as you go', 'You can see what each job cost before it is finished.'), ('Month end, already done', 'A summary of where the money went, ready on the first.'),
                   ('Handed over', 'Your bookkeeper gets a tidy file, not a shoebox.')], _xn_story_vis())
               + ak_bigsplit('Job profit is a number.', 'Not a feeling.', [
                   ('Costs land on the job', 'So you can see which jobs actually made money.'), ('Before you price the next one', 'You know what the last one like it really cost.')], _xn_profit())
               + ak_steps('Sorted as it happens.', 'Not once a year in a hurry.', [
                   ('Money moves', 'Card spends, receipts and supplier bills.'), ('Sorted', 'By category and by job.'),
                   ('Matched', 'Snap a photo or forward the email. It finds the job.'), ('Questions to you', 'Only the ones it cannot sort.'), ('Handed over', 'A tidy file for your bookkeeper.')])
               + ak_grid4('What your bookkeeper gets.', 'A file, not a shoebox.', [
                   ('Receipts', mc('Receipts this week', 'Read', '38', mc_list([('Supply store, $214', 'Job 221'), ('Fuel, $68', 'Truck 2')]), 'b'), 'Every receipt, readable', 'Photographed, read and kept against the job.'), ('Bills', mc('Supplier bills', 'From email', '6 new', mc_list([('Supplier invoice #882', '$1,140'), ('Equipment rental', '$260')]), 'p'), 'Supplier bills from email', 'Pulled in without forwarding anything.'),
                   ('Jobs', mc('Cost by job', 'October', '$9,480', mc_rows([('Job 221', '$2,310', 80, 'o'), ('Job 219', '$1,640', 57, 'o'), ('Job 214', '$980', 34, 'o')]), 'o'), 'Costs by job', 'What each job cost, in one list.'), ('Month', mc('October summary', 'Ready', '$31,200', mc_bars([22, 26, 24, 29, 27, 31], 'g', ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']), 'g'), 'A month-end summary', 'Where the money went, ready before anyone asks.')])
               + ak_faq('Questions.', [
                   ('Does it replace my bookkeeper?', 'No. It does the sorting so your bookkeeper starts from a clean file.'),
                   ('Does it work with my books software?', 'Usually. We connect it to what you already use during the build.'),
                   ('What if it cannot tell which job a receipt is for?', 'It asks you once, by text, and remembers next time.'),
                   ('Do you see my money?', 'We see the receipts and bills it sorts. We never touch payments.')])
               + CL + ak_js())
