"""Records the films for the site, one exact frame at a time, from the working screens themselves.
   python3 tools/film-record.py [--at http://localhost:8114] [--only desktop|mobile] [--scale 2] [--out site/assets/video] slot slot ...
   Each film opens on the poster, plays once and comes back to the poster, so it loops without a seam. 60 fps, no sound.
   Needs playwright, Pillow and ffmpeg. Then run: node tools/films.mjs"""
import argparse, io, json, math, os, subprocess, time, base64
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parent.parent
a = argparse.ArgumentParser(); a.add_argument('--at', default='http://localhost:8114'); a.add_argument('--only', default=''); a.add_argument('--scale', type=float, default=2); a.add_argument('--out', default=str(R / 'site/assets/video')); a.add_argument('--fps', type=int, default=60); a.add_argument('slots', nargs='*'); a = a.parse_args()
S = json.load(open(R / 'site/assets/video/manifest.json'))['slots']; CLOCK = (R / 'tools/film-clock.js').read_text() + (R / 'tools/film-scripts.js').read_text(); OUT = Path(a.out); OUT.mkdir(parents=True, exist_ok=True)
HOLD, END, LO, HI = 1.0, 1.2, 8.6, 13.6
# camera: how far in (or across, in px) the window moves by the middle of the film. Everything else is locked.
CAM = {'hero-tour': (1.04, -10, 0), 'what-we-build': (1.03, -14, -14), 'websites-hero': (1.05, 0, -6), 'websites-phone': (1.02, 0, 0), 'website-chat': (1.03, -12, 0), 'booking-rules': (1.05, 8, 0), 'invoicing-paid': (1.02, 0, -10), 'reports-eye': (1.03, 0, 0), 'lead-vetting': (1.02, -14, 0), 'job-photos': (1.02, -16, 0), 'custom-builds-week': (1.02, -14, 0), 'quote-followup-thread': (1.02, 0, -8)}
FIND = "const b=document.querySelector(`[data-video-slot=\"${s}\"]`),h=b.dataset.host&&b.querySelector(b.dataset.host)||b;"
X264 = ['-c:v', 'libx264', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
CSS = "[data-go]{visibility:hidden!important}.vs-d,.vs-p,.vs-c,#cs,[data-cinder-ask],.ofr,.of-t{display:none!important}*{caret-color:transparent!important}"
def film(b, s, page, phone):  # a tall window keeps long frames in view; two frames size themselves by the window, so they get the real one
    W, H = (390, 844) if phone else (1440, 900); t0 = time.time()
    c = b.new_context(viewport={'width': W, 'height': H if s in ('hero-tour', 'sites-reel') and not phone else H + 700}, is_mobile=phone, has_touch=phone, device_scale_factor=a.scale); g = c.new_page()
    g.add_init_script("localStorage.setItem('cinder.offer.signed','1')"); g.add_init_script(CLOCK)
    g.route('**/assets/video/manifest.json*', lambda r: r.fulfill(json={'slots': {}}))
    g.route('**/__film/*', lambda r: r.fulfill(path=str(R / 'tools/film-src' / r.request.url.split('/')[-1])))
    def dry(k):
        return g.evaluate("([s,k])=>{" + FIND + "__film.on(k);b.querySelector('.vs-p').click();let n=0;while(b.dataset.vs==='playing'&&n<3000){__film.step(b,1000/60);n++}return n/60}", [s, k])
    def load():
        g.goto(a.at + page + ('?' if '?' not in page else '&') + 'film=1'); g.add_style_tag(content=CSS); g.wait_for_load_state('networkidle'); g.wait_for_timeout(500)
        r = g.evaluate("s=>{" + FIND + "h.scrollIntoView({block:'center',behavior:'instant'});}", s); g.wait_for_timeout(1300)
        g.evaluate("""s=>{%s for(const x of document.querySelectorAll('body *')){const p=getComputedStyle(x).position;if((p==='fixed'||p==='sticky')&&!h.contains(x)&&!x.contains(h))x.style.setProperty('visibility','hidden','important')}}""" % FIND, s)
    load(); own = g.evaluate("s=>(window.__scripts[s]||{}).T||0", s); k = 1
    if not own:
        T = dry(1); want = min(max(T, LO - HOLD - END), HI - HOLD - END)
        if abs(want - T) > .05: k = want / T; load(); T = dry(k)
        load()
    q = g.evaluate("s=>{" + FIND + "const r=h.getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,rad:getComputedStyle(h).borderRadius}}", s)
    ev = lambda v: int(v * a.scale) // 2 * 2; vw, vh = ev(q['width']), ev(q['height']); name = s + ('-mobile' if phone else '')
    x0, y0 = round(q['x'] * a.scale) / a.scale, round(q['y'] * a.scale) / a.scale
    cdp = c.new_cdp_session(g); clip = {'x': x0, 'y': y0, 'width': vw / a.scale, 'height': vh / a.scale, 'scale': a.scale}
    def shot(f='jpeg'):
        return base64.b64decode(cdp.send('Page.captureScreenshot', {'format': f, **({'quality': 96} if f == 'jpeg' else {}), 'clip': clip, 'captureBeyondViewport': False, 'optimizeForSpeed': f == 'jpeg'})['data'])
    g.evaluate("([s,k])=>{" + FIND + "__film.on(k);window.__b=b;window.__w=h!==b?h.firstElementChild:b.querySelector(':scope>.bh-f,:scope>.fw,:scope>.wd,:scope>.y-win')||b}", [s, k])
    # the corners are cut by the frame on the page, so the film itself is square
    g.evaluate("s=>{" + FIND + "h.style.borderRadius='0'}", s)
    if own: g.evaluate("async([s,m])=>{window.__sc=window.__scripts[s];await __sc.init(__b,m);await new Promise(r=>__raf(r))}", [s, phone]); g.wait_for_timeout(300); g.evaluate('__sc.at(0,__b)')
    cam = CAM.get(s); total = round((own or HOLD + T + END) * a.fps); tmp = OUT / f'.{name}.part.mp4'
    first = Image.open(io.BytesIO(shot('png'))).convert('RGB').crop((0, 0, vw, vh)); 
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(a.fps), '-i', '-', '-an', '-vf', f'format=gbrp,crop={vw}:{vh}:0:0,scale=out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p', '-r', str(a.fps), *X264, '-preset', 'ultrafast', '-crf', '8', str(tmp)], stdin=subprocess.PIPE)
    last = shot(); shots = 0; tail = []
    for n in range(total):
        if not own and n == round(HOLD * a.fps): g.evaluate("__b.querySelector('.vs-p').click()")
        ch = g.evaluate("([z,x,y,m,t])=>{let d=__film.step(__b,m);if(t>=0){const k=__sc.at(t,__b);d=d||k!==window.__k;window.__k=k}if(z)__w.style.transform=`translate(${x}px,${y}px) scale(${z})`;return d}", [*( (lambda e: (1 + (cam[0] - 1) * e, cam[1] * e, cam[2] * e))((1 - math.cos(2 * math.pi * n / total)) / 2) if cam and not phone else (0, 0, 0)), 1000 / a.fps, n / a.fps if own else -1])
        if n and (ch or cam and not phone): last = shot(); shots += 1
        if n < total - 12: p.stdin.write(last)
        else:
            e = (n - (total - 12) + 1) / 12; o = io.BytesIO(); im = Image.open(io.BytesIO(last)).convert('RGB').crop((0, 0, vw, vh)); Image.blend(im, first, e).save(o, 'JPEG', quality=96, subsampling=0); p.stdin.write(o.getvalue())
    p.stdin.close(); assert p.wait() == 0, name
    # as sharp as the size allows: about 3 MB on a computer, 1.5 MB on a phone
    fin = OUT / f'.{name}.fin.mp4'
    for crf in (19, 22, 25, 28, 30):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-an', *X264, '-pix_fmt', 'yuv420p', '-preset', 'slow' if crf == 19 else 'medium', '-tune', 'animation', '-crf', str(crf), '-movflags', '+faststart', str(fin)], check=True)
        if fin.stat().st_size < (1.6e6 if phone else 3.2e6): break
    tmp.unlink(); os.replace(fin, OUT / f'{name}.mp4'); first.save(OUT / f'{name}.webp', quality=90, method=6); c.close()
    print(f"{name} {vw}x{vh} {total / a.fps:.1f}s k={k:.2f} shots={shots} crf={crf} {(OUT / f'{name}.mp4').stat().st_size / 1e6:.2f}MB in {time.time() - t0:.0f}s", flush=True)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for s in a.slots or list(S):
        for phone in (False, True):
            if a.only and a.only != ('mobile' if phone else 'desktop'): continue
            try: film(b, s, S[s]['page'], phone)
            except Exception as e: print('FAILED', s, phone, str(e)[:300], flush=True)
