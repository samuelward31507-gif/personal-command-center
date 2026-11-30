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
def _xhy_hero():
    apps = [('Dan Miller', 'Applied 2 min ago', 'New', 'b', 0), ('Rosa Torres', 'No license', 'Told why', '', 1), ('Kyle Park', 'Call Fri 9 AM', 'Call booked', 'g', 2), ('Ana Lopez', 'Kept for spring', 'On file', 'o', 3)]
    lst = ''.join('<div class="xhy-ap%s">%s<div><b>%s</b><span>%s</span></div>%s</div>' % (' xhy-sel' if k == 0 else '', aw_av(n, k), n, x, '<em class="cxa-ch %s xhy-st%d">%s</em>' % (c, k, t)) for n, x, t, c, k in apps)
    msgs = [('o', 'Thanks for applying, Dan. A few quick questions.'), ('o', 'How many years doing this kind of work?'), ('i', 'Six years.'), ('o', 'Do you have a valid driver&rsquo;s license?'), ('i', 'Yes'), ('o', 'Can you do a short call Thursday at 4 PM?'), ('i', 'Works for me')]
    th = ''.join('<p class="xhy-m xhy-%s xhy-m%d">%s</p>' % (w, k, t) for k, (w, t) in enumerate(msgs))
    card = ('<div class="xhy-sc"><p class="xcq-lb">Scorecard</p>%s<div class="xhy-bk"><b>Call booked</b><span>Thu 4:00 PM &middot; 15 min &middot; on your calendar</span></div></div>'
            % ''.join('<p class="xhy-ck xhy-c%d"><i></i>%s</p>' % (k, t) for k, t in enumerate(['Experience, 2+ years', 'Driver&rsquo;s license', 'Available weekdays'])))
    body = '<div class="xhy-hg"><div class="xhy-ls"><p class="xcq-lb">Installer &middot; 7 applicants</p>%s</div><div class="xhy-th"><div class="xhy-thh">%s<b>Dan Miller</b><span>Text</span></div>%s</div>%s</div>' % (lst, aw_av('Dan Miller', 0), th, card)
    inner = aw('Hiring', 'Hiring <span>/</span> <b>Installer</b>', body, aw_chip('Screening on', 'g') + aw_btn('Edit questions'), frame='win')
    steps = [['wait', 600]] + sum([[['add', '.xhy-m%d' % k, 'xhy-on', 650 if w == 'o' else 350]] + ([['add', '.xhy-c%d' % {2: 0, 4: 1, 6: 2}[k], 'xhy-on', 300]] if k in (2, 4, 6) else []) for k, (w, t) in enumerate(msgs)], []) + \
            [['add', '.xhy-bk', 'xhy-on', 0], ['text', '.xhy-st0', 'Call booked', 0], ['add', '.xhy-st0', 'g', 3800]]
    return ak_play(inner, steps, cls='xhy-pl')
def _xhy_stat():
    def dots(n, c):
        return '<div class="xhy-dg">%s</div>' % ''.join('<i class="%s"></i>' % (c if k < n else '') for k in range(100))
    cells = ''.join('<div class="xhy-sc2">%s<b class="%s">%d%%</b><p>%s</p></div>' % (dots(n, c), c, n, t) for n, c, t in
                    [(48, 'r', 'won&rsquo;t apply to a company again after being ghosted'), (42, 'o', 'trust the company less after it'), (37, 'b', 'tell other people about it')])
    return ('<section class="xhy-st"><div class="w xhy-sti"><div class="xhy-sth">%s<p class="xwz-src">LiveCareer survey of U.S. workers on hiring ghosting. '
            '<a href="https://www.livecareer.com/resources/careers/ghosting-consequences" rel="nofollow noopener" target="_blank">Source</a></p></div><div class="xhy-sg xjz-anim">%s</div></div></section>'
            % (ak_h('Leave an applicant hanging and the whole town hears.', 'In a small market, the next good hire is their friend.'), cells))
