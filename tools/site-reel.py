"""Films a real scroll-through of each finished website for the Websites page.
   python3 tools/site-reel.py <site> <desktop|phone> [fps] [out dir]     (each site is served on this machine first: PORT below)
   Time only moves when a frame is taken (film-clock.js), so nothing stutters."""
import sys, json, subprocess, time
from pathlib import Path
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parent
n, size = sys.argv[1], sys.argv[2]; FPS = int(sys.argv[3]) if len(sys.argv) > 3 else 60; OUT = Path(sys.argv[4] if len(sys.argv) > 4 else R.parent / 'site/media/sites/reel'); OUT.mkdir(parents=True, exist_ok=True)
PORT = {'petrified-giants': 8147, 'little-italy': 8145, 'rueda': 8143, 'main-street': 8144}; ph = size == 'phone'
W, H, D = (390, 560, 2) if ph else (1500, 900, 1600 / 1500)
CAP, RAMP = (460 if ph else 680), .6   # never faster than this (px a second), and this long to get up to speed and to slow down
# small labels that are not part of the design, and lines still waiting for the owner's name
HIDE = {'petrified-giants': '.concept-tag', 'little-italy': '.note', 'rueda': '.sample', 'main-street': 'a[href^="mailto:"]'}[n]
# where it stops: (part of the page, extra px, seconds to get there, seconds to look)
Y = lambda sel, off=0: (sel, off)
T = {
 'petrified-giants': ((2.0, 1.8), [(Y('#tours', -20), 1.5, 1.5), (Y('.guide,#guide,#chad', -10), 1.7, .6), (Y('.guide,#guide,#chad', 250), 1.0, 1.5), (Y('#know,.know', -40), 1.5, 1.2), ('end', 1.7, 2.0)] , [(Y('#tours', -40), 1.3, 1.2), (Y('#tours', 420), 1.1, .7), (Y('#tours', 1000), 1.1, .5), (Y('.guide,#guide,#chad', -40), 1.2, 1.2), (Y('.guide,#guide,#chad', 420), 1.1, 1.0), (Y('#know,.know', -50), 1.3, .9), (Y('.closing', -50), 1.8, 1.8)]),
 'little-italy': ((2.4, 2.2), [(900, 1.4, 1.2), (Y('#menu', 0), 1.3, .5), (Y('#pizza', -70), 1.0, 1.3), (Y('#subs', -70), 1.3, .5), (Y('#beer', -70), 2.0, .1), ('LIQ', 1.2, 1.1), (Y('.word,#word', 0), 1.0, .7), (Y('.since,#since', 0), 1.0, .9), (Y('.hours,#hours', 0), 1.1, 1.3), (Y('.find,#find', 0), 1.4, 1.8)], [(640, 1.2, 1.0), (1010, .9, .4), (Y('#menu', 0), 1.0, .7), (Y('#pizza', -60), .9, 1.1), (Y('#subs', -60), 1.3, .3), (Y('#beer', -60), 1.7, .1), (Y('.word,#word', -380), 1.1, .9), (Y('.since,#since', -20), 1.1, .9), (Y('.hours,#hours', 0), 1.1, 1.3), (Y('.find,#find', 0), 1.6, 1.8)]),
 'rueda': ((3.0, 2.8), [(Y('.ways,#ways', -40), 1.3, 1.1), (Y('.eats,#eats', -20), 1.1, .7), (Y('.eats,#eats', 560), 1.3, .4), (Y('.eats,#eats', 1280), 1.5, .4), (Y('.stops,#stops', -95), 1.6, 1.2), (Y('.cater,#cater', -60), 1.3, 1.2), (Y('.grab,#grab', 420), 1.6, 1.0), (Y('.grab,#grab', 1300), 1.3, .9), (Y('.grab,#grab', 2100), 1.3, .9), (Y('.grab,#grab', 2850), 1.3, 1.0), (Y('.family,#family', -40), 1.7, 1.8)], [(Y('.ways,#ways', -50), 1.1, .9), (Y('.eats,#eats', -50), 1.9, .8), (Y('.eats,#eats', 640), 1.3, .5), (Y('.eats,#eats', 1180), 1.1, .4), (Y('.stops,#stops', -50), 2.0, .9), (Y('.stops,#stops', 160), .7, .9), (Y('.cater,#cater', -50), 1.2, 1.0), (Y('.grab,#grab', -40), 1.7, .5), (Y('.grab,#grab', 330), 1.0, 1.2), (Y('.family,#family', -50), 1.8, 1.8)]),
 'main-street': ((1.6, 1.6), [(1960, 4.6, 1.2), (Y('#website,.website', 270), 2.2, .9), (Y('.flow', -90), 1.3, 2.6), (Y('#start,.start', 235), 1.5, 1.8), (Y('#shop,.shop', 0), 1.6, 1.4), (Y('#get,.get', 40), 1.5, 1.2), (Y('#get,.get', 520), 1.1, .7), (Y('#town,.town', 140), 1.5, .2), (Y('#town,.town', 1270), 3.4, 1.0), (Y('#book,.book', 20), 2.2, 3.2)], [(1270, 3.8, 1.0), (Y('#website,.website', 130), 1.6, .8), (Y('.flow', 60), 1.1, 1.9), (Y('#start,.start', 80), 1.5, 1.6), (Y('#shop,.shop', 0), 1.6, 1.4), (Y('#get,.get', 40), 1.3, 1.0), (Y('#town,.town', 60), 1.7, .2), (Y('#town,.town', 780), 3.0, .8), (Y('#book,.book', 0), 2.0, 2.0), (Y('#book,.book', 520), 1.2, 1.4)]),
}[n]
lead, path = T[0][ph], T[1 + ph]
import math
def glide(T_, r):  # speeds up gently, holds one steady speed, slows down gently: no lurching
    v = 1 / (T_ - r); up = lambda t: v * (t / 2 - r / (2 * math.pi) * math.sin(math.pi * t / r))
    return lambda x: (lambda t: up(t) if t < r else 1 - up(T_ - t) if t > T_ - r else v * (t - r / 2))(x * T_)
