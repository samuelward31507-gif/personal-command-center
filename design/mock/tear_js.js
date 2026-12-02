
{
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== torn-paper shader on the real sky photo ===== */
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;
uniform sampler2D sky; uniform vec2 res,img; uniform float t,open,mode,split; uniform vec4 tears[18]; uniform vec3 cur; uniform vec2 ptr;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
float smax(float a,float b,float k){float q=clamp(.5+.5*(b-a)/k,0.,1.);return mix(a,b,q)+k*q*(1.-q);}
void main(){
  vec2 uv=gl_FragCoord.xy/res; uv.y=1.-uv.y;
  vec2 p=(gl_FragCoord.xy-.5*res)/res.y; p.y=-p.y; float asp=res.x/res.y;
  float f=-1.;
  if(mode<.5){ float w=clamp((asp-.5)/.6,0.,1.); vec2 q=p-vec2(.22*clamp(asp-1.1,0.,1.),-.02-.1*(1.-w)); q.x/=mix(1.,1.7,clamp((asp-.5),0.,1.)); float r=.4*open*mix(.72,1.,clamp(asp-.5,0.,1.))*(1.+.12*(fb(q*2.4+3.)-.5)*2.); f=r-length(q); }
  else if(mode<1.5){ float x=(split-.5)*asp+.17*(fb(vec2(p.y*2.4,9.))-.5)*2.+p.y*.1; f=p.x-x; }
  if(mode<1.5){
    for(int i=0;i<18;i++){vec4 tr=tears[i]; if(tr.z<=0.)continue; float g=smoothstep(0.,.07,tr.w)*(1.-smoothstep(.25,1.,tr.w)); f=smax(f,tr.z*g-length(p-tr.xy),.045);}
    if(cur.z>0.) f=smax(f,.075-length(p-cur.xy),.045);
    f+=.05*(n(p*13.)-.5)+.022*(n(p*42.)-.5)+.006*(n(p*120.)-.5);
  }
  float ra=res.x/res.y, ri=img.x/img.y; vec2 s=ra>ri?vec2(1.,ri/ra):vec2(ra/ri,1.);
  vec2 su=(uv-.5)*s/1.1+.5; su.x+=.022*sin(t*6.2832/90.); su+=.006*(vec2(fb(uv*3.+t*.05),fb(uv*3.+7.-t*.05))-.5); su+=ptr*.012;
  vec3 skyc=texture2D(sky,su).rgb;
  float gr=(h(gl_FragCoord.xy+fract(t*7.)*113.)-.5)*.02;
  if(f>0.){ float sh=1.-smoothstep(0.,.07,f); gl_FragColor=vec4(.02,.06,.16,.5*sh*sh); return; }
  float d=-f, core=.007+.016*n(p*22.+3.);
  if(d<core&&mode<1.5){ float fib=.95+.05*n(p*300.)+.02*(n(p*80.)-.5); gl_FragColor=vec4(vec3(.984,.98,.965)*fib*mix(.9,1.,smoothstep(0.,core*.6,d))+gr,1.); return; }
  float lip=mode>1.5?1.:1.-.13*(1.-smoothstep(core,core+.05,d)); float hi=mode>1.5?0.:.07*(1.-smoothstep(core,core+.006,d));
  gl_FragColor=vec4(skyc*lip+hi+gr,1.);
}`;
const skyImg=new Image(); skyImg.src='/assets/tear/sky.webp'; const skyReady=new Promise(r=>{ if(skyImg.complete&&skyImg.naturalWidth) r(); else { skyImg.onload=r; skyImg.onerror=r; } });
function tear(canvas,o){
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false});
  if(!gl){ canvas.style.display='none'; return; }
  const mk=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);return s;};
  const pr=gl.createProgram(); gl.attachShader(pr,mk(gl.VERTEX_SHADER,VS)); gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){ canvas.style.display='none'; return; }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const al=gl.getAttribLocation(pr,'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  const U=k=>gl.getUniformLocation(pr,k);
  const tears=[]; let cur=null,last=null,ptr=[0,0],sp=[0,0],vis=false,run=false,ready=false,t0=performance.now(),tOpen=0,lastMove=0,ghost=0;
  const size=()=>{const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio,1.5);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);gl.viewport(0,0,canvas.width,canvas.height);};
  size(); addEventListener('resize',size);
  const add=(x,y,r,l)=>{tears.push({x,y,r,b:performance.now(),l}); if(tears.length>18) tears.shift();};
  const toP=e=>{const r=canvas.getBoundingClientRect();return[(e.clientX-r.left-r.width/2)/r.height,(e.clientY-r.top-r.height/2)/r.height];};
  if(o.mode<1.5){
    canvas.addEventListener('pointermove',e=>{const p=toP(e);cur=p;lastMove=performance.now();const r=canvas.getBoundingClientRect();ptr=[(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5];o.onMove&&o.onMove();
      if(!last||Math.hypot(p[0]-last[0],p[1]-last[1])>.055){add(p[0],p[1],.085+Math.random()*.03,o.life);last=p;}});
    canvas.addEventListener('pointerleave',()=>{cur=null;});
    canvas.addEventListener('pointerdown',e=>{const p=toP(e);add(p[0],p[1],.17,4.2);lastMove=performance.now();});
  } else { o.host.addEventListener('pointermove',e=>{const r=o.host.getBoundingClientRect();ptr=[(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5];}); }
  skyReady.then(()=>{ const tx=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tx); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,skyImg);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.uniform2f(U('img'),skyImg.naturalWidth||16,skyImg.naturalHeight||9); ready=true; tOpen=o.lazy?1e15:performance.now()+350; if(o.onOpen) setTimeout(o.onOpen,1200); if(vis&&!run){run=true;requestAnimationFrame(frame);} });
  new IntersectionObserver(es=>{vis=es[0].isIntersecting; if(vis&&o.lazy&&tOpen>1e14&&ready) tOpen=performance.now()+250; if(vis&&ready&&!run){run=true;requestAnimationFrame(frame);}}).observe(canvas);
  const ease=x=>{x=Math.min(Math.max(x,0),1);return 1-Math.pow(1-x,4)+Math.sin(x*Math.PI)*.05;};
  function frame(now){
    if(!vis){run=false;return;}
    const T=(now-t0)/1000, k=RM?1:ease((now-tOpen)/o.dur), asp=canvas.width/canvas.height;
    if(!RM&&o.mode<1.5&&now-lastMove>2400&&now-tOpen>1800){ ghost+=1/60; const gx=Math.sin(ghost*.5)*asp*.38, gy=Math.sin(ghost*.83+1.3)*.27;
      if(!last||Math.hypot(gx-last[0],gy-last[1])>.08){add(gx,gy,.07+Math.random()*.03,o.life);last=[gx,gy];} }
    sp[0]+=(ptr[0]-sp[0])*.05; sp[1]+=(ptr[1]-sp[1])*.05;
    let sg=0; if(o.grow){ const r=canvas.getBoundingClientRect(); sg=Math.min(Math.max(-r.top/r.height,0),1); }
    gl.uniform2f(U('res'),canvas.width,canvas.height); gl.uniform1f(U('t'),T); gl.uniform1f(U('mode'),o.mode);
    gl.uniform1f(U('open'),k*(1.+sg*1.7)); gl.uniform1f(U('split'),1.25-.8*k);
    const arr=new Float32Array(72); let i=0; for(const tr of tears){const a=(now-tr.b)/1000/tr.l; if(a<1) arr.set([tr.x,tr.y,tr.r,a],(i++)*4);} gl.uniform4fv(U('tears[0]'),arr);
    gl.uniform3f(U('cur'),cur?cur[0]:0,cur?cur[1]:0,cur?1:0); gl.uniform2f(U('ptr'),sp[0],sp[1]);
    gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES,0,3);
    if(RM){run=false;return;} requestAnimationFrame(frame);
  }
}
const hint=document.getElementById('hint'); let hid=false;
tear(document.getElementById('c1'),{mode:0,grow:true,onOpen(){document.getElementById('hero').classList.add('tq-open')},life:2.8,dur:1500,onMove(){if(!hid){hid=true;hint.style.opacity=0;}}});
tear(document.getElementById('c2'),{mode:1,life:3.6,dur:2200,lazy:true});
tear(document.getElementById('sky2'),{mode:2,life:1,dur:1,host:document.getElementById('card')});

/* ===== scroll motion ===== */
const win=document.getElementById('win'), hl=document.getElementById('hl');
addEventListener('scroll',()=>{ if(RM) return; const y=Math.min(scrollY,1000); win.style.transform=`translateY(${y*.12}px) scale(${1+y*.00014})`; hl.style.transform=`translateY(${-y*.22}px)`; hl.style.opacity=Math.max(0,1-y/520); },{passive:true});

const prop=document.getElementById('prop'), heroEl=document.getElementById('hero');
heroEl.addEventListener('pointermove',e=>{ if(RM||!heroEl.classList.contains('tq-open')) return; const r=heroEl.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5; prop.style.transition='transform .4s ease-out'; prop.style.transform=`translate(${x*18}px,${y*14}px) rotate(${-6+x*3}deg)`; });
/* ===== hero feed ===== */
/* ===== trades strip ===== */
const TR=[['Fence','<path d="M3 17V6l2-2 2 2v11M10 17V6l2-2 2 2v11M17 17V6M3 9h14M3 14h14"/>'],['Roofing','<path d="M2 11l8-7 8 7M5 9v8h10V9"/>'],['HVAC','<circle cx="10" cy="10" r="7"/><path d="M10 3v14M3 10h14"/>'],['Plumbing','<path d="M5 3v6a5 5 0 0010 0V3M10 14v4"/>'],['Landscaping','<path d="M10 17V9M10 9C10 5 6 4 4 4c0 3 2 5 6 5zM10 11c0-3 3-5 6-5 0 3-2 5-6 5"/>'],['Concrete','<rect x="3" y="11" width="14" height="6"/><path d="M5 11l3-5h4l3 5"/>'],['Painting','<rect x="3" y="3" width="11" height="6" rx="1"/><path d="M14 6h3v5h-7v6"/>'],['Detailing','<path d="M3 13l2-5h10l2 5v3H3zM6 16v2M14 16v2"/>'],['Generators','<rect x="3" y="6" width="14" height="10" rx="1"/><path d="M10 8l-2 4h4l-2 4"/>']];
const set=TR.map(([n,p])=>`<div class="tq-cell"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${p}</svg>${n}</div>`).join(''); document.getElementById('track').innerHTML=set+set+set;

/* ===== one day in the app ===== */
const ic=p=>`<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const V={
 bars:(d,hiK,g,l)=>`<div class="tq-bars">${d.map((x,k)=>`<i class="${k===hiK?'tq-hi':''}" data-h="${x}"></i>`).join('')}<div class="tq-guide" style="bottom:${g}%"><em>${l}</em></div></div><div class="tq-days">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>`<span>${x}</span>`).join('')}</div>`,
 rows:r=>r.map(x=>`<div class="tq-row"><b>${x[0]}</b><span>${x[1]}</span><em class="chip ${x[2]}">${x[3]}</em></div>`).join(''),
};
const F=[
 ['Every lead gets an answer in seconds.','Calls, texts, forms and lead sites. Day or night, the reply goes out from your number.','Leads answered, tonight',
  [['Missed calls','<path d="M4 4h4l2 4-2 1a9 9 0 004 4l1-2 4 2v4a1 1 0 01-1 1A14 14 0 013 5a1 1 0 011-1z"/>'],['Web forms','<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M6 8h8M6 12h5"/>'],['Lead sites','<circle cx="10" cy="10" r="7"/><path d="M3 10h14M10 3a11 11 0 010 14"/>'],['After hours','<path d="M15 12A6 6 0 018 5a6 6 0 107 7z"/>']],
  ()=>`<div class="tq-ap">${[['7:42 PM','Missed call, new number','Texted back in 9 seconds. Booked Wed 2 PM'],['8:15 PM','Website form','Replied in 6 seconds. Asked for photos'],['9:03 PM','Facebook lead','Replied in 8 seconds. Picking a time']].map(r=>`<div class="tq-r"><span class="tq-tm">${r[0].replace(' PM','')}</span><div><b>${r[1]}</b><span>${r[2]}</span></div><span class="tq-ok">&check;</span></div>`).join('')}<div class="tq-tot"><span class="tq-lab" style="margin:0">Waiting on you</span><b>0</b></div></div>`,'/answering'],
 ['Estimates land on your calendar.','Leads pick from times you&rsquo;re actually free. You just show up.','This week',
  [['Booking','<rect x="3" y="4" width="14" height="13" rx="1.5"/><path d="M3 8h14M7 2v4M13 2v4"/>'],['Reminders','<path d="M10 3a5 5 0 015 5v3l2 3H3l2-3V8a5 5 0 015-5zM8 17h4"/>'],['Reschedules','<path d="M4 10a6 6 0 0110-4l2 2M16 10a6 6 0 01-10 4l-2-2"/>'],['Confirmations','<path d="M4 10.5l4 4 8-9"/>']],
  ()=>`<div class="tq-ap"><div class="tq-cal">${[['MON',['j|Job 8:00','','j|Job 1:00']],['TUE',['e|Estimate 9:00','j|Job 11:00','']],['WED',['j|Job 8:00','','']],['THU',['j|Job 8:00','','n|Estimate 2:00 new']],['FRI',['e|Estimate 8:00 Dana Ruiz','j|Job 10:00','']]].map(([d,c])=>`<div><b>${d}</b>${c.map(x=>{const[k,t]=x.split('|');return `<u class="${k?'tq-'+k:''}">${t||''}</u>`}).join('')}</div>`).join('')}</div><p class="tq-lab" style="margin:12px 0 0;text-transform:none">Reminder sent the day before. Confirmed.</p></div>`,'/booking'],
 ['Every quote gets chased.','Day 2, day 5, day 10, then monthly. It stops the moment they answer.','Open quotes',
  [['Day 2, 5, 10','<path d="M4 4h12v9H8l-4 3z"/>'],['Opened alerts','<path d="M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6z"/><circle cx="10" cy="10" r="2.5"/>'],['Price questions','<circle cx="10" cy="10" r="7"/><path d="M8 8a2 2 0 113 2c-1 .5-1 1-1 2M10 14h.01"/>'],['Wins','<path d="M6 3h8v4a4 4 0 01-8 0zM10 11v4M7 17h6"/>']],
  ()=>`<div class="tq-ap">${[['LO','Lena Ortiz','Opened 3 times today','$7,800','Call',''],['KB','Kyle Brandt','Day 5 follow-up went out','$5,200','Sent','o'],['JP','Jen Park','Written, not sent','$4,650','Send',''],['RD','Rosa Diaz','Asked about price','$3,900','Reply','']].map(r=>`<div class="tq-r"><span class="tq-av">${r[0]}</span><div><b>${r[1]}</b><span>${r[2]}</span></div><span class="tq-amt">${r[3]}</span><span class="pill ${r[5]}">${r[4]}</span></div>`).join('')}</div>`,'/follow-up'],
 ['Invoices chase themselves.','Reminders go out with your own pay link until it&rsquo;s settled.','Outstanding, by age',
  [['Invoices','<path d="M5 3h10v14l-2-1-2 1-2-1-2 1-2-1z"/><path d="M8 7h4M8 10h4"/>'],['Pay links','<path d="M8 12l4-4M7 9l-2 2a3 3 0 004 4l2-2M13 11l2-2a3 3 0 00-4-4l-2 2"/>'],['Reminders','<path d="M10 3a5 5 0 015 5v3l2 3H3l2-3V8a5 5 0 015-5z"/>'],['Receipts','<path d="M4 10.5l4 4 8-9"/>']],
  ()=>`<div class="tq-ap"><div class="tq-tot" style="border:0;margin:0;padding:0"><b>$14,600</b><span class="tq-lab" style="margin:0">3 invoices late</span></div><div class="tq-ag"><i style="width:30%;background:#d9dce1"></i><i style="width:42%;background:#8a8d93;transition-delay:.1s"></i><i style="width:28%;background:#17181a;transition-delay:.2s"></i></div>${[['HF','Henderson family','#1042, 4 days late. Reminder 2 sent','$6,100','Call',''],['MR','Marcus Reed','#1041, due Friday','$4,300','Auto','o'],['BT','Bill Turner','#1039, paid with your link','$2,400','Paid','o']].map(r=>`<div class="tq-r"><span class="tq-av">${r[0]}</span><div><b>${r[1]}</b><span>${r[2]}</span></div><span class="tq-amt">${r[3]}</span><span class="pill ${r[5]}">${r[4]}</span></div>`).join('')}</div>`,'/invoicing'],
 ['Your numbers, every Monday.','Leads in, jobs booked, quotes open, money owed and what needs you.','Monday report, 7:00 AM',
  [['Leads in','<path d="M4 16V9M10 16V4M16 16v-5"/>'],['Jobs booked','<rect x="3" y="4" width="14" height="13" rx="1.5"/><path d="M3 8h14"/>'],['Money owed','<rect x="2" y="5" width="16" height="10" rx="1.5"/><circle cx="10" cy="10" r="2.2"/>'],['What needs you','<path d="M10 3l8 14H2z"/><path d="M10 9v3M10 14h.01"/>']],
  ()=>`<div class="tq-ap"><div class="tq-kp"><div><span>LEADS IN</span><b>14</b></div><div><span>JOBS BOOKED</span><b>9</b></div><div><span>QUOTES OPEN</span><b>6</b></div></div>${[['Money owed','$14,600'],['Needs you','2']].map(r=>`<div class="tq-r"><div><b>${r[0]}</b></div><span class="tq-amt">${r[1]}</span></div>`).join('')}<p class="tq-lab" style="margin:10px 0 0;text-transform:none;letter-spacing:0;font-family:Inter;font-size:12.5px">Two things need you: a quote asking about price, and an invoice 30 days past due.</p></div>`,'/reports']];
const view=document.getElementById('view'); view.innerHTML=F.map((d,i)=>`<div class="tq-v" data-i="${i}">${d[4]()}</div>`).join('');
const btns=[...document.querySelectorAll('#tabs button')], fl=document.getElementById('fl');
let curT=0,auto=true,paused=false,ts=performance.now();
function show(i,first){
  curT=i; btns.forEach((b,j)=>b.classList.toggle('tq-on',j===i));
  document.getElementById('slab').style.transform=`translateX(${i*100}%)`; document.getElementById('pl').style.transform=`translateX(${i*100}%)`;
  const d=F[i];
  const put=()=>{ document.getElementById('fh').innerHTML=d[0]; document.getElementById('fp').innerHTML=d[1];
    document.getElementById('items').innerHTML=d[3].map(x=>`<div>${ic(x[1])}<b>${x[0]}</b><span>Handled without you</span></div>`).join('')+''; fl.classList.remove('tq-sw'); };
  if(first) put(); else { fl.classList.add('tq-sw'); setTimeout(put,350); }
  document.getElementById('gt').textContent=d[2]; 
  view.querySelectorAll('.tq-v').forEach(v=>{ const on=+v.dataset.i===i; v.classList.toggle('tq-on',on);
    v.querySelectorAll('.tq-bars i').forEach((b,k)=>{ b.style.transitionDelay=(k*45)+'ms'; b.style.height=on?b.dataset.h+'%':'0'; }); });
  ts=performance.now();
}
btns.forEach((b,i)=>b.addEventListener('click',()=>{auto=false;document.getElementById('pli').style.width='0';show(i);}));
const tb=document.getElementById('tabs'); tb.addEventListener('pointerenter',()=>paused=true); tb.addEventListener('pointerleave',()=>{paused=false;ts=performance.now();});
show(0,true);
(function tick(now){ if(auto&&!paused&&!RM){ const f=(now-ts)/5200; document.getElementById('pli').style.width=Math.min(f,1)*100+'%'; if(f>=1) show((curT+1)%F.length); } requestAnimationFrame(tick); })(performance.now());
const card=document.getElementById('card'), glass=document.getElementById('glass'), s2=document.getElementById('sky2');
card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  s2.style.transform=`translate(${-x*22}px,${-y*22}px)`; glass.style.transform=`translateY(-50%) translate(${x*26}px,${y*26}px) perspective(900px) rotateY(${x*7}deg) rotateX(${-y*7}deg)`;});
card.addEventListener('pointerleave',()=>{s2.style.transform='';glass.style.transform='';});