def _xhy_funnel():
    st = [('Applied', 47, 'Sent to all 47, within a minute', 'Thanks for applying. A few quick questions about the job.'),
          ('Answered', 31, 'Sent to 16, after two reminders', 'Still interested? Three quick questions and you are in the running.'),
          ('Fit your bar', 9, 'Sent to 22, the same day', 'Thanks for your time. We need a license for this one, so we will not move ahead. Good luck out there.'),
          ('Call booked', 6, 'Sent to 3, kept on file', 'Strong fit, nothing open this month. Can we reach out in spring?'),
          ('Hired', 2, 'Sent to 4, after their call', 'Thanks for coming in. We went with someone else this time and kept your details.')]
    beats = [('Forty-seven applied.', 'Every one of them got your questions by text within a minute, day or night.'),
             ('Thirty-one answered.', 'The rest got two friendly reminders. Sixteen never replied, which tells you something too.'),
             ('Nine fit your bar.', 'Twenty-two were missing something you need. Each was told why the same day, so nobody sits waiting.'),
             ('Six calls booked.', 'The strongest picked a time on your calendar. Three good people you could not use yet were kept for spring.'),
             ('Two hired.', 'Everyone else heard the outcome. You spent your time on six conversations, not forty-seven.')]
    steps = ''.join('<span class="xhy-tb%s"><b>%d</b><span>%s</span><em></em></span>' % (' xhy-act' if k == 0 else '', n, t) for k, (t, n, _, _) in enumerate(st))
    dots = ''.join('<i style="--j:%d"></i>' % j for j in range(47))
    data = '|'.join('%d~%s~%s' % (n, h, m) for _, n, h, m in st)
    vis = ('<div class="xhy-pw" data-st="%s"><div class="xhy-pbar"><i></i><i></i><i></i><span>XMKX Hiring / Installer / <b>Pipeline</b></span></div>'
           '<div class="xhy-tbs">%s</div><div class="xhy-dots"><div class="xhy-dg">%s</div>'
           '<p class="xhy-lg"><span><i class="a"></i><b class="xhy-in">47</b> still in</span><span><i class="b"></i><b class="xhy-out">0</b> heard back</span></p></div>'
           '<div class="xhy-th"><p class="xhy-mh"></p><p class="xhy-bub"></p></div><p class="xhy-ex">Example business, sample data</p></div>' % (data, steps, dots)).replace('XMKX', _MK)
    js = r"""<script>(function(){var W=document.querySelector('.xhy-pw'),SEC=W&&W.closest('.ak-so');if(!SEC)return;var S=W.getAttribute('data-st').split('|').map(function(x){x=x.split('~');return{n:+x[0],h:x[1],m:x[2]}});
var T=[].slice.call(W.querySelectorAll('.xhy-tb')),D=[].slice.call(W.querySelectorAll('.xhy-dg i')),H=W.querySelector('.xhy-mh'),B=W.querySelector('.xhy-bub'),I=W.querySelector('.xhy-in'),O=W.querySelector('.xhy-out');
var R=matchMedia('(prefers-reduced-motion: reduce)').matches,k=-1,ty=null;
function go(i){if(i==k)return;k=i;var n=S[i].n;T.forEach(function(t,j){t.classList.toggle('xhy-act',j==i);t.classList.toggle('xhy-done',j<i)});
D.forEach(function(d,j){d.className=j<n?(i==4?'w':''):'o'});I.textContent=n;O.textContent=47-n;H.textContent=S[i].h;
clearTimeout(ty);B.classList.remove('xhy-go');void B.offsetWidth;B.classList.add('xhy-go');if(R){B.textContent=S[i].m}else{var c=0,s=S[i].m;B.textContent='';(function t(){B.textContent=s.slice(0,++c);if(c<s.length)ty=setTimeout(t,14)})()}}
function f(){var a=0;for(var j=0;j<5;j++)if(SEC.classList.contains('sk'+j))a=j;go(a)}
new MutationObserver(f).observe(SEC,{attributes:true,attributeFilter:['class']});f()})()</script>"""
    return ak_story('Forty-seven applied. You talked to six.', 'Every person heard back.', beats, vis, cls='xhy-sto') + js
def _xhy_board():
    return ('<section class="xhy-bb"><div class="w xhy-bbi"><div class="xhy-bbh">%s</div><div class="xhy-bbw">%s</div></div></section>'
            % (ak_h('Nobody sits in a pile.', 'Everyone hears back, the same day.', cls='c'), _xhr_board()))
def _xhy_reply():
    def track(cls, arcs, label, sub):
        days = ''.join('<span>%s</span>' % d for d in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])
        a = ''
        for x0, w in arcs:
            x1 = x0 + w
            a += '<path d="M%.1f,60 C%.1f,%d %.1f,%d %.1f,60"/><circle class="s" cx="%.1f" cy="60" r="4"/><circle class="e" cx="%.1f" cy="60" r="4"/>' % (x0, x0, 60 - min(48, w * .5 + 6), x1, 60 - min(48, w * .5 + 6), x1, x0, x1)
        return '<div class="xhy-tr %s"><p><b>%s</b><span>%s</span></p><div><svg viewBox="0 0 700 70" preserveAspectRatio="none"><line x1="0" x2="700" y1="60" y2="60"/>%s</svg><div class="xhy-days">%s</div></div></div>' % (cls, label, sub, a, days)
    before = track('xhy-old', [(30, 260), (140, 330), (310, 300), (420, 250)], 'Before', 'Replied in 3 to 5 days, if at all')
    after = track('xhy-new', [(30, 14), (140, 14), (210, 14), (310, 14), (380, 14), (440, 14), (520, 14), (600, 14)], 'With screening', 'Replied in minutes, every time')
    return ('<section class="xwz-dt xhy-rp"><div class="w xwz-dti"><p class="xcx-se">Your reply used to take a week. <span>Now it takes four minutes.</span></p><div class="xhy-tw">%s%s'
            '<p class="xhy-lg"><i class="s"></i>Applied <i class="e"></i>Heard back &nbsp;&middot;&nbsp; Example business, sample data</p></div></div></section>' % (before, after))
