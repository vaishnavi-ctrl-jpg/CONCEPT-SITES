'use strict';
const SAVE='phonezon.flip.1';
let prefs={skin:0,tone:0,heard:false,love:0,files:false,found:[],saved:[],chapter:'start',muted:false};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(SAVE)||'{}'))}catch{}
const keep=()=>{try{localStorage.setItem(SAVE,JSON.stringify(prefs))}catch{}};
const melodies=[
 [76,83,88,86,83,0,79,81,83,88,91,90,0,83,0,0],
 [81,85,88,92,93,92,88,85,78,81,85,88,0,85,81,0],
 [72,84,0,79,82,0,75,79,77,89,0,84,82,79,75,0],
 [80,0,87,85,84,80,75,0,73,80,85,87,89,0,87,0]
];
const toneNames=['Crystal rush','Love signal','Dial-up disco','Summer, 2 AM'];
const skins=['Butterfly','Cherry moon','Cyber wings','Ghost station'];
let ac=null,bus,voices=[],toastID;
function toast(msg,time=1500){clearTimeout(toastID);$('toast').textContent=msg;$('toast').classList.add('show');toastID=setTimeout(()=>$('toast').classList.remove('show'),time)}
function unlock(){
 if(shopping)return;
 if(prefs.muted)return;
 try{
  if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();bus=ac.createGain();bus.gain.value=.54;bus.connect(ac.destination)}
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }catch{}
}
function sound(f,d=.12,volume=.09,wave='sine',delay=0,end=0){
 if(shopping||!ac||prefs.muted)return;
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
 o.type=wave;o.frequency.setValueAtTime(f,t);if(end)o.frequency.exponentialRampToValueAtTime(end,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.01);voices.push(o);
 o.onended=()=>{voices=voices.filter(v=>v!==o);g.disconnect();o.disconnect()}
}
function hush(){voices.forEach(v=>{try{v.stop()}catch{}})}
function tune(n,count=16){
 hush();
 let step=[.124,.118,.108,.182][n];
 for(let i=0;i<count;i++){let k=melodies[n][i%16];if(!k)continue;
  let f=440*2**((k-69)/12);
  sound(f,.29,.079,'triangle',i*step);sound(f*2,.16,.024,'sine',i*step+.009);sound(f,.3,.021,'sine',i*step+.095);
  if(i%4===0)sound(f/4,.58,.058,'sine',i*step)
 }
}
function flipSound(on){
 hush();sound(300,.078,.19,'triangle',0,67);sound(on?560:990,.12,.106,'sine',.065,on?1290:420);
 if(on){sound(1400,.22,.06,'sine',.14);sound(670,.069,.13,'triangle',.66,135);sound(960,.31,.05,'sine',.78)}
}
function clickTone(a){
 const k='123456789*0#'.indexOf(a);
 if(k!==-1&&a.length===1){sound([697,770,852,941][Math.floor(k/3)]||789,.152,.06);sound([1209,1336,1477][k%3],.152,.064)}
 else {sound(860,.079,.065,'triangle',0,520);sound(190,.06,.066,'sine')}
}
function notify(){sound(1108,.18,.065);sound(1479,.28,.08,'sine',.103);sound(2217,.4,.038,'sine',.16)}
function shutter(){sound(780,.066,.123,'square',0,96);sound(145,.125,.12,'triangle',.093,466)}
function toggleAudio(){prefs.muted=!prefs.muted;keep();$('audio').setAttribute('aria-pressed',!prefs.muted);if(prefs.muted)hush();else{unlock();if(!opened)tune(prefs.tone,8);else notify()}}
$('audio').setAttribute('aria-pressed',!prefs.muted);
const story={
 start:['UNKNOWN NUMBER',"are you still awake?\ni need you to drive\nsomewhere.\ndon't tell anyone. ♡",['REPLY','reply'],['IGNORE','missed']],
 reply:['YOUR REPLY','Pick a message.',[['who is this?','mio'],['send a pin','booth'],['wrong number','missed']]],
 mio:['UNKNOWN NUMBER',"it's mio. yes, i know.\nyou watched them\nunplug my phone last\nsummer.",['MIO?','booth'],['HANG UP','missed']],
 missed:['1 VOICEMAIL',"It's Mio's voice.\n“Please. One last\nsong before the\nsun comes up.”",['LISTEN','booth'],['DELETE','erase']],
 erase:['DELETE MESSAGE?',"This will end the\ncall. The phone\nwon't ring again\ntonight.",['DELETE','dawn'],['KEEP IT','booth']],
 booth:['MIO  /  02:17',"the rain has stopped\nat booth 07.\nfind it in Camera.\nsnap the number\non the glass.",['CAMERA','@photo'],['WHY?','why']],
 why:['MIO  /  02:17',"your camera can see\nlast summer. mine can\nonly see tomorrow.\ni need you to call me.",['CAMERA','@photo'],['BACK','booth']],
 number:['PHOTO  /  BOOTH 07',"Four digits glow\nthrough the rain.\n\n       0 7 3 1\n\nCall from the keypad.",['DIAL','@dial'],['PHOTO','@photo']],
 reunion:['BOOTH 07  /  LIVE',"“Your half of our\nsong is still on\nthat phone. Play it.\nI'll sing the rest.”",['PLAY','song'],['ASK MIO','happened']],
 happened:['MIO  /  LIVE',"“I got on the last\ntrain. Every stop\nbrought me back to\nthis same night.”",['PLAY','song'],['GO ON','promise']],
 promise:['MIO  /  LIVE',"“We promised we'd\nplay our first song\non the radio.\nDo you remember?”",['I DO','song'],['SORRY','song']],
 song:['♫  SUMMER, 2 AM',"Two little speakers\nstart to harmonize.\nThe booth lights up.\nMio is on the other\nside of the glass.",['NEXT','choice'],['REPLAY','song']],
 choice:['02:18  /  ON AIR',"One minute left.\nWhere does the\nsignal go?",[['Radio tower','broadcast'],['Back to Mio','loop'],['Secret file','@vault']]],
 broadcast:['LIVE  /  88.7 FM',"Every radio in Tokyo\nis playing your song.\nThe train is leaving.\nMio waves.",['LET GO','radio'],['STOP IT','loop']],
 loop:['REWIND?',"“I can stay if you\nrewind the tape.\nBut you'll forget me\nagain at 2:17.”",['REWIND','repeat'],['LEAVE','radio']],
 hidden:['TAPE B  /  DUET',"Your voice, one year\nolder, whispers\n“Send both tracks at\nonce. Bring her home.”",['SEND','together'],['BACK','choice']]
};
const endings={
 dawn:['SILENT MODE',"The city wakes up.\nYour train is on time.\nA girl across the aisle\nhums your song."],
 repeat:['INFINITE RING',"Rain runs backwards\nup the glass.\nIt's 02:17 again.\nYour phone rings."],
 radio:['FIRST AIRPLAY',"At sunrise a DJ asks\nwho wrote the song.\nYou spell both your\nnames, twice."],
 together:['SIDE BY SIDE',"The booth opens.\nMio offers you one\nearbud. Together you\nwalk home in the rain."]
};
let opened=false,page='home',choice=0,frame=0,album=0,digits='',mode='',backPage='menu',dirty=true,animation=0,petMove=0,photoLight=0,dialNote='',gameDevice;
let targets=[],buttons={},lastText='',readMode=false;
const menu=['Messages','Camera','Photos','Pocket pet','Wallpaper','Ringtones','Secret files','Dial a number','Endings','Controls'];
const views=['STATION','BOOTH 07','ROOFTOP'];
const storyPage=()=>endings[prefs.chapter]?'ending':'story';
function setPage(p,index=0){
 page=p;choice=index;dirty=true;
 readMode=!['home','dial'].includes(page);
 if(gameDevice)gameDevice.reset();
 const closedText=matchMedia('(pointer:coarse)').matches?'TAP TO FLIP':'CLICK TO FLIP';
 $('flip').querySelector('strong').textContent=opened?'FLIP SHUT':closedText;
 document.body.dataset.state=opened?(readMode?'reading':'open'):'closed'
}
function flip(){
 opened=!opened;flipSound(opened);
 if(opened){setPage('home');if(!prefs.heard){prefs.heard=true;keep()}}
 else {setPage('home');if(gameDevice)gameDevice.reset()}
}
function chapter(id){
 if(id==='@photo'){frame=0;backPage='story';setPage('camera');return}
 if(id==='@dial'){dial('booth','story');return}
 if(id==='@vault'){if(prefs.files)chapter('hidden');else dial('vault','story');return}
 prefs.chapter=id;
 if(endings[id]){
  if(!prefs.found.includes(id))prefs.found.push(id);
  keep();setPage('ending');tune(id==='together'?3:1);return
 }
 keep();setPage('story');
 if(id==='song'){tune(3,32)}else if(id==='missed')tune(2,6);else if(id!=='reply'&&id!=='choice')notify();
}
function dial(m,back,seed=''){mode=m;backPage=back;digits=seed;dialNote='';setPage('dial')}
function dialKey(k){
 if(k==='end'){setPage('home');return}
 if(k==='right'||k==='back'){
  if(digits){digits=digits.slice(0,-1);dialNote='';dirty=true}else setPage(backPage);
 }else if(['left','ok','call'].includes(k)){
  if(mode==='vault'){
   if(digits==='0217'){prefs.files=true;keep();notify();if(prefs.chapter==='choice')chapter('hidden');else setPage('files')}
   else{digits='';dialNote='Try the clock time';sound(190,.28,.07,'sawtooth',0,80)}
  }else if(digits==='0731'){if(['booth','why','number','start','missed','mio','reply'].includes(prefs.chapter))chapter('reunion');else{notify();setPage(storyPage())}}
  else if(digits==='0217'){tune(3);setPage('memo')}
  else if(digits==='888'){prefs.love=9;keep();setPage('pet');tune(1,6)}
  else{digits='';dialNote='No signal. Try 0731';sound(220,.23,.055);sound(220,.23,.055,'sine',.28)}
 }else if(/^[0-9*#]$/.test(k)){
  if(digits.length<(mode==='normal'?10:4)){digits+=k;dialNote=''}else{dialNote='Use DEL to correct'}
 }
 dirty=true
}
function selectMenu(i){
 switch(i){
  case 0:setPage(storyPage());break;
  case 1:backPage='menu';frame=0;setPage('camera');break;
  case 2:album=0;setPage('photos');break;
  case 3:setPage('pet');break;
  case 4:setPage('skins',prefs.skin);break;
  case 5:setPage('sounds',prefs.tone);tune(prefs.tone);break;
  case 6:if(prefs.files)setPage('files');else dial('vault','menu');break;
  case 7:dial('normal','menu');break;
  case 8:setPage('awards');break;
  case 9:setPage('help');break
 }
}
function snap(){
 shutter();photoLight=performance.now()+152;
 if(!prefs.saved.includes(frame)){prefs.saved.unshift(frame);keep()}
 if(frame===1&&['booth','why','start','mio','missed','number'].includes(prefs.chapter)){chapter('number');return}
 setPage('photo')
}
function feed(){
 if(performance.now()<petMove)return;
 petMove=performance.now()+780;prefs.love=Math.min(9,prefs.love+1);
 keep();tune(1,4);dirty=true
}
function chooseDress(){prefs.skin=choice;keep();notify();setPage('home')}
function applyTone(){prefs.tone=choice;keep();tune(choice);setPage('home')}
function replay(){prefs.chapter='start';keep();setPage('home');notify()}
function exitPage(){
 if(page==='home'){flip();return}
 if(page==='menu'||['story','ending'].includes(page)){setPage('home');return}
 if(page==='camera'||page==='dial'){setPage(backPage);return}
 if(page==='photo'){setPage('camera');return}
 setPage('menu',Math.max(0,['story','camera','photos','pet','skins','sounds','files','dial','awards','help'].indexOf(page)))
}
function action(a,x,y){
 if(!a)return;
 unlock();
 if(a==='flip'||!opened){flip();return}
 if(a==='screen'){
  let target=targets.find(q=>x>=q.l&&x<=q.r&&y>=q.t&&y<=q.b);
  if(target){clickTone('touch');target.fn();dirty=true;return}
  if(page==='dial')return;
  a=page==='home'?'ok':page==='camera'?'ok':'';
  if(!a)return
 }
 gameDevice?.press(a);clickTone(a);
 if(page==='dial'){dialKey(a);return}
 if(a==='end'){hush();if(page==='home')flip();else setPage('home');return}
 if(a==='back'){hush();exitPage();return}
 if(page==='home'&&/^[0-9*#]$/.test(a)){
  if(a==='#')selectMenu(5);else if(a==='*')selectMenu(4);else dial('normal','home',a);return
 }
 if(a==='call')a=page==='home'?'dial':'ok';
 if((a==='ok'||a==='left')&&buttons[a]===undefined)a='left';
 if(a==='prev'&&!buttons.prev)a=buttons.up?'up':'left';
 if(a==='next'&&!buttons.next)a=buttons.down?'down':'right';
 if(buttons[a])buttons[a]();
 else if(a==='right')exitPage();
 else if(['1','2','3','4','5','6','7','8','9','0'].includes(a)&&buttons.numbers)buttons.numbers(a==='0'?9:+a-1);
 dirty=true
}
// The screens use a shared low-resolution layout. Each active label owns its touch area.
let ctx=lcd.getContext('2d'),a11y=[];
const pink='#ff3899',pale='#ffacd4',snow='#fff1fb',dim='#e694c2',night='#180417';
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function line(msg,x,y,size=54,col=snow,align='left',width=488){
 ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=col;ctx.font=size+'px Handset, monospace';ctx.save();ctx.translate(x,y);ctx.scale(1.12,1);ctx.fillText(msg,0,0,width/1.12);ctx.restore();
 if(msg&&typeof msg==='string')a11y.push(msg);
}
function center(msg,y,size,col,width){line(msg,264,y,size,col,'center',width)}
function hitbox(x,y,w,h,fn){targets.push({l:x/528,t:y/620,r:(x+w)/528,b:(y+h)/620,fn})}
function noise(n){let k=Math.sin(n*5431.31+168.44)*41553.5;return k-Math.floor(k)}
function sky(w,h,color='#4e043b'){
 let grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#180416');grad.addColorStop(.6,color);grad.addColorStop(1,'#160318');box(0,0,w,h,grad)
}
function starfield(w,h,n=72){
 for(let i=0;i<n;i++){
  let x=noise(i)*w|0,y=noise(i+222)*h|0,size=2+noise(i+543)*4|0;
  box(x,y,size,size,(i+animation)%4===1?'#ffe2f7':'#e857a8aa');
  if(i%12===0){box(x-8,y,20,3,pale);box(x,y-8,3,20,pale)}
 }
}
function pixels(pattern,x,y,step,color,flip=1){
 pattern.forEach((s,i)=>[...s].forEach((v,j)=>{if(v!==' '&&v!=='.')box(x+flip*j*step,y+i*step,step,step,typeof color==='string'?color:color[v])}))
}
const miniHeart=['.11..11.','11111111','11111111','.111111.','..1111..','...11...'];
function envelope(x,y,color=snow,s=4){
 ctx.strokeStyle=color;ctx.lineWidth=s;ctx.strokeRect(x,y,12*s,8*s);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+s*6,y+s*5);ctx.lineTo(x+12*s,y);ctx.stroke()
}
function scan(w=528,h=620){
 ctx.save();ctx.globalAlpha=.067;
 for(let i=0;i<h;i+=4)box(0,i,w,1,'#120011');
 for(let i=0;i<w;i+=4)box(i,0,1,h,'#16051e');ctx.restore()
}
function status(){
 for(let i=0;i<5;i++)box(26+i*11,40-i*6,8,7+i*6,snow);
 ctx.strokeStyle=snow;ctx.lineWidth=4;ctx.strokeRect(434,17,58,27);box(494,23,5,15,snow);
 for(let i=0;i<4;i++)box(440+i*12,22,10,17,snow);
 if(page!=='home'&&page!=='skins')center('02:17',28,43)
}
function title(t,mail=false){
 box(0,61,528,68,'#d50a69');box(0,61,528,3,'#ff61a6');box(0,125,528,3,'#eb589a');
 if(mail){envelope(29,79);line(t,99,93,51,snow,'left',407)}
 else center(t,93,52)
}
function para(txt,y=164,size=54,dy=57){
 let i=0;for(let l of txt.split('\n'))line(l,24,y+i++*dy,size,snow,'left',482)
}
function soft(left,fn,right,fn2,hot=true){
 buttons.left=buttons.ok=fn;buttons.right=fn2;
 hitbox(0,521,262,99,fn);hitbox(262,521,266,99,fn2);
 box(0,535,528,85,'#170412da');box(0,535,528,2,'#b7407e');
 if(hot){
  box(9,546,238,66,'#e50c71');pixels(['1..','11.','111','11.','1..'],27,563,6,snow)
 }
 line(left,hot?142:30,578,56,snow,hot?'center':'left',hot?175:218);
 line(right,497,578,56,snow,'right',222)
}
function cycle(n,what){
 const inc=d=>{choice=(choice+d+n)%n;what?.(choice);dirty=true};
 buttons.up=buttons.prev=()=>inc(-1);buttons.down=buttons.next=()=>inc(1)
}
function list(options,execute,y,step,limit=options.length,highlight=-1,numbered=false){
 let start=Math.floor(choice/limit)*limit;
 cycle(options.length);
 buttons.numbers=i=>{if(i<options.length)execute(i)};
 for(let i=start;i<Math.min(start+limit,options.length);i++){
  let top=y+(i-start)*step,active=i===choice;
  if(active){box(10,top+3,508,step-6,'#c40a62');box(10,top+3,5,step-6,pale)}
  line(active?'>':' ',22,top+step*.49,47,snow);
  line((numbered?(i===9?'0':i+1)+'  ':'')+options[i],61,top+step*.49,51,active?snow:'#ffdfef','left',417);
  if(highlight===i)pixels(miniHeart,452,top+25,5,pale);
  hitbox(0,top,528,step,()=>{choice=i;execute(i)})
 }
 if(limit<options.length){
  for(let j=0;j<Math.ceil(options.length/limit);j++)box(518,y+j*limit*step/2,8,step*limit/2-3,j===start/limit?pink:'#592041');
 }
}
function wings(y,variant=0){
 ctx.save();ctx.shadowColor='#ff047b';ctx.shadowBlur=22;
 const wing=['....................ab','..................abbc','...a............abbccc','....b.........abbcccca','.....b......abbcccccba','......b....abccccccbb.','.......b..abbcccaabb..','........b.abccaabbd...','........babcaabbda....','........bbbaabbb......','........cbbccba.......','........bbbbbbba......','........abbcccbba.....','........abaccacbb.....','........abaabaacba....','........a.abbaabaa....','........a..abbaab.....','...........abbab......','...........abba.......','............ba........','............a.........'];
 const palette=variant?{a:'#ffedfd',b:'#f6c6ed',c:'#e746b2',d:'#7ee7ff'}:{a:'#fffaff',b:'#ff9cda',c:'#fc2597',d:'#ffffff'};
 for(let s of [1,-1]){
  if(!variant)pixels(wing,260-8*8*s,y-84,8,palette,s);
  else{
   for(let i=0;i<4;i++)for(let a=0;a<13-i*2;a++){
    let x=264+s*(51+9*a),h=y+i*23-29-Math.floor(a*a/21)*8;
    box(x,h,9,13,a%5===0?pale:snow);box(x,h+13,9,6,'#f83c97')
   }
   pixels(miniHeart,228,y-18,9,pink)
  }
 }
 ctx.restore()
}
function town(which,top,height){
 ctx.save();ctx.beginPath();ctx.rect(0,top,528,height);ctx.clip();ctx.translate(0,top);
 const g=ctx.createLinearGradient(0,0,0,height);
 g.addColorStop(0,'#201543');g.addColorStop(.58,which===2?'#ff89a9':'#9045ae');g.addColorStop(1,'#321153');box(0,0,528,height,g);starfield(528,height*.56,36);
 for(let i=-39;i<40;i+=3){const r=(39**2-i**2)**.5;box(423-r,81+i,2*r,3,'#ffe4ec')}
 for(let n=0;n<2;n++)for(let i=0;i<15;i++){
  let x=i*42-11,h=height*(.29+n*.23)+noise(i+n*20)*102,c=n?'#1a0a31':'#522762';
  box(x,h,40,height,c);
  for(let j=0;j<15;j++)for(let a=0;a<3;a++)if(noise(j*i+1+3*a+n)>.54)box(x+6+a*11,h+j*16+5,5,6,n?'#fd80c2':'#b764b8')
 }
 if(which===1){
  box(141,57,238,height,'#241130');box(154,65,212,61,'#ff3189');box(125,44,270,24,'#c5276d');
  line('BOOTH 07',261,97,46,snow,'center');box(155,142,210,height-155,'#5d3475');box(171,158,178,height-190,'#281f43');
  line('0731',260,207,80,'#ffe3d7','center');
  for(let x of [178,330])box(x,163,9,height-218,'#fd77b4');
  box(228,259,62,80,'#973d81');box(239,273,40,23,'#71ddce');
  for(let i=0;i<9;i++)box(242+i%3*13,304+Math.floor(i/3)*10,8,6,snow)
 }else if(!which){
  box(0,137,264,height,'#271c3c');box(0,93,288,67,pink);line('SHIBUYA',27,126,56);
  for(let x=13;x<205;x+=61){box(x,183,51,height*.37,'#48afb7');box(x+5,190,38,height*.36,'#55518d')}
  box(0,height-65,528,65,'#130426');box(0,height-61,528,7,'#f263a0');
  for(let j=0;j<8;j++)box(j*70,height-38,48,30,'#a98eb9');
 }else{
  for(let i=0;i<33;i++){
   let w=2+Math.floor(i*i*.035);
   box(215-w,i*9+28,2*w,9,i%8===0?snow:'#fe4671');
   if(i>17)box(217-w*.5,i*9+28,w,9,'#51234d')
  }
  box(170,185,89,22,snow);box(0,height-87,528,8,'#230d30');
  for(let i=0;i<10;i++)box(i*56,height-81,6,81,'#1a0b26')
 }
 ctx.restore()
}
function wallpaper(i){
 if(i===3)town(2,50,477);
 else{
  sky(528,620,i===1?'#6c2567':'#3e0129');starfield(528,620,102);
  if(i===1){
   for(let j=-112;j<=112;j+=4){let r=Math.sqrt(112**2-j*j);box(264-r,304+j,r*2,4,pale);if(j>-78&&j<102){r=Math.sqrt(90**2-(j-12)**2);box(299-r,304+j,r*2,4,'#642164')}}
   for(let k=0;k<10;k++)pixels(miniHeart,26+noise(k)*430,214+noise(k+11)*170,4,snow)
  }else wings(298,i===2)
 }
 status();ctx.save();ctx.shadowBlur=17;ctx.shadowColor='#ff63d6';center('02:17',118,137);ctx.restore()
}
function external(){
 ctx=pager.getContext('2d');
 sky(440,240,'#420323');starfield(440,240,20);
 ctx.save();ctx.shadowBlur=12;ctx.shadowColor='#ff058e';
 const logo=['.....111111111.....','...1111111111111...','..111111111111111..','.1111.........1111.','.1111..1...1..1111.','......1111111......','.....111111111.....','....1111...1111....','....1111...1111....','...1111111111111...','...1111111111111...'];
 pixels(logo,163,21,6,pink);
 if(animation%5!==2)for(let sign of [-1,1]){
  for(let i=0;i<2;i++)for(let j=-4;j<5;j++)box(218+sign*(70+18*i-Math.floor(j*j*.8)),53+j*6,6,6,pale)
 }
 ctx.restore();
 line(prefs.found.includes(prefs.chapter)?'CALL LOG':'INCOMING CALL',220,122,58,'#ff84c0','center',404);line('UNKNOWN',220,182,94,snow,'center',407);
 scan(440,240);ctx=lcd.getContext('2d')
}
function refresh(){
 targets=[];buttons={};a11y=[];
 external();a11y=[];sky(528,620,'#300729');status();
 if(page==='home'){
  wallpaper(prefs.skin);
  box(25,438,478,72,'#df0d73');box(25,438,478,3,'#ff85b8');
  envelope(45,458);line('1 NEW MESSAGE',122,474,53,snow,'left',365);
  const read=()=>setPage(storyPage());
  hitbox(0,0,528,521,read);soft('MENU',()=>setPage('menu'),'READ',read,false);
  buttons.ok=read;buttons.dial=()=>dial('normal','home');buttons.up=buttons.down=buttons.prev=buttons.next=buttons.left
 }else if(page==='menu'){
  title('MENU    '+(choice<5?'1/2':'2/2'));
  list(menu,selectMenu,136,76,5,-1,true);
  soft('OPEN',()=>selectMenu(choice),choice<5?'MORE':'BACK',()=>{if(choice<5){choice=5;dirty=true}else setPage('home')});
  buttons.prev=()=>setPage('menu',0);buttons.next=()=>setPage('menu',5);
  hitbox(0,0,528,130,()=>setPage('home'))
 }else if(page==='story'){
  const [h,t,p,q]=story[prefs.chapter];title(h,true);
  if(q){
   para(t,prefs.chapter==='start'?223:176,55,55);
   if(prefs.chapter==='song'){
    for(let i=0;i<44;i++){let h=10+noise(i+animation*13)*57;box(i*11+26,517-h,8,h,i%2===0?pink:pale)}
   }else if(animation%3!==2)box(26,Math.min(493,159+t.split('\n').length*56),7,40,pink);
   soft(p[0],()=>chapter(p[1]),q[0],()=>chapter(q[1]))
  }else{
   para(t,159,47,46);
   const run=i=>chapter(p[i][1]);
   list(p.map(s=>s[0]),run,297,76);
   soft('SEND',()=>run(choice),'BACK',()=>chapter(prefs.chapter==='reply'?'start':'song'))
  }
 }else if(page==='ending'){
  const id=prefs.chapter;
  title('ENDING '+(1+Object.keys(endings).indexOf(id))+' / 4');
  center(endings[id][0],187,60,pale);para(endings[id][1],267,49,56);starfield(528,52,13);
  soft('REPLAY',replay,'LOG',()=>setPage('awards'))
 }else if(page==='awards'){
  title('ENDINGS  '+prefs.found.length+'/4');
  Object.keys(endings).forEach((id,i)=>line((i+1)+'  '+(prefs.found.includes(id)?endings[id][0]:'????????'),40,192+69*i,50,prefs.found.includes(id)?snow:dim));
  center('Replay keeps your finds.',477,39,pale);
  soft('STORY',()=>setPage(storyPage()),'MENU',()=>setPage('menu',8))
 }else if(page==='camera'){
  title('CAMERA');town(frame,134,328);
  for(let i=0;i<4;i++){
   let x=i%2?493:38,y=i<2?158:432;box(x,y,i%2?-35:35,4,snow);box(x,y,4,i<2?35:-35,snow)
  }
  center('<  '+views[frame]+'  >',498,48);
  let shift=d=>{frame=(frame+3+d)%3;dirty=true};
  buttons.down=buttons.next=()=>shift(1);buttons.up=buttons.prev=()=>shift(-1);
  hitbox(0,129,175,391,buttons.up);hitbox(351,129,177,391,buttons.down);hitbox(175,454,176,66,buttons.next);
  soft('SNAP',snap,'NEXT >',buttons.next);hitbox(0,0,528,129,exitPage)
 }else if(page==='photo'||page==='photos'){
  let gallery=page==='photos',i=gallery?prefs.saved[album]:frame;
  title(gallery?'ALBUM  '+prefs.saved.length+'/3':'PHOTO SAVED');
  if(i===undefined){para('No pictures yet.\nSnap a city scene in\nthe Camera app.');soft('CAMERA',()=>selectMenu(1),'MENU',exitPage)}
  else{
   town(i,139,316);center(views[i],498,43);
   const move=k=>{album=(album+k+prefs.saved.length)%prefs.saved.length;dirty=true};
   if(gallery){buttons.next=()=>move(1);buttons.prev=()=>move(-1);soft('NEXT',buttons.next,'MENU',exitPage);hitbox(0,140,528,370,buttons.next)}
   else soft('CAMERA',()=>setPage('camera'),'INBOX',()=>setPage(storyPage()))
  }
 }else if(page==='pet'){
  title('MOMO   '+prefs.love+'/9');starfield(528,510,44);
  const play=performance.now()<petMove;
  pixels(['..a........a..','..aa......aa..','..aba....aba..','.abaaaaaaaaaa.','.aaaaaaaaaaaa.','aaaaacaaaacaaa','aaaaacaaaacaaa','aaddaaaccaadda','.aaaaccccaaaa.','..aaaaaaaaaa..','...abbaabba...','..aaaaaaaaaa..','..aaa....aaa..'],151,193-(play?28:0),16,{a:snow,b:pink,c:'#2b1228',d:'#ff77a0'});
  if(play||prefs.love>=3)pixels(miniHeart,396,198,8,pink);
  center(play?'YUM!':prefs.love===9?'PIN = the time!':prefs.love>=5?'Try the clock...':'Feed me a star!',462,46,pale);
  hitbox(0,135,528,365,feed);soft('FEED',feed,'MENU',exitPage)
 }else if(page==='skins'){
  wallpaper(choice);
  box(0,427,528,93,'#35011feb');center('< '+skins[choice]+' >',477,51);
  cycle(4);hitbox(0,120,264,400,buttons.prev);hitbox(264,120,264,400,buttons.next);
  soft('SET',chooseDress,'NEXT >',buttons.next);hitbox(0,0,528,120,exitPage)
 }else if(page==='sounds'){
  title('RINGTONES');
  list(toneNames,i=>{choice=i;tune(i)},149,79,4,prefs.tone);
  cycle(4,i=>tune(i));center('Tap a track to listen',497,40,pale);
  soft('SET',applyTone,'MENU',()=>{hush();exitPage()})
 }else if(page==='files'||page==='memo'){
  title(page==='files'?'SECRET FILE 01':'MISSED CALL');
  para(page==='files'?'Tape B  /  07.31\n\nWhen the line goes\nlive, choose Secret\nfile to sing with Mio.':'Mio left a note.\n\n“Keep my number.\n 0 7 3 1 ”\n\nPlay track 04.');
  soft('PLAY',()=>tune(3),'BACK',exitPage)
 }else if(page==='dial'){
  title(mode==='vault'?'SECRET FILES':mode==='booth'?'BOOTH 07':'DIAL');
  center(mode==='vault'?'Enter file PIN':mode==='booth'?'Call 0 7 3 1':'Enter number',199,54,pale);
  box(15,248,498,116,'#580b37');center(digits+(animation%2?'_':' '),308,88,snow,470);
  center(dialNote||(mode==='vault'?'Hint: Tokyo time':'Use the keypad'),418,46);
  center('Press the heart to '+(mode==='vault'?'open':'call'),479,39,pale);
  soft(mode==='vault'?'OPEN':'CALL',()=>dialKey('ok'),digits?'DEL':'BACK',()=>dialKey('right'))
 }else if(page==='help'){
  title('CONTROLS');
  para('Tap a label or key.\nHeart / Enter = OK\nRed = home\nEsc = go back\n* Wallpaper   # Tunes\nF Fullscreen  M Sound',172,45,57);
  soft('HOME',()=>setPage('home'),'MENU',exitPage)
 }
 if(performance.now()<photoLight)box(0,0,528,620,'#fff7');
 scan();gameDevice?.refresh();dirty=false;
 let spoken=opened?a11y.join(' '):'Incoming call. Unknown number. Press Enter to open.';
 if(spoken!==lastText){$('reader').textContent=lastText=spoken}
}
