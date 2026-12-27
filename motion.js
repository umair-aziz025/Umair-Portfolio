// Touch devices use compact 4x3 WebP sheets instead of seeking on every swipe.
// Each .bin is a sequence of RIFF files. Keep compressed data separate from
// the shared, bounded cache of decoded sheets (about 8.5 MiB per sheet).
if(location.protocol!=='file:' && (matchMedia('(pointer: coarse)').matches ||
    (navigator.maxTouchPoints && Math.min(screen.width,screen.height)<=1024))){
  window.touchReels=(()=>{
    const counts=[5,10,10,10,10,10,10,10,8,10,8];
    const files=new Map(),cache=new Map(),failed=new Set();
    let busy=0;
    const pending={ready:false};
    function signal(){window.dispatchEvent(new Event('reelready'))}
    function warm(id){
      if(files.has(id)||failed.has(id))return;
      files.set(id,null);
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),12000);
      fetch('mobile/'+id+'.bin',{signal:controller.signal})
        .then(res=>{if(!res.ok)throw Error(res.status);return res.arrayBuffer()})
        .then(data=>{
          const view=new DataView(data),pieces=[];
          for(let offset=0;offset<data.byteLength;){
            const length=view.getUint32(offset+4,true)+8;
            if(view.getUint32(offset)!==0x52494646 || offset+length>data.byteLength)throw Error('Invalid reel');
            pieces.push(new Blob([new Uint8Array(data,offset,length)],{type:'image/webp'}));
            offset+=length;
          }
          if(pieces.length!==counts[id])throw Error('Incomplete reel');
          files.set(id,pieces);
        })
        .catch(()=>failed.add(id))
        .finally(()=>{clearTimeout(timeout);signal()});
    }
    function get(id,n){
      if(n<0||n>=counts[id])return;
      if(failed.has(id))return null;
      const key=id+'-'+n;
      const hit=cache.get(key);
      if(hit){cache.delete(key);cache.set(key,hit);return hit}
      const parts=files.get(id);
      if(!parts){warm(id);return pending}
      if(busy>=2)return pending;
      if(cache.size>=4){
        for(const [k,v] of cache)if(v.ready){cache.delete(k);break}
      }
      const img=new Image(),entry={img,ready:false};
      cache.set(key,entry);
      busy++;
      const url=URL.createObjectURL(parts[n]);
      img.src=url;
      img.decode().then(()=>{entry.ready=true}).catch(()=>failed.add(id))
        .finally(()=>{URL.revokeObjectURL(url);busy--;signal()});
      return entry;
    }
    return {get,warm,counts,failed,peek:(id,n)=>cache.get(id+'-'+n)};
  })();
}
(() => {
  'use strict';
  const canvas = document.querySelector('#atmosphere');
  const ctx = canvas.getContext('2d', {alpha:true});
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sections = [...document.querySelectorAll('.scene')];
  const art = sections.map(s=>s.querySelector('.art'));
  const copies = sections.map(s=>s.querySelector('.copy'));
  const footers = sections.map(s=>s.querySelector('.hero-foot,.chapters'));
  const wings = document.querySelector('.wings');
  const clamp = n=>Math.min(1,Math.max(0,n));
  const ease = n=>n*n*(3-2*n);
  const range = (a,b,x)=>ease(clamp((x-a)/(b-a)));
  const mix = (a,b,t)=>a+(b-a)*t;
  const tau = 2*Math.PI;
  const {cos,sin,random} = Math;
  let w,h,ratio,small,layout=[],frame=0,previous=0,lastY=-1;
  let xAim=0,yAim=0,mouseX=0,mouseY=0;
  const tones=['#f67a20','#ff993c','#ffa451','#ffc376','#ffe0b6','#ff7c30'];
  const sparks= Array.from({length:164},()=>({
    x:random(),y:random(),z:random()**2,v:.009+random()*.023,
    phase:random()*tau,speed:.46+random()*1.26,light:random()
  }));
  const glow = document.createElement('canvas');
  glow.width=glow.height=48;
  const g = glow.getContext('2d');
  const grad = g.createRadialGradient(24,24,0,24,24,24);
  grad.addColorStop(0,'#ffb762');grad.addColorStop(.12,'#ff7625a0');
  grad.addColorStop(.37,'#ff601a28');grad.addColorStop(1,'#ff641500');
  g.fillStyle=grad;g.fillRect(0,0,48,48);

  function clearStyles(){
    for (const el of [...art,...copies,...footers.filter(Boolean),wings]) {
      el.style.removeProperty('transform');el.style.removeProperty('opacity');el.style.removeProperty('pointer-events');
    }
  }
  const film = document.createElement('canvas');
  film.id='film';
  film.setAttribute('aria-hidden','true');
  canvas.before(film);
  const screen=film.getContext('2d');
  const contact=document.querySelector('#contact');
  const finale=document.querySelector('[data-shots="11"] .stage');
  let handoff=0,finalHeight=0;
  const mobile=window.touchReels;
  const tiles=new Map();
  let decoding=0,flightStop=0;
  const pending={ready:false};
  let opening=scrollY<5 && !location.hash && !reduced.matches;
  let drawnReel=-1;
  let openingRequested=null, start=0, lastFrame='', contactTop=0;
  document.documentElement.classList.add('cinema');

  // Each second occupies one WebP sheet. Keep just the nearby seconds decoded.
  function sheet(id,n){
    if(n<0 || n>=(id===0?5:10)) return;
    if(mobile){
      const compact=mobile.get(id,n);
      if(compact)return compact;
    }
    const key=id+'-'+n;
    let entry=tiles.get(key);
    if(!entry){
      // Retry the currently visible frame on the next draw. Never queue stale
      // requests for every sheet passed during a fast wheel or touch gesture.
      if(decoding>=2)return pending;
      decoding++;
      const img=new Image();
      entry={img,ready:false};
      img.decoding='async';
      img.src='reels/'+key+'.webp';
      img.decode().then(()=>entry.ready=true).catch(()=>{
        entry.failed=true;
        setTimeout(()=>{if(tiles.get(key)===entry)tiles.delete(key)},5000);
      }).finally(()=>{decoding--});
    }
    tiles.delete(key);
    tiles.set(key,entry);
    if(tiles.size>(small?4:5)) tiles.delete(tiles.keys().next().value);
    return entry;
  }
  function show(id,t,x,y,width,opacity){
    const index=Math.round(clamp(t)*(id===0?59:119));
    const s=Math.floor(index/12);
    const target=sheet(id,s);
    const compact=mobile && !mobile.failed.has(id);
    if(compact)sheet(id,s+(index%12>=6?1:-1));
    else {sheet(id,s+1);sheet(id,s-1);}

    let source=target,cell=index%12;
    if(!target.ready){
      const prev=compact?mobile.peek(id,s-1):tiles.get(id+'-'+(s-1));
      const next=compact?mobile.peek(id,s+1):tiles.get(id+'-'+(s+1));
      if(prev?.ready){source=prev;cell=11;}
      else if(next?.ready){source=next;cell=0;}
      else if(drawnReel===id)source=null; // Hold only this reel during a fast seek.
      else return false;
    }
    const key=source ? source.img.src+'#'+cell : lastFrame;
    if(key!==lastFrame){
      const fw=source.img.naturalWidth/4,fh=source.img.naturalHeight/3;
      screen.drawImage(source.img,cell%4*fw,Math.floor(cell/4)*fh,fw,fh,0,0,film.width,film.height);
      lastFrame=key;drawnReel=id;
    }
    film.style.width=width+'px';
    film.style.transform='translate3d('+(x-width/2)+'px,'+(y-width*9/32)+'px,0)';
    film.style.opacity=opacity;
    return true;
  }
  film.width=mobile?576:960;film.height=mobile?324:540;
  function flightProgress(scroll){
    // A short contact section may reach the end of the page before its top aligns.
    const stop=flightStop;
    return clamp((scroll-handoff)/Math.max(1,stop-handoff));
  }
  // Home links wait for the top. A manual return can start sooner, once
  // the owl is back in its resting pose.
  const heroRestMs=15000;
  let idleReplayAt=0;
  let replayUntil=0,low=scrollY,peak=scrollY,armed=false;
  function requestIntro(){
    if(!reduced.matches)replayUntil=performance.now()+5000;
  }
  document.addEventListener('click',event=>{
    if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey ||
       event.shiftKey || event.altKey)return;
    const link=event.target.closest('a[href]');
    if(link?.hash==='#home')requestIntro();
    else if(link)replayUntil=0;
  });
  window.addEventListener('portfolio:home',requestIntro);
  window.addEventListener('scrollend',()=>{if(scrollY>1)replayUntil=0});
  reduced.addEventListener('change',()=>{
    idleReplayAt=0;replayUntil=0;opening=false;armed=false;low=peak=scrollY;
  });
  function movie(ms,scroll,poses){
    const y=Math.max(0,scroll);
    const restingEnd=layout[0].end+.06*(h);
    // Require a distinct downward excursion and upward turn. Ignore wheel
    // jitter and elastic overscroll, and rearm only after another descent.
    low=Math.min(low,y);
    if(y-low>=24){armed=true;opening=false}
    peak=armed?Math.max(peak,y):y;
    if(ms>replayUntil)replayUntil=0;
    const returning=armed && peak-y>=16 && y<=restingEnd && poses[0].y>0;
    // Use the existing frame clock. Only count time with the resting owl
    // visible, and leave an uninterrupted gap after each completed intro.
    const resting=!opening && !replayUntil && y<=restingEnd && poses[0].y>0 &&
      !document.body.classList.contains('menu-open') && !document.querySelector('dialog[open]');
    if(!resting)idleReplayAt=0;
    else if(!idleReplayAt)idleReplayAt=ms+heroRestMs;
    if((replayUntil ? y<=1 : returning) || (idleReplayAt && ms>=idleReplayAt)){
      idleReplayAt=0;
      replayUntil=0;
      low=peak=y;
      armed=false;
      opening=true;
      openingRequested=null;
      start=0;
    }else if(replayUntil && y<h)sheet(0,0);
    film.style.opacity=0;
    if(y>restingEnd)opening=false;
    if(opening){
      openingRequested ??= ms;
      const first=(!mobile||!start) && sheet(0,0);
      if(!start && !first.ready){
        // Keep the still visible while the intro loads, including on a slow first visit.
        sheet(0,1);
        if(first.failed || ms-openingRequested>7000)opening=false;
        return -1;
      }
      if(!start)start=Math.max(ms,950);
      const t=start?(ms-start)/2600:0,p=poses[0];
      if(t>=1)opening=false;
      else {
        const fade=range(.78,1,t);
        const alpha=range(0,.07,t)*(1-fade);
        if(show(0,t,p.x,p.y,p.h*16/9,alpha))art[0].style.opacity=1-alpha;
        return -1;
      }
    }
    // Anchor the still backdrop to the opening pose of the flight.
    const travel=scroll-handoff;
    if(travel< -h && finale.style.transform){finale.style.transform="";finale.style.opacity=""}
    if(travel> -h && travel<contactTop-handoff+h){
      const t=clamp(flightProgress(scroll)/.86);
      const lift=range(.45,.91,t);
      const width=mix(Math.min(w,finalHeight*1.65),Math.min(w*1.05,h*1.58),range(.1,.46,t));
      const blend=range(0,.095,t);
      const ready=t>0 && t<1 && show(5,t,w/2,finalHeight*.5-h*.24*lift,width,blend*(1-range(.82,1,t)));
      finale.style.transform='translateY('+Math.max(0,Math.min(travel,h))+'px)';
      finale.style.opacity=1-(ready?blend:range(.16,.42,t));

    }
    return -1;
  }
  function measure() {
    clearStyles();
    w=document.documentElement.clientWidth;h=mobile && finale.offsetHeight || window.innerHeight;
    small = getComputedStyle(art[0]).position === 'relative';
    ratio=Math.min(window.devicePixelRatio||1,small ? 1.6 : 1.35,Math.sqrt(2100000/(w*h)));
    const cw=Math.round(w*ratio),ch=Math.round(h*ratio);
    if(canvas.width!==cw)canvas.width=cw;
    if(canvas.height!==ch)canvas.height=ch;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const sy=window.scrollY;
    layout=sections.map((el,i)=>{
      const rect=el.getBoundingClientRect(),r=art[i].getBoundingClientRect();
      const top=rect.top+sy,focus=top+Math.max(0,(rect.height-h)/2);
      return {x:r.left+r.width/2,y:r.top+r.height/2+sy,top,focus,end:top+Math.max(0,rect.height-h),w:r.width,h:r.height,base:rect.height};
    });
    contactTop=contact.getBoundingClientRect().top+sy;
    flightStop=Math.min(contactTop,document.documentElement.scrollHeight-innerHeight);
    finalHeight=finale.offsetHeight;
    handoff=finale.parentNode.getBoundingClientRect().bottom+sy-finalHeight;

    if (reduced.matches){
      ctx.clearRect(0,0,w,h);finale.style.cssText='';wings.style.visibility='';film.style.opacity=0;
      cancelAnimationFrame(frame);frame=0;
      return;
    }
    lastY=-1;
    if(!frame) frame=requestAnimationFrame(draw);
  }
  // Scroll-driven perspective burst. Reversing scroll retraces the same paths.
  let beat=0;
  window.addEventListener('musicpulse',e=>{beat=e.detail});
  let bursts=[];
  window.addEventListener('embers',e=>{bursts=e.detail});
  function burst(x,y,radius,u){
    if(u<=0||u>=1)return;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    const density=small?54:104;
    for(let i=0;i<density;i++){
      const s=sparks[i],p=clamp((u-.18*s.x)/.82);
      if(p<=0||p>=1)continue;
      const depth=1/(1-.58*p*s.z);
      const theta=s.phase+.32*p*(s.y-.5);
      const reach=radius*(.76+.38*s.y)+Math.min(w,h)*(.11+.53*s.x)*p*depth;
      const a=x+cos(theta)*reach,b=y+sin(theta)*reach;
      const size=(.6+2.6*s.z)*depth*(small?.8:1);
      ctx.globalAlpha=sin(Math.PI*p)*(.32+s.light*.62);
      ctx.drawImage(glow,a-size*5,b-size*5,size*10,size*10);
      if(i%5===0){
        ctx.beginPath();ctx.arc(a,b,size*1.35,0,tau);
        ctx.strokeStyle=tones[i%5];ctx.lineWidth=.75;ctx.stroke();
      }else{
        ctx.beginPath();ctx.arc(a,b,size*.54,0,tau);
        ctx.fillStyle=tones[i%5];ctx.fill();
      }
    }
    ctx.restore();
  }
  function atmosphere(t,scroll) {
    const total=small ? 65 : 142;
    for(let i=0;i<total;i++){
      const s=sparks[i];
      const j=s.phase+t*s.speed;
      let x=s.x*w+sin(j*.35)*24+mouseX*(s.z+.15)*27;
      let y=(1-((s.y+t*s.v+scroll*(.00006+s.z*.00012))%1))*h;
      if(!small){
        const dx=x-(mouseX+.5)*w,dy=y-(mouseY+.5)*h;
        const push=Math.max(0,1-Math.hypot(dx,dy)/155)**2;
        x+=dx*push*1.65;y+=dy*push*1.65;
      }
      if(i<9 && scroll>layout[0].focus){
        const near=1+s.z*2.8;
        ctx.globalAlpha=.11+.10*sin(j);
        ctx.drawImage(glow,x-9*near,y-9*near,18*near,18*near);
      }
      const k=small ? .65 : (x<w*.43 && scroll<h*.55 ? .46 : 1);
      const size=(.65+s.z*2.3)*(small?.8:1)*(1+beat*.55);
      const alpha=Math.min(1,(.35+s.light*.65)*(.5+.46*sin(j)+beat*.42)*k);
      if(alpha<.05) continue;
      ctx.globalAlpha=alpha;
      if(s.z>.42)ctx.drawImage(glow,x-size*3.5,y-size*3.5,size*7,size*7);
      ctx.fillStyle=tones[i%tones.length];
      ctx.fillRect(x,y,size*.76,size*1.08);
    }
    ctx.globalAlpha=1;
  }
  function draw(ms) {
    frame=0;
    if(reduced.matches || document.hidden) return;
    frame=requestAnimationFrame(draw);
    const scroll=window.scrollY,t=ms*.001;
    // Keep the middle static while reading. Only the two owls need continuous frames.
    const reading=scroll>layout[0].end+h && scroll<handoff-h*1.25;
    if(reading && lastY>layout[0].end+h && lastY<handoff-h*1.25 && !beat){
      if(scroll===lastY || ms-previous<50)return;
    }else if(scroll===lastY && ms-previous<31)return;
    previous=ms;lastY=scroll;
    mouseX+=(xAim-mouseX)*.07;mouseY+=(yAim-mouseY)*.07;
    ctx.clearRect(0,0,w,h);
    atmosphere(t,scroll);
    for(const path of bursts)burst(path.x,path.y,path.radius,path.u);
    // Past the hero, only the atmosphere and final flight need updating.
    const beyond=scroll>layout[0].end+h;
    const poses=[];
    for(let i=0;i<layout.length;i++){
      if(beyond && art[i].style.opacity==='0' && copies[i].style.opacity==='0')continue;
      const item=layout[i],before=layout[i-1],after=layout[i+1];
      // Hold the scene while a short screen scrolls through its full copy.
      const delta=scroll<item.top?scroll-item.top:Math.max(0,scroll-item.end);
      const duration=delta<0 && before ? item.top-before.end : (after ? after.top-item.end : h);
      const pos=delta/Math.max(1,duration),dist=Math.abs(pos);
      const drift=sin(1.06*t+i)* (i===0?3:8);
      const shift=range(.06,.58,dist);
      const visibility=1-range(.185,.515,dist);
      const dx=(w*.5-item.x)*shift*.44+(small?0:mouseX*(i===0?12:18));
      const dy=delta*(small?.82:.92)+drift+mouseY*7;
      const scale=1+.009*beat+shift*(i===0?.19:-.18)+.009*sin(t*.88+i);
      const rotation=i===0?0:sin(t*.69+i)*1.8+shift*Math.sign(pos)*15;
      const style=art[i].style;
      style.opacity=visibility;
      if(dist<1.4){
        style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+scale+') rotate('+rotation+'deg)';
      }
      poses.push({x:item.x+dx,y:item.y-scroll+dy,w:item.w*scale,h:item.h*scale});
      const c=copies[i].style;
      c.opacity=beyond ? 0 : small ? 1 : 1-range(.27,.49,dist);
      c.pointerEvents=small || dist<.46 ? '' : 'none';
      if (footers[i]) {
        const fade = small ? 1-range(.10,.26,dist) : 1-range(.08,.275,dist);
        footers[i].style.opacity=fade;
        footers[i].style.pointerEvents=fade>.06?'':'none';
      }
      c.transform=small ? 'none' : 'translate3d(0,'+Math.round(Math.max(-h,Math.min(h,delta))*.21)+'px,0)';
    }
    // A short outward spray on the bass attack, anchored to the visible artwork.
    if(beat>.2){
      const subject=poses.find(p=>p.y>0 && p.y<h);
      if(subject){
        ctx.save();
        ctx.globalCompositeOperation='lighter';
        ctx.globalAlpha=.55*beat;
        for(let i=0;i<(small?10:18);i++){
          const s=sparks[i],a=s.phase+t*.18;
          const r=subject.h*(.26+s.x*.18+(1-beat)*.29);
          const size=5+s.z*7;
          ctx.drawImage(glow,subject.x+cos(a)*r-size,subject.y+sin(a)*r-size,size*2,size*2);
        }
        ctx.restore();
      }
    }
    movie(ms,scroll,poses);
    if(scroll>handoff-h*1.2 && scroll<=handoff){sheet(5,0);sheet(5,1)}
    if(scroll>contactTop && scroll<contactTop+h*.6){sheet(5,9);sheet(5,8)}
    // Release the still only after the flight layer has fully faded, in either direction.
    const reveal=range(.86,.98,flightProgress(scroll));
    wings.style.visibility=reveal>0?'visible':'hidden';
    wings.style.opacity=reveal;
  }
  window.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse') return;
    xAim=e.clientX/w*2-1;yAim=e.clientY/h*2-1;
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{xAim=0;yAim=0;});
  document.addEventListener('visibilitychange',()=>{
    idleReplayAt=0;
    if(document.hidden){cancelAnimationFrame(frame);frame=0;}
    else measure();
  });
  // The address bar changes innerHeight during a swipe. The actual scene
  // layout uses svh and is already monitored by the main ResizeObserver.
  window.addEventListener('resize',()=>{
    if(!mobile || w!==document.documentElement.clientWidth)measure();
    else flightStop=Math.min(contactTop,document.documentElement.scrollHeight-innerHeight);
  });
  window.addEventListener('pageshow',measure);
  document.fonts.ready.then(measure);
  if('ResizeObserver' in window) new ResizeObserver(measure).observe(document.querySelector('main'));
  reduced.addEventListener('change',measure);
  measure();
})();

