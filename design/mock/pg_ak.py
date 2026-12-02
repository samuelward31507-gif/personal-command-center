# Attio section kit (prefix ak-). Every product page is composed from these, the way Attio's pages are:
# split/centred heroes, two-tone headings, three-up feature rows with small UI vignettes, tabbed showcases,
# sticky chapter lists, centred serif quotes, dark line bands, big-number proof, numbered steps, card grids, FAQs.
AKNEW = set()
# Pages pass their own words and their own drawings; nothing here is page-specific.
_BZ_I.update({
    'phone': '<path d="M6.5 4h3l1.5 4-2 1.5a10 10 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 6a2 2 0 0 1 2-2z"/>',
    'msg': '<path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17H10l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5z"/>',
    'star': '<path d="m12 4 2.4 5 5.4.7-4 3.7 1 5.4L12 16.2 7.2 18.8l1-5.4-4-3.7 5.4-.7z"/>',
    'doc': '<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z"/><path d="M14 3.5V8h4M9.5 12h5M9.5 15.5h5"/>',
    'cash': '<rect x="3.5" y="6.5" width="17" height="11" rx="1.5"/><circle cx="12" cy="12" r="2.4"/><path d="M6.5 9.5v5M17.5 9.5v5"/>',
    'pin': '<path d="M12 21s-6.5-6.2-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    'moon': '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
    'check': '<path d="m5 12.5 4.5 4.5L19 7.5"/>', 'search': '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
    'filter': '<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/>', 'globe': '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>',
    'cam': '<rect x="3.5" y="7" width="17" height="12" rx="2"/><path d="M8.5 7 10 4.5h4L15.5 7"/><circle cx="12" cy="13" r="3.2"/>',
    'truck': '<path d="M3.5 7h10v9h-10zM13.5 10h4l3 3v3h-7z"/><circle cx="7.5" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
    'repeat': '<path d="M5 10a6 6 0 0 1 10.5-4l2 2M19 14a6 6 0 0 1-10.5 4l-2-2"/><path d="M17.5 4v4h-4M6.5 20v-4h4"/>',
    'mail': '<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="m4 7 8 6 8-6"/>', 'up': '<path d="M12 19V5M6 11l6-6 6 6"/>',
    'heart': '<path d="M12 19.5S4 14.8 4 9.2A4 4 0 0 1 12 7a4 4 0 0 1 8 2.2c0 5.6-8 10.3-8 10.3z"/>', 'flag': '<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>',
    'tool': '<path d="M14.5 5.5a4 4 0 0 0 4.8 5.2l-8.6 8.6a2 2 0 0 1-2.8-2.8l8.6-8.6a4 4 0 0 0-2-2.4z"/>', 'chart': '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',
    'spark': '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>', 'home': '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
})


def ak_ic(k, c=''):
    return _bz_ic(k, c)


def ak_h(a, b='', tag='h2', cls=''):
    return '<%s class="ak-t %s">%s%s</%s>' % (tag, cls, a, (' <span>%s</span>' % b) if b else '', tag)


def ak_win(body, who='', cls=''):
    # an app window in our product: mac dots, mark, a name, the sample-data label
    if 'Cinder Revenue' in body:   # the window already shows the name inside, so the bar keeps just the dots
        return '<div class="ak-win %s"><div class="zz-bar cxa-bar"><i></i><i></i><i></i><u>%s</u></div>%s</div>' % (cls, _EX, body)
    return ('<div class="ak-win %s"><div class="zz-bar"><i></i><i></i><i></i>%s<b>Cinder Revenue</b>%s<u>%s</u></div>%s</div>'
            % (cls, _MK, ('<em>%s</em>' % who) if who else '', _EX, body))


def ak_cta(light=False):
    return '<div class="cta ak-cta">%s%s</div>' % (BOOK, AUDITLINK)


