"""Custom agents: run log, approval decision, workload chart and rules."""
AKNEW.add('custom-agents')

def _xag_run():
    rows = [('09:02', 'Read the supplier replies', 'Complete'),
            ('09:03', 'Compare availability', 'Complete'),
            ('09:04', 'Prepare the order', 'Awaiting approval')]
    log = ''.join(f'<li><time>{time}</time><b>{step}</b><span>{state}</span></li>' for time, step, state in rows)
    body = f'''<div class="xag-run"><h2>Order preparation</h2><p>Run history · Tuesday</p>
        <ol>{log}</ol><div class="xag-decision"><b>Approval needed</b>
        <p>One item is unavailable. Review the replacement before anything is ordered.</p></div>
    </div>'''
    return ak_play(aw('Today', 'Today / Run history', body, frame='win'), [
        ['wait', 1000], ['move', '.xag-decision', 680],
        ['add', '.xag-decision', 'xag-focus', 2700], ['rm', '.xag-decision', 'xag-focus', 300],
    ], 'xag-player')

def _xag_week():
    counts = [('Mon', 3, 1), ('Tue', 4, 1), ('Wed', 2, 0), ('Thu', 3, 1), ('Fri', 4, 0)]
    bars = ''.join(f'<div><span>{day}</span><i style="--xag-done:{done};--xag-review:{review}"></i><span>{done} · {review}</span></div>'
                   for day, done, review in counts)
    return f'''<figure class="xag-week"><figcaption><b>Supplier requests this week</b><small>{_EX}</small></figcaption>
        <p>Completed within rules · Sent for review</p>
        {bars}
    </figure>'''

CUSTOM_AGENTS = (f'''<section class="xag-hero"><div class="w">
    <div class="xag-hero-grid"><div><a class="hm-p" href="/free-audit">Custom agents<i></i></a>
    <h1>Get one recurring job off your desk.</h1></div>
    <div><p>Checking permits, comparing supplier quotes, updating the job board. The same steps land on you every day, and the work waits when you’re busy.</p>{ak_cta()}</div></div>
    {_xag_run()}
    </div></section>'''
    + f'''<section class="xag-proof"><div class="w xag-proof-grid">
    <div>{ak_h('You see what ran', 'and what needs you.')}
    <p>Every step is logged in your app. Check in when you have time and take over the decisions that need you.</p></div>
    {_xag_week()}</div></section>'''
    + '''<section class="xag-statement"><div class="w"><p class="xcx-se">If you can explain it to a new hire, we can probably build it.</p></div></section>'''
    + f'''<section class="xag-rules"><div class="w">
    {ak_h('Start with one task.', 'Set the rules it follows.')}
    <ol>
        <li>{ak_ic('doc')}<b>Describe the steps</b><p>Ordering supplies, checking permits or answering supplier emails. We write down how you already do it.</p></li>
        <li>{ak_ic('repeat')}<b>Connect the tools</b><p>Use your inbox, calendar and job software for the work you’ve agreed to.</p></li>
        <li>{ak_ic('check')}<b>Choose what comes to you</b><p>Anything you mark for approval waits for your decision.</p></li>
    </ol></div></section>'''
    + '''<section class="xag-detail"><div class="w"><p>Give the recurring work a place to run, with the procedure and history available to your team.</p></div></section>'''
    + ak_faq('Questions.', [
        ('What can an agent do?', 'Read, write, look things up, fill in forms and use the tools you connect. It works inside limits you set.'),
        ('What will it ask me to approve?', 'Spending money or sending anything you’ve marked for approval.'),
        ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.'),
    ])
    + ak_motion('.xag-player', '.xag-week', 'xag-visible')
    + CL + ak_js())
