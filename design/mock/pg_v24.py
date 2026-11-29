# Invoicing, levelled up. Keeps the approved pieces (the $14,600 lollipop, the aging bars, the dark reminder ladder) and adds:
# a desktop hero that plays (job marked done, invoice sent, reminder, paid), a sourced why-it-matters slope chart,
# a self-playing transition (what's owed flows across to paid, then black), the grey build-up drawing, before/after, and an end.
# Prefix: ix. Section shells reuse the bq shells.

_SRC['qbl'] = ('Intuit QuickBooks, 2026 Small Business Late Payments Report', 'https://quickbooks.intuit.com/r/small-business-data/small-business-late-payments-report-2026/')


def _ix_hero():
    jobs = [('Customer A', 'Full install', 'Paid', 'p'), ('Customer B', 'Gate install', 'In progress', 'w'), ('Customer C', 'Replacement', 'Tomorrow', ''), ('Customer D', 'Repair', 'Thu', '')]
    rows = ''.join('<div class="ix-j%s"><div><b>%s</b><span>%s</span></div><em>%s</em></div>' % (' ix-on' if c == 'w' else '', a, b, t) for a, b, t, c in jobs)
    win = ('<div class="zz-win ix-w" id="ixw"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b><em>Money</em><u>%s</u></div>'
           '<div class="ix-g"><div class="ix-l"><p class="et-l">Jobs this week</p>%s<div class="ix-out"><span>Waiting to be paid</span><b class="ix-ob">$14,600</b></div></div>'
           '<div class="ix-r"><div class="ix-inv"><div class="ix-ih"><div><p class="et-l">Invoice</p><h3>Gate install, Customer B</h3></div><span class="ix-badge"><i class="s1">Draft</i><i class="s2">Sent Fri 4:28 PM</i><i class="s5">Paid</i></span></div>'
           '<div class="et-li"><span>Labour</span><b>$1,100</b></div><div class="et-li"><span>Materials</span><b>$750</b></div>'
           '<div class="et-tot"><span>Total</span><b>$1,850</b></div><div class="ix-pay"><span class="et-btn">Pay now</span><p>Through the payment provider you already use.</p></div></div>'
           '<div class="ix-tl"><p class="x2"><i></i><b>Sent</b><span>Fri 4:28 PM, the day the job ended</span></p><p class="x3"><i></i><b>Friendly reminder</b><span>Day 3</span></p>'
           '<p class="x5 ix-pd"><i></i><b>Paid, $1,850</b><span>Day 4, from the reminder</span></p></div></div></div></div>' % (_MK, _EX, rows))
    js = ('<script>(function(){var w=document.getElementById("ixw");if(!w)return;var S=[1500,1400,1700,1300,1500,4000],k=0,ob=w.querySelector(".ix-ob");'
          'if(matchMedia("(prefers-reduced-motion: reduce)").matches){w.className+=" o1 o2 o3 o4 o5";ob.textContent="$12,750";return}'
          'function n(){w.className=w.className.replace(/ ?o\\d/g,"");for(var i=1;i<=k;i++)w.className+=" o"+i;ob.textContent=k>=5?"$12,750":"$14,600";var t=S[k];k=(k+1)%6;setTimeout(n,t)}setTimeout(n,600)})()</script>')
    return ('<section class="bq-hs ix-hs"><div class="w bq-ht"><a class="hm-p" href="/free-audit">Invoices<i></i></a><h1>Invoices go out.<br>Money comes in.</h1>'
            '<div class="bq-hr"><p>The invoice is sent the day the job is marked done, with a way to pay from the message. Polite reminders go out until it&rsquo;s settled, and you never have to ask.</p><div class="cta">%s%s</div></div></div>'
            '<div class="w bq-hw">%s</div>%s</section>' % (BOOK, AUDITLINK, win, js))


def _ix_why():
    o = ['<line class="ix-ax" x1="120" x2="120" y1="40" y2="300"/><line class="ix-ax" x1="120" x2="760" y1="300" y2="300"/>']
    Y = lambda v: 300 - (v - 30) / 40.0 * 260
    for v in (30, 40, 50, 60, 70):
        o.append('<line class="ix-gr" x1="120" x2="760" y1="%.0f" y2="%.0f"/><text class="bq-tl" x="108" y="%.0f" text-anchor="end">%d%%</text>' % (Y(v), Y(v), Y(v) + 4, v))
    o.append('<text class="bq-tl" x="260" y="326" text-anchor="middle">2025 REPORT</text><text class="bq-tl" x="620" y="326" text-anchor="middle">2026 REPORT</text>')
    o.append('<path class="ix-sl" d="M260 %.0f L620 %.0f" pathLength="1"/>' % (Y(47), Y(59)))
    o.append('<circle class="ix-d1" cx="260" cy="%.0f" r="9"/><text class="ix-v" x="260" y="%.0f" text-anchor="middle">47%%</text>' % (Y(47), Y(47) + 44))
    o.append('<g class="ix-g2"><circle class="ix-d2" cx="620" cy="%.0f" r="9"/><text class="ix-v r" x="620" y="%.0f" text-anchor="middle">59%%</text></g>' % (Y(59), Y(59) - 24))
    svg = '<svg class="ix-ws" viewBox="40 20 760 320" aria-hidden="true">%s</svg>' % ''.join(o)
    return ('<section class="bq-wy ix-wy"><div class="w bq-wi"><div class="bq-wh"><p class="fu-lab">Why it matters</p><h2>Late money is getting later. <em>For almost everyone.</em></h2>'
            '<p>In QuickBooks&rsquo; 2026 survey of small businesses, 59%% had invoices more than 30 days overdue, up from 47%% a year before. Those waiting were owed $17.7K on average.</p></div>'
            '<div class="ix-wv" data-in=".08"><div class="ix-wc">%s<p class="ix-wk">Small businesses with invoices overdue by 30+ days</p></div>'
            '<div class="ix-wn"><b>$17.7K</b><p>owed, on average, to small businesses waiting on unpaid invoices.</p><a href="%s" rel="nofollow noopener" target="_blank">%s</a></div></div></div></section>'
            % (svg, _SRC['qbl'][1], _SRC['qbl'][0]))