def ak_hero_center(pill, h1, sub, below='', bg='', around='', cls='', after=''):
    # Attio's centred hero: pill, two-line headline, one line, two buttons, then the product (or floating cards around it)
    return ('<section class="ak-hc %s"><div class="w ak-hci %s">%s<div class="ak-hct"><a class="hm-p" href="/free-audit">%s<i></i></a><h1>%s</h1><p>%s</p>%s%s</div></div>%s</section>'
            % (cls, bg, around, pill, h1, sub, ak_cta(), after, ('<div class="w ak-hcb">%s</div>' % below) if below else ''))


def ak_hero_split(pill, h1, sub, right, cls=''):
    return ('<section class="ak-hs %s"><div class="w ak-hsi"><div class="ak-hst"><a class="hm-p" href="/free-audit">%s<i></i></a><h1>%s</h1><p>%s</p>%s</div><div class="ak-hsv">%s</div></div></section>'
            % (cls, pill, h1, sub, ak_cta(), right))


def ak_feature(a, b, cards, cls='', head_center=False):
    # heading, then a ruled row of three: each a dotted vignette with a small piece of product, a bold title, a grey line
    cs = ''.join('<div class="ak-fc"><div class="ak-fv">%s</div><b>%s</b><p>%s</p></div>' % c for c in cards)
    return ('<section class="ak-f %s"><div class="w ak-fi%s">%s</div><div class="ak-fg-wrap"><div class="w ak-fg n%d">%s</div></div></section>'
            % (cls, ' c' if head_center else '', ak_h(a, b), len(cards), cs))


def ak_bigsplit(a, b, points, vis, cls='', flip=False):
    # Attio's "Records carry the real history" split: heading and short points on the left, a big grey panel with product on the right
    ps = ''.join('<div class="ak-bp"><b>%s</b><p>%s</p></div>' % p for p in points)
    return ('<section class="ak-b %s"><div class="w ak-bi%s"><div class="ak-bt">%s<div class="ak-bps">%s</div></div><div class="ak-bv">%s</div></div></section>'
            % (cls, ' flip' if flip else '', ak_h(a, b), ps, vis))


def ak_quote(dark, grey, who, src_name, src_url, cls='', marks=False):
    # serif, centred, the end fading to grey. Our sourced facts are not quotes, so no quote marks unless it is someone's own words
    o, c = ('&ldquo;', '&rdquo;') if marks else ('', '')
    return ('<section class="ak-q %s"><div class="w ak-qi"><p class="ak-qq">%s%s <span>%s</span>%s</p><p class="ak-qa"><b>%s</b><a href="%s" rel="nofollow noopener" target="_blank">%s</a></p></div></section>'
            % (cls, o, dark, grey, c, who, src_url, src_name))


def ak_dark(kicker, h2, cols, art='curtain', cls='', sub=''):
    # Attio's dark "Universal Context" band: line art on top, small kicker, big centred title, five ruled columns
    if art == 'curtain':
        s = ''.join('<path d="M%d 0 V%.1f"/>' % (i * 12, 40 + 185 * math.sin(math.pi * i / 100.0) ** 1.4) for i in range(101))
        svg = '<svg class="ak-dart" viewBox="0 0 1200 230" preserveAspectRatio="none" aria-hidden="true">%s</svg>' % s
    elif art == 'arc':
        svg = ('<svg class="ak-dart arc" viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="akg" x1="0" x2="1"><stop offset="0" stop-color="#266df0" stop-opacity="0"/>'
               '<stop offset=".5" stop-color="#9db8ff"/><stop offset="1" stop-color="#e8a33d" stop-opacity="0"/></linearGradient></defs>'
               '<path class="ak-arc-g" d="M0 260 Q600 -60 1200 260"/><path class="ak-arc-l" d="M0 260 Q600 -60 1200 260"/></svg>')
    else:
        svg = ''
    cs = ''.join('<div>%s<b>%s</b><span>%s</span></div>' % (ak_ic(ic, 'dk'), t, x) for ic, t, x in cols)
    return ('<section class="ak-d %s">%s<div class="w ak-di"><p class="ak-dk">%s</p><h2>%s</h2>%s</div><div class="w ak-dg n%d">%s</div></section>'
            % (cls, svg, kicker, h2, ('<p class="ak-ds">%s</p>' % sub) if sub else '', len(cols), cs))