/* ===== live board ===== */
const EV=[['7:42','Missed call, new number','Texted back in 9 seconds','c-g','Answered'],['8:15','Website form','Asked for photos and an address','c-b','Replied'],['8:31','Dana Ruiz','Booked an estimate, Friday 8:00 AM','c-p','Booked'],['9:03','Kyle Brandt','Quote follow-up, day 5','c-o','Sent'],['10:20','Marcus Reed','Paid invoice #1041, $1,850','c-g','Paid'],['11:47','Facebook lead','Replied in 8 seconds','c-b','Replied'],['12:30','Ana Lopez','Reminder for tomorrow 2:30 PM','c-p','Sent'],['1:15','Bill Turner','Asked for a review','c-o','Sent'],['2:02','Henderson family','Invoice reminder 2, with pay link','c-r','Sent'],['3:40','Lena Ortiz','Opened her quote again. Flagged for you','c-b','Flagged']];
const evs=document.getElementById('evs'); let ei=0;
function feed(){ const e=EV[ei++%EV.length]; evs.insertAdjacentHTML('afterbegin',`<div class="tq-ev"><time>${e[0]}</time><div><b>${e[1]}</b><span>${e[2]}</span></div><em class="chip ${e[3]}">${e[4]}</em></div>`); while(evs.children.length>6) evs.lastElementChild.remove(); }
function counters(){ const t0=performance.now(); (function f(now){ const k=Math.min((now-t0)/1800,1), e=1-Math.pow(1-k,3);
  document.getElementById('n1').textContent=Math.round(23*e); document.getElementById('n2').textContent=Math.round(17*e); document.getElementById('n3').textContent='$'+Math.round(6450*e).toLocaleString('en-US'); if(k<1) requestAnimationFrame(f); })(t0); }

