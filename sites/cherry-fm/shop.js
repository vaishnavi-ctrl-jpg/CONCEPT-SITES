'use strict';

const $ = id => document.getElementById(id);
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const money = n => '₹' + n.toLocaleString('en-IN');
const storageKey = 'cherry-fm.bag.v1';
const menu = [
  {name:'Cherry Cloud', price:265, group:'coffee', milk:true, desc:'Strawberry purée, double espresso and cold milk over ice, topped with vanilla cream and a cherry.'},
  {name:'Cappuccino', price:180, group:'coffee', milk:true, desc:'A short double shot under a thick, velvety layer of steamed milk.'},
  {name:'Orange Tonic', price:235, group:'coffee', desc:'Fresh orange, a splash of tonic and a shot of espresso, poured over ice.'},
  {name:'Berry Matcha', price:280, group:'drinks', milk:true, desc:'Strawberries, cold milk and matcha whisked to order. Give the layers a stir before your first sip.'},
  {name:'Velvet Shake', price:255, group:'drinks', milk:true, desc:'A double chocolate malt with vanilla ice cream, whipped cream and dark chocolate curls.'},
  {name:'Cherry Fizz', price:190, group:'drinks', desc:'Sparkling water, tart cherry syrup and fresh lime with a handful of ice.'},
  {name:'Choco Chunk', price:125, group:'bakes', desc:'A warm brown butter cookie with dark chocolate pockets and flakes of sea salt.'},
  {name:'Cherry Cheesecake', price:245, group:'bakes', desc:'A slice of baked vanilla cheesecake with a biscuit base and our sour cherry compote.'},
  {name:'Butter Croissant', price:150, group:'bakes', desc:'A crackly, golden shell and soft layers of butter pastry, baked every morning.'}
];

function photo(id) {
  // The three rows of the menu contact sheet correspond to the three filters.
  return '<span class="photo" style="--x:' + [0,50,100][id%3] + '%;--y:' +
    [0,50,100][Math.floor(id/3)] + '%" aria-hidden="true"></span>';
}

const hamburger = $('hamburger');
function navigation(open) {
  $('nav').classList.toggle('open',open);
  hamburger.setAttribute('aria-expanded',open);
  hamburger.setAttribute('aria-label',open ? 'Close navigation' : 'Open navigation');
  hamburger.innerHTML=icon(open ? 'close':'bars');
}
hamburger.onclick=()=>navigation(!$('nav').classList.contains('open'));
document.addEventListener('keydown', e => {
  if (e.key==='Escape' && $('nav').classList.contains('open')) {
    navigation(false);
    hamburger.focus();
  }
});
document.addEventListener('click', e=>{
  if (!e.composedPath().includes(hamburger) && $('nav').classList.contains('open')) navigation(false);
});
matchMedia('(max-width:760px)').addEventListener('change',()=>navigation(false));

$('products').innerHTML=menu.map((p,i) =>
  '<button class="card" data-product="'+i+'" aria-label="Choose '+p.name+', '+money(p.price)+'">'+photo(i)+
  '<span class="card-line"><span><strong>'+p.name+'</strong><b>'+money(p.price)+'</b></span>'+
  '<span class="round">'+icon('plus')+'</span></span></button>'
).join('');
document.querySelectorAll('[data-filter]').forEach(tab=>tab.onclick=()=>{
  const value=tab.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b===tab));
  [...$('products').children].forEach((card,i)=>card.hidden=value!=='all' && menu[i].group!==value);
});

let bag=[];
try {
  const rows=JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(rows)) {
    bag=rows.filter(r=>r && Number.isInteger(r.id) && menu[r.id] &&
      typeof r.large==='boolean' && typeof r.oat==='boolean' &&
      (!r.oat || menu[r.id].milk) && (!r.large || menu[r.id].group!=='bakes') &&
      Number.isInteger(r.qty) && r.qty>0 && r.qty<=99);
  }
} catch {}
const count=()=>bag.reduce((s,r)=>s+r.qty,0);
const cost=r=>(menu[r.id].price+(r.large?50:0)+(r.oat?40:0))*r.qty;
const total=()=>bag.reduce((s,r)=>s+cost(r),0);
const options=r=>menu[r.id].group==='bakes'?'':(r.large?'Large':'Regular')+
    (menu[r.id].milk?' · '+(r.oat?'Oat milk':'Whole milk'):'');
