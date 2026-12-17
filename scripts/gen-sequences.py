import re,json
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=ROOT+'/docs/sequences-handoff/source-html/'
def parts(fn):
  s=open(SRC+fn).read()
  css=s[s.index('<style>')+7:s.index('</style>')]
  m=s.index('<div class="main">');fn_i=s.index('<div class="fn">',m)
  body=s[m:fn_i]+'</div>'  # close .main
  js=s[s.rindex('<script>')+8:s.rindex('</script>')]
  return css,body,js
def scope(css):
  out=[];
  # split top-level, handle @media blocks
  i=0;n=len(css)
  def pre(sel):
    sels=[]
    for x in sel.split(','):
      x=x.strip()
      if not x: continue
      if x in(':root','html','body'): sels.append('.seqx');continue
      if x.startswith('html') or x.startswith('body'): sels.append('.seqx');continue
      if x=='*': sels.append('.seqx *');continue
      sels.append('.seqx '+x)
    return ','.join(dict.fromkeys(sels))
  def walk(t):
    r='';i=0
    while i<len(t):
      j=t.find('{',i)
      if j<0: r+=t[i:];break
      head=t[i:j].strip()
      if head.startswith('@media') or head.startswith('@supports'):
        d=1;k=j+1
        while d: 
          if t[k]=='{':d+=1
          elif t[k]=='}':d-=1
          k+=1
        r+=head+'{'+walk(t[j+1:k-1])+'}';i=k;continue
      if head.startswith('@'):
        k=t.find('}',j);r+=t[i:k+1];i=k+1;continue
      k=t.find('}',j)
      r+=pre(head)+'{'+t[j+1:k]+'}\n';i=k+1
    return r
  return walk(re.sub(r'/\*.*?\*/','',css,flags=re.S))
def bind(b):
  R=lambda a,c:(b.replace(a,c,1) if a in b else (_ for _ in ()).throw(Exception('missing: '+a[:60])))
  b=re.sub(r'<span class="ex">Example data</span>','',b)
  b=R('<div class="seg"><span>7 days</span><span class="on">30 days</span><span>90 days</span></div>','<div class="seg"><span data-days="7" class="{{d7}}">7 days</span><span data-days="30" class="{{d30}}">30 days</span><span data-days="90" class="{{d90}}">90 days</span></div>')
  b=b.replace('<span class="btn pri">','<span class="btn pri" data-href="/crm/email" role="link" tabindex="0">',1)
  b=R('<b>Kill switch</b> all loops on <span class="sw"></span><span class="lk">Stop all</span>','<b>Kill switch</b> {{killtxt}} <span class="sw {{swoff}}" data-act="kill" role="switch" aria-checked="{{killon}}" tabindex="0"></span><span class="lk" data-act="kill">{{killbtn}}</span>')
  stats=[('767','+9% vs prior 30 days','prospects · 3 bounces','sent'),('6','+2 vs prior 30 days','distinct prospects','rep'),('3','same as before','asked for a free consultation','int'),('2','+1 vs prior 30 days','15-minute free consultation','book'),('1','1 won · 0 lost','signed','won')]
  for v,d,c,k in stats:
    b=R(f'<div class="stn num">{v}</div><div class="dl num">{d}</div><div class="stc">{c}</div>',f'<div class="stn num">{{{{{k}}}}}</div><div class="dl num">{{{{{k}_d}}}}</div><div class="stc">{{{{{k}_c}}}}</div>')
  for k,p in enumerate(['1%','50%','67%','50%']):
    b=R(f'<div class="cn"><i></i><span class="num">{p}</span></div>',f'<div class="cn"><i></i><span class="num">{{{{cv{k}}}}}</span></div>')
  b=b.replace('· kill switch, all loops on</div>','· {{killshort}}</div>')
  b=re.sub(r'<div class="sbx" id="(\w+)"><span class="sd (ok)?\s*"></span>',lambda m:f'<div class="sbx" id="{m.group(1)}"><span class="sd {{{{sd_{m.group(1)}}}}}"></span>',b)
  b=re.sub(r'<span class="lt">Loop (\d)</span>Sends on its own( <em>[^<]*</em>)?',lambda m:f'<span class="lt">Loop {m.group(1)}</span>Sends on its own <em>{{{{loop{m.group(1)}}}}}</em>',b)
  b=R('<span>emails sent</span><span>767</span>','<span>emails sent</span><span>{{sent}}</span>')
  b=R('<span>replies</span><span>6</span>','<span>replies</span><span>{{rep}}</span>')
  b=R('<span class="ok">9 of 9</span>','<span class="{{loopscls}}">{{loopson}}</span>')
  b=R('<span>ready · all on</span>','<span>{{killterm}}</span>')
  b=R('<span class="ex2">see log</span>','<span class="ex2" data-href="/crm/sequences/sent" role="link" tabindex="0">see log</span>')
  b=R('running (767 sent and 6 replies show it)','running ({{sent}} sent and {{rep}} replies show it)')
  b=R('<div class="ks"><span class="sw"></span>','<div class="ks"><span class="sw {{swoff}}" data-act="kill" role="switch" aria-checked="{{killon}}" tabindex="0"></span>')
  b=R('Loops start on.</span>','Loops start on.{{killnote}}</span>')
  return b
