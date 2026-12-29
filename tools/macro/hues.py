# One colour scheme per smaller page: the pillar's own backdrop photographs, turned to a hue of their own.
# Eleven hues from emerald round to red (no orange, yellow or lime) in three tones (vivid, dusty, deep): 33 schemes, and neighbours in the sidebar land far apart.
import json, sys, colorsys, numpy as np
from PIL import Image
R = '/tmp/wt-blk/site/backdrops/'
PAGES = json.load(open('/tmp/wt-blk/tools/macro/hue-pages.json'))  # [[page, set], ...] in sidebar order
HUES = [150, 170, 190, 210, 228, 246, 264, 284, 306, 330, 352]; TONES = [(1, 1), (.58, 1.04), (.86, .74)]
def rot(a, sat=1, val=1):
    th = np.deg2rad(a); c, s = np.cos(th) * sat, np.sin(th) * sat
    T = np.array([[.299, .587, .114], [.596, -.274, -.322], [.211, -.523, .312]]); Ti = np.linalg.inv(T)
    return Ti @ np.array([[val, 0, 0], [0, c, -s], [0, s, c]]) @ T
def dom(im):
    a = np.asarray(im.convert('RGB').resize((80, 64)), float) / 255; hs = []
    for r, g, b in a.reshape(-1, 3):
        h, s, v = colorsys.rgb_to_hsv(r, g, b)
        if s > .3 and v > .25: hs.append(h * 360)
    hs = np.deg2rad(hs); return np.rad2deg(np.arctan2(np.sin(hs).mean(), np.cos(hs).mean())) % 360
out = {}
for i, (page, st) in enumerate(PAGES):
    if page.startswith('_'): continue  # a slot left empty on purpose, so a hue that turns part of the picture orange is not used
    target = HUES[(i * 4) % 11]; sat, val = TONES[i % 3]
    for k, src in enumerate((1, 4, 2, 5)):
        for suf in ('', '-phone'):
            im = Image.open(f'{R}petal-{st}-{src}{suf}.webp').convert('RGB')
            if suf == '': d = (target - dom(im))
            M = rot(-d, sat, val)  # YIQ rotation runs the other way round the wheel
            a = np.asarray(im, float) @ M.T
            Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(f'{R}petal-x-{page}-{k + 1}{suf}.webp', quality=84, method=6)
    out[page] = [target, i % 3]
json.dump(out, open('/tmp/wt-blk/tools/macro/hues.json', 'w'), indent=0); print(len(out), 'pages')
