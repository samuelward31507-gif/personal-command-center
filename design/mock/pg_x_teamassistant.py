# Team assistant, built to the homepage standard. Prefix xta-.
# Hero: a crew question by text is answered from the owner's playbook, with the page it came from; one it cannot answer goes to the owner.
# Then: where the week goes (McKinsey), a normal Tuesday of interruptions, binder to answer (split scroll), the serif beat with a hub,
# a new hire's first week, who sees what, what changes, searchable questions.
import re
AKNEW.add('team-assistant')

_XTA_DOCS = [('doc', 'Price book 2026', '48 pages'), ('tool', 'How we do the work', 'Procedures, 31 pages'), ('check', 'Warranty terms', '4 pages'),
             ('truck', 'Suppliers and materials', 'Spreadsheet'), ('star', 'Past jobs', '412 jobs'), ('msg', 'Your answers', 'Added as you reply')]

def _xta_hero():
    qs = [('Mike Torres', 'Customer wants to add work on site. How do I price it?', 'xta-new'), ('Jose Ruiz', 'Warranty on the job from last spring?', ''),
          ('Kayla Ng', 'Which supplier for the materials on job 214?', ''), ('Dev Patel', 'Do we move furniture or does the customer?', '')]
    lst = ''.join('<div class="xta-qr %s">%s<div><b>%s</b><span>%s</span></div><em class="xta-qs">%s</em></div>' % (c, aw_av(n, k), n, t, 'Now' if c else 'Answered') for k, (n, t, c) in enumerate(qs))
    thread = ('<div class="xta-th"><p class="xta-who">%s<b>Mike Torres</b><span>Texting from job 221</span></p>'
              '<p class="xta-m i xta-m1">Customer wants to add work on site. How do I price it?</p>'
              '<p class="xta-ty"><i></i><i></i><i></i></p>'
              '<div class="xta-m o xta-m2"><span class="xta-t1"></span><u class="xta-src">%s Price book 2026 &middot; page 12, Changes on site</u></div>'
              '<p class="xta-m i xta-m3">Can we do it in a different colour than the main job?</p>'
              '<div class="xta-m o xta-m4">Not in your playbook. I have asked Sam and will text you his answer.</div>'
              '<p class="xta-esc">%s Sent to Sam &middot; waiting</p></div>' % (aw_av('Mike Torres', 0), ak_ic('doc', ''), ak_ic('bell', '')))
    docs = ''.join('<div class="xta-dc d%d">%s<div><b>%s</b><span>%s</span></div></div>' % (k, ak_ic(ic, ''), t, x) for k, (ic, t, x) in enumerate(_XTA_DOCS[:5]))
    side = ('<div class="xta-sd"><p class="xcq-lb">Your playbook</p>%s<div class="xta-nd"><p class="xcq-lb">Needs you</p><p class="xta-ndn"><b class="xta-cnt">0</b><span>waiting</span></p></div></div>' % docs)
    body = '<div class="xta-hg"><div class="xta-l"><p class="xcq-lb">Crew questions today</p>%s</div><div class="xta-c">%s</div>%s</div>' % (lst, thread, side)
    inner = aw('Inbox', 'Inbox <span>/</span> <b>Crew questions</b>', body, aw_chip('Answering on', 'p') + aw_btn('Playbook'), frame='win')
    steps = [['wait', 700], ['add', '.xta-m1', 'xta-on', 500], ['add', '.xta-ty', 'xta-on', 900], ['add', '.d0', 'xta-hit', 700], ['rm', '.xta-ty', 'xta-on', 0], ['add', '.xta-m2', 'xta-on', 100],
             ['type', '.xta-t1', 'Write it as a change on site. Use the add-on rate on page 12, get the customer to sign the change before you start, and photo it for the job record.', 14],
             ['add', '.xta-src', 'xta-on', 600], ['text', '.xta-new .xta-qs', 'Answered', 1400], ['rm', '.d0', 'xta-hit', 0],
             ['add', '.xta-m3', 'xta-on', 900], ['add', '.xta-ty', 'xta-on', 1100], ['rm', '.xta-ty', 'xta-on', 0], ['add', '.xta-m4', 'xta-on', 500],
             ['add', '.xta-esc', 'xta-on', 0], ['text', '.xta-cnt', '1', 0], ['add', '.xta-nd', 'xta-on', 4200]]
    return ak_play(inner, steps, cls='xta-pl')

