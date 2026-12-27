// Hinges and silhouettes measured on a 1400 x 667 view of flight.webp.
// Each cutout uses only its own bounding rectangle as a moving layer.
(()=>{
 const owl=document.querySelector('#contact .wings');
 const button=owl.querySelector('button'), image=owl.querySelector('img');
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const add=(parent,name)=>{
  const part=document.createElement('span');
  part.className=name;
  parent.append(part);
  return part;
 };
 const rig=add(owl,'guardian');
 rig.setAttribute('aria-hidden','true');
 function cut(parent,name,outline,hinge,mirror=false){
  const pts=outline.map(([x,y])=>[mirror?1400-x:x,y]);
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.min(...ys);
  const w=Math.max(...xs)-x,h=Math.max(...ys)-y;
  const part=add(parent,'plumage '+name);
  Object.assign(part.style,{
   left:x/14+'%',top:y/6.67+'%',width:w/14+'%',height:h/6.67+'%',
   backgroundSize:140000/w+'% '+66700/h+'%',
   backgroundPosition:x*100/(1400-w)+'% '+y*100/(667-h)+'%',
   transformOrigin:((mirror?1400-hinge[0]:hinge[0])-x)*100/w+'% '+(hinge[1]-y)*100/h+'%',
   clipPath:'polygon('+pts.map(([u,v])=>(u-x)*100/w+'% '+(v-y)*100/h+'%').join(',')+')'
  });
  return part;
 }
 const tips=[
  [[0,155],[100,208],[218,241],[280,263],[135,276],[0,238]],
  [[0,95],[108,157],[233,206],[259,244],[120,226],[0,169]],
  [[22,40],[109,103],[226,180],[285,201],[141,176],[70,144],[22,109]],
  [[60,12],[210,66],[276,168],[334,219],[183,188],[116,138],[69,78]]
 ];
 for(const right of [false,true]){
  const wing=add(rig,'pinion');
  wing.style.setProperty('--side',right?-1:1);
  wing.style.transformOrigin=(right?'57%':'43%')+' 47%';
  tips.forEach((points,i)=>{
   const tip=cut(wing,'tip',points,[245,238-i*19],right);
   tip.style.animationDelay=(-i*.19)+'s';
   tip.style.setProperty('--flex',(1+i*.55)+'deg');
  });
  cut(wing,'arm',[[140,142],[242,99],[567,190],[633,273],[647,362],[604,431],[455,469],[110,373],[24,231],[155,256],[154,206],[211,181]], [590,310],right);

  for(let i=0;i<6;i++){
   const spark=add(wing,'cinder');
   spark.style.left=(right?90-i*5:10+i*5)+'%';
   spark.style.top=(42+Math.sin(i*.46)*19)+'%';
   spark.style.animationDelay=(-i*.73)+'s';
   spark.style.animationDuration=(2.9+i*.29)+'s';
  }
 }
 cut(rig,'breast',[[608,277],[792,277],[772,397],[910,481],[720,622],[680,622],[490,481],[628,397]],[700,360]);
 const head=add(rig,'guardian-head');
 cut(head,'face',[[566,126],[834,126],[826,215],[785,256],[813,301],[776,354],[700,383],[624,354],[587,301],[615,256],[574,215]],[700,318]);
 for(const right of [false,true]){
  const eye=add(head,'iris');
  eye.style.left=(right?52.35:47.65)+'%';
  if(right)eye.classList.add('right');
  add(eye,'pupil');
  add(eye,'lid');
 }
 let rect,frame=0,timer;
 function aim(e){
  if(calm.matches||!owl.classList.contains('in-view'))return;
  if(!rect)rect=button.getBoundingClientRect();
  const bound=v=>Math.max(-1,Math.min(1,v));
  const x=bound((e.clientX-rect.left)/rect.width*2-1);
  const y=bound(((e.clientY-rect.top)/rect.height-.42)*2);
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
   head.style.transform='translate('+x*.45+'%,'+y*.55+'%) rotate('+x*5+'deg)';
   head.style.setProperty('--look',x*30+'%');
   head.style.setProperty('--nod',y*25+'%');
  });
 }
 function reset(){
  cancelAnimationFrame(frame);rect=null;
  head.style.cssText='';
  rig.classList.remove('alert');
 }
 button.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'){rig.classList.add('alert');aim(e)}
 });
 button.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')aim(e)});
 button.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')reset()});
 button.addEventListener('click',e=>{
  if(e.pointerType==='mouse'||calm.matches)return;
  clearTimeout(timer);rig.classList.add('alert');
  if(e.detail)aim(e);
  timer=setTimeout(reset,1900);
 });
 window.addEventListener('blur',reset);
 window.addEventListener('resize',reset);
 window.addEventListener('scroll',()=>{rect=null},{passive:true});
 window.addEventListener('musicpulse',e=>{
  if(!calm.matches&&owl.classList.contains('in-view'))rig.style.setProperty('--bass',e.detail);
 });
 let idleTimer, visible=false;
 function perform(){
  if(!visible||calm.matches||document.hidden)return;
  rig.classList.remove('guardian-display');
  void rig.offsetWidth;
  rig.classList.add('guardian-display');
 }
 function schedule(){
  clearInterval(idleTimer);
  if(visible&&!calm.matches&&!document.hidden){
   perform();
   idleTimer=setInterval(perform,18000);
  }
 }
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(!visible){reset();rig.style.removeProperty('--bass');rig.classList.remove('guardian-display')}
  schedule();
 },{threshold:0.35}).observe(owl);
 document.addEventListener('visibilitychange',schedule);
 calm.addEventListener('change',schedule);
 const ready=()=>owl.classList.add('rigged');
 if(image.naturalWidth)ready();else image.addEventListener('load',ready,{once:true});
})();
