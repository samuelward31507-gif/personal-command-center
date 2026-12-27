"""Films the opening of a real site build, one exact frame at a time, for the window on /sites.
   python3 tools/intro-record.py NAME URL SECONDS [--at 2026-12-28T23:30:00-05:00] [--hide CSS-SELECTOR] [--say CSS-SELECTOR=WORDS] [--only phone]
   Writes site/media/sites/intro/NAME-(desktop|phone).mp4 and the last frame beside it as .webp. The page's clock is stepped by hand, so nothing is dropped or guessed."""
import subprocess, sys, tempfile, os
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT = Path(__file__).resolve().parent.parent / 'site/media/sites/intro'; OUT.mkdir(exist_ok=True); FPS = 60
CLOCK = """(at) => { let now = 0, id = 0; const base = at ? Date.parse(at) : Date.now(), q = new Map(), raf = new Map(), D = Date, live = new Map();
  window.performance.now = () => now; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(base + now); } static now() { return base + now; } };
  window.setTimeout = (f, t = 0, ...a) => { q.set(++id, { f, a, t: now + Math.max(0, +t || 0) }); return id; }; window.clearTimeout = i => { q.delete(i); };
  window.setInterval = (f, t = 0, ...a) => { t = Math.max(8, +t || 0); q.set(++id, { f, a, t: now + t, every: t }); return id; }; window.clearInterval = window.clearTimeout;
  window.requestAnimationFrame = f => { raf.set(++id, f); return id; }; window.cancelAnimationFrame = i => { raf.delete(i); };
  const hold = () => document.getAnimations().forEach(a => { if (!live.has(a) && a.playState !== 'finished') { a.pause(); live.set(a, 0); a.currentTime = 0; } });
  window.__hold = hold; window.__step = async dt => { hold(); now += dt; for (const [a, t] of live) { const n = t + dt, end = a.effect ? a.effect.getComputedTiming().endTime : 0; if (n >= end) { live.delete(a); a.currentTime = end; try { a.finish(); } catch (e) { /* endless */ } } else { live.set(a, n); a.currentTime = n; } }
    for (const [i, x] of [...q].sort((a, b) => a[1].t - b[1].t)) if (x.t <= now && q.has(i)) { if (x.every) x.t += x.every; else q.delete(i); typeof x.f === 'function' && x.f(...x.a); }
    const r = [...raf]; raf.clear(); r.forEach(([, f]) => f(now)); await null; await Promise.resolve(); hold(); }; }"""
name, url, secs = sys.argv[1], sys.argv[2], float(sys.argv[3]); hide = sys.argv[sys.argv.index('--hide') + 1] if '--hide' in sys.argv else None; say = sys.argv[sys.argv.index('--say') + 1].rsplit('=', 1) if '--say' in sys.argv else None; at = sys.argv[sys.argv.index('--at') + 1] if '--at' in sys.argv else None
with sync_playwright() as p:
    b = p.chromium.launch(args=['--force-color-profile=srgb'])
    for kind, w, h, k in [x for x in (('desktop', 1440, 864, 1.25), ('phone', 390, 560, 2)) if '--only' not in sys.argv or x[0] == sys.argv[sys.argv.index('--only') + 1]]:
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=k, is_mobile=kind == 'phone', has_touch=kind == 'phone')
        warm = c.new_page(); warm.goto(url); warm.wait_for_timeout(1500); warm.close()  # fonts and pictures are in the cache before the first frame
        g = c.new_page(); g.add_init_script(f'({CLOCK})({at!r})'.replace('(None)', '(null)')); g.goto(url, wait_until='load'); hide and g.add_style_tag(content=hide + '{display:none!important}'); say and g.evaluate('([q,w])=>document.querySelectorAll(q).forEach(e=>{e.textContent=w})', say); g.evaluate('__hold()'); g.wait_for_timeout(700)
        tmp = OUT / f'.{name}-{kind}.mp4'
        f = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', str(tmp)], stdin=subprocess.PIPE)
        for i in range(int(secs * FPS)):
            f.stdin.write(g.screenshot(type='jpeg', quality=94)); g.evaluate(f'__step({1000 / FPS})')
        f.stdin.close(); assert f.wait() == 0; out = OUT / f'{name}-{kind}.mp4'; tmp.rename(out)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-sseof', '-0.05', '-i', str(out), '-update', '1', '-frames:v', '1', '-quality', '82', str(out.with_suffix('.webp'))], check=True)
        print(name, kind, out.stat().st_size // 1024, 'KB', out.with_suffix('.webp').stat().st_size // 1024, 'KB', flush=True); c.close()
