"""Puts one backdrop option (and, on phones, the tightened layout) over the built pages in the browser and takes the pictures. Changes no site file.
   shoot.py WALLS OUT COMPACT.json IV_DIR   needs the built site on :8114"""
import sys, json, base64
from pathlib import Path
from playwright.sync_api import sync_playwright
W, O, CJ, IV = sys.argv[1:5]; only = sys.argv[5:]; here = Path(__file__).parent; TIGHT = (here / 'tight.css').read_text(); X = json.loads(Path(CJ).read_text())
PG = {'home': '/', 'online': '/online-presence', 'marketing': '/marketing', 'sales': '/sales', 'operations': '/operations'}; HERO = {'online': 'presence', 'marketing': 'leads', 'sales': 'pipeline', 'operations': 'ops'}
b64 = lambda f: 'data:image/jpeg;base64,' + base64.b64encode(Path(f).read_bytes()).decode()
FILL = """([X,k])=>{const put=(cc,n)=>{if(!cc||!X[n])return;const c=cc.querySelector('.cc-c');c.className='cc-c x';c.innerHTML=X[n];cc.classList.remove('pk')};
 if(k==='home'){for(const n of ['today','website','calls','follow','reviews','social'])put(document.querySelector('#v-'+n+' .cc'),n);const s=[...document.querySelectorAll('.m-r .cc')];['presence','leads','chase','billing','siteD'].forEach((n,i)=>put(s[i],n))}
 else put(document.querySelector('.m-h .cc'),k)}"""
def wall(g, k, f, home_tabs=None):
    css = f".pgm .m-h .wp{{background-image:url({b64(f)})!important;background-position:50% 0!important}}.pgm .wp-h .ti{{display:none}}.pgm .wp::after{{box-shadow:inset 0 0 0 1px rgb(255 255 255/.16),inset 0 1px 0 rgb(255 255 255/.4)!important}}"
    if k.startswith('s'): css += ".pgm .h-lb{color:#3a3f47!important}.pgm .h-tabs{background:rgb(14 14 16/.86)!important}"
    g.add_style_tag(content=css)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--force-color-profile=srgb'])
    for dev, w, h, s in (('d', 1440, 900, 1.5), ('m', 390, 844, 3)):
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=s, is_mobile=dev == 'm', has_touch=dev == 'm', reduced_motion='reduce'); sfx = '-phone' if dev == 'm' else ''
        def open_(u):
            g = c.new_page(); g.goto('http://localhost:8114' + u); g.evaluate('document.fonts.ready'); dev == 'm' and g.add_style_tag(content=TIGHT); g.wait_for_timeout(500); return g
        def fill(g, k): dev == 'm' and g.evaluate(FILL, [X, k])
        for o in 'ABCD':
            if only and o not in only: continue
            for k, u in PG.items():
                g = open_(u); fill(g, HERO.get(k, k)); wall(g, k, f'{W}/{o}-{k}{sfx}.jpg'); g.wait_for_timeout(500); g.screenshot(path=f'{O}/{o}-{k}-{dev}.jpg', type='jpeg', quality=93); g.close()
        for o in '1234':
            if only and 's' + o not in only: continue
            g = open_('/sites/'); wall(g, 's', f'{W}/s{o}{sfx}.jpg')
            for i, n in enumerate(('petrified-giants', 'little-italy', 'rueda')):
                if dev == 'm': g.evaluate("([i,u])=>{const v=document.querySelectorAll('.wp-h .iv')[i];v.querySelectorAll('video,source').forEach(x=>x.remove());v.querySelector('img').removeAttribute('srcset');v.querySelector('img').src=u}", [i, b64(f'{IV}/iv-{n}.jpg')])
                g.locator('.wp-h [role=tab]').nth(i).click(); g.mouse.move(2, 2); g.evaluate('document.activeElement.blur()'); g.wait_for_timeout(500); g.screenshot(path=f'{O}/s{o}-{i}-{dev}.jpg', type='jpeg', quality=93)
            g.close()
    b.close()