def ak_tabs(title, tabs, cls='', sub=''):
    # Attio's "Simply powerful customer intelligence": a row of tab names over a tick ruler, one card per tab, cycling on its own
    names = ''.join('<button type="button" class="ak-tn%s" data-t="%d">%s</button>' % (' on' if k == 0 else '', k, t[0]) for k, t in enumerate(tabs))
    panes = ''.join('<div class="ak-tp%s" data-t="%d"><div class="ak-tpt"><h3>%s</h3><p>%s</p></div><div class="ak-tpv">%s</div></div>' % ((' on' if k == 0 else ''), k, t[1], t[2], t[3]) for k, t in enumerate(tabs))
    return ('<section class="ak-tb %s"><div class="w ak-tbi"><h2 class="ak-t c">%s</h2>%s<div class="ak-tr" style="--n:%d">%s<i class="ak-tick" aria-hidden="true"></i></div>'
            '<div class="ak-tps">%s</div></div></section>' % (cls, title, ('<p class="ak-tbs">%s</p>' % sub) if sub else '', len(tabs), names, panes))


def ak_chapters(chapters, cls=''):
    # Attio's homepage platform section: chapter list stuck on the left, each chapter a heading and a big product panel
    nav = ''.join('<a href="#akc%d" data-c="%d"%s>%s</a>' % (k, k, ' class="on"' if k == 0 else '', c[0]) for k, c in enumerate(chapters))
    body = ''.join('<div class="ak-cc" id="akc%d" data-c="%d">%s<div class="ak-cv">%s</div>%s</div>'
                   % (k, k, ak_h(c[1], c[2]), c[3], ('<div class="ak-cpts">%s</div>' % ''.join('<div><b>%s</b><p>%s</p></div>' % p for p in c[4])) if len(c) > 4 else '') for k, c in enumerate(chapters))
    return '<section class="ak-ch %s"><div class="w ak-chi"><nav class="ak-cn" aria-label="Sections">%s</nav><div class="ak-cb">%s</div></div></section>' % (cls, nav, body)


def ak_stat(a, b, big, small, src_name, src_url, left='', cls=''):
    # Attio's "Already doing the work... 76k+": a sentence and some proof on the left, a huge number on the right
    return ('<section class="ak-st %s"><div class="w ak-sti"><div class="ak-stl">%s%s</div><div class="ak-str"><b>%s</b><p>%s</p><a href="%s" rel="nofollow noopener" target="_blank">%s</a></div></div></section>'
            % (cls, ak_h(a, b), left, big, small, src_url, src_name))


def ak_grid4(a, b, cells, cls=''):
    cs = ''.join('<div class="ak-g4c"><p class="ak-lab">[%s]</p>%s<b>%s</b><p>%s</p></div>' % c for c in cells)
    return '<section class="ak-g4 %s"><div class="w ak-g4i"><div class="ak-g4h">%s</div><div class="ak-g4g">%s</div></div></section>' % (cls, ak_h(a, b), cs)


def ak_cards(h2, sub, cards, cls=''):
    # Attio's "Cue the agents": centred title, then two staggered rows of small cards drifting sideways
    def card(c):
        ic, col, t, x = c
        return '<div class="ak-kc">%s<b>%s</b><p>%s</p><em>%s Cinder</em></div>' % (ak_ic(ic, col), t, x, _MK)
    half = (len(cards) + 1) // 2
    r1 = ''.join(card(c) for c in cards); r2 = ''.join(card(c) for c in cards[half:] + cards[:half])   # each row long enough that no card shows twice on screen
    return ('<section class="ak-k %s"><div class="w ak-ki"><h2 class="ak-t c">%s</h2><p class="ak-ks">%s</p></div>'
            '<div class="ak-kw"><div class="ak-kr"><div class="ak-kt">%s%s</div></div><div class="ak-kr rev"><div class="ak-kt">%s%s</div></div></div></section>'
            % (cls, h2, sub, r1, r1, r2, r2))


