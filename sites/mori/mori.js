const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const narrow=matchMedia('(max-width:900px) and (orientation:portrait), (max-width:600px)');
const money=n=>'₹'+n.toLocaleString('en-IN');
const drinks=[
  {name:'Uji Latte',price:240,img:'assets/uji.webp',note:'Stone-ground Uji matcha, creamy milk and ice.',color:'#a1bc71',mix:true},
  {name:'Strawberry Matcha',price:290,img:'assets/berry.webp',note:'Fresh strawberry, creamy milk and Uji matcha over ice.',color:'#fc9383',mix:true},
  {name:'Yuzu Fizz',price:270,img:'assets/yuzu.webp',note:'Bright yuzu, sparkling water and a float of Uji matcha.',color:'#fac841'},
  {name:'Hojicha Latte',price:250,img:'assets/roast.webp',note:'Roasted Japanese green tea with cold milk and a toasty finish.',color:'#db9c66',mix:true},
  {name:'Matcha Basque',price:295,img:'assets/cake.webp',note:'Burnished matcha cheesecake with a cloud of whipped cream. Contains dairy, gluten and eggs.',color:'#b5be89',bake:true},
  {name:'Matcha Cookies',price:180,img:'assets/cookies.webp',note:'Two soft matcha cookies with chunks of white chocolate. Contains dairy, gluten and eggs.',color:'#dcac6b',bake:true}
];
const berries='assets/strawberry.webp', leaf='assets/tea-leaf.webp', ice='assets/ice.webp';
const berryFriend='assets/berryfriend.webp', mascot='assets/whisker.webp';

function tornEdges(){
  // Fixed seed keeps the paper edge aligned through resizing and navigation.
  let n=2107;
  function rand(){n=(n*16807)%2147483647;return n/2147483647}
  const knots=[.896,.932,.9,.919,.902,.921,.903,.925,.92,.944,.925,.892,.895,.926,.95,.916,.928,.947,.99,.973,.99,.98,.991];
  let path='M0 0',side='M0 0';
  for(let i=0;i<=940;i++){
    const x=i/940,j=x*(knots.length-1),k=Math.floor(j);
    const y=knots[k]+((knots[k+1]||knots[k])-knots[k])*(j-k)+(rand()-.5)*.014+.004*Math.sin(x*253);
    path+='L'+x.toFixed(4)+' '+y.toFixed(4);
    side+='L'+(.96+.014*Math.cos(17*x)+.007*Math.cos(72*x)+.007*rand()).toFixed(4)+' '+x.toFixed(4);
  }
  $('torn').setAttribute('d',path+'L1 0Z');
  $('sideTorn').setAttribute('d',side+'L0 1Z');
}
tornEdges();

function closeNav(){
  $('hamburger').setAttribute('aria-expanded','false');
  $('nav').classList.remove('expanded');
}
$('hamburger').onclick=()=>{
  const open=$('nav').classList.toggle('expanded');
  $('hamburger').setAttribute('aria-expanded',open);
};
document.addEventListener('click',e=>{if(!e.target.closest('#hamburger'))closeNav()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('drawer').open) {
    if($('nav').classList.contains('expanded'))closeNav();
    else if(!$('builder').hidden) backToMenu();
  }
});
const slides=[
  ['Stone-ground in Uji.<br>Whisked fresh in Pune.','See the menu','#menu'],
  ['Shade-grown leaves.<br>Two granite stones.','Our matcha','#matcha'],
  ['A quiet corner in<br>Koregaon Park.','Find us','#visit']
];
let slide=0;
function showSlide(delta){
  slide=(slide+delta+slides.length)%slides.length;
  const [message,label,href]=slides[slide];
  $('message').innerHTML=message;
  $('heroLink').href=href;
  $('heroLink').firstElementChild.textContent=label;
  $('scenes').classList.toggle('away',slide!==0);
  [...$('scenes').children].forEach((img,i)=>img.classList.toggle('current',i===slide));
  document.querySelector('.taste').hidden=slide!==0;
  if(!reduced.matches)document.querySelector('.intro').animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0'}],{duration:400});
}
document.querySelector('.sceneNav .prev').onclick=()=>showSlide(-1);
document.querySelector('.sceneNav .next').onclick=()=>showSlide(1);

