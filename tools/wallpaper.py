"""Draws the wallpaper behind every window: curved sheets of plaster lying over each other, lit from the upper left. Pure geometry, no photograph and no image model.
   python3 tools/wallpaper.py            writes site/backdrops/stone-1..3.webp and the phone cuts"""
import sys, numpy as np, cv2
from pathlib import Path
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'site/backdrops'
hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
# each sheet: how light it is at its lip, how dark where the next one covers it. Warm stone and silver mist, turn about
TONES = [('#f6f4f0', '#e2dfd9'), ('#f0ede8', '#cbc7bf'), ('#e6e5e1', '#b9b8b4'), ('#dbd8d2', '#a5a19a'), ('#cbcac6', '#8c8c89'), ('#bcb7ae', '#787269')]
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
        lip = np.exp(-np.maximum(dist, 0) / .0011) * (.75 - .4 * bend); col = col + (255 - col) * np.clip(lip, 0, 1)[..., None]
        k_ = np.clip(dist * s / 1.6 + .5, 0, 1)[..., None]; img = img * (1 - k_) + col * k_
    img = cv2.resize(np.clip(img, 0, 255), (w, h), interpolation=cv2.INTER_AREA); g = np.random.default_rng(n).normal(0, 1, (h, w)).astype(np.float32); g = (g * .6 + cv2.GaussianBlur(g, (0, 0), .8) * 1.2)[..., None]
    return np.clip(img + g * 1.6, 0, 255).astype(np.uint8)[..., ::-1]
if __name__ == '__main__':
    for n in SETS:
        cv2.imwrite(str(OUT / f'stone-{n}.webp'), draw(n, 1900, 1290), [cv2.IMWRITE_WEBP_QUALITY, 84]); cv2.imwrite(str(OUT / f'stone-{n}-phone.webp'), draw(n, 760, 1240, True), [cv2.IMWRITE_WEBP_QUALITY, 82])