def ak_steps(a, b, steps, cls=''):
    cs = ''.join('<div><p class="ak-lab">%02d</p><b>%s</b><p>%s</p></div>' % (k + 1, t, x) for k, (t, x) in enumerate(steps))
    return '<section class="ak-sp %s"><div class="w ak-spi">%s<div class="ak-spg n%d">%s</div></div></section>' % (cls, ak_h(a, b), len(steps), cs)


def ak_band(text, cls=''):
    # the grey strip under Ask's hero: one line on the left, the buttons on the right
    return '<section class="ak-bd %s"><div class="w ak-bdi"><p>%s</p>%s</div></section>' % (cls, text, ak_cta())


def ak_faq(title, items, cls=''):
    qs = ''.join('<details class="ak-fq"><summary>%s<i></i></summary><p>%s</p></details>' % q for q in items)
    return '<section class="ak-fa %s"><div class="w ak-fai"><h2 class="ak-t">%s</h2><div>%s</div></div></section>' % (cls, title, qs)


def ak_play(inner, steps, cls=''):
    # a product video drawn live: a cursor moves, clicks, types and drags across the real interface, then it loops.
    # steps: ["move", sel, ms] ["click", sel] ["type", sel, text, ms] ["add", sel, cls, ms] ["rm", sel, cls, ms] ["text", sel, html, ms]
    #        ["wait", ms] ["drag", sel, into_sel, ms, before_sel] ["style", sel, prop, value, ms] ["cur", x%, y%, ms]
    import json, html as _h
    return '<div class="ak-pl %s" data-s="%s">%s</div>' % (cls, _h.escape(json.dumps(steps), quote=True), inner)


def ak_story(a, b, beats, vis, cls=''):
    # text scrolls past on the left while the drawing on the right stays put and builds: the section gets k0..kN as each beat passes
    bs = ''.join('<div class="ak-sob" data-k="%d"><p class="ak-lab">%02d</p><h3>%s</h3><p>%s</p></div>' % (k, k + 1, t, x) for k, (t, x) in enumerate(beats))
    return ('<section class="ak-so %s"><div class="w ak-soh">%s</div><div class="w ak-soi"><div class="ak-sot">%s</div><div class="ak-sov"><div class="ak-sop">%s</div></div></div></section>'
            % (cls, ak_h(a, b), bs, vis))


