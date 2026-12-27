/* Molten-gold energy travelling through the competition trophy. */
(() => {
  const art = document.querySelector('#highlights .trophy-art');
  if (!art || !('IntersectionObserver' in window)) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const image = art.querySelector('img');
  const canvas = document.createElement('canvas');
  canvas.className = 'trophy-fire';
  canvas.setAttribute('aria-hidden','true');
  canvas.width = 600; canvas.height = 338;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  art.append(canvas);
  const TAU = Math.PI*2, LENGTH = 2700;
  // Registered to the trophy's wing feathers, cup, stem and pedestal in media/10.webp.
  const routes=[
    {points:[[300,164],[279,150],[260,139],[238,117],[230,91],[232,74],[249,66],[275,63],[300,62],[326,63],[350,66],[369,75]],at:0,duration:1.22,tone:.82},
    {points:[[300,164],[319,149],[340,138],[360,119],[370,91],[369,75]],at:.05,duration:.86,tone:.87},
    {points:[[256,161],[233,145],[212,140],[194,130],[184,115],[185,99],[196,88],[213,93],[225,103]],at:.27,duration:1.10,tone:.75},
    {points:[[344,161],[367,145],[388,140],[406,130],[416,115],[415,99],[404,88],[387,93],[375,103]],at:.27,duration:1.10,tone:.75},
    {points:[[196,88],[178,76],[154,70],[135,61],[116,44],[105,26]],at:.60,duration:.78,tone:.83},
    {points:[[404,88],[422,76],[446,70],[465,61],[484,44],[495,26]],at:.60,duration:.78,tone:.83},
    {points:[[189,115],[171,118],[145,111],[123,97],[105,77]],at:.76,duration:.82,tone:.64},
    {points:[[411,115],[429,118],[455,111],[477,97],[495,77]],at:.76,duration:.82,tone:.64},
    {points:[[193,133],[173,139],[150,136],[132,124],[118,110]],at:.92,duration:.71,tone:.50},
    {points:[[407,133],[427,139],[450,136],[468,124],[482,110]],at:.92,duration:.71,tone:.50},
    {points:[[300,164],[295,180],[295,193],[286,211],[269,218],[284,225],[300,227],[316,225],[331,218],[314,211],[305,193]],at:.96,duration:1.10,tone:.86},
    {points:[[300,229],[268,221],[231,213],[219,220],[220,250],[239,255],[270,264],[277,288],[300,299]],at:1.29,duration:1.0,tone:.58},
    {points:[[300,229],[332,221],[369,213],[381,220],[380,250],[361,255],[330,264],[323,288],[300,299]],at:1.29,duration:1.0,tone:.58},
    {points:[[300,237],[299,255],[299,277],[299,291]],at:1.47,duration:.79,tone:.91},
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
    const cupGlow=smooth(.1,.48,t)*(1-smooth(1.0,1.65,t));
    bloom(300,157,30,cupGlow*.38);
    const baseGlow=smooth(1.3,1.65,t)*(1-smooth(2.05,2.62,t));
    bloom(300,224,33,baseGlow*.28);
    bloom(300,284,24,baseGlow*.29);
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
