// Viewport and input calibration shared by the WebGL and accessibility paths.
const studio=(()=>{
 const H=941, sheets=['01-Incoming-call.png','02-Home-screen.png','03-First-message.png'].map(src=>{
  const im=new Image();im.src=src;return im
 });
 const plate=$('finish'),hud=$('hud'),glass=plate.getContext('2d'),chrome=hud.getContext('2d');
 const nav={audio:$('audio'),full:$('full'),flip:$('flip'),orbit:$('orbit')};
 let ready=false,showing=-1,model=false,needsPaint=true,requiresHUD=true,pressed=null,releaseAt=0;
 let layout=null,locked=true,lastMute=null;
 function ref(){
  return !opened?0:readMode?2:1
 }
 const lcdRects=[
  [[620,240],[992,295],[940,506],[568,452]],
  [[812,74],[1043,90],[992,399],[756,377]],
  [[612,143],[1033,143],[1043,623],[599,623]]
 ];
 // Key centers and ellipses measured on the keycaps themselves, not on a
 // rectangular keyboard. The rows run diagonally in the open-phone view.
 const liveKeys=[
  ['left',737,511,46,27],['right',942,531,45,26],['call',719,568,46,27],['end',925,584,45,26],
  ['ok',832,542,40,35],['up',841,500,42,20],['down',820,584,40,20],['prev',783,538,22,43],['next',880,548,22,43]
 ];
 for(let i=0;i<12;i++){
  let row=Math.floor(i/3),col=i%3;
  liveKeys.push(['123456789*0#'[i],708-15.6*row+100*col,621+50.8*row+9*col,50,26])
 }
 const closeKeys=[['left',624,867,89,54],['right',1018,867,89,54],['ok',822,880,70,67],['up',822,812,62,23],['prev',732,874,28,66],['next',912,874,28,66]];
 const keyMap=[[],liveKeys,closeKeys];
 const hinges=[[836,96,456,75],[865,455,324,60],[820,741,614,110]];
 const fit=(state)=>{
  const W=state===1?1672:1671, w=innerWidth,h=innerHeight,portrait=w/h<.94;
  let scale=Math.min(w/[1130,830,982][state],h/[959,990,974][state]);
  let originX=[949,911,932][state],originY=state===0?433:470;
  if(!model&&shopping===false){scale=Math.min(w/[1080,845,989][state],h/941)}
  const left=w*.5-scale*originX,top=h*.5-scale*originY;
  return {left,top,scale,portrait,w,h,W}
 };
 function bounds(){return null}
 let anchors=null;
 // Map active pixels back to a live LCD coordinate using its four projected corners.
 function glassPoint(i,x,y){
  let [tl,tr,br,bl]=lcdRects[i],u=.5,v=.5;
  for(let j=0;j<4;j++){
   let l=tl[0]+(bl[0]-tl[0])*v,r=tr[0]+(br[0]-tr[0])*v;
   u=(x-l)/(r-l);
   let t=tl[1]+(tr[1]-tl[1])*u,b=bl[1]+(br[1]-bl[1])*u;
   v=(y-t)/(b-t)
  }
  return {x:u,y:v}
 }
 function hit(x,y){
  if(!layout||showing<0)return;
  let a=showing;
  x=(x-layout.left)/layout.scale;y=(y-layout.top)/layout.scale;
  if(!a)return {action:'flip'};
  let p=glassPoint(a,x,y);
  if(p.x>=-.035&&p.x<=1.035&&p.y>=-.025&&p.y<=1.025)return {action:'screen',x:clamp(p.x),y:clamp(p.y)};
  for(let [key,kx,ky,rx,ry] of keyMap[a]){
   if(Math.abs(x-kx)<=rx&&Math.abs(y-ky-(a===1?.09:0)*(x-kx))<=ry)return {action:key}
  }
  const [cx,cy,bw,bh]=hinges[a];
  if(Math.abs(x-cx)<bw*.5&&Math.abs(y-cy)<bh*.5)return {action:'flip'};
  return null
 }
 function defaultLCD(i){
  return i===0||i===1&&page==='home'&&prefs.skin===0||i===2&&page==='story'&&prefs.chapter==='start'
 }
 // Composite the other phone apps onto the glass and preserve the raised bezel.
 function drawLCD(i){
  if(defaultLCD(i))return;
  glass.save();
  if(i===1){
   glass.transform(.452,.038,-.092,.502,810,71);
   glass.beginPath();glass.roundRect(-4,-4,537,631,28);glass.clip();
   glass.fillStyle='#130414';glass.fillRect(-6,-6,541,636);glass.drawImage(lcd,0,0)
  }else{
   glass.beginPath();
   glass.moveTo(643,143);glass.lineTo(1004,143);glass.quadraticCurveTo(1030,143,1032,167);
   glass.bezierCurveTo(1042,286,1046,489,1040,598);glass.quadraticCurveTo(1040,624,1017,624);
   glass.lineTo(627,624);glass.quadraticCurveTo(598,624,599,599);
   glass.bezierCurveTo(598,411,603,280,614,167);glass.quadraticCurveTo(616,143,643,143);glass.clip();
   // The status strip and the phone glass stay in place between messages.
   glass.save();
   glass.beginPath();glass.rect(594,203,454,421);glass.clip();
   glass.drawImage(lcd,0,60,528,560,598,203,445,421);
   glass.restore()
  }
  glass.restore()
 }
 function press(a){
  pressed=keyMap[showing]?.find(q=>q[0]===a);releaseAt=performance.now()+120;needsPaint=true
 }
 function size(){
  let px=Math.min(devicePixelRatio,3,Math.sqrt(5500000/(innerWidth*innerHeight)));
  for(let canvas of model?[hud]:[plate,hud]){
   canvas.width=Math.round(innerWidth*px);canvas.height=Math.round(innerHeight*px);
   canvas.getContext('2d').setTransform(canvas.width/innerWidth,0,0,canvas.height/innerHeight,0,0)
  }
  showing=-1;needsPaint=requiresHUD=true;
 }
 addEventListener('resize',size);size();
 function paint(i){
  const {left,top,scale:s,w,h,W,portrait}=layout;glass.imageSmoothingQuality="high";
  glass.clearRect(0,0,w,h);
  glass.save();glass.translate(left,top);glass.scale(s,s);
  const image=sheets[i];
  if(shopping){
   const image=$('poster'+i);glass.restore();
   const width=Math.min(w,h*1.18),height=width/1.18;
   glass.drawImage(image,(w-width)*.5,(h-height)*.5,width,height);needsPaint=false;return
  }else{
   // Reflow the chrome outside the active area on narrow screens.
   let [x,r]=[[425,1481],[480,1342],[474,1423]][i];
   glass.drawImage(image,x,0,r-x,H,x,0,r-x,H);
   if(!i){
    glass.clearRect(420,0,53,87);
    glass.clearRect(420,850,1070,91)
   }
   if(i===2)glass.clearRect(1344,853,100,88);
  }
  drawLCD(i);
  if(pressed&&performance.now()<releaseAt&&keyMap[i].includes(pressed)){
   let [,x,y,rx,ry]=pressed;glass.save();glass.translate(x,y);glass.rotate(i===1?.09:0);
   glass.shadowBlur=15;glass.shadowColor='#ff51a2';glass.fillStyle='#ffdaef66';
   glass.beginPath();glass.roundRect(-rx*.8,-ry*.73,rx*1.6,ry*1.46,ry*.56);glass.fill();glass.restore()
  }
  glass.restore();needsPaint=false
 }
 function show(i,settled=true){
  if(!ready)return;
  if(i!==showing){
   showing=i;layout=fit(i);anchors=bounds(i);needsPaint=requiresHUD=true
  }
  if(pressed&&performance.now()>=releaseAt){pressed=null;needsPaint=true}
  
  if(!model&&needsPaint)paint(i);
  locked=settled
 }
 const preload=new Promise(resolve=>{if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',resolve,{once:true});else resolve()}).then(()=>Promise.all([...sheets,...(model?[]:Array.from(document.images))].map(i=>i.decode()))).then(()=>{
  ready=true;show(ref());$('stage').classList.add('loaded')
 });
 return {useModel(){model=true;plate.remove();sceneEl.style.opacity=1},liveKeys,glassPoint,sheets,preload,show,ref,fit,hit,press,lcdRects,defaultLCD,
  refresh(){needsPaint=true},
  get loaded(){return ready},get resting(){return locked},get shown(){return showing}}
})();
