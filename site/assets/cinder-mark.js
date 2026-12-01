// Hero background: the Cinder mark as a machined sculpture. Glossy graphite, beveled edges,
// deep crimson light from behind, sharp white edge highlights. Turns slowly on its own (time only, never scroll).
import * as T from 'three';
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js';
const D='M316.37,648.06 C291.89,602.83 278.00,551.04 278.00,496.00 C278.00,319.27 421.27,176.00 598.00,176.00 C663.18,176.00 723.81,195.49 774.38,228.95 L774.36,228.98 L751.94,267.81 C717.65,250.65 678.95,241.00 638.00,241.00 C497.17,241.00 383.00,355.17 383.00,496.00 C383.00,523.78 387.44,550.53 395.66,575.57 C367.10,600.45 340.63,624.68 316.37,648.06 Z M159.04,860.85 C223.30,733.17 510.90,463.12 932.74,211.64 L934.67,213.93 C589.39,509.53 325.03,744.41 160.96,863.15 Z M817.60,677.03 L764.25,769.43 L764.20,769.51 C715.76,799.01 658.86,816.00 598.00,816.00 C507.95,816.00 426.59,778.80 368.44,718.94 C391.88,699.72 416.19,679.51 441.35,658.35 C488.13,714.94 558.85,751.00 638.00,751.00 C708.05,751.00 771.51,722.75 817.60,677.03 Z';
const host=document.querySelector('#top .backdrop');
if(host){
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv=document.createElement('canvas');cv.className='mark-cv';cv.setAttribute('aria-hidden','true');host.append(cv);
  const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
  r.setClearColor(0,0);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1;r.outputColorSpace=T.SRGBColorSpace;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(24,1,1,10000);
  RectAreaLightUniformsLib.init();
  // parse the mark's SVG path (absolute M/C/L/Z) into shapes
  function shapes(d){
    const out=[];let s=null;const tk=d.match(/[MCLZ]|-?\d*\.?\d+/g);let i=0,cmd='';const n=()=>parseFloat(tk[i++]);
    const cx=547,cy=519,fx=x=>x-cx,fy=y=>-(y-cy);
    while(i<tk.length){const k=tk[i];if(/[MCLZ]/.test(k)){cmd=k;i++;if(cmd==='Z'){s&&s.closePath();continue}}
      if(cmd==='M'){s=new T.Shape();out.push(s);s.moveTo(fx(n()),fy(n()))}
      else if(cmd==='C'){const a=n(),b=n(),c=n(),e=n(),f=n(),g=n();s.bezierCurveTo(fx(a),fy(b),fx(c),fy(e),fx(f),fy(g))}
      else if(cmd==='L'){s.lineTo(fx(n()),fy(n()))}}
    return out;
  }
  const geo=new T.ExtrudeGeometry(shapes(D),{depth:110,bevelEnabled:true,bevelThickness:9,bevelSize:7,bevelSegments:8,curveSegments:64});
  geo.center();
  const mat=new T.MeshPhysicalMaterial({color:0x141417,metalness:.55,roughness:.2,clearcoat:1,clearcoatRoughness:.06});
  const mark=new T.Mesh(geo,mat);const g=new T.Group();g.add(mark);scene.add(g);
  // studio: white key, crimson back and under lights, matching reflection cards for the glossy surfaces
  const studio=new T.Scene();studio.background=new T.Color(0);
  const L=[[-900,900,700,900,500,0xf2f1ee,2.4],[900,-200,-700,700,1300,0xd4142a,7],[0,-900,300,1400,300,0xa00d1f,5],[1100,600,400,300,900,0xf2f1ee,1.2],[-800,-400,-600,500,900,0xd4142a,4]];
  for(const [x,y,z,w,h,c,i] of L){const l=new T.RectAreaLight(c,i,w,h);l.position.set(x,y,z);l.lookAt(0,0,0);scene.add(l);
    const m=new T.MeshBasicMaterial({color:c});m.color.multiplyScalar(i*.6);const p=new T.Mesh(new T.PlaneGeometry(w*.01,h*.01),m);p.position.set(x*.01,y*.01,z*.01);p.lookAt(0,0,0);studio.add(p)}
  const pm=new T.PMREMGenerator(r);scene.environment=pm.fromScene(studio,.04).texture;pm.dispose();
  let W=1,H=1,raf=0,vis=true,t0=performance.now();
  function size(){const b=host.getBoundingClientRect();W=Math.max(1,b.width);H=Math.max(1,b.height);r.setPixelRatio(Math.min(devicePixelRatio||1,1.75));r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();if(!raf)raf=requestAnimationFrame(draw)}
  function draw(now){
    raf=0;const t=RM?8:(now-t0)/1000+8,narrow=W<700;
    g.rotation.y=Math.sin(t*.11)*.42+.18;g.rotation.x=.12+Math.sin(t*.083)*.06;g.rotation.z=-.06+Math.sin(t*.05)*.03;
    g.position.y=Math.sin(t*.21)*8;
    const fit=narrow?2600:2050;cam.position.set(0,narrow?-120:-260,fit);cam.lookAt(0,narrow?-140:-300,0);
    r.render(scene,cam);
    if(vis&&!RM)raf=requestAnimationFrame(draw);
  }
  new ResizeObserver(size).observe(host);
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(draw)}).observe(host);
  size();
}
