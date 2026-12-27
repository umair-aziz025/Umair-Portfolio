/* Molten-gold energy travelling through the experience medal. */
(() => {
  const art = document.querySelector('#experience .medal-art');
  if (!art || !('IntersectionObserver' in window)) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const image = art.querySelector('img');
  const canvas = document.createElement('canvas');
  canvas.className = 'medal-fire';
  canvas.setAttribute('aria-hidden','true');
  canvas.width = 600; canvas.height = 338;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  art.append(canvas);
  const TAU = Math.PI*2, LENGTH = 2700;
  // The two rings and book/laurel paths follow the engraved features of media/08.webp.
  const arc=(cx,cy,rx,ry,from,to,n=56)=>Array.from({length:n+1},(_,i)=>{
    const a=from+(to-from)*i/n;return [cx+Math.cos(a)*rx,cy+Math.sin(a)*ry];
  });
  const routes=[
    {points:arc(299,172,125,126,-Math.PI/2,Math.PI*1.5),at:0,duration:1.85,tone:.87},
    {points:arc(299,172,116,117,-Math.PI/2,-Math.PI*2.5),at:.12,duration:1.76,tone:.65},
    {points:[[299,195],[285,189],[261,184],[235,183],[218,187],[232,158],[246,131]],at:.46,duration:.94,tone:.8},
    {points:[[299,195],[314,188],[339,184],[362,184],[383,187],[371,155],[351,131]],at:.54,duration:.92,tone:.8},
    {points:[[299,191],[299,179],[299,157],[299,129],[299,92],[299,66]],at:.42,duration:.95,tone:.72},
    {points:[[298,157],[280,130],[262,113],[246,100],[238,92]],at:.67,duration:.75,tone:.48},
    {points:[[301,157],[320,130],[337,113],[352,100],[359,93]],at:.69,duration:.75,tone:.48},
    {points:[[283,273],[259,261],[232,245],[210,220],[198,193],[197,163],[205,132],[220,108]],at:.88,duration:1.12,tone:.64},
    {points:[[315,273],[339,261],[366,245],[389,220],[401,193],[402,163],[394,132],[379,108]],at:.99,duration:1.12,tone:.64},
    {points:arc(299,29,9,10,Math.PI*.6,Math.PI*2.4,20),at:.05,duration:.55,tone:.48},
  ];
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
    ctx.shadowColor='#ff962c';
    ctx.shadowBlur=blur;
    ctx.stroke();
    ctx.shadowBlur=0;
  }
  function bloom(x,y,r,a) {
    if(a<=0)return;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(255,178,57,.65)');
    g.addColorStop(.25,'rgba(255,146,21,.30)');
    g.addColorStop(1,'rgba(255,106,0,0)');
    ctx.globalAlpha=a;
    ctx.fillStyle=g;
    ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  let visible=false,timer=0,raf=0,start=null,last=-100,seed=0;
  function clear(){ctx.clearRect(0,0,600,338)}
  function paint(t) {
    clear();
    const life=smooth(0,.22,t)*(1-smooth(2.18,2.7,t));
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
      stroke(pts,6.2,'#ef8516',gain*.34,12);
      stroke(pts,2.5,'#ffb23b',gain*.74,6);
      stroke(pts.slice(Math.floor(pts.length*.23)),1.1,'#ffe8af',gain*.82,2);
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
    const bookGlow=smooth(.4,.9,t)*(1-smooth(1.5,2.22,t));
    bloom(299,191,34,bookGlow*.34);
    bloom(299,153,42,bookGlow*.19);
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
