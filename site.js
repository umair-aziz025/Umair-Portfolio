(() => {
  'use strict';
  const one = (s) => document.querySelector(s);
  const all = (s) => Array.from(document.querySelectorAll(s));
  // Native input controls can ignore user-select. Keep a single typing caret.
  const commandInput=one('#command input');
  commandInput.addEventListener('select',()=>{
    const {selectionStart,selectionEnd,selectionDirection}=commandInput;
    if(selectionStart===selectionEnd)return;
    const caret=selectionDirection==='backward'?selectionStart:selectionEnd;
    commandInput.setSelectionRange(caret,caret);
  });
  const header = one('header');
  const menu = one('.menu');
  const links = all('#navigation a');
  const anchors = links.map(l => one(l.hash));
  const sound = one('#sound');
  const modal = one('#index');
  const filters = all('[data-filter]');
  // A hash identifies the current view, including its own Contact anchor.
  const pages = all('main > .separate');
  const landing = all('main > section:not(.separate):not(#contact)');
  const title = document.title;
  const names = {experience:'Experience & education', skills:'Skills & tools',
    highlights:'Competition highlights', awards:'Awards & certifications', writeups:'CTF write-ups'};
  let view;
  function route(){
    const [id,sub] = location.hash.slice(1).split('/');
    const page = pages.find(el=>el.id===id);
    const next = page?.id || 'home';
    const changed = view!==next;
    if(changed){
      view=next;
      for(const el of landing)el.hidden=!!page;
      for(const el of pages)el.hidden=el!==page;
      document.title=page?names[view]+' — Umair Aziz':title;
      for(const a of all('.contact-button,.mobile-contact'))a.href=page?'#'+view+'/contact':'#contact';
      one('footer a:last-child').href='#'+view;
      window.dispatchEvent(new Event('portfolio:view'));
    }
    if(page && sub==='contact')one('#contact').scrollIntoView({behavior:changed?'instant':'auto'});
    else if(page)window.scrollTo({top:0,behavior:changed?'instant':'auto'});
    else if(changed){
      const target=document.getElementById(id);
      if(!page && target)target.scrollIntoView({behavior:'instant'});
      else window.scrollTo({top:0,behavior:'instant'});
    }
    update();
  }
  window.addEventListener('hashchange',route);
  let tracking = false;
  let current;
  function markSection() {
    const scroll = window.scrollY;
    header.classList.toggle('dark', scroll > 42);
    sound.classList.toggle('compact', scroll > 70);
    const id = view!=='home'?view:anchors.filter(el=>!el.hidden).reduce((last, el) => el.getBoundingClientRect().top <= window.innerHeight * .45 ? el.id : last,'home');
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
  route();
  markSection();

  const more = one('#nav-more-toggle');
  const moreLinks = one('#nav-more-links');
  function openMore(open) {
    more.setAttribute('aria-expanded', String(open));
    moreLinks.hidden = !open;
  }
  more.addEventListener('click', () => openMore(moreLinks.hidden));
  document.addEventListener('click', e => {
    if (!e.target.closest('.nav-more') || e.target.closest('#nav-more-links a')) openMore(false);
  });
  window.addEventListener('hashchange', () => openMore(false));
  window.addEventListener('resize', () => openMore(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !moreLinks.hidden) {
      e.preventDefault();
      e.stopImmediatePropagation();
      openMore(false);
      more.focus();
    }
  });
  function openNav(open) {
    if (!open) openMore(false);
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

  // Load the soundtrack only after a visitor opts in. The analyser listens
  // to the song alone so a mechanical latch cannot trigger a visual beat.
  const AudioEngine=window.AudioContext || window.webkitAudioContext;
  const track=one('#track'),bars=all('.wave i');
  const eyes=one('.eyes'),orbit=one('#orbit');
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  let ctx,master,analyser,bands,music,playing=false,timer,frame,revision=0;
  let average=0,lastHit=0,previous=0,pulse=0;
  function renderBeat(level){
    eyes.style.setProperty('--beat',level);
    orbit.style.setProperty('--beat',level);
    window.dispatchEvent(new CustomEvent('musicpulse',{detail:level}));
  }
  function resetVisuals(){
    cancelAnimationFrame(frame);
    bars.forEach(bar=>bar.style.height='');
    average=pulse=0;
    renderBeat(0);
  }
  function sample(ms){
    if(!playing || document.hidden || calm.matches)return;
    frame=requestAnimationFrame(sample);
    if(ms-previous<32)return;
    previous=ms;
    analyser.getByteFrequencyData(bands);
    const bin=hz=>bands[Math.round(hz*analyser.fftSize/ctx.sampleRate)] || 0;
    [55,110,220,440,880,1760,3520].forEach((hz,i)=>{
      bars[i].style.height=(3+bin(hz)*.08)+'px';
    });
    const bass=(bin(45)+bin(65)+bin(90)+bin(110))/1020;
    average+=.12*(bass-average);
    pulse*=.81;
    if(bass>.46 && bass>average+.085 && ms-lastHit>245){
      pulse=1;lastHit=ms;
    }
    renderBeat(Math.min(1,pulse+.15*bass));
  }
  function initAudio(){
    ctx=new AudioEngine();
    master=ctx.createGain();
    master.gain.value=0;
    master.connect(ctx.destination);
    music=ctx.createGain();
    analyser=ctx.createAnalyser();
    analyser.fftSize=2048;
    analyser.smoothingTimeConstant=.46;
    analyser.minDecibels=-85;
    analyser.maxDecibels=-10;
    bands=new Uint8Array(analyser.frequencyBinCount);
    ctx.createMediaElementSource(track).connect(analyser).connect(music).connect(master);
    const finaleObserver=new IntersectionObserver(([entry])=>{
      music.gain.setTargetAtTime(entry.isIntersecting?.47:1,ctx.currentTime,.38);
    },{threshold:.15});
    finaleObserver.observe(one('#contact'));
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
  }
  function indicate(on,failed=false){
    playing=on;
    sound.setAttribute('aria-pressed',String(on));
    one('#sound-label').textContent=failed?'Retry sound':on?'Sound on':'Sound off';
    sound.title=failed?'Unable to play. Tap to retry':'ToFik DJ — Abrakadabra';
    sound.setAttribute('aria-label',failed?'Retry sound':'Sound · ToFik DJ — Abrakadabra');
  }
  function fade(level,duration){
    const gain=master.gain,now=ctx.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value,now);
    gain.linearRampToValueAtTime(level,now+duration);
  }
  async function playback(on){
    const id=++revision;
    clearTimeout(timer);
    resetVisuals();
    if(!on){
      fade(0,.25);
      timer=setTimeout(()=>{track.pause();ctx.suspend().catch(()=>{})},290);
      return;
    }
    try{
      if(!ctx)initAudio();
      if(!track.hasAttribute('src')||track.error)track.src=track.dataset.src;
      await Promise.all([ctx.resume(),track.play()]);
      if(id!==revision)return;
      fade(.42,.8);
      frame=requestAnimationFrame(sample);
    }catch{
      if(id===revision){track.pause();indicate(false,true)}
    }
  }
  if(!AudioEngine)sound.hidden=true;
  sound.addEventListener('click',()=>{
    indicate(!playing);
    playback(playing);
  });
  track.addEventListener('error',()=>{
    if(playing){indicate(false,true);playback(false)}
  });
  document.addEventListener('visibilitychange',()=>{
    if(playing)playback(!document.hidden);
  });
  calm.addEventListener('change',()=>{
    resetVisuals();
    if(playing&&!calm.matches)frame=requestAnimationFrame(sample);
  });
})();
