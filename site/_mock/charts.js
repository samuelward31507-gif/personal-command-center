const NS="http://www.w3.org/2000/svg",$=id=>document.getElementById(id);
const el=(p,t,a,txt)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;p.appendChild(e);return e};
let sd=7;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
const C={ink:"#0f1115",bl:"#9aa0a9",em:"#e8622c",g2:"#e5e7eb",g15:"#eef0f3",g3:"#cdd1d7",g4:"#959ba5",g5:"#6b717c",gr:"#12a150"};
// smooth path (monotone-ish catmull-rom)
const smooth=pts=>pts.map((p,i)=>{if(!i)return`M${p[0]} ${p[1]}`;const p0=pts[i-2]||pts[i-1],p1=pts[i-1],p2=p,p3=pts[i+1]||p;const t=.18;
 return`C${p1[0]+(p2[0]-p0[0])*t} ${p1[1]+(p2[1]-p0[1])*t} ${p2[0]-(p3[0]-p1[0])*t} ${p2[1]-(p3[1]-p1[1])*t} ${p2[0]} ${p2[1]}`}).join("");
const grad=(s,id,col,o1,o2=0,vert=true)=>{let d=s.querySelector("defs")||el(s,"defs",{});const g=el(d,"linearGradient",{id,x1:0,y1:0,x2:vert?0:1,y2:vert?1:0});el(g,"stop",{offset:0,"stop-color":col,"stop-opacity":o1});el(g,"stop",{offset:1,"stop-color":col,"stop-opacity":o2});return`url(#${id})`};
const shadow=(s)=>{let d=s.querySelector("defs")||el(s,"defs",{});const f=el(d,"filter",{id:"ds",x:"-20%",y:"-20%",width:"140%",height:"160%"});el(f,"feDropShadow",{dx:0,dy:4,stdDeviation:6,"flood-color":"#0f1115","flood-opacity":.12});return"url(#ds)"};
function spark(id,vals,col,prev){const s=$(id),w=260,h=40;s.setAttribute("viewBox",`0 0 ${w} ${h}`);
 const all=prev?vals.concat(prev):vals,mx=Math.max(...all),mn=Math.min(...all),X=i=>2+i/(vals.length-1)*(w-8),Y=v=>h-4-(v-mn)/((mx-mn)||1)*(h-10);
 if(prev)el(s,"path",{d:smooth(prev.map((v,i)=>[X(i),Y(v)])),fill:"none",stroke:C.g3,"stroke-width":1.3,"stroke-dasharray":"2 3"});
 const pts=vals.map((v,i)=>[X(i),Y(v)]),d=smooth(pts);
 el(s,"path",{d:d+`L${X(vals.length-1)} ${h}L${X(0)} ${h}Z`,fill:grad(s,id+"g",col,.18)});
 el(s,"path",{d,fill:"none",stroke:col,"stroke-width":1.8,"stroke-linecap":"round"});
 const [ex,ey]=pts[pts.length-1];el(s,"circle",{cx:ex,cy:ey,r:5,fill:col,opacity:.15});el(s,"circle",{cx:ex,cy:ey,r:2.6,fill:col,stroke:"#fff","stroke-width":1.2})}
