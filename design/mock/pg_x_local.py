# Local search, rebuilt on the kit. Hero: a Google profile gets its week: photos, a post, a question answered, hours fixed. Second moment: twelve weeks side by side. Prefix xlo-.
AKNEW.add('local-search')
def _xlo_hero():
    prof = ('<div class="xlo-pf"><div class="xlo-ph"><b>Cinder Revenue</b><span>Service company &middot; <em class="xlo-op">Open now</em></span><p class="xlo-hr">Hours: <s>Mon&ndash;Fri 8&ndash;5</s><b class="xlo-nh">Mon&ndash;Sat 7&ndash;6</b></p></div>'
            '<div class="xlo-ps"><i class="xlo-p p0"></i><i class="xlo-p p1"></i><i class="xlo-p p2"></i><i class="xlo-p p3 xlo-new"></i><i class="xlo-p p4 xlo-new"></i></div>'
            '<div class="xlo-po ak-h"><em>New this week</em><b>Full install finished in Monument.</b></div>'
            '<div class="xlo-qa"><b>Do you do repairs?</b><p class="xlo-an"></p></div></div>')
    week = ''.join('<div class="xlo-d d%d"><b>%s</b><span>%s</span></div>' % (k, d, t) for k, (d, t) in enumerate([('Mon', 'Photos added'), ('Wed', 'Post published'), ('Fri', 'Question answered'), ('Sat', 'Hours updated')]))
    inner = ak_win('<div class="xlo-hw">%s<div class="xlo-wk"><p>This week</p>%s</div></div>' % (prof, week), who='Local search')
    steps = [['wait', 600], ['add', '.xlo-new', 'on', 300], ['add', '.d0', 'on', 900], ['add', '.xlo-po', 'on', 300], ['add', '.d1', 'on', 900],
             ['type', '.xlo-an', 'Yes. Repairs across Monument and Colorado Springs.', 28], ['add', '.d2', 'on', 900], ['add', '.xlo-hr', 'fx', 300], ['add', '.d3', 'on', 3400]]
    return ak_play(inner, steps, cls='xlo-pl')
def _xlo_weeks():
    def row(name, cls, acts):
        cells = ''.join('<div class="xlo-c w%d">%s</div>' % (k, ''.join('<i class="%s"></i>' % a for a in acts.get(k, ''))) for k in range(12))
        return '<div class="xlo-row %s"><p>%s</p><div class="xlo-cs">%s</div></div>' % (cls, name, cells)
    left = row('Last updated two years ago', 'old', {})
    acts = {k: (['xlo-b1'] if k % 1 == 0 else []) + (['xlo-b2'] if k % 2 == 0 else []) + (['xlo-b3'] if k % 3 == 1 else []) for k in range(12)}
    right = row('Updated every week', 'new', acts)
    head = '<div class="xlo-hd"><span></span><div class="xlo-cs">%s</div></div>' % ''.join('<b>W%d</b>' % (k + 1) for k in range(12))
    leg = '<p class="xlo-lg"><i class="xlo-b1"></i>Post <i class="xlo-b2"></i>Photos <i class="xlo-b3"></i>Question answered</p>'
    steps = [['wait', 600]] + [['add', '.xlo-wks', 'k%d' % k, 260] for k in range(12)] + [['wait', 3200]]
    return ak_play('<div class="xlo-wks">%s%s%s%s<p class="xlo-nt">Example business, sample data</p></div>' % (head, left, right, leg), steps, cls='xlo-wp')
