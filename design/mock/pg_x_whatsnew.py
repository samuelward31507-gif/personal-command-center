"""What's new: a current release preview, dated release history and update notes."""
AKNEW.add('whats-new')

def _xwn_preview():
    body = '''<div class="xwn-screen"><h3>Today</h3><p>Here’s what needs you.</p>
        <ul><li class="xwn-item"><b>Reply to a customer question</b><span>Inbox</span></li>
        <li><b>Review a quote before sending it</b><span>Quotes</span></li>
        <li><b>Check a past-due invoice</b><span>Money</span></li></ul></div>'''
    return ak_play(aw('Today', 'Today / Needs you', body, frame='win'), [
        ['wait', 850], ['move', '.xwn-item', 650], ['add', '.xwn-item', 'xwn-highlight', 2200],
        ['rm', '.xwn-item', 'xwn-highlight', 400],
    ], 'xwn-player')

_XWN_UPDATES = {
    'Measure to quote': 'Use measurements from the visit to build a quote.',
    'Job paperwork': 'Job documents fill in from the information already on the job.',
    'Switching over': 'Bring records over from another system and review each merge.',
}

def _xwn_feed():
    return ''.join(f'<article><h3>{date}</h3><dl>' + ''.join(
        f'<div><dt>{title}</dt><dd>{_XWN_UPDATES.get(title, desc)}</dd></div>' for title, desc in items)
        + '</dl></article>' for date, items in LOG_)

def _xwn_chart():
    return ''.join(f'<li><span>{date.split(",")[0]}</span>'
                   f'<meter min="0" max="6" value="{len(items)}" aria-label="{date}"></meter><b>{len(items)}</b></li>'
                   for date, items in LOG_)

WHATSNEW = (f'''<section class="xwn-hero"><div class="w">
    <a class="hm-p" href="/free-audit">What’s new<i></i></a><h1>What’s new in Cinder.</h1>
    <p>See the changes already available in the app.</p>
    <div class="xwn-latest"><div><h2>Today, rebuilt</h2><p>See what’s owed, how fast leads got a reply and which people need you first.</p>
    <a href="#release-notes">Read the release notes</a></div>{_xwn_preview()}</div>
    </div></section>'''
    + f'''<section class="xwn-history" id="release-notes"><div class="w">
    <div><h2>Release notes</h2>
    <figure class="xwn-chart"><figcaption>Updates listed by release</figcaption><ol>{_xwn_chart()}</ol></figure></div>
    <div class="xwn-feed">{_xwn_feed()}</div>
    </div></section>'''
    + '''<section class="xwn-statement"><div class="w"><p class="xcx-se">Every client gets every update.</p></div></section>'''
    + f'''<section class="xwn-help"><div class="w">{ak_h('Open the app.', 'Find the change where you work.')}
    <p>Updates are ready the next time you open Cinder. Help explains what changed and points you to the screen that does it.</p>
    <a class="btn q" href="/software">Explore the app</a></div></section>'''
    + ak_motion('.xwn-player', '.xwn-chart', 'xwn-seen')
    + CL + ak_js())