def js_fn(js):
  js=js.strip()
  js=re.sub(r'^\(function\(\)\{','',js);js=re.sub(r'\}\)\(\);?$','',js.strip())
  js=js.replace("document.getElementById('wf')","root.querySelector('#wf')").replace("document.getElementById('ov')","root.querySelector('#ov')")
  js=js.replace("const $=id=>document.getElementById(id);","const $=id=>root.querySelector('#'+id);")
  js=js.replace("document.querySelectorAll('.icc')","root.querySelectorAll('.icc')")
  assert 'document.' not in js, re.findall(r'document\.\w+',js)
  return js
dc,db,dj=parts('desktop-light.html');pc,pb,pj=parts('portrait-light.html')
# portrait css differences: scope portrait under .seqx.pt
css=scope(dc)+'\n/* narrow */\n'+scope(pc).replace('.seqx ','.seqx.pt ').replace('.seqx{','.seqx.pt{').replace('.seqx,','.seqx.pt,')
css+='''
.seqx{background:#fff;color:var(--ink);font:500 14px/20px var(--ff);letter-spacing:-.16px;-webkit-font-smoothing:antialiased;min-height:100%}
.seqx .main{padding:20px 24px 28px;max-width:1240px;margin:0 auto}
.seqx.pt .main{max-width:none}
.seqx .sw{cursor:pointer}.seqx .lk,.seqx [data-href],.seqx [data-days]{cursor:pointer}
.seqx .sw.off{background:#d4d5d8!important}.seqx .sw.off:after{left:2px!important;right:auto!important}
.seqx .soo em{font-style:normal;color:var(--g2)}
.seqx .sw:focus-visible,.seqx [data-href]:focus-visible{outline:2px solid #266df0;outline-offset:2px}
'''
out='/* Generated from docs/sequences-handoff source-html by scripts/gen-sequences.py. Approved design, Dec 10 2026. */\n'
out+='export const SEQ_CSS = '+json.dumps(css)+';\n'
out+='export const SEQ_DESKTOP = '+json.dumps(bind(db))+';\n'
out+='export const SEQ_PORTRAIT = '+json.dumps(bind(pb))+';\n'
out+='export const DRAW_DESKTOP = '+json.dumps(js_fn(dj))+';\n'
out+='export const DRAW_PORTRAIT = '+json.dumps(js_fn(pj))+';\n'
open(ROOT+'/app/(agency)/crm/sequences/poster.ts','w').write(out)
import collections
for name,b in [('d',bind(db)),('p',bind(pb))]:
  print(name,sorted(set(re.findall(r'\{\{(\w+)\}\}',b))))