def _xta_week():
    segs = [(39, 'Doing the job itself', 'a'), (28, 'Email', 'b'), (19, 'Looking for information, or someone who knows', 'c'), (14, 'Talking it through with colleagues', 'd')]
    bar = ''.join('<i class="xta-sg %s" style="--w:%d%%;--d:%dms"><span>%d%%</span></i>' % (c, w, k * 180, w) for k, (w, _t, c) in enumerate(segs))
    key = ''.join('<p class="xta-ky %s"><i></i><b>%d%%</b>%s</p>' % (c, w, t) for w, t, c in segs)
    return ('<section class="xta-wk"><div class="w xta-wki"><div class="xta-wkh">%s</div><div class="xta-wkb xjz-anim"><p class="xta-wkc">An office worker&rsquo;s week</p><div class="xta-bar">%s</div><div class="xta-kys">%s</div></div>'
            '<div class="xta-wkf"><p class="xta-cut"><b>Up to 35%% less</b> time spent searching, once the answers are written down where people can look them up.</p>'
            '<p class="xcx-src">McKinsey Global Institute, The social economy, 2012, based on IDC estimates for office workers. '
            '<a href="https://www.mckinsey.com/industries/technology-media-and-telecommunications/our-insights/the-social-economy" rel="nofollow noopener" target="_blank">Read it</a></p></div></div></section>'
            % (ak_h('Nearly a fifth of the week goes to finding things out.', 'On a crew, the person they find is you.', cls='c'), bar, key))

def _xta_day():
    # a working day, 7 AM to 5 PM; every dot is a crew question. With the assistant, most turn grey (answered) and only a few still reach you
    qs = [(7.3, 'Lockbox code for the Elm job?', 1), (7.6, 'Which form for the start?', 1), (8.1, 'Warranty on last spring&rsquo;s job?', 1), (8.7, 'Customer asking about a discount', 0),
          (9.2, 'Supplier for job 214?', 1), (9.8, 'How long does it cure?', 1), (10.4, 'Can we start a day early?', 0), (11.0, 'Do we move furniture?', 1),
          (11.7, 'Add-on rate for changes?', 1), (12.5, 'Where are the spare parts?', 1), (13.3, 'Customer wants a different colour', 0), (14.0, 'Clean-up checklist?', 1),
          (14.9, 'What do we leave with them?', 1), (15.8, 'Who signs off the job?', 1)]
    hrs = ''.join('<span style="left:%.2f%%">%s</span>' % ((h - 7) * 10, l) for h, l in [(7, '7 AM'), (9, '9'), (11, '11'), (13, '1 PM'), (15, '3'), (17, '5 PM')])
    dots = ''.join('<i class="xta-dq %s" style="left:%.2f%%;--d:%dms" title="%s"><u>%s</u></i>' % ('a' if auto else 'y', (h - 7) * 10, k * 90, t, t) for k, (h, t, auto) in enumerate(qs))
    fmt = lambda h: '%d:%02d %s' % ((int(h) - 1) % 12 + 1, round((h % 1) * 60), 'AM' if h < 12 else 'PM')
    need = ''.join('<p class="xta-qy"><em>%s</em>%s</p>' % (fmt(h), t) for h, t, a in qs if not a)
    auto = ''.join('<span style="--d:%dms">%s</span>' % (k * 70, t) for k, (h, t, a) in enumerate([q for q in qs if q[2]]))
    return ('<section class="xta-dk"><div class="xcx-fl t"></div><div class="w xta-dki"><div class="xta-dkh"><p class="ak-dk">A normal Tuesday</p><h2>Fourteen questions.<br>Three needed you.</h2>'
            '<p class="xwz-dks">Every dot is the crew asking something. Most were answered from your playbook without reaching you. Example business, sample data.</p></div>'
            '<div class="xta-dy xjz-anim"><div class="xta-dl"><p class="xta-dlh"><span>To you</span><b class="xta-cd" data-from="14" data-to="3">14</b></p></div>'
            '<div class="xta-tr"><div class="xta-ln"></div>%s<div class="xta-hr">%s</div></div>'
            '<p class="xta-lg"><span><i class="y"></i>Needed you</span><span><i class="a"></i>Answered from the playbook</span></p>'
            '<div class="xta-qx xjz-anim"><div><p class="xta-qh"><b>3</b>needed you</p>%s</div><div><p class="xta-qh"><b>11</b>answered from your playbook</p><div class="xta-qa">%s</div></div></div>'
            '</div></div><div class="xcx-fl b"></div></section>' % (dots, hrs, need, auto))

