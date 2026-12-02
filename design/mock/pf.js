(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];const P=new URLSearchParams(location.search);

const ck='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3.2 8.4 3 3L12.8 4.8"/></svg>';
const IC={globe:'<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c2 2 2.6 4 2.6 6S10 12 8 14C6 12 5.4 10 5.4 8S6 4 8 2z"/>',phone:'<path d="M5.2 2.5 6.6 5.4 5.3 6.6a7.6 7.6 0 0 0 4.1 4.1l1.2-1.3 2.9 1.4-.5 2.2c-.1.4-.5.7-.9.7A10.9 10.9 0 0 1 2.3 3.9c0-.4.3-.8.7-.9z"/>',
 cal:'<rect x="2.5" y="3.5" width="11" height="10" rx="2"/><path d="M2.5 7h11M5.5 2v3M10.5 2v3"/>',file:'<path d="M4 2h5.5L12.5 5v9H4z"/><path d="M9.5 2v3h3M6 8.5h4.5M6 11h3"/>',dollar:'<path d="M8 1.8v12.4M11 4.6c-.6-.9-1.7-1.3-3-1.3-1.7 0-3 .8-3 2.2 0 3.1 6.2 1.6 6.2 4.8 0 1.4-1.4 2.4-3.2 2.4-1.4 0-2.6-.5-3.2-1.5"/>',
 star:'<path d="m8 2 1.8 3.8 4.1.5-3 2.8.8 4.1L8 11.2l-3.7 2 .8-4.1-3-2.8 4.1-.5z"/>',chart:'<path d="M3 13V8M8 13V3M13 13V6"/>',puzzle:'<path d="M3 5h3a1.5 1.5 0 1 1 3 0h3v3a1.5 1.5 0 1 0 0 3v2H3z"/>'};