function persist() {
  try { localStorage.setItem(storageKey,JSON.stringify(bag)); } catch {}
  $('order').innerHTML=count() ? '<span>Bag ('+count()+')</span>'+icon('bag') : '<span>Order now</span>'+icon('up');
}
persist();

const sheet=$('sheet'), content=$('content'), bottom=$('bottom');
let draft,returnToList=false;
function panel(title,body,footer,refresh=false) {
  const scroll=refresh?content.scrollTop:0;
  const active=refresh && document.activeElement.dataset.action;
  const row=refresh && document.activeElement.dataset.row;
  $('panelTitle').textContent=title;
  content.innerHTML=body;
  bottom.innerHTML=footer;
  if (!sheet.open) sheet.showModal();
  const nextFocus=active && sheet.querySelector('[data-row="'+row+'"][data-action="'+active+'"]:not(:disabled)');
  (nextFocus || sheet.querySelector('[data-action="close"]')).focus({preventScroll:true});
  content.scrollTop=scroll;
}
const button=(type,label,classes='pill')=>'<button class="'+classes+'" data-action="'+type+'">'+label+'</button>';
const wide=(type,label)=>button(type,label,'pill wide');
const note='<p class="fine">Demo only. No payment or order will be sent.</p>';
const lineTotal=()=>'<div class="price-line" aria-live="polite">Total <span>'+money(total())+'</span></div>';

function orderList() {
  const rows=menu.map((p,i)=>'<button data-product="'+i+'" class="quick row">'+photo(i)+
      '<span><strong>'+p.name+'</strong><br>'+money(p.price)+'</span>'+icon('plus')+'</button>').join('');
  panel('Order for pickup', '<p>Choose a drink or a bake for your demo order.</p>'+rows,
    count()?wide('bag','View bag ('+count()+') · '+money(total())):wide('menu','Browse the full menu'));
}
$('order').onclick=()=>count()?showBag():orderList();

function stepper(qty,name,row='new') {
  const control=(action,text,limit)=>'<button data-action="'+action+'" data-row="'+row+'" aria-label="'+
    (action==='inc'?'Increase ':'Decrease ')+name+' quantity" '+(qty===limit?'disabled':'')+'>'+text+'</button>';
  return '<div class="stepper">'+control('dec','−',1)+'<span aria-live="polite">'+qty+'</span>'+control('inc','+',99)+'</div>';
}
function choice(name,label,first,second) {
  return '<fieldset><legend>'+label+'</legend><div class="options"><label><input type="radio" name="'+name+
    '" value="0" checked><span>'+first+'</span></label><label><input type="radio" name="'+name+
    '" value="1"><span>'+second+'</span></label></div></fieldset>';
}
function product(id,fromList) {
  const p=menu[id];
  draft={id,large:false,oat:false,qty:1};
  returnToList=fromList;
  let body=photo(id)+'<p class="desc">'+p.desc+'</p>';
  if (p.group!=='bakes') body+=choice('large','Size','Regular','Large +₹50');
  if (p.milk) body+=choice('oat','Milk','Whole milk','Oat +₹40');
  if (id===0 || id===4) body+='<p class="ingredients">The topping contains dairy, even with oat milk.</p>';
  panel(p.name,body,'');
  priceDraft();
}
function priceDraft() {
  const current=document.activeElement.dataset.action;
  const match=bag.find(sameItem);
  bottom.innerHTML='<div class="action-row">'+stepper(draft.qty,menu[draft.id].name)+
    button('add','Add to bag · '+money(cost(draft)))+'</div>'+
    (returnToList?button('list','Back to selection','text'):'');
  if ((match?.qty || 0)+draft.qty>99) {
    bottom.querySelector('[data-action=add]').disabled=true;
    bottom.insertAdjacentHTML('beforeend','<p class="fine">Maximum 99 of this item. Adjust the quantity in your bag.</p>'+button('bag','View bag','text'));
  }
  if (current==='inc'||current==='dec') bottom.querySelector('[data-action="'+current+'"]')?.focus({preventScroll:true});
}
function sameItem(r) {
  return draft.id===r.id && draft.large===r.large && draft.oat===r.oat;
}
sheet.onchange=e=>{
  if (e.target.matches('input[type=radio]')) {
    const photo=content.querySelector(".photo");
    if (photo && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      photo.animate([{transform:"scale(.97) rotate(-1deg)"},{transform:"none"}],{duration:300,easing:"ease-out"});
    }
    draft[e.target.name]=e.target.value==='1';
    priceDraft();
  }
};

