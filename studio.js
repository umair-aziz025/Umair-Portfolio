(() => {
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(pointer:fine)');
 const home=$('.hero'), ring=$('#ring'),light=$('#light'),eyes=$('.eyes');
 // Keep each glitch on the text itself. Leave transforms and clipping to
 // the scroll choreography and signature reveal.
 const echoTargets=[
  'h1','p','summary','dt','dd','figcaption','.label','.roles','.tech',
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
 const touchControl='#navigation a,.btn,.contact-button,button:not(.hunter,.owl-glow,.menu,#sound)';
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
 const owls=all('.hunter,.owl-glow'),root=document.documentElement;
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
  for(const owl of owls){
   owl.setAttribute('aria-pressed',String(pinned));
   owl.setAttribute('aria-label',name+' theme. '+(pinned?'Change or reset theme':'Select theme'));
  }
  home.classList.toggle('night',pinned && index===1);
 }
 function leave(){if(!pinned)colour(0)}
 window.addEventListener('blur',leave);
 for(const owl of owls){
  owl.addEventListener('pointerenter',e=>{
   if(e.pointerType!=='mouse'||pinned)return;
   let step=0;
   function preview(){
    colour(sequence[step++ % sequence.length]);
    if(!reduced.matches)cycle=setTimeout(preview,1650);
   }
   preview();
  });
  owl.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')leave()});
  owl.addEventListener('click',e=>{
   if(e.pointerType==='mouse' && !reduced.matches){
    colour(pinned?0:current,true);
   }else colour((current+1)%themes.length,true);
   const status=$('#owlStatus');
   status.textContent=themes[current][0]+' theme'+(pinned && e.pointerType==='mouse'?' · Click owl to reset':'');
   clearTimeout(statusTimer);statusTimer=setTimeout(()=>status.textContent='',2000);
  });
 }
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
   // Observe section headings only until the first reveal, even at a scroll boundary.
   if(title.matches('h2,h3'))titles.unobserve(title);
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
 all('.work,.timeline article,.numbers,#stats,.honors a,.fig').forEach(a=>seen.observe(a));
 async function loadStats(){
  try{
   const res=await fetch('https://api.github.com/users/umair-aziz025',{credentials:'omit'});
   if(!res.ok)return;
   const u=await res.json();
   if(Number.isInteger(u.public_repos))$('#stats').textContent=u.public_repos+' public repos  /  '+u.followers+' followers';
  }catch{/* The profile link remains available offline. */}
 }
 const rail=$('.rail'), [prevAward,playAward,nextAward]=all('.railnav button');
 let pausedAwards=reduced.matches, railVisible=false, awardTimer;
 function scheduleAward(){
  clearTimeout(awardTimer);
  if(pausedAwards||!railVisible||document.hidden||$('dialog[open]')||rail.querySelector(':focus-visible'))return;
  awardTimer=setTimeout(()=>{if(!document.querySelector('dialog[open]'))moveAward(1)},5000);
 }
 function moveAward(dir){
  const end=rail.scrollWidth-rail.clientWidth;
  const step=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
  const left=dir>0 && rail.scrollLeft>=end-2?0:dir<0 && rail.scrollLeft<2?end:rail.scrollLeft+step*dir;
  rail.scrollTo({left,behavior:reduced.matches?'instant':'smooth'});
  scheduleAward();
 }
 function setAwardPause(value){
  pausedAwards=value;
  playAward.textContent=value?'▶':'Ⅱ';
  playAward.setAttribute('aria-label',value?'Play awards':'Pause awards');
  scheduleAward();
 }
 prevAward.onclick=()=>moveAward(-1);
 nextAward.onclick=()=>moveAward(1);
 playAward.onclick=()=>setAwardPause(!pausedAwards);
 setAwardPause(reduced.matches);
 reduced.addEventListener('change',()=>setAwardPause(reduced.matches));
 new IntersectionObserver(([entry])=>{railVisible=entry.isIntersecting;scheduleAward()},{threshold:.2}).observe(rail);
 for(const event of ['scroll','focusin','focusout'])rail.addEventListener(event,()=>queueMicrotask(scheduleAward),{passive:true});
 document.addEventListener('visibilitychange',scheduleAward);
 document.addEventListener('close',scheduleAward,true);
 document.addEventListener('toggle',e=>{if(e.target.matches('dialog'))scheduleAward()},true);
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
 const sections={home:'Home',projects:'Projects',research:'Research paper',about:'About me',experience:'Full-stack experience',balance:'AI Balance Assist',dukaan:'Dukaan Saathi',nazar:'NazarSaathi',skills:'Skills & tools',highlights:'Competition highlights',awards:'Awards & certifications',writeups:'CTF write-ups',contact:'Contact'};
 const jump=k=>{
  revealProject(k);
  const target=$('#'+k);
  if(target.closest('[hidden]') || target.matches('.separate'))location.hash=k;
  else target.scrollIntoView({behavior:'instant'});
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

 // Rotate the spokes as a unit and counter-rotate labels in CSS.
 const orbit=$('#orbit'), lines=$('.network');
 const skills=[
  ['React','RAGShield','projects','Show scan findings alongside the document text that triggered them.'],
  ['MoveNet','AI Balance Assist','balance','Track movement on a phone during a balance assessment.'],
  ['Firebase','Dukaan Saathi','dukaan','Connect shopkeepers and customers with shared order updates.'],
  ['Node.js','AI Balance Assist','balance','Run the Express API for staff access and patient invitations.'],
  ['YOLOv8l','Safety compliance','research','Detect protective gear and associate it with each worker.'],
  ['IPFS','Pentest Audit Trail','audit','Store encrypted evidence separately from its verification record.'],
  ['Burp Suite','CTF write-ups','writeups','Inspect requests and responses while solving web challenges.'],
  ['Python','Safety compliance','research','Track workers across frames and serve results through Flask.']
 ];
 skills.forEach(([name,project,id,description],i)=>{
  const angle=i*Math.PI/4, x=50+36*Math.sin(angle), y=50-36*Math.cos(angle);
  const line=document.createElementNS('http://www.w3.org/2000/svg','path');
  line.setAttribute('d','M50 50L'+x+' '+y);
  lines.append(line);
  const b=document.createElement('button');
  b.textContent=name;
  b.style.left=x+'%';b.style.top=y+'%';
  function select(){
   for(const el of orbit.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===b));
   for(const path of lines.children)path.classList.toggle('active',path===line);
   $('#skilldetail').innerHTML=`<small>In practice</small><h3>${name}</h3><p>${description}</p><a href="#${id}">${project} ↗</a>`;
  }
  b.onclick=b.onfocus=select;
  b.onpointerenter=e=>{if(e.pointerType==='mouse')select()};
  lines.parentNode.append(b);
  if(!i)select();
 });
 const deck=$('.showcase'), track=$('.gallery'), cards=all('.gallery .work');
 const [back,play,next]=all('.slide-controls button');
 let first=0, count=0, timer, motion, visibleDeck=false, paused=false, touching=false;
 const indexAt=i=>(i+cards.length)%cards.length;
 function renderCards(){
  cards.forEach((card,i)=>{
   const slot=indexAt(i-first);
   card.style.order=slot;
   card.inert=slot>=count;
  });
  $('.slide-controls output').textContent='0'+(first+1)+' / 0'+cards.length;
 }
 function schedule(){
  clearTimeout(timer);
  const running=visibleDeck&&!paused&&!document.hidden&&!touching&&!motion&&!$('dialog[open]')&&
   !track.matches(':focus-within')&&!(fine.matches&&track.matches(':hover'));
  deck.classList.toggle('running',running);
  if(running)timer=setTimeout(()=>slide(1),5000);
 }
 function slide(dir){
  if(motion)return;
  const step=cards[0].getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap);
  if(dir<0){first=indexAt(first-1);renderCards()}
  const frames=[{transform:'translateX(0)'},{transform:'translateX(-'+step+'px)'}];
  motion=track.animate(dir>0?frames:frames.reverse(),{duration:reduced.matches?0:660,easing:'cubic-bezier(.22,.72,.22,1)',fill:'forwards'});
  schedule();
  motion.onfinish=()=>{
   if(dir>0){first=indexAt(first+1);renderCards()}
   motion.cancel();motion=null;schedule();
  };
 }
 function revealProject(id){
  const pos=cards.findIndex(c=>c.id===id);
  if(pos<0)return;
  motion?.cancel();motion=null;first=pos;renderCards();schedule();
 }
 function byHash(){revealProject(location.hash.slice(1))}
 window.addEventListener('hashchange',byHash);
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(link)revealProject(link.hash.slice(1));
 });
 function resizeDeck(){
  count=Number(getComputedStyle(track).getPropertyValue('--shown'));
  renderCards();
 }
 new ResizeObserver(resizeDeck).observe(deck);
 resizeDeck();byHash();
 function setPaused(value){
  paused=value;
  play.textContent=value?'▶':'Ⅱ';
  play.setAttribute('aria-label',value?'Play slideshow':'Pause slideshow');
  schedule();
 }
 setPaused(reduced.matches);
 reduced.addEventListener('change',()=>setPaused(reduced.matches));
 play.onclick=()=>setPaused(!paused);
 back.onclick=()=>slide(-1);next.onclick=()=>slide(1);
 for(const event of ['pointerenter','pointerleave','focusin','focusout'])track.addEventListener(event,()=>queueMicrotask(schedule));
 document.addEventListener('visibilitychange',schedule);
 new MutationObserver(schedule).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
 let start;
 track.addEventListener('touchstart',e=>{start=e.touches[0];touching=true;schedule()},{passive:true});
 track.addEventListener('touchcancel',()=>{touching=false;schedule()});
 track.addEventListener('touchend',e=>{
  touching=false;
  const end=e.changedTouches[0],dx=end.clientX-start.clientX;
  if(Math.abs(dx)>Math.max(40,Math.abs(end.clientY-start.clientY)))slide(dx<0?1:-1);
  schedule();
 });
 const watch=new IntersectionObserver(entries=>{
  for(const entry of entries){
   entry.target.classList.toggle('in-view',entry.isIntersecting);
   if(entry.target===deck){visibleDeck=entry.isIntersecting;schedule()}
  }
 },{threshold:.15});
 [deck,orbit,$('.fig'),$('.prize'),$('.medal'),$('.wings')].forEach(el=>watch.observe(el));
})();
