# What's new, rebuilt (Dec 1) as a Linear-style changelog: sticky dates, every update with its own product card. Facts from the existing page. Prefix xwn-.
AKNEW.add('whats-new')

def _xwn():
    rel = [
        ('Nov 24, 2026', 'Today, rebuilt', 'Money won and owed, how fast leads got a reply, and the people who need you, most urgent first.',
         mc('Today', 'Rebuilt', '6 need you', mc_list([('Won, 30 days', '$37,500'), ('First reply', '9s'), ('Owed to you', '$10,700')]), 'b'),
         [('Numbers', 'Where every job came from, with booking and close rates for each source. One button exports it for your bookkeeper.', mc('By source', 'Close rate', 'Google leads', mc_rows([('Google', '41%', 82, 'b'), ('Referrals', '58%', 100, 'g'), ('Lead sites', '19%', 38, 'o')]), 'b')),
          ('Quotes', 'Good, Better and Best options, the deposit to hold the date, and every follow-up sent and still to come.', mc('Quote #1042', 'Better picked', 'Deposit held', mc_chips(['Good', 'Better', 'Best']), 'p')),
          ('Inbox', 'Every conversation in one place, with a clear note when it&rsquo;s your turn to step in.', mc('Inbox', 'Your turn', 'Priya S.', mc_chat([('i', 'Can you do Friday instead?')]), 'o')),
          ('Money', 'What you&rsquo;re owed, what came in this month, deposits held and expenses by category, on one screen.', mc('Money', 'This month', '$18,420 in', mc_bars([8, 11, 9, 14, 12, 18], 'g'), 'g'))]),
        ('Nov 20, 2026', 'Photos on quotes', 'Each option carries a picture: a past install, this job, or one you upload.',
         '<div class="xwn-ph"><div><i></i><b>Good</b></div><div class="on"><i></i><b>Better</b></div><div><i></i><b>Best</b></div></div>', []),
        ('Nov 19, 2026', 'Signed quotes', 'Customers sign on their phone to approve, and the deposit step follows.',
         mc('Quote #1042', 'Signed', 'Jordan P.', mc_doc('Approved, Better', [86, 64], 'SIGNED', 'g'), 'g'),
         [('Quotes in Spanish', 'The customer&rsquo;s quote page follows their phone&rsquo;s language, with a one-tap switch.', mc('Quote page', 'Auto', 'Espa&ntilde;ol', mc_flow('English', 'Espa&ntilde;ol', 'b'), 'b')),
          ('Help inside the app', 'Short answers to common questions, each with a button to the screen that does it.', mc('Help', 'In the app', 'How do I...?', mc_list([('Send a quote', 'Open'), ('Move a visit', 'Open')]), 'p'))]),
        ('Nov 17, 2026', 'Measure to quote', 'Measure on site and the quote builds itself.',
         mc('Site visit', 'Measured', 'Quote ready', mc_flow('Measurements', 'Quote', 'o'), 'o'),
         [('Job paperwork', 'The documents a job needs, filled in from the job.', mc('Job sheet', 'Filled in', '14 Oak St', mc_doc('Job sheet', [90, 70, 52], 'DONE', 'g'), 'g')),
          ('Switching over', 'Moving from another system now takes minutes, with every merge shown.', mc('Import', 'Done', '1,240 customers', mc_rows([('Customers', '1,240', 100, 'b'), ('Merged', '38', 12, 'p')]), 'p'))]),
        ('Nov 16, 2026', 'Customers can reschedule', 'They can ask to move or cancel a visit from their own page.',
         mc('Owen B.', 'Moved', 'Wed to Fri', mc_chat([('i', 'Can we do Friday?'), ('o', 'Moved to Fri 9:00 AM.')]), 'b'),
         [('Quotes that expire', 'Expired quotes stop following up on their own.', mc('Quote #988', 'Expired', 'Follow-up off', mc_doc('Quote, 30 days', [80, 60], 'EXPIRED', 'r'), 'r')),
          ('Billing like the big systems', 'Progress invoices, batch invoicing, statements, late fees and refunds.', mc('Billing', 'New', '5 tools', mc_chips(['Progress', 'Batch', 'Statements', 'Late fees', 'Refunds']), 'b')),
          ('Payment reminders by email', 'On top of the texts.', mc('Reminder', 'Email too', 'Invoice #2041', mc_toggles([('Text', 1), ('Email', 1)]), 'g')),
          ('Job costing', 'Expenses, receipts and mileage counted against each job.', mc('Job 221', 'Costed', '$1,840 spent', mc_rows([('Materials', '$1,210', 66, 'o'), ('Mileage', '$140', 8, 'o'), ('Receipts', '$490', 27, 'o')]), 'o')),
          ('Crew tools', 'Dispatch by crew member, timesheets, commissions, and an app that works without signal.', mc('Crew B', 'Today', '3 jobs', mc_steps([('8:00', 'Job 221', 1), ('11:30', 'Job 219', 1), ('2:00', 'Job 214', 0)], 'p'), 'p'))])]
    out = ''
    for d, t, x, card, more in rel:
        sub = ''.join('<div class="xwn-m"><div class="xwn-mv">%s</div><b>%s</b><p>%s</p></div>' % (c, a, b) for a, b, c in more)
        out += ('<article class="xwn-r"><aside class="xwn-d"><span>%s</span></aside><div class="xwn-b"><div class="xwn-f"><div class="xwn-ft"><h2>%s</h2><p>%s</p></div><div class="xwn-fv">%s</div></div>%s</div></article>'
                % (d, t, x, card, ('<div class="xwn-ms">%s</div>' % sub) if sub else ''))
    hero = ('<section class="xwn-h"><div class="w xwn-hi"><a class="hm-p" href="/free-audit">What&rsquo;s new<i></i></a><h1>Better every week.</h1>'
            '<p>What we&rsquo;ve shipped to the app lately. Every client gets every update, at no extra cost.</p>'
            '<div class="xwn-hs"><div><b>5</b><span>releases in 9 days</span></div><div><b>18</b><span>changes shipped</span></div><div><b>$0</b><span>to upgrade</span></div></div></div></section>')
    how = [('We build it once', 'A fix one client asks for usually helps the rest.'), ('Everyone gets it', 'No versions and no upgrade fee. It&rsquo;s there the next time you open the app.'),
           ('Nothing to relearn', 'New things show up where you&rsquo;d expect them, and Help explains each one in a line.')]
    hw = ''.join('<div class="xwn-hw"><i>%d</i><b>%s</b><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(how))
    tail = ('<section class="xwn-t"><div class="w"><h2 class="ak-t">Every client gets every update. <span>How updates reach you.</span></h2><div class="xwn-hws">%s</div></div></section>' % hw)
    return hero + '<section class="xwn-l"><div class="w">%s<p class="xwn-ex">Example business, sample data</p></div></section>' % out + tail

WHATSNEW = _xwn() + CL + ak_js()
