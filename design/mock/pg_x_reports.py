"""Reports opens on decisions, then shows lead trends, delivery and setup."""
AKNEW.add('reports')

_XRM_METRICS = [('Leads in', '24'), ('Jobs booked', '14'), ('Quotes open', '7'), ('Money owed', '$3,840')]
_XRM_SOURCES = [('Local search', 13, 8), ('Repeat customers', 7, 4), ('Referrals', 4, 2)]

def _xrm_dashboard():
    metrics = ''.join(f'<div><dt>{label}</dt><dd>{value}</dd></div>' for label, value in _XRM_METRICS)
    sources = ''.join(f'<tr><th scope="row">{label}</th><td>{leads}</td><td>{booked}</td></tr>'
                      for label, leads, booked in _XRM_SOURCES)
    body = f'''<div class="xrm-dash">
        <header class="xrm-dashhead"><div><h2>The Monday report</h2><p>May 11–17</p></div>{aw_chip('Weekly summary', 'g')}</header>
        <dl class="xrm-metrics">{metrics}</dl>
        <div class="xrm-panels">
            <div><h3>Lead sources</h3><table><thead><tr><th scope="col">Source</th><th scope="col">Leads</th><th scope="col">Booked</th></tr></thead>
            <tbody>{sources}</tbody></table></div>
            <div class="xrm-attention"><h3>Needs your attention</h3><ul>
            <li class="xrm-quote"><b>Two quotes are waiting</b><span>No reply since Tuesday</span></li>
            <li class="xrm-invoice"><b>Three invoices are past due</b><span>Oldest due May 8</span></li>
            </ul></div>
        </div>
        <div class="xrm-detailstrip"><b class="xrm-detailtitle">Weekly summary</b><span class="xrm-detailcopy">24 enquiries received · 14 jobs booked</span></div>
    </div>'''
    return ak_play(aw('Numbers', 'Numbers / Weekly report', body, frame='win'), [
        ['wait', 800], ['move', '.xrm-quote', 600], ['click', '.xrm-quote'], ['add', '.xrm-quote', 'xrm-highlight', 100],
        ['text', '.xrm-detailtitle', 'Open quotes', 100], ['text', '.xrm-detailcopy', '5 recently sent · 2 awaiting a reply since Tuesday', 2100],
        ['rm', '.xrm-quote', 'xrm-highlight', 160], ['move', '.xrm-invoice', 500],
        ['click', '.xrm-invoice'], ['add', '.xrm-invoice', 'xrm-highlight', 100],
        ['text', '.xrm-detailtitle', 'Outstanding invoices', 100], ['text', '.xrm-detailcopy', '$2,400 within terms · $1,440 past due', 2400], ['rm', '.xrm-invoice', 'xrm-highlight', 400],
    ], 'xrm-player')

def _xrm_trends():
    weeks = [('Apr 27', 19, 14), ('May 4', 22, 16), ('May 11', 24, 14)]
    bars = ''.join(f'''<div class="xrm-week"><div class="xrm-bars">
        <div style="--xrm-height:{leads * 4}%"><span>{leads}</span></div>
        <div style="--xrm-height:{booked * 4}%"><span>{booked}</span></div>
        </div><span>{date}</span></div>''' for date, leads, booked in weeks)
    return f'''<section class="xrm-proof"><div class="w xrm-proofgrid">
        <div>{ak_h('Catch the change', 'while it’s still this week.')}
        <p>If enquiries rise and bookings fall, you have somewhere to look. See which sources bring in work, which quotes went quiet and what money is still owed. One page gives you the numbers you need to decide what to do next.</p></div>
        <figure class="xrm-chart xjz-anim">
            <figcaption><b>Enquiries and jobs booked by week</b><small>{_EX}</small></figcaption>
            <p class="xrm-legend"><span>Leads in</span><span>Jobs booked</span></p>
            <div class="xrm-plot" role="img" aria-label="April 27: 19 leads and 14 jobs booked. May 4: 22 leads and 16 jobs booked. May 11: 24 leads and 14 jobs booked.">{bars}</div>
        </figure>
    </div></section>'''