const ser=(n,b,v,tr=0)=>Array.from({length:n},(_,i)=>Math.max(0,b+tr*i+Math.sin(i*.8)*v*.4+(rnd()-.5)*v*.6));
spark("s1",ser(14,80,26,1.3),C.ink,ser(14,74,22,.3));spark("s2",ser(14,10.5,2.4,.14),C.bl,ser(14,10,2,0));spark("s3",ser(14,1.6,1.4,.07),C.ink,ser(14,1.4,1,0));
spark("s4",[78,76,77,72,71,67,68,63,62,60,61,58,58,57],C.em,[66,67,66,68,67,66,67,66,68,67,66,66,67,66]);spark("s5",ser(14,3000,500,130),C.ink);
spark("s6",[0,0,0,0,0,0,0,0,0,0,0,0,0,0].map((v,i)=>i*.0001),C.g3);spark("s7",[6.1,5.8,5.9,5.2,4.9,4.8,4.3,4.0,3.5,3.4,3.0,2.8,2.6,2.4],C.ink,ser(14,5.6,.8,0));spark("s8",ser(14,2.5,.7,.05),C.bl,ser(14,2.4,.6,0));
// HERO: smooth area + prior period + owners line on right axis + audit markers + pinned tooltip
(()=>{const s=$("tr"),L=40,R=760,T=24,B=214,n=30;sd=3;
 const calls=Array.from({length:n},(_,i)=>76+i*.95+Math.sin(i*.75)*10+rnd()*10),prev=Array.from({length:n},(_,i)=>70+Math.sin(i*.6+1)*8+rnd()*8),
 own=calls.map((c,i)=>c*(.085+i*.0012+rnd()*.02)),aud=own.map((o,i)=>[3,7,9,12,16,19,21,24,26,28].includes(i)?(i>24?2:1):0);
 const X=i=>L+i*(R-L)/(n-1),Y=v=>B-v/140*(B-T),Y2=v=>B-v/24*(B-T);
 [0,35,70,105,140].forEach(v=>{el(s,"line",{x1:L,x2:R,y1:Y(v),y2:Y(v),stroke:C.g15});el(s,"text",{x:L-10,y:Y(v)+3,"text-anchor":"end"},v)});
 [0,12,24].forEach(v=>el(s,"text",{x:R+10,y:Y2(v)+3,style:"fill:#9aa0a9"},v));
 el(s,"line",{x1:L,x2:R,y1:Y(100),y2:Y(100),stroke:C.em,"stroke-dasharray":"4 4",opacity:.55});
 el(s,"rect",{x:L+4,y:Y(100)-17,width:62,height:15,rx:4,fill:"#fff5f0"});el(s,"text",{x:L+10,y:Y(100)-6,style:"fill:#e8622c;font-weight:600"},"Target 100");
 el(s,"path",{d:smooth(prev.map((v,i)=>[X(i),Y(v)])),fill:"none",stroke:C.g3,"stroke-width":1.4,"stroke-dasharray":"3 4"});
 const cp=calls.map((v,i)=>[X(i),Y(v)]),cd=smooth(cp);
 el(s,"path",{d:cd+`L${R} ${B}L${L} ${B}Z`,fill:grad(s,"tga",C.ink,.16,.0)});el(s,"path",{d:cd,fill:"none",stroke:C.ink,"stroke-width":2.2});
 const od=smooth(own.map((v,i)=>[X(i),Y2(v)]));el(s,"path",{d:od+`L${R} ${B}L${L} ${B}Z`,fill:grad(s,"tgb",C.bl,.14,0)});el(s,"path",{d:od,fill:"none",stroke:C.bl,"stroke-width":2});
 aud.forEach((v,i)=>{if(!v)return;const y=Y(calls[i]);el(s,"line",{x1:X(i),x2:X(i),y1:y,y2:B,stroke:C.em,opacity:.25});for(let k=0;k<v;k++)el(s,"circle",{cx:X(i),cy:B-6-k*11,r:4.5,fill:C.em,stroke:"#fff","stroke-width":1.5})});
 ["Nov 3","Nov 10","Nov 17","Nov 24","Dec 2"].forEach((t,k)=>el(s,"text",{x:L+k*(R-L)/4,y:B+22,"text-anchor":k==0?"start":k==4?"end":"middle"},t));
 window.HERO={calls,own,aud,X,Y,Y2,T,B,L,R,n};
 const i=24,x=X(i);const xh=el(s,"line",{id:"xh",x1:x,x2:x,y1:T-6,y2:B,stroke:C.ink,"stroke-width":1,opacity:.35});
 const d1=el(s,"circle",{cx:x,cy:Y(calls[i]),r:5,fill:"#fff",stroke:C.ink,"stroke-width":2}),d2=el(s,"circle",{cx:x,cy:Y2(own[i]),r:5,fill:"#fff",stroke:C.bl,"stroke-width":2});
 const g=el(s,"g",{filter:shadow(s),id:"tip"}),tx=x-196,ty=T+2;el(g,"rect",{x:tx,y:ty,width:180,height:92,rx:9,fill:"#fff"});
 const rows=[["Calls",Math.round(calls[i]),C.ink],["Owners reached",Math.round(own[i]),C.bl],["Audits booked",1,C.em],["Target",calls[i]>=100?"Hit target":"Under target",C.gr]];
 el(g,"text",{x:tx+12,y:ty+18,style:"fill:#0f1115;font-weight:600;font-size:11.5px"},"Tue, Nov 26");
 rows.forEach(([a,b,c],k)=>{const y=ty+36+k*16;if(k<3)el(g,"rect",{x:tx+12,y:y-7,width:7,height:7,rx:2,fill:c});el(g,"text",{x:tx+(k<3?25:12),y,style:"fill:#545a64;font-size:11px"},a);el(g,"text",{x:tx+168,y,"text-anchor":"end",style:`fill:${k==3?C.gr:"#0f1115"};font-weight:600;font-size:11px`},b)});
 el(s,"line",{x1:R,x2:R,y1:T,y2:B,stroke:C.g2});
 const ov=el(s,"rect",{x:L,y:T-10,width:R-L,height:B-T+10,fill:"transparent",style:"cursor:crosshair"});
 const day=k=>{const d=new Date(2026,10,3+k);return d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})};
 const move=ev=>{const pt=s.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const q=pt.matrixTransform(s.getScreenCTM().inverse());
  const k=Math.max(0,Math.min(n-1,Math.round((q.x-L)/(R-L)*(n-1)))),xx=X(k);xh.setAttribute("x1",xx);xh.setAttribute("x2",xx);
  d1.setAttribute("cx",xx);d1.setAttribute("cy",Y(calls[k]));d2.setAttribute("cx",xx);d2.setAttribute("cy",Y2(own[k]));
  const tx2=xx>L+220?xx-196:xx+16;g.setAttribute("transform",`translate(${tx2-tx},0)`);const t=g.querySelectorAll("text");
  t[0].textContent=day(k);t[2].textContent=Math.round(calls[k]);t[4].textContent=Math.round(own[k]);t[6].textContent=aud[k];t[8].textContent=(calls[k]>=100?"Hit target":"Under target");t[8].style.fill=calls[k]>=100?C.gr:C.em};
 ov.addEventListener("mousemove",move);ov.addEventListener("touchmove",e=>{move(e.touches[0]);e.preventDefault()},{passive:false});
 const lx=X(n-1),ly=Y(calls[n-1]);el(s,"circle",{cx:lx,cy:ly,r:8,fill:C.ink,opacity:.12});el(s,"circle",{cx:lx,cy:ly,r:3.5,fill:C.ink});})();
