const q=(s)=>document.querySelector(s);
const setButtons=(selector,key,value)=>document.querySelectorAll(selector).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===value)));
const examples={
 sum:['What’s the difference between the routes?','The cliff walk is shorter and steeper. Pick the harbor route for an easier walk if you have more time.'],
 compare:['Which route works better in windy weather?','The route notes describe the cliff walk as exposed. The sample weather tab also predicts strong coastal gusts, so the harbor route is the better fit.']
};
const providers={
 local:['On this Mac','Orbit’s local model · Ollama · LM Studio','Run a supported model on your Mac instead of sending prompts to a cloud provider.'],
 cloud:['Cloud API','OpenAI (GPT) · Claude · Gemini · OpenRouter','Connect a supported provider using your own API key. Requests go to that provider, and API billing is separate from a ChatGPT subscription.']
};
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.action;setButtons('[data-action]','action',id);[q('#question').textContent,q('#answer').textContent]=examples[id];}));
document.querySelectorAll('[data-provider]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.provider;setButtons('[data-provider]','provider',id);[q('#mode').textContent,q('#provider-names').textContent,q('#provider-detail').textContent]=providers[id];}));
const list=q('#tab-list'), original=Array.from(list.children).map(el=>el.cloneNode(true));
const groups=[['Routes',[0,3]],['Food stops',[1,4]],['Weather',[2,5]]];
const organize=q('#organize'), undo=q('#undo');
organize.addEventListener('click',()=>{
 if(list.classList.contains('grouped')){list.querySelectorAll('details').forEach(el=>el.open=true);return;}
 list.replaceChildren(...groups.map(([name,ids],index)=>{
 const d=document.createElement('details'), s=document.createElement('summary');d.open=index===0;s.textContent=name+' · '+ids.length;d.append(s,...ids.map(i=>original[i].cloneNode(true)));return d;
 }));
 list.classList.add('grouped'); organize.textContent='Expand groups';undo.hidden=false;q('#tab-status').textContent='6 tabs organized into 3 groups.';
});
undo.addEventListener('click',()=>{
 list.replaceChildren(...original.map(el=>el.cloneNode(true)));list.classList.remove('grouped');organize.textContent='Organize tabs';undo.hidden=true;q('#tab-status').textContent='Original tab order restored.';organize.focus();
});

// Web adaptation of the native OrbitOrb core and satellite math.
const orb=q('#panel-orb'), core=q('#orb-core'), dots=[...orb.querySelectorAll('g circle')], orbStatus=q('#orb-status');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const satellites=[[18,152,.87,.15,.76],[16,159,.90,2.40,-.62],[14.5,166,.91,4.30,.57]];
let orbFrame=0, orbTimer=0;
function animateOrb(level){
 cancelAnimationFrame(orbFrame);clearTimeout(orbTimer);
 orb.classList.add('active');orbStatus.textContent=reduce.matches?'Still preview (Reduce Motion).':'Orbit is thinking…';
 const count=[0,1,1,2,2,3][level], start=performance.now();
 let current=0,prev=start,angles=satellites.map(s=>s[3]),visible=0;
 function draw(now){
  const still=reduce.matches,t=(now-start)/1000,dt=Math.min(.05,(now-prev)/1000);prev=now;
  const working=t<3.8;current=still?level:current+((working?level:0)-current)*(1-Math.exp(-dt*2.6));
  visible=still?1:visible+((working?1:0)-visible)*(1-Math.exp(-dt*3.2));
  const cycle=.15+.065*current/5,intensity=.075+.32*current/5;
  const wave=still?.3:Math.sin(2*Math.PI*t*cycle-.75)+.12*Math.sin(4*Math.PI*t*cycle+.3);
  core.setAttribute('r',82*(1+intensity*wave));
  dots.forEach((dot,i)=>{
   const [rad,dist,vertical,phase,rate]=satellites[i];angles[i]+=rate*(.46+current*.14)*dt;
   const d=dist+(still?0:Math.sin(t*.48+i*1.2)*2.5),a=still?phase:angles[i];
   dot.setAttribute('cx',200+d*Math.cos(a));dot.setAttribute('cy',200+d*vertical*Math.sin(a));dot.setAttribute('r',rad*(.84+.16*visible));dot.style.opacity=i<count?visible:0;
  });
  if(!still&&t<5)orbFrame=requestAnimationFrame(draw);
  else if(!still)finish();
 }
 function finish(){orb.classList.remove('active');orbStatus.textContent='Motion adapted from the app.';}
 if(reduce.matches){draw(start);orbTimer=setTimeout(finish,4500);}else orbFrame=requestAnimationFrame(draw);
}
q('#play-orb').addEventListener('click',()=>animateOrb(5));
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>animateOrb(b.dataset.action==='compare'?5:2)));

