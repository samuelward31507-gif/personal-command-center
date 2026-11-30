"""About: founder, how he scopes a build, and the terms of working together."""
AKNEW.add('about')

def _xab_plan():
    body = '''<div class="xab-plan"><h3>Audit findings</h3>
        <ul><li><b>Calls after closing</b><span>Review during setup</span></li>
        <li class="xab-priority"><b>Open quotes</b><span>Follow-up comes first</span></li>
        <li><b>Payments</b><span>Keep the current process</span></li></ul>
        <p class="xab-result">Plan · Review the findings together</p></div>'''
    return ak_play(aw('Today', 'Today / Audit plan', body, frame='win'), [
        ['wait', 800], ['move', '.xab-priority', 600], ['add', '.xab-priority', 'xab-focus', 1300],
        ['text', '.xab-result', 'Plan · Start with quote follow-up', 2200],
        ['rm', '.xab-priority', 'xab-focus', 300],
    ], 'xab-player')

ABOUT = (f'''<section class="xab-hero"><div class="w">
    <div class="xab-profile"><a class="hm-p" href="/free-audit">About<i></i></a>
    <h1>One founder. A few clients at a time.</h1>
    <p>Cinder Revenue Company audits service businesses and builds fixes for the places where work gets lost.</p>
    {ak_cta()}</div>
    <blockquote><p>“I build and watch every client’s system myself, and I only take on a few businesses at a time. If it isn’t a fit, I’ll say so.”</p>
    <footer><b>Sam Ward</b><span>Founder · Colorado</span></footer></blockquote>
    </div></section>'''
    + f'''<section class="xab-scope"><div class="w">
    <figure class="xab-graph"><figcaption><b>Open quotes by age</b><small>{_EX}</small></figcaption>
    <dl><div><dt>This week</dt><dd><meter value="3" max="9" aria-label="This week"></meter><span>3</span></dd></div>
    <div><dt>One to two weeks</dt><dd><meter value="5" max="9" aria-label="One to two weeks"></meter><span>5</span></dd></div>
    <div><dt>More than two weeks</dt><dd><meter value="9" max="9" aria-label="More than two weeks"></meter><span>9</span></dd></div></dl></figure>
    <div>{ak_h('One finding', 'can decide what gets built first.')}
    <p>If quotes are piling up, the plan can start there. You keep the audit and the plan either way.</p></div>
    </div></section>'''
    + '''<section class="xab-statement"><div class="w"><p class="xcx-se">Give each business enough time to understand how it works.</p></div></section>'''
    + f'''<section class="xab-audit"><div class="w">
    <div>{ak_h('The person you talk to', 'builds it.')}
    <p>Sam scopes, builds and sets up each system. The audit follows a job from the first call to the review so you can see where to start.</p></div>
    {_xab_plan()}</div></section>'''
    + f'''<section class="xab-working"><div class="w">
    <div>{ak_h('Working together.', 'From the first call.')}
    <p>Based in Colorado, working with service businesses anywhere in the US.</p></div>
    <ul><li>{ak_ic('cal')}<span>Start with a free audit.</span></li>
    <li>{ak_ic('tool')}<span>We build what you need in one app and keep an eye on it.</span></li>
    <li>{ak_ic('check')}<span>Month to month, cancel by text with 30 days’ notice.</span></li></ul>
    </div></section>'''
    + ask('Rather write?', 'Email Sam directly.', 'sam.cinderrevenue@gmail.com', 'mailto:sam.cinderrevenue@gmail.com')
    + ak_motion('.xab-player', '.xab-graph', 'xab-seen')
    + CL + ak_js())
