# Websites, rebuilt on the kit. Hero: a visitor books an estimate on a phone. Second moment: a before/after you can slide. Prefix xwb-.
AKNEW.add('websites')
def _xwb_hero():
    times = ''.join('<u class="t%d">%s</u>' % (k, t) for k, t in enumerate(['Tue 9 AM', 'Wed 2 PM', 'Thu 11 AM', 'Fri 8 AM']))
    phone = ('<div class="xwb-ph"><div class="xwb-sc"><div class="xwb-nav"><b>Ridgeline Services</b><i></i></div><p class="xwb-k">Free estimates in Colorado Springs</p>'
             '<h4>Work done right. Pick a time today.</h4><button class="xwb-cta" type="button">Book a free estimate</button>'
             '<div class="xwb-form"><p class="xwb-l">What do you need?</p><div class="xwb-ops"><u class="o0">New install</u><u class="o1">Repair</u></div>'
             '<p class="xwb-l">Zip code</p><p class="xwb-in"><span class="xwb-z"></span></p><p class="xwb-l">Open this week</p><div class="xwb-ts">%s</div>'
             '<button class="xwb-bk" type="button">Book Wed, 2:00 PM</button></div></div></div>' % times)
    toast = '<div class="xwb-to ak-card ak-h">%s<div><b>New estimate booked</b><span>Wed 2:00 PM &middot; new install &middot; 80920</span></div></div>' % ak_ic('cal', 'g')
    steps = [['wait', 700], ['move', '.xwb-cta', 800], ['click', '.xwb-cta'], ['add', '.xwb-sc', 'open', 700], ['move', '.xwb-ops .o0', 600], ['click', '.xwb-ops .o0'], ['add', '.xwb-ops .o0', 'k', 300],
             ['type', '.xwb-z', '80920', 90], ['move', '.xwb-ts .t1', 700], ['click', '.xwb-ts .t1'], ['add', '.xwb-ts .t1', 'k', 300], ['move', '.xwb-bk', 600], ['click', '.xwb-bk'], ['add', '.xwb-bk', 'ok', 0],
             ['text', '.xwb-bk', 'Booked', 300], ['add', '.xwb-to', 'on', 3400]]
    return ak_play('<div class="xwb-hw">%s%s</div>' % (phone, toast), steps, cls='xwb-pl')
def _xwb_compare():
    before = ('<div class="xwb-b"><div class="xwb-bn"><span>yourbusiness.com</span><i>Home &middot; About Us &middot; Gallery &middot; Testimonials &middot; Blog &middot; FAQ &middot; Contact</i></div>'
              '<div class="xwb-bh"><b>Welcome to Our Website</b><p>Quality service you can trust.</p><u>Learn more</u></div>'
              '<div class="xwb-bf"><b>Contact Us</b><i>Name</i><i>Email</i><i>Message</i><u>Submit</u></div><p class="xwb-ck">This website uses cookies. <u>Accept</u></p></div>')
    after = ('<div class="xwb-a"><div class="xwb-an"><b>Ridgeline Services</b><span>Book a time</span></div><p class="xwb-k">Free estimates in Colorado Springs</p>'
             '<h4>Work done right.<br>Pick a time today.</h4><p class="xwb-sub">Colorado Springs, Monument and Fountain. Choose a time and it goes straight on our calendar.</p>'
             '<u class="xwb-go">Book a free estimate</u><div class="xwb-rv">&#9733;&#9733;&#9733;&#9733;&#9733; <span>Reviews from this month</span></div></div>')
    return ('<div class="xwb-cmp">%s<div class="xwb-top">%s</div><div class="xwb-tg"><button type="button" class="b" onclick="var c=this.closest(\'.xwb-cmp\');c.classList.add(\'held\');c.classList.remove(\'aft\')">Before</button>'
            '<button type="button" class="a" onclick="var c=this.closest(\'.xwb-cmp\');c.classList.add(\'held\');c.classList.add(\'aft\')">After</button><i></i></div></div>' % (before, after))
WEBSITES = (ak_hero_split('Websites', 'A website that books the job.', 'Written and built for your business. Fast on a phone, clear about what you do, and one button that puts the estimate on your calendar.', _xwb_hero(), cls='xwb-hs')
            + ak_bigsplit('Same business.', 'A different first screen.', [
                ('Says the work and the town', 'Not &ldquo;welcome to our website&rdquo;.'), ('One button, and it books', 'Not a contact form that goes nowhere.'),
                ('Fast on a phone', 'Where most people find you.')], _xwb_compare())
            + ak_grid4('What every site gets.', 'Built around how people actually hire.', [
                ('Booking', ak_ic('cal', 'b'), 'Books straight to your calendar', 'Real open times, not a form you have to call back.'), ('Pages', ak_ic('pin', 'g'), 'A page per service and town', 'So people searching nearby find the right one.'),
                ('Proof', ak_ic('star', 'o'), 'Your reviews and your work', 'Recent reviews and real job photos, kept fresh.'), ('Speed', ak_ic('up', 'p'), 'Quick on any phone', 'Loads fast on a weak signal in a driveway.')])
            + ak_faq('Questions.', [
                ('Do I need to write anything?', 'No. We write it from the audit and a short call. You check it before it goes live.'),
                ('Can I keep my domain?', 'Yes. Your domain stays yours.'),
                ('Can I see how my current site does first?', 'Yes. Run the free <a href="/audit">site check</a> in about a minute.'),
                ('Who owns the site?', 'You do.')])
            + CL + ak_js())