def _ix_flow():
    pr = random.Random(9)
    coins = ''.join('<i style="--k:%d;--y:%d%%;--d:%.2f"></i>' % (k, pr.randint(8, 92), pr.uniform(0, .25)) for k in range(18))
    js = ('<script>(function(){var s=document.currentScript.parentNode;if(!("IntersectionObserver" in window)){s.style.setProperty("--p",1);return}'
          'var go=0,io=new IntersectionObserver(function(e){if(go||!e[0].isIntersecting)return;go=1;io.disconnect();'
          'if(matchMedia("(prefers-reduced-motion: reduce)").matches){s.style.setProperty("--p",1);return}'
          'var E=function(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2},t0=performance.now();(function f(t){var m=t-t0,p;'
          'if(m<3200)p=.6*E(m/3200);else if(m<4500)p=.6;else p=.6+.4*E(Math.min(1,(m-4500)/1300));'
          's.style.setProperty("--p",p.toFixed(4));var c=Math.min(1,p/.58),a=s.querySelector(".ix-fw b"),b=s.querySelector(".ix-fp b");'
          'if(a)a.textContent="$"+Math.round(14600*(1-c)).toLocaleString("en-US");if(b)b.textContent="$"+Math.round(14600*c).toLocaleString("en-US");if(m<5800)requestAnimationFrame(f)})(t0)},{threshold:.55});io.observe(s)})()</script>')
    return ('<section class="bq-f ix-f"><div class="bq-fp"><p class="bq-fk">[What&rsquo;s owed, this month]</p>'
            '<div class="ix-fl" aria-hidden="true"><div class="ix-fw"><span>Waiting</span><b>$14,600</b></div><div class="ix-fc">%s</div><div class="ix-fp"><span>Paid</span><b>$0</b></div></div>'
            '<div class="bq-fo" aria-hidden="true"></div><div class="bq-ft"><p>[Without you asking]</p><h2>Paid without being the one who asks.</h2></div></div>%s</section>' % (coins, js))


