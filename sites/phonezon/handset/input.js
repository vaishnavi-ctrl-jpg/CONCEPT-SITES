'use strict';
let pointer={x:0,y:0},grip=null,dragging=false,hover=false,prevTime=0,toneAt=0;
let lastStatus='';
const turntable={enabled:!tinyMotion,visible:true};
function notifyShop(event){
 parent.postMessage({sender:'pz-handset',event,opened,muted:prefs.muted,app:page,model:!$('finish')},'*')
}
addEventListener('message',e=>{
 if(e.source!==parent||e.data?.sender!=='pz-shop')return;
 const {action}=e.data;
 if(action==='motion'){
  turntable.enabled=!!e.data.enabled;
  turntable.visible=!!e.data.visible;
  prevTime=0;
 }
 if(action==='sync'&&lastStatus)notifyShop('state');
 if(action==='flip')tap('flip');
 if(action==='sound')toggleAudio();
 if(action==='back')tap('back');
 if(action==='center'){gameDevice.reset();gameDevice.toss()}
 if(action==='play'){
  shopping=false;
  document.body.classList.add('playing');
  if(!opened)tap('flip');
  gameDevice.refresh();studio.refresh();dispatchEvent(new Event('resize'));
  notifyShop('state')
 }
 if(action==='exit'){
  hush();shopping=true;document.body.classList.remove('playing');
  if(opened)tap('flip');
  gameDevice.refresh();studio.refresh();dispatchEvent(new Event('resize'));notifyShop('state')
 }
});
function tap(a,x,y){
 if(shopping)a='flip';
 action(a,x,y);if(dirty)refresh();
}
function simpleMode(){
 // The reference views and live app screens remain playable without WebGL.
 return {draw(){studio.show(studio.ref())},hit:studio.hit,press:studio.press,reset(){},
  refresh(){studio.refresh();studio.show(studio.ref())},toss(){},rotate(){toast('3D rotation requires WebGL')},get zoom(){return Number(readMode)}}
}
try{gameDevice=phone3D()}catch(e){console.warn('Starting in compact mode',e);gameDevice=simpleMode()}
function track(e){
 pointer.x=e.clientX/innerWidth-.5;pointer.y=e.clientY/innerHeight-.5
}
// A touch browser may retarget a press beside the hinge onto the button.
// Capture it on the same surface and distinguish taps from drags on release.
$('stage').addEventListener('pointerdown',e=>{
 if(e.target!==sceneEl&&!$('flip').contains(e.target))return;
 if(grip||e.button!==0)return;
 unlock();track(e);sceneEl.setPointerCapture(e.pointerId);grip={hinge:e.target!==sceneEl,id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY};dragging=false
});
sceneEl.addEventListener('pointermove',e=>{
 track(e);hover=e.pointerType==='mouse';
 if(grip&&grip.id===e.pointerId){
  if(Math.hypot(e.clientX-grip.ox,e.clientY-grip.oy)>7)dragging=true;
  if(dragging)gameDevice.rotate(e.clientX-grip.x,e.clientY-grip.y);
  grip.x=e.clientX;grip.y=e.clientY;sceneEl.style.cursor='grabbing'
 }else if(shopping||!opened)sceneEl.style.cursor='pointer';
 else sceneEl.style.cursor=gameDevice.hit(e.clientX,e.clientY)?'pointer':'grab'
});
sceneEl.addEventListener('pointerleave',()=>hover=false);
sceneEl.addEventListener('pointerup',e=>{
 if(!grip||grip.id!==e.pointerId)return;
 const hinge=grip.hinge;grip=null;
 if(!dragging){
  if(shopping||hinge||!opened)tap('flip');
  else if(!gameDevice.busy){
   let p=gameDevice.hit(e.clientX,e.clientY);
   if(p)tap(p.action,p.x,p.y);
   
   else gameDevice.toss()
  }
 }
 dragging=false;sceneEl.style.cursor=opened?'grab':'pointer'
});
sceneEl.addEventListener('pointercancel',()=>{grip=null;dragging=false});
$('audio').onclick=toggleAudio;$('flip').onclick=e=>{if(e.detail===0)tap('flip')};
$('orbit').onclick=()=>{gameDevice.reset();gameDevice.toss()};
async function fullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  else if(document.webkitFullscreenElement)document.webkitExitFullscreen();
  else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();
  else throw Error()
 }catch{toast('Use your browser’s fullscreen mode')}
}
$('full').onclick=fullscreen;
document.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>b.blur()));
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
 if(e.target.tagName==='BUTTON'&&['Enter',' '].includes(e.key))return;
 const k=e.key.toLowerCase();
 if(k==='escape'){e.preventDefault();if(!shopping)notifyShop('close');return}
 if(shopping){if(k==='enter'||k===' '){e.preventDefault();tap('flip')}return}
 if(k==='m'){toggleAudio();return}
 if(k==='f'){notifyShop('close');return}
 const a=({arrowup:'up',arrowdown:'down',arrowleft:'prev',arrowright:'next',enter:'ok',' ':'ok',escape:'back',backspace:'back',q:'left',e:'right',h:'end',o:'flip'})[k]||(/^[0-9*#]$/.test(k)&&k);
 if(a){e.preventDefault();if(!opened&&a==='back')return;tap(a)}
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){hush();grip=null;dragging=false;prevTime=0}
});
let nextBeat=0;
function frameLoop(ts){
 requestAnimationFrame(frameLoop);if(document.hidden||!studio.loaded)return;
 if(shopping&&!turntable.visible&&!gameDevice.busy&&!dirty&&!grip&&lastStatus)return;
 if(shopping&&gameDevice.software&&!grip&&!dirty&&!gameDevice.busy&&ts-prevTime<64)return;
 if(ts-prevTime<(tinyMotion&&!grip&&!dirty&&!gameDevice.busy&&Math.abs(Number(readMode)-gameDevice.zoom)<.01?53:12))return;
 const dt=prevTime?Math.min(.15,(ts-prevTime)/1000):.016;prevTime=ts;
 if(ts>nextBeat){
  animation++;nextBeat=ts+(page==='story'&&prefs.chapter==='song'?140:360);
  if(opened&&!studio.defaultLCD(studio.ref())&&['home','dial','pet','camera','story','skins','photo','photos'].includes(page))dirty=true
 }
 if(!shopping&&!opened&&ac&&!prefs.muted&&ts>toneAt){tune(prefs.tone,8);toneAt=ts+5400}
 if(opened)toneAt=ts+3700;
 if(dirty)refresh();
 gameDevice.draw(ts/1000,dt,opened,readMode,dragging||!!grip,hover,pointer);
 const state=JSON.stringify([opened,prefs.muted,page]);
 if(lastStatus!==state){lastStatus=state;notifyShop('state')}
}
setPage('home');refresh();requestAnimationFrame(frameLoop);
studio.preload.catch(()=>toast('Artwork could not load. Please reload.',8000));
document.fonts.load('54px Handset').then(()=>dirty=true).catch(()=>{});
