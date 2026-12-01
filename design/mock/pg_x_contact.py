# Contact, rebuilt (Dec 1). Facts from the existing page and the audit questions. Prefix xct-.
AKNEW.add('contact')

def _xct():
    days = [('Mon', 1), ('Tue', 2), ('Wed', 3), ('Thu', 4), ('Fri', 5)]
    slots = {0: ['9:00', '11:30', '2:00'], 1: ['10:00', '1:30'], 2: ['9:30', '12:00', '3:30'], 3: ['8:30', '2:30'], 4: ['10:30', '1:00']}
    cal = ''.join('<div class="xct-dy"><b>%s</b>%s</div>' % (d, ''.join('<u%s>%s</u>' % (' class="on"' if (k == 2 and t == '12:00') else '', t) for t in slots[k])) for k, (d, n) in enumerate(days))
    book = ('<div class="xct-cal"><div class="xct-ch"><div><b>Free audit with Sam</b><span>15 minutes &middot; phone or video</span></div><em class="ak-chip g">Free</em></div>'
            '<div class="xct-wk">%s</div><a class="btn xct-go" href="https://cal.com/audit-call/15min" target="_blank" rel="noopener" data-cta>Pick a time</a>'
            '<p class="xct-ex">Example times. Real ones show when you click.</p></div>' % cal)
    hero = ('<section class="xct-h"><div class="w xct-hi"><div><a class="hm-p" href="/free-audit">Contact<i></i></a><h1>Talk to Sam.</h1>'
            '<p>Cinder is run by its founder. Whichever way you get in touch, you reach the person who does the audit.</p>'
            '<div class="xct-who"><i>SW</i><div><b>Sam Ward</b><span>Founder &middot; Colorado &middot; works anywhere in the US</span></div></div></div>%s</div></section>' % book)
    ways = ('<section class="xct-w"><div class="w"><div class="xct-wg">'
            '<div class="xct-c k"><p>Fastest</p><h3>Book the free audit</h3><span>Fifteen minutes on a call with Sam. Pick a time that suits you.</span><a class="btn" href="https://cal.com/audit-call/15min" target="_blank" rel="noopener" data-cta>Pick a time</a></div>'
            '<div class="xct-c"><p>Write</p><h3>Email</h3><span>Write to Sam directly. Tell him a little about your business.</span><a class="xct-mail" href="mailto:sam.cinderrevenue@gmail.com">sam.cinderrevenue@gmail.com</a></div>'
            '<div class="xct-c"><p>Right now</p><h3>Ask the assistant</h3><span>Quick questions about what we build, answered in seconds.</span>'
            '<div class="xct-mini"><span class="i">Do you work with businesses outside Colorado?</span><span class="o">Yes, anywhere in the US.</span></div>'
            '<button class="btn q" type="button" onclick="window.cinderChatOpen&&cinderChatOpen()">Open the chat</button></div></div></div></section>')
    call = [('Your business', 'How leads come in, how you quote, and how you get paid.'), ('Where jobs slip', 'From the first call to the review, including after hours.'),
            ('What each leak costs', 'Worked out from your own rough numbers.'), ('What to fix first', 'In order. You keep the plan either way.')]
    cl = ''.join('<div class="xct-s"><i>%d</i><b>%s</b><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(call))
    bring = ''.join('<div class="xct-b"><span>%s</span><em>%s</em></div>' % x for x in [('Leads a month', 'Rough is fine'), ('Your average job', 'Rough is fine'), ('Quotes you close', 'A guess is fine')])
    callsec = ('<section class="xct-cs"><div class="w xct-csi"><div><p class="xct-k">On the call</p><h2>Fifteen minutes. Here is what happens.</h2><div class="xct-ss">%s</div></div>'
               '<div class="xct-br"><p>Bring rough numbers</p>%s<span class="xct-bn">No spreadsheets. No prep. No pitch deck.</span></div></div></section>' % (cl, bring))
    return hero + ways + callsec

CONTACT = _xct() + ak_faq('Before you get in touch.', [
    ('What does the audit cost?', 'Nothing. It is free, and you keep the plan whether or not you work with us.'),
    ('Who will I talk to?', 'Sam. He builds and watches every client&rsquo;s system himself, and takes on a few businesses at a time.'),
    ('Do I have to buy anything?', 'No. There are no packages. We build what your audit calls for, only if you want it.'),
    ('Do you work outside Colorado?', 'Yes. Cinder works with service businesses anywhere in the US.')]) + CL + ak_js()