// HEATMAP: single-hue intensity, best cells ember, legend scale
(()=>{const s=$("hm"),days=["Mon","Tue","Wed","Thu","Fri"],hrs=["7a","8a","9a","10a","11a","12p","1p","2p","3p","4p","5p"],L=34,T=10,cw=27,ch=27,g=3;sd=11;
 days.forEach((d,r)=>{el(s,"text",{x:L-8,y:T+r*(ch+g)+17,"text-anchor":"end"},d);hrs.forEach((h,c)=>{const base=[.8,.85,.7,.45,.35,.12,.15,.35,.5,.62,.55][c];const v=Math.max(.03,Math.min(1,base+(rnd()-.5)*.3));
  const top=v>.8;el(s,"rect",{x:L+c*(cw+g),y:T+r*(ch+g),width:cw,height:ch,rx:5,fill:top?C.em:C.ink,opacity:top?.92:Math.pow(v,1.4)*.85+.04});
  if(false)el(s,"text",{x:L+c*(cw+g)+cw/2,y:T+r*(ch+g)+17,"text-anchor":"middle",style:"fill:#fff;font-weight:600;font-size:9.5px"},Math.round(v*20)+"%")})});
 hrs.forEach((h,c)=>{if(c%2==0)el(s,"text",{x:L+c*(cw+g)+cw/2,y:T+5*(ch+g)+12,"text-anchor":"middle"},h)});
 const ly=T+5*(ch+g)+30;el(s,"text",{x:L,y:ly+9},"Reach");el(s,"rect",{x:L+42,y:ly,width:150,height:9,rx:4.5,fill:grad(s,"hl",C.ink,.05,.9,false)});el(s,"rect",{x:L+196,y:ly,width:24,height:9,rx:4.5,fill:C.em});
 el(s,"text",{x:L+42,y:ly+24},"0%");el(s,"text",{x:L+220,y:ly+24,"text-anchor":"end"},"20%");
 el(s,"text",{x:L+238,y:ly+9,style:"fill:#0f1115;font-weight:600"},"Call 7–9 AM");el(s,"text",{x:L+238,y:ly+24},"2.3x the lunch hour");})();
