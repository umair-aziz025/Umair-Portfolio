// Contact plays a real, reversible excerpt from the original closing owl film.
// The still is the exact first frame, so no feather cutouts or painted eyes are needed.
(()=>{
 'use strict';
 const owl=document.querySelector('#contact .wings');
 if(!owl || !('IntersectionObserver' in window))return;
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const video=document.createElement('video');
 video.className='guardian-film';
 video.muted=true;
 video.defaultMuted=true;
 video.playsInline=true;
 video.preload='none';
 video.setAttribute('aria-hidden','true');
 owl.insertBefore(video,owl.querySelector('.owl-glow'));
 const restMs=15000, entryMs=350;
 let inView=false, failed=false, playing=false, timer=0, run=0;
 function eligible(){
  return inView && !calm.matches && !document.hidden && !failed;
 }
 function clear(){clearTimeout(timer);timer=0}
 function stop(){
  clear();++run;playing=false;
  owl.classList.remove('guardian-playing');
  video.pause();
  if(video.readyState)video.currentTime=0;
 }
 function schedule(delay){
  clear();
  if(eligible())timer=setTimeout(perform,delay);
 }
 function perform(){
  timer=0;
  if(!eligible()||playing)return;
  if(document.body.classList.contains('menu-open')||document.querySelector('dialog[open]')){
   schedule(1000);return;
  }
  if(!video.src)video.src='media/guardian-awakening.mp4';
  if(video.readyState)video.currentTime=0;
  const token=++run;
  playing=true;
  video.play().catch(()=>{
   if(token!==run)return;
   stop();schedule(restMs);
  });
 }
 video.addEventListener('playing',()=>{
  const token=run;
  const reveal=()=>{
   if(token===run && playing && eligible() && !video.paused){
    owl.classList.add('guardian-playing');
   }
  };
  if('requestVideoFrameCallback' in video)video.requestVideoFrameCallback(reveal);
  else reveal();
 });
 video.addEventListener('ended',()=>{stop();schedule(restMs)});
 video.addEventListener('error',()=>{failed=true;stop()});
 new IntersectionObserver(([entry])=>{
  const visible=entry.isIntersecting && entry.intersectionRatio>=.35;
  if(visible===inView)return;
  inView=visible;
  stop();
  if(inView)schedule(entryMs);
 },{threshold:[0,.35]}).observe(owl);
 document.addEventListener('visibilitychange',()=>{
  stop();if(eligible())schedule(entryMs);
 });
 calm.addEventListener('change',()=>{
  stop();if(eligible())schedule(entryMs);
 });
 window.addEventListener('pagehide',stop);
 window.addEventListener('pageshow',()=>{if(eligible()&&!playing)schedule(entryMs)});
})();
