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
for n in ('stage','system'): open(CRM+n+'.css','w').write(units(conv(open(f'/tmp/pro/{n}.src.css').read())))
open(CRM+'pro.css','w').write(open('/tmp/pro/pro.src.css').read())
