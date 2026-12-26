/* Cinder home hero demo v2 — deterministic timeline. render(t) is a pure function of t (ms), so the loop is seamless
   and every frame can be reproduced (?seek=ms). Loop length L. All easing/duration tokens match MOTION-TIMELINE.md. */
(function(){
const L0=14000,WS=1.1; // v3: content runs on the v2 'old' clock t; the visible clock T is slower (x1.1) with steady holds
const HOLDS=[[1650,2600],[3220,700],[4650,2300],[8150,2200],[9330,300],[11480,2300],[13480,2000]]; // [old t, hold ms]
function w2o(T){let acc=0,prev=0;for(const [o,h] of HOLDS){const s=(o-prev)*WS;if(T<acc+s)return prev+(T-acc)/WS;acc+=s;if(T<acc+h)return o;acc+=h;prev=o}return prev+(T-acc)/WS}
function o2w(o){let acc=0,prev=0;for(const [ho,h] of HOLDS){if(o<=ho)return acc+(o-prev)*WS;acc+=(ho-prev)*WS+h;prev=ho}return acc+(o-prev)*WS}
const L=Math.round(o2w(L0));
const GO=[0,2350,5300,9500,11650,13650].map(x=>o2w(x));
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const P=new URLSearchParams(location.search);let playing=true;
// ---------- icons (drawn for this project, 16-unit grid, 1.5 stroke) ----------
const I={
 globe:'<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c2 2 2.6 4 2.6 6S10 12 8 14C6 12 5.4 10 5.4 8S6 4 8 2z"/>',
 phone:'<path d="M5.2 2.5 6.6 5.4 5.3 6.6a7.6 7.6 0 0 0 4.1 4.1l1.2-1.3 2.9 1.4-.5 2.2c-.1.4-.5.7-.9.7A10.9 10.9 0 0 1 2.3 3.9c0-.4.3-.8.7-.9z"/>',
 cal:'<rect x="2.5" y="3.5" width="11" height="10" rx="2"/><path d="M2.5 7h11M5.5 2v3M10.5 2v3"/>',
 file:'<path d="M4 2h5.5L12.5 5v9H4z"/><path d="M9.5 2v3h3M6 8.5h4.5M6 11h3"/>',
 wrench:'<path d="M10.8 2.2a3.2 3.2 0 0 0-3.6 4.3L2.6 11.1a1.3 1.3 0 0 0 1.9 1.9l4.6-4.6a3.2 3.2 0 0 0 4.3-3.6l-2 2-1.9-.4-.4-1.9z"/>',
 dollar:'<path d="M8 1.8v12.4M11 4.6c-.6-.9-1.7-1.3-3-1.3-1.7 0-3 .8-3 2.2 0 3.1 6.2 1.6 6.2 4.8 0 1.4-1.4 2.4-3.2 2.4-1.4 0-2.6-.5-3.2-1.5"/>',
 star:'<path d="m8 2 1.8 3.8 4.1.5-3 2.8.8 4.1L8 11.2l-3.7 2 .8-4.1-3-2.8 4.1-.5z"/>',
 search:'<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/>',
 bolt:'<path d="M8.8 1.8 3.5 9h4l-.8 5.2L12.5 7h-4z"/>',
 check:'<path d="m3.2 8.4 3 3L12.8 4.8"/>',
 grid:'<rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="9" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="2.5" y="9" width="4.5" height="4.5" rx="1"/><rect x="9" y="9" width="4.5" height="4.5" rx="1"/>',
 missed:'<path d="M5.2 2.5 6.6 5.4 5.3 6.6a7.6 7.6 0 0 0 4.1 4.1l1.2-1.3 2.9 1.4-.5 2.2c-.1.4-.5.7-.9.7A10.9 10.9 0 0 1 2.3 3.9c0-.4.3-.8.7-.9z"/><path d="m10 2 3.5 3.5M13.5 2 10 5.5"/>',
 msg:'<path d="M2.5 4.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7l-3 2.5v-2.5h0a2 2 0 0 1-1.5-2z"/>',
 clock:'<circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.3 1.5"/>',
 send:'<path d="M2.5 7.8 13.5 2.5 9.8 13.5 7.6 8.6z"/>',
 pause:'<path d="M5 3v10M11 3v10" stroke-width="2.2"/>',
 play:'<path d="M5 3.2v9.6L12.6 8z" fill="currentColor" stroke="none"/>'
};
const ic=(n,cls='')=>`<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="${cls}">${I[n]}</svg>`;
const icq=(n,c)=>`<span class="ic">${ic(n)}</span>`; // v3: monochrome line icons, no colour squares
// ---------- data: workspace 'Cinder Revenue' (sample people and jobs, Nov 2026) ----------
const PARTS=[['found','Getting found','globe','#2f6fe4','Fine',''],['desk','Front desk','phone','#138a5b','$2,400/mo','bad'],['cal','Calendar','cal','#7650dc','11 hrs/wk',''],
 ['quotes','Quotes','file','#b77400','$3,100/mo','bad'],['work','The work','wrench','#0d7d96','Fine',''],['money','Money','dollar','#a1a1aa','$14,600 late',''],['after','After the job','star','#cf3a72','$900/mo','']];
const AVC={LO:['#f4f4f5','#ad2559'],KB:['#f4f4f5','#2459c0'],JP:['#e4e4e7','#0d7550'],OD:['#fff3d1','#8f5b00'],GL:['#f4f4f5','#6238b5'],DR:['#f4f4f5','#0a6a80'],TB:['#f4f4f5','#2459c0'],HF:['#f4f4f5','#b3461c'],CM:['#f4f4f5','#6238b5'],MH:['#e4e4e7','#0d7550'],PS:['#f4f4f5','#ad2559'],SW:['#1f1f23','#fff'],S:['#1f1f23','#fff'],M:['#e4e4e7','#27272a']};
const av=(k,cls='av')=>`<span class="${cls}${k=='S'?' k':''}">${k}</span>`; // v3: neutral avatars
const QUOTES=[['LO','Lena Ortiz','Restaurant · catering','$7,800','9 days ago','c-a','Viewed 3 times','c-g','Day 2 check-in sent'],
 ['KB','Kyle Brandt','Home service · roof','$5,200','12 days ago','c-n','No reply','c-b','Day 5 check-in today'],
 ['JP','Jen Park','Studio · brand refresh','$4,650','6 days ago','c-n','Not opened','c-g','Day 2 check-in sent'],
 ['OD','Omar Diaz','B2B · onboarding','$6,900','15 days ago','c-a','Viewed once','c-b','Day 5 check-in today'],
 ['GL','Grace Lee','Salon · bridal party','$1,180','4 days ago','c-n','No reply','c-g','Day 2 check-in sent'],
 ['DR','Dana Ruiz','Bakery · wedding cakes','$3,950','8 days ago','c-n','No reply','c-b','Day 5 check-in today']];
const CALLS=[['missed','(719) 555-0142','New number','Sat 7:42 PM','c-r','No call back'],['missed','(719) 555-0187','New number','Sun 10:03 AM','c-r','No call back'],
 ['TB','Tom Becker','Customer','Mon 6:31 PM','c-n','Called back next day'],['missed','(719) 555-0163','New number','Thu 8:04 PM','c-r','No call back'],['GL','Grace Lee','Customer','Fri 9:18 PM','c-n','Voicemail']];
const TASKS=[['Scheduling and rescheduling',4.5],['Reminder texts the night before',2.5],['Typing bookings in twice',2],['Confirming staff and times',1.5],['Chasing no-shows',.5]];
const INV=[['CM','Carla Mendez','#1039','$4,400','9 days'],['MH','Marcus Hill','#1044','$2,300','4 days'],['PS','Priya Shah','#1046','$1,800','2 days']];
const FIX=[['quotes','Quotes','file','#b77400','$3,100/mo','13 quotes never followed up','Check-ins on day two and five'],['desk','Front desk','phone','#138a5b','$2,400/mo','8 calls missed after hours','A text back in seconds'],['cal','Calendar','cal','#7650dc','11 hrs/wk','Scheduling and reminders by hand','Booking that runs itself']];
const BARS=[[100,'Leads in'],[71,'Got an answer'],[58,'Booked'],[39,'Quote signed'],[34,'Paid']];
// ---------- build DOM ----------
$('#sb').innerHTML=`<div class="sb-hl" id="sbhl"></div><div class="srch" data-t="search">${ic('search')}<span>Search or jump to</span><span class="kb">⌘K</span></div>
 <div class="si" data-t="sb-audit"><span class="ic o">${ic('grid')}</span><span class="n">Audit overview</span></div>
 <div class="sl">Seven parts of the business</div>`+PARTS.map(p=>`<div class="si" data-t="sb-${p[0]}">${icq(p[2],p[3])}<span class="n">${p[1]}</span><span class="v ${p[5]}">${p[4]}</span></div>`).join('')+
 `<div class="sb-ft">${av('M')}<span class="who">Mike<small>Owner</small></span></div>`;
$('#ff').innerHTML=`<div class="ff-h"><b>Fix first</b><span><span class="sw" id="ffn">0 of 3 on</span></span></div>`+FIX.map(f=>`<div class="cd" data-t="card-${f[0]}"><div class="cd-ring"></div><div class="r1">${icq(f[2],f[3])}<b>${f[1]}</b><span class="am">${f[4]}</span></div><div class="r2">${f[5]}</div><div class="r3">${ic('bolt')}<span>${f[6]}</span><span class="tg" style="margin-left:auto"><i></i></span></div></div>`).join('')+
 `<div class="ff-tot"><div><small>Leaking a month</small><b><span class="sw" id="fft1">$6,400</span></b></div><div style="text-align:right"><small>By hand</small><b><span class="sw" id="fft2">11 hrs/wk</span></b></div></div>
 <div class="ff-also"><div class="sl">Also found</div><div class="row">${icq('dollar','#a1a1aa')}<span>Money</span><span class="chip c-a">$14,600 waiting</span></div><div class="row">${icq('star','#cf3a72')}<span>After the job</span><span class="chip c-n">$900/mo</span></div></div>`;
const tabs=[['audit','Overview'],['quotes','Quotes'],['desk','Missed calls','Calls'],['cal','Calendar'],['money','Getting paid','Paid']];
$('#tabs').innerHTML=tabs.map(t=>`<span class="tab" data-t="tab-${t[0]}">${t[2]?`<i class="tl">${t[1]}</i><i class="ts">${t[2]}</i>`:t[1]}</span>`).join('');
const fixbar=(id,t,s)=>`<div class="fixbar"><span class="bt">${ic('bolt')}</span><span class="t">${t}</span><span class="s">${s}</span><span class="tgw" data-t="tg-${id}"><span class="tg" id="tg-${id}"><i></i></span></span></div>`;
const chipsw=(id,a,b)=>`<span class="sw" id="${id}"><span class="chip ${a[0]}">${a[1]}</span></span>`;
$('#mn').innerHTML=`
<section class="sc" id="sA"><div class="sh"><div><h3>Where the jobs went</h3><div class="ds">100 leads in the last 30 days. 34 became paid jobs.</div></div><div class="rt"><span class="chip c-o">${ic('check')}Check complete</span><span class="avs" title="Sam, Mike">${av('S')}${av('M')}</span></div></div>
 <div class="ch"><div class="ch-h"><span class="lg-i"><i class="lg-l"></i>Leads still in</span><span class="lg-i"><i class="lg-h"></i>Lost at this step</span><span style="margin-left:auto" class="m-hide">Leads, Nov 1 – Nov 30</span></div>
 <div class="bars" id="bars"><svg id="chs" aria-hidden="true"></svg>
  <div class="drop" id="dr1"><span class="chip c-e">29 got no answer</span></div><div class="drop" id="dr3"><span class="chip c-o">19 quotes went quiet</span></div></div>
 <div class="xl">${BARS.map((b,i)=>`<div><span class="xl-l">${b[1]}</span><span class="xl-s">${['Leads','Answered','Booked','Signed','Paid'][i]}</span><b id="xn${i}">0</b></div>`).join('')}</div></div>
 <div class="kpis"><div class="kpi"><small>Lead to paid job</small><b id="k1">34%</b></div><div class="kpi"><small>Average job</small><b id="k2">$2,400</b></div><div class="kpi"><small>Leaking a month</small><b id="k3">$6,400</b></div></div>
</section>
<section class="sc q" id="sQ"><div class="sh"><div><h3>13 quotes never followed up</h3><div class="ds">Sent, sometimes opened, then nothing. Most were never a no.</div></div><div class="rt"><span class="chip c-r">$3,100 a month</span></div></div>
 <div class="tb"><div class="tr th"><span>Customer</span><span>Job</span><span class="am">Amount</span><span>Sent</span><span>Status</span></div>
 ${QUOTES.map((q,i)=>`<div class="tr" data-r="q"><span class="nm">${av(q[0])}<span>${q[1]}</span></span><span class="mt">${q[2]}</span><span class="am">${q[3]}</span><span class="mt">${q[4]}</span><span>${chipsw('qs'+i,[q[5],q[6]])}</span></div>`).join('')}
 <div class="tf"><span><span class="sw" id="qft">13 open quotes, 7 more not shown</span></span><span>$68,950 open</span></div></div>
 ${fixbar('q','Check-ins on day two and five','Stops the moment they answer.')}
</section>
<section class="sc calls" id="sD"><div class="sh"><div><h3>8 calls missed after hours</h3><div class="ds">12 calls after 5 PM and on weekends. 8 got no answer.</div></div><div class="rt"><span class="chip c-r">$2,400 a month</span></div></div>
 <div class="tb"><div class="tr th"><span>Caller</span><span>When</span><span>What happened</span></div>
 ${CALLS.map((c,i)=>`<div class="tr" data-r="d"><span class="nm">${c[0]=='missed'?`<span class="ic" style="background:#27272a;color:var(--ink);width:24px;height:24px;border-radius:50%">${ic('missed')}</span>`:av(c[0])}<span>${c[1]} <span style="color:var(--tx-3)">· ${c[2]}</span></span></span><span class="mt">${c[3]}</span><span>${chipsw('ds'+i,[c[4],c[5]])}</span></div>`+(i==0?`<div class="thread" id="thr"><div class="bub out" id="b1">Hi, this is Cinder Revenue. Sorry we missed your call. What can we help with?<small>Sent 7:42 PM, 4 seconds after the call</small></div><div class="bub in" id="b2">Catering for 60 next month. Could we talk Thursday?<small>7:46 PM</small></div></div>`:'')).join('')}
 </div>
 ${fixbar('d','A text back in seconds','From your number, day or night.')}
</section>
<section class="sc tasks" id="sC"><div class="sh"><div><h3>Scheduling and reminders by hand</h3><div class="ds">Typed, texted and typed again, every week.</div></div><div class="rt">${chipsw('ch-c',['c-a','11 hours a week'])}</div></div>
 <div class="tb"><div class="tr th"><span>Task</span><span>This week</span><span class="am">Hours</span><span>Status</span></div>
 ${TASKS.map((k,i)=>`<div class="tr" data-r="c"><span class="nm"><span>${k[0]}</span></span><span class="hb"><i id="hb${i}" style="width:${k[1]/4.5*100}%"></i></span><span class="am" id="hh${i}">${k[1]} h</span><span>${chipsw('cs'+i,['c-a','By hand'])}</span></div>`).join('')}
 <div class="tf"><span>5 tasks</span><span id="ctot">11 h a week</span></div></div>
 ${fixbar('c','Booking that runs itself','Leads pick a time. Reminders go out on their own.')}
</section>
<section class="sc others" id="sM"><div class="sh"><div><h3>Invoices go out six days late</h3><div class="ds">Finished work, waiting on an invoice or a payment.</div></div><div class="rt"><span class="chip c-a">$14,600 waiting</span></div></div>
 <div class="inv"><div class="inv-h">${av('HF')}<b>Henderson family</b><span class="mt">Invoice #1042 · $6,100</span><span style="margin-left:auto">${chipsw('mh',['c-r','6 days late'])}</span></div>
  <div class="steps"><div class="stl"></div>
   <div class="stp"><span class="dot dn">${ic('check')}</span><span>Job finished</span><span class="t2">Fri, Nov 20 · 4:12 PM</span></div>
   <div class="stp"><span class="dot dn" id="d2">${ic('send')}</span><span>Invoice sent</span><span class="t2"><span class="sw" id="m2"><span style="color:var(--r-tx)">Thu, Nov 26 · 6 days later</span></span></span></div>
   <div class="stp"><span class="dot" id="d3">${ic('clock')}</span><span>Reminder with pay link</span><span class="t2"><span class="sw" id="m3">Not sent</span></span></div>
   <div class="stp"><span class="dot" id="d4">${ic('dollar')}</span><span>Paid</span><span class="t2"><span class="sw" id="m4">Waiting</span></span></div>
  </div></div>
 <div class="tb" style="margin-top:12px">${INV.map(v=>`<div class="tr"><span class="nm">${av(v[0])}<span>${v[1]}</span></span><span class="mt">Invoice ${v[2]}</span><span class="am">${v[3]}</span><span style="text-align:right"><span class="chip c-a">${v[4]} waiting</span></span></div>`).join('')}</div>
 ${fixbar('m','An invoice the day the job ends','Reminders follow until it is paid.')}
</section>`;
// palette
$('#pall').innerHTML=`<div id="pl0"><div class="pal-g">Recent</div><div class="pal-r on">${icq('grid','#71717a')}Where the jobs went<span class="k">Overview</span></div><div class="pal-r">${icq('file','#b77400')}13 quotes never followed up<span class="k">Quotes</span></div><div class="pal-r">${icq('phone','#138a5b')}8 calls missed after hours<span class="k">Front desk</span></div></div>
<div id="pl1" style="display:none"><div class="pal-g">Audit findings</div><div class="pal-r on" id="plr">${icq('cal','#7650dc')}<span><b style="font-weight:600">Sched</b>uling and reminders by hand</span><span class="k">Calendar · Enter</span></div><div class="pal-r">${icq('cal','#7650dc')}<span><b style="font-weight:600">Sched</b>ule a site visit</span><span class="k">Action</span></div></div>`;
// ---------- easing ----------
function bez(x1,y1,x2,y2){return function(x){if(x<=0)return 0;if(x>=1)return 1;let t=x;for(let i=0;i<8;i++){const cx=3*x1*t*(1-t)**2+3*x2*t*t*(1-t)+t**3-x;const d=3*x1*(1-t)**2+6*(x2-x1)*t*(1-t)+3*(1-x2)*t*t;if(Math.abs(d)<1e-6)break;t-=cx/d;t=Math.min(1,Math.max(0,t))}return 3*y1*t*(1-t)**2+3*y2*t*t*(1-t)+t**3}}
const E={out:bez(.2,0,0,1),std:bez(.33,1,.68,1),inout:bez(.65,0,.35,1),in:bez(.32,0,.67,0),y:bez(.3,0,.2,1)};
const p=(t,t0,d,e=E.out)=>e(Math.min(1,Math.max(0,(t-t0)/d)));
// ---------- layout measure ----------
const demo=$('#demo');let M={},mobile=false;
function buildChart(){const bx=$('#bars');const w=bx.clientWidth,h=bx.clientHeight;if(!w)return;const xs=getComputedStyle($('.xl'));const n=5,pad=parseFloat(xs.paddingLeft)||0,gap=parseFloat(xs.columnGap)||0,c=(w-2*pad-gap*(n-1))/n;
 const X=i=>pad+c/2+i*(c+gap),Y=v=>10+(100-v)/100*(h-20);CH={w,h,X,Y};let d=`M${X(0)} ${Y(100)}`;
 for(let i=1;i<n;i++){const x0=X(i-1),x1=X(i),y0=Y(BARS[i-1][0]),y1=Y(BARS[i][0]),m=(x1-x0);d+=` C${x0+m*.42} ${y0} ${x0+m*.42} ${y1} ${x1} ${y1}`}
 const hatch=(i,cls)=>{const x0=X(i-1),x1=X(i),y0=Y(BARS[i-1][0]),y1=Y(BARS[i][0]);return `<rect class="${cls}" id="ht${i}" x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}"/>`};
 $('#chs').setAttribute('viewBox',`0 0 ${w} ${h}`);$('#chs').innerHTML=`<defs><pattern id="hp" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v6" stroke="#52525b" stroke-width="1"/></pattern><pattern id="hpe" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v6" stroke="#a1a1aa" stroke-width="1"/></pattern>
 <clipPath id="chc"><rect id="chcr" x="0" y="0" width="0" height="${h}"/></clipPath></defs>
 <path d="M0 ${h-.5}H${w}" class="bl"/>${BARS.map((b,i)=>`<path class="gd" d="M${X(i)} ${Y(b[0])}V${h}"/>`).join('')}
 ${hatch(1,'hz e')}${hatch(3,'hz')}
 <g clip-path="url(#chc)"><path class="ar" d="${d} L${X(4)} ${h} L${X(0)} ${h}Z"/><path class="ln" d="${d}"/>${BARS.map((b,i)=>`<circle class="pt${i==4?' last':''}" cx="${X(i)}" cy="${Y(b[0])}" r="${i==4?4:3.5}"/>`).join('')}</g>`}
let CH=null;
function fit(){const st=$('#stage');const nat=innerWidth<=600?358:980;const k=Math.min(1,innerWidth/nat);st.style.transform=k<1?`scale(${k})`:'';const h=st.offsetHeight*k;document.body.style.height=h+'px';try{parent.postMessage({cinderHero:Math.ceil(h)},'*')}catch(e){}}
function measure(){mobile=innerWidth<=600;buildChart();$('#thr').style.height='0px';fit();const dr=demo.getBoundingClientRect();const K=dr.width/demo.offsetWidth||1;M={W:dr.width/K,H:dr.height/K};
 $$('[data-t]',demo).forEach(e=>{const r=e.getBoundingClientRect();M[e.dataset.t]={x:(r.left-dr.left)/K,y:(r.top-dr.top)/K,w:r.width/K,h:r.height/K,el:e}})}
function pt(name){const m=M[name];if(!m)return null;let x=m.x+m.w/2,y=m.y+m.h/2;
 if(/^card-/.test(name)){x=m.x+m.w*.58;y=m.y+22}else if(/^sb-/.test(name)){x=m.x+64;y=m.y+m.h/2+1}else if(name=='search'){x=m.x+70;y=m.y+m.h/2+1}
 return [x,y]}
// ---------- schedule (ms) ----------
const SCN=[['sA',-1,2350],['sQ',2350,5300],['sD',5300,9500],['sC',9500,11650],['sM',11650,13650],['sA',13650,99999]];
const D_WP=[['rest',0],['card-quotes',2150,2250],['tg-q',3300,3400],['card-desk',5150,5250],['tg-d',6050,6150],['card-cal',9350,9450],['tg-c',10250,10350],['tg-m',12350,12450],['rest',13600]];
const M_WP=[['tab-quotes',2250,2250],['tg-q',3400,3400],['tab-desk',5250,5250],['tg-d',6150,6150],['tab-cal',9400,9400],['tg-c',10350,10350],['tab-money',11600,11600],['tg-m',12450,12450]];
const TYPE='sched';const TY0=8720;let tyT=[];{let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;let tt=TY0;for(const ch of TYPE){tyT.push(tt);tt+=88+rnd()*45}}
// ---------- helpers ----------
const st=(el,o)=>{if(el)for(const k in o)el.style[k]=o[k]};
function morph(el,t,ts,html,reset=1e9){morphSeq(el,t,[[ts,html]],reset)}
function morphSeq(el,t,seq,reset=1e9){ // text/chip morph: old out 160ms e-in (-2px), new in 320ms e-out (+4px rise); reverts at reset
 if(!el)return;if(el._a==null)el._a=el.innerHTML;const marks=[[-1e9,el._a],...seq,[reset,el._a]];
 let i=0;for(let j=0;j<marks.length;j++)if(t>=marks[j][0])i=j;const want=marks[i][1];if(el._cur!==want){el.innerHTML=want;el._cur=want}
 let o=1,y=0;const tin=marks[i][0];if(tin>-1e8&&t<tin+320){const k=p(t,tin,320);o=k;y=4*(1-k)}
 const nx=marks[i+1];if(nx&&t>=nx[0]-160){const k=p(t,nx[0]-160,160,E.in);o=Math.min(o,1-k);y=-2*k}
 st(el,{opacity:o,transform:`translateY(${y}px)`})}
function toggle(el,t,ts,reset=1e9){if(!el)return;let k=t<ts?0:t<reset?p(t,ts,200,E.out):1-p(t,reset,200,E.out);const big=el.offsetWidth>30;const dx=(big?12:12)*k;
 st(el.firstElementChild,{transform:`translateX(${dx}px)`,background:k>.5?'#111113':'#a1a1aa'});el.style.background=k>.5?'#fafafa':'#3f3f46'}
function press(el,t,tp){if(!el)return;const s=t>=tp&&t<tp+90?1-.02*p(t,tp,90,E.in):t>=tp+90&&t<tp+230?.98+.02*p(t,tp+90,140,E.out):1;el.style.transform=s<1?`scale(${s})`:''}
// ---------- render ----------
function render(t){
 const T=((t%L)+L)%L;t=w2o(T);
 {const S=[[0,0,0],[0,1650,1],[0,1900,2],[3,2350,0],[3,3700,1],[3,4300,3],[3,4650,5],[1,5300,0],[1,5400,1],[1,6500,2],[1,7400,3],[1,7600,4],[1,7800,5],[2,9500,0],[2,10400,1],[2,10800,3],[2,11000,4],[4,11650,0],[4,12700,1],[4,12850,3],[4,13000,5],[0,13650,0]];
  let c=S[0];for(const x of S)if(t>=x[1])c=x;const key=c[0]*10+c[2];if(key!==window.__sk){window.__sk=key}}
 // scenes
 for(const id of ['sA','sQ','sD','sC','sM']){const el=$('#'+id);let o=0,y=0;
  for(const [sid,a,b] of SCN){if(sid!==id)continue;if(t>=a&&t<b){const kin=a<0?1:p(t,a+60,220);o=kin;y=4*(1-kin);if(t>=b-160){o=Math.min(o,1-p(t,b-160,160,E.in))}}}
  st(el,{opacity:o,transform:`translateY(${y}px)`,visibility:o>0.001?'visible':'hidden'})}
 // chart
 const H=$('#bars').clientHeight-8;const grow=t<13650;
 if(CH){const g=grow?p(t,150,1400,E.inout):0;$('#chcr').setAttribute('width',CH.w*Math.min(1,g*1.02+(g>0?.01:0)));
  BARS.forEach((b,i)=>{$('#xn'+i).textContent=Math.round(b[0]*(grow?p(t,150+i*260,450,E.std):0))});
  [[1,800],[3,1250]].forEach(([i,ts])=>st($('#ht'+i),{opacity:grow?p(t,ts,400):0}));
  [[1,1100],[3,1450]].forEach(([i,ts])=>{const d=$('#dr'+i);const k=grow?p(t,ts,320):0;
   if(mobile){st(d,{left:'auto',right:'0px',top:(i==1?0:30)+'px',bottom:'auto',opacity:k,transform:`scale(${.96+.04*k})`,transformOrigin:'100% 0'})}
   else{const x0=CH.X(i-1),x1=CH.X(i),yc=(CH.Y(BARS[i-1][0])+CH.Y(BARS[i][0]))/2;st(d,{left:(x0+x1)/2+'px',top:(yc-11)+'px',bottom:'auto',opacity:k,transform:`translateX(-50%) translateY(${4*(1-k)}px)`})}})}
 // quotes
 $$('#sQ [data-r]').forEach((r,i)=>{const k=p(t,2450+i*60,550);st(r,{opacity:1,transform:`translateY(${8*(1-(1))}px)`})});
 toggle($('#tg-q'),t,3450,13650);QUOTES.forEach((q,i)=>morph($('#qs'+i),t,3700+i*80,`<span class="chip c-f">${ic('check')}${q[8]}</span>`,13650));
 morph($('#qft'),t,4300,'13 quotes being followed up, 7 more not shown',13650);
 // calls
 $$('#sD [data-r]').forEach((r,i)=>{const k=p(t,5400+i*60,550);st(r,{opacity:1,transform:`translateY(${8*(1-(1))}px)`})});
 toggle($('#tg-d'),t,6200,13650);
 morphSeq($('#ds0'),t,[[6500,`<span class="chip c-f">${ic('check')}Texted back in 4s</span>`],[7800,`<span class="chip c-k">${ic('cal')}Booked Thu 2:00 PM</span>`]],13650);
 const thr=$('#thr');const th=thr.scrollHeight;const kt=t<13650?p(t,6650,550):0;st(thr,{height:(th*kt)+'px',borderTopColor:kt>0?'':'transparent'});
 [['#b1',6800],['#b2',7400]].forEach(([s,ts])=>{const k=t<13650?p(t,ts,550):0;st($(s),{opacity:k,transform:`translateY(${8*(1-k)}px)`})});
 // calendar
 $$('#sC [data-r]').forEach((r,i)=>{const k=p(t,9600+i*60,550);st(r,{opacity:1,transform:`translateY(${8*(1-(1))}px)`})});
 toggle($('#tg-c'),t,10400,13650);
 let tot=0;TASKS.forEach((k,i)=>{const s=t<13650?p(t,10600+i*80,550):0;const v=k[1]*(1-s*.9);tot+=v;st($('#hb'+i),{width:(v/4.5*100)+'%',background:s>.5?'#fafafa':'#71717a'});
  $('#hh'+i).textContent=(Math.round(v*10)/10)+' h';morph($('#cs'+i),t,10600+i*80,'<span class="chip c-f">Runs itself</span>',13650)});
 $('#ctot').textContent=(Math.round(tot*10)/10)+' h a week';morph($('#ch-c'),t,11000,'<span class="chip c-k">About 1 hour a week</span>',13650);
 // money
 toggle($('#tg-m'),t,12500,13650);
 morph($('#m2'),t,12700,'<span style="color:var(--ink)">Fri, Nov 20 · 4:12 PM, same day</span>',13650);
 morph($('#m3'),t,12850,'Mon, Nov 23 · with pay link',13650);const d3=$('#d3');d3.className='dot'+(t>=12850&&t<13650?' dn':'');
 morph($('#m4'),t,13000,'<span style="color:var(--ink);font-weight:600">Tue, Nov 24 · $6,100</span>',13650);$('#d4').className='dot'+(t>=13000&&t<13650?' gd':'');
 morph($('#mh'),t,13150,'<span class="chip c-k">Paid in 4 days</span>',13650);
 // fix-first panel
 morphSeq($('#fft1'),t,[[3560,'$3,300'],[6310,'$900']],13800);morphSeq($('#fft2'),t,[[10510,'1 hr/wk']],13800);
 morphSeq($('#ffn'),t,[[3500,'1 of 3 on'],[6250,'2 of 3 on'],[10450,'3 of 3 on']],13800);
 $$('#ff .cd').forEach((c,i)=>{const ts=[3500,6250,10450][i];toggle(c.querySelector('.tg'),t,ts,13800);
  const sel=[[2300,5300],[5300,9500],[9500,11650]][i];const k=t>=sel[0]&&t<sel[1]?p(t,sel[0],200):t>=sel[1]&&t<sel[1]+200?1-p(t,sel[1],200):0;st(c.querySelector('.cd-ring'),{opacity:k})});
 // sidebar highlight (slides between rows, 320ms e-inout)
 const SEQ=[[-1,'sb-audit'],[2300,'sb-quotes'],[5300,'sb-desk'],[9500,'sb-cal'],[11650,'sb-money'],[13650,'sb-audit']];
 if(!mobile&&M['sb-audit']){let a=SEQ[0],b=SEQ[0];for(let i=0;i<SEQ.length;i++)if(t>=SEQ[i][0]){a=SEQ[i-1]||SEQ[i];b=SEQ[i]}
  const k=p(t,b[0],320,E.inout);const ya=M[a[1]].y-44,yb=M[b[1]].y-44;st($('#sbhl'),{transform:`translateY(${ya+(yb-ya)*k}px)`})}
 // crumb
 const cr=t<2350||t>=13650?'Where the jobs went':t<5300?'Quotes':t<9500?'Front desk':t<11650?'Calendar':'Money';if($('#crumb').textContent!==cr)$('#crumb').textContent=cr;
 // mobile tabs
 const tb=t<2300||t>=13650?'audit':t<5300?'quotes':t<9450?'desk':t<11650?'cal':'money';$$('.tab').forEach(e=>e.classList.toggle('on',e.dataset.t=='tab-'+tb));
 // palette (desktop only)
 const po=t<-1?(t<9500?p(t,8450,200):1-p(t,9500,160,E.in)):0;st($('#pal'),{opacity:po,transform:`scale(${.98+.02*Math.min(1,po)}) translateY(${(1-po)*-4}px)`});st($('#scrim'),{opacity:po});
 const n=tyT.filter(x=>t>=x).length;const ty=$('#palty');const tyh=n?TYPE.slice(0,n):'<span class="ph">Search or jump to</span>';if(ty._h!==tyh){ty.innerHTML=tyh;ty._h=tyh}ty.classList.toggle('cr',t>=8600&&t<9500&&Math.floor((t-8600)/530)%2==0||(t>=8720&&t<tyT[4]+120));
 const f1=t>=tyT[2]+60;$('#pl0').style.display=f1?'none':'';$('#pl1').style.display=f1?'':'none';st($('#pl1'),{opacity:p(t,tyT[2]+60,200)});const plr=$('#plr');plr.style.transform=t>=9450&&t<9540?'scale(.99)':'';plr.style.background=t>=9450&&t<9600?'#e4e4e7':'';
 // hover tints (80ms before arrival)
 $$('.si',demo).forEach(e=>e.style.background='');$$('.cd',demo).forEach(e=>e.style.boxShadow='');
 // cursor / tap
 const cur=$('#cur'),tap=$('#tap');
 if(mobile){cur.style.display='none';let o=0,x=0,y=0,s=.6;for(const [n,ta,tp] of M_WP){if(t>=tp-160&&t<tp+420){const q=pt(n);if(!q)continue;x=q[0];y=q[1];o=t<tp?p(t,tp-160,160):1-p(t,tp+120,300);s=.6+.4*p(t,tp-160,200)}}
  st(tap,{opacity:o,transform:`translate(${x}px,${y}px) scale(${s})`});
  for(const [n,ta,tp] of M_WP)press(M[n]&&M[n].el,t,tp);
 }else{tap.style.display='none';
  const W=D_WP.map(w=>[pt(w[0])||[M.W*.6,M.H*.85],w[2]!=null?o2w(w[2])-170:o2w(w[1]),w[2]]);W[0][0]=W[W.length-1][0]=mobile?[0,0]:[M.W*.43,M.H*.44];
  let x=W[0][0][0],y=W[0][0][1];
  for(let i=1;i<W.length;i++){const [a]=W[i-1],[b,ta]=W[i];const d=Math.hypot(b[0]-a[0],b[1]-a[1]);const prevP=W[i-1][2]!=null?o2w(W[i-1][2])+220:-1e9;const dur=Math.max(380,Math.min(Math.max(560,Math.min(1150,420+.62*d)),ta-prevP));const t0=ta-dur;
   if(T>=t0&&T<ta){const kx=p(T,t0,dur,E.inout),ky=p(T,t0,dur,E.y);x=a[0]+(b[0]-a[0])*kx;y=a[1]+(b[1]-a[1])*ky;break}if(T>=ta){x=b[0];y=b[1]}}
  let cs=1;for(const w of D_WP){if(w[2]==null)continue;const tp=w[2];if(t>=tp&&t<tp+90)cs=1-.12*p(t,tp,90,E.in);else if(t>=tp+90&&t<tp+230)cs=.88+.12*p(t,tp+90,140,E.out);
   const m=M[w[0]];if(m){press(m.el,t,tp);const an=o2w(tp)-170;if(T>=an-80&&T<an+420){if(m.el.classList.contains('si'))m.el.style.background='rgba(255,255,255,.7)';if(m.el.classList.contains('cd'))m.el.style.boxShadow='inset 0 0 0 1px rgba(255,255,255,.2)'}}}
  st(cur,{transform:`translate(${x-2}px,${y-2}px)`,opacity:P.has('nocur')?0:1});cur.firstElementChild.style.transform=`scale(${cs})`;}
}
// ---------- playback (site-wide rule) ----------
const stage=$('#stage'),pc=$('#pc'),pci=$('#pci');
const rm=P.has('rm'); // Sam: the walkthrough always plays on its own; the pause button stays available
const POSTER=Math.round(o2w(1650))+1400;
playing=!rm;let visible=true,base=performance.now(),tNow=rm?POSTER:0,raf=0;
function setBtn(){pci.innerHTML=ic(playing?'pause':'play');pc.setAttribute('aria-label',playing?'Pause demo':'Play demo')}
// v4: the page picks the view. A view plays its part, holds on the finished picture, and only runs its last beat (the cursor
// moving on) when the page is about to change views by itself.
const HOLD=[1650,4650,8150,11480,13480].map(x=>o2w(x)),HLEN=[2600,2300,2200,2300,2000],IDS=['sA','sQ','sD','sC','sM'];let seen=false,view=0,from=-1,t00=performance.now(),stay=true,calm=false,off=0;
function frame(now){const e=now-t00,h=HOLD[view]-GO[view],dur=GO[view+1]-GO[view],x=9000-dur;let T=e<h||stay?(view===0&&seen?h:Math.min(e,h)):e<h+HLEN[view]+x?h:e-x;if(calm)T=h;T=Math.min(GO[view]+Math.max(T,1),GO[view+1]-1);
 render(T);const k=calm||from<0?1:Math.min(1,e/400);IDS.forEach((id,i)=>st($('#'+id),{opacity:i===view?k:i===from&&k<1?1:0,visibility:i===view||(i===from&&k<1)?'visible':'hidden',transform:'none',zIndex:i===view?2:1}));}
function loop(now){if(!visible){raf=0;off=off||now;return}if(off){t00+=now-off;off=0}frame(now);raf=requestAnimationFrame(loop)}
function start(){if(!raf&&visible)raf=requestAnimationFrame(loop)}
let justShown=false;
pc.addEventListener('click',e=>{e.stopPropagation();if(justShown){justShown=false;return}playing=!playing;stage.classList.remove('rm');setBtn();window.__tk=null;render(tNow);if(playing)start()});
stage.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){justShown=!stage.classList.contains('show-ctl')&&!stage.classList.contains('rm');stage.classList.add('show-ctl');clearTimeout(stage._h);stage._h=setTimeout(()=>stage.classList.remove('show-ctl'),3000)}});
new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)start()},{threshold:0}).observe(stage);
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)start()});
addEventListener('resize',()=>{measure();frame(performance.now())});
document.fonts.ready.then(()=>{measure();
 if(P.has('ctl'))stage.classList.add('show-ctl');
 if(rm){stage.classList.add('rm');playing=false;render(POSTER);$('#cur').style.opacity=0;setBtn();return}
 if(P.has('seeko'))P.set('seek',Math.round(o2w(+P.get('seeko'))));if(P.has('seek')){playing=false;tNow=+P.get('seek');render(tNow);setBtn();return}
 setBtn();parent.postMessage({cinderReady:1},'*');start()});
