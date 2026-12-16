# -*- coding: utf-8 -*-
"""Builds the Macita's multi-page static site (EN at /, ES at /es/).

    python3 _build/build.py

When the site moves to macitasrestaurants.com: set BASE and INDEXABLE below, rebuild, deploy.
"""
import hashlib, html, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from data import BRAND, SHORT, INSTAGRAM, IG_HANDLE, LOCS, PHOTOS, GROUPS, DISHES
import images

BASE = "https://macitas-concept.vercel.app"   # flip to https://www.macitasrestaurants.com
INDEXABLE = False                             # flip to True on the real domain
UPDATED = "2026-12-16"

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = "en"  # current render language


# ---------------------------------------------------------------- helpers
def esc(s): return html.escape(s, quote=True)
def tr(en, es): return en if L == "en" else es

def T(tag, en, es=None, cls="", **attrs):
    """Element whose inner HTML swaps between EN and ES."""
    a = (f' class="{cls}"' if cls else "") + "".join(f' {k.rstrip("_").replace("_", "-")}="{esc(str(v))}"' for k, v in attrs.items())
    if es is None or es == en:
        return f"<{tag}{a}>{en}</{tag}>"
    return f'<{tag}{a} data-en="{esc(en)}" data-es="{esc(es)}">{tr(en, es)}</{tag}>'

def path_for(p, lang):
    if lang != "es": return p
    if p == "/": return "/es"
    if p.startswith("/#"): return "/es" + p[1:]
    return "/es" + p

def abs_url(p, lang): return BASE + path_for(p, lang)

def A(p, en, es=None, cls="", **attrs):
    """Internal link that follows the language toggle."""
    attrs = dict(attrs); attrs["data_p"] = p
    return T("a", en, es, cls=cls, href=path_for(p, L), **attrs)

def lk(p, lang): return path_for(p, lang)

def tel_a(loc, cls="", en=None, es=None):
    return T("a", en or loc["tel_h"], es, cls=cls, href="tel:" + loc["tel"])

def maps_q(loc): return f'https://maps.google.com/?q={loc["street"].replace(" ", "+")}+{loc["city"]}+{loc["region"]}+{loc["zip"]}'
def maps_dir(loc): return "https://www.google.com/maps/dir/?api=1&destination=" + f'{loc["street"]}, {loc["city"]}, {loc["region"]} {loc["zip"]}'.replace(" ", "+").replace(",", "%2C")
def maps_embed(loc): return "https://maps.google.com/maps?q=" + f"Macita's {loc['street']} {loc['city']} {loc['region']} {loc['zip']}".replace("'", "%27").replace(" ", "%20") + "&z=15&output=embed"
def addr1(loc): return f'{loc["street"]}, {loc["city"]}, {loc["region"]} {loc["zip"]}'

IMG = {}  # filled by images.make()

def img(stem, sizes="(min-width:1000px) 33vw, (min-width:700px) 50vw, 100vw", eager=False, style="", alt=None):
    meta = IMG[stem]
    en, es = alt or PHOTOS[stem]
    srcset = ", ".join(f"/photos/w/{stem}-{w}.webp {w}w" for w in meta["widths"])
    mid = meta["widths"][1] if len(meta["widths"]) > 1 else meta["widths"][0]
    load = 'fetchpriority="high" decoding="async"' if eager else 'loading="lazy" decoding="async"'
    st = f' style="{style}"' if style else ""
    return (f'<img src="/photos/w/{stem}-{mid}.webp" srcset="{srcset}" sizes="{sizes}" width="{meta["w"]}" height="{meta["h"]}" '
            f'alt="{esc(tr(en, es))}" data-alt-en="{esc(en)}" data-alt-es="{esc(es)}" {load}{st}>')

def words(s): return len(re.sub(r"<[^>]+>", " ", s).split())


# ---------------------------------------------------------------- shared chrome
ICON_ORDER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>'
ICON_CALL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'
ICON_PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>'
CARET = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'

def nav_link(p, en, es, cur):
    extra = {"aria_current": "page"} if p == cur else {}
    return A(p, en, es, **extra)

def header(cur):
    K, C = LOCS["kendall"], LOCS["cutler-bay"]
    loc_cur = cur.startswith("/locations")
    dd = (f'<div class="dd{" cur" if loc_cur else ""}">'
          f'<button type="button" aria-expanded="false" aria-controls="dd-loc">{T("span", "Locations", "Ubicaciones")}{CARET}</button>'
          f'<div class="dd-menu" id="dd-loc">'
          f'{A("/locations/kendall", "Kendall<small>" + K["street"] + "</small>", None, **({"aria_current": "page"} if cur == "/locations/kendall" else {}))}'
          f'{A("/locations/cutler-bay", "Cutler Bay<small>" + C["street"] + "</small>", None, **({"aria_current": "page"} if cur == "/locations/cutler-bay" else {}))}'
          f'{A("/locations", "All locations<small>Kendall &amp; Cutler Bay</small>", "Todas las ubicaciones<small>Kendall y Cutler Bay</small>", **({"aria_current": "page"} if cur == "/locations" else {}))}'
          f'</div></div>')
    return f'''<a class="skip" href="#main" data-en="Skip to content" data-es="Saltar al contenido">{tr("Skip to content", "Saltar al contenido")}</a>
<header class="top" id="top">
  <div class="wrap">
    <a href="{path_for("/", L)}" data-p="/" class="logo">Macita's<small>RESTAURANT &amp; BAKERY</small></a>
    <nav class="nav" aria-label="{esc(tr("Main", "Principal"))}">
      {nav_link("/menu", "Menu", "Menú", cur)}
      {nav_link("/empanadas", "Empanadas", None, cur)}
      {nav_link("/bakery", "Bakery", "Panadería", cur)}
      {nav_link("/catering", "Catering", None, cur)}
      {dd}
      {nav_link("/our-family", "Our family", "Familia", cur)}
    </nav>
    <div class="tools">
      <button class="lang" id="lang" type="button" aria-label="{esc(tr("ES, cambiar a español", "EN, switch to English"))}">{tr("ES", "EN")}</button>
      {A("/locations", "Order", "Ordenar", cls="btn btn-red", data_sheet="")}
      <button class="burger" id="burger" type="button" aria-label="{esc(tr("Open menu", "Abrir menú"))}" data-label-en="Open menu" data-label-es="Abrir menú" aria-expanded="false" aria-controls="mnav"><i></i><i></i></button>
    </div>
  </div>
  <nav class="mnav" id="mnav" aria-label="{esc(tr("Mobile", "Móvil"))}">
    {A("/menu", "Menu", "Menú")}
    {A("/empanadas", "Empanadas")}
    {A("/bakery", "Bakery", "Panadería")}
    {A("/catering", "Catering")}
    {A("/locations", "Locations", "Ubicaciones")}
    {A("/locations/kendall", "Kendall", None, cls="msub")}
    {A("/locations/cutler-bay", "Cutler Bay", None, cls="msub")}
    {A("/our-family", "Our family", "Familia")}
    {A("/faq", "FAQ", "Preguntas")}
  </nav>
</header>'''

def footer(p):
    K, C = LOCS["kendall"], LOCS["cutler-bay"]
    other = "es" if L == "en" else "en"
    alt_lang = (f'<a href="{path_for(p, other)}" data-alt-lang="{p}" hreflang="{other}" lang="{other}">{"Español" if other == "es" else "English"}</a>'
                if p else "")
    return f'''<footer>
  <div class="wrap">
    <div><a href="{path_for("/", L)}" data-p="/" class="logo">Macita's<small style="color:#cbb9a6">RESTAURANT &amp; BAKERY</small></a>
      {T("p", "Colombian kitchen and bakery. Kendall and Cutler Bay, Miami.", "Restaurante y panadería colombiana. Kendall y Cutler Bay, Miami.", style="margin-top:14px")}
      <p style="margin-top:14px"><a href="{INSTAGRAM}" rel="noopener">Instagram {IG_HANDLE}</a></p></div>
    <div>{T("p", "Visit", "Visítanos", cls="fh")}
      <ul>
        <li>{A("/locations/kendall", "<b>Kendall</b>", None)}<br>{K["street"]}<br>{K["city"]}, {K["region"]} {K["zip"]}<br><a href="tel:{K["tel"]}">{K["tel_h"]}</a></li>
        <li>{A("/locations/cutler-bay", "<b>Cutler Bay</b>", None)}<br>{C["street"]}<br>{C["city"]}, {C["region"]} {C["zip"]}<br><a href="tel:{C["tel"]}">{C["tel_h"]}</a></li>
      </ul></div>
    <div>{T("p", "Eat", "Comer", cls="fh")}
      <ul>
        <li>{A("/menu", "Menu", "Menú")}</li>
        <li>{A("/empanadas", "Empanadas")}</li>
        <li>{A("/bakery", "Bakery &amp; café", "Panadería y café")}</li>
        <li>{A("/catering", "Catering")}</li>
        <li>{A("/wholesale", "Wholesale", "Al por mayor")}</li>
      </ul></div>
    <div>{T("p", "Macita's", None, cls="fh")}
      <ul>
        <li>{A("/locations", "Locations", "Ubicaciones")}</li>
        <li>{A("/our-family", "Our family", "Nuestra familia")}</li>
        <li>{A("/faq", "FAQ", "Preguntas frecuentes")}</li>
        <li>{A("/#club", "Birthday club", "Club de cumpleaños")}</li>
        <li>{alt_lang}</li>
      </ul></div>
    {T("p", "Macita's Restaurant &amp; Bakery · Colombian restaurant and bakery in Miami, Florida.", "Macita's Restaurant &amp; Bakery · Restaurante y panadería colombiana en Miami, Florida.", cls="legal")}
  </div>
</footer>'''

def sheet():
    K, C = LOCS["kendall"], LOCS["cutler-bay"]
    def sloc(loc):
        return (f'<div class="sloc"><div><b>{loc["name"]}</b><span class="open-now" data-loc="{loc["key"]}"></span><small>{loc["street"]}</small></div>'
                f'<div class="sbtns">{T("a", "Call to order", "Llamar para ordenar", cls="btn btn-red", href="tel:" + loc["tel"])}'
                f'{T("a", "Directions", "Cómo llegar", cls="btn btn-line", href=maps_q(loc))}</div></div>')
    return f'''<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-h" hidden>
  <div class="sheet-bg" data-close></div>
  <div class="sheet-card">
    <button class="sheet-x" type="button" data-close aria-label="{esc(tr("Close", "Cerrar"))}" data-label-en="Close" data-label-es="Cerrar">×</button>
    <div class="flag"><i></i><i></i><i></i></div>
    {T("h2", "Which Macita's?", "¿Cuál Macita's?", id="sheet-h")}
    {T("p", "Call your closest location and your order is ready when you get there.", "Llama a tu Macita's más cercano y tu pedido estará listo cuando llegues.")}
    {sloc(K)}
    {sloc(C)}
  </div>
</div>
<nav class="bar" aria-label="{esc(tr("Quick actions", "Acciones rápidas"))}">
  <a href="{path_for("/locations", L)}" data-p="/locations" data-sheet>{ICON_ORDER}{T("span", "Order", "Ordenar")}</a>
  <a href="{path_for("/locations", L)}" data-p="/locations" data-sheet>{ICON_CALL}{T("span", "Call", "Llamar")}</a>
  <a href="{path_for("/locations", L)}" data-p="/locations" data-sheet>{ICON_PIN}{T("span", "Directions", "Cómo llegar")}</a>
</nav>'''

MARQ_ITEMS = ["Empanadas", "Pandebono", "Bandeja paisa", "Buñuelos", "Café colombiano", "Patacones", "Picada", "Chicharrón"]
def marquee():
    one = "".join(f"<span>{w}</span><i></i>" for w in MARQ_ITEMS)
    return f'<div class="marq" aria-hidden="true"><div class="marq-t">{one}{one}</div></div>'

def crumbs(trail):
    """trail: list of (path or None, en, es)."""
    out = []
    for i, (p, en, es) in enumerate(trail):
        if i < len(trail) - 1:
            out.append(f"<li>{A(p, en, es)}</li>")
        else:
            out.append(f'<li aria-current="page">{T("span", en, es)}</li>')
    return f'<nav class="crumbs" aria-label="{esc(tr("Breadcrumb", "Ruta de navegación"))}"><ol>{"".join(out)}</ol></nav>'

