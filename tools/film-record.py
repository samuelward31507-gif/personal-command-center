"""Records the films for the site from the working screens: every picture is exact, and a camera moves over them.
   python3 tools/film-record.py [--at http://localhost:8114] [--only desktop|mobile] [--out site/assets/video] slot slot ...
   The screen is drawn larger than the film, one step of its own clock at a time. The camera then pushes in to what is happening (up to 1.35x), pans to
   the next thing, and lets the rest fall slightly out of focus; the window and the glass behind it move at different speeds. It opens and closes on the
   poster, so it loops without a cut. 60 fps, no sound. Needs playwright, opencv, numpy and ffmpeg. Then run: node tools/films.mjs"""
import argparse, json, os, subprocess, time, base64
from pathlib import Path
import cv2, numpy as np
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parent.parent
a = argparse.ArgumentParser(); a.add_argument('--at', default='http://localhost:8114'); a.add_argument('--only', default=''); a.add_argument('--out', default=str(R / 'site/assets/video')); a.add_argument('--wide', type=int, default=980); a.add_argument('--cover', action='store_true'); a.add_argument('--draft', action='store_true'); a.add_argument('--master', action='store_true'); a.add_argument('slots', nargs='*'); a = a.parse_args()
S = json.load(open(R / 'site/assets/video/manifest.json'))['slots']; CLOCK = (R / 'tools/film-clock.js').read_text() + (R / 'tools/film-scripts.js').read_text(); OUT = Path(a.out); OUT.mkdir(parents=True, exist_ok=True)
FPS, HOLD, END, LO, HI = 60, 1.0, 1.7, 9.0, 14.0
SRC, DST = (1.3, 1) if a.draft else (2.6, 2)   # drawn at, and shown at
COVER = {  # covers that need more than a gap: the button gets the map, or the space between two messages, to itself
    'local-search': '.v-pack{align-self:start!important;width:482px!important;max-width:none!important}.v-map{height:300px!important}.v-ask{position:absolute!important;left:236px;top:392px;width:268px;margin:0!important;transform:none!important}', 'local-search-mobile': '.v-pack{align-self:start!important}.v-map{height:300px!important}.v-ask{transform:translateY(118px)}',
    'reviews-ask': '.v-ph{margin-top:-62px!important}.v-ph .l{margin-top:140px!important}.v-rc{transform:translateY(152px)}', 'reviews-ask-mobile': '.v-ph .l{margin-top:104px!important}.v-rc{transform:translateY(84px)}'}