_XTA_TRY = [('How do I price work added on site?', 'Use the add-on rate on page 12, and get the customer to sign the change before you start.', 'Price book 2026', 'page 12, Changes on site', 'Use the add-on rate. Customer signs the change before work starts.', 'ok'),
            ('What&rsquo;s the warranty on last spring&rsquo;s job?', 'Two years on workmanship from the finish date. Job 187 finished May 14, so it runs to May 2028.', 'Warranty terms', 'page 1, Workmanship', 'Workmanship is covered for two years from the date the job is finished.', 'ok'),
            ('How long before the customer can use it?', 'A day before light use and three days before full use. Tell the customer before you leave.', 'How we do the work', 'page 9, Before you leave', 'Light use after 24 hours. Full use after 72 hours. Tell the customer.', 'ok'),
            ('Which supplier for job 214?', 'The main supplier on your materials sheet, on the business account. Order by 3 PM for next-morning pickup.', 'Suppliers and materials', 'row 14', 'Main supplier, business account. Order by 3 PM, pick up next morning.', 'ok'),
            ('Can we give them a 10% discount?', 'Not in your playbook. I have sent the question to Sam and will text you his answer.', '', '', '', 'esc')]

def _xta_try():
    qs = ''.join('<button type="button" class="xta-tq%s" data-k="%d"><span>%s</span><i></i></button>' % (' on' if k == 0 else '', k, q) for k, (q, *_r) in enumerate(_XTA_TRY))
    panes = ''
    for k, (q, a, doc, where, line, kind) in enumerate(_XTA_TRY):
        if kind == 'ok':
            src = ('<div class="xta-tdoc"><div class="xta-tdh">%s<div><b>%s</b><span>%s</span></div></div><p class="xta-tl s"></p><p class="xta-thl">%s</p><p class="xta-tl"></p><p class="xta-tl s2"></p></div>' % (ak_ic('doc', ''), doc, where, line))
        else:
            src = ('<div class="xta-tdoc esc"><div class="xta-tdh">%s<div><b>Not in your playbook</b><span>Sent to Sam by text</span></div></div><p class="xta-tesc">When Sam answers, his answer goes back to the crew and is saved under Your answers, so this never reaches him twice.</p></div>' % ak_ic('bell', ''))
        panes += ('<div class="xta-tp%s" data-k="%d"><p class="xta-tqb">%s</p><p class="xta-tab">%s</p><p class="xcq-lb">%s</p>%s</div>' % (' on' if k == 0 else '', k, q, a, 'Where it came from' if kind == 'ok' else 'What happens', src))
    js = ('<script>(function(){var W=document.querySelector(".xta-try");if(!W)return;var B=[].slice.call(W.querySelectorAll(".xta-tq")),P=[].slice.call(W.querySelectorAll(".xta-tp")),k=0,live=true,t;'
          'function go(i){k=i;B.forEach(function(b,j){b.classList.toggle("on",j==i)});P.forEach(function(p,j){p.classList.toggle("on",j==i)})}'
          'B.forEach(function(b,j){b.addEventListener("click",function(){live=false;W.classList.remove("xta-auto");go(j)})});'
          'new IntersectionObserver(function(e){clearInterval(t);if(e[0].isIntersecting&&live&&!matchMedia("(prefers-reduced-motion: reduce)").matches){W.classList.add("xta-auto");t=setInterval(function(){if(live)go((k+1)%B.length)},5200)}},{threshold:.4}).observe(W)})()</script>')
    return ('<section class="xta-tr2"><div class="w xta-tri"><div class="xta-trh">%s</div><div class="xta-try"><div class="xta-tqs"><p class="xcq-lb">Questions from the crew</p>%s</div><div class="xta-tps">%s</div></div>'
            '<p class="xta-trn">Example business, sample data. Pick any question.</p></div></section>%s'
            % (ak_h('Ask it what the crew asks you.', 'Every answer shows where it came from.', cls='c'), qs, panes, js))

