"""Custom builds: scope preview, workload ledger, blueprint, and project details."""
AKNEW.add('custom-builds')

def _xcb_scope():
    body = """<div class="xcb-scope"><h2>Job handoff</h2><p>Scope · Draft for review</p>
        <dl><div><dt>Starts when</dt><dd>A quote is approved.</dd></div>
        <div><dt>Prepares</dt><dd>A job record and the office checklist.</dd></div>
        <div class="xcb-limit"><dt>Waits for</dt><dd>Office approval before confirming a date.</dd></div></dl>
        <p class="xcb-next">Next step · Review the scope</p></div>"""
    return ak_play(aw('Jobs', 'Jobs / Build scope', body, frame='win'), [
        ['wait', 700], ['move', '.xcb-limit', 600], ['add', '.xcb-limit', 'xcb-focus', 1600],
        ['text', '.xcb-next', 'Next step · Test with an example job', 1900], ['rm', '.xcb-limit', 'xcb-focus', 400],
    ], 'xcb-player')

def _xcb_worklog():
    steps = [('Copy approved quote', 15), ('Create job record', 20), ('Prepare office checklist', 10)]
    rows = ''.join(f'<div><dt>{step}</dt><dd><meter min="0" max="20" value="{mins}" aria-label="{step}"></meter><span>{mins} min</span></dd></div>'
                   for step, mins in steps)
    return f'''<figure class="xcb-worklog"><figcaption><b>Manual steps in one job handoff</b><small>{_EX}</small></figcaption><dl>{rows}</dl></figure>'''

CUSTOM_BUILDS = (f'''<section class="xcb-hero"><div class="w">
    <a class="hm-p" href="/free-audit">Custom builds<i></i></a>
    <h1>Build around the way you work.</h1>
    <div class="xcb-hero-row"><p>A spreadsheet holds a step together. Everyone agrees it takes too long. When the usual tools don’t fit, we start with that part of your business.</p>{ak_cta()}</div>
    {_xcb_scope()}
    </div></section>'''
    + f'''<section class="xcb-ledger"><div class="w">
        {_xcb_worklog()}
        <div>{ak_h('Find the step', 'that keeps eating the week.')}
        <p>The audit follows the actual work. A job handoff might involve copying the same details through several tools before anyone can start. Each step gives us something specific to fix.</p></div>
    </div></section>'''
    + f'''<section class="xcb-blueprint"><div class="w">
        {ak_h('Your process,', 'described once and built.')}
        <div class="xcb-map"><svg viewBox="0 0 720 93" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5">
        <path d="M82 47h156m47 0h150m47 0h156" stroke-dasharray="5 6"/>
        <circle cx="59" cy="47" r="23"/><path d="m53 47 4 4 8-9"/>
        <rect x="238" y="24" width="47" height="46" rx="7"/><path d="M250 39h23m-23 8h15m-15 8h20"/>
        <rect x="435" y="24" width="47" height="46" rx="7"/><path d="m447 48 8 8 15-17"/>
        <circle cx="661" cy="47" r="23"/><path d="M650 54v-7m11 7V40m11 14V34"/>
        </g></svg>
        <ol><li><b>Audit</b><p>Find where time and jobs are going.</p></li>
        <li><b>Scope</b><p>Agree on what it handles, its limits, the cost and the timeline.</p></li>
        <li><b>Build</b><p>Test the workflow with you inside the app.</p></li>
        <li><b>Watch</b><p>Check how it runs alongside your other work.</p></li></ol></div>
    </div></section>'''
    + f'''<section class="xcb-detail"><div class="w">{ak_h('One app.', 'A tool that fits the job.')}
        <p>Bring the work together in Cinder. We build around the leads and customers you already have. Running ads falls outside the scope.</p>
    </div></section>'''
    + '''<section class="xcb-statement"><div class="w"><p class="xcx-se">The list on this site is where we started.</p></div></section>'''
    + ak_faq('Questions.', [
        ('How do I know if it can be built?', 'Ask. If it cannot be done well, we will say so.'),
        ('How long does it take?', 'It depends on the job. You get a timeline with the scope.'),
        ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.'),
    ])
    + ak_motion('.xcb-player', '.xcb-map', 'xcb-seen')
    + CL + ak_js())
