"""Who it's for: a service-business fit checklist and one quoted job."""
AKNEW.add('who-its-for')

def _xwf_quote():
    body = '''<div class="xwf-quote"><h3>Quote from site notes</h3>
        <p class="xwf-notes">Standard job, two add-ons. The customer wants it done this month.</p>
        <dl><div><dt>Good</dt><dd>Standard scope</dd></div><div class="xwf-option"><dt>Better</dt><dd>Standard scope and first add-on</dd></div>
        <div><dt>Best</dt><dd>Standard scope and both add-ons</dd></div></dl>
        <p class="xwf-state">Ready for your review</p></div>'''
    return ak_play(aw('Quotes', 'Quotes / Site visit', body, frame='win'), [
        ['wait', 950], ['move', '.xwf-option', 600], ['add', '.xwf-option', 'xwf-active', 1200],
        ['text', '.xwf-state', 'Better selected · Signed · Deposit received', 2200],
        ['rm', '.xwf-option', 'xwf-active', 350],
    ], 'xwf-player')

_XWF_FIT = [
    ('You quote before you work.', 'A customer approves an estimate or proposal first.'),
    ('You’re away from the phone.', 'Calls, forms and messages show up while you’re doing the work.'),
    ('Quotes go quiet.', 'Checking in falls to whoever has a spare minute.'),
    ('Invoices go out after the job.', 'Bills and reminders can end up on the evening list.'),
]

WHOFOR = (f'''<section class="xwf-hero"><div class="w">
    <a class="hm-p" href="/free-audit">Who it’s for<i></i></a>
    <h1>Built for businesses that quote jobs.</h1>
    <p>If you run the business and spend much of the day doing the work, the office tasks can pile up between visits.</p>{ak_cta()}
    </div></section>'''
    + f'''<section class="xwf-fit"><div class="w">
    {ak_h('Sound like', 'your week?')}
    <ul>{''.join(f'<li><b>{title}</b><p>{desc}</p></li>' for title,desc in _XWF_FIT)}</ul>
    </div></section>'''
    + f'''<section class="xwf-proof"><div class="w">
    <figure class="xwf-graph"><figcaption><b>Quotes waiting on the next step</b><small>{_EX}</small></figcaption>
    <div role="img" aria-label="Six awaiting a first draft, four awaiting follow-up, two awaiting approval.">
    <span>6</span><span>4</span><span>2</span></div>
    <p>First draft · Follow-up · Approval</p></figure>
    <div>{ak_h('See where jobs wait.', 'Start with that step.')}
    <p>See the work still open between the site visit and the customer’s yes.</p></div>
    </div></section>'''
    + f'''<section class="xwf-example"><div class="w">
    {ak_h('From your site notes', 'to a signed quote.', cls='c')}
    {_xwf_quote()}
    <p>The quote uses the way you price. The customer chooses Good, Better or Best, signs from their phone and pays the deposit to hold the date.</p>
    </div></section>'''
    + '''<section class="xwf-statement"><div class="w"><p class="xcx-se">The service can change. The steps around it are familiar.</p></div></section>'''
    + f'''<section class="xwf-handoff"><div class="w">
    <div>{ak_h('Once they say yes,', 'the details follow.')}
    <p>Build the materials list and job paperwork from the same information. Keep bookings, reminders, follow-ups and review requests in the same app.</p></div>
    <figure><svg viewBox="0 0 480 112" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5">
    <path d="M84 56h85c35 0 26-37 61-37h185M169 56c35 0 26 37 61 37h185"/>
    <rect x="40" y="32" width="44" height="48" rx="6"/><path d="m51 56 8 7 13-15"/>
    <rect x="415" y="6" width="45" height="26" rx="4"/><rect x="415" y="80" width="45" height="26" rx="4"/>
    </g></svg><figcaption><span>Approved quote</span><span>Materials · Job paperwork</span></figcaption></figure>
    </div></section>'''
    + ak_motion('.xwf-player', '.xwf-graph', 'xwf-seen')
    + CL + ak_js())