const strip=q('#feature-strip'), gPrev=q('#gallery-prev'), gNext=q('#gallery-next');
function galleryState(){
 gPrev.disabled=strip.scrollLeft<3;
 gNext.disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-3;
}
function moveGallery(direction){
 const step=strip.children[1].offsetLeft-strip.children[0].offsetLeft;
 strip.scrollBy({left:direction*step,behavior:reduce.matches?'instant':'smooth'});
}
gPrev.addEventListener('click',()=>moveGallery(-1));gNext.addEventListener('click',()=>moveGallery(1));
strip.addEventListener('scroll',galleryState,{passive:true});new ResizeObserver(galleryState).observe(strip);galleryState();

const selText=q('#select-text'), selOrb=q('#selection-orb'), selActions=q('#selection-actions'), selResult=q('#selection-result');
const selResults={
 summary:'Sample summary: The sheltered harbor route is better in wind, but takes ten minutes longer.',
 explain:'Sample explanation: “Sheltered” means the path is protected from the wind.',
 proofread:'Sample edit: The harbor route takes ten minutes longer, but its sheltered path is better on windy days.',
 translate:'Sample translation (Portuguese): O trajeto pelo porto leva dez minutos a mais, mas é melhor em dias de vento por ser protegido.'
};
function showSelectionOrb(){selOrb.hidden=false;}
document.addEventListener('selectionchange',()=>{
 const s=getSelection();
 if(s&&!s.isCollapsed&&selText.contains(s.anchorNode)&&selText.contains(s.focusNode))showSelectionOrb();
});
q('#select-sample').addEventListener('click',()=>{const s=getSelection(),r=document.createRange();r.selectNodeContents(selText);s.removeAllRanges();s.addRange(r);showSelectionOrb();selOrb.focus();});
selOrb.addEventListener('click',()=>{const show=selActions.hidden;selActions.hidden=!show;selOrb.setAttribute('aria-expanded',String(show));if(show)selActions.querySelector('button').focus();});
selActions.addEventListener('keydown',e=>{if(e.key==='Escape'){selActions.hidden=true;selOrb.setAttribute('aria-expanded','false');selOrb.focus();}});
document.querySelectorAll('[data-selection]').forEach(b=>b.addEventListener('click',()=>{clearTimeout(selectionTimer);selResult.hidden=false;selResult.textContent=selResults[b.dataset.selection];}));

const explore={
 spaces:['Spaces','Keep work tabs apart from weekend plans.',['Work','Weekend']],
 split:['Split View','Read an article and keep your notes next to it.',['Article','Notes']],
 read:['Read Later','Save a page to return to when you have time.',['Coastal walks','Weekend cooking']],
 quick:['Quick Actions','Use shortcuts to jump to the action you want.',['Open settings','New space']]
};
document.querySelectorAll('[data-explore]').forEach(b=>b.addEventListener('click',()=>{
 const id=b.dataset.explore,[title,info,items]=explore[id];setButtons('[data-explore]','explore',id);
 q('#explore-name').textContent=title;q('#explore-info').textContent=info;q('#explore-items').replaceChildren(...items.map(x=>{const s=document.createElement('span');s.textContent=x;return s;}));
}));

