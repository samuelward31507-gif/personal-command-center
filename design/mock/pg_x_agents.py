# Custom agents, rebuilt (Dec 1) on the kit from the existing page's facts. Prefix xag-.
AKNEW.add('custom-agents')


def _xag_hero():
    steps = [('7:02', 'Read the job record', 'Full install, two add-ons.', 'check', 'g'), ('7:02', 'Checked the supplier price list', 'Three items changed price since last order.', 'search', 'b'),
             ('7:03', 'Wrote the order', 'Materials, fittings and two add-on kits.', 'doc', 'p')]
    st = ''.join('<div class="xag-st"><em>%s</em><i>%s</i><div><b>%s</b><span>%s</span></div></div>' % (t, ak_ic(ic, c), a, b) for t, a, b, ic, c in steps)
    body = ('<div class="xag-hb"><div class="xag-run"><div class="xag-rh"><div><p>Your task</p><b>Materials order &middot; Split Rail Dr</b></div><span class="ak-chip o">Waiting for you</span></div>'
            '<div class="xag-sts">%s<div class="xag-st w"><em>7:03</em><i>%s</i><div><b>Asked before sending</b><span>Orders over your limit need a yes from you.</span></div></div></div>'
            '<div class="xag-ap"><p>Stopped at the step you marked for approval.</p><div><u class="y">Approve and send</u><u>Change it</u></div></div></div>'
            '<div class="xag-meta"><div><span>Run</span><b>Started 7:02</b></div><div><span>Limits</span><b>Inside the ones you set</b></div><div><span>Log</span><b>4 steps recorded</b></div><div><span>Done</span><b>Summary sent</b></div></div></div>'
            % (st, ak_ic('flag', 'o')))
    win = aw('Today', 'Agents &nbsp;/&nbsp; <b>Materials order</b>', body, aw_btn('Log') + aw_btn('Pause', False), frame='win')
    return ak_hero_split('Custom agents', 'An agent built for one job in your business.',
                         'Some work does not fit a standard build. We make an AI agent that does that one job the way you do it, with your rules and your tools.',
                         '<div class="xag-hv">%s</div>' % win, cls='xag-h')


def _xag_serif():
    return ('<section class="xag-se"><div class="w xag-sei"><p class="xag-stt">There is a job in your business that eats hours and never needed you. '
            '<span>It follows the same steps every time, and it still lands on your desk.</span></p>'
            '<div class="xag-tags"><u>Checking supplier quotes</u><u>Chasing permits</u><u>Updating the job board</u><u>Answering supplier emails</u></div></div></section>')


def _xag_limits():
    inside = ['Reads and writes', 'Looks things up', 'Fills in forms', 'Uses the tools you connect']
    outside = ['Spending money', 'Sending anything you marked for approval']
    pi = ''.join('<div class="xag-in i%d">%s<span>%s</span></div>' % (k, ak_ic('check', 'g'), t) for k, t in enumerate(inside))
    po = ''.join('<div class="xag-out o%d"><i class="xag-gate">%s</i><span>%s</span><em>Asks you first</em></div>' % (k, ak_ic('flag', 'o'), t) for k, t in enumerate(outside))
    return ('<section class="xag-l"><div class="w xag-li"><div class="xag-lt"><p class="xag-k">Inside limits you set</p><h2>One task, done your way.</h2>'
            '<p>It works on its own inside the line you draw. Anything outside it stops and waits for a yes. Every step is logged in your app.</p></div>'
            '<div class="xag-lv xjz-anim"><div class="xag-ring"><p>Does on its own</p>%s</div><div class="xag-outs">%s</div></div></div></section>' % (pi, po))


def _xag_story():
    vis = ('<div class="xgs"><div class="xgs-c xgs-k0"><p>You explain the job</p><b>&ldquo;Every morning, check the jobs for the day, price the materials from the supplier list, and order them. Ask me if it is over $2,000.&rdquo;</b></div>'
           '<div class="xgs-c xgs-k1"><p>The rules, written down</p><div class="xgs-rl"><span class="y">Does</span>Order materials for today&rsquo;s jobs</div><div class="xgs-rl"><span class="n">Never</span>Order without a job attached</div><div class="xgs-rl"><span class="a">Asks</span>Orders over your limit</div></div>'
           '<div class="xgs-c xgs-k2"><p>Connected to</p><div class="xgs-tl"><u>Your inbox</u><u>Your calendar</u><u>Your job software</u><u>Supplier list</u></div></div>'
           '<div class="xgs-c xgs-k3"><p>Tested with you</p><div class="xgs-ts"><span>Monday order</span><em class="g">Matched yours</em></div><div class="xgs-ts"><span>Tuesday order</span><em class="g">Matched yours</em></div></div>'
           '<div class="xgs-c xgs-k4 xgs-dk"><p>Running, watched</p><div class="xgs-sw"><b>Materials agent</b><i class="on"></i></div><span>Limits on, log on, one switch to turn it off.</span></div>'
           '<p class="xgs-ex">Example business, sample data</p></div>')
    return ak_story('How it runs, start to finish.', 'You only step in where you choose to.', [
        ('You explain the job', 'Like you would to a new hire.'),
        ('We write down the rules', 'What it does, what it never does, when it asks you.'),
        ('We build it', 'Connected to the tools it needs.'),
        ('We test it with you', 'On real work, with you checking.'),
        ('It runs, and we watch it', 'With limits, a log of everything, and an off switch.')], vis, cls='xag-so')


