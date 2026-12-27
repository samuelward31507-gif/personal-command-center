"""Draws the wallpaper behind every window: curved sheets lying over each other, lit from the upper left. Pure geometry, no photograph and no image model.
   python3 tools/wallpaper.py            writes site/backdrops/wave-<page>-1..3.webp and the phone cuts, one locked set of colors per page"""
import sys, numpy as np, cv2
from pathlib import Path
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'site/backdrops'
hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
# each sheet: how light it is at its lip, how dark where the next one covers it. Six sheets, one family of colors per page
PAGES = {
 'home':       [('#e9ddcf', '#cdb8a0'), ('#d9bfa1', '#a98360'), ('#cfc4b6', '#93836f'), ('#b98d63', '#7c5638'), ('#a4917d', '#665443'), ('#8a6040', '#4b301e')],   # warm stone, amber
 'online':     [('#d3ddd5', '#adbfb2'), ('#a3b8a9', '#6d8675'), ('#aebcc0', '#72848a'), ('#7b9684', '#4a6354'), ('#7d9096', '#4a5c62'), ('#526f5e', '#2a3d32')],   # sage, mineral slate
 'marketing':  [('#eed8cb', '#d6b09b'), ('#dba68b', '#ab6b4e'), ('#dcbfae', '#a5806c'), ('#bf7452', '#82432a'), ('#b58d79', '#765141'), ('#8f4c32', '#4d2417')],   # terracotta, warm clay
 'sales':      [('#d6dee9', '#adbbcf'), ('#a2b4ce', '#667da0'), ('#bcc5cf', '#7e8a98'), ('#6e89b3', '#3f5880'), ('#8693a3', '#525f70'), ('#476089', '#223352')],   # cobalt slate, cool steel
 'operations': [('#ddd4da', '#b9a9b4'), ('#b8a1b1', '#7f6677'), ('#c0b8b5', '#837a77'), ('#8d7085', '#574253'), ('#8d8481', '#565050'), ('#67495f', '#33232f')],   # smoked plum, warm graphite
 'sites':      [('#f1e9dd', '#dccfbd'), ('#e2d2bd', '#bfa78c'), ('#ddd6cc', '#ada295'), ('#cbb397', '#97795c'), ('#b8aea1', '#7e7367'), ('#a98d70', '#64503d')],   # champagne, warm neutral
 'slate':      [('#333940', '#1f2328'), ('#2c3239', '#14171b'), ('#353a40', '#1a1d21'), ('#262b31', '#0f1215'), ('#2e3338', '#14171a'), ('#20252a', '#0a0c0e')] }   # charcoal, obsidian: full-color websites sit on this
LIP = {'slate': .22}  # how bright the lit edge is; 1 on the light pages
TONES = []; GLOW = 1.0
SETS = {  # direction the sheets step in (degrees), bend, second bend, their phases, where each sheet starts (0 = light corner, 1 = dark corner)
 1: (62, .150, .040, .55, 1.9, [.19, .40, .60, .80]), 2: (122, .140, .045, 2.5, .6, [.21, .44, .63, .83]), 3: (80, .165, .035, 3.9, 3.0, [.30, .47, .66, .84]) }
def draw(n, w, h, tall=False):
    deg, a1, a2, p1, p2, cuts = SETS[n]; W, H = w * 2, h * 2; y, x = np.mgrid[0:H, 0:W].astype(np.float32); s = float(np.hypot(W, H)); x = (x - W / 2) / s; y = (y - H / 2) / s
    if tall: deg = 90 + (deg - 90) * .55
    c, k = np.cos(np.radians(deg)), np.sin(np.radians(deg)); u = x * c + y * k; v = -x * k + y * c; span = (abs(c) * W + abs(k) * H) / s
    sheet = lambda i, q: u / span + .5 - q + a1 * (1 - .10 * i) * np.sin(2.5 * v + p1 + .34 * i) + a2 * np.sin(6.2 * v + p2 + .8 * i)   # > 0 where the sheet lies
    t = np.clip(u / span + .5, 0, 1)[..., None]; img = hx(TONES[0][0]) * (1 - t) + hx(TONES[0][1]) * t
    for i, q in enumerate(cuts):
        d = sheet(i, q); gy, gx = np.gradient(d); px = np.hypot(gx, gy) * s; dist = d / np.maximum(px, 1e-4) * 1.0; a, b = map(hx, TONES[i + 1])   # real distance to the lip
        out = np.maximum(-dist, 0); sh = .20 * np.exp(-out / .005) + .22 * np.exp(-out / .022) + .19 * np.exp(-out / .075)
        img = img * (1 - (sh * (dist <= 0))[..., None] * np.array([.84, .89, .96], np.float32))
        f = np.clip(dist / .27, 0, 1); bend = np.clip(.5 - .5 * (gx * -.62 + gy * .78) / np.maximum(np.hypot(gx, gy), 1e-9), 0, 1)   # which way this stretch of the lip faces the light
        roll = np.sin(np.clip(dist / .052, 0, 1) * np.pi) * .035; m = np.clip(f ** .85 * .95 + (bend - .5) * .30, 0, 1)[..., None]; col = (hx(TONES[i + 1][0]) * (1 - m) + b * m) * (1 + roll[..., None])
        lip = np.exp(-np.maximum(dist, 0) / .0011) * (.75 - .4 * bend); col = col + (255 - col) * np.clip(lip * GLOW, 0, 1)[..., None]
        k_ = np.clip(dist * s / 1.6 + .5, 0, 1)[..., None]; img = img * (1 - k_) + col * k_
    img = cv2.resize(np.clip(img, 0, 255), (w, h), interpolation=cv2.INTER_AREA); g = np.random.default_rng(n).normal(0, 1, (h, w)).astype(np.float32); g = (g * .6 + cv2.GaussianBlur(g, (0, 0), .8) * 1.2)[..., None]
    return np.clip(img + g * 1.6, 0, 255).astype(np.uint8)[..., ::-1]
if __name__ == '__main__':
    only = [a for a in sys.argv[2:]]
    for name, TONES in PAGES.items():
        if only and name not in only: continue
        GLOW = LIP.get(name, 1.0)
        for n in SETS:
            cv2.imwrite(str(OUT / f'wave-{name}-{n}.webp'), draw(n, 1900, 1290), [cv2.IMWRITE_WEBP_QUALITY, 84]); cv2.imwrite(str(OUT / f'wave-{name}-{n}-phone.webp'), draw(n, 760, 1240, True), [cv2.IMWRITE_WEBP_QUALITY, 82])
