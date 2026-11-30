"""The app: a guided look at Today, a full customer record, and the tools inside."""
AKNEW.add('software')

def _xsw_today():
    body = '''<div class="xsw-today"><h2>Today</h2><p>Monday, May 18</p>
        <div class="xsw-look"><section><h3>Needs you</h3><ul>
        <li class="xsw-action"><b>Customer asked a question</b><span>Inbox · Reply when you can</span></li>
        <li><b>Estimate ready for review</b><span>Quotes · Check the draft</span></li>
        <li><b>Invoice past due</b><span>Money · Review payment status</span></li></ul></section>
        <section><h3>Handled for you</h3><ul>
        <li><b>Replied to a website enquiry</b><span>Inbox · 9:07</span></li>
        <li><b>Estimate booked for Thursday</b><span>Calendar · 9:16</span></li>
        <li><b>Follow-up sent on an open quote</b><span>Quotes · 10:00</span></li></ul></section></div></div>'''
    return ak_play(aw('Today', 'Today / Overview', body, frame='win'), [
        ['wait', 900], ['move', '.xsw-action', 620], ['add', '.xsw-action', 'xsw-focus', 1500],
        ['move', '.xsw-look section:nth-child(2)', 650], ['rm', '.xsw-action', 'xsw-focus', 1000],
    ], 'xsw-player')

_XSW_EVENTS = [
    ('Inbox', 'A message comes in.', 'The enquiry gets a reply from your number, and you can read the conversation.', 'msg'),
    ('Calendar', 'An estimate gets booked.', 'The customer chooses from times you’re free. The visit lands on your calendar.', 'cal'),
    ('Quotes', 'The quote gets followed up.', 'See what went out and when. Follow-up stops when the customer responds.', 'doc'),
    ('Money', 'The invoice gets paid.', 'Reminders use your own payment link. See the payment on the same record.', 'cash'),
]

def _xsw_record():
    return ''.join(f'<li>{ak_ic(icon)}<div><small>{area}</small><b>{title}</b><p>{detail}</p></div></li>'
                   for area, title, detail, icon in _XSW_EVENTS)

SOFTWARE = (f'''<section class="xsw-hero"><div class="w">
    <a class="hm-p" href="/free-audit">The app<i></i></a>
    <h1>Open the app. See what needs you.</h1>
    <p>Every lead, estimate, quote and invoice in one place, on your phone and at your desk.</p>
    {ak_cta()}
    {_xsw_today()}
    </div></section>'''
    + f'''<section class="xsw-trail"><div class="w">
    <header>{ak_h('A whole job.', 'One record.')}<p>From the first message through payment, see the next step and everything that already went out.</p></header>
    <ol>{_xsw_record()}</ol>
    </div></section>'''
    + f'''<section class="xsw-numbers"><div class="w">
    <div>{ak_h('Know where', 'the work comes from.')}
    <p>Every enquiry shows its source. See where bookings come from and what still needs your attention.</p></div>
    <figure class="xsw-chart"><figcaption><b>Bookings by source</b><small>{_EX}</small></figcaption>
    <div role="img" aria-label="Eight appointments from local search, four from repeat customers, and two from referrals."><i></i><i></i><i></i></div>
    <p>Local search 8 · Repeat customers 4 · Referrals 2</p></figure>
    </div></section>'''
    + '''<section class="xsw-statement"><div class="w"><p class="xcx-se">The same app at your desk and between jobs.</p></div></section>'''
    + f'''<section class="xsw-data"><div class="w">
    {ak_h('Your contacts,', 'conversations and appointments.')}
    <p>If you ever leave, you get every contact, conversation and booked appointment within 3 business days.</p>
    <a class="btn q" href="/data">Read Your data</a>
    </div></section>'''
    + INSIDE
    + ak_faq('Questions.', [
        ('Do I have to switch from what I use now?', 'No. It can work alongside the tools you already use, or replace them. The audit shows which makes sense for you.'),
        ('Do you take payments?', 'No. Invoices go out with your own pay link.'),
        ('Who sets it up?', 'We do.'),
    ])
    + ak_motion('.xsw-player', '.xsw-chart', 'xsw-seen')
    + CL + ak_js())
