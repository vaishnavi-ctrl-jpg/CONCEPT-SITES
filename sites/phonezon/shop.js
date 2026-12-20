const $=id=>document.getElementById(id);
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const colors=[
 ['Candy Pink','#ff3888','#ffc9df','#b9124e','brightness(1)','#ff69ad','#ff147d'],
 ['Lilac Frost','#ac80f5','#f0dcff','#703cbb','hue-rotate(-61deg) saturate(.80) brightness(1.08)','#c19aff','#9142ff'],
 ['Ice Blue','#7fcaff','#eafaff','#4289c4','hue-rotate(-133deg) saturate(.69) brightness(1.12)','#79d8ff','#149fff'],
 ['Pearl Silver','#c4c5d0','#ffffff','#777588','grayscale(1) brightness(1.24)','#e1e4ee','#a1a9c2']
];
$('finishes').innerHTML=colors.map(([n,lo,hi,dark],i)=>'<button class="swatch" style="--lo:'+lo+';--hi:'+hi+';--dark:'+dark+'" aria-label="'+n+'" title="'+n+'" aria-pressed="'+(i===0)+'" data-color="'+i+'"><i></i></button>').join('');
document.querySelector('.specks').innerHTML=[[40,8,17],[46,11,8],[5,48,25],[87,42,21],[89,45,8],[84,80,29],[17,28,12],[13,70,15],[66,15,18],[74,78,8],[92,31,8],[53,76,13],[96,60,10],[32,81,10],[20,13,8],[77,28,12],[2,62,9]].map(([x,y,s],i)=>'<svg style="width:'+s+'px;height:'+s+'px;top:'+y+'%;left:'+x+'%;animation-delay:-'+i*.39+'s"><use href="#spark"/></svg>').join('');
const frame=$('phone');
let openLid=false,playing=false,connected=false,activeBefore=null;
const post=(action,options={})=>frame.contentWindow.postMessage({sender:'pz-shop',action,...options},'*');
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
let spinEnabled=!motionQuery.matches,heroInView=true;
function syncSpin(){
 const label=spinEnabled?'Pause auto-rotation':'Start auto-rotation';
 $('motion').title=label;
 $('motion').setAttribute('aria-label',label);
 $('motion').querySelector('use').setAttribute('href',spinEnabled?'#pause':'#play');
 if(connected)post('motion',{enabled:spinEnabled,visible:heroInView&&!$('drawer').open});
}
$('motion').onclick=()=>{spinEnabled=!spinEnabled;syncSpin()};
motionQuery.addEventListener('change',e=>{spinEnabled=!e.matches;syncSpin()});
if('IntersectionObserver' in window){
 new IntersectionObserver(entries=>{
  heroInView=entries[entries.length-1].isIntersecting;
  syncSpin()
 }).observe($('viewer'))
}
syncSpin();
function setPlay(state){
 if(playing===state)return;
 playing=state;
 if(state)activeBefore=document.activeElement;
 document.body.classList.toggle('demo',state);
 document.body.classList.toggle('lock',state);
 $('gamepanel').hidden=!state;
 for(const node of document.querySelectorAll('header,.identity,.purchase,main>:not(#overview),footer'))node.inert=state;
 if(state){
  if(connected)post('play');
  frame.focus({preventScroll:true})
 }else{
  post('exit');
  activeBefore?.focus({preventScroll:true})
 }
}
window.addEventListener('message',e=>{
 if(e.source!==frame.contentWindow||e.data?.sender!=='pz-handset')return;
 let {event,opened,muted,app,model}=e.data;
 if(event==='close')return setPlay(false);
 if(!connected&&playing)post('play');
 if(!connected){connected=true;syncSpin()}
 document.body.classList.toggle("flat",!model);
 $('viewer').classList.add('ready');
 openLid=opened;
 $('tip').textContent=model?'Drag to rotate':'Tap to flip';
 $('flipNote').querySelector('span').textContent=opened?'Close me!':'Flip me!';
 $('toggleLid').textContent=opened?'Flip shut':'Flip open';
 $('mute').textContent=muted?'Sound off':'Sound on';
 $('gameBack').disabled=!opened||app==='home';
 $('guide').textContent=!opened?'Tap the cover to open the phone.':app==='home'?'Tap the message or press the heart to read it.':app==='dial'?'Enter the number, then press the green call key.':'Tap a choice on the screen or use the keys beside the heart.';
});
$('flipNote').onclick=()=>post('flip');
$('toggleLid').onclick=()=>post('flip');
$('mute').onclick=()=>post('sound');
$('gameBack').onclick=()=>post('back');
document.querySelector('[data-quit]').onclick=()=>setPlay(false);
document.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>setPlay(true));
const drawer=$('drawer'),panel=$('drawerBody'),bottom=$('drawBottom');
const money=n=>'₹'+n.toLocaleString('en-IN'),price=12999,storeKey='phonezon.shop.1';
const data={finish:0,bag:[0,0,0,0],saved:[false,false,false,false]};
try{
 const state=JSON.parse(localStorage.getItem(storeKey));
 if(state&&colors[state.finish]&&Number.isInteger(state.finish)){
  data.finish=state.finish;
  data.bag=data.bag.map((_,i)=>Number.isInteger(state.bag?.[i])?Math.min(9,Math.max(0,state.bag[i])):0);
  data.saved=data.saved.map((_,i)=>state.saved?.[i]===true)
 }
}catch{}
const amount=()=>data.bag.reduce((a,b)=>a+b,0);
function persist(){
 try{localStorage.setItem(storeKey,JSON.stringify(data))}catch{}
 $('count').textContent='('+amount()+')';
 $('wish').querySelector('i').hidden=!data.saved.some(Boolean);
 $('wish').classList.toggle('liked',data.saved[data.finish]);
 $('wish').setAttribute('aria-label','Wishlist, '+data.saved.filter(Boolean).length+' saved colors')
}
function choose(idx){
 const [name,,,,fx,accent,light]=colors[idx];
 data.finish=idx;
 const css=document.documentElement.style;
 css.setProperty('--color',fx);
 css.setProperty('--accent',accent);
 css.setProperty('--light',light);
 $('finishName').textContent=name;
 $('poster').alt=name+' FLIP.EXE with a crystal frame and butterfly charm';
 document.querySelectorAll('[data-color]').forEach(s=>s.setAttribute('aria-pressed',+s.dataset.color===idx));
 persist()
}
choose(data.finish);
$('finishes').onclick=e=>{const btn=e.target.closest('[data-color]');if(btn)choose(+btn.dataset.color)};
const action=(key,label,i=-1,cls='textbtn',enabled=true)=>'<button data-op="'+key+'" data-i="'+i+'" class="'+cls+'" '+(enabled?'':'disabled')+'>'+label+'</button>';
const mainButton=(key,label,i=-1)=>action(key,label,i,'button primary');
const empty=(sym,title,text)=>'<div class="empty">'+icon(sym)+'<h3>'+title+'</h3><p>'+text+'</p></div>';
function line(i,view){
 const [name,,,,fx,shade]=colors[i],n=data.bag[i];
 let controls='';
 if(view==='bag'){
  const change=(k,label,disabled)=>'<button data-op="'+k+'" data-i="'+i+'" aria-label="'+(k==='inc'?'Increase':'Decrease')+' '+name+' quantity" '+(disabled?'disabled':'')+'>'+label+'</button>';
  controls='<div class="inline"><div class="qty">'+change('dec','−',n===1)+'<span>'+n+'</span>'+change('inc','+',n===9)+'</div>'+action('remove','Remove',i)+'</div>'
 }else if(view==='wish'){
  controls='<div class="inline">'+action('pick','View color',i)+action('add','Add to bag',i)+'</div>'
 }else controls='<div class="plain">Qty '+n+'</div>';
 const right=view==='wish'?action('save',icon('heart'),i,'iconbtn liked'):'<b>'+money(n*price)+'</b>';
 return '<div class="row"><div class="thumb" style="--paper:'+shade+'"><img alt="" style="filter:'+fx+'" src="assets/closed.webp"></div><div class="item"><div class="inline"><strong>FLIP.EXE</strong>'+right+'</div><p>'+name+'</p>'+controls+'</div></div>'
}
let view='bag',lastTotal=0;
function show(viewName){
 const same=view===viewName&&drawer.open;
 const focus=same?document.activeElement:null;
 const keep=focus?.dataset.op;
 const index=focus?.dataset.i;
 view=viewName;
 const total=amount()*price;
 const notice='This is a demo. No payment or shipment.';
 const sum='<div class="inline"><span>Total</span><span>'+money(total)+'</span></div>';
 const lines=colors.map((c,i)=>(view==='wish'?data.saved[i]:data.bag[i])?line(i,view):'').join('');
 let head,body,foot;
 if(view==='wish'){
  head='Wishlist';
  body=lines||empty('heart','Save your favorites','Pick a color and save it here to come back to it later.');
  foot=data.saved[data.finish]?mainButton('browse','Explore other colors'):mainButton('save',icon('heart')+'Save '+colors[data.finish][0],data.finish);
  if(lines)foot+=action('bag','View bag ('+amount()+')')
 }else if(view==='bag'){
  head='Your bag ('+amount()+')';
  body=lines||empty('bag','Your bag is empty','Choose a finish for FLIP.EXE to get started.');
  foot=lines?sum+mainButton('checkout','Demo checkout '+icon('arrow'))+'<p class="hint">'+notice+'</p>':mainButton('browse','Explore FLIP.EXE')
 }else if(view==='checkout'){
  head='Demo checkout';
  body='<div class="checkout"><strong>Review your selection</strong><p>Try a sample order without entering any personal or payment details. No phone will be shipped.</p></div>'+lines+'<div class="row"><span>Standard delivery</span><b>Free</b></div>';
  foot=sum+mainButton('confirm','Place demo order')+action('bag','Edit bag')
 }else{
  head='Demo complete';
  body=empty('tick','That’s a wrap!','Your sample order for '+money(lastTotal)+' is complete. You haven’t been charged, and nothing will be shipped.');
  foot=mainButton('browse','Back to Phonezon')
 }
 $('drawTitle').textContent=head;
 panel.innerHTML=body;
 bottom.innerHTML=foot;
 if(!same)panel.scrollTop=0;
 panel.querySelectorAll('.liked').forEach(btn=>btn.setAttribute('aria-label','Remove '+colors[btn.dataset.i][0]+' from wishlist'));
 if(!drawer.open){document.body.classList.add('lock');drawer.showModal();syncSpin()}
 if(keep)drawer.querySelector('[data-op="'+keep+'"][data-i="'+index+'"]')?.focus({preventScroll:true});
 if(!same||!drawer.contains(document.activeElement))drawer.querySelector('[data-close]').focus({preventScroll:true})
}
function add(i){
 data.bag[i]=Math.min(9,data.bag[i]+1);persist();show('bag');
 if(data.bag[i]===9)bottom.querySelector('.hint').textContent='Limit of 9 per color. No payment or shipment.'
}
$('wish').onclick=()=>show('wish');
$('bagBtn').onclick=()=>show('bag');
$('add').onclick=()=>add(data.finish);
drawer.addEventListener('close',()=>{document.body.classList.remove('lock');syncSpin()});
drawer.addEventListener('click',e=>{
 if(e.target.closest('[data-close]')||e.clientX<drawer.getBoundingClientRect().left&&e.target===drawer){drawer.close();return}
 const btn=e.target.closest('[data-op]');if(!btn)return;
 const op=btn.dataset.op,i=+btn.dataset.i;
 if(op==='browse'||op==='pick'){
  if(op==='pick')choose(i);
  drawer.close();$('overview').scrollIntoView();return
 }
 if(op==='save'){data.saved[i]=!data.saved[i];persist();return show('wish')}
 if(op==='add')return add(i);
 if(op==='remove'||op==='dec'||op==='inc'){
  data.bag[i]=op==='remove'?0:data.bag[i]+(op==='inc'?1:-1);persist();return show('bag')
 }
 if(op==='confirm'){lastTotal=price*amount();data.bag.fill(0);persist();return show('done')}
 if(op==='checkout'||op==='bag')show(op)
});
function nav(open){
 $('nav').classList.toggle('open',open);$('toggle').setAttribute('aria-expanded',open);
 $('toggle').innerHTML=icon(open?'x':'menu')
}
$('toggle').onclick=e=>{e.stopPropagation();nav(!$('nav').classList.contains('open'))};
document.addEventListener('click',e=>{if(!e.target.closest('#toggle')&&$('nav').classList.contains('open'))nav(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(playing)setPlay(false);else nav(false)}
});
const links=[...$('nav').querySelectorAll('a')];
function mark(){
 let at=0;
 links.forEach((l,i)=>{if($(l.hash.slice(1)).getBoundingClientRect().top<=innerHeight*.32)at=i});
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)at=links.length-1;
 links.forEach((l,i)=>{l.classList.toggle('active',at===i);if(i===at)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current')})
}
addEventListener('scroll',mark,{passive:true});mark();
post('sync')
