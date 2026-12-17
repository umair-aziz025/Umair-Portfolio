(() => {
  'use strict';
  const one = (s) => document.querySelector(s);
  const all = (s) => Array.from(document.querySelectorAll(s));
  const header = one('header');
  const menu = one('.menu');
  const links = all('#navigation a');
  const anchors = links.map(l => one(l.hash));
  const sound = one('#sound');
  const modal = one('#index');
  const filters = all('[data-filter]');
  let tracking = false;
  let current;
  function markSection() {
    const scroll = window.scrollY;
    header.classList.toggle('dark', scroll > 42);
    sound.classList.toggle('compact', scroll > 70);
    const id = anchors.reduce((last, el) => el.getBoundingClientRect().top <= window.innerHeight * .45 ? el.id : last,'home');
    if (id !== current) {
      links.forEach(a => {
        if (a.hash === '#' + id) a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      });
      current = id;
    }
    tracking = false;
  }
  function update() {
    if (!tracking) {
      tracking = true;
      requestAnimationFrame(markSection);
    }
  }
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  window.addEventListener('pageshow',update);
  markSection();

  function openNav(open) {
    document.body.classList.toggle('menu-open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) links[0].focus({preventScroll:true});
  }
  menu.addEventListener('click',()=>openNav(!document.body.classList.contains('menu-open')));
  document.addEventListener('click',e=>{
    if (e.target.closest('a') && document.body.classList.contains('menu-open')) openNav(false);
  });
  document.addEventListener('keydown',e=>{
    if (document.body.classList.contains('menu-open')){
      if (e.key === 'Escape') { openNav(false); menu.focus(); }
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === links[0]) { e.preventDefault();menu.focus(); }
        else if (!e.shiftKey && document.activeElement === menu) { e.preventDefault();links[0].focus(); }
      }
    }
  });
  window.addEventListener('resize',()=>{ if (menu.offsetWidth === 0) openNav(false); });

  function filter(tag) {
    filters.forEach(item=>item.setAttribute('aria-pressed',String(item.dataset.filter === tag)));
    all('.row').forEach(row=>{row.hidden = tag !== 'all' && row.dataset.tag !== tag;});
    one('.rows').scrollTop = 0;
  }
  filters.forEach(button=>button.addEventListener('click',()=>filter(button.dataset.filter)));
  all('.open-index').forEach(button=>button.addEventListener('click',()=>{
    modal.showModal();
    filter('all');
  }));
  modal.querySelector('.close').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{
    if(e.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
  });

  // Gentle synthesized tones. No playback or audio context until the first click.
  const Audio = window.AudioContext || window.webkitAudioContext;
  let ctx, master, playing=false, timer;
  function initAudio() {
    ctx = new Audio();
    master = ctx.createGain();
    master.gain.value = 0;
    const analyser=ctx.createAnalyser();
    analyser.fftSize=1024;
    master.connect(analyser).connect(ctx.destination);
    const bands=new Uint8Array(analyser.frequencyBinCount),bars=all('.wave i');
    const calm=matchMedia('(prefers-reduced-motion: reduce)');
    function sample(){
      if(ctx.state!=='running'||!playing||calm.matches)return;
      analyser.getByteFrequencyData(bands);
      bars.forEach((bar,i)=>bar.style.height=(4+bands[[1,2,3,4,5,7,10][i]]*.085)+'px');
      requestAnimationFrame(sample)
    }
    ctx.onstatechange=()=>{if(ctx.state==='running')sample()};
    // Short paired metallic transients over a damped servo sweep.
    let lastLatch=-1;
    window.addEventListener('latch',({detail})=>{
      const timestamp=ctx.currentTime;
      if(!playing||ctx.state!=='running'||timestamp-lastLatch<.26)return;
      lastLatch=timestamp;
      const base=detail?170:122;
      for(const [offset,hz,length,level] of [[0,base,.19,.093],[.028,1040,.052,.04],[.083,1760,.074,.033],[.087,2530,.051,.014]]){
        const osc=ctx.createOscillator(),env=ctx.createGain(),at=timestamp+offset;
        osc.type=offset?'sine':'triangle';
        osc.frequency.setValueAtTime(hz,at);
        osc.frequency.exponentialRampToValueAtTime(hz*(offset?.82:.39),at+length);
        env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(level,at+.004);
        env.gain.exponentialRampToValueAtTime(.0001,at+length);
        osc.connect(env).connect(master);osc.start(at);osc.stop(at+length);
      }
    });
    let lastTone=0;
    window.addEventListener('scenechange',({detail})=>{
      if(!playing||ctx.currentTime-lastTone<.42)return;
      const note=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
      lastTone=now;
      note.frequency.value=[220,293.66,329.63,440,392,523.25,196,261.63,220][detail]||220;
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(.085,now+.055);
      gain.gain.exponentialRampToValueAtTime(.0001,now+1.3);
      note.connect(gain).connect(master);note.start();note.stop(now+1.31);
    });
    [73.42,110,146.83,220.14,293.66,440].forEach((freq,i)=>{
      const osc = ctx.createOscillator(), vol = ctx.createGain();
      const lfo = ctx.createOscillator(), modulation = ctx.createGain();
      osc.type = i === 0 ? 'triangle':'sine';
      osc.frequency.value = freq;
      vol.gain.value = .115/(1+i);
      lfo.frequency.value = .052 + i*.023;
      modulation.gain.value = vol.gain.value * .67;
      lfo.connect(modulation).connect(vol.gain);
      osc.connect(vol).connect(master);
      lfo.start();osc.start();
    });
  }
  function volume(on) {
    if(!ctx) return;
    clearTimeout(timer);
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    if(on) ctx.resume();
    master.gain.linearRampToValueAtTime(on ? .37 : 0, now + (on ? .8 : .28));
    if(!on) timer = setTimeout(()=>ctx.suspend(),350);
  }
  if(!Audio) sound.hidden = true;
  sound.addEventListener('click',()=>{
    if (!ctx) initAudio();
    playing = !playing;
    sound.setAttribute('aria-pressed',String(playing));
    one('#sound-label').textContent = playing ? 'Sound on' : 'Sound off';
    volume(playing);if(!playing)all(".wave i").forEach(bar=>bar.style.height="");
  });
  document.addEventListener('visibilitychange',()=>{ if(playing) volume(!document.hidden); });
})();