// FUNNEL: flowing tapered funnel with conversion chips
(()=>{const s=$("fn"),st=[["Calls",1412],["Reached",176],["Booked",14],["Showed",8],["Proposal",3],["Won",0]],T=24,B=190,L=14,R=466,n=st.length,w=(R-L)/n,mid=(T+B)/2,H=B-T;
 const hh=v=>Math.max(6,Math.pow(v/1412,.32)*H);
 for(let i=0;i<n-1;i++){const x0=L+i*w,x1=x0+w,h0=hh(st[i][1]),h1=hh(st[i+1][1]),leak=i==2;
  el(s,"path",{d:`M${x0} ${mid-h0/2}C${x0+w*.55} ${mid-h0/2} ${x1-w*.55} ${mid-h1/2} ${x1} ${mid-h1/2}L${x1} ${mid+h1/2}C${x1-w*.55} ${mid+h1/2} ${x0+w*.55} ${mid+h0/2} ${x0} ${mid+h0/2}Z`,fill:leak?C.em:C.ink,opacity:leak?.9:.9-i*.13});}
 el(s,"rect",{x:R-w,y:mid-3,width:w,height:6,rx:3,fill:C.g3});
 st.forEach(([nm,v],i)=>{const x=L+i*w+4;el(s,"text",{x,y:T-6,style:"fill:#0f1115;font-weight:650;font-size:14px;letter-spacing:-.02em"},v.toLocaleString());el(s,"text",{x,y:B+18,style:"font-size:11px"},nm);
  if(i){const r=Math.round(v/st[i-1][1]*100),bad=i==3;el(s,"rect",{x:x-2,y:B+26,width:38,height:17,rx:5,fill:bad?"#fff5f0":"#f4f5f7"});el(s,"text",{x:x+17,y:B+38,"text-anchor":"middle",style:`font-weight:600;font-size:10.5px;fill:${bad?C.em:"#545a64"}`},r+"%")}});
 for(let i=1;i<n;i++)el(s,"line",{x1:L+i*w,x2:L+i*w,y1:T,y2:B+10,stroke:"#fff","stroke-width":1.5,opacity:.8});})();
// PIPELINE: $ by stage stacked bar + deal aging dot plot
(()=>{const s=$("pp"),L=16,R=664;const st=[["New audit",1400,C.g3],["Audit done",1150,"#8b919b"],["Proposal",1500,"#5d636d"],["Negotiating",800,C.ink]],tot=4850;let x=L;
 el(s,"text",{x:L,y:30,style:"fill:#0f1115;font-weight:650;font-size:20px;letter-spacing:-.03em"},"$4,850");el(s,"text",{x:L+84,y:30,style:"fill:#6b717c;font-size:12px"},"monthly if all 12 close · $1,310 weighted");
 st.forEach(([n,v,c],i)=>{const w=(R-L)*v/tot-3;el(s,"rect",{x,y:44,width:w,height:14,rx:4,fill:c});el(s,"text",{x,y:76,style:"fill:#0f1115;font-weight:600;font-size:11.5px"},"$"+v.toLocaleString());el(s,"text",{x:x+50,y:76,style:"font-size:11px"},n);x+=w+3});
 const T2=116,B2=212,mx=21;el(s,"text",{x:L,y:T2-8,style:"fill:#0f1115;font-weight:600;font-size:12px"},"Days in stage");
 [0,7,14,21].forEach(d=>{const xx=L+70+d/mx*(R-L-70);el(s,"line",{x1:xx,x2:xx,y1:T2,y2:B2,stroke:C.g15});el(s,"text",{x:xx,y:B2+14,"text-anchor":"middle"},d+"d")});
 const xx=L+70+10/mx*(R-L-70);el(s,"rect",{x:xx,y:T2,width:R-xx,height:B2-T2,fill:"#fff5f0",opacity:.7});el(s,"text",{x:R-4,y:T2+12,"text-anchor":"end",style:"fill:#e8622c;font-weight:600"},"Going cold");
 const deals=[[0,[1,2,4,6]],[1,[3,5,8]],[2,[2,9,13]],[3,[4,16]]];
 deals.forEach(([r,ds])=>{const y=T2+14+r*27;el(s,"text",{x:L,y:y+4,style:"fill:#545a64;font-size:11px"},st[r][0]);
  ds.forEach(d=>{const cx=L+70+d/mx*(R-L-70),cold=d>10;el(s,"circle",{cx,cy:y,r:7,fill:cold?C.em:st[r][2]==C.g3?"#b9bec6":st[r][2],stroke:"#fff","stroke-width":2});if(cold)el(s,"text",{x:cx+11,y:y+4,style:"fill:#e8622c;font-weight:600;font-size:10.5px"},d+"d")})});})();