def _xag_change():
    rows = [('The task waits for you.', 'The task is done when you look.'), ('You hire for it.', 'You build it once.'), ('Nobody knows how it is done but you.', 'It is written down and running.')]
    r = ''.join('<div class="xag-cr"><span>%s</span><i>&rarr;</i><b>%s</b></div>' % x for x in rows)
    return ('<section class="xag-ch"><div class="w xag-chi"><div>%s<p class="xag-chp">If you can explain the job to a new hire in ten minutes, we can probably build it.</p></div>'
            '<div><div class="xag-cr xag-chd"><span>Before</span><i></i><b>With an agent</b></div>%s</div></div></section>' % (ak_h('It runs.', 'You check what it did.'), r))


def _xag_cases():
    return ak_vgrid('The normal days', 'and the awkward ones.', [
        (mc('Every morning', 'Done', 'Materials order', mc_steps([('7:02', 'Read jobs', 1), ('7:03', 'Priced', 1), ('7:03', 'Ordered', 1)], 'b'), 'b'), 'A task you do every day by hand', 'Done for you, the same way every time.'),
        (mc('Judgement call', 'To you', '1 of 9 orders', mc_rows([('Clear rules', '8', 89, 'g'), ('Sent to you', '1', 11, 'o')]), 'p'), 'A task with judgement calls', 'Rules for the clear cases, and you get the rest.'),
        (mc('Across tools', 'Connected', '3 tools', mc_chips(['Inbox', 'Job software', 'Supplier list']), 'o'), 'A task across several tools', 'It works across them.'),
        (mc('Unsure', 'Asked', 'Not guessed', mc_chat([('o', 'Two items match this job. Which one?'), ('i', 'The second.')]), 'b'), 'Something it isn&rsquo;t sure about', 'It asks instead of guessing.'),
        (mc('Mistake', 'Rule changed', 'Logged', mc_steps([('Mon', 'Wrong supplier', 1), ('Mon', 'Fixed', 1), ('Mon', 'Rule updated', 1)], 'r'), 'r'), 'A mistake', 'Logged, fixed, and the rule changed.'),
        (mc('Rules', 'Updated', 'Version 3', mc_flow('Old rule', 'New rule', 'p'), 'p'), 'A change in how you work', 'The rules are updated.'),
        (mc('Orders handled', 'Busy week', '31 this week', mc_bars([4, 5, 7, 8, 7], 'g', ['M', 'T', 'W', 'T', 'F']), 'g'), 'Busy weeks', 'It doesn&rsquo;t slow down.'),
        (mc('Materials agent', 'Off', 'One switch', mc_toggles([('Running', 0)]), 'o'), 'You want it off', 'One switch.')], 4, dark=True)


def _xag_decide():
    panel = ('<div class="xag-set"><div class="xag-sh"><b>Agent settings</b><span class="ak-chip g">On</span></div>'
             '<div class="xag-sl"><span>The job it does</span><em>Materials orders for today&rsquo;s jobs</em></div>'
             '<div class="xag-sl"><span>Spending limit</span><em>Asks over $2,000</em></div>'
             '<div class="xag-sl"><span>Must ask you before</span><div class="xag-chips"><u class="on">Spending</u><u class="on">Emailing suppliers</u><u>Changing a job</u></div></div>'
             '<div class="xag-sl"><span>Who can see its log</span><div class="xag-ppl">%s%s</div></div>'
             '<div class="xag-sl"><span>Running</span><i class="xag-tg on"></i></div>'
             '<p class="xag-sn">Change any of these by sending us a text. Most changes are live the same day.</p></div>' % (aw_av('Sam W.', 0), aw_av('Office', 2)))
    need = ('<div class="xag-nds"><div class="xag-nd"><b>What we need from you</b><p>An hour to walk us through the job</p><p>Access to the tools it touches</p><p>The limits it has to stay inside</p></div>'
            '<div class="xag-nd k"><b>What we take care of</b><p>Scope it in writing</p><p>Build it and test it with you</p><p>Watch it run and adjust</p></div></div>')
    return ('<section class="xag-dec"><div class="w xag-deci"><div>%s%s</div>%s</div></section>' % (ak_h('You make the calls.', 'It follows them.'), need, panel))


CUSTOM_AGENTS = (_xag_hero() + _xag_serif() + _xag_limits() + _xag_story() + _xag_change() + _xag_cases() + _xag_decide()
                 + ak_faq('Questions about custom agents.', [
                     ('What can an agent do?', 'Read, write, look things up, fill in forms and use the tools you connect. It works inside limits you set.'),
                     ('What will it not do?', 'Spend money or send anything you have marked for approval without asking.'),
                     ('Can I see what it did?', 'Yes. Every step is logged in your app.'),
                     ('How do I turn it off?', 'One switch.'),
                     ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.')])
                 + CL + ak_js()
                 + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.3});document.querySelectorAll(".xag-lv").forEach(function(e){io.observe(e)})})();</script>')