const icq=(n,c)=>`<span class="f3ic" style="background:${c}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg></span>`;
const PARTS=[
 ['Getting found','A website and a Google listing that turn searches into calls.','/websites','globe','#2f6fe4',
  `<div class="f3i f3row f3sm f3mt" style="min-height:24px">fence company colorado springs</div>
   <div class="f3i f3res f3top"><div class="f3row" style="min-height:20px"><b style="font-weight:600">Cinder Revenue</b><span class="f3chip f3c-k" style="margin-left:auto">1st</span></div><div class="f3sm"><span class="f3stars">★★★★★</span> <span class="f3mt">4.9 (212) · Free estimates</span></div></div>
   <div class="f3i f3res"><div class="f3row f3mt" style="min-height:20px">Front Range Fencing</div><div class="f3sm f3mt">4.6 (88) · Closed now</div></div>`],
 ['Front desk','Every call, form and message answered, day or night.','/answering','phone','#138a5b',
  `<div class="f3i f3bub f3in">Do you do cedar fences? Need about 120 ft.<div class="f3sm f3mt" style="margin-top:2px">7:42 PM</div></div>
   <div class="f3i f3bub f3out">Yes, we do. What’s the address? I can give you a price range tonight.</div>
   <div class="f3i f3row" style="justify-content:flex-end"><span class="f3chip f3c-k">Replied in 4s</span></div>`],
 ['Calendar','Estimates booked, crews scheduled, customers reminded.','/booking','cal','#7650dc',
  `<div class="f3i f3wk"><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div></div>
   <div class="f3i f3wk" style="margin-top:4px"><span class="f3cell"></span><span class="f3cell f3bk"></span><span class="f3cell"></span><span class="f3cell"></span></div>
   <div class="f3i f3wk" style="margin-top:4px"><span class="f3cell"></span><span class="f3cell"></span><span class="f3cell f3bk f3on"></span><span class="f3cell f3bk"></span></div>
   <div class="f3i f3row" style="margin-top:8px"><span>Dana Ruiz</span><span class="f3chip f3c-k" style="margin-left:auto">Booked Thu 2 PM</span></div>`],
 ['Quotes','Sent the same day and followed up until there is an answer.','/estimates','file','#b77400',
  `<div class="f3i f3row"><b style="font-weight:600">Lena Ortiz · $7,800</b><span class="f3mt f3sm" style="margin-left:auto">Cedar, 160 ft</span></div>
   <div class="f3i f3row f3sm"><span class="f3ok">${ck}</span>Day 2 · Any questions on the quote?</div>
   <div class="f3i f3row f3sm"><span class="f3ok">${ck}</span>Day 5 · Still holding Thursday for you.</div>
   <div class="f3i f3row"><span>“Yes, let’s do Thursday.”</span><span class="f3chip f3c-k" style="margin-left:auto">Won</span></div>`],
 ['Money','Invoices out the day the job ends, and chased until paid.','/invoicing','dollar','#e0602f',
  `<div class="f3i f3row"><b style="font-weight:600">Invoice #1042</b><span class="f3mt" style="margin-left:6px">Henderson family</span></div>
   <div class="f3i f3row" style="min-height:40px"><span style="font-size:24px;font-weight:600;letter-spacing:-.02em">$6,100</span><span class="f3chip f3c-k" style="margin-left:auto">Paid</span></div>
   <div class="f3i f3row f3sm f3mt">Sent Fri 4:12 PM, the day the job ended. Paid Tue.</div>`],
 ['After the job','Reviews, referrals and repeat work asked for every time.','/reviews','star','#cf3a72',
  `<div class="f3i f3row"><span class="f3stars" style="font-size:14px">★★★★★</span><span class="f3mt f3sm" style="margin-left:auto">Google · 2h ago</span></div>
   <div class="f3i" style="margin:4px 0 8px">“On time, and they left the yard spotless.”</div>
   <div class="f3i f3row f3sm"><span class="f3av">C</span>Carla Mendez<span class="f3chip f3c-n" style="margin-left:auto">Asked 2h after the job</span></div>`],
 ['Team and office','Hiring, reports and the paperwork nobody has time for.','/reports','chart','#0d7d96',
  `<div class="f3i f3row f3sm f3mt" style="min-height:24px">Monday report · Nov 23</div>
   <div class="f3i f3bars7"><i style="height:38%"></i><i style="height:52%"></i><i style="height:46%"></i><i style="height:70%"></i><i style="height:64%"></i><i style="height:88%"></i></div>
   <div class="f3i f3row f3sm" style="justify-content:space-between"><span>41 leads</span><span>18 booked</span><span><b style="font-weight:600">$37,500</b> won</span></div>`],
 ['Custom','If it is not on this list, we build it anyway.','/custom-builds','puzzle','#62666d',
  `<div class="f3i f3row f3sm"><span class="f3ok">${ck}</span>Permit lookup by county</div>
   <div class="f3i f3row f3sm"><span class="f3ok">${ck}</span>Material order sent to the supplier</div>
   <div class="f3i f3row f3sm"><span class="f3ok">${ck}</span>Crew timesheets into payroll</div>
   <div class="f3i f3row"><span class="f3chip f3c-k">Built for Cinder Revenue</span></div>`]];