def ak_js():
    # tabs cycle on their own until someone clicks; chapter list follows the scroll; counters run once in view
    return ('<script>(function(){'
            'document.querySelectorAll(".ak-tb").forEach(function(s){var N=s.querySelectorAll(".ak-tn"),P=s.querySelectorAll(".ak-tp"),r=s.querySelector(".ak-tr"),k=0,t,live=true;'
            'function go(i){k=i;N.forEach(function(e,j){e.classList.toggle("on",j==i)});P.forEach(function(e,j){e.classList.toggle("on",j==i)});r.style.setProperty("--k",i)}'
            'N.forEach(function(e,j){e.addEventListener("click",function(){live=false;clearInterval(t);go(j)})});'
            't=setInterval(function(){if(live)go((k+1)%N.length)},5200)});'
            'document.querySelectorAll(".ak-ch").forEach(function(s){var L=s.querySelectorAll(".ak-cn a"),C=s.querySelectorAll(".ak-cc");'
            'function f(){var m=innerHeight*.45,a=0;C.forEach(function(c,i){if(c.getBoundingClientRect().top<m)a=i});L.forEach(function(l,i){l.classList.toggle("on",i==a)})}'
            'addEventListener("scroll",f,{passive:true});f()});'
            'document.querySelectorAll(".ak-so").forEach(function(s){var B=s.querySelectorAll(".ak-sob");function f(){var m=innerHeight*.58,a=-1;B.forEach(function(b,i){if(b.getBoundingClientRect().top<m)a=i;b.classList.toggle("on",i==a)});B.forEach(function(b,i){s.classList.toggle("sk"+i,i<=a);b.classList.toggle("on",i==a)})}addEventListener("scroll",f,{passive:true});f()});'
            'document.querySelectorAll(".ak-type").forEach(function(e){var P=e.dataset.p.split("|"),k=0,i=0,del=false;'
            'function t(){var w=P[k];if(!del){i++;e.textContent=w.slice(0,i);if(i>=w.length){del=true;return setTimeout(t,2600)}return setTimeout(t,38)}'
            'i-=3;e.textContent=w.slice(0,Math.max(i,0));if(i<=0){del=false;i=0;k=(k+1)%P.length;return setTimeout(t,400)}setTimeout(t,14)}t()});'
            'var CUR=\'<svg viewBox="0 0 24 24"><path d="M5 3l13 8.5-5.6 1.2 3.4 6.6-2.6 1.3-3.4-6.6L5 18z"/></svg>\';'
            'document.querySelectorAll(".ak-pl").forEach(function(R){var S;try{S=JSON.parse(R.dataset.s)}catch(e){return}var init=R.innerHTML,cur,i=0,run=false,vis=false,iv=false,pz=false,T,jst=false,rm=matchMedia("(prefers-reduced-motion: reduce)").matches;if(rm){pz=true;R.classList.add("rm")}function kick(ms){vis=iv&&!document.hidden;if(vis&&!run&&!pz){run=true;clearTimeout(T);T=setTimeout(nx,ms)}}R.addEventListener("pointerdown",function(e){if(e.pointerType=="mouse")return;jst=!R.classList.contains("show-ctl")&&!R.classList.contains("rm");R.classList.add("show-ctl");clearTimeout(R._h);R._h=setTimeout(function(){R.classList.remove("show-ctl")},3000)});document.addEventListener("visibilitychange",function(){kick(200)});'
            'function setup(){cur=document.createElement("i");cur.className="ak-cur";cur.innerHTML=CUR;R.appendChild(cur);put(R.clientWidth*.82,R.clientHeight*.86,0);'
            'var b=document.createElement("button");b.type="button";b.className="ak-pz"+(pz?" off":"");b.setAttribute("aria-label",pz?"Play demo":"Pause demo");'
            'b.addEventListener("click",function(e){e.stopPropagation();if(jst){jst=false;return}pz=!pz;R.classList.remove("rm");b.classList.toggle("off",pz);b.setAttribute("aria-label",pz?"Play demo":"Pause demo");kick(200)});R.appendChild(b)}'
            'function put(x,y,ms){cur.style.transition=ms?"transform "+ms+"ms cubic-bezier(.45,.05,.25,1)":"none";cur.style.transform="translate("+x+"px,"+y+"px)"}'
            'function q(x){return R.querySelector(x)}function at(e){var a=e.getBoundingClientRect(),b=R.getBoundingClientRect();return[a.left-b.left+Math.min(a.width*.5,60),a.top-b.top+a.height*.6]}'
            'function go(ms){T=setTimeout(nx,ms)}'
            'function nx(){if(!vis||pz||document.hidden){run=false;return}if(i>=S.length){i=0;R.style.transition="opacity .4s ease";R.style.opacity=0;return setTimeout(function(){R.innerHTML=init;setup();R.style.opacity=1;go(700)},420)}var s=S[i++],t=s[0],e;'
            'if(t=="move"){e=q(s[1]);if(e){var p=at(e);put(p[0],p[1],s[2]||700)}return go((s[2]||700)+90)}'
            'if(t=="cur"){put(R.clientWidth*s[1]/100,R.clientHeight*s[2]/100,s[3]||700);return go((s[3]||700)+90)}'
            'if(t=="click"){cur.classList.add("dn");e=s[1]&&q(s[1]);if(e){e.classList.add("ak-pr");setTimeout(function(){e.classList.remove("ak-pr")},240)}setTimeout(function(){cur.classList.remove("dn")},200);return go(300)}'
            'if(t=="type"){e=q(s[1]);if(!e)return go(0);var x=s[2],k=0;e.textContent="";e.classList.add("ak-ty");(function f(){e.textContent=x.slice(0,++k);if(k<x.length)T=setTimeout(f,s[3]||34);else{e.classList.remove("ak-ty");go(350)}})();return}'
            'if(t=="add"||t=="rm"){R.querySelectorAll(s[1]).forEach(function(z){z.classList[t=="add"?"add":"remove"](s[2]||"on")});return go(s[3]==null?380:s[3])}'
            'if(t=="text"){e=q(s[1]);if(e)e.innerHTML=s[2];return go(s[3]==null?300:s[3])}'
            'if(t=="style"){e=q(s[1]);if(e)e.style[s[2]]=s[3];return go(s[4]==null?300:s[4])}'
            'if(t=="wait")return go(s[1]);'
            'if(t=="drag"){e=q(s[1]);var to=q(s[2]);if(!e||!to)return go(0);var a=e.getBoundingClientRect(),b4=s[4]?q(s[4]):null;if(s[5])e.style.left=s[5];to.insertBefore(e,b4);var b=e.getBoundingClientRect(),dx=a.left-b.left,dy=a.top-b.top,ms=s[3]||900;'
            'e.style.transition="none";e.style.transform="translate("+dx+"px,"+dy+"px)";e.classList.add("ak-lift");e.getBoundingClientRect();'
            'var p=at(e);put(p[0]+dx,p[1]+dy,0);cur.getBoundingClientRect();e.style.transition="transform "+ms+"ms cubic-bezier(.45,.05,.25,1)";e.style.transform="none";put(p[0],p[1],ms);'
            'setTimeout(function(){e.classList.remove("ak-lift");cur.classList.remove("dn")},ms);return go(ms+120)}'
            'go(0)}'
            'setup();new IntersectionObserver(function(es){es.forEach(function(x){iv=x.isIntersecting;kick(400)})},{threshold:0}).observe(R)});'
            'var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.25});'
            'document.querySelectorAll(".ak-in").forEach(function(e){io.observe(e)})'
            '})()</script>')