def sub_hero(trail, h1_en, h1_es, lead_en, lead_es, photo, ctas, pos=""):
    style = f"object-position:{pos}" if pos else ""
    return f'''<section class="hero hero-sub" style="padding:0">
  <div class="hero-img">{img(photo, sizes="(min-width:900px) 58vw, 100vw", eager=True, style=style)}</div>
  <div class="hero-copy">
    {crumbs(trail)}
    <div class="flag"><i></i><i></i><i></i></div>
    {T("h1", h1_en, h1_es)}
    {T("p", lead_en, lead_es, cls="lead")}
    <div class="ctas">{ctas}</div>
  </div>
</section>'''

def order_btn(cls="btn btn-red", en="Order pickup", es="Ordenar para recoger"):
    return A("/locations", en, es, cls=cls, data_sheet="")

def answer(q_en, q_es, a_en, a_es):
    for a in (a_en, a_es):
        n = words(a)
        assert 40 <= n <= 60, (n, a[:60])
    return f'''<section class="answer"><div class="wrap"><div class="ans">
  {T("h2", q_en, q_es)}
  {T("p", a_en, a_es)}
</div></div></section>'''

def qa_block(items, title_en="Questions", title_es="Preguntas", kicker=True, bg="sand", sid="questions"):
    """items: list of (q_en, q_es, a_en, a_es). a_* may contain simple HTML."""
    det = []
    for i, (qe, qs, ae, as_) in enumerate(items):
        det.append(f'<details{" open" if i == 0 else ""}>{T("summary", qe, qs)}{T("p", ae, as_)}</details>')
    return f'''<section class="{bg}" id="{sid}">
  <div class="wrap" style="max-width:860px">
    {T("p", "Good to know", "Bueno saber", cls="kicker") if kicker else ""}
    {T("h2", title_en, title_es)}
    <div class="faq">{"".join(det)}</div>
  </div>
</section>'''

def hours_table(loc):
    rows = "".join(f'<tr data-days="{",".join(map(str, days))}">{T("td", le, ls)}<td>{disp}</td></tr>'
                   for le, ls, days, o, c, disp in loc["hours"])
    cap = tr(f"Opening hours, Macita's {loc['name']}", f"Horario, Macita's {loc['name']}")
    return f'<table class="hours"><caption class="sr">{esc(cap)}</caption>{rows}</table>'

def loc_card(loc, link=True, heading="h3"):
    title = A(f"/locations/{loc['slug']}", loc["name"], None) if link else loc["name"]
    page = (f'<p>{A("/locations/" + loc["slug"], "Hours, map and directions →", "Horario, mapa y cómo llegar →", cls="pagelink")}</p>' if link else "")
    return f'''<article class="loc">
  <div class="map"><iframe title="{esc(tr("Map", "Mapa"))}: Macita's {loc["name"]}, {loc["street"]}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="{maps_embed(loc)}"></iframe></div>
  <div class="body">
    <{heading}>{title}</{heading}>
    <p class="addr">{addr1(loc)}<br><a href="tel:{loc["tel"]}">{loc["tel_h"]}</a></p>
    {hours_table(loc)}
    <div class="btns">
      {T("a", loc["order_en"], loc["order_es"], cls="btn btn-red", href="tel:" + loc["tel"])}
      {T("a", "Call", "Llamar", cls="btn btn-line", href="tel:" + loc["tel"])}
      {T("a", "Directions", "Cómo llegar", cls="btn btn-line", href=maps_q(loc))}
    </div>
    {page}
  </div>
</article>'''

def dish_card(d, heading="h3", link=False):
    did, grp, ne, ns, te, ts, de, ds, photo = d
    name = T(heading, ne, ns)
    if photo:
        ph = f'<div class="ph">{img(photo, alt=PHOTOS[photo])}</div>'
        cls = "dish"
    else:
        ph, cls = "", "dish text"
    return (f'<article class="{cls}" id="{did}">{ph}<div class="body"><div class="row">{name}{T("span", te, ts, cls="price")}</div>'
            f'{T("p", de, ds)}</div></article>')


# ---------------------------------------------------------------- JSON-LD
def org_ld():
    return {"@type": "Organization", "@id": BASE + "/#org", "name": BRAND, "alternateName": SHORT,
            "url": BASE + "/", "logo": {"@type": "ImageObject", "url": BASE + "/photos/logo-512.png", "width": 512, "height": 512},
            "sameAs": [INSTAGRAM], "subOrganization": [{"@id": BASE + f"/locations/{s}#restaurant"} for s in LOCS]}

def site_ld():
    return {"@type": "WebSite", "@id": BASE + "/#website", "url": BASE + "/", "name": BRAND,
            "inLanguage": ["en", "es"], "publisher": {"@id": BASE + "/#org"}}

def restaurant_ld(loc):
    spec = [{"@type": "OpeningHoursSpecification",
             "dayOfWeek": [["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d] for d in days],
             "opens": o, "closes": c} for le, ls, days, o, c, disp in loc["hours"]]
    return {"@type": "Restaurant", "@id": BASE + f"/locations/{loc['slug']}#restaurant",
            "name": f"{BRAND} ({loc['name']})", "alternateName": f"{SHORT} {loc['name']}",
            "url": BASE + f"/locations/{loc['slug']}",
            "telephone": loc["tel_ld"],
            "image": [BASE + f"/photos/{loc['photo']}.jpg", BASE + f"/og/location-{loc['slug']}-en.jpg"],
            "servesCuisine": ["Colombian", "Latin American"],
            "address": {"@type": "PostalAddress", "streetAddress": loc["street"], "addressLocality": loc["city"],
                        "addressRegion": loc["region"], "postalCode": loc["zip"], "addressCountry": "US"},
            "areaServed": [{"@type": "Place", "name": a} for a in loc["areas"]],
            "openingHoursSpecification": spec,
            "hasMap": maps_q(loc),
            "hasMenu": {"@id": BASE + "/menu#menu"},
            "parentOrganization": {"@id": BASE + "/#org"},
            "sameAs": [INSTAGRAM]}

def menu_ld():
    secs = []
    for gid, ge, gs, ie, is_ in GROUPS:
        items = []
        for d in DISHES:
            if d[1] != gid: continue
            it = {"@type": "MenuItem", "name": d[2] if L == "en" else d[3], "description": d[6] if L == "en" else d[7]}
            if d[8]: it["image"] = BASE + f"/photos/{d[8]}.jpg"
            items.append(it)
        secs.append({"@type": "MenuSection", "name": ge if L == "en" else gs, "description": ie if L == "en" else is_,
                     "url": abs_url("/menu", L) + "#" + gid, "hasMenuItem": items})
    return {"@type": "Menu", "@id": BASE + "/menu#menu", "name": tr("Macita's menu", "Menú de Macita's"),
            "inLanguage": L, "url": abs_url("/menu", L), "hasMenuSection": secs}

def faq_ld(items, page):
    clean = lambda s: re.sub(r"<[^>]+>", "", s)
    return {"@type": "FAQPage", "@id": abs_url(page, L) + "#faq", "inLanguage": L,
            "mainEntity": [{"@type": "Question", "name": clean(q if L == "en" else qs),
                            "acceptedAnswer": {"@type": "Answer", "text": clean(a if L == "en" else as_)}}
                           for q, qs, a, as_ in items]}

def crumbs_ld(trail, page):
    return {"@type": "BreadcrumbList", "@id": abs_url(page, L) + "#breadcrumb",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": re.sub(r"<[^>]+>", "", en if L == "en" else (es or en)),
                                 "item": abs_url(p, L)} for i, (p, en, es) in enumerate(trail)]}


# ---------------------------------------------------------------- page shell
PAGES = []  # (path, slug) for sitemap
ASSET_V = {}

def page(path, slug, title, desc, body, ld=(), og=None, is404=False):
    """title/desc: (en, es)."""
    url = abs_url(path, L)
    og_img = BASE + f"/og/{og or slug}-{L}.jpg"
    graph = [org_ld(), site_ld(),
             {"@type": "WebPage", "@id": url + "#webpage", "url": url, "name": tr(*title), "description": tr(*desc),
              "inLanguage": L, "isPartOf": {"@id": BASE + "/#website"}, "about": {"@id": BASE + "/#org"},
              "primaryImageOfPage": {"@type": "ImageObject", "url": og_img, "width": 1200, "height": 630},
              "dateModified": UPDATED}] + list(ld)
    bc = [g for g in ld if g.get("@type") == "BreadcrumbList"]
    if bc: graph[2]["breadcrumb"] = {"@id": bc[0]["@id"]}
    robots = "index, follow" if INDEXABLE else "noindex, nofollow"
    alts = "" if is404 else (f'<link rel="canonical" href="{url}">\n'
            f'<link rel="alternate" hreflang="en" href="{abs_url(path, "en")}">\n'
            f'<link rel="alternate" hreflang="es" href="{abs_url(path, "es")}">\n'
            f'<link rel="alternate" hreflang="x-default" href="{abs_url(path, "en")}">')
    hero_pre = ""
    m = re.search(r'<img src="([^"]+)" srcset="([^"]+)" sizes="([^"]+)"[^>]*fetchpriority', body)
    if m:
        hero_pre = f'<link rel="preload" as="image" href="{m.group(1)}" imagesrcset="{m.group(2)}" imagesizes="{m.group(3)}" fetchpriority="high">'
    data_path = "" if is404 else path
    doc = f'''<!DOCTYPE html>
<html lang="{L}" data-path="{data_path}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="{robots}">
<title data-en="{esc(title[0])}" data-es="{esc(title[1])}">{esc(tr(*title))}</title>
<meta name="description" content="{esc(tr(*desc))}">
{alts}
<meta property="og:type" content="website">
<meta property="og:site_name" content="{esc(BRAND)}">
<meta property="og:title" content="{esc(tr(*title))}">
<meta property="og:description" content="{esc(tr(*desc))}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{og_img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{esc(tr(*title))}">
<meta property="og:locale" content="{tr("en_US", "es_US")}">
<meta property="og:locale:alternate" content="{tr("es_US", "en_US")}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(tr(*title))}">
<meta name="twitter:description" content="{esc(tr(*desc))}">
<meta name="twitter:image" content="{og_img}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/photos/icon-180.png">
<meta name="theme-color" content="#F6C700">
<link rel="preload" href="/assets/fonts/fraunces-opsz.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/figtree-wght.woff2" as="font" type="font/woff2" crossorigin>
{hero_pre}
<link rel="stylesheet" href="/assets/site.css?v={ASSET_V["css"]}">
<link rel="author" href="/humans.txt">
<script type="application/ld+json">{json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(",", ":"))}</script>
</head>
<body>
{header(path if not is404 else "")}
<main id="main">
{body}
</main>
{footer(None if is404 else path)}
{sheet()}
<script src="/assets/site.js?v={ASSET_V["js"]}" defer></script>
</body>
</html>
'''
    # checks
    assert doc.count("<h1") == 1, (path, doc.count("<h1"))
    text = re.sub(r"<[^>]+>", " ", doc)
    for bad in ("TODO", "TBD", "XXX", "Lorem", "[insert", "placeholder", "Photo needed", "coming soon"):
        assert bad not in doc, (path, bad)
    out = os.path.join(ROOT, "404.html") if is404 else os.path.join(ROOT, path_for(path, L).lstrip("/"), "index.html")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, "w", encoding="utf-8").write(doc)
    if not is404 and L == "en":
        PAGES.append(path)


# ---------------------------------------------------------------- pages
K, C = LOCS["kendall"], LOCS["cutler-bay"]
HOME = ("/", "Home", "Inicio")

def faq_where():
    return ("Where can I get Colombian empanadas in Kendall or Cutler Bay?", "¿Dónde consigo empanadas colombianas en Kendall o Cutler Bay?",
            f"At Macita's. We make them by hand every morning at {K['street']} in Kendall and {C['street']} in Cutler Bay. Order a dozen for pickup or come in.",
            f"En Macita's. Las hacemos a mano cada mañana en {K['street']} en Kendall y {C['street']} en Cutler Bay. Pide una docena para recoger o ven a visitarnos.")

def faq_open():
    return ("What time does Macita's open?", "¿A qué hora abre Macita's?",
            "7:30 AM Monday to Saturday and 8:00 AM on Sunday, at both locations.",
            "A las 7:30 AM de lunes a sábado y a las 8:00 AM los domingos, en ambas ubicaciones.")

def faq_close():
    return ("What time does Macita's close?", "¿A qué hora cierra Macita's?",
            "Kendall closes at 9 PM Sunday to Thursday and 9:30 PM on Friday and Saturday. Cutler Bay closes at 9 PM Sunday to Thursday and 10 PM on Friday and Saturday.",
            "Kendall cierra a las 9 PM de domingo a jueves y a las 9:30 PM viernes y sábado. Cutler Bay cierra a las 9 PM de domingo a jueves y a las 10 PM viernes y sábado.")