const address=q('#address-demo'),addressChip=q('#address-chip'),addressReset=q('#address-reset'),addressHint=q('#address-hint'),addressShot=q('#address-shot');
const addresses={
 orbit:{label:'Ask Orbit AI',hint:'Ask Orbit AI anything…',shot:'orbit',detail:'Tab on an empty bar opens Orbit’s built-in AI.'},
 perplexity:{label:'Perplexity',hint:'Search Perplexity',shot:'perplexity',detail:'Perplexity mode is ready.'},
 youtube:{label:'YouTube',hint:'Search YouTube',detail:'YouTube search mode is ready.'},
 chatgpt:{label:'ChatGPT',hint:'Search ChatGPT',shot:'chatgpt',detail:'ChatGPT shortcut mode is ready.'}
};
let addressMode='';
function showAddressMode(id){
 const item=addresses[id];addressMode=id;address.value='';address.placeholder=item.hint;addressChip.textContent=item.label;addressChip.hidden=false;
 addressReset.hidden=false;addressHint.textContent=item.detail;setButtons('[data-address]','address',id);
 addressShot.dataset.mode=id;address.focus({preventScroll:true});
}
function clearAddress(){
 addressMode='';address.value='';address.placeholder='Type a service name, or leave it blank';addressChip.hidden=true;addressReset.hidden=true;addressShot.dataset.mode='';
 addressHint.textContent='Focus the bar and press Tab, or try a shortcut above.';setButtons('[data-address]','address','');address.focus({preventScroll:true});
}
document.querySelectorAll('[data-address]').forEach(b=>b.addEventListener('click',()=>showAddressMode(b.dataset.address)));
addressReset.addEventListener('click',clearAddress);
address.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&addressMode){e.preventDefault();clearAddress();return;}
 if(e.key==='Enter'&&addressMode){e.preventDefault();addressHint.textContent='This preview does not send your query.';return;}
 if(e.key!=='Tab'||e.shiftKey||addressMode)return;
 const term=address.value.trim().toLowerCase().replace(/\s+/g,'');
 const id=term===''?'orbit':(['perplexity','youtube','chatgpt'].find(x=>x.startsWith(term)));
 if(id){e.preventDefault();showAddressMode(id);}
});

const flow=q('#flow-bar'), flowOriginal=[...flow.children], yt=q('#flow-youtube'), wa=q('#flow-whatsapp'),flowPlay=q('#flow-play'),flowStatus=q('#flow-status');
let flowTimers=[],flowAnimations=[];
function stopFlow(){
 flowTimers.forEach(clearTimeout);flowTimers=[];flowAnimations.forEach(a=>a.cancel());flowAnimations=[];
 flow.replaceChildren(...flowOriginal);[yt,wa].forEach(e=>e.classList.remove('paired','current'));
}
function flowPair(){
 const start=new Map(flowOriginal.map(e=>[e,e.getBoundingClientRect().left]));
 yt.after(wa);yt.classList.remove('current');wa.classList.remove('current');
 [yt,wa].forEach(e=>e.classList.add('paired'));
 if(!reduce.matches)flowAnimations=flowOriginal.map(e=>{
  const distance=start.get(e)-e.getBoundingClientRect().left;
  return e.animate([{transform:'translateX('+distance+'px)'},{transform:'translateX(0)'}],{duration:650,easing:'cubic-bezier(.22,.78,.2,1)'});
 });
 flowStatus.textContent='YouTube and WhatsApp are now next to each other.';
}
function playFlow(){
 stopFlow();
 if(reduce.matches){flowPair();return;}
 flowStatus.textContent='Orbit notices the back-and-forth.';
 yt.classList.add('current');
 flowTimers.push(setTimeout(()=>{yt.classList.remove('current');wa.classList.add('current');},260),
 setTimeout(()=>{wa.classList.remove('current');yt.classList.add('current');},520),
 setTimeout(flowPair,790));
}

let selectionTimer=0;
const selectionAsk=q('#selection-ask'),selectionQuestion=q('#selection-question');
selectionAsk.addEventListener('submit',e=>{
 e.preventDefault();
 const question=selectionQuestion.value.trim();
 if(!question)return;
 clearTimeout(selectionTimer);selResult.hidden=false;
 const inPassage=/why .*harbor|how much longer|what does sheltered|meaning of sheltered|which route .*windy day/i.test(question);
 if(inPassage){
  selResult.textContent=/longer/i.test(question)?'Sample answer from the selected text: The harbor route takes ten minutes longer.':'Sample answer from the selected text: The harbor route is more protected from the wind.';
  return;
 }
 selResult.textContent='Demo: the selected text doesn’t answer this. Orbit can use Google to look for more context.';
 selectionTimer=setTimeout(()=>{selResult.textContent='Google search step (preview). The app can look up relevant pages and use them in its answer. No search was sent from this demo.';},reduce.matches?0:650);
});
q('#selection-web-example').addEventListener('click',()=>{
 selectionQuestion.value='What is the weather like at the harbor this weekend?';selectionAsk.requestSubmit();
});