const card=(p,i)=>`<div class="f3dc-h">${icq(p[3],p[4])}<b>${p[0]}</b><span class="f3n">[0${i+1}]</span></div><div class="f3dc-b">${p[5]}</div>`;
$('#items').innerHTML=PARTS.map((p,i)=>`<a class="pf-x" href="${p[2]}" data-i="${i}"><b>${p[0]}<sup>[0${i+1}]</sup></b><span class="f3d">${p[1]}</span><div class="f3dcard f3mcard">${card(p,i)}</div></a>`).join('');
// ---- iso stack ----
const S=190,GAP=30,T=6,OX=178,TOP=70,SL=0,EX=72;const c30=.866;
const pr=(u,v,oy)=>[OX+(u-v)*c30,oy+(u+v)*.5];
const R=(u,v,w,h,cl='')=>`<rect x="${u}" y="${v}" width="${w}" height="${h}" rx="5" class="${cl}"/>`;
const MOT=[R(30,96,136,22)+R(30,126,136,26,'f3h')+R(30,158,136,26),
 R(30,98,90,24)+R(76,130,90,24,'f3h')+R(30,162,70,20),
 [0,1,2,3].map(k=>R(30+k*35,96,29,36,k==2?'f3h':'')+R(30+k*35,138,29,36)).join(''),
 R(40,92,116,90)+`<path d="M56 112H140M56 128H124M56 144H132"/>`+R(124,156,24,16,'f3h'),
 R(36,96,124,84)+`<circle cx="128" cy="150" r="16" class="f3h"/><path d="M52 116H104M52 132H88"/>`,
 [0,1,2,3,4].map(k=>`<circle cx="${46+k*26}" cy="110" r="8" class="${k<5?'f3h':''}"/>`).join('')+R(30,134,136,44),
 [40,60,52,76,90].map((h,k)=>R(36+k*26,180-h,18,h,k==4?'f3h':'')).join(''),
 R(36,96,58,40)+R(102,96,58,40,'f3h')+R(36,142,58,40)+R(102,142,58,40)];
let svg='';
for(let j=7;j>=0;j--){const oy=TOP+j*GAP;const a=pr(0,0,oy),b=pr(S,0,oy),c=pr(S,S,oy),d=pr(0,S,oy);
 const f=(q)=>q.map(n=>n.toFixed(1)).join(',');
 svg+=`<g class="f3pl" id="pl${j}"><path class="f3sd" d="M${f(d)} L${f(c)} L${f(b)} L${b[0].toFixed(1)},${(b[1]+T).toFixed(1)} L${c[0].toFixed(1)},${(c[1]+T).toFixed(1)} L${d[0].toFixed(1)},${(d[1]+T).toFixed(1)} Z"/>
 <path class="f3tp" d="M${f(a)} L${f(b)} L${f(c)} L${f(d)} Z"/><text class="f3nm" id="nm${j}" x="${(d[0]-14).toFixed(1)}" y="${(d[1]+4).toFixed(1)}" text-anchor="end">0${j+1}</text><g class="f3mo" transform="matrix(${c30},.5,${-c30},.5,${OX},${oy})">${MOT[j]}</g>${j==0?`<g class="f3fin" transform="matrix(${c30},.5,${-c30},.5,${OX},${oy})"><circle cx="${S/2}" cy="${S/2}" r="34" class="f3h"/><path d="M${S/2-5.8} ${S/2+5.8}l12.6 3.4 -7.6 -28.4"/></g>`:''}</g>`}