def faq_catering(lang_path=True):
    return ("Do you do catering?", "¿Hacen catering?",
            f'Yes: empanada trays, picadas and party platters for birthdays, offices and events. <a href="{lk("/catering", "en")}">Request a quote</a> and we call you back the same day.',
            f'Sí: bandejas de empanadas, picadas y platos para fiestas, oficinas y eventos. <a href="{lk("/catering", "es")}">Pide tu cotización</a> y te llamamos el mismo día.')

def faq_wholesale():
    return ("Can my café or market sell your empanadas?", "¿Mi café o mercado puede vender sus empanadas?",
            f'Yes, we supply cafés, bakeries, markets and restaurants around Miami. <a href="{lk("/wholesale", "en")}">Request a free sample box</a>.',
            f'Sí, surtimos cafés, panaderías, mercados y restaurantes en Miami. <a href="{lk("/wholesale", "es")}">Pide una caja de muestra gratis</a>.')

def faq_order():
    return ("How do I order for pickup?", "¿Cómo ordeno para recoger?",
            f"Call your closest Macita's and your order is ready when you get there: Kendall {K['tel_h']}, Cutler Bay {C['tel_h']}.",
            f"Llama a tu Macita's más cercano y tu pedido estará listo cuando llegues: Kendall {K['tel_h']}, Cutler Bay {C['tel_h']}.")

def faq_delivery():
    return ("Does Macita's deliver?", "¿Macita's tiene domicilio?",
            f"Macita's Cutler Bay takes orders for pickup or delivery. Call {C['tel_h']} to order.",
            f"Macita's Cutler Bay recibe pedidos para recoger o a domicilio. Llama al {C['tel_h']} para ordenar.")

def faq_breakfast():
    return ("Do you serve Colombian breakfast?", "¿Sirven desayuno colombiano?",
            "Yes, from 7:30 AM Monday to Saturday and 8 AM on Sunday: pandebono, empanadas, chorizo and chicharrón, with Colombian coffee.",
            "Sí, desde las 7:30 AM de lunes a sábado y desde las 8 AM el domingo: pandebono, empanadas, chorizo y chicharrón, con café colombiano.")

def faq_cakes():
    return ("Do you make cakes and party trays?", "¿Hacen tortas y bandejas para fiestas?",
            f'Yes, cakes and party trays are made to order. Call your closest Macita\'s or <a href="{lk("/catering", "en")}">request a quote</a>.',
            f'Sí, hacemos tortas y bandejas para fiestas por encargo. Llama a tu Macita\'s más cercano o <a href="{lk("/catering", "es")}">pide una cotización</a>.')

def faq_club():
    return ("What is the Macita's birthday club?", "¿Qué es el club de cumpleaños de Macita's?",
            f'Join by text and get a free empanada on your birthday, plus the weekly special and new bakery items. Up to 4 texts a month; reply STOP to cancel. <a href="{lk("/#club", "en")}">Join here</a>.',
            f'Únete por mensaje de texto y recibe una empanada gratis en tu cumpleaños, el especial de la semana y novedades de la panadería. Hasta 4 mensajes al mes; responde STOP para cancelar. <a href="{lk("/#club", "es")}">Únete aquí</a>.')


def catering_form():
    return f'''<div class="card dark">
      {T("h3", "Catering &amp; party trays", "Catering y bandejas para fiestas")}
      {T("p", "Birthdays, office lunches, baptisms, match days. Tell us the date and how many people, and we'll call you back today.", "Cumpleaños, almuerzos de oficina, bautizos, partidos. Dinos la fecha y cuántas personas, y te llamamos hoy mismo.")}
      <form onsubmit="event.preventDefault();this.innerHTML='<p style=&quot;font-size:20px;font-weight:700&quot;>✓ Gracias. We will call you today.</p>'">
        <label>{T("span", "Name", "Nombre")}<input required autocomplete="name" name="name"></label>
        <label>{T("span", "Phone", "Teléfono")}<input required type="tel" autocomplete="tel" name="phone"></label>
        <label>{T("span", "Date and number of people", "Fecha y número de personas")}<input required name="details"></label>
        {T("button", "Request a quote", "Pedir cotización", cls="btn btn-gold")}
      </form>
    </div>'''

def club_form():
    return f'''<div class="card blue" id="club">
      {T("h3", "Free empanada on your birthday", "Empanada gratis en tu cumpleaños")}
      {T("p", "Join the Macita's family. Get the weekly special, birthday treats and new bakery items by text.", "Únete a la familia Macita's. Recibe el especial de la semana, regalos de cumpleaños y novedades de la panadería por mensaje de texto.")}
      <form onsubmit="event.preventDefault();this.innerHTML='<p style=&quot;font-size:20px;font-weight:700&quot;>✓ ¡Bienvenido a la familia!</p>'">
        <label>{T("span", "Mobile number", "Número de celular")}<input required type="tel" autocomplete="tel" name="mobile"></label>
        <label>{T("span", "Birthday", "Cumpleaños")}<input type="date" name="birthday"></label>
        <label class="check"><input type="checkbox" required name="consent">{T("span", "Yes, text me Macita's specials. Up to 4 a month. Reply STOP to cancel.", "Sí, quiero recibir especiales de Macita's por texto. Hasta 4 al mes. Responde STOP para cancelar.")}</label>
        {T("button", "Join", "Unirme", cls="btn btn-gold")}
      </form>
    </div>'''

def wholesale_form():
    return f'''<form style="background:#fff;border:1px solid var(--line);border-radius:20px;padding:26px" onsubmit="event.preventDefault();this.innerHTML='<p style=&quot;font-size:20px;font-weight:700&quot;>✓ We will reach out to set up your sample box.</p>'">
      <label>{T("span", "Business name", "Nombre del negocio")}<input required name="business" style="border:1px solid var(--line)"></label>
      <label>{T("span", "Your name &amp; phone", "Tu nombre y teléfono")}<input required name="contact" style="border:1px solid var(--line)"></label>
      <label>{T("span", "Type of business", "Tipo de negocio")}
        <select name="type" style="border:1px solid var(--line)"><option>Café</option>{T("option", "Bakery", "Panadería")}{T("option", "Market", "Mercado")}<option>Restaurante</option></select></label>
      {T("button", "Request free samples", "Pedir muestras gratis", cls="btn btn-red")}
    </form>'''


def build_home():
    qa = [faq_where(), faq_open(), faq_catering(), faq_wholesale()]
    dishes = {d[0]: d for d in DISHES}
    home_dishes = ["bandeja-paisa", "picada", "seafood-cazuela", "chicharron", "patacones", "colombian-breakfast"]
    body = f'''<section class="hero" style="padding:0">
  <div class="hero-img">{img("01-hero-patacones-board", sizes="(min-width:900px) 58vw, 100vw", eager=True)}</div>
  <div class="hero-copy">
    <div class="flag"><i></i><i></i><i></i></div>
    {T("h1", "A taste of <em>Colombia</em>, made like home.", "Sabor de <em>Colombia</em>, hecho en casa.")}
    {T("p", "Colombian restaurant and bakery in Kendall and Cutler Bay, Miami. Handmade Colombian empanadas, bandeja paisa, pandebono and coffee, fresh every day.", "Restaurante y panadería colombiana en Kendall y Cutler Bay, Miami. Empanadas colombianas hechas a mano, bandeja paisa, pandebono y café, frescos todos los días.", cls="lead")}
    <div class="ctas">
      {order_btn()}
      {A("/menu", "See the menu", "Ver el menú", cls="btn btn-line")}
    </div>
  </div>
</section>

<div class="quick">
  <div class="wrap">
    <div class="q"><div><b>{A("/locations/kendall", "Macita's Kendall", None, style="text-decoration:none")}</b><span>{K["street"]} · <span class="open-now" data-loc="k" style="display:inline">{tr("Call to order", "Llama para ordenar")}</span></span></div>{T("a", "Call", "Llamar", cls="btn btn-gold", href="tel:" + K["tel"])}</div>
    <div class="q"><div><b>{A("/locations/cutler-bay", "Macita's Cutler Bay", None, style="text-decoration:none")}</b><span>{C["street"]} · <span class="open-now" data-loc="c" style="display:inline">{tr("Call to order", "Llama para ordenar")}</span></span></div>{T("a", "Call", "Llamar", cls="btn btn-gold", href="tel:" + C["tel"])}</div>
  </div>
</div>

{marquee()}
{answer("What is Macita's?", "¿Qué es Macita's?",
        f"Macita's Restaurant &amp; Bakery is a Colombian restaurant and bakery in Miami with two locations: {K['street']} in Kendall and {C['street']} in Cutler Bay. Both open at 7:30 AM (8 AM on Sunday) for Colombian breakfast, handmade empanadas, bandeja paisa, pandebono and coffee, with catering and wholesale empanadas too.",
        f"Macita's Restaurant &amp; Bakery es un restaurante y panadería colombiana en Miami con dos ubicaciones: {K['street']} en Kendall y {C['street']} en Cutler Bay. Ambas abren a las 7:30 AM (8 AM el domingo) con desayuno colombiano, empanadas hechas a mano, bandeja paisa, pandebono y café, además de catering y empanadas al por mayor.")}

<section id="menu">
  <div class="wrap">
    {T("p", "The menu", "El menú", cls="kicker")}
    {T("h2", "The plates our regulars come back for", "Los platos que nuestra gente siempre pide")}
    <div class="menu-grid">
      {"".join(dish_card(dishes[d]) for d in home_dishes)}
    </div>
    <div class="row-btns">{order_btn("btn btn-ink", "Order for pickup", "Ordenar para recoger")}{A("/menu", "See the full menu", "Ver el menú completo", cls="btn btn-line")}</div>
  </div>
</section>

<section class="emp" id="empanadas">
  <div class="emp-grid">
    <div class="emp-copy">
      {T("p", "Our signature", "La especialidad de la casa", cls="kicker", style="color:var(--ink)")}
      <h2>Empanadas</h2>
      {T("p", "Golden, crispy, made by hand every morning. Order a dozen for the office, the party or the family.", "Doradas, crocantes y hechas a mano cada mañana. Pide una docena para la oficina, la fiesta o la familia.")}
      <div class="row-btns" style="margin-top:0">{order_btn("btn btn-ink", "Order a dozen", "Ordenar una docena")}{A("/empanadas", "All about our empanadas", "Todo sobre nuestras empanadas", cls="btn btn-line")}</div>
      {T("p", f"Own a café, bakery or market? <a href='{lk('/wholesale', 'en')}'>Carry Macita's empanadas in your shop →</a>", f"¿Tienes un café, panadería o mercado? <a href='{lk('/wholesale', 'es')}'>Vende las empanadas de Macita's en tu negocio →</a>", cls="wholesale")}
    </div>
    <div class="emp-photos">
      <div>{img("07-menu-empanada-tray", sizes="(min-width:900px) 58vw, 100vw", style="object-position:center 35%")}</div>
      <div>{img("06-menu-empanada-cheese-pull", sizes="(min-width:900px) 29vw, 50vw")}</div>
      <div>{img("08-gallery-empanada-closeup", sizes="(min-width:900px) 29vw, 50vw")}</div>
    </div>
  </div>
</section>

<section id="panaderia">
  <div class="wrap split">
    <div class="stack">
      <div>{img("10-bakery-empanadas-pandebono-spread", sizes="(min-width:900px) 30vw, 55vw")}</div>
      <div>{img("09-hero-waffle-coffee", sizes="(min-width:900px) 25vw, 45vw")}</div>
      <div>{img("11-bakery-waffle-berry-sauce", sizes="(min-width:900px) 25vw, 45vw")}</div>
    </div>
    <div>
      {T("p", "Bakery &amp; café", "Panadería y café", cls="kicker")}
      {T("h2", "Start the morning like you're in Colombia", "Empieza la mañana como en Colombia")}
      <ul class="list">
        {T("li", "Pandebono and buñuelos, warm from the oven", "Pandebono y buñuelos, recién salidos del horno")}
        {T("li", "Colombian coffee and coladas", "Café colombiano y coladas")}
        {T("li", "Breakfast from 7:30 AM (8 AM on Sunday)", "Desayunos desde las 7:30 AM (8 AM el domingo)")}
        {T("li", "Cakes and party trays to order", "Tortas y bandejas para fiestas por encargo")}
      </ul>
      <div class="row-btns">{A("/catering", "Order for a party", "Pedir para una fiesta", cls="btn btn-red")}{A("/bakery", "Visit the bakery", "Conoce la panadería", cls="btn btn-line")}</div>
    </div>
  </div>
</section>

<section class="story" id="familia">
  <div class="wrap split">
    <div>
      {T("p", "Our family", "Nuestra familia", cls="kicker")}
      {T("h2", "More than a restaurant. We're a family.", "Más que un restaurante, somos una familia.")}
      {T("blockquote", "The same recipes, the same welcome, every single day.", "Las mismas recetas y el mismo cariño, todos los días.")}
      {T("p", "Our family brought the flavors of home to Miami: the empanadas, the pandebono, the Sunday bandeja. Today our team still cooks them the way they were taught, and celebrates every Colombian tradition with you, from Día de las Velitas to every match day.", "Nuestra familia trajo los sabores de casa a Miami: las empanadas, el pandebono, la bandeja del domingo. Hoy nuestro equipo los sigue cocinando como se los enseñaron, y celebramos cada tradición colombiana contigo, desde el Día de las Velitas hasta cada partido.", cls="sub")}
      <p class="more">{A("/our-family", "Meet the family →", "Conoce a la familia →")}</p>
    </div>
    <div class="story-img">{img("15-story-staff-group-dining-room", sizes="(min-width:900px) 45vw, 100vw")}</div>
  </div>
</section>

<section>
  <div class="wrap">
    {T("p", "Come see us", "Ven a visitarnos", cls="kicker")}
    {T("h2", "Every visit feels like a celebration", "Cada visita se siente como una fiesta")}
    <div class="gal">
      <div>{img("12-gallery-dining-room-cheers", sizes="(min-width:900px) 25vw, 50vw")}</div>
      <div>{img("14-story-staff-platter", sizes="(min-width:900px) 25vw, 50vw")}</div>
      <div>{img("13-gallery-dining-room-decor", sizes="(min-width:900px) 25vw, 50vw")}</div>
      <div>{img("09-hero-waffle-coffee", sizes="(min-width:900px) 25vw, 50vw")}</div>
    </div>
    <p style="margin-top:22px"><a href="{INSTAGRAM}" class="btn btn-line" rel="noopener">{IG_HANDLE}</a></p>
  </div>
</section>

<section id="catering" style="padding-top:20px">
  <div class="wrap cards2">
    {catering_form()}
    {club_form()}
  </div>
</section>

<section id="visit" style="background:var(--sand)">
  <div class="wrap">
    {T("p", "Two locations", "Dos ubicaciones", cls="kicker")}
    {T("h2", "Find your Macita's", "Encuentra tu Macita's")}
    <div class="locs">{loc_card(K)}{loc_card(C)}</div>
  </div>
</section>

{qa_block(qa, "Good to know", "Bueno saber", kicker=False, sid="faq").replace('</div>\n  </div>\n</section>', '</div>\n    <p class="more">' + A("/faq", "All questions →", "Todas las preguntas →") + '</p>\n  </div>\n</section>', 1)}

<section id="wholesale">
  <div class="wrap split">
    <div>
      {T("p", "Wholesale", "Venta al por mayor", cls="kicker")}
      {T("h2", "Put Macita's empanadas in your shop", "Lleva las empanadas de Macita's a tu negocio")}
      {T("p", "For cafés, bakeries, markets and restaurants around Miami. Ask for a free sample box and we'll bring it by.", "Para cafés, panaderías, mercados y restaurantes en Miami. Pide una caja de muestra gratis y te la llevamos.", cls="sub")}
      <p class="more">{A("/wholesale", "How wholesale works →", "Cómo funciona →")}</p>
    </div>
    {wholesale_form()}
  </div>
</section>'''
    page("/", "home",
         ("Macita's | Colombian Restaurant & Bakery in Kendall and Cutler Bay, Miami",
          "Macita's | Restaurante y panadería colombiana en Kendall y Cutler Bay, Miami"),
         ("Colombian restaurant and bakery in Miami with locations in Kendall and Cutler Bay. Handmade empanadas, bandeja paisa, pandebono, Colombian coffee, catering and pickup orders.",
          "Restaurante y panadería colombiana en Miami, en Kendall y Cutler Bay. Empanadas hechas a mano, bandeja paisa, pandebono, café colombiano, catering y pedidos para recoger."),
         body, ld=[restaurant_ld(K), restaurant_ld(C), faq_ld(qa, "/")])


