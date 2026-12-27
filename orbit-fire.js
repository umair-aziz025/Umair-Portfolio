/* Intermittent, molten energy flowing through the skills orb's existing core. */
(() => {
  const orbit = document.querySelector('#orbit');
  if (!orbit || !('IntersectionObserver' in window)) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.className = 'orbit-fire';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = canvas.height = 400;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  orbit.append(canvas);

  const TAU = 2 * Math.PI, DURATION = 1900;
  let visible = false, timer = 0, raf = 0, start = null, last = -100, seed = 0;
  const smooth = (a, b, x) => {
    const u = Math.max(0, Math.min(1, (x-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const ready = () => visible && !document.hidden && !calm.matches;
  const clear = () => {
    ctx.clearRect(0, 0, 400, 400);
  };
  // Continuous, asymmetric plasma filaments: no rigid lines or hard borders.
  function point(u, t, angle, radius, phase) {
    const a = angle + u * 2.45;
    const ripple = Math.sin(u*23 + t*7 + phase)*2.1 + Math.sin(u*43-t*6+phase)*1.25;
    const r = radius + ripple + 3*Math.sin(u*8-t*3+phase);
    return [200 + Math.cos(a)*r, 200 + Math.sin(a)*r*.78];
  }
  function stroke(points, width, color, alpha, glow) {
    if (points.length < 2 || alpha <= 0) return;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i=1;i<points.length-1;i++) {
      const a = points[i], b = points[i+1];
      ctx.quadraticCurveTo(a[0], a[1], (a[0]+b[0])*.5, (a[1]+b[1])*.5);
    }
    ctx.lineTo(...points[points.length-1]);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.shadowColor = '#ff650d';
    ctx.shadowBlur = glow;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  function filament(points, alpha) {
    stroke(points, 5.2, '#e64a0a', alpha*.27, 12);
    stroke(points, 2.4, '#ff7819', alpha*.85, 5);
    stroke(points, .95, '#ffe1a0', alpha*.97, 1.6);
  }
  function paint(t) {
    clear();
    const life = smooth(0,.40,t) * (1-smooth(1.27,1.90,t));
    if (life < .003) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const breath = life*(.76+.24*Math.sin(t*7.3+seed)**2);
    // The radiance blooms inside the image, not on the entire orbit.
    const halo = ctx.createRadialGradient(200,200,1,200,200,39);
    halo.addColorStop(0,'rgba(255,174,42,.31)');
    halo.addColorStop(.30,'rgba(255,103,11,.19)');
    halo.addColorStop(.65,'rgba(227,61,6,.06)');
    halo.addColorStop(1,'rgba(255,61,0,0)');
    ctx.globalAlpha = breath;
    ctx.fillStyle = halo;
    ctx.fillRect(157,157,86,86);
    for (let j=0;j<3;j++) {
      const phase = seed+j*2.1;
      const angle = phase+t*(j%2 ? -1.30 : 1.05);
      const radius = 18+j*7.5;
      const begin = Math.max(0, .32 - t*.65);
      const end = Math.min(1, .16+t*1.35);
      const pts = [];
      for (let k=0;k<=23;k++) pts.push(point(begin+(end-begin)*k/23,t,angle,radius,phase));
      const strength = breath*(j===0?.92:j===1?.66:.38);
      filament(pts,strength);
      // Short, forked tendrils break away from the main moving current.
      const at = pts[13];
      const a = angle+1.32;
      const dx=Math.cos(a),dy=Math.sin(a);
      const branch = [at,[at[0]+dx*4-dy*2,at[1]+dy*4+dx*2],
        [at[0]+dx*7+dy*1.7,at[1]+dy*7-dx*1.7],
        [at[0]+dx*11,at[1]+dy*11]];
      stroke(branch, 2.2, '#ff7819', strength*.6, 5);
      stroke(branch, .8, '#ffd68b', strength*.7, 1);
    }
    // Tiny cinders trace the swirling current and vanish before leaving the shell.
    for (let i=0;i<12;i++) {
      const u=(t*(.34+(i%3)*.09)+i*.173)%1;
      const angle=seed+i*2.399+t*(.38+i%2*.3);
      const radius=10+u*(27+i%3*3);
      const x=200+Math.cos(angle)*radius, y=200+Math.sin(angle)*radius*.86;
      ctx.globalAlpha=breath*Math.sin(Math.PI*u)*(.23+(i%4)*.14);
      ctx.fillStyle=i%3?'#ff9b36':'#fff0ba';
      ctx.shadowColor='#ff7c18';
      ctx.shadowBlur=4;
      ctx.beginPath();
      ctx.arc(x,y,.5+(i%3)*.3,0,TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  function stop() {
    clearTimeout(timer); timer=0;
    cancelAnimationFrame(raf); raf=0;
    start=null; last=-100; clear();
  }
  function schedule(delay) {
    if (!ready() || timer || raf) return;
    timer=setTimeout(() => {
      timer=0;
      if (!ready()) return;
      seed=Math.random()*TAU;
      start=null; last=-100;
      raf=requestAnimationFrame(tick);
    },delay);
  }
  function tick(now) {
    raf=0;
    if (!ready()) { stop(); return; }
    if (start===null) start=now;
    const elapsed=now-start;
    if (elapsed>=DURATION) {
      clear(); start=null;
      schedule(4700+Math.random()*3300);
      return;
    }
    if (elapsed-last>=30) { paint(elapsed/1000); last=elapsed; }
    raf=requestAnimationFrame(tick);
  }
  function sync() {
    if (ready()) schedule(650);
    else stop();
  }
  new IntersectionObserver(([entry]) => {
    visible=entry.isIntersecting && entry.intersectionRatio>=.20;
    sync();
  },{threshold:.20}).observe(orbit);
  document.addEventListener('visibilitychange',sync);
  calm.addEventListener('change',sync);
})();