$('#stk').innerHTML=svg;
// ---- state ----
let cur=-1,useA=true;const dg=$('#dg');
function set(i,instant){if(i===cur)return;cur=i;if(i===8)return fin(instant);dg.classList.remove('f3final');if(instant)dg.classList.add('f3nt');$('#stk').classList.toggle('f3nt',!!instant);
 for(let j=0;j<8;j++){const g=$('#pl'+j);g.classList.toggle('f3on',j===i);g.classList.toggle('f3dn',j<i);g.style.transform=j<i?`translateY(${-EX}px)`:'';$('#nm'+j).classList.toggle('f3on',j===i)}
 $$('.pf .pf-x').forEach((x,j)=>x.classList.toggle('f3on',j===i));for(let j=0;j<8;j++)$('#pl'+j).classList.remove('f3all');
 const a=useA?$('#cA'):$('#cB'),b=useA?$('#cB'):$('#cA');useA=!useA;a.classList.add('f3show');b.classList.remove('f3show');a.innerHTML=card(PARTS[i],i);
 const oy=TOP+i*GAP;const px=OX+S*c30,py=oy+S*.5;const cardTop=Math.max(16,Math.min(560-240,py-60));a.style.top=cardTop+'px';
 const ly=cardTop+22;const path=`M${px} ${py} H${px+12} C${px+24} ${py} ${px+12} ${ly} ${px+28} ${ly} H352`;const ld=$('#ld');ld.setAttribute('d',path);$('#ldd').setAttribute('cx',px);$('#ldd').setAttribute('cy',py);
 if(instant){a.style.cssText+=';opacity:1;transform:none';b.style.opacity=0;$$('.f3i',a).forEach(e=>e.style.opacity=1);ld.style.strokeDasharray='none';return}
 // motion: old card out 160ms e-in; new card in 320ms e-out (+8px rise) after 80ms; inner items stagger 60ms; leader draws 320ms
 b.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-4px)'}],{duration:160,easing:'cubic-bezier(.32,0,.67,0)',fill:'forwards'});
 a.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,delay:80,easing:'cubic-bezier(.2,0,0,1)',fill:'forwards'});
 $$('.f3i',a).forEach((e,k)=>e.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:550,delay:160+k*60,easing:'cubic-bezier(.2,0,0,1)',fill:'forwards'}));
 const L=ld.getTotalLength();ld.animate([{strokeDasharray:L,strokeDashoffset:L},{strokeDasharray:L,strokeDashoffset:0}],{duration:320,delay:200,easing:'cubic-bezier(.2,0,0,1)',fill:'forwards'})}
const rm=P.has('rm')||matchMedia('(prefers-reduced-motion: reduce)').matches;
if(P.has('step')){document.fonts.ready.then(()=>set(+P.get('step'),true))}
else{set(0,true);const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)set(+e.target.dataset.i,rm)})},{rootMargin:'-45% 0px -45% 0px'});$$('.pf .pf-x').forEach(x=>io.observe(x));new IntersectionObserver(es=>{if(es[0].isIntersecting)set(8,rm);else if(cur===8)set(7,rm)},{rootMargin:'0px 0px -30% 0px'}).observe($('.pf-e'))}
function fin(instant){dg.classList.add('f3final');$('#stk').classList.toggle('f3nt',!!instant);for(let j=0;j<8;j++){const g=$('#pl'+j);g.classList.remove('f3on','f3dn');g.classList.add('f3all');g.style.transform='';$('#nm'+j).classList.add('f3on')}
 $$('.pf .pf-x').forEach(x=>x.classList.add('f3on'));const a=useA?$('#cA'):$('#cB'),b=useA?$('#cB'):$('#cA');useA=!useA;a.classList.add('f3show');b.classList.remove('f3show');
 a.innerHTML=`<div class="f3dc-h"><b>Running for Cinder Revenue</b><span class="f3n">8 of 8</span></div><div class="f3dc-b">${PARTS.map(p=>`<div class="f3i f3row" style="min-height:28px">${icq(p[3],p[4])}<span>${p[0]}</span><span class="f3chip f3c-k" style="margin-left:auto">On</span></div>`).join('')}</div>`;
 a.style.top='60px';$('#ld').setAttribute('d','');$('#ldd').setAttribute('r',0);
 if(instant){a.style.opacity=1;a.style.transform='none';b.style.opacity=0;$$('.f3i',a).forEach(e=>e.style.opacity=1);return}
 b.animate([{opacity:1},{opacity:0}],{duration:160,easing:'cubic-bezier(.32,0,.67,0)',fill:'forwards'});a.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,delay:80,easing:'cubic-bezier(.2,0,0,1)',fill:'forwards'});
 $$('.f3i',a).forEach((e,k)=>e.animate([{opacity:0},{opacity:1}],{duration:320,delay:160+k*60,easing:'cubic-bezier(.2,0,0,1)',fill:'forwards'}));
 for(let j=0;j<8;j++)$('#pl'+j).animate([{transform:'translateY(8px)'},{transform:'none'}],{duration:550,delay:j*60,easing:'cubic-bezier(.2,0,0,1)'})}
window.__set=set;
})();
