"""Guides: three practical checks for work already coming through the business."""
AKNEW.add('guides')

_XGD_GUIDES = [
    ('missed-calls', 'Review a week of missed calls', [
        'Open last week’s call history and mark calls nobody picked up.',
        'Look for a callback or text on each caller’s record. Note which calls are still open.',
        'Pick one person to own the list and a time to check it each day.',
    ], '/answering', 'See how missed-call replies work'),
    ('open-quotes', 'Sort open quotes by next step', [
        'List each quote that hasn’t been accepted or declined.',
        'Record when you last heard from the customer and what they asked about.',
        'Assign each open quote a next action and date. Stop reminders when the customer answers.',
    ], '/follow-up', 'See how quote follow-up works'),
    ('monday-report', 'Put the week on one page', [
        'Count enquiries and booked jobs by source for the same week.',
        'List quotes waiting for an answer and invoices past due.',
        'Choose what needs attention this week. Keep last week’s report so changes are easier to spot.',
    ], '/reports', 'See the Monday report'),
]

def _xgd_section():
    return ''.join(f'''<article id="{anchor}"><h2>{title}</h2>
        <ol>{''.join(f'<li>{step}</li>' for step in steps)}</ol>
        <a href="{url}">{label}</a></article>''' for anchor, title, steps, url, label in _XGD_GUIDES)

GUIDES = (f'''<section class="xgd-hero"><div class="w">
    <a class="hm-p" href="/free-audit">Guides<i></i></a>
    <h1>Find the work that slipped through.</h1>
    <p>Three checks you can run with the records you already have.</p>
    <ul>{''.join(f'<li><a class="btn q" href="#{anchor}">{title}</a></li>' for anchor, title, *_ in _XGD_GUIDES)}</ul>
    </div></section>'''
    + f'''<section class="xgd-articles"><div class="w">{_xgd_section()}</div></section>'''
    + '''<section class="xgd-statement"><div class="w"><p class="xcx-se">Give every unfinished job a next step.</p></div></section>'''
    + CL + ak_js())
