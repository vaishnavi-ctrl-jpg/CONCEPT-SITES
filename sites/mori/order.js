// An entirely local sample order. No payment or network submission.
const drawer=$('drawer');
const valid=row=>row && Number.isInteger(row.id) && drinks[row.id] &&
  [0,1].includes(row.large) && [0,1,2].includes(row.milk) && [0,1,2].includes(row.sugar) &&
  Number.isInteger(row.qty) && row.qty>=1 && row.qty<=20;
let bag=[],draft,slots=[];
const key='mori.bag.v1';
try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(saved)) bag=saved.filter(valid);
}catch{}
const milk=['Whole','Oat','Almond'], sweetness=['Light','Classic','Extra'];
const count=()=>bag.reduce((n,r)=>n+r.qty,0);
const cost=r=>r.qty*(drinks[r.id].price+50*r.large+(r.milk?40:0));
const total=()=>money(bag.reduce((n,r)=>n+cost(r),0));
const same=r=>r.id===draft.id && r.large===draft.large && r.milk===draft.milk && r.sugar===draft.sugar;
function save(){
  const n=count();
  $('count').textContent='('+n+')';
  $('bagButton').setAttribute('aria-label','Bag, '+n+' item'+(n===1?'':'s'));
  try{localStorage.setItem(key,JSON.stringify(bag))}catch{}
}
save();

function goSection(id,initial=false){
  if(drawer.open)drawer.close();
  const builderOpen=!$('builder').hidden;
  if(builderOpen){
    glassView.detach();
    $('builder').hidden=true;
    document.querySelector('main').hidden=false;
    document.querySelector('footer').hidden=false;
  }
  if(!initial && location.hash!=='#'+id) history.pushState(null,'','#'+id);
  $(id).scrollIntoView({behavior:builderOpen||initial||reduced.matches?'instant':'smooth'});
  schedule();
}
function backToMenu(){
  goSection('menu');
  $('customize').focus({preventScroll:true});
}
$('backMenu').onclick=backToMenu;
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();goSection(a.hash.slice(1));
}));
const slugs=drinks.map(d=>d.name.toLowerCase().replaceAll(' ','-'));
function route(){
  const id=location.hash.slice(1);
  if(slugs.includes(id))customize(slugs.indexOf(id),true);
  else goSection(['menu','matcha','visit'].includes(id)?id:'top',true);
}
window.addEventListener('popstate',route);

function optionSet(name,label,options){
  return '<fieldset><legend>'+label+'</legend>'+options.map((text,i)=>
    '<label><input type="radio" name="'+name+'" value="'+i+'" '+(draft[name]===i?'checked':'')+'><span>'+text+'</span></label>'
  ).join('')+'</fieldset>';
}
function stepper(q,row,name){
  const action=(type,label,sign,blocked)=>'<button data-do="'+type+'" data-row="'+row+'" aria-label="'+label+' '+name+' quantity" '+(blocked?'disabled':'')+'>'+sign+'</button>';
  return '<div class="step">'+action('less','Decrease','−',q===1)+'<span>'+q+'</span>'+action('more','Increase','+',q>=20)+'</div>';
}
function updateDraft(){
  const conflict=(bag.find(same)?.qty||0)+draft.qty>20;
  $('builder').classList.toggle('large',!!draft.large);
  $('quantity').innerHTML=stepper(draft.qty,'draft',drinks[draft.id].name);
  $('addItem').disabled=conflict;
  $('addItem').querySelector('span').textContent='Add to bag · '+money(cost(draft));
  $('limit').hidden=!conflict;
}
function customize(id,fromURL=false){
  if(drawer.open)drawer.close();
  if(!fromURL)history.pushState(null,'','#'+slugs[id]);
  glassView.detach();
  renderDeck(id);
  const item=drinks[id];
  draft={id,large:0,milk:0,sugar:1,qty:1};
  document.querySelector('main').hidden=true;
  document.querySelector('footer').hidden=true;
  $('builder').hidden=false;
  window.scrollTo({top:0,behavior:'instant'});
  activeLinks.forEach(a=>a.classList.toggle('active',a.hash==='#menu'));
  const studio=document.querySelector('.studio');
  studio.style.setProperty('--linen',item.color);
  studio.classList.toggle('pastry',!!item.bake);
  studio.querySelector('.friend').src=id===1?berryFriend:mascot;
  studio.querySelectorAll('.g1,.g2').forEach(el=>el.src=id===1?berries:ice);
  const img=studio.querySelector('.still');
  img.src=item.img;
  img.alt=item.name;
  const [first,second]=item.name.split(' ');
  $('itemName').innerHTML=id===1?'<img src="assets/berrytype.webp" alt="Strawberry Matcha">':first+'<br><em>'+second+'</em>';
  $('itemNote').textContent=item.note;
  $('options').innerHTML=item.bake?'':
    optionSet('large','Size',['Regular','Large +₹50'])+
    (item.mix?optionSet('milk','Milk',['Whole','Oat +₹40','Almond +₹40']):'')+
    optionSet('sugar','Sweetness',sweetness);
  updateDraft();
  if(!item.bake)glassView.attach($('builderGlass'));
  $('backMenu').focus({preventScroll:true});
}
$('options').onchange=e=>{
  const input=e.target;
  draft[input.name]=Number(input.value);
  updateDraft();
  if(!reduced.matches) {
    const pic=$('builderGlass');
    pic.animate([{translate:'0 0'},{translate:'0 -3%'},{translate:'0 0'}],{duration:370});
  }
};
$('addItem').onclick=()=>{
  const match=bag.find(same);
  if((match?.qty||0)+draft.qty>20)return;
  if(match)match.qty+=draft.qty;else bag.push({...draft});
  save();
  updateDraft();
  showBag();
};

