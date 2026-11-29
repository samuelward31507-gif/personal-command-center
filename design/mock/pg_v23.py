# Estimates, rebuilt to the homepage standard. Prefix: et (section shells reuse the bq shells).
# hero: the job notes on the left draft the estimate on the right, line by line, then it is approved and sent the same day
# problem: one week, two estimates for the same job: yours goes out Friday night, someone else's went Tuesday
# why it matters: 87% of homeowners want a choice; three options drawn as one estimate
# transition: the pile of estimates you owe drains to zero, then black
# black: one flat grey drawing that builds up
# interactive: build the options; good, better and best update
# what changes, then setup and questions

_SRC['hcpc'] = ('Housecall Pro, survey of 400+ homeowners', 'https://www.housecallpro.com/wp-content/uploads/2022/09/2020-consumer-survey-ebook.pdf')


def _et_hero():
    lines = [('Main job, as measured', '$4,200'), ('Remove and haul away the old one', '$650'), ('Materials, mid grade', '$1,180'), ('Labour, two people, one day', '$900')]
    rows = ''.join('<div class="et-li x%d"><span>%s</span><b>%s</b></div>' % (k + 1, a, b) for k, (a, b) in enumerate(lines))
    win = ('<div class="zz-win et-w" id="etw"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><em>Estimates</em><span class="et-st x6">Sent 4:12 PM, same day</span><u>%s</u></div>'
           '<div class="et-g"><div class="et-n"><p class="et-l">From the job &middot; 3:58 PM</p>'
           '<div class="et-ph"><i></i><i></i><i></i></div>'
           '<div class="et-vn"><b>Voice note &middot; 0:42</b><p>&ldquo;Full replacement, about 120 feet. Take the old one out. Mid grade is fine, they asked about a longer warranty.&rdquo;</p></div>'
           '<div class="et-ms"><span>Length</span><b>120 ft</b><span>Access</span><b>Side gate</b><span>Old one</span><b>Remove</b></div></div>'
           '<div class="et-d"><div class="et-dh"><div><p class="et-l">Draft estimate</p><h3>Full replacement, 14 Oak St</h3></div><span class="et-tag x1">Your prices</span></div>'
           '%s<div class="et-op x5"><span>Also offered</span><em>Longer warranty, +$380</em></div>'
           '<div class="et-tot"><span>Total</span><b data-t="6930">$0</b></div>'
           '<div class="et-act"><span class="et-btn">Approve and send</span><p>Nothing goes to the customer until you approve it.</p></div></div></div></div>' % (_MK, _EX, rows))
    js = ('<script>(function(){var w=document.getElementById("etw");if(!w)return;var tb=w.querySelector(".et-tot b"),T=[0,4200,4850,6030,6930,6930,6930],k=0,S=[1400,900,900,900,900,1300,3800];'
          'function money(v){return "$"+v.toLocaleString("en-US")}'
          'if(matchMedia("(prefers-reduced-motion: reduce)").matches){w.className+=" o1 o2 o3 o4 o5 o6";tb.textContent=money(6930);return}'
          'function n(){w.className=w.className.replace(/ ?o\\d/g,"");for(var i=1;i<=k;i++)w.className+=" o"+i;tb.textContent=money(T[k]);var t=S[k];k=(k+1)%7;setTimeout(n,t)}setTimeout(n,600)})()</script>')
    return ('<section class="bq-hs et-hs"><div class="w bq-ht"><a class="hm-p" href="/free-audit">Estimates<i></i></a><h1>The estimate goes out<br>the same day.</h1>'
            '<div class="bq-hr"><p>Your notes, photos and measurements become a draft with your own prices. You check it, approve it, and it&rsquo;s in their inbox before you leave the driveway.</p><div class="cta">%s%s</div></div></div>'
            '<div class="w bq-hw">%s</div>%s</section>' % (BOOK, AUDITLINK, win, js))


