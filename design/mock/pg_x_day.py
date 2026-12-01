# One day, start to finish, rebuilt (Dec 1). Facts from the existing page. Prefix xdy-.
AKNEW.add('day')

_XDY = [('6:31 AM', 4.2, 'A form came in. Answered and booked.', 'Website form', 'b'),
        ('9:12 AM', 13.6, 'A missed call. A text back in 9 seconds.', 'Answering', 'p'),
        ('12:40 PM', 27.2, 'One job ran long. Two stops moved.', 'Scheduling', 'o'),
        ('4:12 PM', 41.2, 'The job ended. The invoice went out.', 'Invoices', 'g'),
        ('6:05 PM', 48.6, 'Monday&rsquo;s quote got its check-in.', 'Follow-up', 'b'),
        ('2:07 AM', 81.6, 'An urgent call. Booked for 7 AM, nobody woken.', 'After hours', 'r')]

def _xdy_vis():
    hrs = ''.join('<span style="left:%.1f%%">%s</span>' % (k * 12.5, t) for k, t in enumerate(['6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM', '12 AM', '3 AM']))
    dots = ''.join('<i class="xdy-dt d%d %s" style="left:%.1f%%"></i>' % (k, c, x) for k, (t, x, a, b, c) in enumerate(_XDY))
    s0 = ('<div class="xdy-sc xdy-k0"><div class="xdy-cd"><p>Website form &middot; 6:31 AM</p><b>Dana R.</b><span>Repair this week, if possible.</span></div>'
          '<div class="xdy-ar"></div><div class="xdy-cd g"><p>Booked</p><b>Wed 2:00 PM</b><span>Reply sent in 8 seconds</span></div></div>')
    s1 = ('<div class="xdy-sc xdy-k1"><div class="xdy-th"><span class="i">Missed call from a new number. No voicemail.</span><span class="o">Sorry we missed you. Looking for a quote? Tue 9 AM, Wed 2 PM or Thu 11 AM?</span>'
          '<span class="i">Wed 2 works</span><span class="o">Booked. See you Wednesday at 2.</span></div><div class="xdy-kp"><div><b>9 sec</b><span>to reply</span></div><div><b>2 min</b><span>to booked</span></div></div></div>')
    s2 = ('<div class="xdy-sc xdy-k2"><div class="xdy-cal"><div class="xdy-cr"><span>11:00</span><u class="a">Job 219 &middot; running long</u></div>'
          '<div class="xdy-cr"><span>1:00</span><u class="m">Job 221 &rarr; moved to 2:30</u></div><div class="xdy-cr"><span>3:00</span><u class="m">Owen B. &rarr; moved to Thu</u></div>'
          '<div class="xdy-cr"><span>4:00</span><u>Free</u></div></div><p class="xdy-nt">Both customers told by text. You made no calls.</p></div>')
    s3 = ('<div class="xdy-sc xdy-k3"><div class="xdy-inv"><div class="xdy-ih"><span>Invoice &middot; sent the day the job ended</span><b>$1,850</b></div><u>Pay now</u>'
          '<div class="xdy-st"><span>Day 3</span>Friendly reminder sent</div><div class="xdy-st"><span>Day 10</span>Firmer reminder sent</div><div class="xdy-st g"><span>Day 11</span>Paid</div></div></div>')
    s4 = ('<div class="xdy-sc xdy-k4"><div class="xdy-qt"><div class="xdy-qh"><b>Quote #1042</b><span>Sent Monday</span></div><div class="xdy-dl"><i class="on">Day 2</i><i>Day 5</i><i>Day 10</i><i>Monthly</i></div>'
          '<span class="o">Hi Jordan, any questions on the quote?</span><p class="xdy-nt">It stops the moment there is a yes or a no.</p></div></div>')
    s5 = ('<div class="xdy-sc xdy-k5"><div class="xdy-ur"><div class="xdy-uh"><i></i><b>2:07 AM &middot; urgent call</b></div><span class="o">We&rsquo;ve got you first thing. A crew is booked for 7 AM.</span>'
          '<div class="xdy-ub"><b>7:00 AM</b><span>First slot, booked</span></div><p class="xdy-nt">Nobody was woken up.</p></div></div>')
    cnt = ''.join('<b class="c%d">%d</b>' % (k, k + 1) for k in range(6))
    return ('<div class="xdy"><div class="xdy-sky"></div><div class="xdy-bar"><div class="xdy-hrs">%s</div><div class="xdy-tr"><i class="xdy-fill"></i>%s</div></div>'
            '<div class="xdy-stage">%s%s%s%s%s%s</div><div class="xdy-cnt"><div class="xdy-n">%s</div><span>handled without you today</span></div>'
            '<p class="xdy-ex">Example business, sample data</p></div>' % (hrs, dots, s0, s1, s2, s3, s4, s5, cnt))

