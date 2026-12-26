exec(open('/tmp/rv/flow2.py').read().split("with sync_playwright")[0])
days=[0,0,350,0,0,0,149,500,0,0,0,0,350,0,0,149,1000,0,0,0,0,843,149,895]
assert sum(days)==4385
bars=''.join(f'<i class="{"t" if i==23 else "z" if not d else ""}" style="height:{max(2,d/10):.0f}%"></i>' for i,d in enumerate(days))+''.join('<i class="f"></i>' for _ in range(7))
pays=[('Sample Detailing','$500','11:48 AM','we-shine'),('Sample Shirt Shop','$395','9:32 AM','mom-made-nv')]
P=''.join(f'<li><img src="/crm/mockups/{c}.jpg"><b>{n}</b><time>{t}</time><em>{a}</em></li>' for n,a,t,c in pays)
CSS='''.mm{display:flex;flex-direction:column;height:calc(100dvh - 54px);grid-row:2/-1;min-height:0;padding:0 28px 26px;font:400 15px/22px var(--mona)}
.mm h1,.mm .n{font-family:var(--mona)!important;font-weight:600!important;font-stretch:114%!important;letter-spacing:-.055em;color:#fff;margin:0;font-feature-settings:"zero" 0}
.mm .k{color:#9a9a9a;font-size:17px;margin:20px 0 0}.mm h1{font-size:min(35.2vw,65vh)!important;line-height:.8!important;margin:auto 0 auto -.045em!important;white-space:nowrap}
.mm .b{display:grid;grid-template-columns:1.15fr 1.7fr .8fr;gap:56px;align-items:end}.mm .n{font-size:clamp(34px,3.7vw,72px);line-height:1;letter-spacing:-.04em}.mm .b p{margin:0 0 9px;color:#9a9a9a}
.mm ul{list-style:none;margin:0;padding:0}.mm li{display:flex;align-items:center;gap:12px;height:46px;white-space:nowrap}.mm li+li{border-top:1px solid #1f1f1f}.mm li img{width:44px;height:28px;object-fit:cover;object-position:0 0;border-radius:3px}.mm li b{font-weight:500;color:#fff;overflow:hidden;text-overflow:ellipsis}.mm li time{color:#7a7a7a}.mm li em{font-style:normal;color:#fff;margin-left:auto;font-weight:560}
.mm .d{display:flex;align-items:flex-end;gap:32px}.mm .d>div:first-child{flex:none}.mm .c{flex:1;height:92px;display:flex;align-items:flex-end;gap:4px}.mm .c i{flex:1;background:#5a5a5a;min-height:2px}.mm .c .z{background:#2c2c2c}.mm .c .f{background:#191919;height:2px}.mm .c .t{background:#fff}
@media(max-width:767px){.mm{height:auto;min-height:calc(100dvh - 54px - 58px);padding:0 16px 18px}.mm .k{font-size:16px;margin-top:18px}.mm h1{font-size:36.500vw!important;margin:34px 0 34px -.045em!important}.mm .b{display:flex;flex-direction:column;align-items:stretch;gap:26px;margin-top:auto}.mm .d{flex-direction:column;align-items:stretch;gap:14px}.mm .c{flex:none;height:96px;gap:3px}.mm .n{font-size:42px}.mm li{height:50px;font-size:16px}.mm .b p{font-size:15px;margin-bottom:6px}}'''
H=f'''<div class="mm"><p class="k">Paid today</p><h1>$895</h1><div class="b"><ul>{P}</ul><div class="d"><div><p>December so far</p><div class="n">$4,385</div></div><div class="c">{bars}</div></div><div><p>Comes in every month</p><div class="n">$447</div></div></div></div>'''
with sync_playwright() as p:
    b=p.chromium.launch()
    for W,HH,D,ph,o in ((1920,1080,2,0,'desktop'),(390,844,3,1,'phone')):
        g=b.new_context(viewport={'width':W,'height':HH},device_scale_factor=D,is_mobile=bool(ph),has_touch=bool(ph)).new_page();g.goto(B+'hq');g.wait_for_selector('.hq-line b');g.wait_for_timeout(3500)
        g.evaluate("([h,c])=>{const s=document.createElement('style');s.textContent=c;document.head.append(s);const q=document.querySelector('.hq');[...q.children].forEach(e=>{if(!e.classList.contains('hq-nav'))e.style.display='none'});q.insertAdjacentHTML('beforeend',h)}",[H,CSS]);g.wait_for_timeout(900)
        print(o,g.evaluate("[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight,document.querySelector('.mm h1').scrollWidth-document.querySelector('.mm h1').clientWidth]"))
        g.screenshot(path=f'/home/claude/CRM-paid-today-{o}.png')
