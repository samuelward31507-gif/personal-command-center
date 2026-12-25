# Turns the bold sheets into the approved compact look, then writes them into the CRM. pro.src.css is written by hand and wins.
import re
CRM='/tmp/crm-pm/app/(agency)/crm/'
def desk(px): return 22 if px>=60 else 18 if px>=40 else 15 if px>=28 else 13 if px>=14.5 else 12
def fone(px): return 25 if px>=44 else 20 if px>=28 else 17 if px>=20 else 15 if px>=14.5 else 13
def conv(s):
    out=[];depth=0;phone=None
    for part in re.split(r'([{}])',s):
        if part=='{':
            depth+=1; out.append(part); continue
        if part=='}':
            depth-=1
            if phone is not None and depth<phone: phone=None
            out.append(part); continue
        if '@media' in part and 'max-width: 767' in part: phone=depth+1
        f=fone if phone is not None else desk; u=9 if phone is not None else 16
        def size(v):
            v=v.strip(); m=re.fullmatch(r'(-?[\d.]+)(u|px)',v)
            if m: return f(float(m[1])*(u if m[2]=='u' else 1))
            m=re.findall(r'([\d.]+)(px|u)',v)
            return f(max(float(a)*(u if b=='u' else 1) for a,b in m)) if m else None
        def fnt(m):
            z=size(m[2]); 
            if z is None: return m[0]
            w=int(m[1]); w=580 if w>=640 else 500 if w>=560 else 400
            if z>=15 and int(m[1])>=600: w=600
            lh='1.25' if z>=18 else '1.4'
            return f"font: {w} {z}px/{lh} "
        part=re.sub(r'font: (\d{3}) ((?:max|min|clamp)\([^;]*?\)|[\d.]+(?:u|px))(?:/[\d.]+)? (?=var\(--)',fnt,part)
        def fs(m):
            z=size(m[1]); return m[0] if z is None else f"font-size: {z}px"
        part=re.sub(r'font-size: ((?:max|min|clamp)\((?:[^()]|\([^()]*\))*\)|[\d.]+(?:u|px))',fs,part)
        part=part.replace('font-stretch: 75%','font-stretch: 100%')
        part=re.sub(r'line-height: (?:0?\.\d+|1|1\.0\d*)(?=[; !])','line-height: 1.3',part)
        part=re.sub(r'letter-spacing: -\.0(?:2\d?|1\d)em','letter-spacing: -.008em',part)
        part=part.replace('100dvh','var(--vh)')
        if phone is None:
            part=re.sub(r'(min-height|height): 4[048]px',r'\1: 28px',part); part=re.sub(r'(min-height): 5\d px',r'\1: 32px',part)
        out.append(part)
    return ''.join(out)
def units(s): return re.sub(r'(?<![\w#.-])(-?)(\d*\.?\d+)u(?![\w-])',lambda m:f"calc({m[1]}{m[2]} * var(--u))",s)

# Dec 24, the finish-line pass: four dark layers, four inks, three meanings, hairlines, three weights. Every sheet goes through here, so no page can drift.
MEAN={'#6aa5ff':'#5e8bff','#93a9de':'#5e8bff','#c9d5f3':'#a9c0ff','#dce9ff':'#a9c0ff','#4fb87f':'#6fb78e','#7cc09a':'#6fb78e','#f08a84':'#e5534b','#ee7670':'#e5534b','#45b0b5':'#a1a1aa'}
def craft(s):
    def hx(role):
        def f(m):
            h=m[0].lower()
            if h in MEAN: return MEAN[h]
            v=h[1:]; v=''.join(c*2 for c in v) if len(v)==3 else v
            r,g,b=(int(v[i:i+2],16) for i in (0,2,4)); t=max(r,g,b)
            if t-min(r,g,b)>14: return h
            if role=='bg': return '#09090b' if t<=0x0b else '#111114' if t<=0x14 else '#16161a' if t<=0x1b else '#1c1c22' if t<=0x2b else '#26262d' if t<=0x3c else '#f4f4f5' if 0xe0<=t<0xff else h
            if role=='line': return 'rgb(255 255 255 / .06)' if t<=0x30 and t>4 else 'rgb(255 255 255 / .12)' if 0x30<t<=0x48 else '#09090b' if t<=4 else h
            return '#09090b' if t<=0x22 else '#71717a' if t<=0x6f else '#8b8b94' if t<=0x94 else '#a1a1aa' if t<=0xbf else '#f4f4f5' if t<0xff else h
        return f
    H=re.compile(r'#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])')
    def decl(m):
        p,v=m[1],m[2]; q=p.lower()
        if 'url(' in v: return m[0]
        role='line' if q.startswith(('border','box-shadow','outline','--ln','--k-line')) else 'bg' if q.startswith(('background','--b','--l0','--l1','--l2','--l3','--k-bg','--k-card','--k-side','--k-wash','--k-panel','--k-hover','--k-sel')) and not q.startswith('--blue') else 'ink'
        return p+':'+H.sub(hx(role),v)
    s=re.sub(r'(?<![\w#.-])(--?[\w-]+|[a-z][a-z-]*)\s*:(?!:)([^;{}]*)',lambda m:decl(m) if '#' in m[2] else m[0],s)
    w=lambda n:'400' if n<=460 else '500' if n<=565 else '600'
    s=re.sub(r'(font: )(\d{3})(?= )',lambda m:m[1]+w(int(m[2])),s); return re.sub(r'(font-weight: ?)(\d{3})',lambda m:m[1]+w(int(m[2])),s)
for n in ('stage','system'): open(CRM+n+'.css','w').write(craft(units(conv(open(f'/tmp/pro/{n}.src.css').read()))))
open(CRM+'pro.css','w').write(craft(open('/tmp/pro/pro.src.css').read()))
