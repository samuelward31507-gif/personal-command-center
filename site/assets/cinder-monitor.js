// Hero: a machined studio display showing the CRM. Same studio light, brushed alloy and shadow stack as the six-layer unit.
// Loads: stand rises, display tilts up, screen powers on. Scroll: the display turns toward you and the camera eases in.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js';

const host=document.getElementById('heroHost');
if(host){
  host.classList.add('mon');
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas=document.createElement('canvas');canvas.className='mon-cv';canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','A studio display on a machined aluminum stand showing the Cinder app: today’s revenue, leads and calendar. Example business, sample data.');
  host.append(canvas);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene();
  const cam=new T.PerspectiveCamera(22,1,10,20000);
  RectAreaLightUniformsLib.init();

  // studio: rect lights plus matching reflection cards (as in the six-layer unit)
  const studio=new T.Scene();studio.background=new T.Color(0);
  const aim=new T.Vector3(0,420,0);
  for(const [x,y,z,w,h,i] of [[-900,1400,900,1600,1100,3.6],[1300,500,700,500,1400,2.4],[-1400,300,-600,400,1200,1.6],[0,1800,-900,2200,500,1.8]]){
    const l=new T.RectAreaLight(0xf2f1ee,i,w,h);l.position.set(x,y,z);l.lookAt(aim);scene.add(l);
    const m=new T.MeshBasicMaterial({color:0xf2f1ee});m.color.multiplyScalar(i);
    const c=new T.Mesh(new T.PlaneGeometry(w*.01,h*.01),m);c.position.set(x*.01,y*.01,z*.01);c.quaternion.copy(l.quaternion);c.rotateY(Math.PI);studio.add(c);
  }
  const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(studio,.02).texture;pm.dispose();
  const key=new T.DirectionalLight(0xf2f1ee,1.6);key.position.set(-700,1600,1100);key.target.position.copy(aim);key.castShadow=true;
  key.shadow.mapSize.setScalar(2048);Object.assign(key.shadow.camera,{left:-1400,right:1400,top:1400,bottom:-1400,near:100,far:4000});key.shadow.bias=-.0002;key.shadow.normalBias=1.5;
  scene.add(key,key.target);

  // brushed grain for the alloy
  function tex(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t}
  const rough=tex(256,256,(c,w,h)=>{const d=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=200+18*Math.sin(y*1.91+Math.sin(y*.37)*3)+6*Math.sin(x*.05+y*.7);d.data.set([v,v,v,255],4*(y*w+x))}c.putImageData(d,0,0)});
  rough.repeat.set(1,6);
  const alloy=new T.MeshPhysicalMaterial({color:0xe4e3df,metalness:.38,roughness:.44,clearcoat:.18,clearcoatRoughness:.5});
  const graphite=new T.MeshPhysicalMaterial({color:0xcfceca,metalness:.45,roughness:.36,roughnessMap:rough,anisotropy:.3});
  const black=new T.MeshPhysicalMaterial({color:0x0b0b0c,metalness:.2,roughness:.55});
  const glass=new T.MeshPhysicalMaterial({color:0x0d0d10,metalness:0,roughness:.06,transparent:true,opacity:.18,clearcoat:1,clearcoatRoughness:.04,depthWrite:false});
  const led=new T.MeshBasicMaterial({color:0x2a0a0f});


  // A clean, sharp app view painted at high resolution: black, white, grey, a hint of crimson.
  async function paintScreen(){
    try{await document.fonts.ready}catch(e){}
    const S=2.25,cw=1600*S,ch=1000*S,c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d');x.scale(S,S);
    const F='Inter, system-ui, sans-serif',M='"Geist Mono", ui-monospace, monospace';
    const t1='#f2f1ee',t2='#a3a19d',t3='#6f6d69',ln='rgba(242,241,238,.09)',red='#ff2a3a';
    x.fillStyle='#050506';x.fillRect(0,0,1600,1000);
    // sidebar: compact, focused tabs
    x.fillStyle='#08080a';x.fillRect(0,0,220,1000);x.fillStyle=ln;x.fillRect(220,0,1,1000);
    x.fillStyle=t1;x.beginPath();x.roundRect(28,40,22,22,6);x.fill();x.fillStyle='#08080a';x.font='700 13px '+F;x.fillText('B',34,56);
    x.fillStyle=t1;x.font='600 16px '+F;x.fillText('Brightline Co.',60,57);
    [['Today',1,''],['Inbox',0,'3'],['Calendar',0,''],['Follow-ups',0,'5'],['Reviews',0,''],['Money',0,'']].forEach((r,i)=>{const y=120+i*40;
      if(r[1]){x.fillStyle='rgba(242,241,238,.07)';x.beginPath();x.roundRect(16,y-22,188,32,8);x.fill()}
      x.fillStyle=r[1]?red:'rgba(242,241,238,.28)';x.beginPath();x.roundRect(30,y-11,10,10,2.5);x.fill();
      x.fillStyle=r[1]?t1:t2;x.font=(r[1]?'600 ':'500 ')+'15px '+F;x.fillText(r[0],52,y);
      if(r[2]){x.fillStyle=t3;x.font='500 12px '+M;x.fillText(r[2],186,y)}});
    x.fillStyle=t3;x.font='500 10px '+M;x.fillText('EXAMPLE BUSINESS',28,958);x.fillText('SAMPLE DATA',28,974);
    // header
    x.fillStyle=t3;x.font='500 14px '+M;x.fillText('SUN · NOV 22',270,70);
    x.fillStyle=t1;x.font='600 40px '+F;x.fillText('Good morning, Mike',270,118);
    x.fillStyle=t2;x.font='400 19px '+F;x.fillText('3 things need you. Everything else is handled.',270,152);
    x.fillStyle=red;x.beginPath();x.arc(1420,92,4.5,0,7);x.fill();x.fillStyle=t2;x.font='500 14px '+M;x.fillText('RUNNING',1434,97);
    // metric cards
    function card(X,Y,w,h){x.fillStyle='#0b0b0c';x.beginPath();x.roundRect(X,Y,w,h,16);x.fill();x.strokeStyle=ln;x.lineWidth=1;x.stroke()}
    [['WON THIS MONTH','$37,500','+26% vs last month'],['FIRST REPLY','9s','41 of 41 leads answered'],['BOOKED THIS WEEK','12','estimates on the calendar']].forEach((m,i)=>{
      const X=270+i*422;card(X,190,398,168);x.fillStyle=t3;x.font='500 14px '+M;x.fillText(m[0],X+26,230);
      x.fillStyle=t1;x.font='600 56px '+F;x.fillText(m[1],X+26,300);x.fillStyle=i===0?t2:t3;x.font='400 16px '+F;x.fillText(m[2],X+26,334)});
    // mini chart in first card
    x.strokeStyle='rgba(242,241,238,.5)';x.lineWidth=2;x.beginPath();[0,8,6,15,13,22,28,26,38].forEach((v,i)=>{const X=520+i*16,Y=300-v;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke();
    // needs you list
    card(270,384,820,560);x.fillStyle=t1;x.font='600 20px '+F;x.fillText('Needs you',296,426);x.fillStyle=t3;x.font='500 14px '+M;x.fillText('3 THINGS',990,426);
    [['Tom Becker','Asked about financing before Tuesday','$9,400','Reply',1],['Henderson family','Invoice 4 days late, reminder sent','$6,100','Call',0],['Priya Shah','Estimate done Friday, quote not sent','$6,200','Send quote',0]].forEach((r,i)=>{
      const y=478+i*92;x.fillStyle=ln;x.fillRect(296,y-40,770,1);
      x.fillStyle=r[4]?red:'rgba(242,241,238,.35)';x.beginPath();x.arc(310,y-6,5,0,7);x.fill();
      x.fillStyle=t1;x.font='600 19px '+F;x.fillText(r[0],332,y-6);x.fillStyle=t2;x.font='400 16px '+F;x.fillText(r[1],332,y+20);
      x.fillStyle=t1;x.font='500 17px '+M;x.fillText(r[2],850,y+4);
      x.strokeStyle='rgba(242,241,238,.28)';x.beginPath();x.roundRect(956,y-22,108,40,20);x.stroke();x.fillStyle=t1;x.font='500 15px '+F;x.textAlign='center';x.fillText(r[3],1010,y+3);x.textAlign='left'});
    x.fillStyle=t3;x.font='400 15px '+F;x.fillText('Handled today: 14 replies sent · 4 follow-ups · 2 review requests',296,900);
    // activity feed
    card(1114,384,412,560);x.fillStyle=t1;x.font='600 20px '+F;x.fillText('Live',1140,426);x.fillStyle=red;x.beginPath();x.arc(1190,420,5,0,7);x.fill();
    [['7:42 PM','Missed call → text sent',1],['7:42 PM','Dana picked Thu 9:00',0],['6:15 PM','Quote #1042 followed up',0],['5:30 PM','Invoice paid · $4,650',0],['4:10 PM','Review request sent',0],['3:02 PM','New lead · Angi',0]].forEach((r,i)=>{
      const y=478+i*74;x.fillStyle=r[2]?red:'rgba(242,241,238,.4)';x.fillRect(1140,y-14,3,44);
      x.fillStyle=t3;x.font='500 13px '+M;x.fillText(r[0],1158,y);x.fillStyle=r[2]?t1:t2;x.font='500 17px '+F;x.fillText(r[1],1158,y+24)});
    const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=renderer.capabilities.getMaxAnisotropy();tx.generateMipmaps=true;tx.minFilter=T.LinearMipmapLinearFilter;
    return tx;
  }
  const root=new T.Group();scene.add(root);
  const W=1600,H=1000;
  // display
  const display=new T.Group();display.position.set(0,700,0);
  const pivot=new T.Group();pivot.position.set(0,520,-40);root.add(pivot);pivot.add(display);display.position.set(0,180,40);
  const shell=new T.Mesh(new RoundedBoxGeometry(W+44,H+44,22,8,14),alloy);shell.castShadow=true;shell.receiveShadow=true;display.add(shell);
  const back=new T.Mesh(new RoundedBoxGeometry(W-120,H-140,30,8,40),graphite);back.position.z=-14;back.castShadow=true;display.add(back);
  const front=new T.Mesh(new T.PlaneGeometry(W+36,H+36),new T.MeshPhysicalMaterial({color:0x050506,metalness:0,roughness:.08,clearcoat:1,clearcoatRoughness:.03}));front.position.z=11.2;display.add(front);
  const screenMat=new T.MeshBasicMaterial({color:0x000000,toneMapped:false});
  const screen=new T.Mesh(new T.PlaneGeometry(W,H),screenMat);screen.position.z=11.4;display.add(screen);
  paintScreen().then(tx=>{screenMat.map=tx;screenMat.needsUpdate=true;dirty=true;kick()});
  
  
  // stand: neck, hinge, base
  const neck=new T.Mesh(new RoundedBoxGeometry(130,620,16,4,7),alloy);neck.position.set(0,250,-70);neck.castShadow=true;root.add(neck);
  const hinge=new T.Mesh(new T.CylinderGeometry(14,14,150,48),graphite);hinge.rotation.z=Math.PI/2;hinge.position.set(0,520,-60);hinge.castShadow=true;root.add(hinge);
  
  const base=new T.Mesh(new RoundedBoxGeometry(460,10,260,6,5),alloy);base.position.set(0,-52,0);base.castShadow=true;base.receiveShadow=true;root.add(base);
  
  const screwG=new T.CylinderGeometry(9,9,4,24);
  
  
  // floor shadow catcher
  const floor=new T.Mesh(new T.PlaneGeometry(6000,6000),new T.ShadowMaterial({opacity:.45}));floor.rotation.x=-Math.PI/2;floor.position.y=-61;floor.receiveShadow=true;scene.add(floor);

  let w=1,h=1,dirty=true,raf=0,t0=performance.now(),P=0,vis=true;
  function size(){const r=host.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true;kick()}
  const ease=x=>{x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)};
  function frame(now){
    raf=0;const s=RM?1:ease((now-t0)/1400),s2=RM?1:ease((now-t0-500)/1100);
    // load: stand rises, display tilts up, screen powers on
    root.position.y=-160*(1-s);
    pivot.rotation.x=-.32*(1-s2);
    screenMat.color.setScalar(s2*.98+.02);
    
    // scroll: turn toward the viewer, ease in
    const narrow=w<700;
    root.rotation.y=0;
    const dist=(narrow?5000:3900)-P*500;
    cam.position.set(0, 820-P*120, dist);cam.lookAt(0,narrow?600:560,0);
    renderer.render(scene,cam);dirty=false;
    if(vis&&(s<1||s2<1))raf=requestAnimationFrame(frame);
  }
  function kick(){if(!raf)raf=requestAnimationFrame(frame)}
  function onScroll(){const r=host.getBoundingClientRect();P=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)*1.6-.35));kick()}
  new ResizeObserver(size).observe(host);
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)kick()}).observe(host);
  addEventListener('scroll',onScroll,{passive:true});
  size();onScroll();
}
