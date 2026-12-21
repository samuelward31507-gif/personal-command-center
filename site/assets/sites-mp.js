/* /sites multi-page: Sam's video slot. Shows the play button until a file is set in data-vsl, then plays with sound on tap. */
(()=>{
  const box=document.querySelector('.vsl-box');if(!box)return;
  const src=box.dataset.vsl,poster=box.dataset.vslPoster,btn=box.querySelector('.vsl-play');
  if(!src){box.classList.add('no-vsl');btn.disabled=true;btn.tabIndex=-1;return}
  const v=document.createElement('video');v.src=src;v.preload='metadata';v.playsInline=true;v.controls=false;v.setAttribute('data-noauto','');if(poster)v.poster=poster;
  box.querySelectorAll('.vsl-pre').forEach(x=>x.remove());box.insertBefore(v,btn);
  btn.addEventListener('click',()=>{v.controls=true;v.play();box.setAttribute('data-playing','')});
})();
