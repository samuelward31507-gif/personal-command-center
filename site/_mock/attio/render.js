const st=w.stats, days=s.days.slice(-10);
const A={ink:'#1c1d1f',g6:'#5c5e63',g5:'#75777c',g4:'#a0a2a7',g3:'#d4d5d8',g2:'#e6e7ea',g1:'#f4f4f5',bl:'#2563eb',bl2:'#dbe8fc',blT:'#1d5aa6',gr:'#22a06b',gr2:'#e3f1d3',grT:'#376f11',or:'#f08a3c',or2:'#f8e3db',orT:'#a3461a',pu:'#8b5cf6',pu2:'#efdaf6',puT:'#922bae',rd:'#e5484d',rd2:'#f9e0e4',rdT:'#b22d42',te:'#14b8c4'};
const css=`#an{min-height:100vh;font-family:Inter,system-ui;color:${A.ink};font-size:13px;font-feature-settings:"tnum","cv11";-webkit-font-smoothing:antialiased}
#an *{box-sizing:border-box}
#an .top{height:52px;display:flex;align-items:center;gap:10px;padding:0 24px;border-bottom:1px solid ${A.g2};background:#fff}
#an .top b{font-weight:600;font-size:14px}
#an .chip{height:28px;padding:0 10px;border-radius:7px;border:1px solid ${A.g2};display:inline-flex;align-items:center;gap:6px;font-weight:500;color:${A.g6};font-size:12.5px;background:#fff}
#an .wrap{padding:20px 24px 48px;background:#fafafa;min-height:calc(100vh - 52px)}
#an .tiles{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}
#an .tile{background:#fff;border:1px solid ${A.g2};border-radius:10px;padding:12px 14px}
#an .tile .l{font-size:12px;color:${A.g5};font-weight:500}
#an .tile .v{font-size:22px;font-weight:600;letter-spacing:-.02em;margin-top:4px;display:flex;align-items:center}
#an .card{background:#fff;border:1px solid ${A.g2};border-radius:10px;margin-top:12px}
#an .ch{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-bottom:1px solid ${A.g2}}
#an .ch b{font-weight:600;font-size:13px}
#an .ch .r{margin-left:auto;display:flex;gap:6px}
#an .pills{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:14px 16px 4px}
#an .pill{border-radius:8px;padding:9px 12px;display:flex;align-items:baseline;gap:8px;border:1px solid}
#an .pill b{font-size:20px;font-weight:600;letter-spacing:-.02em}
#an .pill span{font-size:12px;font-weight:500}
#an .g3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
#an .lg{display:flex;flex-direction:column;gap:10px;min-width:0}
#an .lg div{display:flex;align-items:center;gap:8px;font-size:12.5px;white-space:nowrap}
#an .lg i{width:8px;height:8px;border-radius:50%;flex:none}
#an .hb{padding:16px}
#an .hb .row{margin-bottom:16px}#an .hb .row:last-child{margin-bottom:2px}
#an .hb .row>div:first-child{display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px}
#an .hb .tr{height:6px;border-radius:3px;background:${A.g1}}#an .hb .tr i{display:block;height:100%;border-radius:3px}
#an .li{display:grid;grid-template-columns:24px 1fr auto auto;gap:10px;align-items:center;padding:9px 16px;border-top:1px solid ${A.g2}}#an .ch+.li{border-top:0}
#an .av{width:24px;height:24px;border-radius:6px;display:grid;place-items:center;font-size:10px;font-weight:600}
#an .tag{height:20px;padding:0 7px;border-radius:5px;font-size:11.5px;font-weight:500;display:inline-flex;align-items:center}
#an .btn{height:26px;padding:0 10px;border-radius:6px;border:1px solid ${A.g2};font-size:12px;font-weight:500;display:inline-flex;align-items:center;background:#fff}`;
const W=1180,H=250,L=40,R=W-10,T=18,B=H-30,mx=Math.max(10,...days.map(d=>d.calls)),topV=Math.ceil(mx/10)*10;
const X=i=>L+(i+.5)*(R-L)/days.length,Y=v=>B-v/topV*(B-T),bw=(R-L)/days.length*.5;
let cb=`<svg viewBox="0 0 ${W} ${H}" style="display:block;width:100%">`;
for(let t=0;t<=4;t++){const v=topV*t/4,y=Y(v);cb+=`<line x1="${L}" x2="${R}" y1="${y}" y2="${y}" stroke="${A.g1}"/><text x="${L-8}" y="${y+3}" text-anchor="end" style="font-size:10.5px;fill:${A.g4}">${v}</text>`}
cb+=`<text transform="translate(10 ${(T+B)/2}) rotate(-90)" text-anchor="middle" style="font-size:10px;fill:${A.g4};letter-spacing:.06em">DIALS</text>`;
days.forEach((d,i)=>{const x=X(i)-bw/2;if(d.calls){cb+=`<rect x="${x}" y="${Y(d.calls)}" width="${bw}" height="${B-Y(d.calls)}" fill="${A.gr}" rx="2"/>`;if(d.connects)cb+=`<rect x="${x}" y="${Y(d.connects)}" width="${bw}" height="${B-Y(d.connects)}" fill="${A.or}"/>`;cb+=`<text x="${X(i)}" y="${Y(d.calls)-6}" text-anchor="middle" style="font-size:10.5px;font-weight:600;fill:${A.g6}">${d.calls}</text>`;if(d.calls-d.connects>4)cb+=`<text x="${X(i)}" y="${(Y(d.calls)+Y(d.connects))/2+4}" text-anchor="middle" style="font-size:10px;font-weight:600;fill:#fff">${d.calls-d.connects}</text>`}});
let c=0;const cum=days.map(d=>c+=d.meetings),cm=Math.max(4,...cum),Y2=v=>B-v/cm*(B-T)*.85;
const pts=cum.map((v,i)=>[X(i),Y2(v)]);const sm=pts.map((p,i)=>{if(!i)return`M${p[0]} ${p[1]}`;const a=pts[i-2]||pts[i-1],b=pts[i-1],d=pts[i+1]||p,t=.18;return`C${b[0]+(p[0]-a[0])*t} ${b[1]+(p[1]-a[1])*t} ${p[0]-(d[0]-b[0])*t} ${p[1]-(d[1]-b[1])*t} ${p[0]} ${p[1]}`}).join('');
cb+=`<path d="${pts.map((p,i)=>(i?"L":"M")+p[0]+" "+p[1]).join("")}" fill="none" stroke="${A.bl}" stroke-width="2"/>`;
cum.forEach((v,i)=>{cb+=`<circle cx="${X(i)}" cy="${Y2(v)}" r="${i==0||v!=cum[i-1]?4.5:2.5}" fill="#fff" stroke="${A.bl}" stroke-width="2"/>`;if(i>0&&v!=cum[i-1])cb+=`<text x="${X(i)-12}" y="${Y2(v)-9}" style="font-size:10.5px;font-weight:600;fill:${A.blT}">${v}</text>`});
days.forEach((d,i)=>cb+=`<text x="${X(i)}" y="${H-10}" text-anchor="middle" style="font-size:10.5px;fill:${A.g4}">${new Date(d.date+'T12:00').toLocaleDateString('en-US',{weekday:'short',day:'numeric'})}</text>`);
cb+='</svg>';
const donut=(parts,center,label)=>{const tot=parts.reduce((a,p)=>a+p[1],0)||1;let a0=-Math.PI/2,o=`<svg viewBox="0 0 150 150" style="width:140px;height:140px;flex:none">`;parts.forEach(([n,v,col])=>{if(!v)return;const sw=v/tot*Math.PI*2;const a1=a0+sw-(parts.filter(p=>p[1]).length>1?.06:0),r=60,lg=a1-a0>Math.PI?1:0;o+=`<path d="M${75+r*Math.cos(a0)} ${75+r*Math.sin(a0)}A${r} ${r} 0 ${lg} 1 ${75+r*Math.cos(a1)} ${75+r*Math.sin(a1)}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round"/>`;a0+=sw});return o+`<text x="75" y="69" text-anchor="middle" style="font-size:11px;fill:${A.g5}">${label}</text><text x="75" y="92" text-anchor="middle" style="font-size:22px;font-weight:600;fill:${A.ink}">${center}</text></svg>`};
const out=[['Owner reached',f.counts.conversations,A.or],['No owner',f.counts.dials-f.counts.conversations,A.gr]];
const srcCols=[A.gr,A.bl,A.pu,A.or,A.te];const srcs=st.sources.slice(0,5).map((x,i)=>[x.source.includes('cinder-revenue')?'Preview links':x.source,x.sessions,srcCols[i]]);
const lg=a=>`<div class="lg">${a.map(([n,v,col])=>`<div><i style="background:${col}"></i><b style="font-weight:600;min-width:30px">${v}</b><span style="color:${A.g6};overflow:hidden;text-overflow:ellipsis">${n}</span></div>`).join('')}</div>`;
const hb=rows=>rows.map(([n,v,p,col])=>`<div class="row"><div><span style="color:${A.g6}">${n}</span><b style="font-weight:600">${v}</b></div><div class="tr"><i style="width:${Math.max(1.5,Math.min(100,p))}%;background:${col}"></i></div></div>`).join('');
const src=s.sources.rows.filter(r=>r.deals>0).sort((a,b)=>b.deals-a.deals);
const pal=[[A.bl2,A.blT],[A.pu2,A.puT],[A.gr2,A.grT],[A.or2,A.orT],[A.rd2,A.rdT]];const hash=t=>[...t].reduce((a,c)=>a+c.charCodeAt(0),0);
const opened=w.watched.map(x=>{const p=pal[hash(x.company)%pal.length],hot=(x.plays>1)||(x.seconds||0)>=60,d=new Date(x.at);return `<div class="li"><span class="av" style="background:${p[0]};color:${p[1]}">${x.company.split(/\s+/).slice(0,2).map(q=>q[0]).join('').toUpperCase()}</span><div style="min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b style="font-weight:600">${x.company}</b> <span style="color:${A.g5}">· ${x.plays?`watched the film ${x.plays}×`:'opened the page'}${x.seconds?', '+(x.seconds>=60?Math.floor(x.seconds/60)+'m '+x.seconds%60+'s':x.seconds+'s'):''} · ${d.toLocaleDateString('en-US',{weekday:'short'})} ${d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</span></div>${hot?`<span class="tag" style="background:${A.rd2};color:${A.rdT}">Hot</span>`:'<span></span>'}<span class="btn">Call</span></div>`}).join('');
const reach=Math.round(f.counts.conversations/f.counts.dials*100);
document.getElementById('m').innerHTML=`<style>${css}</style><div id="an">
<div class="top"><b>Analytics</b><span style="color:${A.g4}">/</span><span style="color:${A.g6};font-weight:500">Overview</span><div style="margin-left:auto;display:flex;gap:8px"><span class="chip">Last 30 days ▾</span><span class="chip">All channels ▾</span></div></div>
<div class="wrap">
<div class="tiles">${[['Dials',f.counts.dials,''],['Owners reached',f.counts.conversations,`<span class="tag" style="background:${A.rd2};color:${A.rdT};margin-left:8px">${reach}%</span>`],['Audits booked',f.counts.booked,''],['Showed up',f.counts.showed,''],['Clients won',f.counts.won,''],['Site visitors',st.visitors,'']].map(([l,v,x])=>`<div class="tile"><div class="l">${l}</div><div class="v">${v}${x}</div></div>`).join('')}</div>
<div class="card"><div class="ch"><b>Calls per day</b><span style="color:${A.g5}">· reaching owners is the leak</span><div class="r"><span class="chip">Last 10 days</span></div></div>
<div class="pills">
<div class="pill" style="background:#f6fbf3;border-color:${A.gr2}"><b>${f.counts.dials}</b><span style="color:${A.grT}">Dials</span></div>
<div class="pill" style="background:#fff8f3;border-color:${A.or2}"><b>${f.counts.conversations}</b><span style="color:${A.orT}">Owners reached</span></div>
<div class="pill" style="background:#f5f9ff;border-color:${A.bl2}"><b>${f.counts.booked}</b><span style="color:${A.blT}">Audits booked</span></div>
<div class="pill" style="background:#fafafa;border-color:${A.g2}"><b>${(f.counts.booked/f.counts.dials*100).toFixed(1)}</b><span style="color:${A.g6}">Audits per 100 dials</span></div></div>
<div style="padding:10px 16px 12px">${cb}</div></div>
<div class="g3">
<div class="card"><div class="ch"><b>Call outcomes</b></div><div style="display:flex;align-items:center;gap:22px;padding:18px 20px">${donut(out,f.counts.dials,'Dials')}${lg(out)}</div></div>
<div class="card"><div class="ch"><b>Step to step</b><span style="color:${A.g5}">· how many kept going</span></div><div class="hb">${hb(f.steps.slice(1).map(x=>[x.label,x.rate+'%',x.rate,x.rate<20?A.rd:A.bl]))}</div></div>
<div class="card"><div class="ch"><b>Website traffic</b><span style="color:${A.g5}">· ${st.visitors} visitors</span></div><div style="display:flex;align-items:center;gap:22px;padding:18px 20px">${donut(srcs,st.sessions,'Sessions')}${lg(srcs)}</div></div></div>
<div class="g3" style="grid-template-columns:2fr 1fr">
<div class="card"><div class="ch"><b>Opened their demo link</b><span style="color:${A.g5}">· call these first</span></div>${opened}</div>
<div class="card"><div class="ch"><b>Where deals come from</b><span style="color:${A.g5}">· meeting rate</span></div><div class="hb">${hb(src.map(r=>[r.label+` <span style="color:${A.g4}">${r.meetings} of ${r.deals}</span>`,r.meetingRate+'%',r.meetingRate,r.meetingRate>=50?A.gr:r.meetingRate>=15?A.bl:A.rd]))}</div></div></div>
</div></div>`;