def _xhy_settings():
    qs = [('How many years doing this kind of work?', 'At least 2', True), ('Do you have a valid driver&rsquo;s license?', 'Must be yes', True), ('Which days can you work?', 'Weekdays', False), ('When could you start?', 'Any', False)]
    rows = ''.join('<div class="xhy-q"><i class="xhy-gr"></i><div><b>%s</b><span>Fit if: %s</span></div><em class="xhy-tg%s"><i></i>Required</em></div>' % (q, f, ' on' if r else '') for q, f, r in qs)
    new = '<div class="xhy-q xhy-nq"><i class="xhy-gr"></i><div><b class="xhy-nt"></b><span class="xhy-nf">Fit if: yes</span></div><em class="xhy-tg xhy-nt2"><i></i>Required</em></div>'
    side = ('<div class="xhy-pv"><p class="xcq-lb">What applicants get</p><p class="xhy-m xhy-o xhy-on">Thanks for applying. A few quick questions.</p><p class="xhy-m xhy-o xhy-on">How many years doing this kind of work?</p>'
            '<p class="xcq-lb" style="margin-top:14px">If they do not fit</p><p class="xhy-m xhy-o xhy-on">Thanks for your time. We need someone with a license for this one, so we will not move ahead. Good luck out there.</p></div>')
    body = '<div class="xhy-sb"><div class="xhy-ql"><p class="xcq-lb">Screening questions &middot; Installer</p>%s%s<u class="cxa-bt xhy-add">+ Add a question</u></div>%s</div>' % (rows, new, side)
    win = aw('Hiring', 'Hiring <span>/</span> Installer <span>/</span> <b>Questions</b>', body, aw_btn('Preview as applicant') + aw_btn('Save', True), frame='win')
    steps = [['wait', 900], ['move', '.xhy-add', 800], ['click', '.xhy-add'], ['add', '.xhy-nq', 'xhy-on', 400], ['type', '.xhy-nt', 'Do you have your own tools?', 40],
             ['move', '.xhy-nt2', 700], ['click', '.xhy-nt2'], ['add', '.xhy-nt2', 'on', 600], ['move', '.cxa-bt.p', 700], ['click', '.cxa-bt.p'], ['text', '.cxa-bt.p', 'Saved', 3600]]
    return ('<section class="xhy-set"><div class="w xwz-pki"><div class="xwz-pkh">%s<p class="xcx-nt">Example business, sample data</p></div>%s</div></section>'
            % (ak_h('Your questions. Your bar.', 'Set once, changed any time, and the polite no is written in your words.', cls='c'), ak_play(win, steps, cls='xhy-spl')))
_XHY_Q = [('Where do applicants come from?', 'Wherever you post now: your site, job boards, or a sign on the truck with a number to text.'),
          ('Who decides who gets a call?', 'You set the questions and what counts as a fit. You can check every applicant before anyone is told no.'),
          ('What do people who don&rsquo;t fit hear?', 'A short, polite message in your voice. You approve the wording once.'),
          ('Does it do the interview?', 'No. It books the call. You do the talking.')]
def _xhy_faq():
    cells = ''.join('<div class="xhy-fc"><h3>%s</h3><p>%s</p></div>' % q for q in _XHY_Q)
    return '<section class="xhy-fq"><div class="w xhy-fqi"><h2>Questions.</h2><div class="xhy-fg">%s</div></div></section>' % cells
HIRING = (ak_hero_center('Hiring', 'Applicants get asked.<br>Good ones get a call.', 'Every applicant is asked your questions by text. The ones who fit are booked for a call with you. Everyone else gets a straight answer, the same day.', below=_xhy_hero(), cls='xhy-h')
          + _xhy_stat() + _xhy_funnel() + _xhy_board() + _xhy_reply() + _xhy_settings() + _xhy_faq()
          + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.35});document.querySelectorAll(".xjz-anim").forEach(function(e){io.observe(e)})})();</script>'
          + CL + ak_js())
