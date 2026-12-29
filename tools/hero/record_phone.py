"""The phone cut of a CRM film: the same film, filmed close. A 4:5 frame follows the cursor across the desktop stage, so the words stay readable on a phone.
   Serve site/ on :8114 and run node tools/hero/stage.js first, then: python3 tools/hero/record_phone.py NAME [...] [--out DIR]
   Writes NAME-phone.mp4 (1080x1350, 60 fps, same length as the desktop film) and NAME-phone.webp (its first frame)."""
import subprocess, sys, base64, numpy as np
from pathlib import Path
from playwright.sync_api import sync_playwright
HERE = Path(__file__).resolve().parent; SITE = HERE.parent.parent / 'site'; A = sys.argv[1:]
OUT = Path(A[A.index('--out') + 1]) if '--out' in A else SITE / 'media/film'; names = [a for i, a in enumerate(A) if not a.startswith('--') and (i == 0 or A[i - 1] != '--out')]
W, H, K, FPS = 432, 540, 2.5, 60  # the frame on the stage, and how much it is enlarged: 1080x1350
with sync_playwright() as p:
    b = p.chromium.launch(args=['--force-color-profile=srgb'])
    for name in names:
        c = b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=K); g = c.new_page()
        g.goto(f'http://localhost:8114/_stage/{name}.html', wait_until='load'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(700); g.evaluate('start()')
        g.add_style_tag(content='.co{display:none!important}')  # the caption sits under the player on a phone, not in the picture
        T = g.evaluate('F.L || F.T'); N = int(T * FPS); first = g.evaluate('Math.min(...C.path.filter(q=>q.t>0).map(q=>q.t))')
        # pass one: where the cursor is on every frame
        pos = np.array(g.evaluate(f"(()=>{{const o=[],c=document.querySelector('.cu');for(let i=0;i<{N};i++){{seek(i/{FPS});const r=c.getBoundingClientRect();o.push([r.x,r.y])}}return o}})()"), float)
        t = np.arange(N) / FPS; home = np.array([212 * 1.0 + 64 + W / 2 - 20, 66 + H / 2 - 30])  # at rest: the top of the page beside the menu
        w = np.clip((t - first + .4) / .8, 0, 1) * np.clip((T - 1.6 - t) / .8, 0, 1); w = w * w * (3 - 2 * w); tgt = home + (pos - home) * w[:, None]
        k = np.exp(-.5 * (np.arange(-90, 91) / 34.0) ** 2); k /= k.sum(); pad = np.concatenate([np.repeat(tgt[:1], 90, 0), tgt, np.repeat(tgt[-1:], 90, 0)])
        sm = np.stack([np.convolve(pad[:, i], k, 'valid') for i in (0, 1)], 1); x = np.clip(sm[:, 0] - W / 2, 0, 1280 - W); y = np.clip(sm[:, 1] - H * .46, 0, 720 - H)
        tmp = OUT / f'.{name}-phone.mp4'; cdp = c.new_cdp_session(g)
        f = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', "scale=1080:1350:flags=lanczos,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-tune', 'animation', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', str(tmp)], stdin=subprocess.PIPE)
        for i in range(N):
            g.evaluate(f'seek({i / FPS})'); shot = base64.b64decode(cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': 94, 'optimizeForSpeed': True, 'clip': {'x': float(x[i]), 'y': float(y[i]), 'width': W, 'height': H, 'scale': K}})['data'])
            if i == 0: (OUT / f'.{name}-phone-0.jpg').write_bytes(shot)
            f.stdin.write(shot)
        f.stdin.close(); assert f.wait() == 0; out = OUT / f'{name}-phone.mp4'; tmp.rename(out)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(OUT / f'.{name}-phone-0.jpg'), '-vf', 'scale=1080:1350:flags=lanczos', '-quality', '88', str(OUT / f'{name}-phone.webp')], check=True); (OUT / f'.{name}-phone-0.jpg').unlink()
        print(name, 'phone', out.stat().st_size // 1024, 'KB', round(T, 2), 's', flush=True); c.close()
    b.close()