def _xdy_line():
    hrs = ''.join('<span style="left:%.1f%%">%s</span>' % (k * 12.5, t) for k, t in enumerate(['6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM', '12 AM', '3 AM']))
    ev = ''.join('<div class="xdl-e %s %s" style="left:%.1f%%"><i></i><div><em>%s</em><b>%s</b></div></div>' % (c, 'up' if k % 2 == 0 else 'dn', x, t, a)
                 for k, (t, x, a, b, c) in enumerate(_XDY))
    return ('<section class="xdl"><div class="w"><p class="xdl-k">The whole day on one line</p><h2>Six things handled without you. <span>Not one woke you up.</span></h2>'
            '<div class="xdl-tl xjz-anim"><div class="xdl-night"></div><div class="xdl-ln"><i></i></div>%s<div class="xdl-hrs">%s</div></div>'
            '<p class="xdl-ex">Sample data from an example business.</p></div></section>' % (ev, hrs))

def _xdy_links():
    l = [('/answering', 'Answering', 'The text back in 9 seconds.', mc_chat([('o', 'Sorry we missed you. Pick a time?')])),
         ('/booking', 'Booking', 'Leads pick a real open time.', mc_cal((0, 6), (2, 9, 16))),
         ('/dispatch', 'Scheduling and dispatch', 'The day adjusts without you.', mc_flow('1:00', '2:30', 'o')),
         ('/invoicing', 'Invoices', 'Sent when the job is done.', mc_steps([('Day 3', 'Reminder', 1), ('Day 11', 'Paid', 1)], 'g')),
         ('/follow-up', 'Follow-up', 'Days 2, 5 and 10.', mc_chips(['Day 2', 'Day 5', 'Day 10'])),
         ('/after-hours', 'After hours', 'Nobody gets woken up.', mc_list([('2:07 AM', 'Urgent'), ('Booked', '7:00 AM')]))]
    c = ''.join('<a class="xdk" href="%s"><div class="xdk-v">%s</div><b>%s</b><span>%s</span></a>' % (h, mc(t, '', '', v, 'b'), t, d) for h, t, d, v in l)
    return '<section class="xdks"><div class="w">%s<div class="xdk-g">%s</div></div></section>' % (ak_h('The builds behind the day.', 'Each one is its own page.'), c)

DAYP = (ak_hero_center('A day with it running', 'One day, start to finish.', 'Scroll through a day at an example business. The pictures are sample data.', cls='xdy-h')
        + ak_story('One day at an example business.', 'Scroll from first light to the middle of the night.',
                   [(t, a) for t, x, a, b, c in _XDY], _xdy_vis(), cls='xdy-so')
        + _xdy_line()
        + '<section class="xdy-se"><div class="w xdy-sei"><p>Nobody gets woken up at 2 AM. <span>The urgent call gets the first slot. The quote request gets the next open one.</span></p></div></section>'
        + _xdy_links() + CL + ak_js()
        + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.3});document.querySelectorAll(".xdl-tl").forEach(function(e){io.observe(e)})})();</script>')
