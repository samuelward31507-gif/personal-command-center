"""Films the clips at the top of the pages. Serve site/ on :8114 first, then:
   node tools/hero/stage.js && python3 tools/hero/record.py [clip ...] [--only desktop|phone] [--still 0,3,6]
   Writes site/media/hero/CLIP-(desktop|phone).mp4 and .webp (the first frame, which is also the last). To use a recorded film instead, save it under the same two names."""
import subprocess, sys, json, os, cv2, base64
from pathlib import Path
from playwright.sync_api import sync_playwright
HERE = Path(__file__).resolve().parent; SITE = HERE.parent.parent / 'site'; OUT = SITE / 'media/hero'; OUT.mkdir(parents=True, exist_ok=True); FPS = 30
A = sys.argv[1:]; opt = lambda k: A[A.index(k) + 1] if k in A else None
only, still = opt('--only'), opt('--still'); names = [a for i, a in enumerate(A) if not a.startswith('--') and (i == 0 or not A[i - 1].startswith('--'))] or json.loads((SITE / '_stage/clips.json').read_text()); size = json.loads((HERE / 'sizes.json').read_text()) if (HERE / 'sizes.json').exists() else {}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--force-color-profile=srgb'])
    for name in names:
        for kind, w, h, k in (('desktop', 1440, 1400, 2), ('phone', 390, 900, 3)):
            if only and only != kind: continue
            if not still and '--new' in A and (OUT / f'{name}-{kind}.mp4').exists(): continue
            c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=k, is_mobile=kind == 'phone', has_touch=kind == 'phone'); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
            g.goto(f'http://localhost:8114/_stage/{name}.html', wait_until='load'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(500); g.evaluate('start()'); assert not er, er
            r = g.evaluate("(()=>{const e=[...document.querySelectorAll('[data-film]')].find(e=>e.getClientRects().length).getBoundingClientRect();return {x:e.x,y:e.y,width:e.width,height:e.height}})()")
            r = {'x': round(r['x']), 'y': round(r['y']), 'width': round(r['width']) // 2 * 2, 'height': round(r['height']) // 2 * 2}; T = g.evaluate('F.T'); shot = lambda **z: g.screenshot(clip=r, **z)
            if still:
                for t in still.split(','): g.evaluate(f'seek({t})'); shot(path=f'/tmp/hm/s-{name}-{kind}-{t}.png')
                c.close(); continue
            tmp = OUT / f'.{name}-{kind}.mp4'
            f = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '23', '-preset', 'medium', '-tune', 'animation', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', str(tmp)], stdin=subprocess.PIPE)
            cdp = c.new_cdp_session(g)
            for i in range(int(T * FPS)):
                g.evaluate(f'seek({i / FPS})'); f.stdin.write(base64.b64decode(cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': 94, 'optimizeForSpeed': True, 'clip': {**r, 'scale': k}})['data']))
            f.stdin.close(); assert f.wait() == 0; out = OUT / f'{name}-{kind}.mp4'; tmp.rename(out); g.evaluate('seek(0)'); png = f'/tmp/hm/{name}-{kind}.png'; shot(path=png); cv2.imwrite(str(out.with_suffix('.webp')), cv2.imread(png), [cv2.IMWRITE_WEBP_QUALITY, 88]); os.remove(png)
            print(name, kind, r['width'], r['height'], out.stat().st_size // 1024, 'KB +', out.with_suffix('.webp').stat().st_size // 1024, 'KB', flush=True); size = json.loads((HERE / 'sizes.json').read_text()) if (HERE / 'sizes.json').exists() else {}; size[f'{name}-{kind}'] = [r['width'], r['height']]; (HERE / 'sizes.json').write_text(json.dumps(size, indent=1, sort_keys=True)); c.close()
