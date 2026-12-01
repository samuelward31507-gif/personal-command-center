# Who it's for, rebuilt (Dec 1). Facts from the existing page only; no trade names. Prefix xwf-.
AKNEW.add('who-its-for')


def _xwf_hero():
    st = [('Lead in', 'msg', 'b', 'Call, form, message or lead site', 'Replied in 8 sec'), ('Site visit', 'pin', 'p', 'Booked, reminded, shows up', 'Tue 10:20 AM'),
          ('Quote', 'doc', 'o', 'Good, Better and Best, your prices', 'Sent same day'), ('Signed', 'check', 'g', 'On their phone, deposit paid', 'Date held'),
          ('The job', 'tool', 'b', 'Materials and paperwork ready', 'Thu, 2 days'), ('Paid', 'cash', 'g', 'Invoice the day it is done', 'Paid in 2 days')]
    c = ''.join('<div class="xwf-s xwf-k%d"><i>%s</i><p>0%d</p><b>%s</b><span>%s</span><em>%s</em></div>' % (k, ak_ic(ic, col), k + 1, a, b, e) for k, (a, ic, col, b, e) in enumerate(st))
    rib = '<div class="xwf-rib xjz-anim"><div class="xwf-rl"><i></i></div>%s</div><p class="xwf-ex">Example business, sample data</p>' % c
    return ak_hero_center('Who it&rsquo;s for', 'Built for businesses that quote jobs.',
                          'For owner-run service businesses that sell estimates and quotes. The leaks look the same in every one: missed calls, slow replies, quotes nobody chases.',
                          below=rib, cls='xwf-h')


def _xwf_serif():
    return ('<section class="xwf-se"><div class="w xwf-sei"><p class="xwf-st">If you quote before you work, it fits. '
            '<span>None of it depends on what you install or fix.</span></p></div></section>')


def _xwf_check():
    it = [('You quote before you work.', 'An estimate or a proposal comes before the job.'), ('The phone rings while your hands are full.', 'Calls and messages arrive when you can&rsquo;t answer.'),
          ('Leads come from more than one place.', 'Calls, forms, messages and lead sites.'), ('Quotes go quiet.', 'Nobody has time to check in on them.'),
          ('Invoices go out after the job.', 'Sometimes days after.'), ('Some of it is still done by hand.', 'Usually at night.')]
    rows = ''.join('<button class="xwf-c" type="button" aria-pressed="false"><i></i><div><b>%s</b><span>%s</span></div></button>' % x for x in it)
    r, cc = 80, 2 * 3.14159 * 80
    dial = ('<div class="xwf-dial"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="%d" class="bg"/><circle cx="100" cy="100" r="%d" class="fg" style="stroke-dasharray:0 %.1f" data-c="%.1f"/></svg>'
            '<div class="xwf-dn"><b>0</b><span>of 6</span></div></div>' % (r, r, cc, cc))
    out = ('<div class="xwf-out"><p class="xwf-v" data-v="0">Tick the ones that sound like you.</p><p class="xwf-v" data-v="1">One is enough to look at.</p>'
           '<p class="xwf-v" data-v="3">Sounds like you. The audit will show where it&rsquo;s costing you.</p><p class="xwf-v" data-v="5">It fits. Fifteen minutes will show you what each one is worth.</p>'
           '<a class="btn xwf-btn" href="/free-audit">Book your free audit</a></div>')
    js = ('<script>(function(){var b=document.querySelectorAll(".xwf-c"),fg=document.querySelector(".xwf-dial .fg"),n=document.querySelector(".xwf-dn b"),vs=document.querySelectorAll(".xwf-v");'
          'function u(){var k=0;b.forEach(function(x){if(x.getAttribute("aria-pressed")=="true")k++});var c=+fg.dataset.c;fg.style.strokeDasharray=(c*k/6).toFixed(1)+" "+c;n.textContent=k;'
          'var best=null;vs.forEach(function(v){v.classList.remove("on");if(k>=+v.dataset.v)best=v});if(best)best.classList.add("on");document.querySelector(".xwf-ck").classList.toggle("hot",k>=3)}'
          'b.forEach(function(x){x.addEventListener("click",function(){x.setAttribute("aria-pressed",x.getAttribute("aria-pressed")=="true"?"false":"true");u()})});u()})();</script>')
    return ('<section class="xwf-ck"><div class="w xwf-cki"><div class="xwf-ct"><p class="xwf-k">You&rsquo;ll recognise it if</p><h2>Six signs it fits.</h2><div class="xwf-cs">%s</div></div>'
            '<div class="xwf-cv">%s%s</div></div></section>%s' % (rows, dial, out, js))