def _xta_start():
    d1 = '<svg viewBox="0 0 160 100"><rect x="40" y="22" width="60" height="70" rx="5"/><rect x="50" y="14" width="60" height="70" rx="5"/><rect x="60" y="6" width="60" height="70" rx="5" class="f"/><path d="M70 24h40M70 34h40M70 44h28"/></svg>'
    d2 = '<svg viewBox="0 0 160 100"><path d="M20 84h120"/>%s<rect x="98" y="40" width="34" height="44" rx="4" class="v"/></svg>' % ''.join('<rect x="%d" y="%d" width="14" height="%d" rx="2"/>' % (26 + k * 18, 84 - h, h) for k, h in enumerate([50, 62, 44, 56]))
    d3 = '<svg viewBox="0 0 160 100"><rect x="18" y="16" width="86" height="30" rx="12" class="b"/><rect x="56" y="54" width="86" height="34" rx="12"/><path d="M30 31h56M68 66h60M68 76h40"/></svg>'
    steps = [(d1, 'Hand over what you have.', 'Price sheets, specs, procedures, warranty terms, past jobs. Photos of binder pages are fine.'),
             (d2, 'We build your playbook.', 'Sorted, checked against your own questions, and set up with who can see what.'),
             (d3, 'The crew starts texting.', 'You answer the few it sends you. Each answer is kept, so the same question never reaches you twice.')]
    cols = ''.join('<div class="xta-sc2"><div class="xta-sd2">%s</div><p class="xta-sn">%d</p><b>%s</b><p>%s</p></div>' % (d, k + 1, t, x) for k, (d, t, x) in enumerate(steps))
    return ('<section class="xta-gs"><div class="w xta-gsi"><div class="xta-gsh">%s</div><div class="xta-gsg">%s</div>'
            '<div class="xta-gsc"><p><span>Before</span>Every question comes to you. New hires guess. The procedures sit in a binder.</p><p><span>After</span>Most questions are answered first. New hires ask. The procedures answer back.</p></div></div></section>'
            % (ak_h('Getting started.', 'Three steps, and most of the work is ours.'), cols))

def _xta_story_vis():
    shelf = ''.join('<div class="xta-bk b%d">%s<b>%s</b><span>%s</span></div>' % (k, ak_ic(ic, ''), t, x) for k, (ic, t, x) in enumerate(_XTA_DOCS))
    page = ('<div class="xta-pg"><p class="xta-pgh">Price book 2026 &middot; page 12</p><p class="xta-pgt">Changes on site</p>'
            '<p class="xta-pl1"></p><p class="xta-pl2 xta-hl">Use the add-on rate. Customer signs the change before work starts.</p><p class="xta-pl1 s"></p><p class="xta-pl1"></p></div>')
    chat = ('<div class="xta-sc"><p class="xta-m i k1">Customer wants to add work on site. How do I price it?</p>'
            '<div class="xta-m o k3">Use the add-on rate on page 12 and get the change signed first.<u class="xta-src xta-on">%s Price book &middot; page 12</u></div>'
            '<p class="xta-m i k4">Can we do it in a different colour?</p><div class="xta-m o k4b">Not in your playbook. Asking Sam.</div>'
            '<p class="xta-own k5">%s Sam answered. Saved to Your answers.</p></div>' % (ak_ic('doc', ''), ak_ic('check', '')))
    return '<div class="xta-sv"><div class="xta-shf">%s</div><div class="xta-sr">%s%s</div><p class="xta-ex">Example business, sample data</p></div>' % (shelf, page, chat)

