import json,os,subprocess,sys,time,html
subprocess.Popen('setsid nohup node /tmp/serve.js >/tmp/rv/serve.log 2>&1 &',shell=True);time.sleep(1.2)
from playwright.sync_api import sync_playwright
S=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/scripts.json'));OUT='/home/claude/boards/video-drafts/';W='/tmp/hm/vd/';os.makedirs(W,exist_ok=True)
FF='/usr/local/bin/ffmpeg';DUR=5.2
def page(k,v,i):
    big,vo=v['scenes'][i];n=len(v['scenes'])
    ticks=''.join(f'<i class="{"on" if j<=i else ""}"></i>' for j in range(n))
    return f'''<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:"Roboto Slab";src:url(/assets/fonts/RobotoSlab-latin.woff2);font-weight:100 900}}
@font-face{{font-family:Inter;src:url(/assets/fonts/InterVariable-latin.woff2);font-weight:100 900}}
*{{margin:0;box-sizing:border-box}}body{{width:1920px;height:1080px;overflow:hidden;background:#09090b url(/backdrops/{v['bd']}-{(i%5)+1}.webp) center/cover;font-family:Inter,sans-serif;color:#fff}}
.c{{position:absolute;left:150px;right:150px;bottom:0;top:170px;border-radius:34px 34px 0 0;background:rgb(9 9 11/.84);backdrop-filter:blur(40px) saturate(1.3);box-shadow:inset 0 0 0 1.5px rgb(255 255 255/.1),0 40px 120px rgb(0 0 0/.5);padding:92px 110px;display:flex;flex-direction:column}}
.t{{display:flex;justify-content:space-between;font-size:26px;color:#a1a1aa}}
h1{{margin-top:auto;font:300 104px/1.04 "Roboto Slab",serif;letter-spacing:-.03em;text-wrap:balance;max-width:1400px}}
p{{margin-top:44px;font-size:40px;line-height:1.38;color:#c4c4cc;max-width:1300px;text-wrap:pretty}}
.k{{display:flex;gap:10px;margin-top:72px}}.k i{{height:4px;flex:1;border-radius:2px;background:rgb(255 255 255/.16)}}.k i.on{{background:#fff}}
</style><div class=c><div class=t><span>Cinder &nbsp;/&nbsp; {html.escape(v['title'])}</span><span>Draft</span></div><h1>{html.escape(big)}</h1><p>{html.escape(vo)}</p><div class=k>{ticks}</div></div>'''
keys=sys.argv[1:] or list(S)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1920,'height':1080})
    for k in keys:
        v=S[k];parts=[]
        for i in range(len(v['scenes'])):
            open('/tmp/wt-blk/site/_vd.html','w').write(page(k,v,i))
            pg.goto('http://127.0.0.1:8114/_vd.html');pg.wait_for_timeout(350)
            fits=pg.evaluate("document.querySelector('.c').scrollHeight<=document.querySelector('.c').clientHeight+1")
            if not fits: print('OVERFLOW',k,i)
            jp=f'{W}{k}-{i}.jpg';pg.screenshot(path=jp,type='jpeg',quality=92)
            tmp=f'{W}{k}-{i}.part.mp4';mp=f'{W}{k}-{i}.mp4'
            r=subprocess.run([FF,'-y','-loglevel','error','-framerate','30','-i',jp,'-vf',f'format=yuv420p,loop=-1:1,trim=duration={DUR},fade=t=in:st=0:d=0.35,fade=t=out:st={DUR-0.35}:d=0.35','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p',tmp])
            if r.returncode: sys.exit('ffmpeg failed '+k)
            os.rename(tmp,mp);parts.append(mp)
        open(f'{W}{k}.txt','w').write(''.join(f"file '{x}'\n" for x in parts))
        tmp=f'{OUT}{k}.part.mp4'
        if subprocess.run([FF,'-y','-loglevel','error','-f','concat','-safe','0','-i',f'{W}{k}.txt','-c','copy',tmp]).returncode: sys.exit('concat failed')
        os.rename(tmp,f'{OUT}cinder-video-draft-{k}.mp4');print(k,len(parts)*DUR,'s')
    b.close()
os.remove('/tmp/wt-blk/site/_vd.html')
