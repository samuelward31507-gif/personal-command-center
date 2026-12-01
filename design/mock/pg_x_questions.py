# Questions, rebuilt (Dec 1) as a help centre: live search, most-asked cards, sticky categories with counts. Data: QGROUPS (the existing 60 answers). Prefix xqa-.
AKNEW.add('questions')

def _xqa():
    total = sum(len(q) for _, q in QGROUPS)
    cols = ['b', 'p', 'o', 'g', 'r', 'b', 'p', 'o', 'g']
    chips = ''.join('<a class="xqa-chip %s" href="#qa-%d">%s<em>%d</em></a>' % (cols[i % 9], i, h.rstrip('.'), len(q)) for i, (h, q) in enumerate(QGROUPS))
    top = QGROUPS[0][1][:4]
    tc = ''.join('<div class="xqa-top"><span>%02d</span><b>%s</b><p>%s</p></div>' % (k + 1, q, a) for k, (q, a) in enumerate(top))
    mx = max(len(q) for _, q in QGROUPS)
    nav = ''.join('<a href="#qa-%d" data-g="%d"><span>%s</span><i><u class="%s" style="width:%d%%"></u></i><em>%d</em></a>' % (i, i, h.rstrip('.'), cols[i % 9], len(q) * 100 / mx, len(q)) for i, (h, q) in enumerate(QGROUPS))
    def qrow(q, a):
        if ':' in q and len(q.split(':')[0]) < 32:
            tag, qq = q.split(':', 1)
            q = '<em class="xqa-tag">%s</em>%s' % (tag, qq)
        return '<details class="xqa-q"><summary>%s<i></i></summary><p>%s</p></details>' % (q, a)
    groups = ''.join('<div class="xqa-g" id="qa-%d" data-g="%d"><h2>%s<span>%d</span></h2>%s</div>' % (i, i, h.rstrip('.'), len(q), ''.join(qrow(*x) for x in q)) for i, (h, q) in enumerate(QGROUPS))
    hero = ('<section class="xqa-h"><div class="w xqa-hi"><a class="hm-p" href="/free-audit">Questions<i></i></a><h1>Straight answers.</h1>'
            '<p>%d questions owners ask before they book, answered plainly. If yours is not here, ask it on the call.</p>'
            '<label class="xqa-s"><svg viewBox="0 0 20 20"><circle cx="9" cy="9" r="6"/><path d="M14 14 L18 18"/></svg><input type="search" placeholder="Search %d answers, like &lsquo;contract&rsquo; or &lsquo;recording&rsquo;" aria-label="Search the answers"><kbd>/</kbd></label>'
            '<div class="xqa-chips">%s</div></div></section>' % (total, total, chips))
    most = '<section class="xqa-m"><div class="w"><p class="xqa-k">Asked most</p><div class="xqa-tops">%s</div></div></section>' % tc
    body = ('<section class="xqa-b"><div class="w xqa-bi"><aside class="xqa-nav"><p>Browse</p>%s<div class="xqa-ask"><b>Not here?</b><span>Ask it on your free audit call, or ask the assistant.</span>%s</div></aside>'
            '<div class="xqa-list">%s<p class="xqa-none">Nothing matches that yet. Ask it on the call and we will answer it straight.</p></div></div></section>' % (nav, BOOK, groups))
    js = ('<script>(function(){var inp=document.querySelector(".xqa-s input"),gs=[].slice.call(document.querySelectorAll(".xqa-g")),none=document.querySelector(".xqa-none"),nav=document.querySelectorAll(".xqa-nav a");'
          'document.addEventListener("keydown",function(e){if(e.key=="/"&&document.activeElement!=inp){e.preventDefault();inp.focus()}});'
          'inp.addEventListener("input",function(){var t=inp.value.trim().toLowerCase(),any=0;gs.forEach(function(g){var n=0;g.querySelectorAll(".xqa-q").forEach(function(q){var m=!t||q.textContent.toLowerCase().indexOf(t)>-1;q.hidden=!m;if(m)n++;if(t&&m)q.open=true;if(!t)q.open=false});g.hidden=!n;any+=n});none.style.display=any?"none":"block"});'
          'var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){nav.forEach(function(a){a.classList.toggle("on",a.dataset.g==e.target.dataset.g)})}})},{rootMargin:"-40% 0px -55% 0px"});gs.forEach(function(g){io.observe(g)})})();</script>')
    return hero + most + body + js

QUESTIONS = _xqa() + CL + ak_js()