const story=$('matcha'), steps=[...$('steps').children], sequence=document.querySelector('.sequence');
const copy=[
  $('storyCopy').textContent,
  'Warm water, a bamboo whisk and a quick zigzag. Tiny bubbles make a smooth, velvety foam.',
  'Clouds of milk, a little ice and a slow pour of freshly whisked Uji matcha.'
];
// Small matcha beads trace separate ballistic arcs as the pour comes into view.
const beads=Array.from({length:11},(_,i)=>{
  const node=document.createElement('i');
  node.className='bead';
  document.querySelector('.pour').append(node);
  return node;
});
const activeLinks=[...$('nav').children];
let phase=0,queued=false;
function updateScroll(){
  queued=false;
  if(!$('builder').hidden)return;
  const bar=document.querySelector('header').offsetHeight;
  const r=story.getBoundingClientRect();
  const distance=Math.max(1,story.offsetHeight-story.firstElementChild.offsetHeight);
  const p=Math.min(1,Math.max(0,(bar-r.top)/distance));
  const visible=r.bottom>bar&&r.top<innerHeight;
  const next=p<.26?0:p<.62?1:2;
  if(next!==phase){
    phase=next;
    sequence.dataset.phase=phase;
    $('storyCopy').textContent=copy[phase];
    steps.forEach((el,i)=>el.setAttribute('aria-pressed',i===phase));
    if(!reduced.matches)$('storyCopy').animate([{opacity:0},{opacity:1}],{duration:310});
  }
  if(visible && !reduced.matches){
    sequence.style.setProperty('--turn',p*350+'deg');
    sequence.style.setProperty('--rise',Math.sin(p*6.28)*2.4+'vw');
    sequence.style.setProperty('--tilt',Math.sin(p*12)*12+'deg');
    sequence.style.setProperty('--lean',Math.cos(p*15)*4+'deg');
  }
  if(visible && p>.48){
    glassView.attach($('storyGlass'));
    glassView.turn(reduced.matches?0:Math.min(0,p-.945)*6.5);
    if(!reduced.matches)beads.forEach((node,i)=>{
      const t=Math.min(1,Math.max(0,(p-.59-(i%4)*.042)*2.4));
      const sign=i%2?1:-1, spread=(14+(i*7)%16)*sign;
      const rise=(10+(i*11)%14)*4*t*(1-t);
      node.style.left=(narrow.matches?50+spread*1.8*t:64+spread*t)+'%';
      node.style.top=(24-rise+t*t*12)+'%';
      node.style.transform='scale('+(Math.sin(Math.PI*t)*(.43+(i%3)*.41))+')';
    });
  }
  $('storyGlass').inert=phase!==2;
  const focusLine=bar+(innerHeight-bar)*.37;
  const active=['visit','menu','matcha'].find(id=>$(id).getBoundingClientRect().top<=focusLine);
  activeLinks.forEach(a=>a.classList.toggle('active',a.hash==='#'+active));
  if(!reduced.matches && scrollY<innerHeight*1.4){
    const shift=Math.max(0,scrollY);
    $('scenes').style.transform='translateY('+shift*.12+'px)';
    document.querySelector('.hero .buddy').style.transform='translateY('+shift*.17+'px) rotate('+shift*.025+'deg)';
  }
}
function schedule(){
  if(!queued){queued=true;requestAnimationFrame(updateScroll)}
}
for(const event of ['scroll','resize','load'])window.addEventListener(event,schedule,{passive:true});
steps.forEach((step,i)=>step.onclick=()=>{
  const range=story.offsetHeight-story.firstElementChild.offsetHeight;
  window.scrollTo({top:story.offsetTop-document.querySelector('header').offsetHeight+range*[0,.425,.952][i],behavior:reduced.matches?'instant':'smooth'});
});

const deck=document.querySelector('.deck');
const tabs=[...$('tabs').children];
let current=1;
function renderDeck(index){
  current=index;
  const item=drinks[current], baked=!!item.bake;
  deck.classList.toggle('sweets',baked);
  tabs.forEach((el,i)=>el.setAttribute('aria-pressed',Boolean(i)===baked));
  [...$('track').children].forEach((el,i)=>{
    const pos=(i-current+4)%4;
    el.hidden=!!drinks[i].bake!==baked;
    el.dataset.pos=baked?(i===current?0:1):pos===3?-1:pos;
    el.inert=el.dataset.pos==='2'||(narrow.matches&&el.dataset.pos!=='0');
    el.setAttribute('aria-label',(current===i?'Customize ':'Select ')+drinks[i].name);
  });
  $('choice').innerHTML=item.name+'<small>'+money(item.price)+'</small>';
  $('customize').firstChild.textContent=baked?'Choose quantity ':'Make it mine ';
  if(!reduced.matches)$('choice').animate([{opacity:0,translate:'0 5px'},{opacity:1,translate:'0'}],{duration:320});
}
function cycle(delta){renderDeck(current>=4?current===4?5:4:(current+delta+4)%4)}
drinks.forEach(({name,img,price,bake},i)=>{
  const el=document.createElement('button');
  el.className='product';
  el.innerHTML='<img class="mainPic" alt="" src="'+img+'">'+
    (i===1?'<img class="garnish half" alt="" src="assets/sliced.webp">':'')+
    (bake?'':'<img class="garnish g1" alt="" src="'+(i===1?berries:ice)+'"><img class="garnish g2" alt="" src="'+(i===1?berries:ice)+'">'+
    '<img class="garnish g3" alt="" src="'+leaf+'"><img class="garnish g4" alt="" src="'+leaf+'">'+
    '<svg class="spark"><use href="#rays"/></svg><img class="friend" alt="" src="'+(i===1?berryFriend:mascot)+'">')+
    '<span class="name">'+name+'<small>'+money(price)+'</small></span>';
  el.onclick=()=>current===i?customize(i):renderDeck(i);
  $('track').append(el);
});
tabs[0].onclick=()=>renderDeck(1);
tabs[1].onclick=()=>renderDeck(4);
deck.querySelector('.prev').onclick=()=>cycle(-1);
deck.querySelector('.next').onclick=()=>cycle(1);
$('menu').onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    cycle(e.key==='ArrowLeft'?-1:1);
    deck.querySelector('[data-pos="0"]').focus({preventScroll:true});
  }
};
$('customize').onclick=()=>customize(current);
document.querySelector('.taste').onclick=()=>customize(0);
document.querySelectorAll('.buddy').forEach(el=>el.onclick=()=>{
  renderDeck((current+1+Math.floor(Math.random()*3))%4);
  goSection('menu');
});
function swipe(area,action){
  let start,skip=false;
  area.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.target.closest('.round'))return;
    start=[e.clientX,e.clientY];skip=false;
  });
  area.addEventListener('pointercancel',()=>start=null);
  area.addEventListener('pointerup',e=>{
    if(!start)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    start=null;
    if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.5){
      action(dx>0?-1:1);
      skip=true;
    }
  });
  area.addEventListener('click',e=>{if(skip && e.detail){skip=false;e.stopPropagation();e.preventDefault()}},true);
}
swipe($('track'),cycle);
swipe($('scenes'),showSlide);
narrow.addEventListener('change',()=>renderDeck(current));
renderDeck(current);
schedule();