def _xta_hub():
    crew = [(60, 50), (300, 34), (520, 60), (560, 220), (330, 260), (70, 230)]
    lines = ''.join('<path class="xta-hl1" d="M%d %d L310 150"/>' % c for c in crew)
    nodes = ''.join('<g class="xta-cr"><circle cx="%d" cy="%d" r="15"/><text x="%d" y="%d">%s</text></g>' % (x, y, x, y + 4, t) for (x, y), t in zip(crew, ['MT', 'JR', 'KN', 'DP', 'AL', 'BH']))
    return ('<svg class="xta-hub xjz-anim" viewBox="0 0 620 300"><g class="xta-hlines">%s</g>%s'
            '<g class="xta-ctr"><rect class="xta-cbg" x="250" y="122" width="120" height="56" rx="12"/><text class="t1" x="310" y="155">You</text><text class="t2" x="310" y="148">Your</text><text class="t2" x="310" y="166">playbook</text></g>'
            '<g class="xta-side"><path class="xta-hl2" d="M370 150 C 430 150, 440 150, 470 150"/><circle cx="492" cy="150" r="22"/><text x="492" y="155">You</text></g></svg>' % (lines, nodes))

def _xta_serif():
    return ('<section class="xta-dt"><div class="w xta-dti"><p class="xcx-se">You are the only person who knows how everything is done. <span>That does not scale.</span></p>'
            '<div class="xta-hw">%s<div class="xta-hcap"><p class="a"><b>Today.</b> Every question runs through you, so nothing moves while you are busy.</p>'
            '<p class="b"><b>With your playbook.</b> The crew asks it first. Only what it cannot answer reaches you.</p></div></div></div></section>' % _xta_hub())

def _xta_newhire():
    days = [('Mon', 9, 2), ('Tue', 7, 1), ('Wed', 6, 1), ('Thu', 4, 0), ('Fri', 3, 0)]
    cols = ''.join('<div class="xta-nd2" style="--d:%dms"><b>%s</b><div class="xta-ndc">%s%s</div><span>%d asked</span></div>' % (
        k * 140, d, ''.join('<i class="a"></i>' for _ in range(n - y)), ''.join('<i class="y"></i>' for _ in range(y)), n) for k, (d, n, y) in enumerate(days))
    asks = ''.join('<p class="xta-nq">%s<span>%s</span></p>' % (ak_ic(ic, ''), t) for ic, t in [('tool', 'How do we prep the site before we start?'), ('check', 'What goes on the finish checklist?'), ('truck', 'Where do we pick up materials?')])
    card = ('<div class="xta-nhw"><div class="xta-nhh">%s<div><b>Kayla Ng</b><span>Started Monday</span></div>%s</div><p class="xcq-lb">First week</p><div class="xta-nds xjz-anim">%s</div>'
            '<p class="xta-nlg"><span><i class="a"></i>Answered from the playbook</span><span><i class="y"></i>Went to you</span></p><p class="xcq-lb">Asked on day one</p>%s<p class="xta-ex2">Example business, sample data</p></div>'
            % (aw_av('Kayla Ng', 2), aw_chip('Crew', 'b'), cols, asks))
    return ('<section class="xta-nh"><div class="w xta-nhi"><div class="xta-nht">%s<div class="xta-nhp">%s</div></div>%s</div></section>'
            % (ak_h('New hires get up to speed.', 'Without you standing beside them.'),
               ''.join('<p><b>%s</b>%s</p>' % x for x in [('They ask the playbook first.', ' Most first-week questions are already written down somewhere.'), ('Questions drop as they learn.', ' Nine on Monday, three by Friday.'), ('You still hear the hard ones.', ' Anything new comes to you, and your answer is kept for next time.')]),
               card))