def build_menu():
    trail = [HOME, ("/menu", "Menu", "Menú")]
    jump = "".join(f'<a href="#{g[0]}" data-en="{esc(g[1])}" data-es="{esc(g[2])}">{tr(g[1], g[2])}</a>' for g in GROUPS)
    groups = []
    for i, (gid, ge, gs, ie, is_) in enumerate(GROUPS):
        cards = "".join(dish_card(d) for d in DISHES if d[1] == gid)
        extra = ""
        if gid == "empanadas":
            extra = f'<p class="more">{A("/empanadas", "Empanadas by the dozen, for parties and for your shop →", "Empanadas por docena, para fiestas y para tu negocio →")}</p>'
        if gid == "bakery":
            extra = f'<p class="more">{A("/bakery", "More from the bakery →", "Más de la panadería →")}</p>'
        groups.append(f'''<section class="mgroup{" sand" if i % 2 else ""}" id="{gid}">
  <div class="wrap">
    {T("h2", ge, gs)}
    {T("p", ie, is_, cls="sub")}
    <div class="menu-grid">{cards}</div>
    {extra}
  </div>
</section>''')
    qa = [faq_breakfast(), faq_order(), faq_cakes()]
    body = f'''{sub_hero(trail, "The Macita's <em>menu</em>", "El <em>menú</em> de Macita's",
        "Colombian breakfast, mains, plates to share, handmade empanadas, bakery and coffee, at our Kendall and Cutler Bay restaurants in Miami.",
        "Desayuno colombiano, platos fuertes, platos para compartir, empanadas hechas a mano, panadería y café, en Kendall y Cutler Bay, Miami.",
        "02-menu-bandeja-paisa", order_btn() + A("/locations", "Find a location", "Buscar ubicación", cls="btn btn-line"), pos="center 60%")}
{answer("What's on the menu at Macita's?", "¿Qué hay en el menú de Macita's?",
        "Macita's serves Colombian food in Kendall and Cutler Bay: Colombian breakfast from 7:30 AM, bandeja paisa, seafood cazuela and crispy chicharrón, picada and patacones to share, empanadas made by hand every morning, pandebono and buñuelos from the bakery, and Colombian coffee and coladas. Call either location to order pickup.",
        "Macita's sirve comida colombiana en Kendall y Cutler Bay: desayuno colombiano desde las 7:30 AM, bandeja paisa, cazuela de mariscos y chicharrón crocante, picada y patacones para compartir, empanadas hechas a mano cada mañana, pandebono y buñuelos de la panadería, y café colombiano y coladas. Llama a cualquier ubicación para ordenar.")}
<section style="padding:36px 0 0"><div class="wrap"><nav class="jump" aria-label="{esc(tr("Menu sections", "Secciones del menú"))}">{jump}</nav></div></section>
{"".join(groups)}
<section class="band">
  <div class="wrap">
    {T("p", "Order ahead", "Ordena antes", cls="kicker")}
    {T("h2", "Call your Macita's and it's ready when you get there", "Llama a tu Macita's y estará listo cuando llegues")}
    <div class="row-btns">{order_btn()}{A("/catering", "Order for a party", "Pedir para una fiesta", cls="btn btn-line")}</div>
  </div>
</section>
{qa_block(qa)}'''
    page("/menu", "menu",
         ("Menu | Macita's Colombian Restaurant & Bakery, Miami", "Menú | Macita's, restaurante y panadería colombiana en Miami"),
         ("The Macita's menu: Colombian breakfast, bandeja paisa, seafood cazuela, chicharrón, picada, patacones, handmade empanadas, pandebono, buñuelos and Colombian coffee in Kendall and Cutler Bay.",
          "El menú de Macita's: desayuno colombiano, bandeja paisa, cazuela de mariscos, chicharrón, picada, patacones, empanadas hechas a mano, pandebono, buñuelos y café colombiano en Kendall y Cutler Bay."),
         body, ld=[menu_ld(), crumbs_ld(trail, "/menu"), faq_ld(qa, "/menu")])


def build_empanadas():
    trail = [HOME, ("/empanadas", "Empanadas", None)]
    qa = [
        ("When are Macita's empanadas made?", "¿Cuándo hacen las empanadas?",
         "Every morning, by hand, at our Kendall and Cutler Bay locations.",
         "Cada mañana, a mano, en nuestras ubicaciones de Kendall y Cutler Bay."),
        ("Can I order empanadas by the dozen?", "¿Puedo pedir empanadas por docena?",
         f"Yes. Call Kendall at {K['tel_h']} or Cutler Bay at {C['tel_h']} and your dozen is ready when you get there.",
         f"Sí. Llama a Kendall al {K['tel_h']} o a Cutler Bay al {C['tel_h']} y tu docena estará lista cuando llegues."),
        ("Do you make empanada trays for parties?", "¿Hacen bandejas de empanadas para fiestas?",
         f'Yes. Empanada trays are part of our <a href="{lk("/catering", "en")}">catering</a> for birthdays, office lunches, baptisms and match days.',
         f'Sí. Las bandejas de empanadas son parte de nuestro <a href="{lk("/catering", "es")}">catering</a> para cumpleaños, almuerzos de oficina, bautizos y partidos.'),
        faq_wholesale(),
    ]
    body = f'''{sub_hero(trail, "Colombian <em>empanadas</em>, made by hand every morning", "<em>Empanadas</em> colombianas hechas a mano cada mañana",
        "Golden and crispy, from our kitchens in Kendall and Cutler Bay, Miami. Order a dozen for the office, the party or the family.",
        "Doradas y crocantes, de nuestras cocinas en Kendall y Cutler Bay, Miami. Pide una docena para la oficina, la fiesta o la familia.",
        "07-menu-empanada-tray", order_btn("btn btn-red", "Order a dozen", "Ordenar una docena") + A("/catering", "Empanada trays", "Bandejas de empanadas", cls="btn btn-line"), pos="center 35%")}
{answer("Where can I get Colombian empanadas in Kendall or Cutler Bay?", "¿Dónde consigo empanadas colombianas en Kendall o Cutler Bay?",
        f"At Macita's Restaurant &amp; Bakery. Colombian empanadas are made by hand every morning at {K['street']} in Kendall and {C['street']} in Cutler Bay, Miami. Come in from 7:30 AM (8 AM on Sunday), or call {K['tel_h']} in Kendall or {C['tel_h']} in Cutler Bay to order a dozen for pickup.",
        f"En Macita's Restaurant &amp; Bakery. Las empanadas colombianas se hacen a mano cada mañana en {K['street']} en Kendall y {C['street']} en Cutler Bay, Miami. Ven desde las 7:30 AM (8 AM el domingo), o llama al {K['tel_h']} en Kendall o al {C['tel_h']} en Cutler Bay para pedir una docena.")}
<section class="emp" style="margin-top:84px">
  <div class="emp-grid">
    <div class="emp-copy">
      {T("p", "Our signature", "La especialidad de la casa", cls="kicker", style="color:var(--ink)")}
      {T("h2", "Golden, crispy, by the dozen", "Doradas, crocantes, por docena")}
      {T("p", "Made by hand every morning. Order a dozen for the office, the party or the family, and it's ready when you get there.", "Hechas a mano cada mañana. Pide una docena para la oficina, la fiesta o la familia, y estará lista cuando llegues.")}
      <div>{order_btn("btn btn-ink", "Order a dozen", "Ordenar una docena")}</div>
    </div>
    <div class="emp-photos">
      <div>{img("06-menu-empanada-cheese-pull", sizes="(min-width:900px) 58vw, 100vw")}</div>
      <div>{img("08-gallery-empanada-closeup", sizes="(min-width:900px) 29vw, 50vw")}</div>
      <div>{img("10-bakery-empanadas-pandebono-spread", sizes="(min-width:900px) 29vw, 50vw")}</div>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    {T("p", "Three ways to get them", "Tres formas de pedirlas", cls="kicker")}
    {T("h2", "For breakfast, for the party, for your shop", "Para el desayuno, la fiesta o tu negocio")}
    <div class="tiles t3">
      <div class="tile">{T("h3", "With breakfast", "En el desayuno")}{T("p", f"Empanadas come with our Colombian breakfast, alongside pandebono, chorizo, chicharrón and Colombian coffee. <a href='{lk('/menu', 'en')}#breakfast'>See breakfast</a>", f"Las empanadas vienen con nuestro desayuno colombiano, junto al pandebono, chorizo, chicharrón y café colombiano. <a href='{lk('/menu', 'es')}#breakfast'>Ver desayuno</a>")}</div>
      <div class="tile">{T("h3", "For parties", "Para fiestas")}{T("p", f"Empanada trays for birthdays, office lunches, baptisms and match days. Tell us the date and how many people. <a href='{lk('/catering', 'en')}'>Request a quote</a>", f"Bandejas de empanadas para cumpleaños, almuerzos de oficina, bautizos y partidos. Dinos la fecha y cuántas personas. <a href='{lk('/catering', 'es')}'>Pide cotización</a>")}</div>
      <div class="tile">{T("h3", "For your shop", "Para tu negocio")}{T("p", f"Cafés, bakeries, markets and restaurants around Miami can carry Macita's empanadas. <a href='{lk('/wholesale', 'en')}'>Ask for a free sample box</a>", f"Cafés, panaderías, mercados y restaurantes en Miami pueden vender las empanadas de Macita's. <a href='{lk('/wholesale', 'es')}'>Pide una caja de muestra gratis</a>")}</div>
    </div>
  </div>
</section>
<section class="band">
  <div class="wrap">
    {T("p", "Two kitchens", "Dos cocinas", cls="kicker")}
    {T("h2", "Fresh every morning in Kendall and Cutler Bay", "Frescas cada mañana en Kendall y Cutler Bay")}
    {T("p", f"{K['street']}, Kendall · {K['tel_h']}<br>{C['street']}, Cutler Bay · {C['tel_h']}", None, cls="sub")}
    <div class="row-btns">{A("/locations/kendall", "Macita's Kendall", None, cls="btn btn-gold")}{A("/locations/cutler-bay", "Macita's Cutler Bay", None, cls="btn btn-line")}</div>
  </div>
</section>
{qa_block(qa)}'''
    page("/empanadas", "empanadas",
         ("Colombian Empanadas in Kendall & Cutler Bay, Miami | Macita's", "Empanadas colombianas en Kendall y Cutler Bay, Miami | Macita's"),
         ("Colombian empanadas made by hand every morning at Macita's in Kendall and Cutler Bay, Miami. Order a dozen for pickup, empanada trays for parties, or wholesale for your café.",
          "Empanadas colombianas hechas a mano cada mañana en Macita's, Kendall y Cutler Bay, Miami. Pide una docena para recoger, bandejas para fiestas o al por mayor para tu café."),
         body, ld=[crumbs_ld(trail, "/empanadas"), faq_ld(qa, "/empanadas")])


