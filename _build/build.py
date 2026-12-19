# -*- coding: utf-8 -*-
"""Builds the Macita's multi-page static site (EN at /, ES at /es/).

    python3 _build/build.py

Facts come from _build/data.py, which follows _source/macitas-facts.md.
When the site moves to macitasrestaurants.com: set BASE and INDEXABLE below, rebuild, deploy.
"""
import hashlib, html, json, os, re, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
from data import (BRAND, SHORT, INSTAGRAM, IG_HANDLE, WEBSITE, PRICES_AS_OF, LOCS, PHOTOS, MENU, ITEMS, LUNCH,
                  XMAS, XMAS_RICE, XMAS_SALADS, XMAS_DESSERTS, XMAS_SRC, XMAS_ORDER_SRC, REVIEWS, YELP_CB, QUOTES)
import images

BASE = "https://macitas-concept.vercel.app"   # flip to https://www.macitasrestaurants.com
INDEXABLE = False                             # flip to True on the real domain
UPDATED = "2026-12-16"

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = "en"  # current render language
HOL = "/holiday-orders"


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

def X(url, en, es=None, cls=""):
    """External link (new tab)."""
    return T("a", en, es, cls=cls, href=url, target="_blank", rel="noopener")

def lk(p, lang): return path_for(p, lang)

def maps_q(loc): return f'https://maps.google.com/?q={loc["street"].replace(" ", "+")}+{loc["city"]}+{loc["region"]}+{loc["zip"]}'
def maps_dir(loc): return "https://www.google.com/maps/dir/?api=1&destination=" + f'{loc["street"]}, {loc["city"]}, {loc["region"]} {loc["zip"]}'.replace(" ", "+").replace(",", "%2C")
def maps_embed(loc): return "https://maps.google.com/maps?q=" + f"Macita's {loc['street']} {loc['city']} {loc['region']} {loc['zip']}".replace("'", "%27").replace(" ", "%20") + "&z=15&output=embed"
def addr1(loc): return f'{loc["street"]}, {loc["city"]}, {loc["region"]} {loc["zip"]}'

BAD = []
IMG = {}  # filled by images.make()
USED = set()

def img(stem, sizes="(min-width:1000px) 33vw, (min-width:700px) 50vw, 100vw", eager=False, style="", alt=None):
    meta = IMG[stem]; USED.add(stem)
    en, es = alt or PHOTOS[stem]
    srcset = ", ".join(f"/photos/w/{stem}-{w}.webp {w}w" for w in meta["widths"])
    mid = meta["widths"][1] if len(meta["widths"]) > 1 else meta["widths"][0]
    load = 'fetchpriority="high" decoding="async"' if eager else 'loading="lazy" decoding="async"'
    st = f' style="{style}"' if style else ""
    return (f'<img src="/photos/w/{stem}-{mid}.webp" srcset="{srcset}" sizes="{sizes}" width="{meta["w"]}" height="{meta["h"]}" '
            f'alt="{esc(tr(en, es))}" data-alt-en="{esc(en)}" data-alt-es="{esc(es)}" {load}{st}>')

def words(s): return len(re.sub(r"<[^>]+>", " ", s).split())
def money(x): return f"${x:,.2f}"


# ---------------------------------------------------------------- prices
def price_text(it, loc=None):
    """Price as shown on the page (language-neutral)."""
    k, c = it["k"], it["c"]
    if loc is not None:
        v = k if loc["slug"] == "kendall" else c
        return money(v) if v is not None else None
    if it.get("note") == "cb-price":
        return f"Cutler Bay {money(c)}"
    if k is not None and c is not None:
        return money(k) if k == c else f"Kendall {money(k)} · Cutler Bay {money(c)}"
    return money(k if k is not None else c)

def tags(it):
    out = []
    if it["when"] == "weekend": out.append(("Sat &amp; Sun", "Sáb y dom", "when"))
    if it["when"] == "sunday": out.append(("Sundays", "Domingos", "when"))
    if it.get("note") != "cb-price":
        if it["k"] is not None and it["c"] is None: out.append(("Kendall only", "Solo en Kendall", "only"))
        if it["c"] is not None and it["k"] is None: out.append(("Cutler Bay only", "Solo en Cutler Bay", "only"))
    return "".join(T("span", e, s, cls=f"tag {c}") for e, s, c in out)

def menu_item(it):
    p = price_text(it)
    two = "·" in p
    desc = T("p", it["en"], it["es"]) if it["en"] else ""
    tg = tags(it)
    return (f'<div class="mi{" two" if two else ""}"><div class="mi-h"><h3>{it["n"]}</h3><span class="mi-p">{p}</span></div>'
            f'{desc}{f"<div class=mi-t>{tg}</div>" if tg else ""}</div>')


# ---------------------------------------------------------------- shared chrome
ICON_ORDER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>'
ICON_CALL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'
ICON_PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>'
CARET = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8z"/></svg>'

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
      {nav_link(HOL, "Holiday &amp; party orders", "Pedidos de temporada", cur)}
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
    {A(HOL, "Holiday &amp; party orders", "Pedidos de temporada y fiestas")}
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
    def fl(loc):
        return (f'<li>{A("/locations/" + loc["slug"], "<b>" + loc["name"] + "</b>", None)}<br>{loc["street"]}<br>{loc["city"]}, {loc["region"]} {loc["zip"]}'
                f'<br><a href="tel:{loc["tel"]}">{loc["tel_h"]}</a> · {X(loc["order_url"], "Order online", "Ordenar en línea")}</li>')
    return f'''<footer>
  <div class="wrap">
    <div><a href="{path_for("/", L)}" data-p="/" class="logo">Macita's<small style="color:#cbb9a6">RESTAURANT &amp; BAKERY</small></a>
      {T("p", "Colombian restaurant and bakery. Kendall and Cutler Bay, Miami.", "Restaurante y panadería colombiana. Kendall y Cutler Bay, Miami.", style="margin-top:14px")}
      <p style="margin-top:14px"><a href="{INSTAGRAM}" rel="noopener" target="_blank">Instagram {IG_HANDLE}</a></p></div>
    <div>{T("p", "Visit", "Visítanos", cls="fh")}
      <ul>{fl(K)}{fl(C)}</ul></div>
    <div>{T("p", "Eat", "Comer", cls="fh")}
      <ul>
        <li>{A("/menu", "Menu", "Menú")}</li>
        <li>{A("/menu#lunch", "Lunch specials", "Almuerzos del día")}</li>
        <li>{A("/empanadas", "Empanadas")}</li>
        <li>{A("/bakery", "Bakery", "Panadería")}</li>
        <li>{A(HOL, "Holiday &amp; party orders", "Pedidos de temporada y fiestas")}</li>
      </ul></div>
    <div>{T("p", "Macita's", None, cls="fh")}
      <ul>
        <li>{A("/locations", "Locations", "Ubicaciones")}</li>
        <li>{A("/our-family", "Our family", "Nuestra familia")}</li>
        <li>{A("/#reviews", "Reviews", "Reseñas")}</li>
        <li>{A("/faq", "FAQ", "Preguntas frecuentes")}</li>
        {"<li>" + alt_lang + "</li>" if alt_lang else ""}
      </ul></div>
    {T("p", "Macita's Restaurant &amp; Bakery · Colombian restaurant and bakery in Miami, Florida.", "Macita's Restaurant &amp; Bakery · Restaurante y panadería colombiana en Miami, Florida.", cls="legal")}
  </div>
</footer>'''

def order_link(loc, cls="btn btn-red", en=None, es=None):
    return X(loc["order_url"], en or loc["order_en"], es or loc["order_es"], cls=cls)

def sheet():
    K, C = LOCS["kendall"], LOCS["cutler-bay"]
    def sloc(loc):
        return (f'<div class="sloc"><div><b>{loc["name"]}</b><span class="open-now" data-loc="{loc["key"]}"></span>'
                f'<small>{loc["street"]} · {T("span", loc["modes_en"], loc["modes_es"])}</small></div>'
                f'<div class="sbtns">{order_link(loc, en="Order online", es="Ordenar en línea")}'
                f'{T("a", "Call", "Llamar", cls="btn btn-line", href="tel:" + loc["tel"])}'
                f'{T("a", "Directions", "Cómo llegar", cls="btn btn-line", href=maps_dir(loc))}</div></div>')
    return f'''<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-h" hidden>
  <div class="sheet-bg" data-close></div>
  <div class="sheet-card">
    <button class="sheet-x" type="button" data-close aria-label="{esc(tr("Close", "Cerrar"))}" data-label-en="Close" data-label-es="Cerrar">×</button>
    <div class="flag"><i></i><i></i><i></i></div>
    {T("h2", "Which Macita's?", "¿Cuál Macita's?", id="sheet-h")}
    {T("p", "Order online from your closest Macita's, or call the restaurant. Cutler Bay offers pickup and delivery; Kendall offers pickup.", "Ordena en línea en tu Macita's más cercano o llama al restaurante. Cutler Bay ofrece recoger y domicilio; Kendall, para recoger.")}
    {sloc(K)}
    {sloc(C)}
  </div>
</div>
<nav class="bar" aria-label="{esc(tr("Quick actions", "Acciones rápidas"))}">
  <a href="{path_for("/locations", L)}" data-p="/locations" data-sheet>{ICON_ORDER}{T("span", "Order", "Ordenar")}</a>
  <a href="{path_for("/locations", L)}" data-p="/locations" data-sheet>{ICON_CALL}{T("span", "Call", "Llamar")}</a>
  <a href="{path_for("/locations", L)}" data-p="/locations" data-sheet>{ICON_PIN}{T("span", "Directions", "Cómo llegar")}</a>
</nav>'''

MARQ_ITEMS = ["Bandeja paisa", "Calentado", "Sancocho", "Mojarra frita", "Buñuelos", "Pandebono", "Empanadas", "Limonada de coco", "Tres leches"]
def marquee():
    one = "".join(f"<span>{w}</span><i></i>" for w in MARQ_ITEMS)
    return f'<div class="marq" aria-hidden="true"><div class="marq-t">{one}{one}</div></div>'

def crumbs(trail):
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

def order_btn(cls="btn btn-red", en="Order online", es="Ordenar en línea"):
    return A("/locations", en, es, cls=cls, data_sheet="")

def order_pick(lead=True):
    """Pick the restaurant right where you order: each button goes straight to that store's own SwipeBy menu."""
    K, C = LOCS["kendall"], LOCS["cutler-bay"]
    def b(loc, en, es):
        return T("a", f'<b>{loc["name"]}</b><span>{en}</span>', f'<b>{loc["name"]}</b><span>{es}</span>', cls="pickb", href=loc["order_url"], target="_blank", rel="noopener")
    return (f'<div class="pick" role="group" aria-label="{esc(tr("Order online: choose your restaurant", "Ordena en línea: elige tu restaurante"))}" data-label-en="Order online: choose your restaurant" data-label-es="Ordena en línea: elige tu restaurante">'
            + (T("p", "Order online from", "Ordena en línea en", cls="pick-l") if lead else "")
            + f'<div class="pick-r">{b(K, "Pickup", "Para recoger")}{b(C, "Pickup or delivery", "Recoger o domicilio")}</div></div>')