const action=(id,text,kind='pill')=>'<button class="'+kind+'" data-do="'+id+'">'+text+'</button>';
function panel(title,content,bottom,refresh=false){
  $('drawerTitle').textContent=title;
  $('contents').innerHTML=content;
  $('checkout').innerHTML=bottom;
  if(!drawer.open)drawer.showModal();
  if(!refresh){$('contents').scrollTop=0;$('drawerTitle').focus({preventScroll:true})}
}
function summary(r){
  const d=drinks[r.id];
  if(d.bake)return r.id===4?'One slice':'Two cookies';
  return (r.large?'Large':'Regular')+(d.mix?' · '+milk[r.milk]+' milk':'')+' · '+sweetness[r.sugar]+' sweetness';
}
function lines(edit){
  return bag.map((r,i)=>{
    const d=drinks[r.id];
    return '<div class="line"><img alt="" src="'+d.img+'"><div><div class="between"><h3>'+(edit?'':r.qty+' × ')+d.name+
      '</h3><span>'+money(cost(r))+'</span></div><p>'+summary(r)+'</p>'+
      (edit?'<div class="between">'+stepper(r.qty,i,d.name)+'<button class="text" data-row="'+i+'" data-do="remove">Remove</button></div>':'')+
      '</div></div>';
  }).join('');
}
const subtotal=()=>'<div class="between" aria-live="polite"><span>Total</span><span>'+total()+'</span></div>';
function showBag(refresh){
  if(!bag.length)return panel('Your bag','<div class="empty"><img src="'+mascot+'" alt=""><h3>Your bag is empty.</h3>Choose a drink or a bake to get started.</div>',action('menu','See the menu →'));
  panel('Your bag ('+count()+')',lines(true),subtotal()+action('pickup','Choose pickup time →')+action('menu','Add something else','text'),refresh);
}
$('bagButton').onclick=()=>showBag();

function pickup(expired=false){
  const min=60000,offset=330*min,day=1440*min,now=Date.now();
  const start=Math.floor((now+offset)/day)*day-offset;
  slots=[];
  for(let d=0;d<2;d++){
    for(let m=555;m<1260;m+=15){
      const time=start+d*day+m*min;
      if(time<now+15*min)continue;
      const hr=Math.floor(m/60);
      slots.push({time,label:(d?'Tomorrow':'Today')+' · '+(hr%12||12)+':'+String(m%60).padStart(2,'0')+(hr>=12?' pm':' am')});
    }
  }
  const list=slots.map((s,i)=>'<option value="'+i+'">'+s.label+'</option>').join('');
  panel('Pickup details','<div class="pickup"><h3>Mori · Koregaon Park</h3>Lane 5, Pune<label for="slot">Pickup time (IST)</label><select id="slot">'+list+
    '</select><p class="fine">'+(expired?'That time has passed. Please pick a new slot.':'Allow 15 minutes for preparation.')+'</p></div>'+lines(false),
    subtotal()+action('confirm','Place demo order')+action('bag','Edit bag','text')+'<p class="fine">This demo doesn’t send an order or take payment.</p>');
}
function confirmOrder(){
  const slot=slots[Number($('slot').value)];
  if(!slot||slot.time<=Date.now())return pickup(true);
  panel('Demo receipt','<div class="empty"><img src="'+berryFriend+'" alt=""><h3>Thank you!</h3><p>Mori · Koregaon Park<br>'+slot.label+' IST</p></div>'+lines(false),
    subtotal()+'<p class="fine">This was a practice order. No charge was made and there’s nothing to collect.</p>'+action('finish','Back to Mori'));
  bag=[];save();
  if(draft)updateDraft();
}
drawer.addEventListener('click',e=>{if(e.target===drawer && e.clientX<drawer.getBoundingClientRect().left)drawer.close()});
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-do]');
  if(!button)return;
  const op=button.dataset.do, row=button.dataset.row;
  if(op==='close')drawer.close();
  if(op==='menu')goSection('menu');
  if(op==='finish')goSection('top');
  if(op==='pickup')pickup();
  if(op==='confirm')confirmOrder();
  if(op==='bag')showBag();
  if(['less','more','remove'].includes(op)){
    const r=row==='draft'?draft:bag[Number(row)];
    if(op==='remove')bag.splice(Number(row),1);
    else r.qty=Math.max(1,Math.min(20,r.qty+(op==='more'?1:-1)));
    if(draft)updateDraft();
    if(row!=='draft'){save();showBag(true)}
    const next=document.querySelector('[data-row="'+row+'"][data-do="'+op+'"]:enabled');
    if(next)next.focus({preventScroll:true});
  }
});
if(location.hash)route();