def build_bakery():
    trail = [HOME, ("/bakery", "Bakery", "Panadería")]
    qa = [
        faq_open(),
        ("Do you have pandebono and buñuelos?", "¿Tienen pandebono y buñuelos?",
         "Yes, warm from the oven at both locations, with Colombian coffee and coladas.",
         "Sí, recién salidos del horno en ambas ubicaciones, con café colombiano y coladas."),
        faq_cakes(),
    ]
    body = f'''{sub_hero(trail, "Colombian <em>bakery</em> and café", "<em>Panadería</em> y café colombiano",
        "Pandebono and buñuelos warm from the oven, Colombian coffee and coladas, and breakfast from 7:30 AM in Kendall and Cutler Bay.",
        "Pandebono y buñuelos recién salidos del horno, café colombiano y coladas, y desayunos desde las 7:30 AM en Kendall y Cutler Bay.",
        "10-bakery-empanadas-pandebono-spread", order_btn() + A("/menu#bakery", "Bakery menu", "Menú de panadería", cls="btn btn-line"))}
{answer("Where can I get pandebono and buñuelos in Kendall or Cutler Bay?", "¿Dónde consigo pandebono y buñuelos en Kendall o Cutler Bay?",
        f"At Macita's Restaurant &amp; Bakery, {K['street']} in Kendall and {C['street']} in Cutler Bay, Miami. Pandebono and buñuelos come warm from the oven, with Colombian coffee and coladas, starting at 7:30 AM Monday to Saturday and 8 AM on Sunday. Cakes and party trays are made to order.",
        f"En Macita's Restaurant &amp; Bakery, {K['street']} en Kendall y {C['street']} en Cutler Bay, Miami. El pandebono y los buñuelos salen calientitos del horno, con café colombiano y coladas, desde las 7:30 AM de lunes a sábado y las 8 AM el domingo. Tortas y bandejas para fiestas por encargo.")}
<section>
  <div class="wrap split">
    <div class="stack">
      <div>{img("10-bakery-empanadas-pandebono-spread", sizes="(min-width:900px) 30vw, 55vw")}</div>
      <div>{img("09-hero-waffle-coffee", sizes="(min-width:900px) 25vw, 45vw")}</div>
      <div>{img("11-bakery-waffle-berry-sauce", sizes="(min-width:900px) 25vw, 45vw")}</div>
    </div>
    <div>
      {T("p", "Bakery &amp; café", "Panadería y café", cls="kicker")}
      {T("h2", "Start the morning like you're in Colombia", "Empieza la mañana como en Colombia")}
      <ul class="list">
        {T("li", "Pandebono and buñuelos, warm from the oven", "Pandebono y buñuelos, recién salidos del horno")}
        {T("li", "Colombian coffee and coladas", "Café colombiano y coladas")}
        {T("li", "Breakfast from 7:30 AM (8 AM on Sunday)", "Desayunos desde las 7:30 AM (8 AM el domingo)")}
        {T("li", "Cakes and party trays to order", "Tortas y bandejas para fiestas por encargo")}
      </ul>
      <div class="row-btns">{order_btn()}{A("/catering", "Order for a party", "Pedir para una fiesta", cls="btn btn-line")}</div>
    </div>
  </div>
</section>
<section class="sand">
  <div class="wrap">
    {T("p", "From the bakery", "De la panadería", cls="kicker")}
    {T("h2", "What to get with your coffee", "Qué pedir con tu café")}
    <div class="menu-grid">{"".join(dish_card(d) for d in DISHES if d[1] in ("bakery", "coffee"))}</div>
  </div>
</section>
<section>
  <div class="wrap">
    <div class="tiles">
      <div class="tile">{T("h3", "Colombian breakfast", "Desayuno colombiano")}{T("p", f"Pandebono, empanadas, chorizo and chicharrón, with Colombian coffee. <a href='{lk('/menu', 'en')}#breakfast'>See breakfast</a>", f"Pandebono, empanadas, chorizo y chicharrón, con café colombiano. <a href='{lk('/menu', 'es')}#breakfast'>Ver desayuno</a>")}</div>
      <div class="tile">{T("h3", "Cakes and party trays", "Tortas y bandejas para fiestas")}{T("p", f"Made to order for birthdays, offices and celebrations. <a href='{lk('/catering', 'en')}'>Request a quote</a>", f"Por encargo para cumpleaños, oficinas y celebraciones. <a href='{lk('/catering', 'es')}'>Pide cotización</a>")}</div>
    </div>
  </div>
</section>
{qa_block(qa)}'''
    page("/bakery", "bakery",
         ("Colombian Bakery in Kendall & Cutler Bay: Pandebono, Buñuelos | Macita's", "Panadería colombiana en Kendall y Cutler Bay: pandebono y buñuelos | Macita's"),
         ("Colombian bakery and café in Miami: pandebono and buñuelos warm from the oven, Colombian coffee, coladas, breakfast from 7:30 AM, and cakes and party trays to order.",
          "Panadería y café colombiano en Miami: pandebono y buñuelos recién horneados, café colombiano, coladas, desayunos desde las 7:30 AM, y tortas y bandejas por encargo."),
         body, ld=[crumbs_ld(trail, "/bakery"), faq_ld(qa, "/bakery")])


def build_catering():
    trail = [HOME, ("/catering", "Catering", None)]
    qa = [
        ("What can I order for a party?", "¿Qué puedo pedir para una fiesta?",
         "Empanada trays, picadas and party platters, plus cakes and party trays to order.",
         "Bandejas de empanadas, picadas y platos para fiestas, además de tortas y bandejas por encargo."),
        ("How fast will you get back to me?", "¿Qué tan rápido me responden?",
         "Send the date and how many people, and we call you back the same day.",
         "Envía la fecha y cuántas personas, y te llamamos el mismo día."),
        ("Can I order catering by phone?", "¿Puedo pedir catering por teléfono?",
         f"Yes. Call Kendall at {K['tel_h']} or Cutler Bay at {C['tel_h']}.",
         f"Sí. Llama a Kendall al {K['tel_h']} o a Cutler Bay al {C['tel_h']}."),
    ]
    body = f'''{sub_hero(trail, "Colombian <em>catering</em> and party trays", "<em>Catering</em> colombiano y bandejas para fiestas",
        "Birthdays, office lunches, baptisms, match days. Tell us the date and how many people, and we'll call you back today.",
        "Cumpleaños, almuerzos de oficina, bautizos, partidos. Dinos la fecha y cuántas personas, y te llamamos hoy mismo.",
        "04-menu-picada-platter", f'<a href="#quote" class="btn btn-red" data-en="Request a quote" data-es="Pedir cotización">{tr("Request a quote", "Pedir cotización")}</a>' + A("/menu", "See the menu", "Ver el menú", cls="btn btn-line"))}
{answer("Who does Colombian catering in Kendall and Cutler Bay?", "¿Quién hace catering colombiano en Kendall y Cutler Bay?",
        "Macita's Restaurant &amp; Bakery caters birthdays, office lunches, baptisms and match days from its Kendall and Cutler Bay locations in Miami. Choose empanada trays, picadas and party platters, plus cakes and party trays to order. Send the date and number of people with the form on this page, and Macita's calls you back the same day.",
        "Macita's Restaurant &amp; Bakery hace catering para cumpleaños, almuerzos de oficina, bautizos y partidos desde sus ubicaciones de Kendall y Cutler Bay en Miami. Elige bandejas de empanadas, picadas y platos para fiestas, además de tortas y bandejas por encargo. Envía la fecha y el número de personas con el formulario y Macita's te llama el mismo día.")}
<section id="quote">
  <div class="wrap cards2">
    {catering_form()}
    <div>
      {T("p", "What we make", "Lo que preparamos", cls="kicker")}
      {T("h2", "Food for the whole party", "Comida para toda la fiesta")}
      <ul class="list">
        {T("li", "Empanada trays", "Bandejas de empanadas")}
        {T("li", "Picadas to share", "Picadas para compartir")}
        {T("li", "Party platters", "Platos para fiestas")}
        {T("li", "Cakes and party trays to order", "Tortas y bandejas para fiestas por encargo")}
      </ul>
      <div class="photos3">
        <div>{img("07-menu-empanada-tray", sizes="(min-width:900px) 15vw, 33vw")}</div>
        <div>{img("04-menu-picada-platter", sizes="(min-width:900px) 15vw, 33vw")}</div>
        <div>{img("14-story-staff-platter", sizes="(min-width:900px) 15vw, 33vw")}</div>
      </div>
    </div>
  </div>
</section>
<section class="sand">
  <div class="wrap">
    {T("p", "How it works", "Cómo funciona", cls="kicker")}
    {T("h2", "Two steps to a full table", "Dos pasos para una mesa llena")}
    <div class="tiles">
      <div class="tile"><span class="n">1</span>{T("h3", "Tell us the date", "Dinos la fecha")}{T("p", "Send your name, phone, the date and how many people with the form above.", "Envía tu nombre, teléfono, la fecha y cuántas personas con el formulario.")}</div>
      <div class="tile"><span class="n">2</span>{T("h3", "We call you back today", "Te llamamos hoy")}{T("p", f"We call you back the same day to plan the order. Prefer to call? Kendall {K['tel_h']} · Cutler Bay {C['tel_h']}.", f"Te llamamos el mismo día para planear el pedido. ¿Prefieres llamar? Kendall {K['tel_h']} · Cutler Bay {C['tel_h']}.")}</div>
    </div>
    {T("h2", "Made for", "Ideal para", style="margin-top:56px;font-size:clamp(28px,3vw,38px)")}
    <div class="chips">{T("span", "Birthdays", "Cumpleaños")}{T("span", "Office lunches", "Almuerzos de oficina")}{T("span", "Baptisms", "Bautizos")}{T("span", "Match days", "Partidos")}</div>
  </div>
</section>
{qa_block(qa, bg="")}'''
    page("/catering", "catering",
         ("Colombian Catering & Party Trays in Kendall and Cutler Bay | Macita's", "Catering colombiano y bandejas para fiestas en Kendall y Cutler Bay | Macita's"),
         ("Colombian catering from Macita's in Miami: empanada trays, picadas, party platters, cakes and party trays for birthdays, office lunches, baptisms and match days. Same-day callback.",
          "Catering colombiano de Macita's en Miami: bandejas de empanadas, picadas, platos para fiestas, tortas y bandejas para cumpleaños, oficinas, bautizos y partidos. Te llamamos el mismo día."),
         body, ld=[crumbs_ld(trail, "/catering"), faq_ld(qa, "/catering")])


