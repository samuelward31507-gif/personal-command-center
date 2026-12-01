# Custom builds, rebuilt (Dec 1) on the kit from the existing page's facts. Prefix xcb-.
AKNEW.add('custom-builds')


def _xcb_hero():
    doc = ('<div class="xcb-doc"><div class="xcb-ask"><p>Tell us the job</p><b>&ldquo;Every Friday I spend three hours matching supplier bills to jobs.&rdquo;</b></div>'
           '<div class="xcb-sc"><div class="xcb-sh"><b>Scope</b><span class="ak-chip p">Written with you</span></div>'
           '<div class="xcb-row"><span>What it does</span><p>Reads each supplier bill and files it against the right job.</p></div>'
           '<div class="xcb-row"><span>What it will not do</span><p>Pay anything. Anything unclear comes to you.</p></div>'
           '<div class="xcb-row"><span>What you get</span><p>A timeline and a cost, before anything is built.</p></div></div>'
           '<div class="xcb-pr"><div class="d"><i></i><b>Described</b><span>Once</span></div><div class="d"><i></i><b>Built</b><span>Around how you work</span></div><div class="a"><i></i><b>Running</b><span>Adjusted with you</span></div></div>'
           '<p class="xcb-ex">Example business, sample data</p></div>')
    return ak_hero_split('Custom builds', 'If it doesn&rsquo;t need a person, we can build it.',
                         'The builds on this site are the common ones. If your business has a job that eats your week and is not on the list, tell us.', doc, cls='xcb-h')


def _xcb_quote():
    return ('<section class="xcb-q"><div class="w xcb-qi"><p class="xcb-qt">&ldquo;We&rsquo;re trying to take apart your business, find what needs to be fixed, '
            '<span>and then implement systems that fix it.&rdquo;</span></p><div class="xcb-qa"><i>SW</i><div><b>Sam Ward</b><span>Founder, Cinder Revenue</span></div></div></div></section>')


def _xcb_signs():
    sheet = '<div class="xcb-sh2">%s</div>' % ''.join('<i class="%s"></i>' % ('k' if k in (7, 13, 14, 20) else '') for k in range(28))
    loop = ('<svg class="xcb-lp" viewBox="0 0 160 90"><path d="M30 45 a30 30 0 1 1 60 0 a30 30 0 1 1 -60 0" pathLength="1"/><path class="ar" d="M86 30 l6 -6 l2 8"/>'
            '<text x="60" y="49" text-anchor="middle">Retype</text><text x="128" y="49" text-anchor="middle">x 3</text></svg>')
    bend = ('<svg class="xcb-bd" viewBox="0 0 160 90"><path class="a" d="M10 70 H150"/><path class="b" d="M10 70 C 50 70, 60 20, 80 20 S 110 70, 150 70" pathLength="1"/>'
            '<circle cx="80" cy="20" r="5"/><text x="80" y="10" text-anchor="middle">The tool</text><text x="20" y="86">Your process</text></svg>')
    c = [('A spreadsheet holding something important together', sheet), ('A step everyone agrees is a waste of time', loop), ('Software you bend your process around', bend)]
    cc = ''.join('<div class="xcb-sg"><div class="xcb-sv">%s</div><b>%s</b></div>' % (v, t) for t, v in c)
    return ('<section class="xcb-s"><div class="w"><div class="xcb-st">%s<p>Off-the-shelf software solves the common problems. The one that costs you most is usually specific to how you work.</p></div>'
            '<div class="xcb-sgs">%s</div></div></section>' % (ak_h('Your business has a problem', 'that isn&rsquo;t on anyone&rsquo;s list.'), cc))


def _xcb_dark():
    rows = [('&ldquo;There is no software for that.&rdquo;', 'There is now.'), ('You bend your business to fit a tool.', 'The tool is built around your business.'), ('A dozen logins.', 'One app.')]
    r = ''.join('<div class="xcb-dr"><span>%s</span><svg viewBox="0 0 60 12"><path d="M2 6 H52 l-5 -4 M52 6 l-5 4"/></svg><b>%s</b></div>' % x for x in rows)
    return ('<section class="xcb-d"><div class="w xcb-di"><div><p class="xcb-k">What changes</p><h2>The list on this site is where we started,<span> not where we stop.</span></h2></div>'
            '<div class="xcb-drs">%s</div></div></section>' % r)