def _et_problem():
    X = lambda d: 150 + d / 7.0 * 860
    o = ['<line class="bq-ax" x1="150" x2="1010" y1="270" y2="270"/>']
    for d, lab in enumerate(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN', 'MON']):
        o.append('<line class="bq-tk" x1="%.0f" x2="%.0f" y1="266" y2="274"/><text class="bq-tl" x="%.0f" y="292" text-anchor="middle">%s</text>' % (X(d), X(d), X(d), lab))
    o.append('<text class="bq-ln" x="0" y="104">Your estimate</text><line class="bq-lane" x1="150" x2="1010" y1="100" y2="100"/>')
    o.append('<text class="bq-ln" x="0" y="204">Someone else&rsquo;s</text><line class="bq-lane" x1="150" x2="1010" y1="200" y2="200"/>')
    ev = [(0, 0.45, 100, 'bq-dt', 'Site visit', 'Mon 10 AM', True), (1, 3.95, 100, 'et-dk', 'Written up at night', 'Thu 11:40 PM', True), (2, 4.4, 100, 'bq-dy', 'Sent', 'Fri 9:30 AM', False),
          (0, 0.6, 200, 'bq-dt', 'Site visit', 'Mon 2 PM', False), (1, 1.4, 200, 'bq-db', 'Sent, with options', 'Tue 9 AM', True), (3, 2.55, 200, 'et-dw', 'Signed', 'Wed 1 PM', False)]
    for k, (kk, d, y, cls, a, b, up) in enumerate(ev):
        yy = y - 34 if up else y + 34
        o.append('<g class="bq-pm" style="--k:%d"><line class="bq-st2" x1="%.0f" x2="%.0f" y1="%d" y2="%d"/><circle class="%s" cx="%.0f" cy="%d" r="6"/>'
                 '<text class="bq-pw" x="%.0f" y="%d" text-anchor="middle">%s</text><text class="bq-pt" x="%.0f" y="%d" text-anchor="middle">%s</text></g>'
                 % (kk + (3 if y == 200 else 0), X(d), X(d), y, yy, cls, X(d), y, X(d), yy - 14 if up else yy + 14, a, X(d), yy if up else yy + 28, b))
    o.append('<g class="bq-pm" style="--k:6"><path class="bq-span r" d="M%.0f 318 H%.0f M%.0f 312 V324 M%.0f 312 V324"/><text class="bq-sum r" x="%.0f" y="350" text-anchor="middle">Signed elsewhere 2 days before yours was sent</text></g>' % (X(2.55), X(4.4), X(2.55), X(4.4), (X(2.55) + X(4.4)) / 2))
    svg = '<svg class="bq-ps" viewBox="0 20 1040 345" role="img" aria-label="The same job estimated twice. Yours was written Thursday night and sent Friday. Someone else sent theirs Tuesday with options, and it was signed Wednesday.">%s</svg>' % ''.join(o)
    return ('<section class="bq-p"><div class="w bq-pi"><div class="bq-phd"><p class="fu-lab">The problem</p><h2>The estimate you send on Friday lost on Tuesday.</h2>'
            '<p>Measuring is quick. Sitting down to write it up is what takes days, and the customer is collecting other prices the whole time.</p></div>'
            '<div class="bq-pv" data-in=".08">%s</div><p class="figc"><span>fig. 01</span><b>[One job, two estimates]</b>The same week. Example business, sample data.</p></div></section>' % svg)


def _et_why():
    opts = [('Good', 'The job, done right', '$6,550', ''), ('Better', 'Plus upgraded materials', '$7,280', 'pk'), ('Best', 'Plus the longer warranty', '$7,660', '')]
    cards = ''.join('<div class="et-oc %s" style="--k:%d"><p>%s</p><b>%s</b><span>%s</span><i></i><i></i><i></i></div>' % (c, k, a, d, b) for k, (a, b, d, c) in enumerate(opts))
    return ('<section class="bq-wy et-wy"><div class="w bq-wi"><div class="bq-wh"><p class="fu-lab">Why it matters</p><h2>People want a choice. <em>Not one number.</em></h2>'
            '<p>In a survey of over 400 homeowners, 87%% said they want a choice when they&rsquo;re shown an estimate. One price is a yes or a no. Three is a which one.</p></div>'
            '<div class="et-wv" data-in=".08"><div class="et-wn"><b>87<span>%%</span></b><p>of homeowners want a choice when they&rsquo;re given an estimate.</p>'
            '<a href="%s" rel="nofollow noopener" target="_blank">%s</a></div><div class="et-ow"><div class="et-ob"><p>Estimate &middot; 14 Oak St</p><span>Three options</span></div><div class="et-os">%s</div></div></div></div></section>'
            % (_SRC['hcpc'][1], _SRC['hcpc'][0], cards))


def _et_drain():
    pr = random.Random(5)
    cards = ''.join('<i style="--k:%d;--r:%.1fdeg;--x:%dpx;--y:%dpx"><b>Estimate to write</b><span>%s</span></i>' % (k, pr.uniform(-7, 7), pr.randint(-18, 18), -k * 7, s)
                    for k, s in enumerate(['Site visit, Mon', 'Site visit, Mon', 'Photos, Tue', 'Site visit, Tue', 'Voice note, Wed', 'Site visit, Wed', 'Photos, Thu']))
    js = ('<script>(function(){var s=document.currentScript.parentNode;if(!("IntersectionObserver" in window)){s.style.setProperty("--p",1);return}'
          'var go=0,io=new IntersectionObserver(function(e){if(go||!e[0].isIntersecting)return;go=1;io.disconnect();'
          'if(matchMedia("(prefers-reduced-motion: reduce)").matches){s.style.setProperty("--p",1);return}'
          'var E=function(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2},t0=performance.now();(function f(t){var m=t-t0,p;'
          'if(m<3200)p=.6*(m/3200);else if(m<4600)p=.6;else p=.6+.4*E(Math.min(1,(m-4600)/1300));'
          's.style.setProperty("--p",p.toFixed(4));var c=s.querySelector(".et-fc b");if(c)c.textContent=Math.max(0,7-Math.floor(Math.min(1,p/.56)*7));if(m<5900)requestAnimationFrame(f)})(t0)},{threshold:.55});io.observe(s)})()</script>')
    return ('<section class="bq-f et-f"><div class="bq-fp"><p class="bq-fk">[The estimates you owe, this week]</p><div class="et-pile" aria-hidden="true">%s</div><div class="et-sent" aria-hidden="true">Sent</div>'
            '<p class="et-fc"><b>7</b> still to write</p><div class="bq-fo" aria-hidden="true"></div>'
            '<div class="bq-ft"><p>[Drafted from the truck]</p><h2>Written before you&rsquo;re back in the truck.</h2></div></div>%s</section>' % (cards, js))


def _et_draw():
    lay = {0: [], 1: [], 2: [], 3: [], 4: []}
    lay[0] += ['<rect class="gl-c" x="50" y="100" width="150" height="160" rx="14"/><rect class="gl-a" x="64" y="116" width="38" height="32" rx="4"/><rect class="gl-a" x="108" y="116" width="38" height="32" rx="4"/><rect class="gl-a" x="152" y="116" width="34" height="32" rx="4"/>',
               '<path class="gl-a" d="M64 172 h4 v-8 h4 v14 h4 v-20 h4 v26 h4 v-18 h4 v10 h4 v-4 h4 v12 h4 v-16 h4 v8 h4 v-6 h4 v4 h4 v-2 h4"/>',
               '<rect class="gl-f" x="64" y="204" width="110" height="7" rx="3.5"/><rect class="gl-f" x="64" y="220" width="80" height="7" rx="3.5"/><rect class="gl-f" x="64" y="236" width="96" height="7" rx="3.5"/>',
               '<text class="kn" x="50" y="88">PHOTOS, A VOICE NOTE, MEASUREMENTS</text>']
    lay[1] += ['<path class="gl-l" d="M200 180 H246"/><rect class="gl-c" x="246" y="120" width="132" height="120" rx="14"/><path class="gl-a" d="M246 142 H378"/>'
               + ''.join('<rect class="gl-a" x="260" y="%d" width="66" height="8" rx="4"/><rect class="gl-f" x="336" y="%d" width="28" height="8" rx="4"/>' % (y, y) for y in (156, 176, 196, 216)),
               '<text class="kn" x="246" y="108">YOUR PRICE BOOK</text>']
    lay[2] += ['<path class="gl-l" d="M378 180 H424"/><rect class="gl-c" x="424" y="80" width="170" height="220" rx="14"/><rect class="gl-g" x="440" y="98" width="70" height="8" rx="4"/>',
               ''.join('<path class="gl-a" d="M440 %d H578"/><rect class="gl-f" x="440" y="%d" width="%d" height="6" rx="3"/><rect class="gl-f" x="548" y="%d" width="30" height="6" rx="3"/>' % (y + 16, y, w, y) for y, w in ((122, 80), (144, 96), (166, 70), (188, 88))),
               '<path class="gl-a" d="M440 222 H578"/><rect class="gl-g" x="530" y="232" width="48" height="10" rx="5"/>',
               '<text class="kn" x="424" y="68">A DRAFT, LINE BY LINE</text>']
    lay[3] += ['<rect class="gl-c" x="440" y="256" width="138" height="30" rx="15"/><circle class="gl-g" cx="458" cy="271" r="8"/><path class="gl-k" d="M454 271 l3 3 l6 -7"/><rect class="gl-f" x="474" y="268" width="88" height="6" rx="3"/>',
               '<text class="kn" x="424" y="320">YOU CHECK IT. YOU APPROVE IT.</text>']
    lay[4] += ['<path class="gl-l" d="M594 190 H640"/><rect class="gl-c" x="640" y="130" width="140" height="110" rx="14"/><path class="gl-a" d="M652 152 L710 190 L768 152"/><rect class="gl-a" x="652" y="142" width="116" height="86" rx="6"/>',
               '<path class="gl-l" d="M780 186 C820 186 820 120 846 120"/><circle class="gl-a" cx="852" cy="120" r="6"/><path class="gl-l" d="M780 196 C820 196 820 250 846 250"/><circle class="gl-a" cx="852" cy="250" r="6"/>',
               '<text class="kn" x="640" y="118">SENT, SAME DAY</text><text class="kn" x="864" y="124">DAY 3</text><text class="kn" x="864" y="254">DAY 7</text>']
    layers = ''.join('<g class="kL k%d">%s</g>' % (k, ''.join(v)) for k, v in lay.items())
    svg = '<svg viewBox="40 50 880 290" aria-hidden="true">%s</svg>' % layers
    steps = [('You look at the job', 'In person, from photos or on a video call. Talk it through in a voice note.'),
             ('Your prices, not a guess', 'Your price book, your margins and the jobs you&rsquo;ve quoted before.'),
             ('A draft, line by line', 'Clear scope, your terms, and options when they help.'),
             ('You check it and approve it', 'Nothing goes to a customer until you say so.'),
             ('Sent, then followed up', 'The same day, often from the truck. Followed up until they answer.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('How an estimate gets written', 'From the driveway to their inbox.', txt, svg, 'fig. 02', '[One estimate]', 'Each step adds one piece. Example business.').replace('<section class="zk">', '<section class="zk bq-zk">', 1)


def _et_build():
    adds = [('rm', 'Remove and haul away the old one', 650, 1), ('mt', 'Upgraded materials', 730, 2), ('wr', 'Longer warranty', 380, 3), ('cl', 'Clean-up and final walk-through', 240, 1)]
    chk = ''.join('<label><input type="checkbox" data-v="%d" data-l="%d"%s><span>%s</span><em>+$%d</em></label>' % (v, l, ' checked' if c != 'cl' else '', a, v) for c, a, v, l in adds)
    js = ('<script>(function(){var r=document.getElementById("etb");if(!r)return;var base=5900;'
          'function m(v){return "$"+v.toLocaleString("en-US")}'
          'function draw(){var t=[base,base,base];[].forEach.call(r.querySelectorAll("[data-v]"),function(e){if(!e.checked)return;var v=+e.dataset.v,l=+e.dataset.l;for(var i=l-1;i<3;i++)t[i]+=v});'
          '[].forEach.call(r.querySelectorAll(".et-bo b"),function(b,i){b.textContent=m(t[i])})}r.addEventListener("change",draw);draw()})()</script>')
    opts = ''.join('<div class="et-bo%s"><p>%s</p><b></b><span>%s</span></div>' % (' pk2' if k == 1 else '', a, b) for k, (a, b) in enumerate([('Good', 'The job, done right'), ('Better', 'The most picked'), ('Best', 'Everything included')]))
    return ('<section class="bq-r" id="etb"><div class="w bq-ri"><div class="bq-rl"><p class="fu-lab">Options</p><h2>One visit. Three ways to say yes.</h2>'
            '<p>Tick what you&rsquo;d offer and see how good, better and best come out, using your prices. You decide which jobs get options.</p>'
            '<div class="et-bl">%s</div></div>'
            '<div class="bq-rw et-bw" data-in=".1"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><em>Estimate, 14 Oak St</em><u>%s</u></div>'
            '<div class="et-bg">%s</div><p class="et-bn">Base job $5,900. Example prices.</p></div></div>%s</section>' % (chk, _MK, _EX, opts, js))


def _et_change():
    rows = [('Evenings writing estimates', '6 h', 'a week, after the kids are asleep', '1 h', 'a week, checking drafts'),
            ('From site visit to sent', '3 days', 'while they collect other prices', 'Same day', 'often from the driveway'),
            ('Estimates with options', '0', 'one price, take it or leave it', 'Every one', 'when you want them offered')]
    r = ''.join('<div class="dbf-r"><p class="dbf-l">%s</p><div class="dbf-b"><b>%s</b><span>%s</span></div><i aria-hidden="true"></i><div class="dbf-a"><b>%s</b><span>%s</span></div></div>' % x for x in rows)
    return ('<section class="dbf et-x"><div class="w dbf-i"><div class="dbf-h"><p class="fu-lab">What changes for you</p><h2>Your evenings back. <em>The estimates out first.</em></h2></div>'
            '<div class="dbf-t" data-in=".1"><div class="dbf-hd"><span></span><span>Before</span><i></i><span>With estimates drafted for you</span></div>%s</div>'
            '<p class="dbf-x">One example week at an example business, sample data. Your audit works out your own numbers.</p></div></section>' % r)


def _et_end():
    steps = [('Your price book', 'Your prices, a few recent estimates, and your terms.'),
             ('Your layout and wording', 'It looks and reads like your estimates do now.'),
             ('Live, and watched', 'We check the first weeks of drafts against what you send.')]
    qs = [('Does it set my prices?', 'No. It uses your prices. You check every estimate before it goes.'),
          ('Can it work from photos?', 'Yes. Photos and measurements you send are used to draft the scope.'),
          ('Can customers sign online?', 'Yes, from their phone.'),
          ('Does it work with my software?', 'It can send through the job software you use now.'),
          ('What does the audit cost?', 'Nothing. It&rsquo;s free, and you keep the plan whether or not you work with us.')]
    return ('<section class="bq-e et-e"><div class="w bq-ei"><div class="bq-ea"><p class="fu-lab">Getting set up</p><h2>Three steps. You only do the first.</h2><ol>%s</ol></div>'
            '<div class="bq-eq"><p class="fu-lab">Questions</p>%s</div></div></section>'
            % (''.join('<li><span>0%d</span><b>%s</b><p>%s</p></li>' % (k + 1, a, b) for k, (a, b) in enumerate(steps)),
               ''.join('<details><summary>%s</summary><p>%s</p></details>' % (a, b) for a, b in qs)))


ESTIMATES = (_et_hero() + _et_problem() + _et_why() + _et_drain() + _et_draw() + _et_build() + _et_change() + _et_end() + CL + _zs_script())