_XLS_BIZ = [('Summit Home Pros', '4.6', '88'), ('Peak Valley Co.', '4.8', '141'), ('Front Range Services', '4.4', '62'), ('Cinder Revenue', '4.9', '212'), ('Pine Ridge Repair', '4.3', '37'), ('Rampart Co.', '4.7', '95')]
def _xls_hero():
    tasks = ''.join('<div class="xlz-tk t%d"><i></i><div><b>%s</b><span>%s</span></div><em>%s</em></div>' % (k, t, x, d) for k, (t, x, d) in enumerate(
        [('Photos added', '3 from this week&rsquo;s jobs', 'Mon'), ('Post published', 'Finished job in Monument', 'Wed'), ('Question answered', '&ldquo;Do you do repairs?&rdquo;', 'Fri'), ('Hours corrected', 'Now open Saturdays', 'Sat')]))
    rows = ''.join('<div class="xlz-mr b%d%s" style="--r:%d"><i class="xlz-pn"></i><div><b>%s</b><span>&#9733; %s &middot; %s reviews</span></div>%s</div>' % (k, ' me' if n == 'Cinder Revenue' else '', k, n, r, c, '<em class="xlz-rk">#4</em>' if n == 'Cinder Revenue' else '') for k, (n, r, c) in enumerate(_XLS_BIZ))
    left = ('<div class="xlz-hl"><p class="xcq-lb">This week on your listing</p>%s<div class="xlz-sc"><span>Listing complete</span><div class="xlz-bar"><i></i></div><b class="xlz-pc">71%%</b></div></div>' % tasks)
    right = ('<div class="xlz-hr"><div class="xlz-q">%s<span>repair service near me</span></div><div class="xlz-map"><i class="xlz-st a"></i><i class="xlz-st b"></i><i class="xlz-st c"></i><i class="xlz-st d"></i>'
             '<b class="xlz-pin p0"></b><b class="xlz-pin p1"></b><b class="xlz-pin p2"></b><b class="xlz-pin me"></b></div><div class="xlz-ml">%s</div></div>' % (ak_ic('search', ''), rows))
    inner = aw('Local search', 'Local search <span>/</span> <b>This week</b>', '<div class="xlz-hg">%s%s</div>' % (left, right), aw_chip('Monument, CO') + aw_btn('Approve posts'), frame='win')
    steps = [['wait', 700], ['add', '.xlz-tk.t0', 'on', 900], ['text', '.xlz-pc', '79%', 200], ['add', '.xlz-tk.t1', 'on', 900], ['text', '.xlz-pc', '86%', 200], ['add', '.xlz-hg', 'up1', 0], ['text', '.xlz-rk', '#2', 900],
             ['add', '.xlz-tk.t2', 'on', 900], ['text', '.xlz-pc', '94%', 200], ['add', '.xlz-tk.t3', 'on', 900], ['text', '.xlz-pc', '100%', 200], ['add', '.xlz-hg', 'up2', 0], ['text', '.xlz-rk', '#1', 3800]]
    return ak_play(inner, steps, cls='xlz-pl')
_XLZ_THJS = """<script>(function(){var S=document.querySelector('.xlz-th');if(!S)return;S.classList.add('xlz-run');var R=S.querySelectorAll('.xlz-lr'),C=S.querySelector('.xlz-cnt'),last=-1;
function f(){var r=S.getBoundingClientRect(),vh=innerHeight,p=(vh*.9-r.top)/(r.height*.75);p=Math.max(0,Math.min(1,p));var n=Math.round(p*16);if(n===last)return;last=n;
R.forEach(function(e,i){e.classList.toggle('on',i<n)});S.classList.toggle('lit',n>=12);S.classList.toggle('cut',n>=14);C.textContent=Math.round(72*Math.min(1,p/.85))}
addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f()})();</script>"""
def _xls_three():
    names = ['Peak Valley Co.', 'Cinder Revenue', 'Summit Home Pros', 'Rampart Co.', 'Front Range Services', 'Pine Ridge Repair', 'Black Forest Pros', 'Palmer Lake Co.', 'Woodmoor Services', 'Fountain Home Co.']
    rows = ''.join('<div class="xlz-lr%s"><em>%d</em><i></i><b>%s</b><span></span></div>' % (' top' if k < 3 else '', k + 1, n) for k, n in enumerate(names))
    rows = rows.replace('<div class="xlz-lr"><em>4</em>', '<div class="xlz-cut2"><span>Most people stop here</span></div><div class="xlz-lr"><em>4</em>', 1)
    return ('<section class="xlz-th"><div class="w xlz-thi"><div class="xlz-thl">%s<div class="xlz-big"><b><span class="xlz-cnt">72</span>%%</b><p>of people look at three businesses or fewer before they decide. Only 1%% look past ten.</p></div>'
            '<p class="xwz-src">BrightLocal, Consumer Search Behavior, 2026. <a href="https://brightlocal.com/reports/local-seo-statistics/" rel="nofollow noopener" target="_blank">Source</a></p></div>'
            '<div class="xlz-thr"><div class="xlz-ls"><p class="xlz-lq">%s<span>repair service near me</span></p>%s</div><p class="xwz-cap">Fig. 1 &nbsp;Results for a nearby search, example names</p></div></div>%s</section>'
            % (ak_h('Most people pick from the first few.', 'If you are not near the top, you are not on the list.'), ak_ic('search', ''), rows, _XLZ_THJS))