def _xcb_story():
    vis = ('<div class="xcbs"><div class="xcbs-c xcbs-k0"><p>The audit finds something</p><b>3 hours every Friday matching supplier bills by hand</b><span>None of the standard builds covers it.</span></div>'
           '<div class="xcbs-c xcbs-k1"><p>Written up</p><div class="xcbs-r"><span>What it is</span><em>Bill matching</em></div><div class="xcbs-r"><span>What it fixes</span><em>Friday afternoons</em></div><div class="xcbs-r"><span>What it costs</span><em>In your quote</em></div></div>'
           '<div class="xcbs-c xcbs-k2"><p>You decide</p><div class="xcbs-ch"><u class="on">Yes</u><u>No</u><u>Later</u></div></div>'
           '<div class="xcbs-c xcbs-k3"><p>Built and tested</p><div class="xcbs-r"><span>12 real bills</span><em class="g">All filed right</em></div></div>'
           '<div class="xcbs-c xcbs-k4 xcbs-dk"><p>Joins everything else</p><div class="xcbs-nav"><u>Today</u><u>Jobs</u><u>Money</u><u class="nw">Bill matching</u></div><span>Same app, same summary, same support.</span></div>'
           '<p class="xcbs-ex">Example business, sample data</p></div>')
    return ak_story('How it runs.', 'From the audit to a tool in your app.', [
        ('The audit finds something', 'A problem none of our standard builds covers.'),
        ('We write it up', 'What it is, what it would fix, and what it costs.'),
        ('You decide', 'Yes, no, or later.'),
        ('We build and test it', 'With you, on real work.'),
        ('It joins everything else', 'In the same app, the same summary, the same support.')], vis, cls='xcb-so')


def _xcb_cases():
    cells = [
        (mc('Your process', 'Built around it', 'Bill matching', mc_steps([('Fri 4:00', 'Bills read', 1), ('Fri 4:01', 'Matched to jobs', 1), ('Fri 4:02', 'Unclear ones to you', 0)], 'p'), 'p'),
         'A process unique to your business', 'Built around how you already work.'),
        (mc('New form', 'Built', 'Site visit checklist', mc_toggles([('Photos taken', 1), ('Measurements in', 1), ('Customer signed', 0)]), 'b'),
         'A form or tool you wish existed', 'Built.'),
        (mc('Margin by job type', 'Every Monday', 'Repairs lead', mc_bars([62, 48, 71, 39, 55], 'o', ['Rep', 'Ins', 'Rpl', 'Gate', 'Misc'], 2), 'o'),
         'A report nobody makes', 'Made, on a schedule.'),
        (mc('Customer portal', 'Live', 'Dana R.', mc_list([('Next visit', 'Thu 2:00 PM'), ('Invoice #2041', 'Paid'), ('Photos', '6 added')]), 'g'),
         'A customer portal', 'Built so customers can see their jobs and invoices.'),
        (mc('Connection', 'Made', 'Form to calendar', mc_flow('Retyped', 'Synced', 'b'), 'b'),
         'A connection between two tools', 'Made.'),
        (mc('Supplier bills', 'Finished off', '12 of 12 filed', mc_rows([('Job 221', '4', 100, 'g'), ('Job 219', '5', 100, 'g'), ('Job 214', '3', 100, 'g')]), 'g'),
         'A job that&rsquo;s half done by hand', 'Finished off.'),
        (mc('Scope check', 'Told you first', 'Not worth it', mc_doc('Write-up: invoice reprint tool', [92, 74, 58], 'SKIPPED', 'o'), 'o'),
         'Something that turns out not to be worth it', 'We tell you before you pay for it.'),
        (mc('Bill matching', 'Extended', '3 crews now', mc_line([3, 4, 4, 6, 7, 9, 12], 'p'), 'p'),
         'Something that grows', 'Extended as you do.')]
    no = ('<div class="w xcb-noW"><div class="xcb-no">%s<div><b>The one thing we do not do</b><p>Run ads. Everything here works on leads and customers you already have.</p></div></div></div>' % ak_ic('off', 'r'))
    return ak_vgrid('Every situation,', 'and what happens.', cells, 4, cls='xcb-vg') + no


def _xcb_decide():
    need = ('<div class="xcb-nds"><div class="xcb-nd"><b>What we need from you</b><p>An hour to walk us through the job</p><p>Access to the tools it touches</p><p>The limits it has to stay inside</p></div>'
            '<div class="xcb-nd k"><b>What we take care of</b><p>Scope it in writing</p><p>Build it and test it with you</p><p>Watch it run and adjust</p></div></div>')
    dec = ['What gets built', 'What it must and mustn&rsquo;t do', 'Who uses it', 'When it goes live', 'Whether it&rsquo;s worth it']
    dl = ''.join('<div class="xcb-dl">%s<span>%s</span></div>' % (ak_ic('check', 'g'), x) for x in dec)
    return ('<section class="xcb-dec"><div class="w xcb-deci"><div>%s%s</div><div class="xcb-dp"><b>You decide</b>%s<p>Change any of these by sending us a text. Most changes are live the same day.</p></div></div></section>'
            % (ak_h('You make the calls.', 'It follows them.'), need, dl))


CUSTOM_BUILDS = (_xcb_hero() + _xcb_quote() + _xcb_signs() + _xcb_dark() + _xcb_story() + _xcb_cases() + _xcb_decide()
                 + ak_faq('Questions about custom builds.', [
                     ('How do I know if it can be built?', 'Ask. If it cannot be done well, we will say so.'),
                     ('How long does it take?', 'It depends on the job. You get a timeline with the scope.'),
                     ('Where does it run?', 'In your app, with everything else.'),
                     ('Do you run ads?', 'No. Everything here works on leads and customers you already have.'),
                     ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.')])
                 + CL + ak_js())
