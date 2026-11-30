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
    notes = ['Eight bookings started with a local search.',
             'Four more came from customers who had hired you before.',
             'Two came by referral. Together, the three sources filled fourteen calendar slots.']
    paths = ['M8 16C72 16 56 65 145 65', 'M8 65H145', 'M8 114C72 114 56 65 145 65']
    rows = ''.join(f'<div class="xrm-channel"><strong>{source}</strong><span>{leads} enquiries</span></div>'
                   for source, leads, booked in _XRM_SOURCES)
    lines = ''.join(f'<path d="{path}"/>' for path in paths)
    booked_rows = ''.join(f'<div class="xrm-bookrow"><b>{booked}<small> booked</small></b><span aria-hidden="true">{"<i></i>" * booked}</span></div>'
                          for _, _, booked in _XRM_SOURCES)
    return f'''<section class="xrm-origin"><div class="w">
        <header class="xrm-intro">{ak_h('Where did the booked jobs', 'actually come from?')}
        <p>Follow a week’s enquiries from the first conversation to a place on the calendar.</p></header>
        <figure class="xrm-film">
          <div class="xrm-filmtop"><span>Booking sources</span><span>May 11–17</span></div>
          <div class="xrm-stage"><div class="xrm-channels">{rows}</div>
          <div class="xrm-bookrows" aria-label="Bookings by source">{booked_rows}</div>
          <svg viewBox="0 0 153 130" preserveAspectRatio="none" aria-hidden="true">{lines}</svg>
          <div class="xrm-total"><span>Jobs booked</span><strong>14</strong></div></div>
          <figcaption><button hidden type="button" class="xrm-control">Pause</button>
          <span class="xrm-caption">Of 24 enquiries, 14 became bookings.</span></figcaption>
          <small>{_EX}</small>
        </figure></div></section>
        <script>(() => {{
          const film=document.querySelector('.xrm-film'), control=film.querySelector('button');
          const captions={notes!r}, caption=film.querySelector('.xrm-caption');
          const reduce=matchMedia('(prefers-reduced-motion: reduce)');
          let step=-1, timer, paused=false, visible=false;
          function stop() {{clearTimeout(timer);}}
          function advance() {{
            stop(); step++; film.dataset.step=step;
            caption.textContent=captions[step] || 'Of 24 enquiries, 14 became bookings.';
            control.textContent=step===3?'Replay':'Pause';
            if(step<3) timer=setTimeout(advance,3400);
          }}
          function sync() {{
            stop();
            if(reduce.matches) {{step=3; film.dataset.step=3; caption.textContent='Of 24 enquiries, 14 became bookings.'; control.hidden=true; return;}}
            control.hidden=false;
            if(visible && !paused && step<3) {{
              if(step<0) advance(); else timer=setTimeout(advance,3400);
            }}
          }}
          control.onclick=()=>{{
            if(step===3) {{step=-1;paused=false;sync();return;}}
            paused=!paused;control.textContent=paused?'Play':'Pause';sync();
          }};
          reduce.addEventListener('change',sync);
          new IntersectionObserver(([entry])=>{{visible=entry.isIntersecting; sync();}},{{threshold:.35}}).observe(film);
        }})();</script>'''


def _xrm_readthrough():
    return f'''<section class="xrm-decisions"><div class="w">
        <header class="xrm-intro">{ak_h('Who needs a call', 'on Monday morning?')}
        <p>Seven open quotes and a stack of unpaid invoices can make everything feel urgent. Here’s how the report narrows the list.</p></header>
        <div class="xrm-spread">
        <article class="xrm-case"><small>Quote follow-up</small><h3>Two conversations went quiet.</h3>
        <div class="xrm-calendar" aria-label="Last replies Tuesday, May 12. Still waiting on Friday, May 15.">
        <div>Mon<b>11</b></div><div class="xrm-circled">Tue<b>12</b></div><div>Wed<b>13</b></div><div>Thu<b>14</b></div><div>Fri<b>15</b></div>
        <svg viewBox="0 0 400 45" preserveAspectRatio="none" aria-hidden="true"><path d="M108 5q-3 19 25 19h206q12 0 12-14m-7 6 7-8 7 7"/></svg></div>
        <p>Five quotes went out recently. Two customers last replied on Tuesday. Start Monday by asking those two if they need a change or a date.</p></article>
        <article class="xrm-case"><small>Invoice follow-up</small><h3>Only part of the balance is late.</h3>
        <div class="xrm-balance"><div><span>Within terms</span><b>$2,400</b></div><div><span>Past due</span><b>$1,440</b></div></div>
        <p>Of the $3,840 outstanding, three invoices have passed their due dates. The oldest was due May 8. Start there when you check for payment.</p></article></div>
        <small class="xrm-sample">{_EX} · May 11–17</small></div></section>'''


