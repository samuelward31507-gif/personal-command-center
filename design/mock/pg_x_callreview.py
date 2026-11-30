"""Call review: split hero, dark pattern breakdown, case reconstruction, coaching."""
AKNEW.add('call-review')

_XRV_CASES = [
    ('Mon', 'New enquiry', 'Asked for availability', 'Booked'),
    ('Tue', 'Existing customer', 'Asked about a delayed visit', 'Needs a reply'),
    ('Wed', 'New enquiry', 'Asked for a quote', 'Follow-up missed'),
]

def _xrv_queue():
    rows = ''.join(f'<tr><td>{day}</td><th scope="row">{caller}<span>{reason}</span></th><td>{outcome}</td></tr>'
                   for day, caller, reason, outcome in _XRV_CASES)
    return aw('Inbox', 'Inbox / Call review', f'''<div class="xrv-queue">
        <h2>Calls to review</h2>
        <p>Week of May 11</p>
        <table><thead><tr><th scope="col">Day</th><th scope="col">Caller</th><th scope="col">Outcome</th></tr></thead>
        <tbody>{rows}</tbody></table>
    </div>''', frame='win')

def _xrv_pattern():
    reasons = [('No quote follow-up', 8), ('No suitable time', 4), ('Service unavailable', 2)]
    chart = ''.join(f'<div><dt>{reason}</dt><dd><meter min="0" max="8" value="{count}" aria-label="{reason}"></meter><span>{count}</span></dd></div>'
                    for reason, count in reasons)
    return f'''<section class="xrv-pattern"><div class="w xrv-pattern-grid">
        <figure class="xrv-chart">
            <figcaption><b>Why enquiries went unbooked</b><span>May · {_EX}</span></figcaption>
            <dl>{chart}</dl>
        </figure>
        <div>{ak_h('See the pattern', 'across a month.')}
        <p>One overheard call tells you very little. A month of summaries can show which questions keep coming up and where callers keep dropping off.</p></div>
    </div></section>'''

def _xrv_transcript():
    transcript = '''<div class="xrv-transcript"><header><h3>New enquiry</h3><p>Asked for a quote · No follow-up recorded</p></header>
    <ol>
        <li><time datetime="PT18S">0:18</time><div><b>Caller</b><p>Could you send a quote before Friday?</p></div></li>
        <li class="xrv-turn"><time datetime="PT23S">0:23</time><div><b>Office</b><p>We should be able to get back to you.</p></div></li>
        <li><time datetime="PT31S">0:31</time><div><b>Call ends</b><p>No contact details or callback time confirmed.</p></div></li>
    </ol><p class="xrv-note">Review point · Agree on who will follow up and when.</p></div>'''
    return ak_play(aw('Inbox', 'Inbox / Call review / New enquiry', transcript, frame='win'), [
        ['wait', 600], ['move', '.xrv-turn', 650], ['add', '.xrv-turn', 'xrv-mark', 1300],
        ['move', '.xrv-note', 550], ['add', '.xrv-note', 'xrv-mark', 1700],
        ['rm', '.xrv-turn', 'xrv-mark', 100], ['rm', '.xrv-note', 'xrv-mark', 400],
    ], 'xrv-player')

CALL_REVIEW = (
    ak_hero_split('Call review', 'Find the moment a job slipped away.',
                  'Somewhere in last month’s calls is the job you didn’t get. See who called, what they needed and which calls are worth a second look.',
                  _xrv_queue(), cls='xrv-hero')
    + _xrv_pattern()
    + f'''<section class="xrv-case"><div class="w">
        {ak_h('From the whole call', 'to the moment that mattered.', cls='c')}
        <p class="xrv-intro">Calls are transcribed and summarised. If an enquiry went nowhere or a customer left unhappy, the call is flagged so you can see what happened the same day.</p>
        {_xrv_transcript()}
    </div></section>'''
    + '''<section class="xrv-statement"><div class="w"><p class="xcx-se">Fix the pattern you hear again and again.</p></div></section>'''
    + f'''<section class="xrv-coach"><div class="w xrv-coach-grid"><div>
        {ak_h('Coach from real calls.', 'Get the time back.')}
        <p>Read a few calls together instead of listening to hours of audio. Review the same step with everyone, from answering a quote question to agreeing on a callback.</p></div>
        <figure class="xrv-coach-flow"><svg viewBox="0 0 460 120" fill="none" aria-hidden="true">
        <g stroke="currentColor" stroke-width="2"><path d="M57 60h139m68 0h139" stroke-dasharray="5 6"/>
        <rect x="4" y="34" width="53" height="52" rx="10"/><path d="M17 66v-9m8 15V50m8 15v-8m8 12V54"/>
        <rect x="203" y="34" width="54" height="52" rx="10"/><path d="M216 52h28m-28 9h20m-20 9h24"/>
        <rect x="403" y="34" width="53" height="52" rx="10"/><path d="m417 60 8 8 16-17"/></g></svg>
        <figcaption><span>Call</span><span>Summary</span><span>Coaching</span></figcaption></figure>
    </div></section>'''
    + ak_faq('Questions.', [
        ('Is recording calls allowed?', 'Rules vary by state. We set it up to follow yours, including telling callers.'),
        ('Who sees the calls?', 'Only the people you choose.'),
        ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.'),
    ], cls='xrv-faq')
    + ak_motion('.xrv-player', '.xrv-chart', 'xrv-seen')
    + CL + ak_js()
)
