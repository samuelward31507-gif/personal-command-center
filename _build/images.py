# -*- coding: utf-8 -*-
"""WebP renditions, logo and 1200x630 Open Graph cards, generated from /photos."""
import os
from PIL import Image, ImageDraw, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
WIDTHS = (400, 700)
INK, PAPER, GOLD, RED, COBALT = (42, 29, 23), (255, 253, 248), (246, 199, 0), (200, 16, 46), (0, 51, 160)


def make(root):
    src, out = os.path.join(root, "photos"), os.path.join(root, "photos", "w")
    os.makedirs(out, exist_ok=True)
    meta = {}
    for f in sorted(os.listdir(src)):
        if not f.endswith(".jpg") or f == "og.jpg":
            continue
        stem = f[:-4]
        im = ImageOps.exif_transpose(Image.open(os.path.join(src, f))).convert("RGB")
        w, h = im.size
        widths = [x for x in WIDTHS if x < w] + [w]
        for x in widths:
            dst = os.path.join(out, f"{stem}-{x}.webp")
            if not os.path.exists(dst):
                r = im if x == w else im.resize((x, round(h * x / w)), Image.LANCZOS)
                r.save(dst, "WEBP", quality=74, method=6)
        meta[stem] = {"w": w, "h": h, "widths": widths}
    logo = os.path.join(src, "logo-512.png")
    if not os.path.exists(logo):
        s = 512
        im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((0, 0, s - 1, s - 1), radius=112, fill=RED)
        f = ImageFont.truetype(os.path.join(HERE, "og-fraunces-800.woff"), 300)
        d.text((s / 2, 360), "M", font=f, fill=PAPER, anchor="ms")
        y = 416
        d.rectangle((112, y, 256, y + 32), fill=GOLD)
        d.rectangle((256, y, 328, y + 32), fill=COBALT)
        d.rectangle((328, y, 400, y + 32), fill=PAPER)
        im.save(logo)
    return meta


def _wrap(d, text, font, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font) <= maxw:
            cur = t
        else:
            lines.append(cur); cur = w
    lines.append(cur)
    return lines


def og_cards(root, cards):
    out = os.path.join(root, "og")
    os.makedirs(out, exist_ok=True)
    big = os.path.join(HERE, "og-fraunces-800.woff")
    f_brand = ImageFont.truetype(big, 46)
    f_small = ImageFont.truetype(os.path.join(HERE, "og-figtree-700.woff"), 17)
    f_sub = ImageFont.truetype(os.path.join(HERE, "og-figtree-500.woff"), 26)
    for slug, ((t_en, t_es), photo) in cards.items():
        ph = ImageOps.exif_transpose(Image.open(os.path.join(root, "photos", photo + ".jpg"))).convert("RGB")
        for lang, title in (("en", t_en), ("es", t_es)):
            W, H, PW = 1200, 630, 560
            card = Image.new("RGB", (W, H), PAPER)
            card.paste(ImageOps.fit(ph, (W - PW, H), Image.LANCZOS, centering=(0.5, 0.45)), (PW, 0))
            d = ImageDraw.Draw(card)
            x = 64
            d.rectangle((x, 70, x + 64, 76), fill=GOLD); d.rectangle((x + 64, 70, x + 96, 76), fill=COBALT); d.rectangle((x + 96, 70, x + 128, 76), fill=RED)
            d.text((x, 104), "Macita's", font=f_brand, fill=INK)
            d.text((x + 2, 160), "RESTAURANT & BAKERY", font=f_small, fill=(91, 74, 64))
            size = 62
            while True:
                f_title = ImageFont.truetype(big, size)
                lines = _wrap(d, title, f_title, PW - x - 40)
                if len(lines) <= 4 or size <= 40:
                    break
                size -= 4
            lh = int(size * 1.08)
            y = H - 96 - lh * len(lines)
            for i, ln in enumerate(lines):
                d.text((x, y + i * lh), ln, font=f_title, fill=RED if i == len(lines) - 1 and len(lines) > 1 else INK)
            sub = "Kendall · Cutler Bay · Miami"
            d.text((x, H - 70), sub, font=f_sub, fill=(91, 74, 64))
            card.save(os.path.join(out, f"{slug}-{lang}.jpg"), "JPEG", quality=84, optimize=True, progressive=True)