# ---------- mini product cards for the four-box grids, in the style of the Invoices hero ----------
_MC_COL = {'b': '#266df1', 'g': '#1a9f4f', 'o': '#e8833a', 'p': '#6e56cf', 'r': '#e5484e'}
def mc(head, chip, val, body, c='b'):
    return ('<div class="ak-mc"><p class="ak-mch"><span class="ak-mht">%s</span>%s</p><span class="ak-mcv">%s</span>%s</div>'
            % (head, ('<span class="ak-mcc %s">%s</span>' % (c, chip)) if chip else '', val, body))
def mc_bars(vals, c='b', labels=None, hi=-1):
    col = _MC_COL.get(c, c); mx = max(vals) or 1
    bars = ''.join('<span class="ak-mbi" style="height:%d%%;background:%s;opacity:%s"></span>' % (max(4, v * 100 / mx), col, '1' if (k == hi or hi < 0 and k == len(vals) - 1) else '.45') for k, v in enumerate(vals))
    lab = ('<p class="ak-mcl">%s</p>' % ''.join('<span class="ak-mll">%s</span>' % l for l in labels)) if labels else ''
    return '<div class="ak-mcb">%s</div>%s' % (bars, lab)
def mc_line(vals, c='b', labels=None):
    col = _MC_COL.get(c, c); mx, mn = max(vals), min(vals); n = len(vals) - 1
    pts = ' '.join('%.1f,%.1f' % (k * 200 / n, 44 - (v - mn) * 38 / ((mx - mn) or 1)) for k, v in enumerate(vals))
    lx, ly = pts.split(' ')[-1].split(',')
    lab = ('<p class="ak-mcl">%s</p>' % ''.join('<span>%s</span>' % l for l in labels)) if labels else ''
    return ('<svg class="ak-mcs" viewBox="0 0 200 48" preserveAspectRatio="none"><polyline points="%s" fill="none" stroke="%s" stroke-width="2" vector-effect="non-scaling-stroke"/>'
            '<circle cx="%s" cy="%s" r="3.5" fill="#fff" stroke="%s" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>%s' % (pts, col, lx, ly, col, lab))