const NOTE=['3 leaks found · Biggest first','Check-ins stop when they reply','Sent 4 seconds after the call','Booked without a phone call','Invoiced same day · Paid in 4 days'];function note(i){const n=$('#ntp');if(n.textContent===NOTE[i])return;n.textContent=NOTE[i];if(!calm&&n.animate)n.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'})}note(0);
addEventListener('message',e=>{const d=e.data;if(e.source!==parent||!d)return;
 if(d.cinderPing)parent.postMessage({cinderReady:1},'*');
 if(d.cinderStay){stay=true;$('#tabs').classList.remove('run')}
 if(d.cinderGo!=null){if(d.cinderGo)seen=true;if(d.cinderGo!==view||from<0){from=d.cinderGo===view?-1:view;view=d.cinderGo}else from=-1;stay=!d.auto;calm=!!d.calm;t00=performance.now();off=0;const b=$('#tabs');b.classList.remove('run');b.offsetWidth;if(d.auto)b.classList.add('run');if(!raf)frame(t00);start();note(view);const on=$$('.tab')[view];if(b.scrollWidth>b.clientWidth)b.scrollTo({left:on.offsetLeft-(b.clientWidth-on.offsetWidth)/2,behavior:calm?'auto':'smooth'})}});
$$('.tab').forEach((e,i)=>e.addEventListener('click',()=>parent.postMessage({cinderTap:i},'*')));document.addEventListener('pointerdown',e=>{if(!e.target.closest('.tab')&&!stay)parent.postMessage({cinderTap:-1},'*')});
{const b=$('#tabs'),edge=()=>{b.classList.toggle('r',b.scrollLeft+b.clientWidth<b.scrollWidth-3);b.classList.toggle('l',b.scrollLeft>3)};b.addEventListener('scroll',edge,{passive:true});addEventListener('resize',edge);document.fonts.ready.then(edge);edge()}
window.__seek=t=>{playing=false;tNow=t;render(t)};window.__L=L;window.__o2w=o2w;
})();