def _xls_grid():
    import math
    cx, cy = 500, 290
    rings = [(62, '1 mi'), (128, '3 mi'), (196, '6 mi'), (262, '10 mi')]
    rg = ''.join('<circle class="xlz-ring" cx="%d" cy="%d" r="%d"/><text class="xlz-rl" x="%d" y="%d">%s</text>' % (cx, cy, r, cx + 6, cy - r - 6, t) for r, t in rings)
    towns = [('Woodmoor', 40, 56, 1), ('Monument', 215, 70, 1), ('Palmer Lake', 300, 112, 2), ('Gleneagle', 130, 120, 2), ('Black Forest', 25, 178, 3), ('Briargate', 250, 184, 3), ('Colorado Springs', 165, 186, 3), ('Peyton', 80, 246, 4), ('Fountain', 200, 244, 4)]
    tw = ''
    for n, ang, r, k in towns:
        x = cx + r * math.cos(math.radians(ang - 90)); y = cy + r * math.sin(math.radians(ang - 90))
        if y > 560: continue
        anchor = 'start' if x >= cx else 'end'; dx = 12 if x >= cx else -12
        tw += '<g class="xlz-tn xlz-k%d"><circle cx="%.1f" cy="%.1f" r="5"/><text x="%.1f" y="%.1f" text-anchor="%s">%s</text></g>' % (k, x, y, x + dx, y + 4, anchor, n)
    svg = ('<svg class="xlz-rad" viewBox="0 0 1000 580"><circle class="xlz-cov" cx="%d" cy="%d" r="262"/>%s'
           '<line class="xlz-ax" x1="%d" x2="%d" y1="%d" y2="%d"/><line class="xlz-ax" x1="%d" x2="%d" y1="%d" y2="%d"/>%s'
           '<circle class="xlz-me1" cx="%d" cy="%d" r="9"/><circle class="xlz-me2" cx="%d" cy="%d" r="16"/><text class="xlz-mt" x="%d" y="%d" text-anchor="middle">You</text></svg>'
           % (cx, cy, rg, cx - 290, cx + 290, cy, cy, cx, cx, cy - 290, cy + 290, tw, cx, cy, cx, cy, cx, cy + 34))
    stats = ('<div class="xlz-rs"><div><span>Week</span><b class="xlz-wv">1</b></div><div><span>Top 3 within</span><b class="xlz-mv">1 mile</b></div>'
             '<div><span>Towns where you show up first</span><b class="xlz-tv">0 of 9</b></div></div>')
    bar = '<div class="xlz-wb">%s</div>' % ''.join('<i class="xlz-wi%d"></i>' % k for k in range(12))
    steps = [['wait', 1300], ['add', '.xlz-rw', 'xlz-r1', 0], ['text', '.xlz-wv', '3', 0], ['text', '.xlz-mv', '2 miles', 0], ['text', '.xlz-tv', '2 of 9', 1900],
             ['add', '.xlz-rw', 'xlz-r2', 0], ['text', '.xlz-wv', '6', 0], ['text', '.xlz-mv', '4 miles', 0], ['text', '.xlz-tv', '4 of 9', 1900],
             ['add', '.xlz-rw', 'xlz-r3', 0], ['text', '.xlz-wv', '9', 0], ['text', '.xlz-mv', '7 miles', 0], ['text', '.xlz-tv', '7 of 9', 1900],
             ['add', '.xlz-rw', 'xlz-r4', 0], ['text', '.xlz-wv', '12', 0], ['text', '.xlz-mv', '10 miles', 0], ['text', '.xlz-tv', '9 of 9', 4200]]
    vis = '<div class="xlz-rw">%s%s%s</div>' % (svg, bar, stats)
    return ('<section class="xlz-dk"><div class="xcx-fl t"></div><div class="w xlz-dki"><div class="xlz-dkh"><p class="ak-dk">Where you show up</p><h2>Found first,<br>further from home.</h2>'
            '<p class="xwz-dks">The shaded area is where you come up in the top three when someone nearby searches. It grows as the listing stays active. Example business, sample data.</p></div>%s</div><div class="xcx-fl b"></div></section>'
            % ak_play(vis, steps, cls='xlz-gp'))
