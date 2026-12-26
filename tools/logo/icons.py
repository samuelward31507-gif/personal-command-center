"""Draws favicon.ico and the home-screen icons from site/assets/cinder-logo.svg. Run after the mark inside that file changes.
   needs: playwright (chromium), pillow.   python3 tools/logo/icons.py [output folder]"""
import io, pathlib, re, sys
from PIL import Image
from playwright.sync_api import sync_playwright
SITE = pathlib.Path(__file__).resolve().parents[2] / "site"
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else SITE
box, art = re.search(r'<symbol id="mark" viewBox="([^"]+)">(.*?)</symbol>', (SITE / "assets/cinder-logo.svg").read_text(), re.S).groups()
# name, size, how much of the tile the mark fills
ICONS = [("icon/apple-touch-icon.png", 180, .85), ("icon/icon-192.png", 192, .85), ("icon/icon-512.png", 512, .85), ("icon/icon-maskable-192.png", 192, .5), ("icon/icon-maskable-512.png", 512, .5), ("icon/avatar-1024.png", 1024, .56)]
with sync_playwright() as p:
    page = p.chromium.launch().new_page()
    def tile(size, fill):
        page.set_viewport_size({"width": size, "height": size}); m = round(size * fill)
        page.set_content(f'<body style="margin:0;display:grid;place-items:center;height:100vh;background:#fff;color:#1c1d1f"><svg width="{m}" height="{m}" viewBox="{box}">{art}</svg>')
        return page.screenshot()
    for name, size, fill in ICONS:
        f = OUT / name; f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(tile(size, fill)); print(f)
    Image.open(io.BytesIO(tile(256, .72))).save(OUT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)]); print(OUT / "favicon.ico")
