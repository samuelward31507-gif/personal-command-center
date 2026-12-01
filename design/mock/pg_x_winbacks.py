# Win-backs, rebuilt on the kit. Signature: a messy old customer list gets cleaned row by row, then one past customer gets a text and books. Prefix xu-.
AKNEW.add('win-backs')
_XU_ROWS = [('job - dave?? 2023, call back', 'Dave M.', 'Install, 2023', 'Service due in spring', 'b'),
            ('719 number, wanted a repair, never replied', 'Unknown, 719 area', 'Repair quote', 'One check-in', 'o'),
            ('Row 41: Split Rail Dr, install, paid', 'Split Rail Dr', 'Install, paid', 'Anniversary this month', 'g')]
def _xu_hero():
    rows = ''.join('<div class="xu-r w%d"><s>%s</s><div class="xu-cl"><b>%s</b><span>%s</span><em class="ak-chip %s">%s</em></div></div>' % (k, raw, n, j, c, t) for k, (raw, n, j, t, c) in enumerate(_XU_ROWS))
    phone = ('<div class="xu-ph ak-h"><p class="xu-m">Hi, it&rsquo;s Cinder Revenue. It&rsquo;s been a year since we finished your job on Split Rail Dr. Anything need a look?</p>'
             '<p class="xu-m in ak-h">Actually, something needs a look. Can you come by?</p><em class="ak-chip g ak-h xu-bk">Visit booked, Thu 9 AM</em></div>')
    inner = ak_win('<div class="xu-hw"><div class="xu-ls"><div class="xu-lh"><b>Your old list</b><em class="ak-chip xu-ct">Messy</em></div>%s</div>%s</div>' % (rows, phone), who='Win-backs')
    steps = [['wait', 800], ['add', '.w0', 'xu-dn', 600], ['add', '.w1', 'xu-dn', 600], ['add', '.w2', 'xu-dn', 500], ['add', '.xu-ct', 'g', 0], ['text', '.xu-ct', 'Cleaned up', 700],
             ['add', '.w2', 'xu-pk', 500], ['add', '.xu-ph', 'on', 1300], ['add', '.xu-ph .in', 'on', 900], ['add', '.xu-bk', 'on', 3400]]
    return ak_play(inner, steps, cls='xu-pl')
def _xu_stop():
    return ('<div class="xu-sp"><p class="xu-m">Before the ground freezes: want a check-up this fall?</p><p class="xu-m in">STOP</p>'
            '<div class="xu-off ak-card">%s<div><b>Off the list</b><span>One reply and they never hear from it again.</span></div></div></div>' % ak_ic('check', 'g'))

def _xu_story_vis():
    m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    an = {0: ['Dave M.'], 2: ['Split Rail Dr'], 5: ['Lena K.', 'Ash St'], 7: ['Owen B.'], 10: ['Hill St']}
    se = {8: ['Fall check'], 9: ['Before the freeze', 'Fall check']}
    rp = {0: 'b', 2: 'r', 5: 'r', 9: 'b'}
    cols = ''
    for k, mm in enumerate(m):
        chips = ''.join('<u class="a">%s</u>' % x for x in an.get(k, [])) + ''.join('<u class="s">%s</u>' % x for x in se.get(k, []))
        dot = '<i class="xus-d %s"></i>' % rp[k] if k in rp else ''
        cols += '<div class="xus-m%s"><span>%s</span>%s%s</div>' % (' slow' if k in (0, 1) else '', mm, chips, dot)
    return '<div class="xus"><div class="xus-hd"><b>A year of reasons to write</b><span><i class="a"></i>Anniversary<i class="s"></i>Season<i class="r"></i>Replied<i class="b"></i>Booked</span></div><div class="xus-g">%s</div><p class="xus-lb">Example business, sample data</p></div>' % cols
WIN_BACKS = (ak_hero_split('Win-backs', 'Old customers hear from you again.', 'Past customers and quotes that went quiet get a message from you at the right moment, written for them.', _xu_hero(), cls='xu-h')
             + ak_vgrid('Who hears from you.', 'The cheapest lead you will ever get is someone who already hired you.', [
 (mc('Jordan P.', 'Anniversary', 'One year', mc_chat([('o', 'A year since your new install, Jordan. Anything need a look?')]), 'b'), 'Anniversary', 'One year since the job.'),
 (mc('Before the freeze', 'Season', 'Sept 20', mc_line([2, 3, 5, 9, 12, 6], 'p'), 'p'), 'Season', 'Before the ground freezes.'),
 (mc('Quote #1042', 'Dead quote', 'Last May', mc_flow('No answer', 'Asked again', 'o'), 'o'), 'Dead quote', 'Last May, never answered.'),
 (mc('Owen B.', 'Service due', '2 years', mc_steps([('2024', 'Install', 1), ('2026', 'Check due', 0)], 'g'), 'g'), 'Service due', 'Two years since the install.'),
 (mc('Kim L.', 'Thank-you', 'Sent a referral', mc_chat([('o', 'Thanks for sending Ana our way, Kim.')]), 'r'), 'Thank-you', 'After a referral they sent.'),
 (mc('Each message', 'Written for them', 'Not a blast', mc_list([('Their name', 'Yes'), ('Their job', 'Yes'), ('Mass email', 'No')]), 'b'), 'For that person', 'Each message is written for that person and that job.')], 3, dark=True)
             + ak_story('An old list becomes a year of work.', 'Each person gets a reason and a date.', [
                 ('A year, empty', 'Past customers sit in old invoices and nobody writes.'), ('Anniversaries placed', 'A year since the job, two years since the install.'),
                 ('Seasons added', 'Before the ground freezes, before summer.'), ('Replies come back', 'Some want a look, some say thanks.'),
                 ('Slow months fill', 'Repeat work lands in the weeks new jobs do not.')], _xu_story_vis())
             + ak_bigsplit('It stops when asked.', 'No one is chased forever.', [
                 ('One reply and they are off', 'STOP, not interested, or a wrong number ends it.'), ('Once or twice a year', 'Enough to be remembered, never enough to annoy.')], _xu_stop(), flip=True)
             + ak_steps('From an old list to booked work.', 'You approve the first batch.', [
                 ('Gathered', 'Customers and quotes from your books, texts and spreadsheets.'), ('Cleaned up', 'Duplicates merged, jobs and dates filled in.'),
                 ('Timed', 'Each person gets a reason and a date.'), ('Sent', 'In your words, from your number.'), ('Booked', 'Replies come to you or book straight in.')])
             + ak_faq('Questions.', [
                 ('Where does the list come from?', 'Your invoices, your books software, old texts and spreadsheets. We clean it up during the build.'),
                 ('Is it allowed to text old customers?', 'Only people who have done business with you, with a way to opt out in every message.'),
                 ('Can I see the messages first?', 'Yes. You approve the first batch before anything goes out.'),
                 ('Is this the same as a campaign?', 'No. These go to one person at a time at the right moment. Campaigns go to many at once.')])
             + CL + ak_js())
