// Contact plays a real, reversible excerpt from the original closing owl film.
// The exact resting frame also supports subtle, seamless pixel-based eye and head tracking.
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
 // Warp the actual feather and pupil pixels with a continuous spatial field.
 // No separate eye shapes, cutouts, solid glow strips, or detached head layers.
 function createGaze(){
  const img=owl.querySelector('img');
  const canvas=document.createElement('canvas');
  canvas.className='guardian-gaze';
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx)return {wake(){},pause(){}};
  const W=896,H=504,X=346,Y=119,PW=204,PH=210,CX=448,CY=221;
  let source,patch,weights,raf=0,last=0,lookX=0,lookY=0,aimX=0,aimY=0,active=false,touchUntil=0;
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  function falloff(d,inner){
   const t=clamp((d-inner)/(1-inner),0,1);
   return 1-t*t*(3-2*t);
  }
  function paint(x,y){
   const data=patch.data, src=source.data;
   let j=0;
   for(let v=0;v<PH;v++)for(let u=0;u<PW;u++,j++){
    const px=X+u,py=Y+v,w=weights[j],dx=px-CX,dy=py-CY;
    // Head yaw compresses the face asymmetrically as the original feathers turn.
    const yaw=x*0.045,turn=x*0.035;
    let sx=px-w*(x*11+dy*turn-dx*(Math.abs(x)*.045+yaw*dx/82));
    let sy=py-w*(y*4.5-dx*turn);
    // Shift the original pupil pixels within the irises, with zero displacement at the rims.
    const ey=(sy-220.5)/8.5;
    const e1=(sx-429)/10.5,e2=(sx-466)/10.5;
    const ew=Math.max(falloff(e1*e1+ey*ey,.12),falloff(e2*e2+ey*ey,.12));
    sx=clamp(sx-x*2.6*ew,0,W-2);sy=clamp(sy-y*1.7*ew,0,H-2);
    const ix=Math.floor(sx),iy=Math.floor(sy),fx=sx-ix,fy=sy-iy;
    const a=(iy*W+ix)*4,b=a+W*4,o=j*4;
    for(let k=0;k<3;k++){
     const top=src[a+k]+(src[a+4+k]-src[a+k])*fx;
     const bottom=src[b+k]+(src[b+4+k]-src[b+k])*fx;
     data[o+k]=top+(bottom-top)*fy;
    }
    data[o+3]=255;
   }
   ctx.putImageData(patch,X,Y);
  }
  function ready(){
   if(img.naturalWidth!==W||img.naturalHeight!==H)return;
   canvas.width=W;canvas.height=H;
   try{
    ctx.drawImage(img,0,0);
    source=ctx.getImageData(0,0,W,H);
    patch=ctx.createImageData(PW,PH);
    weights=new Float32Array(PW*PH);
    for(let v=0;v<PH;v++)for(let u=0;u<PW;u++){
     const dx=(X+u-CX)/91,dy=(Y+v-CY)/97;
     weights[v*PW+u]=falloff(dx*dx+dy*dy,.22);
    }
   }catch{source=null;return}
   owl.insertBefore(canvas,video);
   wake();
  }
  function available(){return source&&inView&&!playing&&!calm.matches&&!document.hidden}
  function tick(now){
   raf=0;
   if(!available()){pause();return}
   raf=requestAnimationFrame(tick);
   if(now-last<32)return;
   last=now;
   if(touchUntil&&now>touchUntil){active=false;touchUntil=0}
   const t=now/1000;
   // An unoccupied owl occasionally glances to either side; pointer motion takes over.
   const targetX=active?aimX:Math.sin(t*.76)*.36;
   const targetY=active?aimY:Math.sin(t*.46)*.13;
   lookX+=(targetX-lookX)*.19;lookY+=(targetY-lookY)*.19;
   paint(lookX,lookY);
   owl.classList.add('guardian-tracking');
  }
  function wake(){if(available()&&!raf)raf=requestAnimationFrame(tick)}
  function pause(){
   cancelAnimationFrame(raf);raf=0;last=0;
   owl.classList.remove('guardian-tracking');
  }
  function aim(e){
   if(!inView||calm.matches)return;
   const r=owl.getBoundingClientRect();
   aimX=clamp((e.clientX-r.left-r.width*.5)/(r.width*.42),-1,1);
   aimY=clamp((e.clientY-r.top-r.height*.44)/(r.height*.42),-1,1);
   active=true;wake();
  }
  function release(){active=false;touchUntil=0}
  window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){touchUntil=0;aim(e)}},{passive:true});
  owl.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){aim(e);touchUntil=performance.now()+1200}},{passive:true});
  document.documentElement.addEventListener('pointerleave',release);
  window.addEventListener('blur',release);
  window.addEventListener('scroll',release,{passive:true});
  if(img.complete&&img.naturalWidth)ready();else img.addEventListener('load',ready,{once:true});
  return {wake,pause};
 }
 const gaze=createGaze();
 function eligible(){
  return inView && !calm.matches && !document.hidden && !failed;
 }
 function clear(){clearTimeout(timer);timer=0}
 function stop(){
  clear();++run;playing=false;
  owl.classList.remove('guardian-playing');
  video.pause();
  if(video.readyState)video.currentTime=0;
  gaze.pause();gaze.wake();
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
  gaze.pause();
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