CLEAR = """r=>{const H=__h.getBoundingClientRect(),X=H.left+H.width/2,Y=H.top+H.height/2,A=H.width*H.height,out=[];
const near=q=>{const dx=Math.max(q.left-X,0,X-q.right),dy=Math.max(q.top-Y,0,Y-q.bottom);return q.width>1&&dx*dx+dy*dy<r*r};
const w=document.createTreeWalker(__h,NodeFilter.SHOW_TEXT),hit=new Set();for(let n;n=w.nextNode();){if(!n.data.trim())continue;const p=n.parentElement,s=getComputedStyle(p);if(s.visibility==='hidden'||+s.opacity===0||p.closest('svg'))continue;const g=document.createRange();g.selectNodeContents(n);if([...g.getClientRects()].some(near))hit.add(p)}
for(const v of __h.querySelectorAll('svg'))if(near(v.getBoundingClientRect())&&v.getBoundingClientRect().width<40)hit.add(v);
const off=b=>{if(b.dataset.off)return;b.dataset.off=1;b.style.setProperty('visibility','hidden','important');for(const k of b.querySelectorAll('*'))k.style.setProperty('visibility','hidden','important');out.push((b.textContent||b.tagName).trim().slice(0,26))};
const card=(x,s)=>parseFloat(s.borderRadius)>5&&(s.backgroundColor!=='rgba(0, 0, 0, 0)'||s.boxShadow!=='none'||s.backgroundImage!=='none');
for(const e of hit){let b=e,big=null;for(let x=e;x&&x!==__h;x=x.parentElement){const q=x.getBoundingClientRect(),s=getComputedStyle(x),a=q.width*q.height/A,row=q.height<=Math.min(92,H.height*.27)&&/flex|grid|list-item/.test(s.display);
if(a>.27&&!(row&&a<.3)){if(a<.42&&card(x,s))big=x;break}if(row||a<=.17&&q.height<=H.height*.34&&(card(x,s)||s.display==='block'&&x.matches('p,h2,h3,li,blockquote')))b=x;else if(card(x,s))big=x}
const top=b.getBoundingClientRect().top;off(b);if(big)for(const k of big.children){const r=k.getBoundingClientRect();if(!k.contains(b)&&r.top>=top-2&&k.textContent.trim())off(k)}}
return [...new Set(out)]}"""
REAL = ('hero-tour', 'sites-reel', 'websites-hero')  # these size themselves by the window, so they get a real one
FIND = "const b=document.querySelector(`[data-video-slot=\"${s}\"]`),h=b.dataset.host&&b.querySelector(b.dataset.host)||b;"
X264 = ['-c:v', 'libx264', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
CSS = "[data-go]{visibility:hidden!important}.vs-d,.vs-p,.vs-c,#cs,[data-cinder-ask],.cof-k,.ofr,.of-t{display:none!important}*{caret-color:transparent!important}.cur{transition:transform .72s cubic-bezier(.62,.02,.2,1),opacity .2s!important}" + (R / 'tools/film-flat.css').read_text().replace('.vs-d,.vs-p,.vs-c,', '')
# what the screen is showing right now: the part its own script has just turned on
FOCUS = """window.__focus=(b,h)=>{const H=h.getBoundingClientRect(),d=b.matches('[data-run]')?b:b.querySelector('[data-run]');let L=[],key='';
const li=[...b.querySelectorAll('.tm>li.on')].pop(),pn=b.querySelector('.wb-p.on');
if(b.dataset.videoSlot==='missed-call'){key='m'+(b.querySelectorAll('.tm>li.on').length);if(li)L=[li.querySelector('b'),b.querySelector('.nw time'),b.querySelector('.nw b')]}
else if(pn){key='p'+pn.id;L=[pn.querySelector('.wb-c')]}
else if(b.dataset.videoSlot==='dispatch'&&d){key='d'+d.dataset.at;L=[...b.querySelectorAll('.y-dr'+(d.dataset.at==='1'?' i.long,.y-dr i[class*=sh]':''))]}
else if(d&&d.dataset.at!==undefined){const n=d.dataset.at;key='d'+n;L=[...d.querySelectorAll('[data-on],[data-to],[data-lit]')].filter(e=>e.dataset.on===n||e.dataset.on==='='+n||e.dataset.to===n||e.dataset.lit===n)}
else if(b.dataset.reel){const v=[...b.querySelectorAll(b.dataset.reel)].filter(e=>e.classList.contains('rl-i')&&!e.classList.contains('rl-o'));key='r'+v.length;L=v.slice(-1)}
else{const n=b.querySelector('.rl .now');if(n){key='f'+[...n.parentNode.children].indexOf(n)+(b.querySelector('.stopped')?'x':'');L=b.querySelector('.stopped')?[...b.querySelectorAll('.fu-b,.fu-h')]:[n,b.querySelector('.fu-m .on')].filter(Boolean)}}
let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const e of L){if(getComputedStyle(e).visibility==='hidden')continue;const r=e.getBoundingClientRect();if(r.width<2)continue;x0=Math.min(x0,r.left);y0=Math.min(y0,r.top);x1=Math.max(x1,r.right);y1=Math.max(y1,r.bottom)}
x0=Math.max(x0,H.left);y0=Math.max(y0,H.top);x1=Math.min(x1,H.right);y1=Math.min(y1,H.bottom);return x1>x0&&y1>y0?[key,[x0-H.left,y0-H.top,x1-x0,y1-y0]]:[key,null]};
window.__rect=(e,h)=>{if(!e)return null;if(Array.isArray(e)&&typeof e[0]==='number')return e;const H=h.getBoundingClientRect(),q=[].concat(e).map(x=>x.getBoundingClientRect()),l=Math.min(...q.map(r=>r.left)),t=Math.min(...q.map(r=>r.top));return [l-H.left,t-H.top,Math.max(...q.map(r=>r.right))-l,Math.max(...q.map(r=>r.bottom))-t]};"""
PZ = 1.14; TIGHT = {'quote-followup': 1.05, 'integrations': 1.06}  # phone frames whose lines run close to the edge
LIMIT = 3.45e6, 1.75e6  # bytes on a computer, on a phone
SLOW = ['-preset', 'medium', '-x264-params', 'aq-mode=3:aq-strength=1.3:psy-rd=1.2,0.1:deblock=-1,-1:keyint=240:rc-lookahead=60',  # favours dark hairlines and small type
        '-pix_fmt', 'yuv420p', '-profile:v', 'high']
def squeeze(src, fin, secs, phone):  # as sharp as the size allows: constant quality when it fits, two passes at the exact size when it doesn't
    run = lambda *x: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-an', *X264, *x], check=True)
    if a.draft: run('-preset', 'ultrafast', '-crf', '20', '-pix_fmt', 'yuv420p', str(fin)); return 20
    top = LIMIT[phone]
    run(*SLOW, '-crf', '20', '-movflags', '+faststart', str(fin))
    if fin.stat().st_size <= top: return 20
    rate, log = int(top * 8 / secs * .985), str(fin) + '.log'
    run(*SLOW, '-b:v', str(rate), '-pass', '1', '-passlogfile', log, '-f', 'null', '/dev/null')
    for _ in range(3):  # the second pass can land a little over: aim lower until it fits
        run(*SLOW, '-b:v', str(rate), '-pass', '2', '-passlogfile', log, '-movflags', '+faststart', str(fin))
        if fin.stat().st_size <= top: break
        rate = int(rate * top / fin.stat().st_size * .985)
    for x in Path(fin.parent).glob(Path(log).name + '*'): x.unlink()
    return f'2-pass {rate // 1000}k'
def moves(log, W, H, phone, end):  # one camera move per step, never two on top of each other
    out, last = [(0, None, 1)], -9
    for t, r in log:
        t = max(t + HOLD - .12, HOLD + .25)
        if r is None: continue
        if t - last < 1.15 and len(out) > 1 and out[-1][1]:
            p = out[-1][1]; x, y = min(p[0], r[0]), min(p[1], r[1]); out[-1] = (out[-1][0], [x, y, max(p[0] + p[2], r[0] + r[2]) - x, max(p[1] + p[3], r[1] + r[3]) - y], out[-1][2])
        else: out.append((t, r, PZ if phone else 1.08 if W < 640 else 1.35)); last = t
    return out + [(end, None, 1)]
def aim(r, zmax, W, H, phone):
    if r is None: return W / 2, H / 2, 1.0, W, H
    z = max(1.05, min(zmax, (.96 if phone else .74) * W / r[2], .8 * H / r[3])) if zmax > 1.02 else 1; cx, cy = r[0] + r[2] / 2, r[1] + r[3] / 2
    return W / 2 if phone and r[2] < W * .8 and zmax < 1.15 else cx * .86 + W / 2 * .14, cy * .86 + H / 2 * .14, z, r[2], r[3]
def film(b, s, page, phone):
    global PZ; PZ = TIGHT.get(s, 1.14)
    W, H = (390, 844) if phone else (a.wide, 900); t0 = time.time()
    c = b.new_context(viewport={'width': W, 'height': H if s in REAL and not phone else H + 700}, is_mobile=phone, has_touch=phone, device_scale_factor=2); g = c.new_page()
    g.add_init_script("localStorage.setItem('cinder.offer.signed','1')"); g.add_init_script(CLOCK); g.add_init_script(FOCUS)
    g.route('**/assets/video/manifest.json*', lambda r: r.fulfill(json={'slots': {}}))
    g.route('**/__film/*', lambda r: r.fulfill(path=str(R / 'tools/film-src' / r.request.url.split('/')[-1])))
    def dry(k):
        return g.evaluate("([s,k])=>{" + FIND + "__film.on(k);b.querySelector('.vs-p').click();let n=0,L=[],q='';while(b.dataset.vs==='playing'&&n<3000){__film.step(b,1000/60);n++;const f=__focus(b,h);if(f[0]!==q&&f[1]){q=f[0];L.push([n/60,f[1]])}}return [n/60,L]}", [s, k])
    def load():
        g.goto(a.at + page + '?film=1'); g.add_style_tag(content=CSS); g.wait_for_load_state('networkidle'); g.wait_for_timeout(500)
        g.evaluate("s=>{" + FIND + "h.scrollIntoView({block:'center',behavior:'instant'});}", s); g.wait_for_timeout(1300)
        g.evaluate("""s=>{%s for(const x of document.querySelectorAll('body *')){const p=getComputedStyle(x).position;if((p==='fixed'||p==='sticky')&&!h.contains(x)&&!x.contains(h))x.style.setProperty('visibility','hidden','important')}}""" % FIND, s)
    load(); own = g.evaluate("s=>(window.__scripts[s]||{}).T||0", s); k = 1; T = 0; log = []
    if not own:
        T, log = dry(1); want = min(max(T, LO - HOLD - END), HI - HOLD - END)
        if abs(want - T) > .05: k = want / T; load(); T, log = dry(k)
        load()
    q = g.evaluate("s=>{" + FIND + "const r=h.getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height}}", s)
    vw, vh = [int(v * DST) // 2 * 2 for v in (q['w'], q['h'])]; fw, fh = vw / DST, vh / DST; name = s + ('-mobile' if phone else '')
    cdp = c.new_cdp_session(g); clip = {'x': q['x'], 'y': q['y'], 'width': fw, 'height': fh, 'scale': SRC}
    def shot(f='jpeg'):
        d = cdp.send('Page.captureScreenshot', {'format': f, **({'quality': 97} if f == 'jpeg' else {}), 'clip': clip, 'captureBeyondViewport': False, 'optimizeForSpeed': f == 'jpeg'})['data']
        return cv2.imdecode(np.frombuffer(base64.b64decode(d), np.uint8), cv2.IMREAD_COLOR)
    g.evaluate("([s,k])=>{" + FIND + "__film.on(k);window.__b=b;window.__h=h;h.style.borderRadius='0'}", [s, k])
    cams = moves(log, fw, fh, phone, HOLD + T - .05); deep = False; ride = None
    if own:
        cams = g.evaluate("async([s,m])=>{window.__sc=window.__scripts[s];await __sc.init(__b,m);await new Promise(r=>__raf(r));return (__sc.cam?__sc.cam(__b,m):[]).map(x=>[x[0],__rect(x[1],__h),x[2]||1,x[3]||0])}", [s, phone]); cams = [(0, None, 1, 0)] + [tuple(x) for x in cams]; deep = phone and g.evaluate('!!__sc.dof'); g.wait_for_timeout(300); g.evaluate('__sc.at(0,__b)')
    total = round((own or HOLD + T + END) * FPS); src = shot('png'); sh, sw = src.shape[:2]
    # the window and what is behind it, so they can move apart
    win = None if phone else g.evaluate("()=>{const w=__h===__b&&__b.querySelector(':scope>.bh-f,:scope>.fw,:scope>.wd,:scope>.y-win');if(!w||[...__b.querySelectorAll('[data-on],[data-to],[data-lit],[data-at]')].some(x=>!w.contains(x)&&!x.contains(w))||[...__b.querySelectorAll('button,[role=tab]')].some(x=>!w.contains(x)&&!x.matches('.vs-p,.vs-c')))return null;const H=__h.getBoundingClientRect(),r=w.getBoundingClientRect();if(r.width>H.width*.985)return null;return [r.left-H.left,r.top-H.top,r.width,Math.min(r.height,H.bottom-r.top),parseFloat(getComputedStyle(w).borderRadius)||0]}")
    if win:
        g.evaluate("()=>{const w=__b.querySelector(':scope>.bh-f,:scope>.fw,:scope>.wd,:scope>.y-win');w.style.setProperty('visibility','hidden','important');w.dataset.hid='1';for(const e of w.querySelectorAll('*'))e.style.setProperty('visibility','hidden','important');for(const e of __b.querySelectorAll('.cur'))e.style.opacity=0}"); plate = shot('png')
        g.evaluate("()=>{const w=__b.querySelector('[data-hid]');w.style.removeProperty('visibility');for(const e of w.querySelectorAll('*'))e.style.removeProperty('visibility');for(const e of __b.querySelectorAll('.cur'))e.style.opacity=1}"); src = shot('png')
        x, y, w, hh, rad = [v * SRC for v in win]; alpha = np.zeros((sh, sw), np.uint8); x0, y0, x1, y1, r = round(x), round(y), round(x + w) - 1, round(y + hh) - 1, max(1, round(rad))
        cv2.rectangle(alpha, (x0 + r, y0), (x1 - r, y1), 255, -1); cv2.rectangle(alpha, (x0, y0 + r), (x1, y1 - r), 255, -1)
        for X in (x0 + r, x1 - r):
            for Y in (y0 + r, y1 - r): cv2.circle(alpha, (X, Y), r, 255, -1, cv2.LINE_AA)
        q4 = cv2.resize(alpha, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); shade = cv2.resize(cv2.GaussianBlur(np.roll(q4, int(7 * SRC / 2), 0), (0, 0), 7 * SRC), (sw, sh)); plate = cv2.multiply(plate, cv2.cvtColor(255 - (shade * .5).astype(np.uint8), cv2.COLOR_GRAY2BGR), scale=1 / 255)
    gy, gx = np.mgrid[0:vh // 4, 0:vw // 4].astype(np.float32) * 4
    def view(img, cx, cy, z, flags=cv2.INTER_CUBIC):
        hw, hh_ = fw / 2 / z, fh / 2 / z; cx, cy = min(max(cx, hw), fw - hw), min(max(cy, hh_), fh - hh_); m = DST / SRC * z
        return cv2.warpAffine(img, np.float32([[m, 0, vw / 2 - cx * DST * z + (m - 1) / 2], [0, m, vh / 2 - cy * DST * z + (m - 1) / 2]]), (vw, vh), flags=flags, borderMode=cv2.BORDER_REPLICATE), cx, cy
    def frame(img, st):
        cx, cy, z, rw, rh = st; out, X, Y = view(img, cx, cy, z)
        if win:
            zb = 1 + (z - 1) * .45; bg, _, _ = view(plate, fw / 2 + (X - fw / 2) * .45, fh / 2 + (Y - fh / 2) * .45, zb, cv2.INTER_LINEAR); al, _, _ = view(alpha, cx, cy, z, cv2.INTER_LINEAR); f = al.astype(np.float32) / 255; out = cv2.blendLinear(out, bg, f, 1 - f)
        d = min(1, max(0, (z - 1.03) / .13 if deep else (z - 1.07) / .2)); d = d * d * (3 - 2 * d)
        if d > .01:  # what the camera is not looking at goes soft and a little darker
            ox, oy = (cx - X) * z * DST + vw / 2, (cy - Y) * z * DST + vh / 2; ax, ay = max(rw * z * DST * .62, vw * .2), max(rh * z * DST * .72, vh * .26)
            e = np.sqrt(((gx - ox) / ax) ** 2 + ((gy - oy) / ay) ** 2); m = np.clip((1.75 - e) / .75, 0, 1); m = cv2.resize((1 - d * (1 - m * m * (3 - 2 * m))).astype(np.float32), (vw, vh))
            soft = cv2.resize(out, (vw // 4, vh // 4), interpolation=cv2.INTER_AREA); soft = cv2.resize(cv2.convertScaleAbs(cv2.GaussianBlur(soft, (0, 0), 1.15 * DST / 2), alpha=.8), (vw, vh), interpolation=cv2.INTER_CUBIC); out = cv2.blendLinear(out, soft, m, 1 - m)
        return out
    if a.cover:  # the still a paused film waits on: whole bubbles, lines or buttons step aside where the play button sits, so it never cuts a sentence
        g.evaluate('([w,h])=>{__h.style.height=h+"px";__h.style.overflow="hidden"}', [q['w'], q['h']]); g.add_style_tag(content=COVER.get(name, 'i{}')); g.wait_for_timeout(200)
        show = 338 if phone else min(780, 560 * q['w'] / q['h']); gone = g.evaluate(CLEAR, (54 if phone else 60) * q['w'] / show); src = shot('png'); cv2.imwrite(str(OUT / f'{name}-cover.webp'), frame(src, np.array(aim(None, 1, fw, fh, phone), float)) if not win else view(src, fw / 2, fh / 2, 1)[0], [cv2.IMWRITE_WEBP_QUALITY, 90]); c.close(); print(name, gone, flush=True); return
    tmp = OUT / f'.{name}.part.mp4'
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{vw}x{vh}', '-framerate', str(FPS), '-i', '-', '-an', '-vf', 'scale=out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p', *X264, '-preset', 'ultrafast', '-crf', '9', str(tmp)], stdin=subprocess.PIPE)
    st = np.array(aim(None, 1, fw, fh, phone), float); v = np.zeros(5); w0 = 4.6; first = frame(src, st); before = src; shots = 0; prev = None; n0 = round(HOLD * FPS)
    for n in range(total):
        t = n / FPS
        if not own and n == n0: before = src; g.evaluate("__b.querySelector('.vs-p').click()")
        ch = g.evaluate("([m,t])=>{let d=__film.step(__b,m);if(t>=0){const k=__sc.at(t,__b);d=d||k!==window.__k;window.__k=k}return d}", [1000 / FPS, t if own else -1])
        if n and ch: src = shot(); shots += 1
        tgt = [x for x in cams if x[0] <= t][-1]; goal = np.array(aim(tgt[1], tgt[2], fw, fh, phone))
        if len(tgt) > 3 and tgt[3]:  # a planned move: eases in and out over its own time
            if ride is None or ride[0] != tgt[0]: ride = (tgt[0], st.copy())
            e = min(1, (t - tgt[0]) / tgt[3]); s_ = e * e * e * (e * (6 * e - 15) + 10); st = ride[1] + (goal - ride[1]) * s_; v[:] = 1 if e < 1 else 0
        else:
          for _ in range(4): v += ((goal - st) * w0 * w0 - 2 * w0 * v) / (FPS * 4); st = st + v / (FPS * 4)  # a heavy camera: eases in, never overshoots
        e = (n - n0) / 30 if not own else 1
        img = src if e >= 1 or n < n0 else cv2.addWeighted(src, e * e * (3 - 2 * e), before, 1 - e * e * (3 - 2 * e), 0)  # rewind to the start as a dissolve, not a cut
        still = prev is not None and not ch and e >= 1 and np.abs(v).max() < .02 and n < total - 24
        if not still: prev = frame(img, st if np.abs(goal - st).max() > .01 else goal)
        o = prev
        if n >= total - 24: e = (n - (total - 24) + 1) / 24; o = cv2.addWeighted(first, e, prev, 1 - e, 0)
        p.stdin.write(cv2.cvtColor(o, cv2.COLOR_BGR2RGB).tobytes())
    p.stdin.close(); assert p.wait() == 0, name
    fin = OUT / f'.{name}.fin.mp4'; crf = squeeze(tmp, fin, total / FPS, phone)
    if a.master: os.replace(tmp, OUT / f'{name}.master.mp4'); tmp.touch()
    tmp.unlink(); os.replace(fin, OUT / f'{name}.mp4'); cv2.imwrite(str(OUT / f'{name}.webp'), first, [cv2.IMWRITE_WEBP_QUALITY, 90]); c.close()
    print(f"{name} {vw}x{vh} {total / FPS:.1f}s k={k:.2f} moves={len(cams) - 1} shots={shots} crf={crf} {(OUT / f'{name}.mp4').stat().st_size / 1e6:.2f}MB in {time.time() - t0:.0f}s", flush=True)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for s in a.slots or list(S):
        for phone in (False, True):
            if a.only and a.only != ('mobile' if phone else 'desktop'): continue
            try: film(b, s, S[s]['page'], phone)
            except Exception as e: print('FAILED', s, phone, str(e)[:400], flush=True)