def _xwf_flow():
    notes = ('<div class="xwf-n"><div class="xwf-nh"><b>Site visit</b><span>10:20 AM</span></div><p class="xwf-hand">&ldquo;Standard job, two add-ons. They want it done this month.&rdquo;</p>'
             '<div class="xwf-ph"><i></i><i></i><i></i></div><span class="xwf-nt">Your notes from the visit</span></div>')
    quote = ('<div class="xwf-q"><div class="xwf-qh"><b>Quote</b><span>From your notes</span></div>'
             '<div class="xwf-o"><span>Good</span><em>Standard</em></div><div class="xwf-o on"><span>Better</span><em>Upgraded</em></div><div class="xwf-o"><span>Best</span><em>Premium</em></div></div>')
    phone = ('<div class="xwf-p"><div class="xwf-pi"><b>Better &middot; Upgraded</b><svg viewBox="0 0 200 50"><path d="M8 34c14-20 22-26 26-20s-10 26-2 26 18-30 26-26-6 22 2 22 14-16 22-16 4 12 12 12 12-8 20-10 8 8 16 8 20-4 32-8"/></svg>'
             '<u>Sign and pay the deposit</u><span>Date held for this month</span></div></div>')
    docs = ('<div class="xwf-dc"><div class="xwf-dd"><b>Material order</b><i></i><i class="s"></i></div><div class="xwf-dd"><b>Job paperwork</b><i></i><i class="s"></i></div>'
            '<span>Filled in from the same numbers</span></div>')
    arr = '<svg class="xwf-ar" viewBox="0 0 60 20"><path d="M2 10 H52 l-6 -5 M52 10 l-6 5"/></svg>'
    return ('<section class="xwf-f"><div class="w">%s</div><div class="w xwf-fr">%s%s%s%s%s%s%s</div>'
            '<div class="w xwf-fl"><p><b>Visit the job.</b> Look at it and note what it needs.</p><p><b>The quote builds itself.</b> Good, Better and Best, priced the way you price.</p>'
            '<p><b>They sign on their phone.</b> They pick an option, sign, and pay the deposit to hold the date.</p><p><b>Materials and paperwork follow.</b> The order list and the job documents fill in from the same numbers.</p></div>'
            '<p class="w xwf-ex2">Example business, sample data</p></section>'
            % (ak_h('From the site visit', 'to a signed quote.'), notes, arr, quote, arr, phone, arr, docs))


def _xwf_one():
    return ak_vgrid('One system,', 'whatever you install or fix.', [
        (mc('Notes to quote', 'Built', '3 options', mc_flow('Visit notes', 'Good, Better, Best', 'o'), 'o'), 'Notes to quote', 'What you saw on site becomes a quote with Good, Better and Best options.'),
        (mc('This week', 'Reminded', '6 visits', mc_cal((0, 6), (2, 3, 9, 10, 16, 17)), 'b'), 'Booked and reminded', 'Serious leads pick a time and show up.'),
        (mc('Material order', 'From the job', 'Job 221', mc_list([('Main material', '15'), ('Fittings', '16'), ('Add-on kit', '1')]), 'g'), 'Material orders', 'Order what each job needs, straight from the job.'),
        (mc('Job paperwork', 'Filled in', 'Ready', mc_doc('Job sheet, 14 Oak St', [92, 70, 54], 'DONE', 'g'), 'p'), 'Job paperwork', 'The documents a job needs, filled in for you.')], 2, cls='xwf-vg')


def _xwf_band():
    return ('<section class="xwf-b"><div class="w xwf-bi"><p><b>Not sure it fits?</b> If you quote jobs, it fits.</p>%s</div></section>' % ak_cta())


WHOFOR = (_xwf_hero() + _xwf_serif() + _xwf_check() + _xwf_flow() + _xwf_one() + _xwf_band() + CL + ak_js()
               + '<script>(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("xjz-seen");io.unobserve(e.target)}})},{threshold:.3});document.querySelectorAll(".xwf-rib").forEach(function(e){io.observe(e)})})();</script>')