def build_wholesale():
    trail = [HOME, ("/wholesale", "Wholesale", "Al por mayor")]
    qa = [
        ("Who can buy Macita's empanadas wholesale?", "¿Quién puede comprar empanadas al por mayor?",
         "Cafés, bakeries, markets and restaurants around Miami.",
         "Cafés, panaderías, mercados y restaurantes en Miami."),
        ("Is the sample box free?", "¿La caja de muestra es gratis?",
         "Yes. Request a free sample box with the form and we'll bring it by.",
         "Sí. Pide una caja de muestra gratis con el formulario y te la llevamos."),
        ("Are these the same empanadas you serve in the restaurants?", "¿Son las mismas empanadas de los restaurantes?",
         "Yes, the same empanadas we make by hand every morning in Kendall and Cutler Bay.",
         "Sí, las mismas empanadas que hacemos a mano cada mañana en Kendall y Cutler Bay."),
    ]
    body = f'''{sub_hero(trail, "Wholesale Colombian <em>empanadas</em> for your shop", "<em>Empanadas</em> colombianas al por mayor para tu negocio",
        "For cafés, bakeries, markets and restaurants around Miami. Ask for a free sample box and we'll bring it by.",
        "Para cafés, panaderías, mercados y restaurantes en Miami. Pide una caja de muestra gratis y te la llevamos.",
        "08-gallery-empanada-closeup", f'<a href="#samples" class="btn btn-red" data-en="Request free samples" data-es="Pedir muestras gratis">{tr("Request free samples", "Pedir muestras gratis")}</a>' + A("/empanadas", "Our empanadas", "Nuestras empanadas", cls="btn btn-line"))}
{answer("Can my café or market sell Macita's empanadas?", "¿Mi café o mercado puede vender las empanadas de Macita's?",
        "Yes. Macita's Restaurant &amp; Bakery supplies its handmade Colombian empanadas wholesale to cafés, bakeries, markets and restaurants around Miami. Request a free sample box with the form on this page and Macita's will reach out and bring it by. They are the same empanadas made by hand every morning in Kendall and Cutler Bay.",
        "Sí. Macita's Restaurant &amp; Bakery surte sus empanadas colombianas hechas a mano al por mayor a cafés, panaderías, mercados y restaurantes en Miami. Pide una caja de muestra gratis con el formulario de esta página y Macita's te contactará para llevártela. Son las mismas empanadas hechas a mano cada mañana en Kendall y Cutler Bay.")}
<section id="samples">
  <div class="wrap split">
    <div>
      {T("p", "Wholesale", "Venta al por mayor", cls="kicker")}
      {T("h2", "Put Macita's empanadas in your shop", "Lleva las empanadas de Macita's a tu negocio")}
      {T("p", "For cafés, bakeries, markets and restaurants around Miami. Ask for a free sample box and we'll bring it by.", "Para cafés, panaderías, mercados y restaurantes en Miami. Pide una caja de muestra gratis y te la llevamos.", cls="sub")}
      <div class="chips">{T("span", "Cafés", None)}{T("span", "Bakeries", "Panaderías")}{T("span", "Markets", "Mercados")}{T("span", "Restaurants", "Restaurantes")}</div>
    </div>
    {wholesale_form()}
  </div>
</section>
<section class="sand">
  <div class="wrap">
    {T("p", "How it works", "Cómo funciona", cls="kicker")}
    {T("h2", "From our kitchen to your counter", "De nuestra cocina a tu mostrador")}
    <div class="tiles t3">
      <div class="tile"><span class="n">1</span>{T("h3", "Request samples", "Pide muestras")}{T("p", "Tell us your business name, your name and phone, and the type of business.", "Dinos el nombre del negocio, tu nombre y teléfono, y el tipo de negocio.")}</div>
      <div class="tile"><span class="n">2</span>{T("h3", "We reach out", "Te contactamos")}{T("p", "We reach out to set up your free sample box.", "Te contactamos para preparar tu caja de muestra gratis.")}</div>
      <div class="tile"><span class="n">3</span>{T("h3", "We bring it by", "Te la llevamos")}{T("p", "Taste the same empanadas we make by hand every morning.", "Prueba las mismas empanadas que hacemos a mano cada mañana.")}</div>
    </div>
    <div class="photos3">
      <div>{img("07-menu-empanada-tray", sizes="33vw")}</div>
      <div>{img("06-menu-empanada-cheese-pull", sizes="33vw")}</div>
      <div>{img("08-gallery-empanada-closeup", sizes="33vw")}</div>
    </div>
  </div>
</section>
{qa_block(qa, bg="")}'''
    page("/wholesale", "wholesale",
         ("Wholesale Colombian Empanadas for Cafés & Markets in Miami | Macita's", "Empanadas colombianas al por mayor para cafés y mercados en Miami | Macita's"),
         ("Carry Macita's handmade Colombian empanadas in your café, bakery, market or restaurant in Miami. Request a free sample box and we'll bring it by.",
          "Vende las empanadas colombianas hechas a mano de Macita's en tu café, panadería, mercado o restaurante en Miami. Pide una caja de muestra gratis y te la llevamos."),
         body, ld=[crumbs_ld(trail, "/wholesale"), faq_ld(qa, "/wholesale")])


def build_locations():
    trail = [HOME, ("/locations", "Locations", "Ubicaciones")]
    qa = [faq_open(), faq_close(), faq_order(), faq_delivery()]
    body = f'''{sub_hero(trail, "Our <em>locations</em>", "Nuestras <em>ubicaciones</em>",
        "Two Macita's in Miami: Kendall and Cutler Bay. Same recipes, same welcome, every day from 7:30 AM.",
        "Dos Macita's en Miami: Kendall y Cutler Bay. Las mismas recetas y el mismo cariño, todos los días desde las 7:30 AM.",
        "13-gallery-dining-room-decor", A("/locations/kendall", "Kendall", None, cls="btn btn-red") + A("/locations/cutler-bay", "Cutler Bay", None, cls="btn btn-line"))}
{answer("Where is Macita's?", "¿Dónde queda Macita's?",
        f"Macita's Restaurant &amp; Bakery has two locations in Miami, Florida. Macita's Kendall is at {addr1(K)}, phone {K['tel_h']}. Macita's Cutler Bay is at {addr1(C)}, phone {C['tel_h']}. Both open at 7:30 AM Monday to Saturday and 8 AM on Sunday.",
        f"Macita's Restaurant &amp; Bakery tiene dos ubicaciones en Miami, Florida. Macita's Kendall queda en {addr1(K)}, teléfono {K['tel_h']}. Macita's Cutler Bay queda en {addr1(C)}, teléfono {C['tel_h']}. Ambas abren a las 7:30 AM de lunes a sábado y a las 8 AM el domingo.")}
<section>
  <div class="wrap">
    {T("p", "Two locations", "Dos ubicaciones", cls="kicker")}
    {T("h2", "Find your Macita's", "Encuentra tu Macita's")}
    <div class="locs">{loc_card(K)}{loc_card(C)}</div>
  </div>
</section>
{qa_block(qa)}'''
    page("/locations", "locations",
         ("Locations: Kendall & Cutler Bay, Miami | Macita's Colombian Restaurant", "Ubicaciones: Kendall y Cutler Bay, Miami | Macita's"),
         (f"Macita's Colombian restaurant and bakery locations: {addr1(K)} ({K['tel_h']}) and {addr1(C)} ({C['tel_h']}). Hours, maps and directions.",
          f"Ubicaciones de Macita's: {addr1(K)} ({K['tel_h']}) y {addr1(C)} ({C['tel_h']}). Horario, mapas y cómo llegar."),
         body, ld=[restaurant_ld(K), restaurant_ld(C), crumbs_ld(trail, "/locations"), faq_ld(qa, "/locations")])


def build_location(loc):
    other = C if loc is K else K
    p = f"/locations/{loc['slug']}"
    trail = [HOME, ("/locations", "Locations", "Ubicaciones"), (p, loc["name"], None)]
    areas = [a for a in loc["areas"] if a != "Miami"]
    areas_en = ", ".join(areas[:-1]) + " and " + areas[-1] if len(areas) > 1 else areas[0]
    areas_es = ", ".join(areas[:-1]) + " y " + areas[-1] if len(areas) > 1 else areas[0]
    order_word_en = "pickup or delivery" if loc["delivery"] else "pickup"
    order_word_es = "para recoger o a domicilio" if loc["delivery"] else "para recoger"
    qa = [
        (f"What are the hours at Macita's {loc['name']}?", f"¿Cuál es el horario de Macita's {loc['name']}?",
         f"Open {loc['hours_en']}.", f"Abierto {loc['hours_es']}."),
        (f"What is the phone number for Macita's {loc['name']}?", f"¿Cuál es el teléfono de Macita's {loc['name']}?",
         f"{loc['tel_h']}. Call to order {order_word_en}.", f"{loc['tel_h']}. Llama para ordenar {order_word_es}."),
        (f"Does Macita's {loc['name']} serve breakfast?", f"¿Macita's {loc['name']} sirve desayuno?",
         "Yes. Colombian breakfast starts at 7:30 AM Monday to Saturday and 8 AM on Sunday: pandebono, empanadas, chorizo and chicharrón, with Colombian coffee.",
         "Sí. El desayuno colombiano empieza a las 7:30 AM de lunes a sábado y a las 8 AM el domingo: pandebono, empanadas, chorizo y chicharrón, con café colombiano."),
        ("Can I order empanadas by the dozen here?", "¿Puedo pedir empanadas por docena aquí?",
         f"Yes. They're made by hand every morning. Call {loc['tel_h']} and your dozen is ready when you get there.",
         f"Sí. Se hacen a mano cada mañana. Llama al {loc['tel_h']} y tu docena estará lista cuando llegues."),
    ]
    if loc["delivery"]:
        qa.insert(2, (f"Does Macita's {loc['name']} deliver?", f"¿Macita's {loc['name']} tiene domicilio?",
                      f"Yes. Call {loc['tel_h']} to order pickup or delivery.", f"Sí. Llama al {loc['tel_h']} para ordenar para recoger o a domicilio."))
    qa.append((f"Is there another Macita's near {loc['name']}?", f"¿Hay otro Macita's cerca de {loc['name']}?",
               f'Yes, <a href="{lk("/locations/" + other["slug"], "en")}">Macita\'s {other["name"]}</a> at {addr1(other)}, {other["tel_h"]}.',
               f'Sí, <a href="{lk("/locations/" + other["slug"], "es")}">Macita\'s {other["name"]}</a> en {addr1(other)}, {other["tel_h"]}.'))
    dishes = {d[0]: d for d in DISHES}
    picks = ["empanadas", "bandeja-paisa", "colombian-breakfast"]
    body = f'''{sub_hero(trail, f"Colombian restaurant &amp; bakery in <em>{loc['name']}</em>", f"Restaurante y panadería colombiana en <em>{loc['name']}</em>",
        f"Macita's {loc['name']}, {addr1(loc)}. Handmade empanadas, bandeja paisa, pandebono and Colombian coffee from 7:30 AM.",
        f"Macita's {loc['name']}, {addr1(loc)}. Empanadas hechas a mano, bandeja paisa, pandebono y café colombiano desde las 7:30 AM.",
        loc["photo"], T("a", loc["order_en"], loc["order_es"], cls="btn btn-red", href="tel:" + loc["tel"]) + T("a", "Directions", "Cómo llegar", cls="btn btn-line", href=maps_dir(loc)),
        pos="center 35%" if loc["slug"] == "cutler-bay" else "")}
{answer(f"Where can I get Colombian food in {loc['name']}?", f"¿Dónde hay comida colombiana en {loc['name']}?",
        f"Macita's {loc['name']}, at {addr1(loc)}, serves Colombian breakfast, empanadas made by hand every morning, bandeja paisa, pandebono and Colombian coffee. It's open {loc['hours_en']}. Call {loc['tel_h']} to order {order_word_en}.",
        f"Macita's {loc['name']}, en {addr1(loc)}, sirve desayuno colombiano, empanadas hechas a mano cada mañana, bandeja paisa y pandebono. Abre {loc['hours_es']}. Pedidos al {loc['tel_h']}.")}
<section id="visit">
  <div class="wrap locinfo">
    <div class="infocard">
      {T("h2", "Hours &amp; contact", "Horario y contacto")}
      <p class="now"><span class="open-now" data-loc="{loc["key"]}">{tr("Call to order", "Llama para ordenar")}</span></p>
      <p class="addr" style="margin-top:16px"><b>{esc(BRAND)} ({loc["name"]})</b><br>{loc["street"]}<br>{loc["city"]}, {loc["region"]} {loc["zip"]}<br><a href="tel:{loc["tel"]}">{loc["tel_h"]}</a></p>
      {hours_table(loc)}
      <div class="btns">
        {T("a", loc["order_en"], loc["order_es"], cls="btn btn-red", href="tel:" + loc["tel"])}
        {T("a", "Call", "Llamar", cls="btn btn-line", href="tel:" + loc["tel"])}
        {T("a", "Directions", "Cómo llegar", cls="btn btn-line", href=maps_dir(loc))}
      </div>
    </div>
    <div class="mapbox"><iframe title="{esc(tr("Map", "Mapa"))}: Macita's {loc["name"]}, {loc["street"]}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="{maps_embed(loc)}"></iframe></div>
  </div>
</section>
<section class="sand">
  <div class="wrap split">
    <div>
      {T("p", "Getting here", "Cómo llegar", cls="kicker")}
      {T("h2", f"Find us {loc['road_en']}", f"Encuéntranos {loc['road_es']}")}
      {T("p", f"Macita's {loc['name']} is at {addr1(loc)}. Tap Directions for turn-by-turn directions in Google Maps, or call {loc['tel_h']} and we'll help you find us.", f"Macita's {loc['name']} queda en {addr1(loc)}. Toca Cómo llegar para ver la ruta en Google Maps, o llama al {loc['tel_h']} y te ayudamos a encontrarnos.", cls="sub")}
      <div class="row-btns">{T("a", "Get directions", "Ver la ruta", cls="btn btn-ink", href=maps_dir(loc))}</div>
    </div>
    <div>
      {T("p", "Nearby", "Cerca", cls="kicker")}
      {T("h2", "Your Colombian kitchen close to home", "Tu cocina colombiana cerca de casa")}
      {T("p", f"Serving {areas_en} and the rest of Miami. Looking for the other Macita's? <a href='{lk('/locations/' + other['slug'], 'en')}'>Macita's {other['name']}</a> is at {other['street']}.", f"Para {areas_es} y el resto de Miami. ¿Buscas el otro Macita's? <a href='{lk('/locations/' + other['slug'], 'es')}'>Macita's {other['name']}</a> queda en {other['street']}.", cls="sub")}
      <div class="chips">{"".join(f"<span>{a}</span>" for a in areas)}</div>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    {T("p", "What to order", "Qué pedir", cls="kicker")}
    {T("h2", f"Favorites at Macita's {loc['name']}", f"Los favoritos de Macita's {loc['name']}")}
    <div class="menu-grid">{"".join(dish_card(dishes[d]) for d in picks)}</div>
    <div class="row-btns">{A("/menu", "See the full menu", "Ver el menú completo", cls="btn btn-ink")}{A("/catering", "Catering", None, cls="btn btn-line")}{A("/wholesale", "Wholesale", "Al por mayor", cls="btn btn-line")}</div>
  </div>
</section>
{qa_block(qa)}'''
    page(p, f"location-{loc['slug']}",
         (f"Macita's {loc['name']} | Colombian Restaurant & Bakery, {loc['street']}, Miami",
          f"Macita's {loc['name']} | Restaurante y panadería colombiana, {loc['street']}, Miami"),
         (f"Macita's {loc['name']}: Colombian restaurant and bakery at {addr1(loc)}. Hours, live open status, map, directions and {order_word_en} orders. Call {loc['tel_h']}.",
          f"Macita's {loc['name']}: restaurante y panadería colombiana en {addr1(loc)}. Horario, estado en vivo, mapa, cómo llegar y pedidos {order_word_es}. Llama al {loc['tel_h']}."),
         body, ld=[restaurant_ld(loc), crumbs_ld(trail, p), faq_ld(qa, p)])