def _xta_access():
    roles = [('Crew', 'Procedures, warranty, suppliers'), ('Office', 'Everything, including prices'), ('New hires', 'Procedures and checklists')]
    rows = ''.join('<div class="xta-ar%s"><b>%s</b><span>%s</span></div>' % (' xta-sel' if k == 0 else '', r, t) for k, (r, t) in enumerate(roles))
    tg = lambda cls, t, s, on: '<div class="xta-tg %s"><div><b>%s</b><span>%s</span></div><i class="xta-sw%s"></i></div>' % (cls, t, s, ' on' if on else '')
    left = ('<div class="xta-ac"><p class="xcq-lb">Who can ask</p>%s</div>' % rows)
    mid = ('<div class="xta-am"><p class="xcq-lb">What Crew can see</p>%s%s%s%s%s<p class="xcq-lb">When it does not know</p>%s</div>'
           % (tg('t0', 'How we do the work', 'Procedures, 31 pages', True), tg('t1', 'Warranty terms', '4 pages', True), tg('t2', 'Suppliers and materials', 'Spreadsheet', True),
              tg('t3 xta-pr', 'Price book 2026', 'Prices and margins', True), tg('t4', 'Past jobs', '412 jobs', True),
              tg('t5', 'Send the question to Sam', 'By text, with the crew member&rsquo;s name', True)))
    right = ('<div class="xta-ap"><p class="xcq-lb">Preview as Mike, Crew</p><div class="xta-apb"><p class="xta-m i xta-on">What&rsquo;s our margin on this job?</p>'
             '<div class="xta-m o xta-on"><span class="xta-pt">Your margin is in the price book: 38% on this kind of work.</span></div></div><p class="xta-apn">Only answers from what this person can see</p></div>')
    inner = aw('Inbox', 'Inbox <span>/</span> Crew questions <span>/</span> <b>Who sees what</b>', '<div class="xta-ag">%s%s%s</div>' % (left, mid, right), '<u class="cxa-bt p xta-sv2">Save</u>', frame='win')
    steps = [['wait', 1000], ['move', '.xta-pr .xta-sw', 800], ['click', '.xta-pr .xta-sw'], ['rm', '.xta-pr .xta-sw', 'on', 500],
             ['type', '.xta-pt', 'Prices are not shared with Crew. I have sent your question to Sam.', 16], ['move', '.xta-sv2', 800], ['click', '.xta-sv2'], ['text', '.xta-sv2', 'Saved', 3600]]
    return ('<section class="xta-ru"><div class="w xta-rui"><div class="xta-ruh">%s</div>%s<div class="xta-rup">%s</div></div></section>'
            % (ak_h('You decide who sees what.', 'Prices for the office, procedures for the crew.', cls='c'), ak_play(inner, steps, cls='xta-rpl'),
               ''.join('<p><b>%s</b>%s</p>' % x for x in [('Answers only from your documents.', ' It does not make up company policy.'), ('Whoever you add.', ' Each person only gets answers from what they are allowed to see.'), ('It says when it does not know.', ' And sends the question to you.')])))

def _xta_change():
    rows = [('Every question comes to you.', 'Most get answered first.'), ('New hires guess.', 'New hires ask.'), ('The procedures sit in a binder.', 'The procedures answer back.'), ('Work stops when you cannot be reached.', 'The crew keeps going.')]
    body = ''.join('<div class="xrz-chr" style="--d:%dms"><p class="b">%s</p><i></i><p class="a">%s</p></div>' % (k * 120, a, b) for k, (a, b) in enumerate(rows))
    return ('<section class="xrz-cm"><div class="w xrz-cmi"><div class="xrz-cmh">%s<p class="xrz-cmd xta-cmd">What you do: hand over what you have, such as price sheets, specs, procedures, warranty terms, even photos of binder pages. '
            'Then answer the few questions it sends you. Each answer is kept, so the same question never reaches you twice.</p></div>'
            '<div class="xrz-cmt xjz-anim"><div class="xrz-chr h"><p class="b">Before</p><i></i><p class="a xta-ah">With your playbook</p></div>%s</div></div></section>'
            % (ak_h('What changes.', 'And what you do.'), body))