function renderLines(editable) {
  return bag.map((r,i)=>{
    const p=menu[r.id];
    const controls=editable?'<div class="between controls">'+stepper(r.qty,p.name,i)+
      '<button class="text" data-action="remove" data-row="'+i+'" aria-label="Remove '+p.name+'">Remove</button></div>':'';
    return '<div class="row">'+photo(r.id)+'<div><div class="between"><h3>'+(editable?'':r.qty+' × ')+p.name+
      '</h3><strong>'+money(cost(r))+'</strong></div><p>'+options(r)+'</p>'+controls+'</div></div>';
  }).join('');
}
function showBag(refresh=false) {
  if (!bag.length) return panel('Your bag','<div class="empty"><img src="assets/cherries.png" alt="">'+
    '<h3>Your bag is empty</h3><p>Pick something from the menu to get started.</p></div>',wide('menu','Explore menu'));
  panel('Your bag ('+count()+')',renderLines(true),lineTotal()+wide('checkout','Choose pickup time '+icon('arrow'))+
    button('menu','Add more items','text'),refresh);
}

// Pickup slots follow the café clock, even when visitors are in another time zone.
function slots(now=Date.now()) {
  const minute=60000,offset=330*minute,day=86400000;
  const today=Math.floor((now+offset)/day)*day-offset;
  const list=[];
  for (let d=0;d<2;d++) {
    for (let m=9*60+15;m<22*60;m+=15) {
      const time=today+d*day+m*minute;
      if (time<now+15*minute) continue;
      const hour=Math.floor(m/60);
      list.push({time,label:(d?'Tomorrow':'Today')+' · '+(hour%12||12)+':'+String(m%60).padStart(2,'0')+(hour<12?' am':' pm')});
    }
  }
  return list;
}
let pickup=[];
function checkout(message='') {
  pickup=slots();
  const list=pickup.map((s,i)=>'<option value="'+i+'">'+s.label+'</option>').join('');
  panel('Pickup details','<h3>Cherry FM · Koregaon Park</h3><p>Lane 6, Pune</p><div class="pickup">'+
    '<label class="select-label" for="slot">Pickup time (IST)</label><select id="slot">'+list+'</select>'+
    '<p>'+ (message || 'Allow at least 15 minutes for preparation.')+'</p></div>'+renderLines(false),
    lineTotal()+wide('confirm','Place demo order')+note+button('bag','Edit bag','text'));
}
function confirmOrder() {
  const chosen=pickup[Number($('slot').value)];
  if (!chosen || chosen.time<=Date.now()) return checkout('That time has passed. Please choose another slot.');
  const receipt=bag.map(r=>'<div class="between"><span>'+r.qty+' × '+menu[r.id].name+'</span><b>'+money(cost(r))+'</b></div>').join('');
  panel('Demo receipt','<div class="receipt"><img src="assets/cherries.png" alt=""><h3>Thanks for stopping by!</h3>'+
    '<p>Cherry FM · Koregaon Park<br>'+chosen.label+' IST</p><div class="receipt-lines">'+receipt+'</div>'+lineTotal()+
    '<p>This was a practice order. You haven’t been charged and there’s nothing to collect.</p></div>',wide('close','Back to the café'));
  bag=[];
  persist();
}

document.addEventListener('click',e=>{
  const card=e.target.closest('[data-product]');
  if (card) return product(Number(card.dataset.product),sheet.contains(card));
  const target=e.target.closest('[data-action]');
  if (!target) return;
  const {action,row}=target.dataset;
  if (action==='close') sheet.close();
  if (action==='menu') {
    sheet.close();
    document.querySelector('[data-filter=all]').click();
    location.hash='menu';
    $('menu').scrollIntoView();
  }
  if (action==='list') orderList();
  if (action==='bag') showBag();
  if (action==='add') {
    const match=bag.find(sameItem);
    if (match) match.qty+=draft.qty;
    else bag.push({...draft});
    persist();
    showBag();
  }
  if (['inc','dec','remove'].includes(action)) {
    const delta=action==='inc'?1:-1;
    if (row==='new') {
      draft.qty+=delta;
      priceDraft();
    } else {
      if (action==='remove') bag.splice(Number(row),1);
      else bag[Number(row)].qty+=delta;
      persist();
      showBag(true);
    }
  }
  if (action==='checkout') checkout();
  if (action==='confirm') confirmOrder();
});
sheet.onclick=e=>{
  if (e.target===sheet && e.clientX<sheet.getBoundingClientRect().left) sheet.close();
};
