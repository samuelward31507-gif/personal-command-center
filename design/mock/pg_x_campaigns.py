# Campaigns, rebuilt on the kit. Hero: the right people are picked by filters, a short message is typed and sent, replies come in. Second moment: a field of customers narrowed by filters, then replies light up. Prefix xcp-.
import random
AKNEW.add('campaigns')
def _xcp_hero():
    chips = ''.join('<u class="xcp-ch c%d">%s</u>' % (k, t) for k, t in enumerate(['Had service work', 'Within 10 miles', 'Last visit 2+ years ago']))
    reps = ''.join('<div class="xcp-rp ak-h p%d"><b>%s</b><span>%s</span></div>' % (k, n, t) for k, (n, t) in enumerate([('Dana R.', 'Tuesday works for me.'), ('Owen B.', 'Yes please, Thursday?'), ('Lena K.', 'Can you do Wednesday morning?')]))
    inner = ak_win('<div class="xcp-hw"><div class="xcp-l"><p class="xcp-lb">Who it goes to</p><div class="xcp-chs">%s</div><p class="xcp-ct">Matches <b class="xcp-n">212</b> customers</p>'
                   '<p class="xcp-lb">Message</p><div class="xcp-msg"><p class="xcp-tx"></p><em>Text and email &middot; one reply to stop</em></div><button class="btn xcp-go" type="button">Send</button></div>'
                   '<div class="xcp-r"><div class="xcp-st"><div><b class="xcp-sent">0</b><span>Sent</span></div><div><b class="xcp-rn">0</b><span>Replies</span></div><div><b class="xcp-bk">0</b><span>Booked</span></div></div>%s</div></div>' % (chips, reps), who='Campaigns')
    steps = [['wait', 500], ['add', '.c0', 'on', 300], ['text', '.xcp-n', '146', 400], ['add', '.c1', 'on', 300], ['text', '.xcp-n', '97', 400], ['add', '.c2', 'on', 300], ['text', '.xcp-n', '64', 600],
             ['type', '.xcp-tx', 'We have two openings for service visits next week. If yours is due, reply with a day that works and we’ll hold it for you.', 18],
             ['move', '.xcp-go', 700], ['click', '.xcp-go'], ['text', '.xcp-go', 'Sent', 0], ['add', '.xcp-go', 'ok', 0], ['text', '.xcp-sent', '64', 700],
             ['add', '.p0', 'on', 0], ['text', '.xcp-rn', '1', 700], ['add', '.p1', 'on', 0], ['text', '.xcp-rn', '2', 0], ['text', '.xcp-bk', '1', 700], ['add', '.p2', 'on', 0], ['text', '.xcp-rn', '3', 0], ['text', '.xcp-bk', '2', 3200]]
    return ak_play(inner, steps, cls='xcp-pl')
def _xcp_week():
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    base = {0: [('Install', 'b', 0, 3)], 2: [('Repair', 'o', 1, 2)], 4: [('Install', 'b', 0, 4)]}
    add = {1: [('Dana R.', 1, 2)], 2: [('Lena K.', 4, 2)], 3: [('Owen B.', 0, 2), ('Chris M.', 3, 2)]}
    cols = ''
    for d, n in enumerate(days):
        blocks = ''.join('<i class="xcp-j %s" style="top:%d%%;height:%d%%">%s</i>' % (c, s * 16.6, h * 16.6 - 2, t) for t, c, s, h in base.get(d, []))
        blocks += ''.join('<i class="xcp-j g xcp-nw w%d" style="top:%d%%;height:%d%%">%s<span>Service</span></i>' % (k % 2, s * 16.6, h * 16.6 - 2, t) for k, (t, s, h) in enumerate(add.get(d, [])))
        cols += '<div class="xcp-d"><b>%s</b><div class="xcp-dc">%s</div></div>' % (n, blocks)
    return ('<div class="xcp-wk"><div class="xcp-wh"><b>Next week</b><em class="xcp-tag"><i class="a">Slow week ahead</i><i class="b">64 customers picked</i><i class="c">Message sent</i><i class="d">Replies coming in</i><i class="e">Week filled</i></em></div>'
            '<div class="xcp-ds">%s</div><p class="xcp-nt">Example business, sample data</p></div>' % cols)

def _xcp_dots():
    rnd = random.Random(11); dots = ''
    for k in range(240):
        a = rnd.random() < .6; b = a and rnd.random() < .66; c = b and rnd.random() < .66; r = c and rnd.random() < .22
        dots += '<i class="%s"></i>' % ' '.join(x for x, v in [('xcp-f1', not a), ('xcp-f2', a and not b), ('xcp-f3', b and not c), ('xcp-in', c), ('xcp-rp2', r)] if v)
    labels = ('<div class="xcp-dl"><span class="l0">All past customers</span><span class="l1">Had service work</span><span class="l2">Within 10 miles</span>'
              '<span class="l3">Last visit 2+ years ago</span><span class="l4">Message sent</span><span class="l5">Replies</span></div>')
    steps = [['wait', 900], ['add', '.xcp-df', 'xcp-q1', 1200], ['add', '.xcp-df', 'xcp-q2', 1200], ['add', '.xcp-df', 'xcp-q3', 1300], ['add', '.xcp-df', 'xcp-q4', 1300], ['add', '.xcp-df', 'xcp-q5', 3400]]
    return ak_play('<div class="xcp-df">%s<div class="xcp-dg">%s</div><p class="xcp-dn">Example business, sample data</p></div>' % (labels, dots), steps, cls='xcp-dp')
CAMPAIGNS = (ak_hero_center('Email and text campaigns', 'Your own list, put to work.', 'Seasonal offers, openings in the schedule and news go to your own customers by email and text. No ad platform involved.', below=_xcp_hero(), cls='xcp-h')
             + ak_bigsplit('You paid to win them once.', 'Most never hear from you again.', [
                 ('Picked by what they had done', 'And where they live, so every message fits.'), ('Short, in your voice', 'One message with one thing to do.')], '<div class="xcp-q"><p>&ldquo;Your gutters were cleaned two autumns ago. Want us to come by before the leaves fall?&rdquo;</p><span>Example message, sample data</span></div>')
             + ak_bigsplit('Your list, narrowed to the right people.', 'Then one message.', [
                 ('Filtered by the work they had', 'And where they live, and when you last saw them.'), ('Replies come back as leads', 'Handled like any other enquiry, with real times to book.')], _xcp_dots(), flip=True)
             + ak_grid4('Every send stays clean.', 'Your list stays yours and stays welcome.', [
                 ('Stop', ak_ic('check', 'g'), 'One reply to stop', 'Anyone can opt out, and they are never sent another.'), ('Spacing', ak_ic('clock', 'b'), 'Never too often', 'A few sends a year, not a newsletter every week.'),
                 ('Approve', ak_ic('flag', 'o'), 'You approve each send', 'Nothing goes out without your yes.'), ('Results', ak_ic('chart', 'p'), 'You see what it did', 'Replies and booked jobs from each send.')])
             + ak_faq('Questions.', [
                 ('Is this spam?', 'No. It only goes to your own customers, rarely, with a way to stop in every message.'),
                 ('Where does the list come from?', 'Your past jobs and invoices. We clean it up during the build.'),
                 ('Do I need an email tool?', 'No. Sending is part of the build.'),
                 ('How is this different from Win-backs?', 'Win-backs write to one person at the right moment. Campaigns send one message to a group at once.')])
             + CL + ak_js())