def _xls_listing():
    items = [('Service area set to the towns you want', 1), ('Every service listed, with a line on each', 1), ('Hours right, holidays included', 1), ('Photos from the last month', 0), ('Questions answered', 0), ('A post from this week', 0), ('Replies on every review', 0)]
    rows = ''.join('<p class="xlz-ci c%d%s"><i></i>%s</p>' % (k, ' d' if d else '', t) for k, (t, d) in enumerate(items))
    card = ('<div class="xlz-lc"><div class="xlz-lch"><span class="xlz-lg">XMKX</span><div><b>Cinder Revenue</b><span>&#9733; 4.9 &middot; 212 reviews &middot; Service company</span></div>'
            '<div class="xlz-ring"><svg viewBox="0 0 36 36"><circle class="bg" cx="18" cy="18" r="15.5"/><circle class="fg" cx="18" cy="18" r="15.5" pathLength="100"/></svg><b class="xlz-rp">43%%</b></div></div>'
            '<div class="xlz-cl">%s</div><p class="xlz-cn">Example business, sample data</p></div>' % rows)
    steps = [['wait', 900]] + sum([[['add', '.xlz-ci.c%d' % k, 'd', 350], ['text', '.xlz-rp', '%d%%' % (43 + (k - 2) * 14 if k < 6 else 100), 250]] for k in range(3, 7)], []) + [['add', '.xlz-lc', 'full', 3800]]
    return ak_bigsplit('A listing that looks open for business.', 'Filled in, kept right, never left to go stale.', [
        ('The details people check', 'Hours, area and services, right every week.'), ('Signs of life', 'Photos, posts and answers that show you are busy.')], ak_play(card, steps, cls='xlz-lp'), flip=True, cls='xlz-bs')
def _xls_weeks():
    return ('<section class="xwz-dt xlz-dt"><div class="w xwz-dti"><p class="xcx-se">Busy profiles look open. <span>Quiet ones look closed.</span></p><div class="xlz-ww">%s</div></div></section>' % _xlo_weeks())