def bakery_call():
    """Bakery items aren't on the online menu, so the bakery page leads with a call to each store."""
    K, C = LOCS["kendall"], LOCS["cutler-bay"]
    def b(loc):
        return T("a", f'<b>Call {loc["name"]}</b><span>{loc["tel_h"]}</span>', f'<b>Llamar a {loc["name"]}</b><span>{loc["tel_h"]}</span>', cls="pickb", href="tel:" + loc["tel"])
    return (f'<div class="pick" role="group" aria-label="{esc(tr("Call to ask about bakery items", "Llama para preguntar por la panadería"))}" data-label-en="Call to ask about bakery items" data-label-es="Llama para preguntar por la panadería">'
            + T("p", "Ask what's in the bakery today", "Pregunta qué hay hoy en la panadería", cls="pick-l")
            + f'<div class="pick-r">{b(K)}{b(C)}</div></div>')

def answer(q_en, q_es, a_en, a_es):
    for a in (a_en, a_es):
        n = words(a)
        assert 40 <= n <= 60, (n, a[:60])
    return f'''<section class="answer"><div class="wrap"><div class="ans">
  {T("h2", q_en, q_es)}
  {T("p", a_en, a_es)}
</div></div></section>'''

def qa_block(items, title_en="Questions", title_es="Preguntas", kicker=True, bg="sand", sid="questions", more=""):
    det = []
    for i, (qe, qs, ae, as_) in enumerate(items):
        det.append(f'<details{" open" if i == 0 else ""}>{T("summary", qe, qs)}{T("p", ae, as_)}</details>')
    return f'''<section class="{bg}" id="{sid}">
  <div class="wrap" style="max-width:860px">
    {T("p", "Good to know", "Bueno saber", cls="kicker") if kicker else ""}
    {T("h2", title_en, title_es)}
    <div class="faq">{"".join(det)}</div>{more}
  </div>
</section>'''

def hours_table(loc):
    rows = "".join(f'<tr data-days="{",".join(map(str, days))}">{T("td", le, ls)}<td>{disp}</td></tr>'
                   for le, ls, days, o, c, disp in loc["hours"])
    cap = tr(f"Opening hours, Macita's {loc['name']}", f"Horario, Macita's {loc['name']}")
    return f'<table class="hours"><caption class="sr">{esc(cap)}</caption>{rows}</table>'

def loc_btns(loc, dir_url=None):
    return (f'<div class="btns">{order_link(loc)}'
            f'{T("a", "Call", "Llamar", cls="btn btn-line", href="tel:" + loc["tel"])}'
            f'{T("a", "Directions", "Cómo llegar", cls="btn btn-line", href=dir_url or maps_q(loc))}</div>')

def loc_card(loc, link=True, heading="h3"):
    title = A(f"/locations/{loc['slug']}", loc["name"], None) if link else loc["name"]
    page = (f'<p>{A("/locations/" + loc["slug"], "Hours, map, reviews and lunch specials →", "Horario, mapa, reseñas y almuerzos →", cls="pagelink")}</p>' if link else "")
    return f'''<article class="loc">
  <div class="map"><iframe title="{esc(tr("Map", "Mapa"))}: Macita's {loc["name"]}, {loc["street"]}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="{maps_embed(loc)}"></iframe></div>
  <div class="body">
    <{heading}>{title}</{heading}>
    <p class="addr">{addr1(loc)}<br><a href="tel:{loc["tel"]}">{loc["tel_h"]}</a> · {T("span", loc["modes_en"], loc["modes_es"])}</p>
    {hours_table(loc)}
    {loc_btns(loc)}
    {page}
  </div>
</article>'''

def dish_card(name, photo, loc=None, heading="h3"):
    it = ITEMS[name]
    if loc is None:
        p = price_text(it)
    else:
        p = price_text(it, loc) or price_text(it)
    desc = T("p", it["en"], it["es"]) if it["en"] else ""
    tg = tags(it) if loc is None else ""
    return (f'<article class="dish"><div class="ph">{img(photo)}</div><div class="body">'
            f'<{heading}>{name}</{heading}><p class="dprice">{p}</p>{desc}'
            f'{f"<div class=mi-t>{tg}</div>" if tg else ""}</div></article>')

def stars(n=5):
    return f'<span class="stars" aria-hidden="true">{STAR * n}</span>'

def rating_card(loc, dark=False):
    r, n = loc["rating"]
    return (f'<div class="rcard{" dark" if dark else ""}"><p class="rloc">Macita\'s {loc["name"]}</p>'
            f'<p class="rnum">{T("span", f"{n:,}", f"{n:,}".replace(",", "."))}<small>{tr("Google reviews", "reseñas en Google")}</small></p>'
            f'<p class="rmeta"><span class="stars part" style="--pct:{r/5*100:.0f}%" role="img" aria-label="{r} / 5">{STAR*5}<span class="fill">{STAR*5}</span></span> {T("span", f"Rated {r} · Dec 2026", f"Calificación {r} · dic. 2026")}</p>'
            f'{X(loc["reviews_url"], "Read reviews on Google →", "Leer reseñas en Google →", cls="rlink")}</div>')

def review_card(rv):
    loc = LOCS[rv["loc"]]
    src = loc["reviews_url"] if rv["platform"] == "Google" else YELP_CB
    return (f'<figure class="rv-q" lang="en">{stars(rv["stars"])}<blockquote>“{esc(rv["text"])}”</blockquote>'
            f'<figcaption><b>{rv["name"]}</b> · <a href="{src}" target="_blank" rel="noopener">{rv["platform"]}</a> · {loc["name"]}'
            f'{T("span", "", "Reseña original en inglés", cls="orig")}</figcaption></figure>')

def reviews_block(locs, bg="", sid="reviews"):
    rv = [r for r in REVIEWS if r["loc"] in [l["slug"] for l in locs]]
    if len(locs) == 2:
        head = f'<div class="rhead">{rating_card(locs[0])}{rating_card(locs[1])}</div>'
        grid = "".join(review_card(r) for r in rv)
        cta = (f'<div class="rv-q cta">{T("p", "See what guests say", "Mira lo que dicen los clientes", cls="cta-h")}'
               f'{T("p", f"{K['rating'][1] + C['rating'][1]:,} Google reviews across both locations.", f"{K['rating'][1] + C['rating'][1]:,} reseñas en Google entre las dos ubicaciones.".replace(",", "."))}'
               f'<div class="row-btns" style="margin-top:16px">{X(locs[0]["reviews_url"], "Kendall on Google", "Kendall en Google", cls="btn btn-line")}'
               f'{X(locs[1]["reviews_url"], "Cutler Bay on Google", "Cutler Bay en Google", cls="btn btn-line")}</div></div>')
        body = f'{head}<div class="rgrid g3">{grid}{cta}</div>'
    else:
        loc = locs[0]
        cells = [rating_card(loc, dark=True)] + [review_card(r) for r in rv]
        body = f'<div class="rgrid g{len(cells)}">{"".join(cells)}</div>'
    return f'''<section class="{bg}" id="{sid}">
  <div class="wrap">
    {T("p", "Reviews", "Reseñas", cls="kicker")}
    {T("h2", "What guests say", "Lo que dicen los clientes")}
    {body}
  </div>
</section>'''

def lunch_card(loc):
    rows = "".join(f'<li>{T("b", de, ds)}<span>{" · ".join(dishes)}</span></li>' for de, ds, dishes in LUNCH[loc["slug"]])
    head = "Sede Kendall" if loc["slug"] == "kendall" else "Sede US1 (Cutler Bay)"
    return (f'<div class="lcard"><h3>{loc["name"]}</h3>{T("p", head, None, cls="lsub")}<ul class="lrot">{rows}</ul>'
            f'{order_link(loc, cls="btn btn-ink", en="Order from " + loc["name"], es="Ordenar en " + loc["name"])}</div>')

def lunch_intro():
    return (f'{T("p", f"<b>{LUNCH["price"]}</b> · Monday to Friday · lunchtime until 2:30 PM", f"<b>{LUNCH["price"]}</b> · De lunes a viernes · al mediodía, hasta las 2:30 PM", cls="lmeta")}'
            f'{T("p", f"Confirm the start time with your location. Weekly rotation as posted on <a href=\'{LUNCH["rotation_src"]}\' target=\'_blank\' rel=\'noopener\'>Instagram</a>.", f"Confirma la hora de inicio con tu ubicación. Rotación semanal según <a href=\'{LUNCH["rotation_src"]}\' target=\'_blank\' rel=\'noopener\'>Instagram</a>.", cls="lnote")}')


# ---------------------------------------------------------------- JSON-LD
def org_ld():
    return {"@type": "Organization", "@id": BASE + "/#org", "name": BRAND, "alternateName": SHORT,
            "url": BASE + "/", "logo": {"@type": "ImageObject", "url": BASE + "/photos/logo-512.png", "width": 512, "height": 512},
            "sameAs": [INSTAGRAM, WEBSITE], "subOrganization": [{"@id": BASE + f"/locations/{s}#restaurant"} for s in LOCS]}

def site_ld():
    return {"@type": "WebSite", "@id": BASE + "/#website", "url": BASE + "/", "name": BRAND,
            "inLanguage": ["en", "es"], "publisher": {"@id": BASE + "/#org"}}

