(() => {
  const options = [...document.querySelectorAll('.cake-option')];
  const styles = [
    {name:'White floral tiers',src:'assets/cake-white-floral.webp'},
    {name:'Pink rose piping',src:'assets/cake-pink-roses.webp'},
    {name:'Chocolate drizzle',src:'assets/cake-chocolate.webp'}
  ];
  const section = document.querySelector('.custom-cakes');
  const name = document.getElementById('cake-ref-name');
  const announcement = document.getElementById('cake-announcement');
  const dialog = document.getElementById('cake-dialog');
  const panel=dialog.querySelector('.dialog-panel');
  let flight=null,flightAnimation=null;
  const opener = document.getElementById('cake-inquire');
  const title = document.getElementById('cake-dialog-title');
  const description = document.getElementById('cake-dialog-description');
  const label = document.getElementById('cake-step-label');
  const form = document.getElementById('cake-form');
  const preview = document.getElementById('cake-preview');
  const img = document.getElementById('dialog-cake-image');
  const dialogName = document.getElementById('dialog-cake-name');
  const own = document.getElementById('cake-own-idea');
  const date = document.getElementById('cake-date');
  const guests = document.getElementById('cake-guests');
  const summary = document.getElementById('cake-summary');
  const copyStatus = document.getElementById('copy-status');
  const copyBtn = document.getElementById('cake-copy');
  let selected=-1, myIdea=true, summaryText='', closing=false, closeTimer, returnFocus=opener;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function applySelection(){
    options.forEach((button,i)=>{
      button.toggleAttribute('data-picked',i===selected);
      button.querySelector('.cake-option-status').textContent=i===selected?'✓':'+';
    });
    name.hidden=selected<0;
    name.textContent=selected<0?'':'Inspired by: '+styles[selected].name;
    announcement.textContent=selected<0?'No reference selected.':styles[selected].name+' selected.';
  }
  options.forEach((button,i)=>{button.addEventListener('click',()=>{selected=i;applySelection();openInquiry(button);});button.addEventListener('keydown',e=>{
    let next;
    if(e.key==='ArrowRight'||e.key==='ArrowDown')next=(i+1)%options.length;
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=(i+options.length-1)%options.length;
    else return;
    e.preventDefault();options[next].focus();
  })});
  function todayJackson() {
    const parts = new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const y=parts.find(p=>p.type==='year').value,m=parts.find(p=>p.type==='month').value,d=parts.find(p=>p.type==='day').value;
    return y+'-'+m+'-'+d;
  }
  function reference(){
    img.hidden=myIdea;if(selected>=0)img.src=styles[selected].src;
    dialogName.textContent=myIdea?'Your own design idea':styles[selected].name;
    own.hidden=selected<0;own.textContent=myIdea?'Use selected cake instead':'I have my own idea';
  }
  function stepEntrance(view, direction=1){
    if(reduce.matches)return;
    [title,description,view].forEach((element,i)=>{
      element.getAnimations().forEach(a=>a.cancel());
      element.animate([{opacity:0,transform:'translateX('+direction*12+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:270,delay:i*35,easing:'cubic-bezier(.23,1,.32,1)'});
    });
  }
  function formView(animate=false){
    form.hidden=false;preview.hidden=true;own.hidden=selected<0;
    title.textContent='Tell us about your cake.';
    description.textContent='Have the details ready when you call. The bakery confirms the date, design and price.';
    label.textContent='Step 1 of 2';
    copyStatus.textContent='';
    title.focus({preventScroll:true});panel.scrollTop=0;
    if(animate)stepEntrance(form,-1);
  }
  function clearFlight(){
    if(flightAnimation){flightAnimation.cancel();flightAnimation=null}
    if(flight){flight.remove();flight=null}
    img.classList.remove('receiving-reference');
  }
  /* The chosen photo travels into its thumbnail. The clone is the whole picture, laid exactly over
     the gallery crop, then clipped and scaled to the thumbnail's crop, so neither end jumps. */
  function flyReference(photo,box){
    if(reduce.matches||innerWidth<801||!photo.naturalWidth||!box||box.width<40||box.bottom<0||box.top>innerHeight)return;
    clearFlight();
    const thumb=img.getBoundingClientRect(),panelRect=panel.getBoundingClientRect();
    const tx=thumb.left-(panelRect.left-(innerWidth-panel.offsetWidth)),ty=thumb.top;
    const nw=photo.naturalWidth,nh=photo.naturalHeight,k=Math.max(box.width/nw,box.height/nh),W=nw*k,H=nh*k;
    const pos=getComputedStyle(photo).objectPosition.split(' ').map(v=>parseFloat(v)/100);
    const ox=(W-box.width)*pos[0],oy=(H-box.height)*pos[1];
    const side=Math.min(W,H),cx=(W-side)/2,cy=(H-side)/2,s=thumb.width/side;
    flight=document.createElement('img');flight.alt='';flight.className='cake-flight';flight.src=photo.currentSrc||photo.src;
    Object.assign(flight.style,{left:box.left-ox+'px',top:box.top-oy+'px',width:W+'px',height:H+'px'});
    dialog.append(flight);img.classList.add('receiving-reference');
    flightAnimation=flight.animate([
      {transform:'none',clipPath:`inset(${oy}px ${W-box.width-ox}px ${H-box.height-oy}px ${ox}px)`},
      {transform:`translate(${tx-cx*s-(box.left-ox)}px,${ty-cy*s-(box.top-oy)}px) scale(${s})`,clipPath:`inset(${cy}px ${cx}px ${cy}px ${cx}px)`}
    ],{duration:620,easing:'cubic-bezier(.5,0,.12,1)',fill:'both'});
    flightAnimation.finished.then(clearFlight).catch(()=>{});
  }
  function openInquiry(trigger){
    if(dialog.open||closing)return;returnFocus=trigger||opener;
    const source=selected>=0?options[selected].querySelector('.cake-image img'):null;
    const box=source?.parentElement.getBoundingClientRect();
    myIdea=selected<0;reference();date.min=todayJackson();dialog.classList.remove('is-closing');closing=false;dialog.showModal();formView();
    if(!reduce.matches)dialog.querySelectorAll('#cake-dialog-title,#cake-dialog-description,#cake-form').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,delay:80+i*35,easing:'cubic-bezier(.23,1,.32,1)'}));
    if(source)flyReference(source,box);
  }
  opener.addEventListener('click',()=>openInquiry(opener));
  function closeSheet(){
    if(closing||!dialog.open)return;
    if(reduce.matches){dialog.close();return;}
    closing=true;clearFlight();dialog.classList.add('is-closing');
    const finish=()=>{if(!closing)return;clearTimeout(closeTimer);closing=false;dialog.close();dialog.classList.remove('is-closing');};
    panel.addEventListener('animationend',e=>{if(e.target===panel&&e.animationName==='cake-sheet-out')finish()},{once:true});
    closeTimer=setTimeout(finish,330);
  }
  dialog.querySelector('.dialog-close').addEventListener('click',closeSheet);
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeSheet()});
  dialog.addEventListener('close',()=>{clearFlight();clearTimeout(closeTimer);closing=false;dialog.classList.remove('is-closing');returnFocus.focus({preventScroll:true})});
  dialog.addEventListener('click',e=>{if(e.target===dialog)closeSheet()});
  own.addEventListener('click',()=>{clearFlight();myIdea=!myIdea;reference()});
  date.addEventListener('input',()=>date.setCustomValidity(''));
  guests.addEventListener('input',()=>guests.setCustomValidity(''));
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(date.value<todayJackson()){date.setCustomValidity('Choose today or a future date.');date.reportValidity();return;}
    if(!Number.isSafeInteger(guests.valueAsNumber)||guests.valueAsNumber<1){guests.setCustomValidity('Enter a whole number of guests.');guests.reportValidity();return;}
    const entries=[
      ['Starting from',myIdea?'My own idea':styles[selected].name],
      ['Pickup date',new Intl.DateTimeFormat('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(date.value+'T12:00:00Z'))],
      ['Guests',String(guests.valueAsNumber)],
      ['Message',document.getElementById('cake-message').value.trim()||'None'],
      ['Other details',document.getElementById('cake-notes').value.trim()||'None']
    ];
    summary.replaceChildren();
    entries.slice(1).forEach(([key,value])=>{const row=document.createElement('div');const dt=document.createElement('dt');dt.textContent=key;const dd=document.createElement('dd');dd.textContent=value;row.append(dt,dd);summary.append(row)});
    summaryText='El Triunfo cake inquiry\n'+entries.map(([key,value])=>key+': '+value).join('\n');
    form.hidden=true;preview.hidden=false;own.hidden=true;title.textContent='Your cake details.';description.textContent='Call the bakery to confirm the date, design and price.';label.textContent='Step 2 of 2';copyBtn.textContent='Copy details';title.focus({preventScroll:true});panel.scrollTop=0;stepEntrance(preview,1);
  });
  document.getElementById('cake-edit').addEventListener('click',()=>formView(true));
  copyBtn.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(summaryText);copyBtn.textContent='Copied';copyStatus.textContent='Inquiry copied.'}catch(e){copyStatus.classList.remove('sr-only');copyStatus.textContent='Copy unavailable. You can select the inquiry details above.'}});
})();