// TIMELINE (unchanged look, crisper)
(()=>{const s=$("tl"),L=60,R=424,T=18;const ev=[["6:30","Today","Dana Ruiz · Ruiz Outdoor","Free consultation · in 2 h",[1,1,1,2,0]],["10:00","Thu","Omar Diaz · Diaz Fence","Free consultation",[1,1,2,0,0]],["2:00","Thu","Jen Park · Park Fencing","Walkthrough",[1,2,0,0,0]]];
 el(s,"line",{x1:L-14,x2:L-14,y1:T+8,y2:T+2*88+8,stroke:C.g2,"stroke-width":2});
 ev.forEach(([t,d,who,what,steps],i)=>{const y=T+i*88;if(!i)el(s,"circle",{cx:L-14,cy:y+8,r:9,fill:C.ink,opacity:.12});el(s,"circle",{cx:L-14,cy:y+8,r:5,fill:i?"#fff":C.ink,stroke:i?C.g3:C.ink,"stroke-width":2});
  el(s,"text",{x:L-30,y:y+12,"text-anchor":"end",style:"fill:#0f1115;font-weight:600"},t);el(s,"text",{x:L-30,y:y+26,"text-anchor":"end"},d);
  el(s,"text",{x:L,y:y+12,style:"fill:#0f1115;font-weight:600;font-size:12.5px"},who);el(s,"text",{x:L,y:y+28,style:"fill:#6b717c;font-size:12px"},what);
  const lab=["Booked","Audit","Confirm","Link","Showed"],sw=(R-L)/5;steps.forEach((v,k)=>{el(s,"rect",{x:L+k*sw,y:y+40,width:sw-4,height:5,rx:2.5,fill:v==1?C.ink:v==2?C.em:C.g2});el(s,"text",{x:L+k*sw,y:y+60,style:v==2?"fill:#e8622c;font-weight:600":""},lab[k])})});})();
// GOAL: path-to-goal chart (required vs projected)
(()=>{const s=$("gl"),L=40,R=428,T=30,B=200;const X=i=>L+i/13*(R-L),Y=v=>B-v/3200*(B-T);
 el(s,"text",{x:16,y:20,style:"fill:#0f1115;font-weight:650;font-size:20px;letter-spacing:-.03em"},"$0");el(s,"text",{x:44,y:20,style:"fill:#6b717c;font-size:12px"},"of $3,000/mo · 89 days left · need 3 clients");
 [0,1000,2000,3000].forEach(v=>{el(s,"line",{x1:L,x2:R,y1:Y(v),y2:Y(v),stroke:C.g15});el(s,"text",{x:L-8,y:Y(v)+3,"text-anchor":"end"},"$"+v/1000+"k")});
 const need=[0,0,250,500,750,1000,1250,1500,1750,2000,2250,2500,2750,3000];
 el(s,"path",{d:smooth(need.map((v,i)=>[X(i),Y(v)])),fill:"none",stroke:C.g3,"stroke-width":1.6,"stroke-dasharray":"4 4"});el(s,"text",{x:X(10),y:Y(2250)-10,"text-anchor":"middle",style:"fill:#959ba5"},"Pace to hit goal");
 const proj=[0,0,0,325,325,650,650,975,975,1300,1300,1625,1625,1950];
 el(s,"path",{d:smooth(proj.map((v,i)=>[X(i),Y(v)]).slice(0)),fill:"none",stroke:C.em,"stroke-width":2,"stroke-dasharray":"1 0"});
 el(s,"path",{d:smooth(proj.map((v,i)=>[X(i),Y(v)]))+`L${R} ${B}L${L} ${B}Z`,fill:grad(s,"gg",C.em,.12,0)});
 el(s,"circle",{cx:X(0),cy:Y(0),r:5,fill:C.ink,stroke:"#fff","stroke-width":2});el(s,"text",{x:X(0)+10,y:Y(0)-8,style:"fill:#0f1115;font-weight:600"},"Today");
 el(s,"circle",{cx:R,cy:Y(1950),r:4,fill:C.em});el(s,"text",{x:R-6,y:Y(1950)-10,"text-anchor":"end",style:"fill:#e8622c;font-weight:600"},"$1,950 at current pace");
 ["Dec","Jan","Feb","Mar 1"].forEach((t,k)=>el(s,"text",{x:L+k*(R-L)/3,y:B+18,"text-anchor":k==0?"start":k==3?"end":"middle"},t));
 el(s,"text",{x:L,y:B+42,style:"fill:#545a64"},"Fix the show rate to 80% and current pace lands at $2,925.");})();

document.querySelectorAll("svg path[fill=none]").forEach((p,i)=>{if(p.getAttribute("stroke-dasharray"))return;const L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.style.transition=`stroke-dashoffset 1.1s cubic-bezier(.2,0,0,1) ${Math.min(i*40,400)}ms`;requestAnimationFrame(()=>requestAnimationFrame(()=>p.style.strokeDashoffset=0))});
document.querySelectorAll("#hm rect,#pp circle,#fn path").forEach((r,i)=>{r.style.opacity=r.getAttribute("opacity")??1;r.animate([{opacity:0,transform:"translateY(4px)"},{opacity:r.style.opacity,transform:"none"}],{duration:500,delay:200+i*8,easing:"cubic-bezier(.2,0,0,1)",fill:"backwards"})});