def build_family():
    trail = [HOME, ("/our-family", "Our family", "Nuestra familia")]
    qa = [
        ("Where are Macita's restaurants?", "¿Dónde quedan los restaurantes de Macita's?",
         f'In Miami: <a href="{lk("/locations/kendall", "en")}">{K["street"]}, Kendall</a> and <a href="{lk("/locations/cutler-bay", "en")}">{C["street"]}, Cutler Bay</a>.',
         f'En Miami: <a href="{lk("/locations/kendall", "es")}">{K["street"]}, Kendall</a> y <a href="{lk("/locations/cutler-bay", "es")}">{C["street"]}, Cutler Bay</a>.'),
        ("Do you celebrate Colombian traditions?", "¿Celebran las tradiciones colombianas?",
         "Yes, every one of them with our guests, from Día de las Velitas to every match day.",
         "Sí, todas con nuestros clientes, desde el Día de las Velitas hasta cada partido."),
        ("How can I keep up with Macita's?", "¿Cómo me entero de lo nuevo en Macita's?",
         f'Follow <a href="{INSTAGRAM}">{IG_HANDLE}</a> on Instagram, or join the birthday club for the weekly special by text.',
         f'Síguenos en Instagram como <a href="{INSTAGRAM}">{IG_HANDLE}</a>, o únete al club de cumpleaños para recibir el especial de la semana por texto.'),
    ]
    body = f'''{sub_hero(trail, "More than a restaurant. <em>We're a family.</em>", "Más que un restaurante, <em>somos una familia.</em>",
        "The same recipes, the same welcome, every single day, in Kendall and Cutler Bay.",
        "Las mismas recetas y el mismo cariño, todos los días, en Kendall y Cutler Bay.",
        "15-story-staff-group-dining-room", A("/locations", "Visit us", "Visítanos", cls="btn btn-red") + A("/menu", "See the menu", "Ver el menú", cls="btn btn-line"))}
{answer("Who is behind Macita's?", "¿Quién está detrás de Macita's?",
        "Macita's Restaurant &amp; Bakery is a family's Colombian restaurant and bakery in Miami. The family brought the flavors of home to Miami, and today the team in Kendall and Cutler Bay still cooks the empanadas, the pandebono and the Sunday bandeja the way they were taught, and celebrates Colombian traditions with every guest.",
        "Macita's Restaurant &amp; Bakery es el restaurante y panadería colombiana de una familia en Miami. La familia trajo los sabores de casa a Miami, y hoy el equipo de Kendall y Cutler Bay sigue cocinando las empanadas, el pandebono y la bandeja del domingo como se los enseñaron, y celebra las tradiciones colombianas con cada cliente.")}
<section class="story">
  <div class="wrap split">
    <div>
      {T("p", "Our family", "Nuestra familia", cls="kicker")}
      {T("h2", "The flavors of home, in Miami", "Los sabores de casa, en Miami")}
      {T("blockquote", "The same recipes, the same welcome, every single day.", "Las mismas recetas y el mismo cariño, todos los días.")}
      {T("p", "Our family brought the flavors of home to Miami: the empanadas, the pandebono, the Sunday bandeja. Today our team still cooks them the way they were taught, and celebrates every Colombian tradition with you, from Día de las Velitas to every match day.", "Nuestra familia trajo los sabores de casa a Miami: las empanadas, el pandebono, la bandeja del domingo. Hoy nuestro equipo los sigue cocinando como se los enseñaron, y celebramos cada tradición colombiana contigo, desde el Día de las Velitas hasta cada partido.", cls="sub")}
    </div>
    <div class="story-img">{img("14-story-staff-platter", sizes="(min-width:900px) 45vw, 100vw")}</div>
  </div>
</section>
<section>
  <div class="wrap">
    {T("p", "Come see us", "Ven a visitarnos", cls="kicker")}
    {T("h2", "Every visit feels like a celebration", "Cada visita se siente como una fiesta")}
    <div class="gal">
      <div>{img("12-gallery-dining-room-cheers", sizes="(min-width:900px) 25vw, 50vw")}</div>
      <div>{img("13-gallery-dining-room-decor", sizes="(min-width:900px) 25vw, 50vw")}</div>
      <div>{img("02-menu-bandeja-paisa", sizes="(min-width:900px) 25vw, 50vw")}</div>
      <div>{img("10-bakery-empanadas-pandebono-spread", sizes="(min-width:900px) 25vw, 50vw")}</div>
    </div>
    <div class="tiles t3" style="margin-top:48px">
      <div class="tile">{T("h3", "Día de las Velitas", None)}{T("p", "We celebrate every Colombian tradition with you, Día de las Velitas included.", "Celebramos cada tradición colombiana contigo, incluido el Día de las Velitas.")}</div>
      <div class="tile">{T("h3", "Every match day", "Cada partido")}{T("p", f"Match days are for sharing. Order a picada or an empanada tray for the game. <a href='{lk('/catering', 'en')}'>Catering</a>", f"Los partidos son para compartir. Pide una picada o una bandeja de empanadas para el partido. <a href='{lk('/catering', 'es')}'>Catering</a>")}</div>
      <div class="tile">{T("h3", "Two homes in Miami", "Dos casas en Miami")}{T("p", f"<a href='{lk('/locations/kendall', 'en')}'>Kendall</a> and <a href='{lk('/locations/cutler-bay', 'en')}'>Cutler Bay</a>, open every day from 7:30 AM (8 AM on Sunday).", f"<a href='{lk('/locations/kendall', 'es')}'>Kendall</a> y <a href='{lk('/locations/cutler-bay', 'es')}'>Cutler Bay</a>, abiertos todos los días desde las 7:30 AM (8 AM el domingo).")}</div>
    </div>
  </div>
</section>
<section class="sand" style="padding-top:64px">
  <div class="wrap cards2">
    {club_form()}
    <div class="card" style="background:#fff;border:1px solid var(--line)">
      {T("h3", "Follow the family", "Sigue a la familia")}
      {T("p", "Daily plates, bakery news and celebrations from both locations.", "Platos del día, novedades de la panadería y celebraciones de ambas ubicaciones.")}
      <p style="margin-top:22px"><a href="{INSTAGRAM}" class="btn btn-line" rel="noopener">{IG_HANDLE}</a></p>
    </div>
  </div>
</section>
{qa_block(qa, bg="")}'''
    page("/our-family", "our-family",
         ("Our Family | Macita's Colombian Restaurant & Bakery, Miami", "Nuestra familia | Macita's, restaurante y panadería colombiana en Miami"),
         ("Macita's is a family's Colombian restaurant and bakery in Kendall and Cutler Bay, Miami: the same recipes and the same welcome every day, from Día de las Velitas to every match day.",
          "Macita's es el restaurante y panadería colombiana de una familia en Kendall y Cutler Bay, Miami: las mismas recetas y el mismo cariño, del Día de las Velitas a cada partido."),
         body, ld=[crumbs_ld(trail, "/our-family"), faq_ld(qa, "/our-family")])


