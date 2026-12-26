"""Records a film that has its own page (tools/film-src/<name>/index.html): the page draws any moment with __at(t), camera included.
   python3 tools/film-scene.py [--draft] [--only desktop|mobile] [--out site/assets/video] [--stills 0,1.5,3 file.png]
   Drawn larger than the film and scaled down, 60 fps, no sound; sizes and encoder as in tools/film-record.py."""
import argparse, base64, re, subprocess, time
from pathlib import Path
import cv2, numpy as np
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parent.parent
a = argparse.ArgumentParser(); a.add_argument('--at', default='http://localhost:8114'); a.add_argument('--slot', default='hero-tour'); a.add_argument('--scene', default='home'); a.add_argument('--only', default=''); a.add_argument('--out', default=str(R / 'site/assets/video')); a.add_argument('--draft', action='store_true'); a.add_argument('--stills', nargs=2); a.add_argument('--desktop', default='1080x560'); a.add_argument('--mobile', default='358x650'); a = a.parse_args()
OUT = Path(a.out); OUT.mkdir(parents=True, exist_ok=True); OVER, DST, FPS = (1, 1, 30) if a.draft else (1.35, 2, 60)
src = (R / 'tools/film-record.py').read_text(); exec(src[src.index('X264 = '):src.index('\n', src.index('X264 = '))]); exec(src[src.index('LIMIT = '):src.index('def moves(')])
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for phone in (False, True):
        if a.only and a.only != ('mobile' if phone else 'desktop'): continue
        w, h = map(int, (a.mobile if phone else a.desktop).split('x')); t0 = time.time(); vw, vh = w * DST, h * DST; name = a.slot + ('-mobile' if phone else '')
        g = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=DST * OVER); g.route('**/__scene/**', lambda r: r.fulfill(path=str(R / 'tools/film-src' / a.scene / 'index.html'))); er = []; g.on('pageerror', lambda e: er.append(str(e)))
        g.goto(a.at + '/__scene/'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(500); assert not er, er; T = g.evaluate('__T'); cdp = g.context.new_cdp_session(g)
        def shot(t):
            g.evaluate('t=>__at(t)', t); d = cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': 98, 'optimizeForSpeed': True})['data']; i = cv2.imdecode(np.frombuffer(base64.b64decode(d), np.uint8), 1); return i if i.shape[:2] == (vh, vw) else cv2.resize(i, (vw, vh), interpolation=cv2.INTER_AREA)
        if a.stills:
            I = [shot(float(t)) for t in a.stills[0].split(',')]; n = 7 if phone else 3; I += [np.zeros_like(I[0])] * (-len(I) % n); cv2.imwrite(a.stills[1].replace('.png', '-m.png' if phone else '.png'), cv2.vconcat([cv2.hconcat([cv2.copyMakeBorder(x, 3, 3, 3, 3, 0, value=(90, 0, 90)) for x in I[k:k + n]]) for k in range(0, len(I), n)])); continue
        tmp = OUT / f'.{name}.part.mp4'; p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{vw}x{vh}', '-framerate', str(FPS), '-i', '-', '-an', '-vf', 'scale=out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p', *X264, '-preset', 'ultrafast', '-crf', '9', str(tmp)], stdin=subprocess.PIPE); n = round(T * FPS); first = shot(0)
        for i in range(n): p.stdin.write(cv2.cvtColor(shot(i / FPS), cv2.COLOR_BGR2RGB).tobytes())
        p.stdin.close(); assert p.wait() == 0
        fin = OUT / f'.{name}.fin.mp4'; crf = squeeze(tmp, fin, T, phone); tmp.unlink(); fin.replace(OUT / f'{name}.mp4'); cv2.imwrite(str(OUT / f'{name}.webp'), first, [cv2.IMWRITE_WEBP_QUALITY, 90]); print(name, f'{vw}x{vh}', T, crf, round((OUT / f'{name}.mp4').stat().st_size / 1e6, 2), 'MB', round(time.time() - t0), 's', flush=True)
