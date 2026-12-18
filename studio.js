(() => {
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(pointer:fine)');
 const home=$('.hero'), ring=$('#ring'),light=$('#light'),eyes=$('.eyes');
 // Keep each glitch on the text itself. Leave transforms and clipping to
 // the scroll choreography and signature reveal.
 const echoTargets=[
  'h1','h2','h3','p','summary','dt','dd','figcaption','.label','.roles','.tech',
  '.chapters a','.source a','#stats','.method a','#skilldetail a','#skilldetail small',
  '.honors span','.flow span','.row strong','.row span','#awardBody small',
  '.wordmark > span','footer a:not(.wordmark)','.scroll span','#sound-label'
 ].join(',');
 function echoText(text){
  if(!text || reduced.matches)return;
  const style=getComputedStyle(text);
  const accent=style.getPropertyValue('--warm').trim();
  const shift=Math.min(5,parseFloat(style.fontSize)*.11);
  const split=(x,color)=>({textShadow:x+'px 0 '+color+', '+(-x*.6)+'px 0 currentColor'});
  text.animate([split(-shift,accent),split(shift,'currentColor'),
    {textShadow:'none'},split(-shift*.65,accent),{textShadow:'none'}],
    {duration:320,easing:'steps(5, end)'});
 }
 document.addEventListener('pointerover',event=>{
  if(event.pointerType!=='mouse'||event.buttons)return;
  const text=event.target.closest(echoTargets);
  if(text && !text.contains(event.relatedTarget))echoText(text);
 });
 // Wait for a completed tap. Native scrolling, zoom, selection and links
 // stay in control of the gesture, including on touch-enabled laptops.
 let tap=null;
 const touchControl='#navigation a,.btn,.contact-button,button:not(.hunter,.menu,#sound)';
 document.addEventListener('pointerdown',e=>{
  tap=null;
  if(!e.isPrimary || e.pointerType!=='touch' || reduced.matches)return;
  const control=e.target.closest(touchControl);
  const text=control?.querySelector('.action-text') || control || e.target.closest(echoTargets);
  if(text)tap={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,text};
 },{passive:true});
 function checkTap(e){
  if(tap?.id!==e.pointerId)return;
  if(e.type==='pointercancel'||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10){
   tap=null;
  }else if(e.type==='pointerup'){
   if(e.timeStamp-tap.time<500)echoText(tap.text);
   tap=null;
  }
 }
 for(const type of ['pointermove','pointerup','pointercancel']){
  document.addEventListener(type,checkTap,{passive:true});
 }
 // Hover previews the palette. Click to keep it across sections and dialogs.
 const owl=$('.hunter'),root=document.documentElement;
 const themes=[
  ['Amber',0,'#ff9138','#e8b887'],
  ['Ice blue',165,'#62ccff','#a6e3ff'],
  ['Violet',245,'#bd96ff','#d7bcff'],
  ['Rose',315,'#ff789b','#ffb2c8'],
  ['Mint',110,'#58e6b0','#a0f1d1']
 ];
 const sequence=[1,2,3,0,3,2,1,4,0,4];
 let rotation=0, current=0, pinned=false, cycle;
 function colour(index,keep=false){
  clearInterval(cycle);
  current=index;pinned=keep && index!==0;
  const [name,angle,accent,highlight]=themes[index];
  rotation+=((angle-rotation%360+540)%360)-180;
  root.style.setProperty('--owl-tone',rotation+'deg');
  root.style.setProperty('--warm',accent);
  root.style.setProperty('--gold',highlight);
  owl.setAttribute('aria-pressed',String(pinned));
  owl.setAttribute('aria-label',name+' theme. '+(pinned?'Change or reset theme':'Select theme'));
  home.classList.toggle('night',pinned && index===1);
 }
 owl.addEventListener('pointerenter',e=>{
  if(e.pointerType!=='mouse'||pinned)return;
  let step=0;
  function preview(){
   colour(sequence[step++ % sequence.length]);
   if(!reduced.matches)cycle=setTimeout(preview,1650);
  }
  preview();
 });
 function leave(){if(!pinned)colour(0)}
 owl.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')leave()});
 window.addEventListener('blur',leave);
 owl.addEventListener('click',e=>{
  if(e.pointerType==='mouse' && !reduced.matches){
   colour(pinned?0:current,true);
  }else colour((current+1)%themes.length,true);
  const status=$('#owlStatus');
  status.textContent=themes[current][0]+' theme'+(pinned && e.pointerType==='mouse'?' · Click owl to reset':'');
  clearTimeout(statusTimer);statusTimer=setTimeout(()=>status.textContent='',2000);
 });
 // Fast start, even if media is still arriving.
 if(location.hash || scrollY || reduced.matches) $('#curtain').remove();
 // Keep the intro delays stable until the signature has finished.
 else setTimeout(()=>$('#curtain')?.remove(),2300);
 function progress(){
  $('#progress').style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')';
 }
 window.addEventListener('scroll',progress,{passive:true});progress();
 window.addEventListener('pointermove',e=>{
  if(!fine.matches||reduced.matches||e.pointerType!=='mouse')return;
  const x=e.clientX,y=e.clientY;
  ring.style.transform='translate('+x+'px,'+y+'px)';ring.style.opacity=1;
  ring.classList.toggle('over',!!e.target.closest('a, button, summary'));
  light.style.transform='translate('+x+'px,'+y+'px)';
  if(scrollY<home.offsetHeight)eyes.style.transform='translate('+((x/innerWidth-.72)*11)+'px,'+((y/innerHeight-.45)*9)+'px)';
 },{passive:true});
 document.documentElement.onpointerleave=()=>ring.style.opacity=0;
 all('.primary,.contact-button').forEach(a=>{
  a.onpointermove=e=>{
   if(!fine.matches||reduced.matches)return;
   let r=a.getBoundingClientRect();
   a.style.translate=(e.clientX-r.x-r.width/2)*.1+'px '+(e.clientY-r.y-r.height/2)*.18+'px'
  };
  a.onpointerleave=()=>a.style.translate='';
 });
 // A title can be inside the viewport during a movie while its parent is
 // still transparent. Start the lettering only when the text is readable.
 const waiting=new Set();
 let titleFrame=0;
 function revealTitles(){
  titleFrame=0;
  for(const title of waiting){
   const layer=title.closest('.copy,#about,#skills,#highlights');
   if(layer && layer.style.opacity!=='' && Number(layer.style.opacity)<.55)continue;
   waiting.delete(title);
   if(!reduced.matches)title.classList.add('signing');
  }
 }
 function scheduleTitles(){
  if(waiting.size&&!titleFrame)titleFrame=requestAnimationFrame(revealTitles);
 }
 const titles=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting)waiting.add(target);
   else{
    waiting.delete(target);
    target.classList.remove('signing');
   }
  }
  scheduleTitles();
 },{rootMargin:'-8% 0px -8% 0px'});
 // Hover takes over the entrance without replaying it on pointer exit.
 function finishEntry(event){
  if(event.pointerType==='touch')return;
  const button=event.target.closest('.btn,.contact-button');
  if(button)button.classList.remove('signing');
 }
 document.addEventListener('pointerover',finishEntry);
 document.addEventListener('focusin',finishEntry);
 all('.btn,.contact-button').forEach(button=>titles.observe(button));
 all('main .ink').forEach(span=>titles.observe(span.parentElement));
 window.addEventListener('scroll',scheduleTitles,{passive:true});
 window.addEventListener('resize',scheduleTitles);
 const seen=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return;
  seen.unobserve(target);
  if(target.id==='stats'){loadStats();return}
  if(reduced.matches)return;
  if(target.classList.contains('numbers')){
   const stats=all('[data-count]'),start=performance.now();
   const tick=now=>{
    const t=reduced.matches?1:Math.min(1,(now-start)/1050);
    stats.forEach(el=>{
     const raw=el.dataset.count;
     if(raw==='1')return;
     el.firstChild.nodeValue=(Number(raw)*(1-(1-t)**3)).toFixed(raw.includes('.')?2:0);
    });
    if(t<1)requestAnimationFrame(tick)
   };
   requestAnimationFrame(tick);
  }
  target.animate([{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],
   {duration:760,easing:'cubic-bezier(.19,1,.22,1)',delay:target.matches('p+p')?90:0,fill:'backwards'});
 }),{threshold:.14});
 all('.bio p,.numbers,#stats,.honors a').forEach(a=>seen.observe(a));
 async function loadStats(){
  try{
   const res=await fetch('https://api.github.com/users/umair-aziz025',{credentials:'omit'});
   if(!res.ok)return;
   const u=await res.json();
   if(Number.isInteger(u.public_repos))$('#stats').textContent=u.public_repos+' public repos  /  '+u.followers+' followers';
  }catch{/* The profile link remains available offline. */}
 }
 all('.railnav button').forEach((b,i)=>b.onclick=()=>$('.rail').scrollBy({left:(i?1:-1)*($('.rail article').offsetWidth+16),behavior:reduced.matches?'instant':'smooth'}));
 // Keep the credential names and evidence links in the page as the source of truth.
 const award=$('#award'),entries=all('.rail article'),control=all('.awardControls button');
 const insignia=['book','chat','code','terminal','trophy','grid','layers','terminal','code','document'];
 const destinations=['#about','#research','.honors a:first-child','.honors a:nth-child(3)','.honors a:nth-child(4)'];
 const topics=['Academic distinction','Conference presentation','AI hackathon','Security competition','Security competition','Professional certificate','Professional specialization','Threat hunting and incident response','Cybersecurity analysis','Digital investigation'];
 let selected=0;
 function emblem(i){
  return '<div class="seal" aria-hidden="true"><svg class="icon"><use href="#i-'+insignia[i]+'"/></svg></div>'
 }
 function preview(i){
  selected=(i+entries.length)%entries.length;
  const source=entries[selected],panel=$('#awardBody');
  panel.innerHTML=emblem(selected)+'<small>'+source.querySelector('small').textContent+'</small><h2 id="awardName">'+source.dataset.name+'</h2><p>'+(source.querySelector('span')?.textContent||topics[selected])+'</p>';
  if(destinations[selected]){
   const ref=$(destinations[selected]),link=document.createElement('a');
   link.href=ref.href||destinations[selected];
   link.textContent=['View biography','View research'][selected]||'View event on LinkedIn ↗';
   if(ref.href){link.target='_blank';link.rel='noopener noreferrer'}
   link.onclick=()=>award.close();panel.append(link);
  }
  $('.awardControls output').textContent=(selected+1)+' / '+entries.length;
  if(!award.open)award.showModal();
  if(!reduced.matches)panel.animate([{opacity:.25,transform:'scale(.74)'},{opacity:1,transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
  window.dispatchEvent(new CustomEvent('latch',{detail:1}));
 }
 entries.forEach((entry,i)=>{
  entry.dataset.name=entry.querySelector('small').nextSibling.textContent;
  const button=document.createElement('button');button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-label','View '+entry.dataset.name);
  button.innerHTML=emblem(i);button.append(...entry.childNodes);entry.append(button);
  button.onclick=()=>preview(i)
 });
 control.forEach((b,i)=>b.onclick=()=>preview(selected+(i?1:-1)));
 award.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();preview(selected+(e.key==='ArrowLeft'?-1:1))}
 });
 award.addEventListener('click',e=>{if(e.target===award&&!award.matches(':hover'))award.close()});

 const stories={
  projects:['RAGShield','rag','RAGShield dashboard','A language model can mistake instructions in a retrieved document for instructions from the user. How can a developer spot that before release?','I separated the system prompt, retrieved context and model response so a reviewer can see where a suspicious instruction first appeared.','Documents & prompts','Local scanner','Risk report','The same warning can have different consequences depending on the tools an AI application can use. The console keeps evidence next to the risk category for human review.','The library includes 22 test prompts, OWASP LLM mappings and Markdown reports. The local scanner flags patterns that warrant review.'],
  audit:['Pentest Audit Trail','audit','V2 repository documentation and workflow','A reviewer needs to know whether a file changed between a security assessment and the final report.','I separated the encrypted evidence from the permissions and signed records that describe it.','Encrypted files','IPFS + signed manifest','Export verification','Access can change during an engagement. The prototype uses wallet authentication and per-engagement permissions on Ethereum, with SQLite for persistent records.','Reviewers can verify closed exports independently using the manifest. This is a research prototype.'],
  phishguard:['PhishGuard Learn','phish','PhishGuard training homepage','A convincing email can look familiar even when its sender or destination is wrong. A list of warnings gives people little opportunity to practise.','I built short exercises where learners examine suspicious messages and get an explanation of each warning sign.','Example message','Learner decision','Feedback','A right or wrong answer alone offers little help with the next message. The lessons connect clues in the example to practical steps for protecting an account.','Learners can practise inspecting messages in the browser and revisit lessons in the public demo.']
 };
 const study=$('#study'),cmd=$('#command'),input=$('#command input'),out=$('#output'),matches=$('#matches');
 all('.dismiss').forEach(b=>b.onclick=()=>b.closest('dialog').close());
 function show(id){
  const [title,img,alt,problem,design,a,b,c,challenge,result]=stories[id];
  const section=$('#'+id),url=all('#index .row').find(r=>r.querySelector('strong').textContent===title).href;
  all('#story .btn').forEach(button=>{titles.unobserve(button);waiting.delete(button)});
  $('#story').innerHTML=`<div class="label">Project study / 0${Object.keys(stories).indexOf(id)+1}</div><h2 id="studyTitle">${title}</h2><div class="tech">${section.querySelector('.tech').textContent}</div>
   <p>${problem}</p><figure><img src="assets/${img}.png" alt="${alt}"><figcaption>${alt}</figcaption></figure>
   <h3>How it works</h3><p>${design}</p><div class="flow"><span>${a}</span>→<span>${b}</span>→<span>${c}</span></div>
   <h3>Engineering challenge</h3><p>${challenge}</p><h3>Result</h3><p>${result}</p>
   <div class="actions"><a class="btn primary" href="${url}" target="_blank" rel="noopener"><span class="action-text"><span class="pen">Visit</span> GitHub ↗</span></a>${id==='phishguard'?'<a class="btn" href="https://phishguard-learn.vercel.app/" target="_blank" rel="noopener"><span class="action-text">Live <span class="pen">demo</span> ↗</span></a>':''}<button class="btn" id="nextStudy"><span class="action-text">Next <span class="pen">study</span> →</span></button></div>`;
  all('#story .btn').forEach(button=>titles.observe(button));
  $('#nextStudy').onclick=()=>show(Object.keys(stories)[(Object.keys(stories).indexOf(id)+1)%3]);
  if(!study.open)study.showModal();
  study.scrollTop=0;study.querySelector('.dismiss').focus()
 }
 all('[data-study]').forEach(b=>b.onclick=()=>show(b.dataset.study));
 const sections={home:'Home',projects:'Projects',research:'Research paper',about:'About me',skills:'Skills & tools',highlights:'Achievements',writeups:'CTF write-ups',contact:'Contact'};
 const jump=k=>{
  $('#'+k).scrollIntoView({behavior:'instant'});
  if(k==='home')window.dispatchEvent(new Event('portfolio:home'));
 };
 const actions=[...Object.entries(sections).map(([k,v])=>[v,()=>jump(k)]),...Object.keys(stories).map(id=>[stories[id][0]+' · Case study',()=>show(id)]),['Project index',()=>$('.open-index').click()],['Download CV',()=>$('.hero a[download]').click()],['Terminal',()=>palette(true)]];
 let cursor=0,items=[];
 function choose(i){if(!items[i])return;cmd.close();items[i][1]()}
 function search(){
  cursor=0;matches.replaceChildren();
  const query=input.value.trim().toLowerCase();
  items=actions.filter(a=>a[0].toLowerCase().includes(query));
  if(['owl','flag','help','whoami','ls'].includes(query))items.unshift(['Run '+query+' in terminal',()=>{palette(true);run(query)}]);
  items.forEach(([name],i)=>{
   const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(i);matches.append(b)
  });
  if(!items.length)matches.textContent='No matches';
  highlight()
 }
 function highlight(){[...matches.children].forEach((b,i)=>{b.classList.toggle('active',i===cursor);if(i===cursor)b.scrollIntoView({block:'nearest'})})}
 function palette(shell=false){
  if($('.menu-open'))$('.menu').click();
  $('#mode').textContent=shell?'umair@mirpur  ~  $':'Quick navigation';
  out.hidden=!shell;matches.hidden=shell;$('#suggestions').hidden=!shell;
  $('#submitCmd').textContent=shell?'Run':'Go';
  cmd.setAttribute('aria-label',shell?'Portfolio terminal':'Command palette');
  input.placeholder=shell?'Type help and press Enter':'Search sections and projects…';input.value='';
  out.textContent='Portfolio terminal · local commands only\nType a command and press Enter, or tap a shortcut below.';
  if(!cmd.open)cmd.showModal();input.focus();
  if(!shell)search()
 }
 $('#launch').onclick=()=>palette(true);
 if(/Mac/.test(navigator.platform))$('#quick').textContent='⌘ K';
 $('#quick').onclick=()=>palette();$('#shell').onclick=()=>palette(true);
 input.oninput=()=>{if(out.hidden)search()};
 input.onkeydown=e=>{
  if(out.hidden&&items.length&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();cursor=(cursor+(e.key==='ArrowUp'?-1:1)+items.length)%items.length;highlight()}
 };
 $('#command form').onsubmit=e=>{
  e.preventDefault();if(out.hidden)return choose(cursor);
  run(input.value)
 };
 let statusTimer;
 function run(raw){
  const k=raw.trim().toLowerCase();input.value='';input.focus();if(!k)return;
  if(k==='exit')return cmd.close();
  if(k==='clear'){out.textContent='';return}
  if(Object.hasOwn(sections,k)){cmd.close();jump(k);return}
  if(k==='owl'){
   cmd.close();jump('home');
   const enabled=!home.classList.contains('night');
   colour(enabled?1:0,true);
   const status=$('#owlStatus');
   status.textContent=enabled?'Night vision enabled · Run owl again to reset':'Amber vision restored';
   clearTimeout(statusTimer);statusTimer=setTimeout(()=>status.textContent='',3800);return
  }
  const replies={help:'whoami · ls · clear · exit · owl · flag\n'+Object.keys(sections).join(' · '),whoami:'Umair Aziz / Application Security & AI / Mirpur',ls:Object.keys(sections).join('  '),flag:'CTF{watch_the_amber_eyes}'};
  out.textContent+= '\n$ '+k+'\n'+(Object.hasOwn(replies,k)?replies[k]:'Unknown command. Try help.');out.scrollTop=out.scrollHeight
 };
 all('#suggestions button').forEach(btn=>btn.onclick=()=>run(btn.textContent));
 if(new URLSearchParams(location.search).has('terminal'))palette(true);
 document.addEventListener('keydown',e=>{
  if(e.isComposing||e.defaultPrevented)return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
   e.preventDefault();if(cmd.open)return cmd.close();$('dialog[open]')?.close();palette()
   }else if((e.key==='\u0060'||e.code==='Backquote')&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&!$('dialog[open]')&&!e.target.closest('input,textarea,select,[contenteditable]')){
   e.preventDefault();
   if(!e.repeat)palette(true)
  }
 });
 // Rotate actual 3D coordinates, then project them onto accessible HTML buttons.
 const nodes=[['Python','YOLOv8l worker tracking','research'],['React','RAGShield interface','projects'],['IPFS','Encrypted evidence storage','audit'],['Node.js','Phishing awareness lessons','phishguard'],['Flask','Safety monitoring dashboard','research'],['Ethereum','Evidence permissions','audit'],['TypeScript','LLM risk reports','projects'],['SQLite','Audit records','audit'],['YOLOv8l','PPE detection','research'],['Burp Suite','Web security write-ups','writeups'],['Vite','RAGShield development','projects'],['PostgreSQL','Safety session logs','research']];
 const orbit=$('#orbit'),canvas=orbit.querySelector('canvas'),ctx=canvas.getContext('2d');
 const projects={research:'Safety Compliance Detection',projects:'RAGShield',audit:'Pentest Audit Trail',phishguard:'PhishGuard',writeups:'CTF field notes'};
 const uses=['Tracks workers across video frames to connect detections to a person.','Displays scan findings alongside the retrieved text that triggered them.','Stores encrypted evidence separately from its verification record.','Delivers phishing simulations and the lessons that follow.','Serves the monitoring dashboard and session results.','Records evidence permissions and verification events.','Structures LLM test results for the reporting interface.','Keeps audit records available for review.','Detects protective equipment in video frames.','Inspect HTTP requests and responses while tracing web challenges.','Builds the scanner’s front end.','Stores safety events for each monitoring session.'];
 let angle=0,visible=false,frame,previous=0;
 const buttons=nodes.map(([name,desc,link],i)=>{
  const b=document.createElement('button');b.textContent=name;
  function display(){
   for(const a of orbit.querySelectorAll('button'))a.setAttribute('aria-pressed',String(a===b));
   $('#skilldetail').innerHTML=`<small>${desc}</small><h3>${name}</h3><p>${uses[i]}</p><a href="#${link}">${projects[link]} ↗</a>`
  }
  b.onpointerenter=b.onfocus=b.onclick=display;orbit.append(b);if(!i)display();return b
 });
 function draw(now=0){
  const w=orbit.clientWidth,h=orbit.clientHeight;if(!w||!h)return;
  if(canvas.width!==2*w||canvas.height!==2*h){canvas.width=2*w;canvas.height=2*h;ctx.scale(2,2)}
  ctx.clearRect(0,0,w,h);
  if(!orbit.matches(':hover,:focus-within')&&!reduced.matches)angle+=Math.max(0,Math.min(50,now-previous))*.00024;
  previous=now;
  const sizes=buttons.map(b=>[b.offsetWidth,b.offsetHeight]);
  const pts=buttons.map((b,i)=>{
   const a=i*Math.PI/6+angle,z=Math.sin(a),radius=i%2?.355:.435;
   const x=w*(.5+radius*Math.cos(a)),v=h*(.5+radius*z);
   return [x,v,z]
  });
  // Separate labels in screen space when near and far points cross.
  for(let pass=0;pass<6;pass++){
   pts.forEach((a,i)=>{
    for(let j=0;j<i;j++){
     const b=pts[j],dx=a[0]-b[0],dy=a[1]-b[1];
     const gap=(sizes[i][0]+sizes[j][0])*.5+4;
     if(Math.abs(dx)<gap&&Math.abs(dy)<sizes[i][1]+4){
      const push=(sizes[i][1]+4-Math.abs(dy))*.5;
      a[1]+=Math.sign(dy||1)*push;b[1]-=Math.sign(dy||1)*push;
     }
    }
    a[0]=Math.max(sizes[i][0]/2,Math.min(w-sizes[i][0]/2,a[0]));
    a[1]=Math.max(16,Math.min(h-16,a[1]));
   })
  }
  buttons.forEach((b,i)=>{
   const [x,y,z]=pts[i];
   b.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) scale(${.9+.13*z})`;
   b.style.zIndex=Math.round(10+z*9);b.style.opacity=.8+z*.2;
  });
  const active=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');
  for(const [i,r] of [.435,.355,.28].entries()){
   ctx.beginPath();ctx.ellipse(w/2,h/2,w*r,h*r,0,0,2*Math.PI);
   ctx.strokeStyle=i===active%2?'#ffb16eb5':'#ffb16e4a';ctx.lineWidth=.9;ctx.stroke();
   ctx.beginPath();ctx.ellipse(w/2,h/2,w*r,h*r,0,angle*3+i*2,angle*3+i*2+.22);
   ctx.strokeStyle='#ffcd98';ctx.lineWidth=2;ctx.stroke()
  }
  if(active>=0){
   const [x,y]=pts[active],a=Math.atan2(y-h/2,x-w/2);
   const sx=w*(.5+.18*Math.cos(a)),sy=h*(.5+.18*Math.sin(a));
   ctx.save();ctx.shadowColor='#ff8c32';ctx.shadowBlur=9;ctx.strokeStyle='#ffca8c';ctx.lineWidth=1.6;
   ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(x,y);ctx.stroke();
   const t=(now%1450)/1450;
   ctx.beginPath();ctx.arc(sx+(x-sx)*t,sy+(y-sy)*t,2.4,0,Math.PI*2);ctx.fillStyle='#fff1ce';ctx.fill();ctx.restore()
  }
 }
 function spin(t){if(!visible)return;if(t-previous>=33)draw(t);if(!reduced.matches)frame=requestAnimationFrame(spin)}
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;cancelAnimationFrame(frame);if(visible){draw();frame=requestAnimationFrame(spin)}}).observe(orbit);
 new ResizeObserver(()=>draw(previous)).observe(orbit);
 reduced.addEventListener('change',()=>{cancelAnimationFrame(frame);if(visible)frame=requestAnimationFrame(spin)})
})();

// Seek the submitted films at most once per decoded frame, in either direction.
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=x=>Math.min(1,Math.max(0,x));
 const mobile=window.touchReels;
 function mobileClip(original,id){
  const video=document.createElement('canvas');
  video.width=576;video.height=324;
  video.dataset.src=original.dataset.src;
  const ctx=video.getContext('2d');
  if(!ctx)return null;
  video.style.backgroundImage='url("'+original.poster+'")';
  video.style.backgroundSize='contain';
  original.replaceWith(video);
  let last=-1;
  return {video,set(p){
    const index=Math.round(p*(mobile.counts[id]*12-1));
    if(index===last)return;
    const sheet=Math.floor(index/12),cell=index%12;
    const source=mobile.get(id,sheet);
    if(!source)return;
    if(source.ready){
      ctx.drawImage(source.img,cell%4*576,Math.floor(cell/4)*324,576,324,0,0,576,324);
      video.style.backgroundImage='none';
      last=index;
      mobile.get(id,sheet+(cell>=6?1:-1));
    }
  }};
 }
 const groups=[...document.querySelectorAll('.sequence')].map(el=>{
  const stage=el.firstElementChild;
  const clips=[...el.querySelectorAll('video')].map(video=>{
   let target=0,watchdog,retried=false;
   function seek(){
    if(video.error||video.seeking||video.readyState<1||!Number.isFinite(video.duration))return;
    const time=Math.min(video.duration-.05,Math.round(target*video.duration*20)/20);
    if(Math.abs(video.currentTime-time)<=.024)return;
    video.currentTime=time;
    clearTimeout(watchdog);
    watchdog=setTimeout(()=>{
     if(!video.seeking||retried||reduced.matches)return;
     const rect=video.getBoundingClientRect();
     if(rect.bottom>0 && rect.top<innerHeight){
      retried=true;
      video.load();
     }
    },2400);
   }
   video.addEventListener('seeked',()=>{clearTimeout(watchdog);retried=false;seek()});
   video.addEventListener('loadedmetadata',seek);
   const native={video,set(p){target=p;seek()}};
   if(!mobile)return native;
   const id=Number(video.dataset.src.slice(6,8))-1;
   const compact=mobileClip(video,id);
   if(!compact)return native;
   // A missing or corrupt mobile file falls back to the original MP4.
   return {get video(){return compact.video.isConnected?compact.video:video},set(p){
     if(!mobile.failed.has(id))return compact.set(p);
     if(compact.video.isConnected){
       compact.video.replaceWith(video);
       video.muted=true;video.preload='auto';video.src=video.dataset.src;request();
     }
     native.set(p);
   }};
  });
  return {stage,el,clips};
 });
 const preload=new IntersectionObserver(entries=>{
  for(const e of entries){
   if(!e.isIntersecting||reduced.matches){
    for(const v of e.target.querySelectorAll('video[src]')){
     v.removeAttribute('src');v.load();
    }
    continue;
   }
   if(mobile){
    for(const surface of e.target.querySelectorAll('canvas[data-src]')){
      mobile.warm(Number(surface.dataset.src.slice(6,8))-1);
    }
   }
   for(const v of e.target.querySelectorAll('video'))if(!v.hasAttribute('src')){
    v.muted=true;v.preload='auto';v.src=v.dataset.src;
   }
  }
 },{rootMargin:'110% 0px'});
 // One visible subject across each movie / chapter / movie boundary.
 const docks=['.medal','.core','.prize'].map((selector,i)=>{
  const image=document.querySelector(selector);
  const chapter=image.closest('section,#skills');
  const floating=image.cloneNode(false);
  floating.className='traveller';floating.loading='eager';
  document.body.append(floating);
  return {image,chapter,floating,arrival:groups[i],departure:groups[i+1]};
 });
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 function connect(){
  const paths=[];
  for(const {image,chapter,floating,arrival,departure} of docks){
   const end=arrival.el.getBoundingClientRect().bottom;
   const start=departure.el.getBoundingClientRect().top;
   const h=arrival.stage.offsetHeight;
   const incoming=h-end<=start;
   // End the approach before the next take can start, even on very tall displays.
   const gap=start-end;

   const distance=incoming?h-end:start;

   const target=image.getBoundingClientRect();
   const cy=target.top+target.height/2;
   const cx=target.left+target.width/2;
   // Leave the entire chapter readable at the navigation anchor, even when
   // the viewport is taller than the content or very short in landscape.
   const inset=parseFloat(getComputedStyle(chapter).scrollMarginTop)||0;
   const edge=Math.max(1,Math.min((gap+h)*.48,incoming
     ? Math.min(.84*h,h-inset)
     : Math.min(.94*gap,h,Math.max(.84*h,start-cy+.32*h))));
   const longExit=!incoming && target.bottom-start < -edge;
   const center=document.documentElement.clientWidth/2;

   const moving=!reduced.matches && distance>=0 && distance<edge;
   const ownsImage=moving && !longExit;
   image.style.visibility=ownsImage?'hidden':'';
   floating.hidden=!moving;
   if(moving){
    const ratio=distance/edge;
    const u=smooth(ratio/(incoming?.86:1));
    const src=incoming?arrival.clips.at(-1).video:departure.clips[0].video;
    const full=src.offsetWidth;
    const native=Math.min(target.width,target.height*16/9);
    const size=full+(native-full)*u;
    const x=center+(longExit?0:cx-center)*u;
    // Follow the landing point while the page itself moves underneath.
    const aim=incoming?cy-edge*(.86-ratio)*(1-smooth((ratio-.37)/.49))
      :cy+edge*(1-ratio)*(1-smooth((ratio-.78)/.22));
    const y=h/2+((longExit?h*.91:aim)-h/2)*u;
    floating.style.width=size+'px';
    floating.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
    floating.style.opacity=longExit?1-smooth((ratio-.42)/.58):1;
    if(!longExit){
     chapter.style.opacity=smooth((ratio-(incoming?.70:.73))/.24);
    }else chapter.style.opacity='';
    paths.push({x,y,radius:Math.min(size*.20,h*.37),u:incoming?ratio:1-ratio});
   }else chapter.style.opacity='';
  }
  window.dispatchEvent(new CustomEvent('embers',{detail:paths}));
 }
 let raf=0,last=-1,previousCue=null;
 function draw(){
  raf=0;connect();if(reduced.matches)return;
  for(const {stage,el,clips} of groups){
   const r=el.getBoundingClientRect(),h=stage.offsetHeight;
   if(!h||r.top>innerHeight||r.bottom<0)continue;
   const raw=-r.top/(r.height-h),p=clamp(raw)*clips.length;
   const first=el===groups[0].el,final=el===groups.at(-1).el;
   stage.style.visibility=(!first&&raw<=0)||(!final&&raw>=1)?'hidden':'';
   const index=Math.min(clips.length-1,Math.floor(p));
   const t=p-index;
   const n=Number(clips[index].video.dataset.src.slice(6,8));
   if(raw>0&&raw<1&&last!==n){last=n;dispatchEvent(new CustomEvent('scenechange',{detail:n-3}))}
   const depth=Math.sin(t*Math.PI);
   stage.style.setProperty('--aura',.38+.57*depth);
   if(raw>=0&&raw<=1){
    const cue=t<[.36,.51,.57,.46,.61][n-7]?0:1;
    if(previousCue?.n===n && previousCue.cue!==cue)
     dispatchEvent(new CustomEvent('latch',{detail:cue}));
    previousCue={n,cue};
   }
   if(n!==11)stage.style.opacity=first?clamp((innerHeight-r.top)/(.64*h)):1;
   clips.forEach(({video,set},i)=>{
    const q=clamp(p-i);
    const k=Number(video.dataset.src.slice(6,8));
    const zoom=k===7?1+.32*clamp(q*3):k===11?1+.30*clamp((1-q)*3):k===9?1.52:1.32;
    video.style.setProperty('--zoom',zoom*100+'%');
    video.style.transform='scale('+(1+.065*Math.sin(q*Math.PI))+')';
    video.style.opacity=clips.length===1?1:i===0?clamp((1.025-p)*20):clamp((p-.975)*20);
    if(clips.length===1 || Math.abs(p-i-.5)<.65)set(q);
   });
  }
 }
 function request(){if(!raf)raf=requestAnimationFrame(draw)}
 if(mobile)window.addEventListener('reelready',request);
 for(const {el} of groups)preload.observe(el);
 for(const type of ['scroll','resize','pageshow','load'])window.addEventListener(type,request,{passive:true});
 reduced.addEventListener('change',()=>{for(const {el} of groups){preload.unobserve(el);preload.observe(el)}request()});
 new ResizeObserver(request).observe(document.querySelector('main'));
 request();
})();