def build_faq():
    trail = [HOME, ("/faq", "FAQ", "Preguntas frecuentes")]
    groups = [
        ("visit", "Visiting and hours", "Visitas y horario", [
            ("Where is Macita's?", "¿Dónde queda Macita's?",
             f'Two locations in Miami: <a href="{lk("/locations/kendall", "en")}">Macita\'s Kendall</a>, {addr1(K)}, and <a href="{lk("/locations/cutler-bay", "en")}">Macita\'s Cutler Bay</a>, {addr1(C)}.',
             f'Dos ubicaciones en Miami: <a href="{lk("/locations/kendall", "es")}">Macita\'s Kendall</a>, {addr1(K)}, y <a href="{lk("/locations/cutler-bay", "es")}">Macita\'s Cutler Bay</a>, {addr1(C)}.'),
            faq_open(), faq_close(),
            ("What are the phone numbers?", "¿Cuáles son los teléfonos?",
             f"Kendall: {K['tel_h']}. Cutler Bay: {C['tel_h']}.", f"Kendall: {K['tel_h']}. Cutler Bay: {C['tel_h']}."),
            ("Which areas are closest to each location?", "¿Qué zonas quedan más cerca de cada ubicación?",
             "Macita's Kendall serves Kendall and The Hammocks. Macita's Cutler Bay serves Cutler Bay, Palmetto Bay and Perrine.",
             "Macita's Kendall atiende a Kendall y The Hammocks. Macita's Cutler Bay atiende a Cutler Bay, Palmetto Bay y Perrine."),
        ]),
        ("ordering", "Ordering", "Pedidos", [faq_order(), faq_delivery(), faq_where()]),
        ("food", "Food", "Comida", [
            ("What's on the menu?", "¿Qué hay en el menú?",
             f'Colombian breakfast, bandeja paisa, seafood cazuela, chicharrón, picada, patacones, empanadas, pandebono, buñuelos, Colombian coffee and coladas. <a href="{lk("/menu", "en")}">See the menu</a>.',
             f'Desayuno colombiano, bandeja paisa, cazuela de mariscos, chicharrón, picada, patacones, empanadas, pandebono, buñuelos, café colombiano y coladas. <a href="{lk("/menu", "es")}">Ver el menú</a>.'),
            faq_breakfast(),
            ("What comes in the bandeja paisa?", "¿Qué trae la bandeja paisa?",
             "Steak, chicharrón, chorizo, rice, beans, egg, arepa and sweet plantain.",
             "Carne, chicharrón, chorizo, arroz, frijoles, huevo, arepa y maduro."),
            ("Are the empanadas made fresh?", "¿Las empanadas son frescas?",
             "Yes, made by hand every morning at both locations.", "Sí, hechas a mano cada mañana en ambas ubicaciones."),
        ]),
        ("parties", "Catering, cakes and wholesale", "Catering, tortas y al por mayor", [faq_catering(), faq_cakes(), faq_wholesale()]),
        ("club", "Birthday club", "Club de cumpleaños", [faq_club(),
            ("Where can I see what's new?", "¿Dónde veo lo nuevo?",
             f'On Instagram at <a href="{INSTAGRAM}">{IG_HANDLE}</a>.', f'En Instagram: <a href="{INSTAGRAM}">{IG_HANDLE}</a>.')]),
    ]
    allqa = [q for g in groups for q in g[3]]
    secs = []
    for i, (gid, ge, gs, items) in enumerate(groups):
        det = "".join(f'<details{" open" if j == 0 else ""}>{T("summary", q[0], q[1])}{T("p", q[2], q[3])}</details>' for j, q in enumerate(items))
        secs.append(f'<section class="{"sand" if i % 2 == 0 else ""}" id="{gid}" style="padding:56px 0"><div class="wrap" style="max-width:860px">{T("h2", ge, gs)}<div class="faq">{det}</div></div></section>')
    jump = "".join(f'<a href="#{g[0]}" data-en="{esc(g[1])}" data-es="{esc(g[2])}">{tr(g[1], g[2])}</a>' for g in groups)
    body = f'''{sub_hero(trail, "Frequently asked <em>questions</em>", "Preguntas <em>frecuentes</em>",
        "Hours, locations, ordering, the menu, catering, wholesale and the birthday club, in English and Spanish.",
        "Horario, ubicaciones, pedidos, el menú, catering, al por mayor y el club de cumpleaños, en español e inglés.",
        "12-gallery-dining-room-cheers", order_btn() + A("/locations", "Locations", "Ubicaciones", cls="btn btn-line"))}
{answer("Macita's in brief", "Macita's en breve",
        f"Macita's Restaurant &amp; Bakery is a Colombian restaurant and bakery with two Miami locations: Kendall ({K['street']}, {K['tel_h']}) and Cutler Bay ({C['street']}, {C['tel_h']}). Both open at 7:30 AM Monday to Saturday and 8 AM on Sunday. Call to order pickup; Cutler Bay also takes delivery orders.",
        f"Macita's Restaurant &amp; Bakery es un restaurante y panadería colombiana con dos ubicaciones en Miami: Kendall ({K['street']}, {K['tel_h']}) y Cutler Bay ({C['street']}, {C['tel_h']}). Ambas abren a las 7:30 AM de lunes a sábado y a las 8 AM el domingo. Llama para ordenar; Cutler Bay también tiene domicilio.")}
<section style="padding:36px 0 28px"><div class="wrap" style="max-width:860px"><nav class="jump" aria-label="{esc(tr("Question topics", "Temas"))}">{jump}</nav></div></section>
{"".join(secs)}'''
    page("/faq", "faq",
         ("FAQ: Hours, Locations, Ordering & Catering | Macita's Miami", "Preguntas frecuentes: horario, ubicaciones, pedidos y catering | Macita's Miami"),
         ("Answers about Macita's Colombian restaurant and bakery in Kendall and Cutler Bay: hours, phone numbers, pickup and delivery, the menu, catering, wholesale and the birthday club.",
          "Respuestas sobre Macita's en Kendall y Cutler Bay: horario, teléfonos, pedidos para recoger y a domicilio, el menú, catering, al por mayor y el club de cumpleaños."),
         body, ld=[crumbs_ld(trail, "/faq"), faq_ld(allqa, "/faq")])


def build_404():
    body = f'''<section class="notfound">
  <div class="wrap">
    <div class="flag"><i></i><i></i><i></i></div>
    {T("p", "Error 404", "Error 404", cls="kicker")}
    {T("h1", "This page went out for <em>empanadas</em>", "Esta página salió por <em>empanadas</em>")}
    {T("p", "We couldn't find that page. Here's where to go instead.", "No encontramos esa página. Mira a dónde puedes ir.", cls="sub")}
    <div class="row-btns">{A("/", "Home", "Inicio", cls="btn btn-red")}{A("/menu", "Menu", "Menú", cls="btn btn-line")}{A("/locations/kendall", "Kendall", None, cls="btn btn-line")}{A("/locations/cutler-bay", "Cutler Bay", None, cls="btn btn-line")}{A("/faq", "FAQ", "Preguntas", cls="btn btn-line")}</div>
  </div>
</section>'''
    body = body.replace("<h1", '<h1 style="font-size:clamp(44px,7vw,84px);margin-top:8px"', 1)
    page("/404", "home", ("Page not found | Macita's", "Página no encontrada | Macita's"),
         ("This page doesn't exist. Find the Macita's menu, locations and FAQ.", "Esta página no existe. Encuentra el menú, las ubicaciones y las preguntas de Macita's."),
         body, is404=True)


# ---------------------------------------------------------------- site files
def site_files():
    urls = []
    for p in PAGES:
        for lang in ("en", "es"):
            alts = "".join(f'<xhtml:link rel="alternate" hreflang="{h}" href="{abs_url(p, l)}"/>' for h, l in (("en", "en"), ("es", "es"), ("x-default", "en")))
            urls.append(f"  <url><loc>{abs_url(p, lang)}</loc><lastmod>{UPDATED}</lastmod>{alts}</url>")
    open(os.path.join(ROOT, "sitemap.xml"), "w").write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        + "\n".join(urls) + "\n</urlset>\n")
    open(os.path.join(ROOT, "robots.txt"), "w").write(
        "# Concept site for Macita's Restaurant & Bakery. Every page carries noindex until it moves to macitasrestaurants.com.\n"
        "# Crawling stays open so search engines can read the noindex tag.\n"
        f"User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n")
    def hours_lines(loc):
        return "\n".join(f"  - {le}: {disp}" for le, ls, days, o, c, disp in loc["hours"])
    pages_md = [
        ("/", "Home", "Overview, featured dishes, both locations, catering, birthday club and wholesale"),
        ("/menu", "Menu", "Every dish, grouped: breakfast, mains, to share, empanadas, bakery, coffee"),
        ("/empanadas", "Empanadas", "Colombian empanadas made by hand every morning; by the dozen, party trays, wholesale"),
        ("/bakery", "Bakery & café", "Pandebono, buñuelos, Colombian coffee, coladas, cakes and party trays to order"),
        ("/catering", "Catering", "Empanada trays, picadas and party platters; quote form with same-day callback"),
        ("/wholesale", "Wholesale", "Empanadas for cafés, bakeries, markets and restaurants; free sample box"),
        ("/locations", "Locations", "Both locations with hours and maps"),
        ("/locations/kendall", "Kendall", f"{addr1(K)} · {K['tel_h']}"),
        ("/locations/cutler-bay", "Cutler Bay", f"{addr1(C)} · {C['tel_h']}"),
        ("/our-family", "Our family", "About Macita's and the traditions it celebrates"),
        ("/faq", "FAQ", "Hours, ordering, food, catering, wholesale, birthday club"),
    ]
    llms = f"""# {BRAND}

> Colombian restaurant and bakery in Miami, Florida, with two locations: Kendall and Cutler Bay. Handmade Colombian empanadas (made by hand every morning), Colombian breakfast, bandeja paisa, seafood cazuela, chicharrón, picada, patacones, pandebono, buñuelos, Colombian coffee and coladas. Catering, wholesale empanadas and a birthday club. Site in English and Spanish.

Note: this is a concept site ({BASE}). The business's own domain is macitasrestaurants.com.

## Locations

- {BRAND} (Kendall): {addr1(K)}. Phone {K['tel_h']}. Pickup orders by phone.
{hours_lines(K)}
  - Nearby: Kendall, The Hammocks
- {BRAND} (Cutler Bay): {addr1(C)}. Phone {C['tel_h']}. Pickup or delivery orders by phone.
{hours_lines(C)}
  - Nearby: Cutler Bay, Palmetto Bay, Perrine

## Services

- Ordering: call either location; the order is ready on arrival.
- Catering: empanada trays, picadas, party platters, cakes and party trays to order; birthdays, office lunches, baptisms, match days; same-day callback.
- Wholesale: empanadas for cafés, bakeries, markets and restaurants around Miami; free sample box delivered.
- Birthday club: free empanada on your birthday, weekly special by text (up to 4 texts a month, reply STOP to cancel).
- Instagram: {INSTAGRAM}

## Pages (English; Spanish at /es/...)

""" + "\n".join(f"- [{n}]({abs_url(p, 'en')}): {d} (Español: {abs_url(p, 'es')})" for p, n, d in pages_md) + "\n"
    open(os.path.join(ROOT, "llms.txt"), "w").write(llms)
    open(os.path.join(ROOT, "humans.txt"), "w").write(f"""/* TEAM */
Client: {BRAND}
Location: Kendall and Cutler Bay, Miami, Florida
Instagram: {IG_HANDLE}

Concept and build: Sam Ward, Cinder Revenue Company

/* SITE */
Last update: {UPDATED.replace('-', '/')}
Language: English / Español
Standards: HTML5, CSS3, schema.org JSON-LD
Components: Fraunces and Figtree (SIL Open Font License), Google Maps embeds
Software: hand-written static HTML, generated by a small Python script
""")


def main():
    global L
    os.chdir(ROOT)
    css = open("_build/original.css").read() + open("_build/additions.css").read()
    css = re.sub(r"\n{2,}", "\n", css)
    open("assets/site.css", "w").write(css)
    ASSET_V["css"] = hashlib.md5(css.encode()).hexdigest()[:8]
    ASSET_V["js"] = hashlib.md5(open("assets/site.js", "rb").read()).hexdigest()[:8]
    IMG.update(images.make(ROOT))
    og = {}
    for lang in ("en", "es"):
        L = lang
        build_home(); build_menu(); build_empanadas(); build_bakery(); build_catering(); build_wholesale()
        build_locations(); build_location(K); build_location(C); build_family(); build_faq()
    L = "en"; build_404()
    site_files()
    images.og_cards(ROOT, OG_CARDS)
    print("pages:", len(PAGES) * 2, "+ 404")


OG_CARDS = {
    "home": (("Colombian restaurant & bakery", "Restaurante y panadería colombiana"), "01-hero-patacones-board"),
    "menu": (("The menu", "El menú"), "02-menu-bandeja-paisa"),
    "empanadas": (("Empanadas, made by hand every morning", "Empanadas hechas a mano cada mañana"), "07-menu-empanada-tray"),
    "bakery": (("Pandebono, buñuelos & Colombian coffee", "Pandebono, buñuelos y café colombiano"), "10-bakery-empanadas-pandebono-spread"),
    "catering": (("Catering & party trays", "Catering y bandejas para fiestas"), "04-menu-picada-platter"),
    "wholesale": (("Wholesale empanadas for your shop", "Empanadas al por mayor para tu negocio"), "08-gallery-empanada-closeup"),
    "locations": (("Kendall & Cutler Bay, Miami", "Kendall y Cutler Bay, Miami"), "13-gallery-dining-room-decor"),
    "location-kendall": (("Macita's Kendall · 14685 SW 104th St", "Macita's Kendall · 14685 SW 104th St"), "01-hero-patacones-board"),
    "location-cutler-bay": (("Macita's Cutler Bay · 18533 S Dixie Hwy", "Macita's Cutler Bay · 18533 S Dixie Hwy"), "07-menu-empanada-tray"),
    "our-family": (("More than a restaurant. We're a family.", "Más que un restaurante, somos una familia."), "15-story-staff-group-dining-room"),
    "faq": (("Questions & answers", "Preguntas frecuentes"), "12-gallery-dining-room-cheers"),
}

if __name__ == "__main__":
    main()
