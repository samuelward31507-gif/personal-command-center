"""Reports opens on decisions, then shows lead trends, delivery and setup."""
AKNEW.add('reports')

_XRM_METRICS = [('Leads in', '24'), ('Jobs booked', '14'), ('Quotes open', '7'), ('Invoices past due', '3')]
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
    </div>'''
    return ak_play(aw('Numbers', 'Numbers / Weekly report', body, frame='win'), [
        ['wait', 800], ['move', '.xrm-quote', 600], ['add', '.xrm-quote', 'xrm-highlight', 1600],
        ['rm', '.xrm-quote', 'xrm-highlight', 160], ['move', '.xrm-invoice', 500],
        ['add', '.xrm-invoice', 'xrm-highlight', 1800], ['rm', '.xrm-invoice', 'xrm-highlight', 400],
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

REPORTS = (
    ak_hero_center('Reports', 'Know how the week went by Monday.',
                   'Leads, bookings, open quotes and unpaid invoices in one short report. See what needs you while there’s still time to act.',
                   below=_xrm_dashboard(), cls='xrm-hero',
                   after='<p class="xrm-problem">When the numbers live in three places, it’s easy to run on gut feel and find out how the month went after it’s over.</p>')
    + _xrm_trends()
    + _xrm_delivery()
    + '''<section class="xrm-statement"><div class="w"><p class="xcx-se">You can’t fix in May what you only find out about at tax time.</p></div></section>'''
    + f'''<section class="xrm-setup"><div class="w xrm-setupgrid">
        {ak_h('A short report', 'built around your week.')}
        <p>During setup, we connect the tools you already use. Start with the numbers in the example and change them to fit the way you run your business.</p>
    </div></section>'''
    + ak_faq('Questions.', [
        ('Can I pick what’s in it?', 'Yes. We start with the standard set and change it to suit you.'),
        ('Where does the data come from?', 'The tools you already use, connected during setup.'),
        ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.'),
    ], cls='xrm-faq')
    + '''<script>(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.querySelector('.xrm-player').classList.remove('ak-pl');
            return;
        }
        if (!('IntersectionObserver' in window)) return;
        const observer = new IntersectionObserver(entries => {
            entries.forEach(({target, isIntersecting}) => {
                if (!isIntersecting) return;
                target.classList.add('xjz-seen');
                observer.unobserve(target);
            });
        }, {threshold: .35});
        document.querySelectorAll('.xrm-chart, .xrm-flow').forEach(element => observer.observe(element));
    })();</script>'''
    + CL + ak_js()
)