def _ix_draw():
    lay = {0: [], 1: [], 2: [], 3: [], 4: []}
    lay[0] += ['<rect class="gl-c" x="50" y="130" width="150" height="96" rx="14"/><circle class="gl-g" cx="78" cy="160" r="10"/><path class="gl-k" d="M73 160 l4 4 l7 -8"/>',
               '<rect class="gl-f" x="98" y="154" width="84" height="8" rx="4"/><rect class="gl-a" x="66" y="186" width="118" height="22" rx="11"/>', '<text class="kn" x="50" y="118">JOB MARKED DONE</text>']
    lay[1] += ['<path class="gl-l" d="M200 178 H246"/><rect class="gl-c" x="246" y="96" width="150" height="190" rx="14"/><rect class="gl-g" x="262" y="114" width="70" height="8" rx="4"/>',
               ''.join('<path class="gl-a" d="M262 %d H380"/><rect class="gl-f" x="262" y="%d" width="%d" height="6" rx="3"/><rect class="gl-f" x="352" y="%d" width="28" height="6" rx="3"/>' % (y + 14, y, w, y) for y, w in ((140, 70), (162, 56), (184, 64))),
               '<rect class="gl-g" x="332" y="214" width="48" height="10" rx="5"/><rect class="gl-c" x="262" y="242" width="118" height="28" rx="14"/><rect class="gl-f" x="290" y="253" width="62" height="6" rx="3"/>',
               '<text class="kn" x="246" y="84">THE INVOICE, FROM THE JOB</text>']
    lay[2] += ['<path class="gl-l" d="M396 190 H442"/><rect class="gl-c" x="442" y="150" width="120" height="80" rx="14"/><path class="gl-a" d="M454 168 L502 200 L550 168"/><rect class="gl-a" x="454" y="162" width="96" height="56" rx="6"/>',
               '<text class="kn" x="442" y="138">SENT, SAME DAY</text>']
    lay[3] += ['<path class="gl-a" d="M562 190 H850"/>' + ''.join('<circle class="gl-a" cx="%d" cy="190" r="7"/><text class="kn" x="%d" y="220" text-anchor="middle">%s</text>' % (x, x, t) for x, t in ((622, 'DAY 3'), (702, 'DAY 10'), (782, 'DAY 21'))),
               '<text class="kn" x="600" y="160">REMINDERS, FRIENDLY TO FIRMER</text>']
    lay[4] += ['<circle class="gl-g" cx="702" cy="190" r="12"/><path class="gl-k" d="M696 190 l4 4 l8 -9"/><path class="gl-l" d="M702 202 V256"/><rect class="gl-c" x="640" y="256" width="124" height="44" rx="12"/>',
               '<rect class="gl-f" x="656" y="272" width="56" height="8" rx="4"/><rect class="gl-g" x="720" y="270" width="30" height="12" rx="6"/><path class="gl-l" d="M782 182 l12 16 M794 182 l-12 16"/>',
               '<text class="kn" x="640" y="324">PAID. MATCHED. REMINDERS STOP.</text>']
    layers = ''.join('<g class="kL k%d">%s</g>' % (k, ''.join(v)) for k, v in lay.items())
    svg = '<svg viewBox="40 60 840 280" aria-hidden="true">%s</svg>' % layers
    steps = [('The job is marked done', 'In your app or your job software, by you or the crew.'),
             ('The invoice is drawn up', 'From the job, with the right prices, any deposit taken off.'),
             ('It goes out the same day', 'With a way to pay from the message, through the provider you already use.'),
             ('Reminders, friendly to firmer', 'On a schedule you set, from the business, never from you personally.'),
             ('Paid, matched, done', 'The payment is matched to the invoice and the reminders stop on their own.')]
    txt = ''.join('<div class="zk-s"><span>[0%d]</span><h3>%s</h3><p>%s</p></div>' % (k + 1, a, b) for k, (a, b) in enumerate(steps))
    return _zk_section('How an invoice gets paid', 'From the last day on site to the money in.', txt, svg, 'fig. 03', '[One invoice]', 'Each step adds one piece. Example business.').replace('<section class="zk">', '<section class="zk bq-zk">', 1)


def _ix_change():
    rows = [('When invoices go out', 'Month end', 'when the paperwork gets done', 'Same day', 'the job is marked done'),
            ('Chasing people for money', '3 h', 'a week, and the awkward calls', '0', 'reminders go out from the business'),
            ('Over 30 days late', '$4,100', 'sitting there', '$600', 'and you know exactly who')]
    r = ''.join('<div class="dbf-r"><p class="dbf-l">%s</p><div class="dbf-b"><b>%s</b><span>%s</span></div><i aria-hidden="true"></i><div class="dbf-a"><b>%s</b><span>%s</span></div></div>' % x for x in rows)
    return ('<section class="dbf ix-x"><div class="w dbf-i"><div class="dbf-h"><p class="fu-lab">What changes for you</p><h2>No awkward calls. <em>Money in sooner.</em></h2></div>'
            '<div class="dbf-t" data-in=".1"><div class="dbf-hd"><span></span><span>Before</span><i></i><span>With invoices that send themselves</span></div>%s</div>'
            '<p class="dbf-x">One example month at an example business, sample data. Your audit works out your own numbers.</p></div></section>' % r)


def _ix_end():
    steps = [('Your payment provider and books', 'The way you take payment now and the accounting software you use.'),
             ('Your terms and your words', 'When invoices go out, and how each reminder sounds.'),
             ('Live, and watched', 'We check the first month of invoices and payments with you.')]
    qs = [('Do you handle the payments?', 'No. Payments go straight to you through the payment service you choose. We never touch the money.'),
          ('Will reminders upset customers?', 'They&rsquo;re short and polite, and they stop the moment the invoice is paid.'),
          ('Does it work with my accounting?', 'Yes. Invoices and payments are sent to the accounting software you use.'),
          ('Can I still send invoices myself?', 'Yes. It just makes sure none are missed.'),
          ('Can I stop reminders for one customer?', 'Yes, in one tap.'),
          ('What does the audit cost?', 'Nothing. It&rsquo;s free, and you keep the plan whether or not you work with us.')]
    return ('<section class="bq-e ix-e"><div class="w bq-ei"><div class="bq-ea"><p class="fu-lab">Getting set up</p><h2>Three steps. You only do the first.</h2><ol>%s</ol></div>'
            '<div class="bq-eq"><p class="fu-lab">Questions</p>%s</div></div></section>'
            % (''.join('<li><span>0%d</span><b>%s</b><p>%s</p></li>' % (k + 1, a, b) for k, (a, b) in enumerate(steps)),
               ''.join('<details><summary>%s</summary><p>%s</p></details>' % (a, b) for a, b in qs)))


INVOICING = (_ix_hero() + IVNUM + _ix_why() + IVBARS + IVLAD + _ix_flow() + _ix_draw() + _ix_change() + _ix_end() + CL + _zs_script())