def _xrm_delivery():
    return f'''<section class="xrm-delivery"><div class="w xrm-deliverygrid">
        <div>{ak_h('One page,', 'every Monday.')}
        <p>Your phone, calendar and books feed the report. It arrives on your phone, where you can read it in two minutes.</p></div>
        <figure class="xrm-flow xjz-anim">
            <svg viewBox="0 0 520 142" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5">
                <path d="M28 25h141c51 0 36 46 86 46h214M28 71h227M28 117h141c51 0 36-46 86-46"/>
                <rect x="469" y="42" width="47" height="58" rx="5"/><path d="M480 57h24m-24 10h24m-24 10h15"/>
                <circle cx="20" cy="25" r="8"/><circle cx="20" cy="71" r="8"/><circle cx="20" cy="117" r="8"/>
            </g></svg>
            <figcaption><span>Phone · Calendar · Books</span><span>Monday report</span></figcaption>
        </figure>
    </div></section>'''

def _xrm_sources():
    from html import escape
    notes = [
        'Local search brought in the most enquiries this week. Check the five that have yet to book before adding more work to the calendar.',
        'Seven past customers got back in touch. Four booked another job. Check whether the other three are waiting on dates.',
        'Four enquiries came through referrals. Two became bookings. Keep the original source on the record when a customer calls back.',
    ]
    buttons = []
    panels = []
    for index, ((source, leads, booked), note) in enumerate(zip(_XRM_SOURCES, notes)):
        panel_id = f'xrm-source-{index}'
        buttons.append(f'<button type="button" aria-controls="{panel_id}" aria-pressed="{str(index == 0).lower()}">{source}</button>')
        marks = ''.join('<i class="xrm-booked"></i>' if k < booked else '<i></i>' for k in range(leads))
        panels.append(f'''<article id="{panel_id}" class="xrm-sourcecard"><h3>{escape(source)}</h3>
            <p class="xrm-ratio"><strong>{booked}</strong> of {leads} enquiries booked</p>
            <div class="xrm-marks" aria-hidden="true">{marks}</div><p>{note}</p></article>''')
    return f'''<section class="xrm-origin"><div class="w xrm-origin-grid"><header>
        {ak_h('Where did the booked jobs', 'actually come from?')}
        <p>A busy phone tells you people are interested. Match those enquiries to the calendar to see which sources turned into work.</p>
        <small>{_EX} · May 11–17</small></header><div>
        <div class="xrm-picker" hidden aria-label="Choose a lead source">{''.join(buttons)}</div>{''.join(panels)}</div></div></section>
        <script>(() => {{
            const picker = document.querySelector('.xrm-picker');
            const buttons = [...picker.querySelectorAll('button')];
            function choose(selected) {{
                buttons.forEach(button => {{
                    const active = button === selected;
                    document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
                    button.setAttribute('aria-pressed', String(active));
                }});
            }}
            buttons.forEach(button => button.addEventListener('click', () => choose(button)));
            choose(buttons[0]);
            picker.hidden = false;
        }})();</script>'''


def _xrm_readthrough():
    sheets = [
        ('Bookings', '14 jobs booked', [('Local search', '8 jobs'), ('Repeat customers', '4 jobs'), ('Referrals', '2 jobs')],
         'Compare with 16 bookings the week before.'),
        ('Quotes', '7 quotes open', [('Recently sent', '5 quotes'), ('Waiting since Tuesday', '2 quotes')],
         'Start with the two customers who have been waiting longest.'),
        ('Money', '$3,840 outstanding', [('Due later', '$2,400'), ('Past due', '$1,440')],
         'Three invoices are past due. The oldest was due May 8.'),
    ]
    paper = ''.join(f'''<article class="xrm-sheet xrm-sheet-{i}"><header>Weekly report <span>May 11–17</span></header>
        <small>{category}</small><h3>{headline}</h3><dl>{''.join(f'<div><dt>{label}</dt><dd>{value}</dd></div>' for label,value in rows)}</dl>
        <p>{note}</p><footer>{_EX}</footer></article>''' for i,(category,headline,rows,note) in enumerate(sheets))
    return ak_story('Read the week', 'the way you run it.', [
        ('Did the extra enquiries fill the calendar?', 'Enquiries rose from 22 to 24, but bookings fell from 16 to 14. Before changing where you spend your time, check which enquiries still need a date.'),
        ('Which quotes need a conversation?', 'An open quote might have gone out yesterday or sat unanswered all week. In this report, five are recent and two have gone quiet. Those two are your Monday follow-ups.'),
        ('How much money is actually late?', 'An outstanding balance includes invoices that are still within terms. Here, $1,440 of the $3,840 owed is past due. Check those three invoices before reminding anyone whose payment is still on time.'),
    ], paper, cls='xrm-read')


