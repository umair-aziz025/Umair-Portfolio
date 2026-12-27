/* Travelling ember current through the research helmet's real contours. */
(() => {
  const art = document.querySelector('#research .helmet-art');
  if (!art || !('IntersectionObserver' in window)) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const image = art.querySelector('img');
  const canvas = document.createElement('canvas');
  canvas.className = 'helmet-fire';
  canvas.setAttribute('aria-hidden','true');
  canvas.width = canvas.height = 600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  art.append(canvas);
  const TAU = Math.PI*2, LENGTH = 2500;
  // Coordinates are registered to atlas-3.webp, including the wireframe, rim and dial.
  const routes = [
    {points:[[291,41],[331,47],[370,60],[409,79],[449,105],[481,140],[508,182],[523,224],[536,275]], at:0, duration:1.23, tone:1},
    {points:[[353,64],[377,88],[392,112],[418,142],[428,175],[448,185],[469,211],[488,248],[511,277]], at:.23,duration:1.18,tone:.72},
    {points:[[410,83],[411,109],[434,130],[456,154],[469,182],[481,210]],at:.40,duration:.92,tone:.55},
    {points:[[449,106],[438,124],[451,146],[480,161],[502,190],[517,221]],at:.52,duration:.91,tone:.62},
    {points:[[501,278],[484,269],[458,257],[432,251],[405,273],[367,274],[328,279],[274,283],[218,291],[163,304],[105,318],[49,329]],at:.63,duration:1.38,tone:.83},
    {points:[[534,276],[550,302],[543,323],[525,338],[505,349],[498,364]],at:.89,duration:.83,tone:.75},
    {points:[[295,234],[309,233],[327,233],[345,233],[365,233]],at:.88,duration:.65,tone:.94},
  ];
  const dial=Array.from({length:35},(_,i)=>{
    const a=-2.1+TAU*i/34;
    return [439+Math.cos(a)*27,382+Math.sin(a)*34];
  });
  routes.push({points:dial,at:1.18,duration:1.06,tone:.82});
  const clamp = x => Math.max(0,Math.min(1,x));
  const smooth = (a,b,x) => {const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
  // Arc-length sampling keeps the flow speed consistent on unequal path segments.
  for (const route of routes) {
    route.dist=[0];
    for (let i=1;i<route.points.length;i++) {
      const a=route.points[i-1],b=route.points[i];
      route.dist.push(route.dist[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));
    }
    route.total=route.dist.at(-1);
  }
  function point(route,u,t,seed) {
    const d=clamp(u)*route.total;
    let i=1;
    while(i<route.dist.length-1&&route.dist[i]<d)i++;
    const a=route.points[i-1], b=route.points[i];
    const k=(d-route.dist[i-1])/(route.dist[i]-route.dist[i-1]||1);
    const dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1;
    const flutter=(Math.sin(d*.19+t*12+seed)+.45*Math.sin(d*.51-t*8+seed))*1.5;
    return [a[0]+dx*k-dy/m*flutter,a[1]+dy*k+dx/m*flutter];
  }
  function stroke(pts,width,color,alpha,blur) {
    if(pts.length<2||alpha<=0)return;
    ctx.beginPath();
    ctx.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);
    ctx.lineJoin=ctx.lineCap='round';
    ctx.lineWidth=width;
    ctx.strokeStyle=color;
    ctx.globalAlpha=alpha;
    ctx.shadowColor='#ff6010';
    ctx.shadowBlur=blur;
    ctx.stroke();
    ctx.shadowBlur=0;
  }
  function bloom(x,y,r,a) {
    if(a<=0)return;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(255,178,57,.65)');
    g.addColorStop(.25,'rgba(255,104,10,.30)');
    g.addColorStop(1,'rgba(255,65,0,0)');
    ctx.globalAlpha=a;
    ctx.fillStyle=g;
    ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  let visible=false,timer=0,raf=0,start=null,last=-100,seed=0;
  function clear(){ctx.clearRect(0,0,600,600)}
  function paint(t) {
    clear();
    const life=smooth(0,.22,t)*(1-smooth(2.05,2.5,t));
    if(life<.003)return;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    routes.forEach((route,j)=>{
      const u=(t-route.at)/route.duration;
      if(u<=0||u>=1.25)return;
      const head=clamp(u*1.20),tail=clamp(u*1.20-.36);
      if(head-tail<.002)return;
      const gain=life*route.tone*smooth(0,.13,u)*(1-smooth(.84,1.25,u));
      const pts=[];
      const n=Math.max(4,Math.ceil((head-tail)*route.total/3.4));
      for(let i=0;i<=n;i++)pts.push(point(route,tail+(head-tail)*i/n,t,seed+j));
      // Longer diffuse ember wake, fine hot filament and a moving luminous tip.
      stroke(pts,6.2,'#ec4808',gain*.34,12);
      stroke(pts,2.5,'#ff791b',gain*.74,6);
      stroke(pts.slice(Math.floor(pts.length*.23)),1.1,'#ffe0a0',gain*.82,2);
      const tip=pts.at(-1);
      bloom(tip[0],tip[1],13,gain*.68);
      for(let i=0;i<4;i++){
        const k=Math.max(0,head-.025-i*.042);
        const p=point(route,k,t,seed+j);
        const a=seed+i*2.4+j+t*3;
        const r=3+i*2.6;
        ctx.globalAlpha=gain*(.45-i*.08);
        ctx.fillStyle=i===0?'#fff3c6':'#ffa432';
        ctx.beginPath();
        ctx.arc(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,.65+(i%2)*.35,0,TAU);
        ctx.fill();
      }
    });
    const dialGlow=smooth(1.15,1.46,t)*(1-smooth(1.88,2.34,t));
    bloom(439,382,39,dialGlow*.30);
    bloom(331,233,26,dialGlow*.36);
    ctx.restore();
  }
  const ready=()=>visible && !document.hidden && !calm.matches && image.complete && image.naturalWidth>0;
  function stop(){
    clearTimeout(timer);timer=0;
    cancelAnimationFrame(raf);raf=0;
    start=null;last=-100;clear();
  }
  function schedule(delay) {
    if(!ready()||timer||raf)return;
    timer=setTimeout(()=>{
      timer=0;if(!ready())return;
      seed=Math.random()*TAU;start=null;last=-100;
      raf=requestAnimationFrame(tick);
    },delay);
  }
  function tick(now) {
    raf=0;if(!ready()){stop();return}
    if(start===null)start=now;
    const elapsed=now-start;
    if(elapsed>=LENGTH){clear();start=null;schedule(4900+Math.random()*3400);return}
    if(elapsed-last>=30){paint(elapsed/1000);last=elapsed}
    raf=requestAnimationFrame(tick);
  }
  function sync(){if(ready())schedule(650);else stop()}
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting&&entry.intersectionRatio>=.22;sync();
  },{threshold:.22}).observe(art);
  image.addEventListener('load',sync);
  document.addEventListener('visibilitychange',sync);
  calm.addEventListener('change',sync);
})();