_XTA_Q = [('Where does it get the answers?', 'Only from what you give it: your price book, specs, procedures, warranty terms, supplier lists and past jobs. It does not make up company policy.'),
          ('What if it does not know?', 'It says so, and sends the question to you by text. Your answer goes back to the crew member and is kept for next time.'),
          ('How does the crew ask?', 'By text, in plain words, from wherever they are. No new app to learn.'),
          ('Who can use it?', 'Whoever you add. You choose what each person can see, so prices can stay with the office.'),
          ('Does it show where the answer came from?', 'Yes. Every answer names the document and the page, so anyone can check it.'),
          ('What if my documents are out of date?', 'Send the new version and it answers from that one. Until then, it answers from what it has and shows the source.'),
          ('What do I need to hand over?', 'Whatever you already have. PDFs, spreadsheets, photos of binder pages and old texts where you explained something all work.'),
          ('Who else can see my documents?', 'Only the people you add, and only the parts you allow. They are shared only with the services that run it and never sold. More on the <a href="/data">Your data</a> page.'),
          ('Is this part of a package?', 'No. There are no packages. We build what your audit calls for and nothing else.')]

def _xta_faq():
    items = ''.join('<div class="xta-fq" data-q="%s"><b>%s</b><p>%s</p></div>' % (re.sub(r'<[^>]+>', '', q + ' ' + a).lower().replace('"', ''), q, a) for q, a in _XTA_Q)
    js = ('<script>(function(){var i=document.querySelector(".xta-fi"),Q=[].slice.call(document.querySelectorAll(".xta-fq")),e=document.querySelector(".xta-fe");if(!i)return;'
          'i.addEventListener("input",function(){var v=i.value.toLowerCase().trim(),n=0;Q.forEach(function(q){var s=!v||q.getAttribute("data-q").indexOf(v)>-1;q.hidden=!s;if(s)n++});e.hidden=n>0})})()</script>')
    return ('<section class="xta-fqs"><div class="w xta-fqi"><div class="xta-fqh"><h2 class="ak-t">Questions.</h2><p>Search them, the same way your crew would.</p>'
            '<label class="xta-fs">%s<input class="xta-fi" type="search" placeholder="Try &ldquo;prices&rdquo; or &ldquo;new hire&rdquo;" aria-label="Search the questions"></label>'
            '<button type="button" class="btn" onclick="window.cinderChatOpen&amp;&amp;window.cinderChatOpen()">Ask the assistant</button></div>'
            '<div class="xta-fl">%s<p class="xta-fe" hidden>Nothing here on that. Ask the assistant, or ask Sam on the free audit call.</p></div></div></section>%s' % (ak_ic('search', ''), items, js))

TEAM_ASSISTANT = (ak_hero_center('Team assistant', 'Your crew asks.<br>Your playbook answers.', 'Your price book, procedures and past jobs become something the crew can text a question to, and get your answer back. When it does not know, it asks you.', below=_xta_hero(), cls='xta-h')
                  + _xta_day() + _xta_week() + _xta_serif() + _xta_try() + _xta_newhire() + _xta_access() + _xta_start() + _xta_faq()
                  + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.35});document.querySelectorAll(".xjz-anim").forEach(function(e){io.observe(e)});'
                  'document.querySelectorAll(".xta-cd").forEach(function(n){var a=+n.dataset.from,b=+n.dataset.to,done=false;new IntersectionObserver(function(e){if(done||!e[0].isIntersecting)return;done=true;var v=a;setTimeout(function s(){v--;n.textContent=v;if(v>b)setTimeout(s,140)},1400)},{threshold:.5}).observe(n)})})();</script>'
                  + CL + ak_js())