def _xrm_sketches():
    drawings = [
        ('Phone and inbox', 'Count new enquiries and keep the source with each one. A second message in the same conversation belongs with the original enquiry.',
         '<path d="M24 20h79v39H53L39 72V59H24z M37 33h50m-50 12h30"/><path d="M98 39h35v31h-9v9l-13-9H83v-7"/>'),
        ('Calendar and quotes', 'Use the booking record for jobs booked. Keep quotes awaiting a decision in a separate count so an open quote never looks like confirmed work.',
         '<rect x="27" y="18" width="78" height="60" rx="5"/><path d="M27 34h78M46 11v15m39-15v15m-43 23h12m8 0h12m-32 12h12"/><path d="M89 48h40v34H89z M98 58h22m-22 9h15"/>'),
        ('Books', 'Use invoice balances and due dates to separate money outstanding from money overdue. A payment already recorded in the books belongs in the next report.',
         '<path d="M30 16h76v65l-8-4-8 4-8-4-8 4-8-4-8 4-8-4-8 4-12-4z M43 31h48m-48 12h19m14 0h15m-48 12h19m14 0h15M44 66h46"/>'),
    ]
    cards = ''.join(f'<article><svg viewBox="0 0 160 94" fill="none" aria-hidden="true">{path}</svg><h3>{title}</h3><p>{desc}</p></article>' for title,desc,path in drawings)
    return f'''<section class="xrm-inputs"><div class="w">{ak_h('What goes into', 'your Monday numbers.')}
        <div class="xrm-sketchgrid">{cards}</div></div></section>'''


REPORTS = (
    ak_hero_center('Reports', 'Know how the week went by Monday.',
                   'Leads, bookings, open quotes and unpaid invoices in one short report. See what needs you while there’s still time to act.',
                   below=_xrm_dashboard(), cls='xrm-hero',
                   after='<p class="xrm-problem">When the numbers live in three places, it’s easy to run on gut feel and find out how the month went after it’s over.</p>')
    + _xrm_trends()
    + _xrm_sources()
    + _xrm_readthrough()
    + _xrm_delivery()
    + _xrm_sketches()
    + '''<section class="xrm-statement"><div class="w"><p class="xcx-se">You can’t fix in May what you only find out about at tax time.</p></div></section>'''
    + f'''<section class="xrm-setup"><div class="w xrm-setupgrid">
        {ak_h('A short report', 'built around your week.')}
        <p>During setup, we connect the tools you already use. Start with the numbers in the example and change them to fit the way you run your business.</p>
    </div></section>'''
    + ak_faq('Questions.', [
        ('Can I pick what’s in it?', 'Yes. We start with the standard set and change it to suit you.'),
        ('Where does the data come from?', 'The tools you already use, connected during setup.'),
        ('When and where do I read it?', 'The report comes to your phone every Monday. It covers the previous week, so you can review it before planning calls and visits.'),
        ('Why show open quotes alongside bookings?', 'A booked job has a place on the calendar. An open quote still needs a decision. Keeping those counts separate shows where a follow-up might move work forward.'),
        ('Does money owed mean a payment is late?', 'An unpaid invoice contributes to money owed. Its due date tells you whether it needs a reminder yet.'),
        ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.'),
    ], cls='xrm-faq')
    + ak_motion('.xrm-player', '.xrm-chart, .xrm-flow, .xrm-sketchgrid')
    + CL + ak_js()
)