def _xrm_sketches():
    return f'''<section class="xrm-inputs"><div class="w xrm-trace">
      <header>{ak_h('Follow one job', 'into the numbers.')}
      <p>Lee calls, sends a photo, then picks a date. Here’s what the phone, calendar and books each contribute to Monday’s report.</p>
      <small class="xrm-sample">{_EX}</small></header>
      <ol class="xrm-records">
      <li class="xrm-evidence"><div class="xrm-art"><svg viewBox="0 0 150 76" aria-hidden="true">
      <path d="M7 23h10l3-8 4 19 5-27 5 35 5-24 4 11 4-6h24M73 23h19q10 0 10 11v12"/><path d="M77 46h58v23h-38l-9 5v-5H77zM85 54h40m-40 7h22"/></svg></div>
      <div><small>Phone + inbox</small><h3>One enquiry, two messages.</h3><p>Lee’s photo belongs with the original local-search call. Count the enquiry once and keep its source.</p></div></li>
      <li class="xrm-evidence"><div class="xrm-art"><svg viewBox="0 0 150 76" aria-hidden="true">
      <path d="M12 13l44-4 5 47-44 4zM22 23l24-2m-23 10 18-2M62 37h22m-6-6 7 6-7 6"/><rect x="92" y="14" width="49" height="46" rx="4"/><path d="M92 26h49m-36-17v12m21-12v12m-20 20 7 6 13-14"/></svg></div>
      <div><small>Quotes + calendar</small><h3>A date makes it a booking.</h3><p>While Lee considers the quote, it counts as open. Once Lee accepts and the job goes on the calendar, it counts as booked.</p></div></li>
      <li class="xrm-evidence"><div class="xrm-art"><svg viewBox="0 0 150 76" aria-hidden="true">
      <path d="M19 10h74v55l-7-4-7 4-7-4-7 4-7-4-7 4-7-4-7 4-7-4-11 4zM30 23h49m-49 10h17m14 0h18m-49 10h17m14 0h18"/><circle cx="110" cy="45" r="19"/><path d="M110 33v13l9 5"/></svg></div>
      <div><small>Invoice ledger</small><h3>The due date decides what’s late.</h3><p>After the work, Lee’s unpaid invoice counts toward money owed. It moves into past due only if a balance remains after the due date.</p></div></li>
      </ol></div></section>'''


def _xrm_fieldguide():
    questions = [
        ('Which numbers can I change?', 'Start with enquiries, booked jobs, open quotes and unpaid invoices. During setup we choose the measures that help you plan your week.'),
        ('Do I need to enter everything twice?', 'We connect the phone, calendar and bookkeeping tools you already use during setup. Those records feed the report.'),
        ('Where will I find it on Monday?', 'It comes to your phone and covers the previous week. You can read it before your first call.'),
        ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.'),
    ]
    entries = ''.join(f'<details {"open" if i==0 else ""}><summary>{q}</summary><p>{a}</p></details>'
                      for i,(q,a) in enumerate(questions))
    return f'''<section class="xrm-guide"><div class="w xrm-trace"><header>{ak_h('A short report,', 'built around your week.')}
        <p>Setup starts with one question. When you open the report on Monday, what decision do you need to make?</p></header>
        <div class="xrm-index">{entries}</div></div></section>'''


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
    + _xrm_fieldguide()
    + ak_motion('.xrm-player', '.xrm-chart, .xrm-flow, .xrm-evidence, .xrm-case')
    + CL + ak_js()
)
