(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
// builder
const pv=$('[data-pv]'),w=$('#w'),fm=$('[data-fm]');
const fit=()=>{const t=(w.value.trim()||'Your words').toUpperCase();pv.textContent=t;const bw=pv.parentElement.clientWidth*.58;const longest=Math.max(...t.split(' ').map(x=>x.length),4);pv.style.setProperty('--fs',Math.max(18,Math.min(bw*.26,bw/(longest*.74)))+'px')};
w.addEventListener('input',()=>{stop();fit()});addEventListener('resize',fit);fit();
// sample words cycle until the customer starts customizing
const demo=[['MAMA','#ffffff'],['GRANDMA','#f2a7bf'],['MINI ME','#c7aef0'],['AUNTIE','#2fa6a0'],['BIRTHDAY GIRL','#e5457a']];let di=0,timer=null,live=true;
const swap=()=>{if(!live)return;di=(di+1)%demo.length;pv.classList.add('out');setTimeout(()=>{if(!live)return;w.value=demo[di][0];pv.style.setProperty('--c',demo[di][1]);$$('.sw button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.c===demo[di][1]));fit();pv.classList.remove('out')},320)};
const go=()=>{if(timer||!live||matchMedia('(prefers-reduced-motion: reduce)').matches)return;timer=setInterval(swap,2300)};
function stop(){if(!live)return;live=false;clearInterval(timer);pv.classList.remove('out')}
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)go();else{clearInterval(timer);timer=null}}),{threshold:.35}).observe($('.pv'));
['focus','pointerdown'].forEach(ev=>w.addEventListener(ev,stop));
$$('.sw button').forEach(b=>b.addEventListener('click',()=>{stop();$$('.sw button').forEach(x=>x.setAttribute('aria-pressed',x===b));pv.style.setProperty('--c',b.dataset.c)}));
$$('.sz button').forEach(b=>b.addEventListener('click',()=>{stop();$$('.sz button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('[data-pvsize]').textContent='Size '+b.textContent}));
const cols={'#ffffff':'White','#f2a7bf':'Rose','#e5457a':'Pink','#2fa6a0':'Teal','#c7aef0':'Lavender','#24172e':'Black'};
$('[data-addc]').onclick=()=>{stop();const szb=$('.sz button[aria-pressed=true]'),cb=$('.sw button[aria-pressed=true]');MM.add({id:'custom-crewneck',size:szb?szb.textContent:'M',words:(w.value.trim()||'Your words'),color:cb.dataset.c,colorName:cols[cb.dataset.c]})};
$('[data-rq]').onclick=e=>{const f=$('[data-rqf]');f.hidden=!f.hidden;e.currentTarget.setAttribute('aria-expanded',!f.hidden);if(!f.hidden)$('#n').focus()};
fm.addEventListener('submit',e=>{e.preventDefault();const n=$('#n'),t=$('#t');for(const f of [n,t]){if(!f.value.trim()){f.focus();f.style.borderColor='#e5457a';return}}fm.classList.add('done')});
// rail

})();