def restaurant_ld(loc):
    spec = [{"@type": "OpeningHoursSpecification",
             "dayOfWeek": [["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d] for d in days],
             "opens": o, "closes": c} for le, ls, days, o, c, disp in loc["hours"]]
    r, n = loc["rating"]
    methods = ["http://purl.org/goodrelations/v1#DeliveryModePickUp"] + (["http://purl.org/goodrelations/v1#DeliveryModeOwnFleet"] if loc["delivery"] else [])
    d = {"@type": "Restaurant", "@id": BASE + f"/locations/{loc['slug']}#restaurant",
         "name": f"{BRAND} ({loc['name']})", "alternateName": f"{SHORT} {loc['name']}",
         "url": BASE + f"/locations/{loc['slug']}",
         "telephone": loc["tel_ld"],
         "image": [BASE + f"/photos/{loc['photo']}.jpg", BASE + f"/og/location-{loc['slug']}-en.jpg"],
         "servesCuisine": ["Colombian"],
         "address": {"@type": "PostalAddress", "streetAddress": loc["street"], "addressLocality": loc["city"],
                     "addressRegion": loc["region"], "postalCode": loc["zip"], "addressCountry": "US"},
         "openingHoursSpecification": spec,
         "hasMap": maps_q(loc),
         "hasMenu": {"@id": BASE + "/menu#menu"},
         "aggregateRating": {"@type": "AggregateRating", "ratingValue": r, "reviewCount": n, "bestRating": 5, "worstRating": 1,
                             "description": "Google rating, Dec 2026"},
         "potentialAction": {"@type": "OrderAction",
                             "target": {"@type": "EntryPoint", "urlTemplate": loc["order_url"],
                                        "actionPlatform": ["http://schema.org/DesktopWebPlatform", "http://schema.org/MobileWebPlatform"]},
                             "deliveryMethod": methods},
         "parentOrganization": {"@id": BASE + "/#org"},
         "sameAs": [INSTAGRAM]}
    if loc["reservations"]:
        d["acceptsReservations"] = True
    return d

def offers_ld(it):
    out = []
    for slug, v in (("kendall", it["k"]), ("cutler-bay", it["c"])):
        if v is not None:
            out.append({"@type": "Offer", "price": f"{v:.2f}", "priceCurrency": "USD",
                        "availableAtOrFrom": {"@id": BASE + f"/locations/{slug}#restaurant"}})
    return out

def menu_ld():
    secs = []
    for sid, ne, ns, ie, is_, photo, items in MENU:
        its = []
        for it in items:
            m = {"@type": "MenuItem", "name": it["n"], "offers": offers_ld(it)}
            if it["en"]: m["description"] = it["en"] if L == "en" else it["es"]
            its.append(m)
        s = {"@type": "MenuSection", "name": ne if L == "en" else ns, "description": ie if L == "en" else is_,
             "url": abs_url("/menu", L) + "#" + sid, "hasMenuItem": its}
        if photo: s["image"] = BASE + f"/photos/{photo}.jpg"
        secs.append(s)
    return {"@type": "Menu", "@id": BASE + "/menu#menu", "name": tr("Macita's menu", "Menú de Macita's"),
            "description": tr(*PRICES_AS_OF), "inLanguage": L, "url": abs_url("/menu", L), "hasMenuSection": secs}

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
PAGES = []
ASSET_V = {}
BANNED = ("TODO", "TBD", "XXX", "Lorem", "[insert", "placeholder", "Photo needed", "coming soon",
          "birthday", "cumpleaños", "wholesale", "por mayor", "colada", "every morning", "cada mañana",
          "same day", "mismo día", "free sample", "muestra gratis", "Velitas", "match day", "catering", "request a quote", "cotización")

def page(path, slug, title, desc, body, ld=(), og=None, is404=False):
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
    assert doc.count("<h1") == 1, (path, doc.count("<h1"))
    low = doc.lower()
    for bad in ("TODO", "TBD", "XXX", "Lorem", "[insert", "Photo needed"):
        assert bad not in doc, (path, L, bad)
    for bad in BANNED[6:]:
        assert bad.lower() not in low, (path, L, bad)
    out = os.path.join(ROOT, "404.html") if is404 else os.path.join(ROOT, path_for(path, L).lstrip("/"), "index.html")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, "w", encoding="utf-8").write(doc)
    if not is404 and L == "en":
        PAGES.append(path)


# ---------------------------------------------------------------- FAQ items
K, C = LOCS["kendall"], LOCS["cutler-bay"]
HOME = ("/", "Home", "Inicio")

def faq_open():
    return ("What time does Macita's open?", "¿A qué hora abre Macita's?",
            "7:30 AM Monday to Saturday and 8:00 AM on Sunday, at both locations.",
            "A las 7:30 AM de lunes a sábado y a las 8:00 AM los domingos, en ambas ubicaciones.")

def faq_close():
    return ("What time does Macita's close?", "¿A qué hora cierra Macita's?",
            "Kendall closes at 9 PM Sunday to Thursday and 9:30 PM on Friday and Saturday. Cutler Bay closes at 9 PM Sunday to Thursday and 10 PM on Friday and Saturday.",
            "Kendall cierra a las 9 PM de domingo a jueves y a las 9:30 PM viernes y sábado. Cutler Bay cierra a las 9 PM de domingo a jueves y a las 10 PM viernes y sábado.")

def faq_order():
    return ("Can I order online?", "¿Puedo ordenar en línea?",
            f'Yes, at both locations: <a href="{K["order_url"]}" target="_blank" rel="noopener">order from Kendall</a> (pickup) or <a href="{C["order_url"]}" target="_blank" rel="noopener">order from Cutler Bay</a> (pickup or delivery). You can also call Kendall at {K["tel_h"]} or Cutler Bay at {C["tel_h"]}.',
            f'Sí, en ambas ubicaciones: <a href="{K["order_url"]}" target="_blank" rel="noopener">ordena en Kendall</a> (para recoger) u <a href="{C["order_url"]}" target="_blank" rel="noopener">ordena en Cutler Bay</a> (para recoger o a domicilio). También puedes llamar a Kendall al {K["tel_h"]} o a Cutler Bay al {C["tel_h"]}.')

def faq_delivery():
    return ("Does Macita's deliver?", "¿Macita's tiene domicilio?",
            f'Macita\'s Cutler Bay offers pickup and delivery through its <a href="{C["order_url"]}" target="_blank" rel="noopener">online ordering</a>. Macita\'s Kendall offers pickup.',
            f'Macita\'s Cutler Bay ofrece recoger y domicilio con su <a href="{C["order_url"]}" target="_blank" rel="noopener">pedido en línea</a>. Macita\'s Kendall ofrece pedidos para recoger.')

def faq_breakfast():
    return ("When is breakfast served?", "¿A qué hora sirven el desayuno?",
            f'Weekdays 7:30 to 11:30 AM, Saturday 7:30 AM to 12 PM and Sunday 8 AM to 12 PM. Colombian breakfasts like calentado and huevos pericos come with arepa, cheese and chocolate or coffee. <a href="{lk("/menu", "en")}#colombian-breakfast">See breakfast</a>.',
            f'Entre semana de 7:30 a 11:30 AM, el sábado de 7:30 AM a 12 PM y el domingo de 8 AM a 12 PM. Los desayunos colombianos como el calentado y los huevos pericos vienen con arepa, queso y chocolate o café. <a href="{lk("/menu", "es")}#colombian-breakfast">Ver desayuno</a>.')

def faq_lunch():
    return ("Do you have lunch specials?", "¿Tienen almuerzos del día?",
            f'Yes: $11 lunch specials Monday to Friday at lunchtime, until 2:30 PM, with a weekly rotation at each location. Confirm the start time with your location. <a href="{lk("/menu", "en")}#lunch">See this week\'s rotation</a>.',
            f'Sí: almuerzos del día a $11 de lunes a viernes al mediodía, hasta las 2:30 PM, con un menú semanal en cada ubicación. Confirma la hora de inicio con tu ubicación. <a href="{lk("/menu", "es")}#lunch">Ver el menú de la semana</a>.')

def faq_holiday():
    return ("Can I order for the holidays or a big group?", "¿Puedo hacer pedidos para las fiestas o grupos grandes?",
            f'Yes. The Christmas 2026 menu has stuffed and roasted mains for 10 to 20 people, from $70 to $290, plus rice, salads and desserts. Call your location ahead of time to order. <a href="{lk(HOL, "en")}">See the holiday menu</a>.',
            f'Sí. El menú navideño 2026 tiene platos rellenos y horneados para 10 a 20 personas, desde $70 hasta $290, más arroces, ensaladas y postres. Llama a tu ubicación con anticipación para pedir. <a href="{lk(HOL, "es")}">Ver el menú navideño</a>.')

def faq_bakery():
    return ("Do you have empanadas, pandebono and buñuelos?", "¿Tienen empanadas, pandebono y buñuelos?",
            f'Yes, they\'re part of Macita\'s bakery. They aren\'t on the online ordering menu, so call your location to ask about them. <a href="{lk("/bakery", "en")}">See the bakery</a>.',
            f'Sí, son parte de la panadería de Macita\'s. No están en el menú de pedidos en línea, así que llama a tu ubicación para preguntar. <a href="{lk("/bakery", "es")}">Ver la panadería</a>.')

def faq_rating():
    return ("How is Macita's rated?", "¿Qué calificación tiene Macita's?",
            f'Both locations are rated 4.1 on Google (Dec 2026): Kendall from {K["rating"][1]:,} reviews and Cutler Bay from {C["rating"][1]:,} reviews.',
            f'Ambas ubicaciones tienen 4.1 en Google (dic. 2026): Kendall con {K["rating"][1]:,} reseñas y Cutler Bay con {C["rating"][1]:,} reseñas.'.replace("1,227", "1.227").replace("2,297", "2.297"))


# ---------------------------------------------------------------- pages
HOME_DISHES = [("Bandeja Paisa con Carne Asada", "22-site-bandeja-platter"), ("Cazuela de Mariscos", "x03-seafood-cazuela"),
               ("Mixed Grill", "13-parrillada-platter"), ("Mojarra Frita", "23-site-whole-fried-fish"),
               ("Chicharrón con Arepa", "15-chicharron-lime"), ("Mazamorra", "20-mazamorra-paisa")]

def build_home():
    qa = [faq_order(), faq_breakfast(), faq_lunch(), faq_delivery()]
    q = QUOTES
    body = f'''<section class="hero" style="padding:0">
  <div class="hero-img">{img("08-patacones-board", sizes="(min-width:900px) 58vw, 100vw", eager=True, style="object-position:center 40%")}</div>
  <div class="hero-copy">
    <div class="flag"><i></i><i></i><i></i></div>
    {T("h1", "Authentic <em>Colombian</em> cooking, the way it's made at home.", "Auténtica cocina <em>colombiana</em>, como nos enseñaron en casa.")}
    {T("p", "Colombian restaurant and bakery in Kendall and Cutler Bay, Miami. Breakfast from 7:30 AM, bandeja paisa, seafood, fresh juices and buñuelos.", "Restaurante y panadería colombiana en Kendall y Cutler Bay, Miami. Desayunos desde las 7:30 AM, bandeja paisa, mariscos, jugos naturales y buñuelos.", cls="lead")}
    {order_pick()}
    <div class="ctas">
      {A("/menu", "See the menu", "Ver el menú", cls="btn btn-line")}
      {A("/locations", "Hours and directions", "Horario y cómo llegar", cls="btn btn-line")}
    </div>
    <p class="proof"><span class="stars" aria-hidden="true">{STAR}</span> {T("span", f"4.1 on Google from {K['rating'][1] + C['rating'][1]:,} reviews across both locations", f"4.1 en Google con {K['rating'][1] + C['rating'][1]:,} reseñas entre las dos ubicaciones".replace(",", "."))}</p>
  </div>
</section>

<div class="quick">
  <div class="wrap">
    <div class="q"><div><b>{A("/locations/kendall", "Macita's Kendall", None, style="text-decoration:none")}</b><span>{K["street"]} · <span class="open-now" data-loc="k" style="display:inline">{tr("Pickup", "Para recoger")}</span></span></div><div class="qb">{T("a", "Call", "Llamar", cls="btn btn-line", href="tel:" + K["tel"])}{order_link(K, cls="btn btn-gold", en="Order", es="Ordenar")}</div></div>
    <div class="q"><div><b>{A("/locations/cutler-bay", "Macita's Cutler Bay", None, style="text-decoration:none")}</b><span>{C["street"]} · <span class="open-now" data-loc="c" style="display:inline">{tr("Pickup or delivery", "Recoger o domicilio")}</span></span></div><div class="qb">{T("a", "Call", "Llamar", cls="btn btn-line", href="tel:" + C["tel"])}{order_link(C, cls="btn btn-gold", en="Order", es="Ordenar")}</div></div>
  </div>
</div>

{marquee()}
{answer("Two Macita's, one family kitchen", "Dos Macita's, una sola cocina de familia",
        f"Macita's Restaurant &amp; Bakery is a Colombian family kitchen with two Miami homes: {K['street']} in Kendall and {C['street']} in Cutler Bay. The doors open at 7:30 AM (8 AM on Sunday) for Colombian breakfast, then it's bandeja paisa, seafood, soups and fresh juices until close. Order online for pickup, or delivery from Cutler Bay.",
        f"Macita's Restaurant &amp; Bakery es una cocina colombiana de familia en Miami: {K['street']} en Kendall y {C['street']} en Cutler Bay. Abrimos a las 7:30 AM (8 AM domingo) con desayuno colombiano, y luego bandeja paisa, mariscos, sopas y jugos hasta el cierre. Pide en línea para recoger, o a domicilio en Cutler Bay.")}

<section id="menu">
  <div class="wrap">
    {T("p", "From the menu", "Del menú", cls="kicker")}
    {T("h2", "Bandejas, seafood and plates to share", "Bandejas, mariscos y platos para compartir")}
    <div class="menu-grid">
      {"".join(dish_card(n, p) for n, p in HOME_DISHES)}
    </div>
    {T("p", PRICES_AS_OF[0] + ". Where the two locations differ, both prices are shown.", PRICES_AS_OF[1] + ". Si los precios cambian entre ubicaciones, se muestran ambos.", cls="asof")}
    <div class="row-btns">{order_btn("btn btn-ink")}{A("/menu", "See the full menu", "Ver el menú completo", cls="btn btn-line")}</div>
  </div>
</section>

<section class="band lunchband">
  <div class="wrap split">
    <div>
      {T("p", "Monday to Friday", "De lunes a viernes", cls="kicker")}
      {T("h2", "Lunch specials, $11", "Almuerzos del día, $11")}
      {T("p", f"Weekdays at lunchtime, until 2:30 PM, with a weekly rotation at each location: soups like sopa de lentejas and crema de pescado, and plates like sobrebarriga a la criolla and arroz con pollo.", f"Entre semana al mediodía, hasta las 2:30 PM, con un menú semanal en cada ubicación: sopas como sopa de lentejas y crema de pescado, y platos como sobrebarriga a la criolla y arroz con pollo.", cls="sub")}
      {T("p", "Confirm the start time with your location.", "Confirma la hora de inicio con tu ubicación.", cls="lnote")}
      <div class="row-btns">{A("/menu#lunch", "See this week's rotation", "Ver el menú de la semana", cls="btn btn-gold")}</div>
    </div>
    <div class="lunch-img">{img("24-site-grilled-meats-skillet", sizes="(min-width:900px) 45vw, 100vw")}</div>
  </div>
</section>

<section class="emp" id="empanadas">
  <div class="emp-grid">
    <div class="emp-copy">
      {T("p", "From the bakery", "De la panadería", cls="kicker", style="color:var(--ink)")}
      <h2>Empanadas</h2>
      {T("p", "Empanadas, pandebono and buñuelos from the Macita's bakery. In Macita's words: “Buñuelos doraditos y esponjositos” and “Empanaditas irresistibles.”", "Empanadas, pandebono y buñuelos de la panadería de Macita's. Como dice Macita's: “Buñuelos doraditos y esponjositos” y “Empanaditas irresistibles”.")}
      <div class="row-btns" style="margin-top:0">{A("/empanadas", "About our empanadas", "Sobre nuestras empanadas", cls="btn btn-ink")}{A("/bakery", "The bakery", "La panadería", cls="btn btn-line")}</div>
    </div>
    <div class="emp-photos">
      <div>{img("05-empanadas-tray-drink-case", sizes="(min-width:900px) 58vw, 100vw", style="object-position:center 62%")}</div>
      <div>{img("x06-empanada-split", sizes="(min-width:900px) 29vw, 50vw")}</div>
      <div>{img("01-bunuelos-tray", sizes="(min-width:900px) 29vw, 50vw")}</div>
    </div>
  </div>
</section>

<section id="panaderia">
  <div class="wrap split">
    <div class="stack">
      <div>{img("04-empanadas-pandebono-bakery-tray", sizes="(min-width:900px) 30vw, 55vw")}</div>
      <div>{img("25-site-rolled-cake", sizes="(min-width:900px) 25vw, 45vw")}</div>
      <div>{img("10-waffle-berry-sauce", sizes="(min-width:900px) 25vw, 45vw")}</div>
    </div>
    <div>
      {T("p", "Restaurant &amp; bakery", "Restaurante y panadería", cls="kicker")}
      {T("h2", "Breakfast, bakery and something sweet", "Desayuno, panadería y algo dulce")}
      <ul class="list">
        {T("li", "Colombian breakfast from 7:30 AM (8 AM on Sunday), with arepa, cheese and chocolate or coffee", "Desayuno colombiano desde las 7:30 AM (8 AM el domingo), con arepa, queso y chocolate o café")}
        {T("li", "Buñuelos, pandebono and empanadas from the bakery", "Buñuelos, pandebono y empanadas de la panadería")}
        {T("li", "Tres leches, natas, capricho and flan cake, $5.25 to $5.50", "Tres leches, natas, capricho y flan cake, de $5.25 a $5.50")}
        {T("li", "Lulo, mora, maracuyá and guanábana juices, $5.00", "Jugos de lulo, mora, maracuyá y guanábana, $5.00")}
      </ul>
      <div class="row-btns">{A("/bakery", "Visit the bakery", "Conoce la panadería", cls="btn btn-red")}{A("/menu#desserts", "Desserts", "Postres", cls="btn btn-line")}</div>
    </div>
  </div>
</section>

<section class="story" id="familia">
  <div class="wrap split">
    <div>
      {T("p", "Our family", "Nuestra familia", cls="kicker")}
      <blockquote class="big" lang="es">“{q[0][0]}”</blockquote>
      {T("p", "“Because more than a restaurant, we're a family.” — Macita's, on Instagram", "— Macita's en Instagram", cls="qsrc")}
      <blockquote lang="es">“{q[1][0]}”</blockquote>
      {T("p", f"“{q[1][2]}” — Macita's, on Instagram", "— Macita's en Instagram", cls="qsrc")}
      <p class="more">{A("/our-family", "In Macita's own words →", "En palabras de Macita's →")}</p>
    </div>
    <div class="story-img">{img("17-staff-group-dining-room", sizes="(min-width:900px) 45vw, 100vw")}</div>
  </div>
</section>

{reviews_block([K, C])}

<section class="sand">
  <div class="wrap">
    {T("p", "Come see us", "Ven a visitarnos", cls="kicker")}
    {T("h2", "Kendall and Cutler Bay, every day", "Kendall y Cutler Bay, todos los días")}
    <div class="gal">
      <div>{img("16-staff-platter-dining-room", sizes="(min-width:900px) 25vw, 50vw")}</div>
      <div>{img("19-dining-room-staff-plate", sizes="(min-width:900px) 25vw, 50vw")}</div>
      <div>{img("x12-dining-room-toast", sizes="(min-width:900px) 25vw, 50vw")}</div>
      <div>{img("09-waffle-coffee-dining-room", sizes="(min-width:900px) 25vw, 50vw")}</div>
    </div>
    <p style="margin-top:22px"><a href="{INSTAGRAM}" class="btn btn-line" rel="noopener" target="_blank">{IG_HANDLE}</a></p>
  </div>
</section>

<section id="holiday" style="padding-bottom:20px">
  <div class="wrap cards2">
    <div class="card dark">
      {T("p", "Christmas 2026", "Navidad 2026", cls="kicker", style="color:var(--gold)")}
      {T("h3", "Holiday &amp; party orders", "Pedidos de temporada y fiestas")}
      {T("p", "Muchacho relleno, pernil, cordon bleu and more, for 10 to 20 people, with rice, salads and desserts. Order ahead by calling your location.", "Muchacho relleno, pernil, cordon bleu y más, para 10 a 20 personas, con arroces, ensaladas y postres. Haz tu pedido con anticipación llamando a tu ubicación.")}
      <div class="row-btns">{A(HOL, "See the Christmas menu", "Ver el menú navideño", cls="btn btn-gold")}</div>
    </div>
    <div class="card blue">
      {T("p", "Order online", "Pedidos en línea", cls="kicker", style="color:var(--gold)")}
      {T("h3", "Pickup or delivery", "Para recoger o a domicilio")}
      {T("p", "Order from the full menu online. Cutler Bay offers pickup and delivery; Kendall offers pickup.", "Ordena del menú completo en línea. Cutler Bay ofrece recoger y domicilio; Kendall, para recoger.")}
      <div class="row-btns">{order_link(K, cls="btn btn-gold", en="Kendall", es="Kendall")}{order_link(C, cls="btn btn-gold", en="Cutler Bay", es="Cutler Bay")}</div>
    </div>
  </div>
</section>

<section id="visit">
  <div class="wrap">
    {T("p", "Two locations", "Dos ubicaciones", cls="kicker")}
    {T("h2", "Find your Macita's", "Encuentra tu Macita's")}
    <div class="locs">{loc_card(K)}{loc_card(C)}</div>
  </div>
</section>

{qa_block(qa, "Good to know", "Bueno saber", kicker=False, sid="faq", more='<p class="more">' + A("/faq", "All questions →", "Todas las preguntas →") + '</p>')}'''
    page("/", "home",
         ("Macita's | Colombian Restaurant & Bakery in Kendall and Cutler Bay, Miami",
          "Macita's | Restaurante y panadería colombiana en Kendall y Cutler Bay, Miami"),
         ("Colombian restaurant and bakery in Kendall and Cutler Bay, Miami. Colombian breakfast, bandeja paisa, seafood, $11 lunch specials, buñuelos and online ordering.",
          "Restaurante y panadería colombiana en Kendall y Cutler Bay, Miami. Desayuno colombiano, bandeja paisa, mariscos, almuerzos a $11, buñuelos y pedidos en línea."),
         body, ld=[restaurant_ld(K), restaurant_ld(C), faq_ld(qa, "/")])


def build_menu():
    trail = [HOME, ("/menu", "Menu", "Menú")]
    chips = [(s[0], s[1], s[2]) for s in MENU[:3]] + [("lunch", "Lunch specials", "Almuerzos del día")] + [(s[0], s[1], s[2]) for s in MENU[3:]]
    jump = "".join(f'<a href="#{i}" data-en="{esc(e)}" data-es="{esc(s)}">{tr(e, s)}</a>' for i, e, s in chips)
    secs = []
    def sec(sid, ne, ns, ie, is_, photo, items, i):
        rows = "".join(menu_item(it) for it in items)
        n = len(items)
        if photo:
            inner = (f'<div class="msplit"><div class="mph">{img(photo, sizes="(min-width:900px) 38vw, 100vw")}</div>'
                     f'<div class="mlist one">{rows}</div></div>')
        else:
            cols = 3 if n % 3 == 0 and n <= 6 else 2
            inner = f'<div class="mlist c{cols}">{rows}</div>'
        return f'''<section class="mgroup{" sand" if i % 2 else ""}" id="{sid}">
  <div class="wrap">
    <div class="mhead">{T("h2", ne, ns)}{T("p", ie, is_, cls="sub")}</div>
    {inner}
  </div>
</section>'''
    i = 0
    for s in MENU:
        secs.append(sec(*s, i)); i += 1
        if s[0] == "omelets":
            secs.append(f'''<section class="mgroup{" sand" if i % 2 else ""}" id="lunch">
  <div class="wrap">
    <div class="mhead">{T("h2", "Lunch specials", "Almuerzos del día")}{lunch_intro()}</div>
    <div class="lgrid">{lunch_card(K)}{lunch_card(C)}</div>
  </div>
</section>'''); i += 1
    qa = [faq_breakfast(), faq_lunch(), faq_order(), faq_bakery()]
    n_items = sum(len(s[6]) for s in MENU)
    body = f'''{sub_hero(trail, "The Macita's <em>menu</em>", "El <em>menú</em> de Macita's",
        "Colombian breakfast, soups, seafood, bandejas, juices and desserts, with prices from Macita's online ordering in Kendall and Cutler Bay.",
        "Desayuno colombiano, sopas, mariscos, bandejas, jugos y postres, con los precios del pedido en línea de Macita's en Kendall y Cutler Bay.",
        "22-site-bandeja-platter", order_btn() + A("/menu#lunch", "Lunch specials", "Almuerzos del día", cls="btn btn-line"))}
{answer("What's on the menu at Macita's?", "¿Qué hay en el menú de Macita's?",
        "Macita's serves Colombian breakfast until late morning, then soups like sancocho and mondongo, fish and seafood, breaded meats, bandeja paisa, steaks, sandwiches, salads, a kids menu, fresh juices and desserts. Weekday lunch specials are $11. Prices below come from each location's online ordering, and some differ between Kendall and Cutler Bay.",
        "Macita's sirve desayuno colombiano hasta media mañana y luego sopas como sancocho y mondongo, pescados y mariscos, apanados, bandeja paisa, carnes, sándwiches, ensaladas, menú de niños, jugos naturales y postres. Los almuerzos del día entre semana cuestan $11. Los precios vienen del pedido en línea de cada ubicación y algunos cambian entre Kendall y Cutler Bay.")}
<nav class="jump sticky" id="mjump" aria-label="{esc(tr("Menu sections", "Secciones del menú"))}"><div class="wrap"><div class="jrow">{jump}</div></div></nav>
<div class="wrap"><p class="asof">{T("span", PRICES_AS_OF[0], PRICES_AS_OF[1])} · {T("span", "Where Kendall and Cutler Bay differ, both prices are shown.", "Si Kendall y Cutler Bay tienen precios distintos, se muestran ambos.")} · {X(K["order_url"], "Kendall menu", "Menú Kendall")} · {X(C["order_url"], "Cutler Bay menu", "Menú Cutler Bay")}</p></div>
{"".join(secs)}
<section class="band">
  <div class="wrap">
    {T("p", "Order ahead", "Ordena antes", cls="kicker")}
    {T("h2", "Order the full menu online", "Ordena el menú completo en línea")}
    {T("p", "Cutler Bay offers pickup and delivery. Kendall offers pickup.", "Cutler Bay ofrece recoger y domicilio. Kendall, para recoger.", cls="sub")}
    <div class="row-btns">{order_link(K, cls="btn btn-gold")}{order_link(C, cls="btn btn-line")}</div>
  </div>
</section>
{qa_block(qa)}'''
    page("/menu", "menu",
         ("Menu & Prices | Macita's Colombian Restaurant, Kendall & Cutler Bay", "Menú y precios | Macita's, restaurante colombiano en Kendall y Cutler Bay"),
         (f"The full Macita's menu with prices ({n_items} items): Colombian breakfast, calentados, soups, seafood, bandeja paisa, steaks, juices, desserts and $11 weekday lunch specials.",
          f"El menú completo de Macita's con precios ({n_items} platos): desayuno colombiano, calentados, sopas, mariscos, bandeja paisa, carnes, jugos, postres y almuerzos a $11."),
         body, ld=[menu_ld(), crumbs_ld(trail, "/menu"), faq_ld(qa, "/menu")])


def build_empanadas():
    trail = [HOME, ("/empanadas", "Empanadas", None)]
    qa = [
        ("Can I order empanadas online?", "¿Puedo pedir empanadas en línea?",
         f"Empanadas aren't on the online ordering menu. Call Kendall at {K['tel_h']} or Cutler Bay at {C['tel_h']} to ask about them.",
         f"Las empanadas no están en el menú de pedidos en línea. Llama a Kendall al {K['tel_h']} o a Cutler Bay al {C['tel_h']} para preguntar."),
        ("How much are the empanadas?", "¿Cuánto cuestan las empanadas?",
         "Empanada prices aren't published on Macita's online menu, so ask your location.",
         "Los precios de las empanadas no están publicados en el menú en línea de Macita's, así que pregunta en tu ubicación."),
        faq_bakery(),
    ]
    body = f'''{sub_hero(trail, "Colombian <em>empanadas</em> at Macita's", "<em>Empanadas</em> colombianas en Macita's",
        "From the Macita's bakery in Kendall and Cutler Bay, Miami, alongside pandebono and buñuelos.",
        "De la panadería de Macita's en Kendall y Cutler Bay, Miami, junto al pandebono y los buñuelos.",
        "05-empanadas-tray-drink-case", T("a", "Call Kendall", "Llamar a Kendall", cls="btn btn-red", href="tel:" + K["tel"]) + T("a", "Call Cutler Bay", "Llamar a Cutler Bay", cls="btn btn-line", href="tel:" + C["tel"]), pos="center 60%")}
{answer("Where can I get Colombian empanadas in Kendall or Cutler Bay?", "¿Dónde consigo empanadas colombianas en Kendall o Cutler Bay?",
        f"At Macita's Restaurant &amp; Bakery, {K['street']} in Kendall and {C['street']} in Cutler Bay, Miami. Empanadas are part of the Macita's bakery, with pandebono and buñuelos. They aren't sold through online ordering, so call {K['tel_h']} in Kendall or {C['tel_h']} in Cutler Bay to ask.",
        f"En Macita's Restaurant &amp; Bakery, {K['street']} en Kendall y {C['street']} en Cutler Bay, Miami. Las empanadas son parte de la panadería de Macita's, junto al pandebono y los buñuelos. No se venden en el pedido en línea, así que llama al {K['tel_h']} en Kendall o al {C['tel_h']} en Cutler Bay para preguntar.")}
<section class="emp" style="margin-top:84px">
  <div class="emp-grid">
    <div class="emp-copy">
      {T("p", "In Macita's words", "En palabras de Macita's", cls="kicker", style="color:var(--ink)")}
      <h2 lang="es">“Empanaditas irresistibles”</h2>
      {T("p", "That's how Macita's describes them on Instagram, in a list with chorizo, chicharrón, morcilla, buñuelos and Colombian coffee.", "Así las describe Macita's en Instagram, junto al chorizo, el chicharrón, la morcilla, los buñuelos y el cafecito colombiano.")}
      <div>{X("https://www.instagram.com/reel/Deb-38DRI-_/", "See the post", "Ver la publicación", cls="btn btn-ink")}</div>
    </div>
    <div class="emp-photos">
      <div>{img("x06-empanada-split", sizes="(min-width:900px) 58vw, 100vw", style="object-position:center 40%")}</div>
      <div>{img("06-empanada-held-up", sizes="(min-width:900px) 29vw, 50vw")}</div>
      <div>{img("07-empanada-bitten", sizes="(min-width:900px) 29vw, 50vw")}</div>
    </div>
  </div>
</section>
<section>
  <div class="wrap">
    {T("p", "From the bakery", "De la panadería", cls="kicker")}
    {T("h2", "Empanadas, pandebono and buñuelos", "Empanadas, pandebono y buñuelos")}
    <div class="tiles t3 ptiles">
      <div class="tile ph-tile"><div class="tph">{img("04-empanadas-pandebono-bakery-tray", sizes="(min-width:1000px) 33vw, 100vw")}</div>{T("h3", "Empanadas", None)}{T("p", "Golden Colombian empanadas, shown here with pandebono, chorizo and chicharrón.", "Empanadas colombianas doradas, aquí con pandebono, chorizo y chicharrón.")}</div>
      <div class="tile ph-tile"><div class="tph">{img("x08-empanada-closeup", sizes="(min-width:1000px) 33vw, 100vw", style="object-position:center 30%")}</div>{T("h3", "Pandebono", None)}{T("p", "A Colombian cheese bread from the bakery. Ask your location what's available.", "Pan de queso colombiano de la panadería. Pregunta en tu ubicación qué hay disponible.")}</div>
      <div class="tile ph-tile"><div class="tph">{img("01-bunuelos-tray", sizes="(min-width:1000px) 33vw, 100vw")}</div>{T("h3", "Buñuelos", None)}{T("p", "“Buñuelos doraditos y esponjositos,” as Macita's puts it: golden and fluffy.", "“Buñuelos doraditos y esponjositos”, como dice Macita's.")}</div>
    </div>
  </div>
</section>
<section class="band">
  <div class="wrap">
    {T("p", "Two locations", "Dos ubicaciones", cls="kicker")}
    {T("h2", "Call to ask about empanadas", "Llama para preguntar por empanadas")}
    {T("p", f"{K['street']}, Kendall · {K['tel_h']}<br>{C['street']}, Cutler Bay · {C['tel_h']}", None, cls="sub")}
    <div class="row-btns">{T("a", "Call Kendall", "Llamar a Kendall", cls="btn btn-gold", href="tel:" + K["tel"])}{T("a", "Call Cutler Bay", "Llamar a Cutler Bay", cls="btn btn-line", href="tel:" + C["tel"])}</div>
  </div>
</section>
{qa_block(qa)}'''
    page("/empanadas", "empanadas",
         ("Colombian Empanadas in Kendall & Cutler Bay, Miami | Macita's", "Empanadas colombianas en Kendall y Cutler Bay, Miami | Macita's"),
         ("Colombian empanadas from the Macita's bakery in Kendall and Cutler Bay, Miami, with pandebono and buñuelos. Call your location to ask about them.",
          "Empanadas colombianas de la panadería de Macita's en Kendall y Cutler Bay, Miami, con pandebono y buñuelos. Llama a tu ubicación para preguntar."),
         body, ld=[crumbs_ld(trail, "/empanadas"), faq_ld(qa, "/empanadas")])


def build_bakery():
    trail = [HOME, ("/bakery", "Bakery", "Panadería")]
    qa = [faq_bakery(), faq_breakfast(), faq_open()]
    desserts = [s for s in MENU if s[0] == "desserts"][0][6]
    body = f'''{sub_hero(trail, "Colombian <em>bakery</em> and breakfast", "<em>Panadería</em> y desayuno colombiano",
        "Buñuelos, pandebono and empanadas, Colombian breakfast from 7:30 AM, and desserts at Macita's in Kendall and Cutler Bay.",
        "Buñuelos, pandebono y empanadas, desayuno colombiano desde las 7:30 AM y postres en Macita's, Kendall y Cutler Bay.",
        "01-bunuelos-tray", bakery_call() + A("/menu#colombian-breakfast", "Breakfast menu", "Menú de desayuno", cls="btn btn-line"))}
{answer("Where can I get pandebono and buñuelos in Kendall or Cutler Bay?", "¿Dónde consigo pandebono y buñuelos en Kendall o Cutler Bay?",
        f"At Macita's Restaurant &amp; Bakery, {K['street']} in Kendall and {C['street']} in Cutler Bay, Miami. Buñuelos, pandebono and empanadas are part of the bakery but aren't on the online menu, so call your location to ask. Breakfast starts at 7:30 AM, or 8 AM on Sunday.",
        f"En Macita's Restaurant &amp; Bakery, {K['street']} en Kendall y {C['street']} en Cutler Bay, Miami. Los buñuelos, el pandebono y las empanadas son parte de la panadería pero no están en el menú en línea, así que llama a tu ubicación. El desayuno empieza a las 7:30 AM, o a las 8 AM el domingo.")}
<section>
  <div class="wrap split">
    <div class="stack">
      <div>{img("04-empanadas-pandebono-bakery-tray", sizes="(min-width:900px) 30vw, 55vw")}</div>
      <div>{img("09-waffle-coffee-dining-room", sizes="(min-width:900px) 25vw, 45vw")}</div>
      <div>{img("10-waffle-berry-sauce", sizes="(min-width:900px) 25vw, 45vw")}</div>
    </div>
    <div>
      {T("p", "Restaurant &amp; bakery", "Restaurante y panadería", cls="kicker")}
      {T("h2", "Start the morning the Colombian way", "Empieza la mañana a lo colombiano")}
      <ul class="list">
        {T("li", "Buñuelos, pandebono and empanadas from the bakery", "Buñuelos, pandebono y empanadas de la panadería")}
        {T("li", "Calentados, huevos pericos and carne asada con hogao, with arepa, cheese and chocolate or coffee", "Calentados, huevos pericos y carne asada con hogao, con arepa, queso y chocolate o café")}
        {T("li", "Breakfast weekdays 7:30–11:30 AM, Saturday until 12 PM, Sunday 8 AM–12 PM", "Desayuno entre semana de 7:30 a 11:30 AM, sábado hasta las 12 PM, domingo de 8 AM a 12 PM")}
      </ul>
      <blockquote class="small" lang="en">“To me, Macita's has some of the best pan de bono around.”</blockquote>
      <p class="qsrc">Kate · <a href="https://www.yelp.com/biz/macitas-restaurant-and-bakery-miami-3" target="_blank" rel="noopener">Yelp</a> · Kendall</p>
      <div class="row-btns">{A("/menu#colombian-breakfast", "See breakfast", "Ver desayuno", cls="btn btn-red")}{A("/empanadas", "Empanadas", None, cls="btn btn-line")}</div>
    </div>
  </div>
</section>
<section class="sand" id="desserts">
  <div class="wrap split">
    <div class="story-img sq">{img("25-site-rolled-cake", sizes="(min-width:900px) 45vw, 100vw")}</div>
    <div>
      {T("p", "Something sweet", "Algo dulce", cls="kicker")}
      {T("h2", "Desserts", "Postres")}
      <div class="mlist one plain">{"".join(menu_item(it) for it in desserts)}</div>
      {T("p", PRICES_AS_OF[0] + ".", PRICES_AS_OF[1] + ".", cls="asof")}
      {T("p", "The rolled cake pictured is from Macita's website.", "El brazo de reina de la foto es del sitio web de Macita's.", cls="asof")}
    </div>
  </div>
</section>
{qa_block(qa, bg="")}'''
    page("/bakery", "bakery",
         ("Colombian Bakery in Kendall & Cutler Bay: Buñuelos, Pandebono | Macita's", "Panadería colombiana en Kendall y Cutler Bay: buñuelos y pandebono | Macita's"),
         ("Colombian bakery and breakfast in Miami: buñuelos, pandebono and empanadas, Colombian breakfast from 7:30 AM, and desserts like tres leches and flan cake.",
          "Panadería y desayuno colombiano en Miami: buñuelos, pandebono y empanadas, desayuno desde las 7:30 AM y postres como tres leches y flan cake."),
         body, ld=[crumbs_ld(trail, "/bakery"), faq_ld(qa, "/bakery")])


def build_holiday():
    trail = [HOME, (HOL, "Holiday &amp; party orders", "Pedidos de temporada y fiestas")]
    qa = [
        faq_holiday(),
        ("How do I place a holiday order?", "¿Cómo hago un pedido navideño?",
         f"Call your location ahead of time: Kendall {K['tel_h']}, Cutler Bay {C['tel_h']}. Macita's asks guests to order in advance.",
         f"Llama a tu ubicación con anticipación: Kendall {K['tel_h']}, Cutler Bay {C['tel_h']}. Macita's pide hacer el pedido con anticipación."),
        ("What comes with the “3 sides” option?", "¿Qué incluye la opción “mas 3 acompañantes”?",
         "The menu lists a price with 3 sides for each main. Ask your location which sides are included when you order.",
         "El menú da un precio con 3 acompañantes para cada plato. Pregunta en tu ubicación qué acompañantes incluye al hacer el pedido."),
    ]
    rows = "".join(f'<tr><th scope="row">{n}</th><td>{T("span", f"{s} people", f"{s} personas") if s else "—"}</td><td>${a}</td><td>${b}</td></tr>' for n, s, a, b in XMAS)
    rice = "".join(f'<li><span>{n}</span><b>${p}</b></li>' for n, p in XMAS_RICE)
    sal = "".join(f'<li><span>{n}</span><b>${p}</b></li>' for n, p in XMAS_SALADS)
    des = "".join(f'<li><span>{n}</span></li>' for n in XMAS_DESSERTS)
    body = f'''{sub_hero(trail, "Holiday &amp; <em>party</em> orders", "Pedidos de <em>temporada</em> y fiestas",
        "The Macita's Christmas 2026 menu: stuffed and roasted mains for 10 to 20 people, with rice, salads and desserts. Order ahead by calling your location.",
        "El menú navideño 2026 de Macita's: platos rellenos y horneados para 10 a 20 personas, con arroces, ensaladas y postres. Haz tu pedido con anticipación llamando a tu ubicación.",
        "16-staff-platter-dining-room", T("a", "Call Kendall", "Llamar a Kendall", cls="btn btn-red", href="tel:" + K["tel"]) + T("a", "Call Cutler Bay", "Llamar a Cutler Bay", cls="btn btn-line", href="tel:" + C["tel"]), pos="center 35%")}
{answer("How do I order the Macita's Christmas menu?", "¿Cómo pido el menú navideño de Macita's?",
        f"Call your Macita's ahead of time: Kendall at {K['tel_h']} or Cutler Bay at {C['tel_h']}. The Christmas 2026 menu includes muchacho relleno, cordon bleu, gallina rellena, lomo de cerdo agridulce, pernil, paleta and jamón ahumado, from $70 to $290, plus rice, salads, natilla and flan.",
        f"Llama a tu Macita's con anticipación: Kendall al {K['tel_h']} o Cutler Bay al {C['tel_h']}. El menú navideño 2026 incluye muchacho relleno, cordon bleu, gallina rellena, lomo de cerdo agridulce, pernil, paleta y jamón ahumado, desde $70 hasta $290, además de arroces, ensaladas, natilla y flan.")}
<section id="christmas">
  <div class="wrap">
    {T("p", "Menú navideño 2026", None, cls="kicker")}
    {T("h2", "Christmas mains", "Platos navideños")}
    <div class="xtable-wrap"><table class="xtable">
      <caption class="sr">{esc(tr("Macita's Christmas 2026 menu: mains", "Menú navideño 2026 de Macita's: platos"))}</caption>
      <thead><tr>{T("th", "Dish", "Plato", scope="col")}{T("th", "Serves", "Porciones", scope="col")}{T("th", "Alone", "Solo", scope="col")}{T("th", "With 3 sides", "Con 3 acompañantes", scope="col")}</tr></thead>
      <tbody>{rows}</tbody>
    </table></div>
    <div class="tiles t3 xsides">
      <div class="tile">{T("h3", "Rice", "Arroces")}<ul class="plist">{rice}</ul></div>
      <div class="tile">{T("h3", "Salads", "Ensaladas")}<ul class="plist">{sal}</ul></div>
      <div class="tile">{T("h3", "Desserts", "Postres")}<ul class="plist">{des}</ul>{T("p", "Prices for desserts aren't listed on the menu; ask when you order.", "El menú no muestra precios para los postres; pregunta al hacer tu pedido.", cls="asof")}</div>
    </div>
    {T("p", f"From Macita's Christmas 2026 menu on <a href='{XMAS_SRC}' target='_blank' rel='noopener'>Instagram</a>. “¡Haz tu pedido con anticipación y disfruta de nuestro menú navideño!”", f"Del menú navideño 2026 de Macita's en <a href='{XMAS_SRC}' target='_blank' rel='noopener'>Instagram</a>. “¡Haz tu pedido con anticipación y disfruta de nuestro menú navideño!”", cls="asof")}
  </div>
</section>
<section class="sand">
  <div class="wrap split">
    <div>
      {T("p", "How to order", "Cómo pedir", cls="kicker")}
      {T("h2", "Call your Macita's ahead of time", "Llama a tu Macita's con anticipación")}
      <div class="tiles">
        <div class="tile"><span class="n">1</span>{T("h3", "Pick your dishes", "Escoge tus platos")}{T("p", "Choose mains from the Christmas menu, alone or with 3 sides, and add rice, salads or desserts.", "Escoge platos del menú navideño, solos o con 3 acompañantes, y agrega arroces, ensaladas o postres.")}</div>
        <div class="tile"><span class="n">2</span>{T("h3", "Call ahead", "Llama antes")}{T("p", f"Kendall {K['tel_h']}<br>Cutler Bay {C['tel_h']}", None)}</div>
      </div>
    </div>
    <div class="photos3 tall">
      <div>{img("13-parrillada-platter", sizes="(min-width:900px) 15vw, 33vw")}</div>
      <div>{img("01-bunuelos-tray", sizes="(min-width:900px) 15vw, 33vw")}</div>
      <div>{img("21-site-chicharron-skillet", sizes="(min-width:900px) 15vw, 33vw")}</div>
    </div>
  </div>
</section>
{qa_block(qa, bg="")}'''
    page(HOL, "holiday-orders",
         ("Holiday & Party Orders: Christmas 2026 Menu | Macita's Miami", "Pedidos de temporada: menú navideño 2026 | Macita's Miami"),
         ("The Macita's Christmas 2026 menu with prices: muchacho relleno, pernil, cordon bleu, gallina rellena and more for 10 to 20 people. Order ahead by calling Kendall or Cutler Bay.",
          "El menú navideño 2026 de Macita's con precios: muchacho relleno, pernil, cordon bleu, gallina rellena y más para 10 a 20 personas. Pide con anticipación en Kendall o Cutler Bay."),
         body, ld=[crumbs_ld(trail, HOL), faq_ld(qa, HOL)])


def build_locations():
    trail = [HOME, ("/locations", "Locations", "Ubicaciones")]
    qa = [faq_open(), faq_close(), faq_order(), faq_delivery()]
    body = f'''{sub_hero(trail, "Our <em>locations</em>", "Nuestras <em>ubicaciones</em>",
        "Two Macita's in Miami: Kendall and Cutler Bay. Open every day from 7:30 AM, 8 AM on Sunday.",
        "Dos Macita's en Miami: Kendall y Cutler Bay. Abiertos todos los días desde las 7:30 AM, 8 AM el domingo.",
        "18-storefront-window", A("/locations/kendall", "Kendall", None, cls="btn btn-red") + A("/locations/cutler-bay", "Cutler Bay", None, cls="btn btn-line"), pos="center 30%")}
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
{reviews_block([K, C], bg="sand")}
{qa_block(qa, bg="")}'''
    page("/locations", "locations",
         ("Locations: Kendall & Cutler Bay, Miami | Macita's Colombian Restaurant", "Ubicaciones: Kendall y Cutler Bay, Miami | Macita's"),
         (f"Macita's Colombian restaurant and bakery locations: {addr1(K)} ({K['tel_h']}) and {addr1(C)} ({C['tel_h']}). Hours, maps, online ordering and reviews.",
          f"Ubicaciones de Macita's: {addr1(K)} ({K['tel_h']}) y {addr1(C)} ({C['tel_h']}). Horario, mapas, pedidos en línea y reseñas."),
         body, ld=[restaurant_ld(K), restaurant_ld(C), crumbs_ld(trail, "/locations"), faq_ld(qa, "/locations")])


def build_location(loc):
    other = C if loc is K else K
    p = f"/locations/{loc['slug']}"
    trail = [HOME, ("/locations", "Locations", "Ubicaciones"), (p, loc["name"], None)]
    mode_en = "pickup or delivery" if loc["delivery"] else "pickup"
    mode_es = "para recoger o a domicilio" if loc["delivery"] else "para recoger"
    r, n = loc["rating"]
    qa = [
        (f"What are the hours at Macita's {loc['name']}?", f"¿Cuál es el horario de Macita's {loc['name']}?",
         f"Open {loc['hours_en']}.", f"Abierto {loc['hours_es']}."),
        (f"Can I order online from Macita's {loc['name']}?", f"¿Puedo ordenar en línea en Macita's {loc['name']}?",
         f'Yes, for {mode_en}: <a href="{loc["order_url"]}" target="_blank" rel="noopener">order online</a>, or call {loc["tel_h"]}.',
         f'Sí, {mode_es}: <a href="{loc["order_url"]}" target="_blank" rel="noopener">ordena en línea</a>, o llama al {loc["tel_h"]}.'),
        faq_breakfast(), faq_lunch(),
        (f"How is Macita's {loc['name']} rated?", f"¿Qué calificación tiene Macita's {loc['name']}?",
         f"{r} on Google from {n:,} reviews (Dec 2026).", f"{r} en Google con {n:,} reseñas (dic. 2026).".replace(",", ".").replace(". reseñas", " reseñas")),
        (f"Is there another Macita's near {loc['name']}?", f"¿Hay otro Macita's cerca de {loc['name']}?",
         f'Yes, <a href="{lk("/locations/" + other["slug"], "en")}">Macita\'s {other["name"]}</a> at {addr1(other)}, {other["tel_h"]}.',
         f'Sí, <a href="{lk("/locations/" + other["slug"], "es")}">Macita\'s {other["name"]}</a> en {addr1(other)}, {other["tel_h"]}.'),
    ]
    picks = [("Bandeja Paisa con Carne Asada", "22-site-bandeja-platter"), ("Cazuela de Mariscos", "x03-seafood-cazuela"), ("Tostones con Carne (3)", "08-patacones-board")]
    hero_pos = "center 55%" if loc["slug"] == "kendall" else "center 45%"
    body = f'''{sub_hero(trail, f"Colombian restaurant &amp; bakery in <em>{loc['name']}</em>", f"Restaurante y panadería colombiana en <em>{loc['name']}</em>",
        f"Macita's {loc['name']}, {addr1(loc)}. Breakfast from 7:30 AM, $11 weekday lunch specials, and online ordering for {mode_en}.",
        f"Macita's {loc['name']}, {addr1(loc)}. Desayuno desde las 7:30 AM, almuerzos a $11 entre semana y pedidos en línea {mode_es}.",
        loc["photo"], order_link(loc) + T("a", "Directions", "Cómo llegar", cls="btn btn-line", href=maps_dir(loc)), pos=hero_pos)}
{answer(f"Where can I get Colombian food in {loc['name']}?", f"¿Dónde hay comida colombiana en {loc['name']}?",
        f"Macita's {loc['name']}, at {addr1(loc)}, serves Colombian breakfast, soups, seafood, bandeja paisa and fresh juices. It's open {loc['hours_en']}. Order online for {mode_en}, or call {loc['tel_h']}.",
        f"Macita's {loc['name']}, en {addr1(loc)}, sirve desayuno colombiano, mariscos, bandeja paisa y jugos. Abre {loc['hours_es']}. Pedidos en línea {mode_es} o al {loc['tel_h']}.")}
<section id="visit">
  <div class="wrap locinfo">
    <div class="infocard">
      {T("h2", "Hours &amp; contact", "Horario y contacto")}
      <p class="now"><span class="open-now" data-loc="{loc["key"]}">{tr(loc["modes_en"], loc["modes_es"])}</span></p>
      <p class="addr" style="margin-top:16px"><b>{esc(BRAND)} ({loc["name"]})</b><br>{loc["street"]}<br>{loc["city"]}, {loc["region"]} {loc["zip"]}<br><a href="tel:{loc["tel"]}">{loc["tel_h"]}</a> · {T("span", loc["modes_en"], loc["modes_es"])}</p>
      {hours_table(loc)}
      {loc_btns(loc, maps_dir(loc))}
    </div>
    <div class="mapbox"><iframe title="{esc(tr("Map", "Mapa"))}: Macita's {loc["name"]}, {loc["street"]}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="{maps_embed(loc)}"></iframe></div>
  </div>
</section>
{reviews_block([loc], bg="sand")}
<section id="lunch">
  <div class="wrap split atop">
    <div>
      {T("p", "Lunch specials", "Almuerzos del día", cls="kicker")}
      {T("h2", f"This week at {loc['name']}", f"Esta semana en {loc['name']}")}
      {lunch_intro()}
      {T("p", f"Macita's {loc['name']} is at {addr1(loc)}. Tap Directions for the route in Google Maps, or call {loc['tel_h']}.", f"Macita's {loc['name']} queda en {addr1(loc)}. Toca Cómo llegar para ver la ruta en Google Maps, o llama al {loc['tel_h']}.", cls="sub")}
      <div class="row-btns">{T("a", "Get directions", "Ver la ruta", cls="btn btn-line", href=maps_dir(loc))}{A("/locations/" + other["slug"], "Macita's " + other["name"], None, cls="btn btn-line")}</div>
    </div>
    {lunch_card(loc)}
  </div>
</section>
<section class="sand">
  <div class="wrap">
    {T("p", "From the menu", "Del menú", cls="kicker")}
    {T("h2", f"Prices at Macita's {loc['name']}", f"Precios en Macita's {loc['name']}")}
    <div class="menu-grid">{"".join(dish_card(nm, ph, loc) for nm, ph in picks)}</div>
    {T("p", PRICES_AS_OF[0] + ".", PRICES_AS_OF[1] + ".", cls="asof")}
    <div class="row-btns">{A("/menu", "See the full menu", "Ver el menú completo", cls="btn btn-ink")}{order_link(loc, cls="btn btn-line", en="Order online", es="Ordenar en línea")}</div>
  </div>
</section>
{qa_block(qa, bg="")}'''
    page(p, f"location-{loc['slug']}",
         (f"Macita's {loc['name']} | Colombian Restaurant & Bakery, {loc['street']}, Miami",
          f"Macita's {loc['name']} | Restaurante y panadería colombiana, {loc['street']}, Miami"),
         (f"Macita's {loc['name']}: Colombian restaurant and bakery at {addr1(loc)}. Hours, map, Google reviews, lunch specials and online ordering for {mode_en}. Call {loc['tel_h']}.",
          f"Macita's {loc['name']}: restaurante y panadería colombiana en {addr1(loc)}. Horario, mapa, reseñas, almuerzos y pedidos en línea {mode_es}. Llama al {loc['tel_h']}."),
         body, ld=[restaurant_ld(loc), crumbs_ld(trail, p), faq_ld(qa, p)])


def build_family():
    trail = [HOME, ("/our-family", "Our family", "Nuestra familia")]
    qa = [
        ("Where are Macita's restaurants?", "¿Dónde quedan los restaurantes de Macita's?",
         f'In Miami: <a href="{lk("/locations/kendall", "en")}">{K["street"]}, Kendall</a> and <a href="{lk("/locations/cutler-bay", "en")}">{C["street"]}, Cutler Bay</a>.',
         f'En Miami: <a href="{lk("/locations/kendall", "es")}">{K["street"]}, Kendall</a> y <a href="{lk("/locations/cutler-bay", "es")}">{C["street"]}, Cutler Bay</a>.'),
        ("How can I keep up with Macita's?", "¿Cómo me entero de lo nuevo en Macita's?",
         f'Follow <a href="{INSTAGRAM}">{IG_HANDLE}</a> on Instagram for weekly lunch menus, holiday menus and news from both locations.',
         f'Síguenos en Instagram como <a href="{INSTAGRAM}">{IG_HANDLE}</a> para ver los almuerzos de la semana, los menús de temporada y novedades de ambas ubicaciones.'),
    ]
    def qcard(qt):
        text, lang, trans, we, ws, url = qt
        tl = "en" if lang == "es" else "es"
        show_trans = (L == "en" and lang == "es") or (L == "es" and lang == "en")
        tline = (f'<p class="qtr" lang="{tl}" data-en="{esc(trans if lang == "es" else "")}" data-es="{esc(trans if lang == "en" else "")}">'
                 f'{esc(trans) if show_trans else ""}</p>')
        return (f'<figure class="qcard"><blockquote lang="{lang}">“{esc(text)}”</blockquote>{tline}'
                f'<figcaption>— <a href="{url}" target="_blank" rel="noopener" data-en="{esc(we)}" data-es="{esc(ws)}">{tr(we, ws)}</a></figcaption></figure>')
    body = f'''{sub_hero(trail, "“…más que un restaurante, <em>somos una familia.</em>”", "“…más que un restaurante, <em>somos una familia.</em>”",
        "Macita's in its own words: two Colombian restaurants and a bakery in Kendall and Cutler Bay, Miami.",
        "Macita's en sus propias palabras: dos restaurantes colombianos y una panadería en Kendall y Cutler Bay, Miami.",
        "17-staff-group-dining-room", A("/locations", "Visit us", "Visítanos", cls="btn btn-red") + A("/menu", "See the menu", "Ver el menú", cls="btn btn-line"))}
{answer("Who is Macita's?", "¿Quién es Macita's?",
        "Macita's Restaurant &amp; Bakery is a Colombian restaurant and bakery with two Miami locations, in Kendall and Cutler Bay. Its Instagram bio reads “Authentic Colombian Cuisine,” and in its own posts Macita's says it keeps cooking the way it was taught at home, and that more than a restaurant, it is a family.",
        "Macita's Restaurant &amp; Bakery es un restaurante y panadería colombiana con dos ubicaciones en Miami, en Kendall y Cutler Bay. Su perfil de Instagram dice “Authentic Colombian Cuisine”, y en sus publicaciones Macita's cuenta que sigue cocinando como le enseñaron en casa y que, más que un restaurante, es una familia.")}
<section>
  <div class="wrap">
    {T("p", "In Macita's own words", "En palabras de Macita's", cls="kicker")}
    {T("h2", "From Macita's posts and pages", "De las publicaciones y páginas de Macita's")}
    <div class="qgrid">{"".join(qcard(qt) for qt in QUOTES)}</div>
    {T("p", "Quotes are copied from Macita's Instagram, website and Yelp business page. Translations are ours.", "Las citas vienen del Instagram, el sitio web y la página de Yelp de Macita's. Las traducciones son nuestras.", cls="asof")}
  </div>
</section>
<section class="sand">
  <div class="wrap">
    {T("p", "The team", "El equipo", cls="kicker")}
    {T("h2", "“Manos que cocinan, sonrisas que reciben”", None)}
    <div class="gal">
      <div>{img("16-staff-platter-dining-room", sizes="(min-width:900px) 25vw, 50vw")}</div>
      <div>{img("06-empanada-held-up", sizes="(min-width:900px) 25vw, 50vw")}</div>
      <div>{img("11-seafood-cream", sizes="(min-width:900px) 25vw, 50vw")}</div>
      <div>{img("19-dining-room-staff-plate", sizes="(min-width:900px) 25vw, 50vw")}</div>
    </div>
  </div>
</section>
<section style="padding-top:64px">
  <div class="wrap cards2">
    <div class="card blue">
      {T("h3", "Follow the family", "Sigue a la familia")}
      {T("p", "Weekly lunch menus, holiday menus and news from both locations.", "Almuerzos de la semana, menús de temporada y novedades de ambas ubicaciones.")}
      <p style="margin-top:22px"><a href="{INSTAGRAM}" class="btn btn-gold" rel="noopener" target="_blank">{IG_HANDLE}</a></p>
    </div>
    <div class="card dark">
      {T("h3", "Come see us", "Ven a visitarnos")}
      {T("p", f"Kendall, {K['street']} · Cutler Bay, {C['street']}. Open every day from 7:30 AM, 8 AM on Sunday.", f"Kendall, {K['street']} · Cutler Bay, {C['street']}. Abiertos todos los días desde las 7:30 AM, 8 AM el domingo.")}
      <div class="row-btns">{A("/locations/kendall", "Kendall", None, cls="btn btn-gold")}{A("/locations/cutler-bay", "Cutler Bay", None, cls="btn btn-gold")}</div>
    </div>
  </div>
</section>
{qa_block(qa, bg="")}'''
    page("/our-family", "our-family",
         ("Our Family | Macita's Colombian Restaurant & Bakery, Miami", "Nuestra familia | Macita's, restaurante y panadería colombiana en Miami"),
         ("Macita's in its own words: “Porque más que un restaurante, somos una familia.” A Colombian restaurant and bakery in Kendall and Cutler Bay, Miami.",
          "Macita's en sus propias palabras: “Porque más que un restaurante, somos una familia.” Restaurante y panadería colombiana en Kendall y Cutler Bay, Miami."),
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
            faq_rating(),
        ]),
        ("ordering", "Ordering", "Pedidos", [faq_order(), faq_delivery(), faq_holiday()]),
        ("food", "Food", "Comida", [
            ("What's on the menu?", "¿Qué hay en el menú?",
             f'Colombian breakfast, calentados and omelets, soups, fish and seafood, breaded meats, bandeja paisa and steaks, sandwiches, salads, a kids menu, sides, desserts, juices and drinks. <a href="{lk("/menu", "en")}">See the menu with prices</a>.',
             f'Desayuno colombiano, calentados y omeletes, sopas, pescados y mariscos, apanados, bandeja paisa y carnes, sándwiches, ensaladas, menú de niños, acompañantes, postres, jugos y bebidas. <a href="{lk("/menu", "es")}">Ver el menú con precios</a>.'),
            faq_breakfast(), faq_lunch(),
            ("What comes in the bandeja paisa?", "¿Qué trae la bandeja paisa?",
             "Grilled steak or ground beef with sausage, pork rind, rice, sweet plantains, fried egg, arepita and red beans.",
             "Carne asada o carne molida con chorizo, chicharrón, arroz, maduros, huevo frito, arepita y fríjoles rojos."),
            ("Which soups are only on weekends?", "¿Qué sopas son solo de fin de semana?",
             "Sopa de mondongo is on the Saturday and Sunday menus. Sancocho de gallina is on Sundays at both locations, and ajiaco on Sundays at Kendall.",
             "La sopa de mondongo está en el menú de sábado y domingo. El sancocho de gallina, los domingos en ambas ubicaciones, y el ajiaco, los domingos en Kendall."),
            faq_bakery(),
        ]),
    ]
    allqa = [q for g in groups for q in g[3]]
    secs = []
    for i, (gid, ge, gs, items) in enumerate(groups):
        det = "".join(f'<details{" open" if j == 0 else ""}>{T("summary", q[0], q[1])}{T("p", q[2], q[3])}</details>' for j, q in enumerate(items))
        secs.append(f'<section class="{"sand" if i % 2 == 0 else ""}" id="{gid}" style="padding:56px 0"><div class="wrap" style="max-width:860px">{T("h2", ge, gs)}<div class="faq">{det}</div></div></section>')
    jump = "".join(f'<a href="#{g[0]}" data-en="{esc(g[1])}" data-es="{esc(g[2])}">{tr(g[1], g[2])}</a>' for g in groups)
    body = f'''{sub_hero(trail, "Frequently asked <em>questions</em>", "Preguntas <em>frecuentes</em>",
        "Hours, locations, online ordering, delivery, the menu and holiday orders, in English and Spanish.",
        "Horario, ubicaciones, pedidos en línea, domicilio, el menú y pedidos de temporada, en español e inglés.",
        "19-dining-room-staff-plate", order_btn() + A("/locations", "Locations", "Ubicaciones", cls="btn btn-line"))}
{answer("Macita's in brief", "Macita's en breve",
        f"Macita's Restaurant &amp; Bakery is a Colombian restaurant and bakery with two Miami locations: Kendall ({K['street']}, {K['tel_h']}) and Cutler Bay ({C['street']}, {C['tel_h']}). Both open at 7:30 AM Monday to Saturday and 8 AM on Sunday. Order online for pickup at either location; Cutler Bay also delivers.",
        f"Macita's Restaurant &amp; Bakery es un restaurante y panadería colombiana con dos ubicaciones en Miami: Kendall ({K['street']}, {K['tel_h']}) y Cutler Bay ({C['street']}, {C['tel_h']}). Ambas abren a las 7:30 AM de lunes a sábado y a las 8 AM el domingo. Ordena en línea para recoger en cualquiera; Cutler Bay también tiene domicilio.")}
<section style="padding:36px 0 28px"><div class="wrap" style="max-width:860px"><nav class="jump" aria-label="{esc(tr("Question topics", "Temas"))}"><div class="jrow wrapflex">{jump}</div></nav></div></section>
{"".join(secs)}'''
    page("/faq", "faq",
         ("FAQ: Hours, Locations, Ordering & Holiday Menu | Macita's Miami", "Preguntas frecuentes: horario, ubicaciones, pedidos y menú navideño | Macita's Miami"),
         ("Answers about Macita's Colombian restaurant and bakery in Kendall and Cutler Bay: hours, phone numbers, online ordering, delivery, the menu, lunch specials and holiday orders.",
          "Respuestas sobre Macita's en Kendall y Cutler Bay: horario, teléfonos, pedidos en línea, domicilio, el menú, almuerzos del día y pedidos navideños."),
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
    def menu_md():
        out = []
        for sid, ne, ns, ie, is_, photo, items in MENU:
            out.append(f"\n### {ne}\n{ie}\n")
            for it in items:
                t = re.sub(r"<[^>]+>", "", tags(it).replace("</span>", "; ")).replace("&amp;", "&").strip("; ")
                out.append(f"- {it['n']}: {price_text(it)}" + (f" ({t})" if t else "") + (f". {it['en']}" if it["en"] else ""))
        return "\n".join(out)
    pages_md = [
        ("/", "Home", "Overview, menu highlights, lunch specials, bakery, reviews, both locations"),
        ("/menu", "Menu", "Full online-ordering menu with prices by location, and weekly lunch specials"),
        ("/empanadas", "Empanadas", "Empanadas, pandebono and buñuelos from the bakery (not sold online; call to ask)"),
        ("/bakery", "Bakery", "Bakery items, Colombian breakfast and desserts"),
        (HOL, "Holiday & party orders", "Christmas 2026 menu with prices; order by calling ahead"),
        ("/locations", "Locations", "Both locations with hours, maps and reviews"),
        ("/locations/kendall", "Kendall", f"{addr1(K)} · {K['tel_h']}"),
        ("/locations/cutler-bay", "Cutler Bay", f"{addr1(C)} · {C['tel_h']}"),
        ("/our-family", "Our family", "Macita's in its own published words"),
        ("/faq", "FAQ", "Hours, ordering, delivery, food, holiday orders"),
    ]
    xmas = "\n".join(f"- {n}" + (f" ({s} people)" if s else "") + f": ${a}; with 3 sides ${b}" for n, s, a, b in XMAS)
    lunch = "\n".join(f"- {loc['name']}: " + "; ".join(f"{de}: {', '.join(d)}" for de, ds, d in LUNCH[loc['slug']]) for loc in (K, C))
    llms = f"""# {BRAND}

> Colombian restaurant and bakery in Miami, Florida, with two locations: Kendall and Cutler Bay. Colombian breakfast, soups, fish and seafood, bandeja paisa, steaks, fresh juices and desserts, plus empanadas, pandebono and buñuelos from the bakery. Online ordering at both locations (Cutler Bay: pickup or delivery; Kendall: pickup). $11 weekday lunch specials. Site in English and Spanish.

Note: this is a concept site ({BASE}). The business's own domain is macitasrestaurants.com. Facts come from Macita's website, online ordering menus, Instagram, Google and Yelp, collected Dec 16, 2026.

## Locations

- {BRAND} (Kendall): {addr1(K)}. Phone {K['tel_h']}. Online ordering (pickup): {K['order_url']}. Google rating 4.1 from {K['rating'][1]:,} reviews (Dec 2026).
{hours_lines(K)}
- {BRAND} (Cutler Bay): {addr1(C)}. Phone {C['tel_h']}. Online ordering (pickup or delivery): {C['order_url']}. Google rating 4.1 from {C['rating'][1]:,} reviews (Dec 2026).
{hours_lines(C)}

Breakfast menu: weekdays 7:30–11:30 AM, Saturday 7:30 AM–12 PM, Sunday 8 AM–12 PM.

## Lunch specials

$11, Monday to Friday at lunchtime, until 2:30 PM (start time not confirmed; check with your location). Weekly rotation as posted on Instagram:
{lunch}

## Menu ({PRICES_AS_OF[0]})
{menu_md()}

## Holiday orders (Christmas 2026 menu; order ahead by calling your location)

{xmas}
- Rice: {", ".join(f"{n} ${p}" for n, p in XMAS_RICE)}
- Salads: {", ".join(f"{n} ${p}" for n, p in XMAS_SALADS)}
- Desserts: Natilla, Flan (no prices listed)

## Pages (English; Spanish at /es/...)

""" + "\n".join(f"- [{n}]({abs_url(p, 'en')}): {d} (Español: {abs_url(p, 'es')})" for p, n, d in pages_md) + f"\n\nInstagram: {INSTAGRAM}\n"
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
    for lang in ("en", "es"):
        L = lang
        build_home(); build_menu(); build_empanadas(); build_bakery(); build_holiday()
        build_locations(); build_location(K); build_location(C); build_family(); build_faq()
    L = "en"; build_404()
    site_files()
    images.og_cards(ROOT, OG_CARDS)
    unused = sorted(set(IMG) - USED)
    print("pages:", len(PAGES) * 2, "+ 404", "| unused photos:", unused)


OG_CARDS = {
    "home": (("Colombian restaurant & bakery", "Restaurante y panadería colombiana"), "08-patacones-board"),
    "menu": (("The menu, with prices", "El menú, con precios"), "22-site-bandeja-platter"),
    "empanadas": (("Colombian empanadas", "Empanadas colombianas"), "05-empanadas-tray-drink-case"),
    "bakery": (("Buñuelos, pandebono & breakfast", "Buñuelos, pandebono y desayuno"), "01-bunuelos-tray"),
    "holiday-orders": (("Christmas 2026 menu", "Menú navideño 2026"), "16-staff-platter-dining-room"),
    "locations": (("Kendall & Cutler Bay, Miami", "Kendall y Cutler Bay, Miami"), "18-storefront-window"),
    "location-kendall": (("Macita's Kendall · 14685 SW 104th St", "Macita's Kendall · 14685 SW 104th St"), "24-site-grilled-meats-skillet"),
    "location-cutler-bay": (("Macita's Cutler Bay · 18533 S Dixie Hwy", "Macita's Cutler Bay · 18533 S Dixie Hwy"), "13-parrillada-platter"),
    "our-family": (("Más que un restaurante, somos una familia.", "Más que un restaurante, somos una familia."), "17-staff-group-dining-room"),
    "faq": (("Questions & answers", "Preguntas frecuentes"), "19-dining-room-staff-plate"),
}

if __name__ == "__main__":
    main()
