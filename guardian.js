// Contact plays a real, reversible excerpt from the original closing owl film.
// The exact resting frame also supports subtle, seamless pixel-based eye and head tracking.
(()=>{
 'use strict';
 const owl=document.querySelector('#contact .wings');
 if(!owl || !('IntersectionObserver' in window))return;
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const compact=matchMedia('(pointer: coarse), (max-width: 760px)');
 const video=document.createElement('video');
 video.className='guardian-film';
 video.muted=true;
 video.defaultMuted=true;
 video.playsInline=true;
 video.preload='none';
 // Explicit attributes are important for inline muted playback on iOS.
 video.setAttribute('muted','');
 video.setAttribute('playsinline','');
 video.setAttribute('webkit-playsinline','');
 video.setAttribute('aria-hidden','true');
 owl.insertBefore(video,owl.querySelector('.owl-glow'));
 const restMs=15000, entryMs=()=>compact.matches?70:350;
 let inView=false, failed=false, playing=false, timer=0, run=0, nextPlayAt=0;
 let playWatch=0, fallbackStart=null;
 // The hero uses a four-second amber pulse and bass-driven enlargement.
 // Track the actual iris positions in the closing film (sampled from its frames).
 const eyeTrack=[
  [428,223,467,223],[428,224,467,223],[428,224,468,223],
  [426,224,468,224],[427,225,468,225],[426,226,469,226],
  [424,226,470,226],[422,225,473,225],[416,223,478,224],
  [412,223,487,222],[391,223,497,227],[377,227,509,230],
  [360,231,530,233],[347,232,537,236],[344,231,532,234],
  [344,231,530,234],[352,235,534,236],[355,227,528,234],
  [378,228,508,230],[391,223,495,227],[408,222,487,222],
  [415,222,478,223],[421,224,473,225],[424,225,470,226],
  [426,226,468,226],[427,226,468,225],[427,225,468,224],
  [427,224,468,224],[427,224,468,223],[427,224,468,223]
 ];
 const clampEye=(v,a,b)=>Math.max(a,Math.min(b,v));
 let beat=0,eyeFrame=0;
 const eyeLight=document.createElement('span');
 eyeLight.className='guardian-eye-light';
 eyeLight.setAttribute('aria-hidden','true');
 owl.insertBefore(eyeLight,owl.querySelector('.owl-glow'));
 // Forehead pathways follow the seams of the closing owl's metal plates.
 // The coordinates are in its close-up reference pose; the eye track supplies
 // the translation and scale for every frame, including the resting gaze.
 function createCircuit(){
  const canvas=document.createElement('canvas');
  canvas.className='guardian-circuits';
  canvas.setAttribute('aria-hidden','true');
  canvas.width=896;canvas.height=504;
  const ctx=canvas.getContext('2d');
  if(!ctx)return {draw(){},clear(){}};
  owl.insertBefore(canvas,eyeLight);
  const raw=[
   // Crown to brow: routed branches through the central overlapping plates.
   {delay:0,points:[[408,71],[412,81],[404,94],[410,108],[404,120],[414,136],[428,147],[432,164],[441,177]]},
   {delay:.035,points:[[482,71],[477,83],[486,96],[479,113],[484,124],[473,138],[462,149],[459,164],[449,177]]},
   {delay:.025,points:[[444,60],[444,78],[437,87],[442,96],[438,112],[447,125],[445,147]]},
   {delay:.07,points:[[457,65],[460,86],[451,97],[455,110],[452,120]]},
   {delay:.12,points:[[380,85],[387,97],[381,111],[389,121],[389,137],[405,151],[411,165]]},
   {delay:.15,points:[[505,87],[497,98],[504,111],[496,124],[497,138],[483,151],[478,165]]},
   // Forks spread around the brows and travel down the outer cheek feathers.
   {delay:.18,points:[[389,137],[376,141],[367,151],[349,158],[341,170]]},
   {delay:.21,points:[[497,138],[510,144],[520,154],[537,160],[548,171]]},
   {delay:.25,points:[[319,185],[308,196],[311,207],[302,219],[306,232]]},
   {delay:.27,points:[[577,185],[586,196],[582,209],[591,221],[587,234]]},
   {delay:.36,points:[[307,239],[321,248],[335,247],[347,260],[363,259],[370,270],[382,278]]},
   {delay:.39,points:[[586,240],[572,250],[558,249],[547,260],[532,260],[523,272],[512,280]]},
   {delay:.44,points:[[321,248],[312,261],[312,275],[300,288],[300,305],[290,317]]},
   {delay:.46,points:[[572,250],[581,264],[580,278],[591,290],[590,306],[600,318]]},
   {delay:.52,points:[[347,278],[341,293],[349,308],[344,321],[357,337]]},
   {delay:.54,points:[[546,278],[553,293],[545,308],[550,321],[537,337]]}
  ];
  const routes=raw.map(({points,delay})=>{
   let lengths=[0];
   for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
   return {points,lengths,total:lengths[lengths.length-1],delay};
  });
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  function path(route,from,to){
   const {points,lengths,total}=route;
   const a=clamp(from,0,1)*total,b=clamp(to,0,1)*total;
   if(b-a<.15)return false;
   ctx.beginPath();
   let started=false;
   for(let i=1;i<points.length;i++){
    const low=lengths[i-1],high=lengths[i];
    if(high<a||low>b)continue;
    const p=points[i-1],q=points[i],d=high-low;
    const s=clamp((a-low)/d,0,1),e=clamp((b-low)/d,0,1);
    const x=p[0]+(q[0]-p[0])*s,y=p[1]+(q[1]-p[1])*s;
    if(!started){ctx.moveTo(x,y);started=true}
    ctx.lineTo(p[0]+(q[0]-p[0])*e,p[1]+(q[1]-p[1])*e);
   }
   return started;
  }
  function clear(){
   ctx.setTransform(1,0,0,1,0,0);
   ctx.clearRect(0,0,896,504);
  }
  function draw(lx,ly,rx,ry,phase,intensity){
   clear();
   if(intensity<.015)return;
   const scale=(rx-lx)/172,midX=(lx+rx)/2,midY=(ly+ry)/2;
   ctx.setTransform(scale,0,0,scale,midX-446*scale,midY-223*scale);
   ctx.lineCap='round';ctx.lineJoin='round';
   for(const route of routes){
    const p=((phase-route.delay)%1+1)%1;
    const lead=p*1.75-.18,tail=lead-.54;
    // A faint amber afterglow follows the travelling charge. Nothing is painted
    // across the pupils or wings, and the brighter portions are narrow traces.
    if(path(route,tail-.10,lead)){
     ctx.globalAlpha=intensity*.28;ctx.lineWidth=7.0;
     ctx.shadowColor='#ff6b12';ctx.shadowBlur=8*scale;ctx.strokeStyle='#e86c1a';ctx.stroke();
     ctx.globalAlpha=intensity*.50;ctx.lineWidth=2.6;
     ctx.shadowBlur=4*scale;ctx.strokeStyle='#ff9a36';ctx.stroke();
     ctx.globalAlpha=intensity*.94;ctx.lineWidth=1.05;
     ctx.shadowBlur=1.8*scale;ctx.strokeStyle='#ffe1a0';ctx.stroke();
    }
    // A small brighter leading edge makes the light travel rather than flash.
    if(path(route,lead-.12,lead)){
     ctx.globalAlpha=intensity*.70;ctx.lineWidth=1.35;
     ctx.shadowBlur=5*scale;ctx.strokeStyle='#fff2c4';ctx.stroke();
    }
   }
   ctx.globalAlpha=1;ctx.shadowBlur=0;
  }
  return {draw,clear};
 }
 const circuit=createCircuit();
 const smooth=(a,b,v)=>{const t=clampEye((v-a)/(b-a),0,1);return t*t*(3-2*t)};
 // Actual iris centers/radii measured from the closing film's orange iris arcs.
 // Unlike the earlier light-centroid track, these locate the dark pupil center.
 const irisTrack=[
  [428,219.9,6.5,466.5,219.4,7],
  [428,219.9,6.5,466.5,219.4,7],
  [428,219.9,6.5,466.5,219.4,7],
  [427.5,221.4,6,466.5,220.4,7],
  [427,221.9,6.5,467,220.9,7.5],
  [426.5,221.4,7,467.5,222.4,7],
  [425,221.9,7.5,469,221.9,7.5],
  [422.5,220.4,8,471.5,220.4,8],
  [417.5,217.4,10,476.5,218.4,10],
  [411,215.9,12.5,483,216.9,12.5],
  [397.5,214.4,18,497,215.9,17.5],
  [384.5,215.4,22,511.5,216.4,22],
  [368,215.9,27.5,527.5,215.4,28],
  [358.5,216.4,31,536.5,215.4,32],
  [354.5,215.4,30,539.5,215.4,30],
  [354.5,215.4,30,539.5,215.4,30],
  [358.5,216.4,31,536,214.9,32.5],
  [368,215.9,27.5,527.5,215.4,28],
  [384.5,215.4,22,511,214.9,22.5],
  [398,214.9,17.5,497,215.9,17.5],
  [411,215.9,12.5,483,216.9,12.5],
  [417.5,217.4,10,476.5,218.4,10],
  [422.5,220.4,8,471.5,220.4,8],
  [425,221.9,7.5,469,221.9,7.5],
  [426.5,222.4,7,467.5,222.4,7],
  [427,221.9,6.5,467.5,221.4,7],
  [427,220.9,6.5,467,220.9,6.5],
  [427.5,221.4,6,466.5,220.4,7],
  [428,219.9,6.5,466.5,219.4,7],
  [428,219.9,6.5,466.5,219.4,7]
 ];
 function irisAt(t){
  const i=clampEye(t*5,0,irisTrack.length-1),a=irisTrack[Math.floor(i)],b=irisTrack[Math.min(irisTrack.length-1,Math.ceil(i))],q=i%1;
  return a.map((v,k)=>v+(b[k]-v)*q);
 }
 // Rotate the existing radial iris texture, only where the source eye is amber.
 // Preserve the original dark pupil and eyelid pixels, even while the eye narrows.
 function createIris(){
  const layer=document.createElement('canvas');
  layer.className='guardian-irises';
  layer.setAttribute('aria-hidden','true');
  layer.width=896;layer.height=504;
  const ctx=layer.getContext('2d');
  const sample=document.createElement('canvas');
  sample.width=88;sample.height=88;
  const read=sample.getContext('2d',{willReadFrequently:true});
  if(!ctx||!read)return {draw(){},clear(){}};
  owl.insertBefore(layer,eyeLight);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
  const tau=Math.PI*2;
  const amber=(r,g,b)=>smooth(120,180,r)*smooth(12,37,g-b)*smooth(8,24,r-g);
  function clear(){ctx.clearRect(0,0,896,504)}
  function draw(source,track,now,openness=1,charge=1,scene=1){
   clear();
   const phase=now/1000*tau/3.8;
   const breathing=eyePulse(now);
   for(let side=0;side<2;side++){
    const cx=track[side*3],cy=track[side*3+1],radius=track[side*3+2];
    const pad=Math.min(42,Math.ceil(radius*1.14+2)),size=pad*2+1;
    const x0=Math.floor(cx-pad),y0=Math.floor(cy-pad),mx=cx-x0,my=cy-y0;
    if(radius<3||x0<0||y0<0||x0+size>896||y0+size>504)continue;
    let src;
    try{
     read.clearRect(0,0,88,88);
     read.drawImage(source,x0,y0,size,size,0,0,size,size);
     src=read.getImageData(0,0,size,size).data;
    }catch{return}
    const output=ctx.createImageData(size,size),dst=output.data;
    const spin=(side===0?1:-1)*phase+side*.9;
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
     const k=(y*size+x)*4,dx=x-mx,dy=y-my;
     const rho=Math.hypot(dx,dy)/radius;
     if(rho<.25||rho>1.17)continue;
     const r=src[k],g=src[k+1],b=src[k+2];
     const irisColor=Math.max(amber(r,g,b),smooth(105,165,r)*smooth(7,27,g-b)*smooth(5,22,r-g));
     const mask=irisColor*smooth(.25,.42,rho)*(1-smooth(.98,1.17,rho));
     if(mask<.02)continue;
     const theta=Math.atan2(dy,dx);
     // Re-map the visible lower arc so rotating texture cannot pull an eyelid
     // into the iris. The ring's own radial amber streaks supply the detail.
     const arc=Math.PI*.90;
     const a=((theta+spin)%arc+arc)%arc+Math.PI*.05;
     const distance=radius*clamp(rho*(.97+.065*breathing),.38,1);
     const sx=clamp(mx+Math.cos(a)*distance,0,size-2),sy=clamp(my+Math.sin(a)*distance,0,size-2);
     const ix=sx|0,iy=sy|0,fx=sx-ix,fy=sy-iy;
     const p=(iy*size+ix)*4,q=p+size*4;
     const sampleColor=c=>{
      const top=src[p+c]+(src[p+4+c]-src[p+c])*fx;
      const bot=src[q+c]+(src[q+4+c]-src[q+c])*fx;
      return top+(bot-top)*fy;
     };
     const rr=sampleColor(0),gg=sampleColor(1),bb=sampleColor(2);
     const blend=.90*amber(rr,gg,bb);
     const sweep=Math.pow(.5+.5*Math.cos(theta-spin),5);
     const follow=Math.pow(.5+.5*Math.cos(theta-spin+1.25),3);
     const shine=(.32+.14*breathing+.14*beat)*sweep+.09*follow;
     const dark=.22*(1-sweep);
     const baseR=r+(rr-r)*blend,baseG=g+(gg-g)*blend,baseB=b+(bb-b)*blend;
     const fullR=baseR*(1-dark)+(255-baseR)*shine;
     const fullG=baseG*(1-dark)+(228-baseG)*shine;
     const fullB=baseB*(1-dark)+(121-baseB)*shine*.66;
     // Boot sequence from the hero: thin crescents ignite in opposite directions,
     // sweep around the real iris, then expand inward to a complete amber ring.
     const direction=side===0?1:-1;
     const wrap=v=>((v%tau)+tau)%tau;
     const travel=wrap((theta-Math.PI*.48)*direction-charge*1.65);
     const extent=charge*tau*1.32;
     const sweepOn=1-smooth(extent-.22,extent+.13,travel);
     const rim=smooth(.80-charge*.38,.86-charge*.38,rho);
     const inner=smooth(.22,.37,charge)*(1-smooth(.64,.86,charge))*
      Math.exp(-Math.pow((rho-.62)/.065,2))*
      (1-smooth(extent*.72-.15,extent*.72+.2,wrap(travel+2.5)));
     const complete=smooth(.72,1,charge);
     const lit=clamp((sweepOn*rim+inner)*(1-complete)+complete,0,1)*
      smooth(0,.055,charge)*openness;
     // The source remains textured even when the iris powers off; a real
     // narrowed eyelid is never replaced by a painted black disk.
     const dim=.045+.075*scene;
     dst[k]=r*dim+(fullR-r*dim)*lit;
     dst[k+1]=g*dim+(fullG-g*dim)*lit;
     dst[k+2]=b*dim+(fullB-b*dim)*lit;
     dst[k+3]=Math.round(mask*255);
    }
    ctx.putImageData(output,x0,y0);
   }
  }
  return {draw,clear};
 }
 const irises=createIris();
 function eyePulse(now){
  // Match the hero's 0.24 -> 1 -> 0.24 breathing light.
  const t=now/4000%1;
  return .24+.76*Math.pow(Math.sin(Math.PI*t),1.2);
 }
 window.addEventListener('musicpulse',e=>{beat=clampEye(Number(e.detail)||0,0,1)});
 function lightEyes(lx,ly,rx,ry,now,openness=1){
  const pulse=eyePulse(now),r=Math.max(5,(rx-lx)*.19);
  const core=r*.19*(.8+.35*pulse)*(1+beat*1.4);
  const halo=r*(1.45+.24*pulse+.35*beat);
  const p=(x,y)=> (x/896*100).toFixed(3)+'% '+(y/504*100).toFixed(3)+'%';
  const size=(x,y)=> (x/896*100).toFixed(3)+'% '+(y/504*100).toFixed(3)+'%';
  const style=eyeLight.style;
  style.setProperty('--eye-left',p(lx,ly));
  style.setProperty('--eye-right',p(rx,ry));
  style.setProperty('--eye-core',size(core,core*.84));
  style.setProperty('--eye-halo',size(halo,halo*.76));
  style.opacity=String(openness*clampEye(.24+pulse*.60+beat*.22,0,1));
 }
 function hideEyeLight(){
  cancelAnimationFrame(eyeFrame);eyeFrame=0;eyeLight.style.opacity='0';
  video.style.filter='';circuit.clear();irises.clear();
 }
 // Match the reference's dark awakening, clockwise/counter-clockwise iris
 // scan, fully lit face, and natural blink. Keep the original film timing.
 function filmStage(t){
  const scene=1-.90*smooth(1.12,1.96,t)*(1-smooth(2.20,2.66,t));
  const charge=clampEye(1-smooth(1.20,1.98,t)+smooth(2.00,2.60,t),0,1);
  const openness=1-smooth(2.67,2.92,t)*(1-smooth(2.98,3.24,t));
  return {scene,charge,openness};
 }
 function filmEyes(now){
  eyeFrame=0;
  if(!playing||video.paused||!inView||calm.matches||document.hidden){hideEyeLight();return}
  const t=video.currentTime,index=clampEye(t*5,0,eyeTrack.length-1);
  const i=Math.floor(index),q=index-i,a=eyeTrack[i],b=eyeTrack[Math.min(i+1,eyeTrack.length-1)];
  const p=a.map((v,k)=>v+(b[k]-v)*q);
  const {scene,charge,openness}=filmStage(t);
  video.style.filter='brightness('+scene.toFixed(3)+')';
  // No false glow while the rings are dark or the eyelids are closing.
  lightEyes(...p,now,openness*smooth(.55,.97,charge));
  if(video.readyState>=2)irises.draw(video,irisAt(t),now,openness,charge,scene);
  const energy=smooth(2.37,2.67,t)*(1-smooth(3.55,4.45,t));
  circuit.draw(...p,(t-1.55)/2,energy*(.88+beat*.12));
  eyeFrame=requestAnimationFrame(filmEyes);
 }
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
  const WY=420, root=102, wingWidth=X;
  let wingStart=0,wingPatches,wingFade;
  const wingShift=new Float32Array(wingWidth),wingFlex=new Float32Array(wingWidth);
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  function falloff(d,inner){
   const t=clamp((d-inner)/(1-inner),0,1);
   return 1-t*t*(3-2*t);
  }
  // Vertical texture displacement across each full wing. Its weight is zero at
  // the shoulder and the image edges, so feathers bend together without seams.
  function paintWings(now){
   if(!wingStart)wingStart=now;
   const age=now-wingStart,phase=age/3600*Math.PI*2;
   const ease=n=>{n=clamp(n,0,1);return n*n*(3-2*n)};
   const settling=nextPlayAt?ease((nextPlayAt-now)/500):1;
   const gain=ease(age/650)*settling;
   const src=source.data, stride=W*4;
   for(let side=0;side<2;side++){
    const left=side===0,ox=left?0:X+PW;
    const patch=wingPatches[side],data=patch.data;
    for(let u=0;u<wingWidth;u++){
     const px=ox+u;
     const d=clamp((Math.abs(px-CX)-root)/(CX-root),0,1);
     const weight=d*d*(3-2*d);
     const wave=phase-d*.48+(left?-.065:.065);
     // Slight phase lag toward the tips gives a flexible feathered stroke.
     wingShift[u]=gain*weight*((34+beat*5)*Math.sin(wave)+4*d*Math.sin(2*wave));
     wingFlex[u]=gain*weight*.035*Math.sin(wave+.8);
    }
    let o=0;
    for(let y=0;y<WY;y++){
     const f=wingFade[y],dy=y-CY,base=ox*4;
     for(let u=0;u<wingWidth;u++,o+=4){
      let sy=y-(wingShift[u]+dy*wingFlex[u])*f;
      if(sy<0)sy=0;else if(sy>H-2)sy=H-2;
      const iy=sy|0,q=sy-iy,a=iy*stride+base+u*4,b=a+stride;
      data[o]=src[a]+(src[b]-src[a])*q;
      data[o+1]=src[a+1]+(src[b+1]-src[a+1])*q;
      data[o+2]=src[a+2]+(src[b+2]-src[a+2])*q;
      data[o+3]=255;
     }
    }
    ctx.putImageData(patch,ox,0);
   }
  }
  function paint(x,y,pulse){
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
    const center=sx<CX?429:466;
    // Expand the real iris texture, then return it to size; keep the feather edge anchored.
    const expand=(.025+.16*pulse+.10*beat)*ew;
    sx=clamp(sx-(sx-center)*expand-x*2.6*ew,0,W-2);
    sy=clamp(sy-(sy-220.5)*expand-y*1.7*ew,0,H-2);
    const ix=Math.floor(sx),iy=Math.floor(sy),fx=sx-ix,fy=sy-iy;
    const a=(iy*W+ix)*4,b=a+W*4,o=j*4;
    for(let k=0;k<3;k++){
     const top=src[a+k]+(src[a+4+k]-src[a+k])*fx;
     const bottom=src[b+k]+(src[b+4+k]-src[b+k])*fx;
     data[o+k]=top+(bottom-top)*fy;
    }
    const amber=clamp((data[o]-data[o+2]*1.55-22)/100,0,1);
    const lit=ew*amber*(.10+.38*pulse+.35*beat);
    // Increase existing amber luminance instead of covering the pupil or drawing a flat eye.
    data[o]+=(255-data[o])*lit;
    data[o+1]+=(204-data[o+1])*lit*.72;
    data[o+2]+=(100-data[o+2])*lit*.22;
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
    wingPatches=[ctx.createImageData(wingWidth,WY),ctx.createImageData(wingWidth,WY)];
    wingFade=Float32Array.from({length:WY},(_,y)=>{
     const v=clamp(Math.min(y/48,(WY-1-y)/65),0,1);
     return v*v*(3-2*v);
    });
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
   if(now-last<(compact.matches?42:32))return;
   last=now;
   if(touchUntil&&now>touchUntil){active=false;touchUntil=0}
   const t=now/1000;
   // On browsers that decline autoplay, use the same real feather/iris artwork
   // for an animated awakening, rather than leaving the owl motionless.
   if(fallbackStart===-1)fallbackStart=now;
   let boot=fallbackStart===null?null:(now-fallbackStart)/1000;
   if(boot!==null&&boot>=5.9){fallbackStart=null;boot=null;schedule(restMs)}
   // An unoccupied owl occasionally glances to either side; pointer motion takes over.
   const targetX=boot!==null?Math.sin(boot*2.1)*.64:active?aimX:Math.sin(t*.76)*.36;
   const targetY=boot!==null?Math.sin(boot*1.42)*.27:active?aimY:Math.sin(t*.46)*.13;
   lookX+=(targetX-lookX)*.19;lookY+=(targetY-lookY)*.19;
   const pulse=eyePulse(now);
   paintWings(now);
   paint(lookX,lookY,pulse);
   const eyes=[428+12*lookX,223+4.5*lookY+.7*lookX,467+12*lookX,223+4.5*lookY-.7*lookX];
   const stage=boot===null?{scene:1,charge:1,openness:1}:filmStage(boot);
   if(canvas.style)canvas.style.filter=stage.scene===1?'':'brightness('+stage.scene.toFixed(3)+')';
   lightEyes(...eyes,now,stage.openness*smooth(.55,.97,stage.charge));
   // The resting artwork is already warped by the cursor gaze, so the iris
   // animation follows that same source rather than drawing a detached eye.
   irises.draw(canvas,[eyes[0],eyes[1]-3.2,7,eyes[2],eyes[3]-3.6,7.3],now,stage.openness,stage.charge,stage.scene);
   const energy=boot===null?.62+beat*.20:smooth(2.37,2.67,boot)*(1-smooth(3.55,4.45,boot));
   circuit.draw(...eyes,boot===null?now/4000:boot/2,energy);
   owl.classList.add('guardian-tracking');
  }
  function wake(){if(available()&&!raf)raf=requestAnimationFrame(tick)}
  function pause(){
   cancelAnimationFrame(raf);raf=0;last=0;wingStart=0;
   if(canvas.style)canvas.style.filter='';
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
  return inView && !calm.matches && !document.hidden;
 }
 function clear(){clearTimeout(timer);timer=0;nextPlayAt=0}
 function clearPlayWatch(){clearTimeout(playWatch);playWatch=0}
 function stop(){
  clear();clearPlayWatch();++run;playing=false;fallbackStart=null;
  owl.classList.remove('guardian-playing');
  video.pause();
  if(video.readyState)video.currentTime=0;
  hideEyeLight();gaze.pause();gaze.wake();
 }
 function schedule(delay){
  clear();
  if(eligible()){
   nextPlayAt=performance.now()+delay;
   timer=setTimeout(perform,delay);
  }
 }
 function prepare(){
  if(calm.matches||document.hidden||failed)return;
  video.preload='auto';
  if(!video.src)video.src='media/guardian-awakening.mp4';
 }
 function fallback(){
  stop();
  if(!eligible())return;
  // Set the clock from the first drawn frame, even if the image is still decoding.
  fallbackStart=-1;
  gaze.wake();
 }
 function perform(){
  timer=0;nextPlayAt=0;
  if(!eligible()||playing||fallbackStart!==null)return;
  if(document.body.classList.contains('menu-open')||document.querySelector('dialog[open]')){
   schedule(250);return;
  }
  if(failed){fallback();return}
  prepare();
  if(video.readyState)video.currentTime=0;
  const token=++run;
  playing=true;
  hideEyeLight();gaze.pause();
  // A mobile browser can leave play() pending or block it (e.g. low power mode).
  // Do not leave a still owl waiting for the next 15-second replay.
  playWatch=setTimeout(()=>{if(token===run&&playing)fallback()},compact.matches?3200:6500);
  try{
   Promise.resolve(video.play()).catch(()=>{if(token===run&&playing)fallback()});
  }catch{if(token===run&&playing)fallback()}
 }
 function reveal(token){
  if(token===run&&playing&&eligible()&&!video.paused){
   clearPlayWatch();
   owl.classList.add('guardian-playing');
   if(!eyeFrame)eyeFrame=requestAnimationFrame(filmEyes);
  }
 }
 video.addEventListener('playing',()=>{
  const token=run;
  // Some mobile engines defer video-frame callbacks until the video is visible.
  // The playing event is enough to reveal its decoded frame there.
  if(compact.matches)reveal(token);
  else if('requestVideoFrameCallback' in video)video.requestVideoFrameCallback(()=>reveal(token));
  else reveal(token);
 });
 video.addEventListener('timeupdate',()=>{if(video.currentTime>0)reveal(run)});
 video.addEventListener('pause',()=>{if(playing&&eligible()&&!video.ended)fallback()});
 video.addEventListener('waiting',()=>{
  if(!playing||playWatch)return;
  const token=run;
  playWatch=setTimeout(()=>{if(token===run&&playing)fallback()},compact.matches?3200:6500);
 });
 video.addEventListener('ended',()=>{if(playing){stop();schedule(restMs)}});
 video.addEventListener('error',()=>{failed=true;if(playing)fallback()});
 // Warm the muted film before it enters the screen, but never play it offscreen.
 new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting&&compact.matches)prepare();
 },{rootMargin:'320px 0px',threshold:0}).observe(owl);
 new IntersectionObserver(([entry])=>{
  // Enter early on a touch screen; don't reset the movie on small scroll bounces.
  const visible=entry.isIntersecting&&entry.intersectionRatio>=(compact.matches?(inView?.04:.15):.35);
  if(visible===inView)return;
  inView=visible;
  stop();
  if(inView){prepare();schedule(entryMs())}
 },{threshold:[0,.04,.15,.35]}).observe(owl);
 document.addEventListener('visibilitychange',()=>{
  stop();if(eligible())schedule(entryMs());
 });
 calm.addEventListener('change',()=>{
  stop();if(eligible())schedule(entryMs());
 });
 window.addEventListener('pagehide',stop);
 window.addEventListener('pageshow',()=>{if(eligible()&&!playing&&fallbackStart===null)schedule(entryMs())});
})();