/* ===== phone ===== */
const NT=[['Needs you','Lena Ortiz opened her quote 3 times'],['Booked','Dana Ruiz, estimate Friday 8:00 AM'],['Paid','Marcus Reed paid $1,850'],['Answered','New lead texted back in 9 seconds'],['Needs you','Tom Becker asked about financing']];
const notes=document.getElementById('notes'); let ni=0;
function ping(){ const n=NT[ni++%NT.length]; notes.insertAdjacentHTML('beforeend',`<div class="tq-note"><div><span>Cinder Revenue &middot; ${n[0]}</span><span>now</span></div><b>${n[1]}</b></div>`); while(notes.children.length>3) notes.firstElementChild.remove(); }
const clock=()=>{ const d=new Date(); document.getElementById('clk').textContent=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).replace(/\s?[AP]M/,''); document.getElementById('dt').textContent=d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}); };
clock(); setInterval(clock,10000);

/* ===== reveals ===== */
let liveOn=false, phoneOn=false;
const io=new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return; const el=e.target; el.classList.add('tq-in');
  el.querySelectorAll('.tq-rv').forEach((x,k)=>{x.style.transitionDelay=(k*70)+'ms';x.classList.add('tq-in');});
  if(el.id==='live'&&!liveOn){ liveOn=true; counters(); feed(); feed(); if(!RM) setInterval(feed,1900); else for(let i=0;i<4;i++) feed(); }
  if(el.id==='truck'&&!phoneOn){ phoneOn=true; ping(); if(!RM) setInterval(ping,2500); else { ping(); ping(); } }
  io.unobserve(el); }),{threshold:.12});
['hero','stmt','day','live','duo','truck','inside','faq','fin'].forEach(id=>io.observe(document.getElementById(id)));
}
