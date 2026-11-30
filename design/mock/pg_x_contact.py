# Contact: three ways to reach Sam (book the audit, email, ask the assistant). Prefix xk-.
AKNEW.add('contact')
_XC = [
    ('cal', 'b', 'Book the free audit', 'Fifteen minutes on a call with Sam. Pick a time that suits you.', '<a class="btn" %s>Pick a time</a>' % CAL),
    ('mail', 'p', 'Email', 'Write to Sam directly. Tell him a little about your business.', '<a class="btn q" href="mailto:sam.cinderrevenue@gmail.com">sam.cinderrevenue@gmail.com</a>'),
    ('msg', 'g', 'Ask the assistant', 'Quick questions about what we build, answered in seconds.', '<button class="btn q" type="button" onclick="window.cinderChatOpen&&cinderChatOpen()">Open the chat</button>'),
]
def _xc_cards():
    return '<div class="w xk-g">%s</div>' % ''.join(
        '<div class="xk-c ak-card"><span>%s</span><h3>%s</h3><p>%s</p>%s</div>' % (ak_ic('check' if k == 'cal' else k, c) if k != 'cal' else ak_ic('flag', c), t, d, b)
        for k, c, t, d, b in _XC)
CONTACT = ('<section class="xk-h"><div class="w xk-hi"><a class="hm-p" href="/free-audit">Contact<i></i></a><h1>Talk to Sam.</h1>'
           '<p>Cinder is run by its founder. Whichever way you get in touch, you reach the person who does the audit.</p></div>%s</section>' % _xc_cards()
           + f'''<section class="xk-audit"><div class="w">
               <div>{ak_h('Bring one thing', 'you want to fix.')}</div>
               <p>Tell Sam how a call, quote or job moves through your business today. On the audit, you’ll walk through where work stalls and leave with a plan you can keep.</p>
           </div></section>'''
           + '''<section class="xk-statement"><div class="w">
               <p class="xcx-se">Talk to the person who will do the work.</p>
           </div></section>'''
           + CL + ak_js())
