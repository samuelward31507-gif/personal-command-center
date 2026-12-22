/* Recreated from the approved 3.5 s review recording.
   The first frame is the cake; the masthead rises behind it; information comes in last.
   The same elements settle directly into the revised desktop layout. */
(function(){
  const html=document.documentElement;
  const capture=window.__introCapture===true;
  if(!html.classList.contains('intro-pending'))return;
  const media=matchMedia('(prefers-reduced-motion:no-preference)');
  const hero=document.querySelector('.hero');
  const cake=document.querySelector('.hero-cake');
  const word=document.querySelector('.brand-stage span');
  let active=false,done=false,anims=[];
  const ease='cubic-bezier(.23,1,.32,1)';
  const travel='cubic-bezier(.25,.75,.24,1)';
  function stop(){
    if(done)return;
    done=true;
    html.classList.remove('intro-pending','intro-run');
    anims.forEach(a=>a.cancel());
    if(!capture)try{sessionStorage.setItem('triunfo-campaign-v32','1')}catch(e){}
    window.removeEventListener('pointerdown',stop,{capture:true});
    window.removeEventListener('keydown',stop,{capture:true});
    document.removeEventListener('focusin',stop,{capture:true});
  }
  function anim(el,frames,duration,delay=0,easing=ease){
    const a=el.animate(frames,{duration,delay,easing,fill:'both'});
    if(capture){a.pause();a.currentTime=0;}
    anims.push(a);
    return a;
  }
  function start(){
    if(done||active||!media.matches||location.hash||scrollY>40){stop();return}
    active=true;html.classList.add('intro-run');
    const wide=innerWidth>1000,q=s=>document.querySelector(s);
    // The cake is there from the first frame. On wide screens it glides right to clear the copy.
    if(wide)anim(cake,[{transform:'translateX(calc(-50% - '+Math.round(hero.clientWidth*.064)+'px)) scale(.985)'},{transform:'translateX(-50%) scale(1)'}],700,160,travel);
    anim(word,[{transform:'translateY(110%)'},{transform:'translateY(0)'}],wide?640:560,wide?200:80,'cubic-bezier(.18,.78,.22,1)');
    anim(q('.campaign-nav'),[{opacity:0},{opacity:1}],320,wide?470:240);
    const rise=(e,d,y)=>anim(e,[{opacity:0,transform:`translateY(${y}px)`},{opacity:1,transform:'none'}],420,d);
    [...q('.hero-copy').children].forEach((e,i)=>rise(e,(wide?545:260)+i*50,wide?20:12));
    rise(q('.visit-info'),wide?640:400,wide?16:10);
    const last=rise(q('.campaign-foot'),wide?690:440,8);
    if(!capture)last.finished.then(stop).catch(()=>{});
    if(capture)window.__introSeek=(ms)=>anims.forEach(a=>{a.currentTime=ms});
  }
  if(!capture){
    window.addEventListener('pointerdown',stop,{once:true,capture:true});
    window.addEventListener('wheel',stop,{once:true,passive:true});
    window.addEventListener('keydown',stop,{once:true,capture:true});
    document.addEventListener('focusin',stop,{once:true,capture:true});
    media.addEventListener?.('change',stop,{once:true});
  }
  const ready=Promise.all([document.fonts.ready,cake.decode().catch(()=>{})]);
  ready.then(start);
  if(!capture)setTimeout(()=>{if(!active)stop()},600);
})();