const groupPlay=q('#group-play'),groupLoose=q('#group-loose'),groupWindow=q('#group-window'),groupChips=q('#group-chips'),groupStatus=q('#group-status');
const groupToggles=[...groupChips.querySelectorAll('button')];let groupClones=[],groupRun=0;
function resetGrouping(){
 groupRun++;groupClones.forEach(c=>c.remove());groupClones=[];
 groupLoose.style.display='';groupChips.hidden=true;groupToggles.forEach(b=>{b.setAttribute('aria-expanded','false');document.getElementById(b.getAttribute('aria-controls')).hidden=true;});
 groupToggles.forEach(b=>b.style.opacity='');
 groupStatus.textContent='Example from Orbit: Videos to watch (3 tabs) and MacBook (2 tabs).';
}
function playGrouping(){
 resetGrouping();const run=groupRun;

 const tabs=[...groupLoose.children].map(el=>({text:el.textContent,topic:el.dataset.topic,rect:el.getBoundingClientRect()}));
 groupChips.hidden=false;groupLoose.style.display='none';
 const targets=Object.fromEntries(groupToggles.map(b=>[b.dataset.groupToggle,b.getBoundingClientRect()]));
 const animations=!reduce.matches&&typeof Element.prototype.animate==='function';
 if(animations){
 const origin=groupWindow.getBoundingClientRect();
 groupWindow.style.position='relative';
 groupStatus.textContent='Finding topics in the example tabs…';
 groupToggles.forEach(b=>b.style.opacity='.4');
 tabs.forEach(({text,topic,rect},i)=>{
  const chip=document.createElement('span');const end=targets[topic];chip.className='group-fly';chip.textContent=text;chip.setAttribute('aria-hidden','true');
  chip.style.left=rect.left-origin.left+'px';chip.style.top=rect.top-origin.top+'px';groupWindow.append(chip);groupClones.push(chip);
  const dx=end.left+end.width/2-rect.left-rect.width/2,dy=end.top+end.height/2-rect.top-rect.height/2;
  const move=chip.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale(.48)',opacity:0}],{duration:550,delay:i*75,fill:'forwards',easing:'cubic-bezier(.2,.75,.22,1)'});
  move.onfinish=()=>{chip.remove();if(i===tabs.length-1&&run===groupRun)completeGrouping();};
 });
 }else completeGrouping();
}
function completeGrouping(){
 groupToggles.forEach(b=>b.style.opacity='');
 groupStatus.textContent='Grouped by topic: Videos to watch (3 tabs) and MacBook (2 tabs). Open either group to see its tabs.';
}
groupToggles.forEach(b=>b.addEventListener('click',()=>{
 const expand=b.getAttribute('aria-expanded')==='false';
 groupToggles.forEach(x=>{const show=x===b&&expand;x.setAttribute('aria-expanded',String(show));document.getElementById(x.getAttribute('aria-controls')).hidden=!show;});
}));

// Run both demonstrations while visible. Replay restarts without disabling the loop.
function loopMotion(stage, replay, cycle, reset, blocked=()=>false){
 let visible=false,timer=0,running=false;
 function stop(){clearTimeout(timer);timer=0;running=false;}
 function next(){
  if(!visible||document.hidden||reduce.matches){stop();return;}
  if(blocked()){timer=setTimeout(next,700);return;}
  cycle();
  timer=setTimeout(next,3600);
 }
 function sync(){
  const ready=visible&&!document.hidden;
  if(!ready){stop();reset();return;}
  if(reduce.matches){stop();cycle();return;}
  if(!running){running=true;next();}
 }
 replay.addEventListener('click',()=>{
  stop();
  cycle();
  if(visible&&!document.hidden&&!reduce.matches){running=true;timer=setTimeout(next,3600);}
 });
 const observer=new IntersectionObserver(entries=>{
  visible=entries[0].isIntersecting;sync();
 },{threshold:.2});
 observer.observe(stage);
 document.addEventListener('visibilitychange',sync);
 reduce.addEventListener('change',()=>{stop();sync();});
}
loopMotion(q('.group-motion'),groupPlay,playGrouping,resetGrouping,
 ()=>groupWindow.contains(document.activeElement)||groupToggles.some(b=>b.getAttribute('aria-expanded')==='true'));
loopMotion(q('.flow-stage'),flowPlay,playFlow,()=>{
 stopFlow();flowStatus.textContent='YouTube and WhatsApp start four positions apart.';
});
