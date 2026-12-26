# The smoked-violet sheen on the showcase backdrops. Light and shade come from the silver set; colour is held to one narrow
# violet-to-lavender band (Lab hue 298 to 311), strongest in the mid tones and gone in the highlights, so white stays white.
import cv2, numpy as np, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../site/backdrops/')
lab = lambda f: cv2.cvtColor(cv2.imread(D + f).astype(np.float32) / 255, cv2.COLOR_BGR2Lab)
src = lab('04-calendar-lilac-silver.webp')
for n in range(1, 7):
    s = lab(f'silver-{n}.webp'); L = s[..., 0]; h, w = L.shape
    c = cv2.resize(src, (w, h), interpolation=cv2.INTER_AREA)
    if n in (2, 4): c = c[:, ::-1]
    a, b = cv2.GaussianBlur(c[..., 1], (0, 0), 6), cv2.GaussianBlur(c[..., 2], (0, 0), 6)
    warm = np.clip((a - 1) / 11, 0, 1); strength = np.clip(np.hypot(a, b) / 15, 0, 1)
    hue = np.radians(298 + 13 * warm)
    dark = n == 6
    t = L / 100; mid = np.clip(t / (.22 if dark else .4), 0, 1) * np.clip((1.0 - t) / .42, 0, 1) ** .8
    chroma = (22 if dark else 20) * mid * (.34 + .66 * strength)
    out = np.dstack([L, chroma * np.cos(hue), chroma * np.sin(hue)]).astype(np.float32)
    rgb = np.clip(cv2.cvtColor(out, cv2.COLOR_Lab2BGR) * 255 + .5, 0, 255).astype(np.uint8)
    cv2.imwrite(D + f'violet-{n}.webp', rgb, [cv2.IMWRITE_WEBP_QUALITY, 84])