VIDEO = "HTMLMediaElement.prototype.play=function(){this.__on=1;return Promise.resolve()};HTMLMediaElement.prototype.pause=function(){};window.__vid=async t=>{for(const v of document.querySelectorAll('video')){const r=v.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;if(v.preload!=='auto'){v.preload='auto';v.load()}if(v.readyState<2)await new Promise(q=>{v.addEventListener('loadeddata',q,{once:true});__film_wait(q,4000)});if(v.duration){const p=new Promise(q=>{v.addEventListener('seeked',q,{once:true});__film_wait(q,500)});v.currentTime=t/1000%v.duration;await p}}};"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-compositing', '--hide-scrollbars'])
    c = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=D, has_touch=ph, is_mobile=ph); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:120]))
    g.add_init_script("window.__film_wait=setTimeout.bind(window);" + VIDEO + (R / 'film-clock.js').read_text() + ";__film.on(1);addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=" + json.dumps(HIDE + '{visibility:hidden!important}html{scroll-behavior:auto!important}*{caret-color:transparent!important}') + ";document.head.append(s)" + (";const w=document.createTreeWalker(document.body,4);for(let t;t=w.nextNode();)t.data=t.data.replace(\"I'm [Founder]. \",'')" if n == 'main-street' else '') + "})")
    g.goto(f'http://127.0.0.1:{PORT[n]}/', wait_until='load'); g.wait_for_timeout(1500)
    g.evaluate("Promise.race([document.fonts.ready,new Promise(q=>__film_wait(q,3000))])")
    enc = ['-crf', '22', '-preset', 'slow', '-level', '3.2' if ph else '4.2', '-refs', '2', '-bf', '1', '-maxrate', '2600k' if ph else '4200k', '-bufsize', '4M', '-g', str(FPS)] if FPS > 20 else ['-crf', '26']
    f = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', *enc, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', str(OUT / f'{n}-{size}.mp4')], stdin=subprocess.PIPE)
    t0 = time.time(); k = [0]; sub = max(1, round(60 / FPS)); pos = [0.0]
    async_js = "async([n,ms,ys])=>{for(let i=0;i<n;i++){if(ys)scrollTo(0,ys[i]);__film.step(document.documentElement,ms);await new Promise(r=>__raf(r))}await __vid(performance.now())}"
    def frame(ys=None): g.evaluate(async_js, [sub, 1000 / 60, ys]); f.stdin.write(g.screenshot(type='jpeg', quality=93)); k[0] += 1
    for _ in range(int(lead * FPS)): frame()
    marks = []
    for to, mv, hold in path:
        mx = g.evaluate('document.documentElement.scrollHeight-innerHeight')
        if to == 'end': y = mx
        elif to == 'LIQ': y = g.evaluate("(()=>{const w=document.querySelector('.word,#word').getBoundingClientRect().top+scrollY;return w-innerHeight+140})()")
        elif isinstance(to, tuple): y = g.evaluate("([q,o])=>{const e=document.querySelector(q);if(!e)throw Error('no '+q);return e.getBoundingClientRect().top+scrollY+o}", list(to))
        else: y = to
        y = max(0, min(mx, round(y))); a = pos[0]; mv = mv if (n == 'main-street' and not marks) else max(2 * RAMP, abs(y - a) / CAP + RAMP); N = int(mv * FPS); ease = glide(N / FPS, min(RAMP, N / FPS / 2))
        for i in range(N): frame([a + (y - a) * ease((i * sub + j + 1) / (N * sub)) for j in range(sub)])
        pos[0] = y
        for _ in range(int(hold * FPS)): frame()
        marks.append((str(to), y, round(k[0] / FPS, 1)))
    b.close(); f.stdin.close(); print(n, size, 'ffmpeg', f.wait(), round(k[0] / FPS, 1), 's', round(time.time() - t0), 's taken', er, marks)
