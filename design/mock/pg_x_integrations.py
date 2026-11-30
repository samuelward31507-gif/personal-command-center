"""Tool connections: inbox mosaic, source trend, flow diagram, and connection directory."""
AKNEW.add('integrations')

def _xtc_inbox():
    body = """<div class="xtc-inbox"><h2>New enquiries</h2>
        <ul><li class="xtc-lead"><b>Website form</b><span>New service enquiry</span><time>9:02</time></li>
        <li><b>Missed call</b><span>Callback request</span><time>9:18</time></li>
        <li><b>Google Ads lead form</b><span>Estimate request</span><time>9:42</time></li></ul>
        <p class="xtc-status">Website enquiry · Ready to book</p></div>"""
    window = aw('Inbox', 'Inbox / All enquiries', body, frame='win')
    return ak_play(window, [
        ['wait', 1000], ['move', '.xtc-lead', 600], ['add', '.xtc-lead', 'xtc-active', 900],
        ['text', '.xtc-status', 'Website enquiry · Estimate on calendar', 2100],
        ['rm', '.xtc-lead', 'xtc-active', 350],
    ], 'xtc-player')

def _xtc_directory(title, sub, items):
    rows = ''.join(f'<div><dt>{name}</dt><dd>{description}</dd></div>' for name, description in items)
    return f'<details class="xtc-directory"><summary>{title}</summary><p>{sub}</p><dl>{rows}</dl></details>'

_XTC_DETAILS = (_xtc_directory('Connected both ways.', 'You approve it once. After that, everything lands where it belongs.', [
                    ('Google Calendar', 'Leads only see times you’re actually free, and every booked estimate lands on your calendar with the address and the job.'),
                    ('Jobber', 'Every estimate we book shows up in Jobber as a request on that customer’s record. Nobody retypes a booking.'),
                    ('QuickBooks Online', 'Every invoice you send and every payment you record lands in your books, on the right customer.')])
                + _xtc_directory('Every lead source, one inbox.', 'Wherever a lead comes from, it gets a reply in seconds and shows up in the same place.', [
                    ('Your website form', 'WordPress, Wix, Squarespace, Webflow, Google Forms and the rest. Form fills come straight in.'),
                    ('Angi, Thumbtack, Google and Yelp', 'Forward the lead emails once. Each lead is read, saved and answered for you.'),
                    ('Google Ads lead forms', 'Ad leads go straight to the inbox instead of sitting in a spreadsheet.'),
                    ('Missed calls', 'A missed call on your business number gets a text back right away, from that same number.'),
                    ('Zapier and Make', 'Anything else you use can send leads in too.')])
                + _xtc_directory('Get paid your way.', 'We never hold your money.', [('Your own pay link', 'Square, Stripe, PayPal or your own site. Invoices and deposits go out with the link you already use.')])
                + _xtc_directory('Moving over is the easy part.', 'Bring your customers, jobs and history with you. Duplicates are merged, and every merge is shown so you can undo it.', [
                    ('Jobber and QuickBooks', 'Pulled in directly, photos included.'), ('Housecall Pro and ServiceTitan', 'From their standard exports.'),
                    ('Any spreadsheet', 'Customers, payments and service plans.'), ('Your phone’s contacts', 'Customers without an email still come in.')]))

INTEGRATIONS = (
    ak_hero_center('Tool connections', 'Keep the tools you already use.',
                   'Your leads, calendar and books can work together. Keep the places your team already knows and give each update one place to go.',
                   below=_xtc_inbox(), cls='xtc-hero')
    + '''<section class="xtc-statement"><div class="w"><p class="xcx-se">Enter it once. See it wherever the work happens.</p></div></section>'''
    + f'''<section class="xtc-proof"><div class="w">
        {ak_h('See every source', 'in one inbox.', cls='c')}
        <figure class="xtc-chart"><figcaption><b>Enquiries by source this week</b><small>{_EX}</small></figcaption>
        <ol><li><b>12</b><span style="--xtc-size:96px"></span>Website</li>
        <li><b>8</b><span style="--xtc-size:64px"></span>Missed calls</li>
        <li><b>5</b><span style="--xtc-size:40px"></span>Lead forms</li></ol></figure>
    </div></section>'''
    + f'''<section class="xtc-route"><div class="w">
        {ak_h('Follow one enquiry', 'from first reply to paid.')}
        <svg class="xtc-connector" viewBox="0 0 750 32" preserveAspectRatio="none" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5">
        <path d="M125 16h500"/><circle cx="125" cy="16" r="5"/><circle cx="375" cy="16" r="5"/><circle cx="625" cy="16" r="5"/>
        </g></svg><ol><li>{ak_ic('msg')}<b>Inbox</b><p>One conversation per customer, with replies in seconds.</p></li>
        <li>{ak_ic('cal')}<b>Calendar</b><p>The booked estimate lands in Google Calendar and Jobber if you use it.</p></li>
        <li>{ak_ic('cash')}<b>Books</b><p>The invoice and payment go to the right customer in QuickBooks.</p></li></ol>
    </div></section>'''
    + f'''<section class="xtc-tools"><div class="w">
        {ak_h('Connect what you use.', 'Bring your history along.')}
        <div>{_XTC_DETAILS}</div>
    </div></section>'''
    + ak_faq('Questions.', [
        ('Do I have to stop using Jobber?', 'No. Cinder can run beside it or replace it. The audit shows which makes sense for you.'),
        ('Who connects everything?', 'We do, during setup. You approve each connection once.'),
        ('What if I don’t see my tool?', 'Ask on your audit call. If it can send an email or a form, it can almost always send leads in.'),
        ('What happens to my data?', 'We never sell your data. We share it only with the services that run it. <a href="/data">Read Your data</a>.'),
    ])
    + ak_motion('.xtc-player', '.xtc-chart', 'xtc-seen')
    + CL + ak_js()
)