def mc_rows(rows):
    # (label, right, percent, colour)
    return '<div class="ak-mcr">%s</div>' % ''.join('<p class="ak-mrr"><span class="ak-mrl">%s</span><span class="ak-mrt"><span class="ak-mrf" style="width:%d%%;background:%s"></span></span><span class="ak-mrv" style="color:%s">%s</span></p>' % (l, p, _MC_COL.get(c, c), _MC_COL.get(c, c), r) for l, r, p, c in rows)
def mc_list(items):
    # (left, right)
    return '<div class="ak-mci">%s</div>' % ''.join('<p class="ak-mir"><span class="ak-mil">%s</span><span class="ak-miv">%s</span></p>' % it for it in items)
def mc_chips(items, c='b'):
    return '<div class="ak-mcp">%s</div>' % ''.join('<span class="ak-mpc">%s</span>' % t for t in items)
def mc_cal(off_cols=(0,), booked=()):
    # a month as a small drawing: Sundays hatched off, booked days filled
    days = 'SMTWTFS'
    head = ''.join('<text x="%d" y="9" text-anchor="middle">%s</text>' % (14 + c * 28, d) for c, d in enumerate(days))
    cells = ''
    for k in range(28):
        c, r = k % 7, k // 7
        cls = 'off' if c in off_cols else ('bk' if k in booked else '')
        cells += '<rect class="%s" x="%d" y="%d" width="24" height="14" rx="3"/>' % (cls, 2 + c * 28, 16 + r * 19)
    return ('<svg class="ak-mck2" viewBox="0 0 196 92"><defs><pattern id="akh" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="4" fill="#e3e6ea"/></pattern></defs>%s%s</svg>' % (head, cells))


# ---- visual grid (Dec 1): the Invoices "every angle" grid as a kit part. Every cell is a real product card on a dotted panel.
def ak_vgrid(a, b, cells, cols=4, cls='', dark=False):
    # cells: (visual_html, title, text)
    c = ''.join('<div class="ak-vgc"><div class="ak-vgv">%s</div><b>%s</b><p>%s</p></div>' % x for x in cells)
    return ('<section class="ak-vg %s%s"><div class="w ak-vgh">%s</div><div class="w ak-vgg ak-vg%d">%s</div>'
            '<p class="w ak-vgx">Example business, sample data</p></section>' % (cls, ' dk' if dark else '', ak_h(a, b), cols, c))


def mc_chat(msgs):
    # (side 'i'|'o', text)
    return '<div class="ak-mct">%s</div>' % ''.join('<span class="ak-mcb%s">%s</span>' % (' o' if s == 'o' else '', t) for s, t in msgs)


def mc_steps(items, c='b'):
    # (time, text, done)
    col = _MC_COL.get(c, c)
    return '<div class="ak-mst">%s</div>' % ''.join('<p class="ak-msr"><span class="ak-msd" style="%s"></span><span class="ak-mstm">%s</span><span class="ak-mstx">%s</span></p>'
                                                    % (('background:%s;border-color:%s' % (col, col)) if d else '', t, x) for t, x, d in items)


def mc_toggles(items):
    # (label, on)
    return '<div class="ak-mtg">%s</div>' % ''.join('<p class="ak-mtr"><span>%s</span><span class="ak-mts%s"></span></p>' % (l, ' on' if o else '') for l, o in items)


def mc_flow(a, b, c='b'):
    col = _MC_COL.get(c, c)
    return ('<div class="ak-mfl"><span class="ak-mfa">%s</span><span class="ak-mfx" style="--c:%s"><i></i></span><span class="ak-mfb" style="border-color:%s;color:%s">%s</span></div>' % (a, col, col, col, b))


def mc_doc(title, lines, stamp='', c='g'):
    col = _MC_COL.get(c, c)
    return ('<div class="ak-mdc"><span class="ak-mdt">%s</span>%s%s</div>' % (title, ''.join('<span class="ak-mdl" style="width:%d%%"></span>' % w for w in lines),
            ('<span class="ak-mds" style="color:%s;border-color:%s">%s</span>' % (col, col, stamp)) if stamp else ''))
