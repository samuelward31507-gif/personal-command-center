# Your data: plain answers taken from the published privacy policy and how the site actually works. No certifications claimed. Prefix xy-.
AKNEW.add('data')
def _xy_map():
    prov = [('Hosting', 'globe'), ('Database', 'chart'), ('Text delivery', 'msg'), ('Email delivery', 'mail'), ('Scheduling', 'flag')]
    nodes = ''.join('<div class="xy-p xy-provider-%d">%s<b>%s</b></div>' % (k, ak_ic(i), t) for k, (t, i) in enumerate(prov))
    return ('<div class="xy-m" aria-hidden="true"><svg class="xy-ln" viewBox="0 0 600 300" preserveAspectRatio="none">%s</svg>'
            '<div class="xy-you ak-card"><span>%s</span><b>Your business</b><em>Your leads and customers</em></div>'
            '<div class="xy-ps">%s</div><div class="xy-no"><svg viewBox="0 0 120 10" preserveAspectRatio="none"><path d="M0 5H120"/></svg><div><p>Never shared with</p><s>Advertisers</s><s>Data brokers</s></div></div></div>'
            % (''.join('<path pathLength="1" d="M300 150 C 300 %d, %d 230, %d 268"/>' % (200, x, x) for x in (60, 180, 300, 420, 540)), ak_ic('home'), nodes))
DATA = (ak_hero_center('Your data', 'Your customers stay yours.', 'What happens to the leads, customers and messages that run through what we build, in plain words.', below=_xy_map(), cls='xy-h')
        + ak_grid4('The short version.', 'Taken from our privacy policy.', [
            ('Ownership', ak_ic('heart', 'b'), 'Yours, not ours', 'The leads and conversations your system handles belong to your business. We use them only to run it.'),
            ('Selling', ak_ic('flag', 'o'), 'Never sold', 'We do not sell personal information, and we never use your customers for our own marketing.'),
            ('Sharing', ak_ic('repeat', 'p'), 'Only to do the work', 'Shared only with the services that run it, like hosting, the database and text delivery.'),
            ('Control', ak_ic('check', 'g'), 'Ask and it is done', 'Ask to see, correct or delete what we hold, by email.')])
        + '''<section class="xy-statement"><div class="w"><p class="xcx-se">We share data only with the services that run your system.</p></div></section>'''
        + ak_steps('Texts are handled carefully.', 'The rules every number we run follows.', [
            ('Consent first', 'Texts go to people who gave their number and agreed to hear from you.'),
            ('STOP works', 'Anyone can reply STOP to opt out, and HELP for help.'),
            ('Consent stays put', 'Opt-in data is never shared with anyone for marketing.')])
        + ak_faq('Questions about data.', [
            ('Who can see my customers?', 'Your team, and us only as needed to build and run your system.'),
            ('What happens to the chat on this site?', 'Messages are sent to the AI to write a reply and are not stored. We keep a scrambled form of your IP address and the time, only to limit how often it can be used.'),
            ('Is it secure?', 'We use reputable providers, encrypted connections and access controls. No system is perfectly secure, but we take reasonable steps.'),
            ('Where is the full policy?', 'Read the <a href="/privacy">privacy policy</a>. Questions go to sam.cinderrevenue@gmail.com.')])
        + CL + ak_js())