def _xls_numbers():
    kp = ''.join('<div><span>%s</span><b>%s</b><em class="%s">%s</em></div>' % x for x in [('Calls from your listing', '64', 'g', '+22 on last quarter'), ('Direction requests', '118', 'g', '+41'), ('Website visits', '402', 'g', '+96'), ('Searches you showed up in', '6,810', '', 'last 12 weeks')])
    vals = [21, 24, 22, 28, 33, 31, 38, 44, 41, 49, 55, 58]; W, H = 600, 150
    P = [(10 + k * (W - 20) / 11, H - 12 - v * (H - 30) / 60) for k, v in enumerate(vals)]
    d = 'M%.1f,%.1f' % P[0]
    for i in range(len(P) - 1):
        p0 = P[i - 1] if i else P[i]; p1 = P[i]; p2 = P[i + 1]; p3 = P[i + 2] if i + 2 < len(P) else p2
        d += ' C%.1f,%.1f %.1f,%.1f %.1f,%.1f' % (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1])
    ax = ''.join('<span>W%d</span>' % (k + 1) for k in range(12))
    chart = ('<div class="xcx-cb"><div class="xcx-chh"><b>Calls and direction requests, per week</b><span class="xcx-lg"><i></i>Calls and directions</span></div>'
             '<svg class="xlz-ch" viewBox="0 0 %d %d" preserveAspectRatio="none"><path class="a" d="%s L%.1f,%d L%.1f,%d Z"/><path class="l" d="%s"/></svg><div class="xcx-ax">%s</div></div>' % (W, H, d, P[-1][0], H, P[0][0], H, d, ax))
    rows = [('repair service near me', '1,920', '3', '2'), ('repair Monument', '840', '6', '1'), ('install near me', '1,310', '9', '3'), ('service Colorado Springs', '2,140', '14', '5'), ('Cinder Revenue', '600', '1', '1')]
    tbl = ('<div class="xcx-tr xlz-tr xcx-th"><span>What people searched</span><span>Times shown</span><span>Was</span><span>Now</span></div>'
           + ''.join('<div class="xcx-tr xlz-tr"><span><b>%s</b></span><span>%s</span><span>#%s</span><span class="xcx-v"><em class="xlz-up">#%s</em></span></div>' % r for r in rows))
    body = '<div class="xwz-nb"><div class="xcx-kp">%s</div><div class="xlz-n2">%s<div class="xcx-tb">%s</div></div></div>' % (kp, chart, tbl)
    win = aw('Numbers', 'Numbers <span>/</span> <b>Local search</b>', body, aw_btn('Last 12 weeks') + aw_btn('Export'), frame='win')
    return ('<section class="xlz-nm"><div class="w xwz-pki"><div class="xwz-pkh">%s<p class="xcx-nt">Example business, sample data</p></div>%s</div></section>'
            % (ak_h('Calls, directions and visits, counted.', 'So you can see the listing working, not just hope it is.', cls='c'), win))
_XLS_Q = [('Do I need to log in to anything?', 'No. You give access once and it runs.'),
          ('Can anyone promise I will rank first?', 'No one honestly can. What this does is keep your listing active, accurate and full of real work, which is what you control.'),
          ('Where do the photos come from?', 'Your finished jobs. The Job photos build feeds it.'),
          ('Can I approve posts first?', 'Yes. Approve each one, or let them post on their own.'),
          ('What if the details are wrong somewhere else?', 'They are found and fixed across the main directories, so your name, number and hours match everywhere.')]
def _xls_faq():
    tabs = ''.join('<button type="button" class="xlz-qt%s" onclick="var r=this.closest(\'.xlz-fq\');r.querySelectorAll(\'.xlz-qt,.xlz-qa\').forEach(function(e){e.classList.remove(\'on\')});this.classList.add(\'on\');r.querySelector(\'.xlz-qa.a%d\').classList.add(\'on\')"><em>%02d</em>%s</button>' % (' on' if k == 0 else '', k, k + 1, q) for k, (q, a) in enumerate(_XLS_Q))
    ans = ''.join('<div class="xlz-qa a%d%s"><p class="ak-lab">Answer</p><p>%s</p></div>' % (k, ' on' if k == 0 else '', a) for k, (q, a) in enumerate(_XLS_Q))
    return '<section class="xlz-fq"><div class="w xlz-fqi"><h2 class="ak-t">Questions.</h2><div class="xlz-fg"><div class="xlz-ql">%s</div><div class="xlz-qp">%s</div></div></div></section>' % (tabs, ans)
LOCAL = (ak_hero_center('Local search', 'Found first, nearby.', 'Your listing kept current every week: photos, posts, answers and the right details, without you logging in.', below=_xls_hero(), cls='xlz-h')
         + _xls_three() + _xls_grid() + _xls_listing() + _xls_weeks() + _xls_numbers() + _xls_faq()
         + CL + ak_js()).replace('XMKX', _MK)
