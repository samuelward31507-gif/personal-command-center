"""Draws favicon.ico, the tab icon and the home-screen icons from site/assets/cinder-logo.svg. Run after that file changes.
   needs: playwright (chromium), pillow.   python3 tools/logo/icons.py [output folder]
   The mark is smoked glass, made for black, so every picture icon sits on a black tile."""
import base64, io, pathlib, re, sys
from PIL import Image
from playwright.sync_api import sync_playwright
SITE = pathlib.Path(__file__).resolve().parents[2] / "site"
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else SITE
logo = (SITE / "assets/cinder-logo.svg").read_text()
src = "data:image/svg+xml;base64," + base64.b64encode(logo.encode()).decode()
# The drawing spans 7.1 to 56.9 across and 3.2 to 60.8 down, so it is centred already.
# name, size, how much of the tile the 64-unit drawing fills
ICONS = [("icon/apple-touch-icon.png", 180, .72), ("apple-touch-icon.png", 180, .72), ("icon/icon-192.png", 192, .74), ("icon/icon-512.png", 512, .74), ("icon/icon-maskable-192.png", 192, .56), ("icon/icon-maskable-512.png", 512, .56), ("icon/avatar-1024.png", 1024, .56)]
# Tab icon: the bare mark on a dark tab, the same mark on a black tile on a light tab.
body = re.sub(r"<!--.*?-->\s*", "", logo[logo.index(">") + 1:logo.rindex("</svg>")], flags=re.S)
(OUT / "icon").mkdir(parents=True, exist_ok=True)
(OUT / "icon/favicon.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><style>.tile{display:none}@media (prefers-color-scheme:light){.tile{display:block}.m{transform:translate(8px,8px) scale(.75)}}</style><rect class="tile" width="64" height="64" rx="14" fill="#000"/><g class="m">' + body.strip() + "</g></svg>\n")
with sync_playwright() as p:
    page = p.chromium.launch().new_page()
    def tile(size, fill, round_=0):
        page.set_viewport_size({"width": size, "height": size}); m = round(size * fill)
        page.set_content(f'<html style="background:transparent"><body style="margin:0;display:grid;place-items:center;height:100vh;background:#000;border-radius:{round_}px"><img src="{src}" width="{m}" height="{m}">')
        page.wait_for_function("document.images[0].complete")
        return page.screenshot(omit_background=bool(round_))
    for name, size, fill in ICONS:
        f = OUT / name; f.write_bytes(tile(size, fill)); print(f)
    # each size drawn at its own scale, so 16px stays sharp
    ims = [Image.open(io.BytesIO(tile(s, .88, max(2, round(s * .2))))).convert("RGBA") for s in (16, 32, 48)]
    ims[-1].save(OUT / "favicon.ico", sizes=[(i.width, i.height) for i in ims], append_images=ims[:-1]); print(OUT / "favicon.ico")
