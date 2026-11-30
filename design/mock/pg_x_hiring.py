# Hiring, rebuilt on the kit. Hero: an applicant is asked your questions by text and booked for a call. Second moment: seven applicants sort onto a board and every one hears back. Prefix xhr-.
AKNEW.add('hiring')
def _xhr_hero():
    msgs = [('o', 'm0', 'Thanks for applying to Cinder Revenue. A few quick questions.'), ('o', 'm1', 'How many years installing fence?'), ('c', 'm2', 'Six. Wood and vinyl.'),
            ('o', 'm3', 'Do you have a valid driver&rsquo;s license?'), ('c', 'm4', 'Yes'), ('o', 'm5', 'Can you do a call Thursday at 4 PM?'), ('c', 'm6', 'Works for me')]
    chat = ''.join('<p class="xhr-b xhr-w%s %s ak-h">%s</p>' % (w, k, t) for w, k, t in msgs)
    card = ('<div class="xhr-ap"><div class="xhr-aph"><i class="xhr-av">DM</i><div><b>Dan M.</b><span>Applied for Fence installer</span></div></div>'
            '<ul class="xhr-ck"><li class="c0"><i></i>Six years experience</li><li class="c1"><i></i>Driver&rsquo;s license</li><li class="c2"><i></i>Available weekdays</li></ul>'
            '<div class="xhr-bk ak-h"><b>Call booked</b><span>Thu 4:00 PM &middot; 15 min</span></div></div>')
    steps = [['wait', 600], ['add', '.xhr-ht .m0', 'on', 700], ['add', '.xhr-ht .m1', 'on', 900], ['add', '.xhr-ht .m2', 'on', 300], ['add', '.xhr-ck .c0', 'on', 800],
             ['add', '.xhr-ht .m3', 'on', 900], ['add', '.xhr-ht .m4', 'on', 300], ['add', '.xhr-ck .c1', 'on', 700], ['add', '.xhr-ck .c2', 'on', 600],
             ['add', '.xhr-ht .m5', 'on', 900], ['add', '.xhr-ht .m6', 'on', 400], ['add', '.xhr-bk', 'on', 3600]]
    return ak_play('<div class="xhr-hw"><div class="xhr-ph"><p class="xhr-pt">Text messages</p><div class="xhr-ht">%s</div></div>%s</div>' % (chat, card), steps, cls='xhr-pl')
_XHR_APPS = [('Dan M.', 'a', 'Call Thu 4 PM'), ('Rosa T.', 'b', 'Told: no license'), ('Kyle P.', 'a', 'Call Fri 9 AM'), ('Ana L.', 'c', 'Saved for spring'),
             ('Marcus J.', 'b', 'Told: not this role'), ('Wes H.', 'a', 'Call Mon 1 PM'), ('Jen K.', 'c', 'Saved for spring')]
def _xhr_board():
    new = ''.join('<div class="xhr-n n%d"><i class="xhr-av">%s</i><b>%s</b></div>' % (k, ''.join(w[0] for w in n.split()), n) for k, (n, c, x) in enumerate(_XHR_APPS))
    cols = ''
    for key, title in [('a', 'Call booked'), ('c', 'Kept on file'), ('b', 'Not a fit, told why')]:
        cards = ''.join('<div class="xhr-g g%d"><b>%s</b><span>%s</span></div>' % (k, n, x) for k, (n, c, x) in enumerate(_XHR_APPS) if c == key)
        cols += '<div class="xhr-col xhr-k%s"><p class="xhr-ch">%s</p>%s</div>' % (key, title, cards)
    steps = [['wait', 900]]
    for k in range(len(_XHR_APPS)):
        steps += [['add', '.xhr-bd .n%d' % k, 'gone', 120], ['add', '.xhr-bd .g%d' % k, 'on', 520]]
    steps += [['add', '.xhr-bw', 'done', 3400]]
    head = '<div class="xhr-bh"><b>Fence installer</b><em class="xhr-bs"><i class="xhr-s1">7 waiting on you</i><i class="xhr-s2">Everyone heard back</i></em></div>'
    return ak_play('<div class="xhr-bw">%s<div class="xhr-bd"><div class="xhr-col xhr-new"><p class="xhr-ch">New</p>%s<p class="xhr-em">All caught up</p></div>%s</div><p class="xhr-nt">Example business, sample data</p></div>' % (head, new, cols), steps, cls='xhr-bp')
HIRING = (ak_hero_split('Hiring', 'Applicants get asked. Good ones get a call.', 'Every applicant is asked your questions by text. The ones who fit are booked for a call with you. Everyone else gets a straight answer.', _xhr_hero(), cls='xhr-hs')
          + ak_bigsplit('Nobody sits in a pile.', 'Everyone hears back.', [
              ('Your questions, your bar', 'License, experience, the days they can work.'), ('No ghosting', 'People who don&rsquo;t fit are told, politely, the same day.')], _xhr_board())
          + ak_steps('From an ad to a call on your calendar.', 'You only talk to people worth talking to.', [
              ('Applies', 'From your site, Indeed or a text.'), ('Asked', 'Your questions, by text, right away.'), ('Sorted', 'Fit, maybe later, or not a fit.'), ('Booked', 'A short call lands on your calendar.')])
          + ak_faq('Questions.', [
              ('Where do applicants come from?', 'Wherever you post now. Your site, job boards, a sign on the truck with a number to text.'),
              ('Who decides who gets a call?', 'You set the questions and what counts as a fit. You can check every applicant before anyone is told no.'),
              ('What do people who don&rsquo;t fit hear?', 'A short, polite message in your voice. You approve the wording once.'),
              ('Does it do the interview?', 'No. It books the call. You do the talking.')])
          + CL + ak_js())
