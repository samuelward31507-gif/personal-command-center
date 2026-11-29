# Job updates, laid out like Attio's changelog row and help centre: a dated row of update cards, big grey line drawings
# in a ruled 2x2, a split with the customer's thread, and questions. Prefix xj-.
AKNEW.add('job-updates')


def _xj_hero():
    ups = [('8:02 AM', 'On the way', 'Sam is about 20 minutes out.', 'truck', 'b'), ('8:24 AM', 'Arrived', 'The crew is at 14 Oak St.', 'pin', 'p'),
           ('11:40 AM', 'Halfway', 'Old unit out, new one going in. 2 photos.', 'cam', 'o'), ('2:15 PM', 'Done', 'All finished. Photos of the work attached.', 'check', 'g'),
           ('2:16 PM', 'Invoice', 'Your invoice, payable in a tap.', 'doc', 'b')]
    cards = ''.join('<div class="xj-u ak-card" style="--k:%d"><em>%s</em><div class="xj-uv">%s</div><b>%s</b><span>%s</span></div>' % (k, t, ak_ic(i, c), a, b) for k, (t, a, b, i, c) in enumerate(ups))
    return ak_hero_center('Job updates', 'They always know where the job is.',
                          'Customers get a text when you&rsquo;re on the way, when the work starts and when it&rsquo;s done. Nobody in your office types a thing.',
                          cls='xj-h', below='<div class="xj-row"><div class="xj-rl"><span>Jordan P. &middot; 14 Oak St &middot; Thu</span><u>%s</u></div><div class="xj-us">%s</div></div>' % (_EX, cards))


def _xj_drawings():
    d = {
        'way': '<svg viewBox="0 0 260 180"><circle cx="70" cy="90" r="46"/><circle cx="70" cy="90" r="20"/><path d="M116 90 H210" stroke-dasharray="4 5"/><circle class="k" cx="214" cy="90" r="6"/><path d="M190 60 h40 v60 h-40 z" opacity=".6"/></svg>',
        'start': '<svg viewBox="0 0 260 180"><rect x="60" y="30" width="120" height="120" rx="10"/><rect x="90" y="60" width="120" height="120" rx="10" opacity=".7"/><circle class="k" cx="150" cy="120" r="6"/></svg>',
        'photo': '<svg viewBox="0 0 260 180"><rect x="40" y="40" width="110" height="90" rx="8"/><rect x="110" y="60" width="110" height="90" rx="8"/><circle cx="150" cy="95" r="16"/><path d="M118 150 l30 -30 30 30"/><circle class="k" cx="200" cy="72" r="5"/></svg>',
        'done': '<svg viewBox="0 0 260 180"><circle cx="130" cy="90" r="64"/><circle cx="130" cy="90" r="40" stroke-dasharray="3 5"/><path class="k" d="M108 92 l16 16 30 -34" fill="none"/></svg>'}
    cells = [('way', 'On the way.', 'A text with who&rsquo;s coming and roughly when, as the truck leaves.'), ('start', 'Started.', 'They know the crew arrived, even if they&rsquo;re at work.'),
             ('photo', 'Photos as it goes.', 'Before and after pictures, sent without anyone stopping work.'), ('done', 'Done.', 'A finished message, then the invoice and a review ask.')]
    cs = ''.join('<div class="xj-dc"><div class="xj-dv">%s</div><b>%s</b><p>%s</p></div>' % (d[k], a, b) for k, a, b in cells)
    return ('<section class="xj-d"><div class="w xj-di">%s</div><div class="w xj-dg">%s</div></section>'
            % (ak_h('Four updates. Zero calls.', 'Each one goes out on its own, from what the crew is already doing.'), cs))


def _xj_thread():
    t = ('<div class="xj-th ak-card"><div class="xj-thh">%s<b>Your business</b><span>Text &middot; to Jordan P.</span></div>'
         '<p class="o">Hi Jordan, Sam is on the way and about 20 minutes out.</p><em>8:02 AM</em>'
         '<p class="i">Great, the side gate is open.</p>'
         '<p class="o">Thanks. The crew has arrived at 14 Oak St.</p><em>8:24 AM</em>'
         '<p class="o">All done. Here are photos of the finished work.</p><div class="xj-ph"><i></i><i></i><i></i></div><em>2:15 PM</em></div>' % _MK)
    return ak_bigsplit('Fewer &ldquo;where are you?&rdquo; calls.', 'The answer is already in their messages.',
                       [('Sent from what the crew does.', 'Leaving, arriving and finishing in the app sends the update.'), ('Replies come to you.', 'If they answer, it lands in your inbox, on the job.'),
                        ('In your words.', 'Every update is written your way, once.')], t, cls='xj-b', flip=True)


JOB_UPDATES = (_xj_hero()
               + ak_quote('61% of homeowners want an &ldquo;on my way&rdquo; text before the crew arrives.', 'So every job sends one.',
                          'Housecall Pro', 'Homeowner survey', _SRC['hcp'][1])
               + _xj_drawings() + _xj_thread()
               + ak_faq('Questions.', [('Who sends the updates?', 'Nobody. They go out when the crew marks the job on the way, started or done in the app.'),
                                       ('Can I turn some off?', 'Yes. Pick which updates each kind of job gets.'),
                                       ('Do photos go out automatically?', 'Only if you want them to. You can review photos before they&rsquo;re sent.')])
               + CL + ak_js())
