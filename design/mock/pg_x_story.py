"""Our story: founder's premise, evidence, an example inbox, and the audit."""
AKNEW.add('story')

def _xos_evidence():
    studies = [
        (78, 'Reported taking their business elsewhere after failing to reach a company by phone.',
         'CallRail · 2025 survey of 1,000 U.S. consumers',
         'https://www.callrail.com/blog/missed-calls-cost-businesses-more-than-ever'),
        (69, 'Did not receive a callback within 48 hours.',
         'Quo · 2026 analysis of 16.7 million missed calls across its customers',
         'https://www.quo.com/blog/small-business-callback-statistics/'),
    ]
    return ''.join(f'''<div><b>{value}%</b><p>{description}</p>
        <meter min="0" max="100" value="{value}" aria-label="{description}"></meter>
        <a href="{url}">{source}</a></div>''' for value, description, source, url in studies)

def _xos_example():
    body = '''<div class="xos-inbox"><h3>Enquiry from a missed call</h3>
        <ol><li><time>10:24</time><b>Call missed while the crew is on a job</b></li>
        <li class="xos-reply"><time>10:24</time><b>Reply sent from the business number</b></li>
        <li class="xos-calendar"><time>10:28</time><b>Estimate booked for Thursday</b></li></ol>
        <p>Next step · Review the appointment details</p></div>'''
    return ak_play(aw('Inbox', 'Inbox / Activity', body, frame='win'), [
        ['wait', 650], ['move', '.xos-reply', 600], ['add', '.xos-reply', 'xos-focus', 1400],
        ['rm', '.xos-reply', 'xos-focus', 100], ['move', '.xos-calendar', 600],
        ['add', '.xos-calendar', 'xos-focus', 1700], ['rm', '.xos-calendar', 'xos-focus', 250],
    ], 'xos-player')

STORY = (f'''<section class="xos-hero"><div class="w xos-hero-grid">
    <div><a class="hm-p" href="/free-audit">Our story<i></i></a>
    <h1>The phone was never the job.</h1></div>
    <div><p>Customers call for the work you do. Running the desk is a second job, and it lands on the same person who’s already out on the first one.</p>
    <p>Calls, texts, forms and messages arrive throughout the day. Every handoff from the first reply to the last invoice is another place a job can stall.</p></div>
    </div></section>'''
    + f'''<section class="xos-evidence"><div class="w">
    {ak_h('What happens', 'when a call goes unanswered.')}
    <figure class="xos-studies" aria-label="Two studies on unanswered calls">{_xos_evidence()}</figure>
    </div></section>'''
    + f'''<section class="xos-example"><div class="w">
    <div>{ak_h('Give the desk', 'a way to keep up.')}
    <p>Reply while the customer is looking, book the time, follow up on the quote and keep it all on the record. You can see what happened between visits.</p></div>
    {_xos_example()}</div></section>'''
    + '''<section class="xos-statement"><div class="w"><p class="xcx-se">Give owners more time to do the work customers called for.</p></div></section>'''
    + f'''<section class="xos-audit"><div class="w">
    {ak_h('Find it first.', 'Build only what helps.')}
    <div class="xos-roadmap"><svg viewBox="0 0 660 68" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5">
    <path d="M19 34h622" stroke-dasharray="6 6"/><circle cx="19" cy="34" r="12"/>
    <circle cx="330" cy="34" r="12"/><circle cx="641" cy="34" r="12"/>
    </g></svg><ol><li><b>Audit the work</b><p>Walk from the first call to the review. You keep the plan either way.</p></li>
    <li><b>Build what fits</b><p>Start with the gaps the audit found, using the leads and customers you already have.</p></li>
    <li><b>See it run</b><p>Check every reply, booking and follow-up from one app. We watch the system after it goes live.</p></li></ol></div>
    <a class="btn q" href="/everything">See everything we build</a>
    </div></section>'''
    + ak_motion('.xos-player', '.xos-studies', 'xos-seen')
    + CL + ak_js())
