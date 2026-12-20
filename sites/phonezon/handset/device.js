'use strict';
const $=id=>document.getElementById(id), sceneEl=$('scene'), PI=Math.PI, TAU=2*PI, sin=Math.sin, cos=Math.cos, V=THREE.Vector3, tinyMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
function surface(w,h){const s=document.createElement('canvas');s.width=w;s.height=h;return s}
const lcd=surface(528,620), pager=surface(440,240);
function phone3D(){
const T=THREE,world=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.1,120);
const renderer=new T.WebGLRenderer({canvas:sceneEl,alpha:true,antialias:true,powerPreference:'high-performance'});
const gl=renderer.getContext(), ext=gl.getExtension('WEBGL_debug_renderer_info');
const software=ext&&/swiftshader|software|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
const grp=(parent,x=0,y=0,z=0)=>{let g=new T.Group;parent.add(g);g.position.set(x,y,z);return g};
const root=grp(world),base=grp(root),lid=grp(root),face=grp(lid),outer=grp(lid),rear=grp(base),pad=grp(base);
outer.rotation.x=rear.rotation.x=PI;lid.rotation.x=PI;
const hits=[],twinkles=[];

// Analytic strip lights and a dark studio horizon in the reflection vector.
function alloy(tint,coat=0,flake=0,gem=0){
return new T.ShaderMaterial({uniforms:{u:{value:new T.Vector3(...tint)},coat:{value:coat},glitter:{value:flake},gem:{value:gem}},
vertexShader:`varying vec3 N,P,L;void main(){vec4 p=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;P=p.xyz;L=position;gl_Position=projectionMatrix*p;}`,
fragmentShader:`varying vec3 N,P,L;uniform vec3 u;uniform float coat,glitter,gem;
float band(float v,float c,float w,float f){return 1.-smoothstep(w,w+f,abs(v-c));}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
vec3 n=normalize(N),v=-normalize(P),r=reflect(-v,n);
float f=pow(1.-abs(dot(v,n)),2.5);
float y=r.y+.16*r.x+.09*r.z, x=r.x-.32*r.y;
vec3 pearl=vec3(1.,.78,.86),pink=vec3(1.,.095,.41);
float a=band(y,.47,.093,.17)+band(y,-.5,.09,.06)*.68+band(y,.015,.023,.04)*.55;
float b=band(x,-.69,.065,.14)+band(x,.59,.036,.075)+band(r.z,-.81,.045,.07);
float light=a+b+band(y,-.26,.02,.045)*.42;
vec3 studio=vec3(.09,.035,.064)+pearl*(.28+.27*sin(y*10.+.5))*(.6+.4*cos(x*7.))+a*vec3(.92,.8,.81)+b*vec3(1.,.96,1.)+pink*(band(y,-.77,.07,.1)+band(x,.89,.07,.08));
studio+=vec3(.9,.88,.91)*band(y,.31,.01,.02)+f*.68;
vec3 pigment=u*(.65+.20*n.y+.10*n.z+.12*sin(5.*x+2.*y)+.25*max(0.,dot(n,normalize(vec3(-.65,.45,1.)))))+vec3(.135,.035,.065)*max(0.,n.y);
vec3 coated=pigment+studio*vec3(.16,.123,.166)+pearl*(pow(min(1.24,max(0.,light)),3.)*.12+f*.52);
vec3 color=mix(studio*u*.78,coated,coat);
 if(glitter>.0){
 vec3 wine=vec3(.55,.04,.196);
 float soft=clamp((L.y+2.)*.247,0.,1.);
 color=mix(color*vec3(.73,.74,.77),color,soft);
 color=mix(color,wine,.12)+pearl*band(x,-.38,.009,.027)*.082+pearl*band(x,.12,.055,.16)*.053;
 color+=vec3(.07,.038,.035)*sin(L.x*3.+.87);
}
if(glitter>0.){
 vec2 coords=(L.xy+L.z*vec2(.32,.76))*148.;
 float fleck=hash(floor(coords)), fine=hash(floor(coords*2.));
 float glint=smoothstep(.87,1.,fleck)*(.105+.17*sin(56.*fine+r.x*14.+r.y*17.));
 color+=glitter*((fine-.5)*.13+glint);
}
if(gem>.5){
 float stripe=sin(31.*r.x+12.*r.z+11.*r.y);
 color=u*(.36+.46*stripe+.25*r.y)+studio*(.19+.44*u)+pow(max(stripe,0.),6.)*vec3(1.,.82,.94)*.6+f*.34;
}
gl_FragColor=vec4(color,1.);}`});
}
const chrome=alloy([1.04,.99,1.01]),blush=alloy([1.29,.77,.94]),candy=alloy([.808,.101,.315],1,.77),rose=alloy([.87,.195,.454],1,.53),jelly=alloy([.78,.013,.22],.76),black=alloy([.135,.055,.099]),steel=alloy([.52,.35,.43]),pinkJewel=alloy([1,.032,.35],0,0,1),stone=alloy([1,1,1],0,0,1),pearl=alloy([1,.48,.65],.8),ruby=alloy([1,.08,.4],.61);
const slot=new T.MeshBasicMaterial({color:0x170411});
function put(g,geo,m,x=0,y=0,z=0){let obj=new T.Mesh(geo,m);obj.position.set(x,y,z);g.add(obj);return obj}
function makeGeo(verts,indices,uvs){
 let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);if(uvs)geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.computeVertexNormals();return geo
}
// Lofted perimeter rings let the paint, polished chamfers and seals catch separate highlights.
function rounded(w,h,r,z=0,n=10){
 const pts=[];r=Math.min(r,w/2-.0001,h/2-.0001);
 for(let i=0;i<4;i++)for(let j=0;j<=n;j++){const a=(i+j/n)*PI/2;pts.push(new V((i===0||i===3?1:-1)*(w/2-r)+r*cos(a),(i<2?1:-1)*(h/2-r)+r*sin(a),z))}
 return pts
}
function slab(g,m,x,y,z,w,h,depth,r,bevel,bulge=0){
 const b=Math.min(bevel,depth*.497,w*.45,h*.45),verts=[],ii=[],rows=[];
 const sides=(bevel<.05||w<1)?3:5;
 for(let s of [-1,1])for(let j=0;j<=sides;j++){
  const a=(s<0?sides-j:j)*PI/(sides*2),k=b*(1-cos(a));rows.push([k,s*(depth/2-b+b*sin(a))])
 }
 const n=w<1?5:10,len=4*(n+1);
 rows.forEach(([k,d],j)=>{
  let pts=rounded(w-k*2,h-k*2,Math.max(.003,r-k),d,n);
  for(let a=0;a<len;a++){
   let i=j*len+a,u=j*len+(a+1)%len;
   verts.push(...pts[a].toArray());
   if(j)ii.push(i-len,u-len,i,i,u-len,u)
  }
 });
 const last=(rows.length-1)*len;
 for(let j=1;j<len-1;j++)ii.push(0,j+1,j,last,last+j,last+j+1);
 let geo=makeGeo(verts,ii);
 let norm=geo.attributes.normal;
 for(let i=0;i<norm.count;i++){
  if(i<len||i>=last)norm.setXYZ(i,0,0,i<len?-1:1);
  if(bulge)norm.setXYZ(i,norm.getX(i)+verts[3*i]*bulge/w,norm.getY(i)+verts[3*i+1]*bulge/h,norm.getZ(i))
 }
 return put(g,geo,m,x,y,z)
}
function sphere(g,m,x,y,z,r,sy=1,sz=1){let o=put(g,new T.SphereGeometry(r,r<.1?9:16,r<.1?6:12),m,x,y,z);o.scale.set(1,sy,sz);return o}
function ring(g,m,x,y,z,r,wire,seg=44){return put(g,new T.TorusGeometry(r,wire,r<.12?5:8,seg),m,x,y,z)}
function tube(g,m,pts,wire,loop=false,steps=36){const curve=new T.CatmullRomCurve3(pts.map(v=>Array.isArray(v)?new V(...v):v),loop);return put(g,new T.TubeGeometry(curve,steps,wire,6,loop),m)}
function rim(g,m,x,y,z,w,h,r,wire){
 const p=rounded(w,h,r,z,9),curve=new T.CurvePath;
 for(let j=0;j<p.length;j++)curve.add(new T.LineCurve3(p[j],p[(j+1)%p.length]));
 return put(g,new T.TubeGeometry(curve,Math.max(32,Math.ceil((w+h)*12)),wire,5,true),m,x,y)
}
function gem(g,m,x,y,z,r,segments=9){
 let verts=[],ii=[];
 for(let [s,h,off] of [[.18,-.48,0],[1,0,.5],[.62,.5,0],[.32,.64,.5]]){
  for(let i=0;i<segments;i++){
   let a=(i+off)*TAU/segments,k=verts.length/3,n=k-i+(i+1)%segments;
   verts.push(s*cos(a),s*sin(a),h);
   if(k>=segments)ii.push(k-segments,n-segments,k,k,n-segments,n)
  }
 }
 for(let i=1;i<segments-1;i++)ii.push(segments*3,segments*3+i,segments*3+i+1)
 let geo=makeGeo(verts,ii).toNonIndexed();geo.computeVertexNormals();let o=put(g,geo,m,x,y,z);o.scale.setScalar(r);o.rotation.z=(x+y)*24;return o
}
function lightMap(star){
 let s=surface(192,192),c=s.getContext('2d'),im=c.createImageData(192,192);
 for(let x=0;x<192;x++)for(let y=0;y<192;y++){
  let i=(y*192+x)*4,dx=(x-96)/96,dy=(y-96)/96,d=Math.hypot(dx,dy),u=Math.abs(dx*dy),fade=Math.max(0,1-d);
  let ray=star?Math.exp(-u*480)*fade**1.8+Math.exp(-u*1600)*fade:0;
  im.data[i]=255;im.data[i+1]=star?155+100*Math.min(1,ray):255;im.data[i+2]=star?190+65*Math.min(1,ray):255;im.data[i+3]=255*Math.min(1,ray+fade**(star?7:3.4))
 }
 c.putImageData(im,0,0);return new T.CanvasTexture(s)
}
const flashMap=lightMap(true),auraMap=lightMap(false);
function sprite(g,x,y,z,color,size,star=false,strength=.8){
 let o=new T.Sprite(new T.SpriteMaterial({map:star?flashMap:auraMap,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:strength,rotation:star?.68:0}));o.position.set(x,y,z);o.scale.setScalar(size);g.add(o);if(star)twinkles.push({o,size,seed:twinkles.length*4.314});return o
}
const tw=(g,x,y,z,s)=>sprite(g,x,y,z,0xffc7ec,s,true);
// Calibrated from hinge, screw, lens, screen corner and key coordinates.
// X,Y,Z rotations, hinge, pan X,Y, distance, focal length in pixels, X/Y trim.
const poses=[
 [-.285,-.143,-.209,PI,.108,2.286,13.37,2067,.988,1.001],
 [-.647,-.291,-.289,.421,.224,.0873,23.015,2431,.981,1.025],
 [-.736,.001,-.002,.402,-.074,-1.501,10.348,1948,1.037,.967]
];
// Each finish is calibrated once in its own local coordinates. The resulting
// vertices, UVs, camera relief and key travel stay on the same hinged rig.
function cameraRay(i){
 const p=poses[i],W=i===1?1672:1671;
 const inv=new T.Matrix4().compose(new V(p[4],p[5],0),new T.Quaternion().setFromEuler(new T.Euler(p[0],p[1],p[2],'ZXY')),new V(p[8],p[9],1)).multiply(new T.Matrix4().makeRotationX(i===2?p[3]:0)).invert();
 const start=new V(0,0,p[6]).applyMatrix4(inv);
 return (x,y,z)=>{
  const dir=new V((x-W*.5)/p[7],(470.5-y)/p[7],p[6]-1).applyMatrix4(inv).sub(start);
  return start.clone().addScaledVector(dir,(z-start.z)/dir.z)
 }
}
const rays=poses.map((_,i)=>cameraRay(i));
const maps=studio.sheets.map(im=>{const t=new T.Texture(im);t.anisotropy=Math.min(software?2:8,renderer.capabilities.getMaxAnisotropy());return t});
studio.preload.then(()=>maps.forEach(t=>t.needsUpdate=true));
const display=new T.CanvasTexture(lcd);display.anisotropy=software?1:4;
const texUniforms={app:{value:display},wall:{value:maps[1]},mode:{value:0},key:{value:-1},amount:{value:0}};
function enamel(i){
 return new T.ShaderMaterial({uniforms:{baseMap:{value:maps[i]},part:{value:i},...texUniforms},
 vertexShader:`attribute vec2 screen;attribute vec2 cap;varying vec2 glass,st;varying vec3 N,P;varying float pushed;
 uniform float key,amount;
 void main(){
  vec3 v=position; pushed=(abs(key-cap.x)<.1?cap.y:0.)*amount;
  v.z-=.044*pushed;
  vec4 p=modelViewMatrix*vec4(v,1.);
  N=normalMatrix*normal;P=p.xyz;st=uv;glass=screen;gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`varying vec2 glass,st;varying vec3 N,P;varying float pushed;
 uniform sampler2D baseMap,wall,app;uniform int part,mode;
 void main(){
  vec3 c=texture2D(baseMap,st).rgb;
  if(part==2 && mode!=2){
   vec2 d=abs(glass-.5)-vec2(.446,.45);
   if(length(max(d,0.))<.052){
    vec2 p=mix(mix(vec2(811.,76.),vec2(1042.,92.),glass.x),mix(vec2(756.,377.),vec2(992.,398.),glass.x),glass.y);
    vec2 uv=vec2(p.x/1672.,1.-p.y/941.);
    c=mode==1?texture2D(wall,uv).rgb:texture2D(app,vec2(glass.x,1.-glass.y)).rgb;
   }
  }
  vec3 n=normalize(N),eye=-normalize(P),r=reflect(-eye,n);
  float rim=pow(1.-abs(dot(n,eye)),3.);
  float sweep=r.x+.24*r.y;
  float shine=.125*exp(-pow(abs(sweep-.62)*18.,2.))+.045*exp(-pow(abs(sweep+.8)*8.,2.));
  float mask=smoothstep(.17,.80,c.r);
  c=c*(1.-.23*rim)+vec3(1.,.68,.86)*(shine*mask+.34*rim+.28*pushed);
  gl_FragColor=vec4(c,1.);
 }`})
}
// Four splines describe the rolled border on each side of the part.
// Use arc length along each rail to keep all transverse sections regular.
const outlines=[
 [
 [615,140,634,111,666,115,720,124,808,137,918,153,981,163,1014,168,1032,174,1045,194],
 [1045,194,1066,221,1054,260,1040,321,1006,460,968,617,941,727,936,748,928,761,914,775],
 [497,721,513,739,534,745,569,753,646,772,753,786,805,792,862,799,893,793,914,775],
 [615,140,598,158,592,191,582,234,553,362,512,531,486,629,474,676,478,700,497,721]
 ],[
 [704,487,708,478,716,478,743,481,822,487,909,495,971,501,983,502,988,504,991,510],
 [991,510,995,518,990,537,985,560,973,620,945,750,921,828,917,843,911,856,901,864],
 [607,849,617,862,639,869,666,874,719,883,803,890,844,885,871,882,890,876,901,864],
 [704,487,695,496,688,519,678,549,655,614,616,723,597,792,591,817,594,837,607,849]
 ],[
 [581,79,599,51,626,37,661,30,760,11,909,11,994,28,1039,36,1052,46,1066,77],
 [1066,77,1081,107,1089,165,1095,221,1107,342,1113,530,1096,631,1094,648,1091,657,1084,664],
 [556,665,562,675,575,677,590,677,719,680,920,679,1050,677,1066,677,1076,675,1084,664],
 [581,79,565,108,554,167,547,223,530,345,522,522,542,630,545,647,548,657,556,665]
 ]
];
function rail(a,n){
 const p=new T.Path();p.moveTo(a[0],a[1]);
 for(let j=2;j<a.length;j+=6)p.bezierCurveTo(...a.slice(j,j+6));
 return p.getSpacedPoints(n)
}
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
const bump=(x,y,w,h,s=.35)=>smooth((1-((x/w)**2+(y/h)**2))/s);
const box=(x,y,w,h,r,s)=>{
 let a=Math.abs(x)-w+r,b=Math.abs(y)-h+r;
 return smooth((r-Math.min(Math.max(a,b),0)-Math.hypot(Math.max(a,0),Math.max(b,0)))/s)
};
const stones=[[571,192],[567,237],[556,366],[554,411],[553,461],[1075,192],[1078,237],[1086,366],[1088,411],[1089,461],[626,80],[1027,80],[571,650],[1067,650]];
const caps=studio.liveKeys.slice(0,5).concat(studio.liveKeys.slice(9));
const pressureNames=caps.map(k=>k[0]);
function relief(i,x,y,cap){
 if(i===0){
  const dx=x-780,dy=y-374,across=dx+.239*dy,along=dy-.145*dx;
  const bezel=box(across,along,216,137,50,11),glass=box(across,along,189,111,32,7);
  let d=bezel*.057-glass*.012;
  if(bezel&&!glass){
   const a=Math.abs(across),b=Math.abs(along);
   if(b>110)d+=.025*bump((across+16+1440)%29-14.5,b-124,11,12,1);
   if(a>185)d+=.025*bump(a-203,(along+18+1200)%36-18,12,13,1)
  }
  d+=.081*bump(x-813,y-193,43,42,.36)+.032*bump(x-881,y-202,19,19,.65);
  d+=.044*bump(x-877,y-755,24,24,.65)+.023*bump(x-690,y-727,19,18,.77);
  if(y>505&&y<707){
   const u=x-712+.245*(y-615),v=y-615-.142*(x-712),a=Math.abs(u);
   d+=Math.max(.105*bump(u,v,18,45,.9),.068*bump(a-58,v+.55*a-1,60,33,.55),.062*bump(a-42,v-.87*a-4,37,28,.57))
  }
  return d
 }
 if(i===2){
  let d=box(x-821,y-380,239,266,48,14)*.02;
  for(let [a,b] of stones)if(Math.abs(x-a)<17&&Math.abs(y-b)<18)d+=.042*bump(x-a,y-b,16,16,1);
  return d
 }
 let h=0;
 for(let k=0;k<caps.length;k++){
  const [,cx,cy]=caps[k],dx=x-cx,dy=y-cy-.095*dx,rx=dx+.28*dy;
  if(Math.abs(dy)>62||Math.abs(rx)>76)continue;
  let q=k===4?bump(dx,dy,69,58,.34):k<4?box(rx,dy,35,18,12,8):box(rx,dy,47,23.5,15,9);
  if(q>cap[1]){
   cap[0]=k;cap[1]=q;h=.075*q;
   if(k===4)h+=.078*bump(rx,dy,37,33,.82)
  }
 }
 return h
}
function skin(g,i){
 const nx=[122,118,87][i],ny=[164,139,111][i];
 const [top,right,bottom,left]=outlines[i].map((a,k)=>rail(a,k%2?ny:nx));
 const pos=[],uv=[],ii=[],screens=[],caps=[];
 const at=(a,b)=>b*(nx+1)+a;
 for(let b=0;b<=ny;b++)for(let a=0;a<=nx;a++){
  const u=a/nx,v=b/ny;
  const coord=k=>(1-v)*(top[a][k]-(1-u)*top[0][k]-u*top[nx][k])+v*(bottom[a][k]-(1-u)*bottom[0][k]-u*bottom[nx][k])+left[b][k]*(1-u)+right[b][k]*u;
  const x=coord('x'),y=coord('y'),key=[-2,0];
  const z=(i===0?.482:-.091)+.022*(1-(2*u-1)**2)*(1-(2*v-1)**2)+relief(i,x,y,key);
  const point=rays[i](x,y,z);
  pos.push(point.x,point.y,point.z);uv.push(x/(i===1?1672:1671),1-y/941);
  const screen=i===2?studio.glassPoint(i,x,y):{x:0,y:0};screens.push(screen.x,screen.y);caps.push(...key);
  if(a&&b){
   let k=at(a,b);ii.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1)
  }
 }
 let geo=makeGeo(pos,ii,uv);
 geo.setAttribute('screen',new T.Float32BufferAttribute(screens,2));geo.setAttribute('cap',new T.Float32BufferAttribute(caps,2));
 const mesh=put(g,geo,enamel(i));mesh.userData.part=i;hits.push(mesh);
 // Return the photometrically fitted edge for lofting into the chassis.
 const edge=[];
 const take=(a,b)=>edge.push(new V().fromArray(pos,3*at(a,b)));
 for(let x=0;x<nx;x++)take(x,0);
 for(let y=0;y<ny;y++)take(nx,y);
 for(let x=nx;x>0;x--)take(x,ny);
 for(let y=ny;y>0;y--)take(0,y);
 return edge
}
// Sweep the same perimeter into a rolled lip, gasket, and two rose-metal
// side rails. Upper & lower shells share the same closed footprint.
const wine=alloy([.59,.22,.33]),pinkSteel=alloy([1.02,.61,.73]);
function edgework(g,edge,out,cy){
 const pool=[],ix=[],groups=[];
 const profile=out?
  [[0,0,.482,chrome],[.014,.001,.482,blush],[.022,.006,.475,steel],[.034,.01,.469,chrome],[.048,.023,.447,blush],[.052,.12,.422,wine],[.038,.33,.389,pinkSteel],[.018,.62,.35,blush],[.008,.9,.315,steel],[0,1,.295,black],[0,1,.268,wine]]:
  [[0,0,-.091,chrome],[.011,0,-.089,blush],[.023,.012,-.097,steel],[.032,.046,-.11,chrome],[.036,.12,-.137,pinkSteel],[.025,.34,-.165,blush],[.016,.64,-.193,steel],[.012,.85,-.21,candy],[.013,.96,-.247,wine],[0,1,-.268,steel]];
 const n=edge.length,roundedRay=(x,y)=>{
  let l=.72,r=1.5;
  for(let j=0;j<16;j++){
   const t=(l+r)*.5;
   if(Math.hypot(Math.max(0,Math.abs(x*t)-1.018),Math.max(0,Math.abs(y*t)-1.567))>.531)r=t;else l=t
  }
  return new V(x*l,y*l+cy,0)
 };
 let target=edge.map(p=>roundedRay(p.x,p.y-cy));
 const materials=[];
 profile.forEach(([offset,k,z,m],j)=>{
  let from=ix.length;
  edge.forEach((p,a)=>{
   let tangent=edge[(a+3)%n].clone().sub(edge[(a+n-3)%n]).normalize();
   let v=p.clone().lerp(target[a],k);
   pool.push(v.x-offset*tangent.y,v.y+offset*tangent.x,j?z:p.z);
   const b=j*n+a,c=j*n+(a+1)%n;
   if(j)ix.push(b-n,c-n,b,b,c-n,c)
  });
  if(j){groups.push([from,ix.length-from,materials.length]);materials.push(m)}
 });
 const geo=makeGeo(pool,ix);groups.forEach(g=>geo.addGroup(...g));
 put(g,geo,materials.map(m=>{const rail=m.clone();rail.side=T.DoubleSide;return rail}));
}
edgework(outer,skin(outer,0),true,-2.395);
edgework(face,skin(face,2),false,2.395);
edgework(pad,skin(pad,1),false,-2.395);
slab(rear,pinkSteel,0,2.395,.346,3.10,4.195,.17,.531,.064);
slab(rear,candy,0,2.395,.42,3.034,4.135,.17,.505,.084,.33);
rim(rear,blush,0,2.395,.494,2.914,4.022,.435,.016);
for(let [i,g,x,y,z,s] of [[0,outer,500,525,.532,1.39],[0,outer,570,262,.54,1.08],[0,outer,878,754,.56,.7],[0,outer,834,555,.583,.59],[0,outer,619,518,.568,.52],[1,pad,662,550,-.02,1.35],[1,pad,608,711,-.01,1.1],[1,pad,842,889,-.03,.89],[2,face,528,301,-.03,1.14],[2,face,1046,42,-.022,1.33]]){
 const p=rays[i](x,y,z);tw(g,p.x,p.y,p.z,s);sprite(g,p.x,p.y,p.z,0xff2170,s*1.36,false,.39)
}
const light=rays[0](878,754,.57);
sprite(outer,light.x,light.y,light.z,0xff0060,.95,false,.53);
// Turned metal. Sample the long strip-light reflections off the polished
// hinge in the macro view, rotating their reflection as the barrel turns.
const polished=new T.ShaderMaterial({uniforms:{studio:{value:maps[2]}},vertexShader:`
 varying vec3 N,P;varying vec3 axis;
 void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   N=normalMatrix*normal;P=p.xyz;axis=normalMatrix*vec3(0.,1.,0.);
   gl_Position=projectionMatrix*p;
 }`,fragmentShader:`
 uniform sampler2D studio;
 varying vec3 N,P,axis;
 void main(){
   vec3 n=normalize(N),v=-normalize(P),a=normalize(axis);
   vec3 vertical=normalize(cross(a,v));
   float h=dot(n,vertical);
   float t=mix(751.,751.-h*52.,.94);
   float f=abs(dot(v,n));
   vec3 tone=texture2D(studio,vec2((817.+P.x*64.)/1671.,1.-t/941.)).rgb;
   float edge=smoothstep(.86,.99,abs(dot(n,a)));
   vec3 enamel=mix(tone,vec3(.32,.17,.23),edge);
   gl_FragColor=vec4(enamel*(.85+.15*f)+vec3(.16,.12,.148)*pow(1.-f,4.),1.);
 }`});
function barrel(x,len,r){
 const rim=Math.min(.035,len*.19);
 const points=[];
 for(let s of [-1,1])for(let j=0;j<=6;j++){
  const a=(s<0?6-j:j)*PI/12;
  points.push(new T.Vector2(r-rim+rim*cos(a),s*(len*.5-rim+rim*sin(a))))
 }
 const o=put(base,new T.LatheGeometry(points,64),polished,x,0,-.017);o.rotation.z=PI/2;
 o.userData.machined=true
}
slab(base,pinkSteel,0,-.267,-.196,2.728,.30,.254,.11,.09);
slab(lid,pinkSteel,0,.291,-.202,2.72,.356,.233,.111,.097);
const axle=put(base,new T.CylinderGeometry(.252,.252,3.046,64),steel,0,0,-.017);axle.rotation.z=PI/2;
barrel(0,1.69,.28);
for(const s of [-1,1]){
 barrel(s*1.076,.434,.285);
 barrel(s*1.423,.221,.271);
 for(const x of [.85,1.304])ring(base,steel,x*s,0,-.017,.266,.009).rotation.y=PI/2;
 sphere(base,wine,s*1.504,0,-.017,.235,1,1).scale.x=.254;
 ring(base,pinkSteel,1.545*s,0,-.017,.158,.008).rotation.y=PI/2;
 sphere(base,steel,s*1.54,0,-.017,.083).scale.x=.35;
 slab(base,blush,s*1.574,-1.42,-.278,.067,.71,.121,.032,.023);
 slab(base,steel,s*1.576,-2.94,-.286,.065,.59,.14,.03,.019);
}
tw(base,-1.37,.06,.265,.98);tw(base,.96,-.072,.255,.63);
slab(base,slot,0,-4.498,-.27,.56,.052,.125,.02,.022);
slab(base,steel,0,-4.512,-.27,.39,.02,.03,.009,.008);
rim(rear,steel,0,2.27,.513,2.63,3.42,.25,.008);
for(let i=-2;i<=2;i++)slab(rear,slot,i*.14,3.55,.518,.076,.34,.012,.038,.004);
ring(rear,blush,0,2.12,.51,.51,.014);
// Four curved, solid wings. The same cut stones and silver tracery are
// inlaid on both sides of the charm, so it can twist with the lanyard.
const inlay=new T.MeshBasicMaterial({map:maps[0],side:T.DoubleSide});
inlay.onBeforeCompile=shader=>{
 // Reuse the cover atlas, which is uploaded with its original encoded RGB.
 shader.fragmentShader=shader.fragmentShader.replace('#include <colorspace_fragment>','').replace('#include <encodings_fragment>','')
};
function butterfly(g,x,y,z,size,pendant){
 const b=grp(g,x,y,z);b.scale.setScalar(size);
 const point=(x,y)=>new T.Vector2((x-1368)/103,(654-y)/103);
 const wings=[
 [1368,651,1342,624,1290,590,1246,609,1247,622,1264,635,1271,641,1292,675,1300,705,1368,655],
 [1364,654,1343,660,1305,684,1328,707,1337,718,1344,719,1345,736,1366,735,1382,685,1364,654],
 [1365,652,1364,605,1380,571,1422,560,1437,589,1425,604,1438,623,1448,646,1395,647,1365,652],
 [1366,651,1387,640,1442,639,1440,675,1441,684,1454,691,1451,704,1425,702,1388,712,1366,651]
 ];
 for(let [i,a] of wings.entries()){
  const path=new T.Shape();path.moveTo(...point(a[0],a[1]).toArray());
  for(let j=2;j<a.length;j+=6)path.bezierCurveTo(...point(a[j],a[j+1]).toArray(),...point(a[j+2],a[j+3]).toArray(),...point(a[j+4],a[j+5]).toArray());
  path.closePath();
  const geo=new T.ExtrudeGeometry(path,{depth:.049,bevelThickness:.008,bevelSize:.009,bevelSegments:2,curveSegments:11});
  const {position:P,uv}=geo.attributes;
  for(let j=0;j<P.count;j++){
   const px=P.getX(j),py=P.getY(j);
   uv.setXY(j,(1368+px*103)/1671,1-(654-py*103)/941);
   P.setZ(j,P.getZ(j)+.155*px*px+.058*py*py)
  }
  geo.computeVertexNormals();
  put(b,geo,[inlay,pinkSteel])
 }
 sphere(b,wine,0,0,.031,.085,1.52,.97);
 gem(b,pinkJewel,0,.021,.117,.082).scale.y=.124;
 tw(b,-1.12,.417,.268,1.11);tw(b,.534,.901,.212,1.36);
 if(pendant)ring(b,chrome,-.063,.152,.022,.071,.018);
 return b
}
const silk=new T.ShaderMaterial({uniforms:{image:{value:maps[0]}},vertexShader:`
 varying vec3 N;
 void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 uniform sampler2D image;varying vec3 N;
 void main(){
  vec3 n=normalize(N);
  vec2 uv=vec2((1200.+21.*n.x)/1671.,1.-(354.-21.*n.y)/941.);
  gl_FragColor=vec4(texture2D(image,uv).rgb,1.);
 }`});
// The charm bail rides on a chrome guide when the lid unfolds.
slab(lid,steel,1.552,1.86,-.26,.044,3.151,.079,.02,.018);
slab(lid,pinkSteel,1.568,1.86,-.25,.032,3.096,.034,.016,.014);
const chain=grp(lid,1.627,.48,-.239);
ring(chain,pinkSteel,0,0,0,.126,.027);
sphere(chain,blush,-.087,0,-.012,.048);
let links=[],stars=grp(chain),pendant=grp(chain);
const butterflyCharm=butterfly(pendant,.06,-.166,0,.512,true);
butterflyCharm.rotation.z=.014;
for(let k=0;k<2;k++){
 let arr=[];links.push(arr);
 for(let i=0;i<(k?10:26);i++){
  let piece=grp(chain);
  if(!k&&[8,13,19,23].includes(i)){
   let j=i===13||i===23;
   if(j){let o=gem(piece,pinkSteel,0,0,0,i===13?.135:.095);o.scale.y=i===13?.156:.095}
   else {sphere(piece,silk,0,0,0,.129)}
   for(let s of [-1,1])ring(piece,chrome,0,s*.112,0,.036,.015,12).rotation.x=PI/2;
  }else{
   let r=ring(piece,pinkSteel,0,0,0,.048,.012,16);r.scale.y=1.35;r.rotation.y=i%2?1.03:-.03
  }
  arr.push(piece)
 }
}
const starPoints=Array.from({length:10},(_,i)=>new V((i%2?.105:.236)*sin(i*PI/5),(i%2?.105:.236)*cos(i*PI/5)-.216,0));
tube(stars,chrome,starPoints,.017,true,42);
let starVerts=[0,-.216,.112],starI=[];
starPoints.forEach((p,i)=>{starVerts.push(...p.toArray());starI.push(0,1+(i+1)%10,i+1)});
let starGeo=makeGeo(starVerts,starI).toNonIndexed();starGeo.computeVertexNormals();put(stars,starGeo,chrome);
tw(stars,.18,-.144,.061,.54);tw(chain,0,0,0,.46);
// Bake static subassemblies by finish so the hinge and the keys can animate cheaply.
function weld(group){
 let map=new Map;group.updateWorldMatrix(true,true);
 const inv=group.matrixWorld.clone().invert();
 const visit=o=>{
  if(o!==group&&(o===chain||o===outer||o===rear||o===pad||o===face))return;
  if(o.isMesh&&o.material.isShaderMaterial&&!o.userData.machined&&!o.userData.action&&!o.renderOrder){
   if(!map.has(o.material))map.set(o.material,[]);
   map.get(o.material).push(o)
  }
  o.children.forEach(visit)
 };
 visit(group);
 for(let [m,all] of map){
  if(all.length<2)continue;
  const pp=[],nn=[],ii=[];
  for(let obj of all){
   let a=obj.geometry.clone().applyMatrix4(inv.clone().multiply(obj.matrixWorld)),p=a.attributes.position,n=a.attributes.normal,off=pp.length/3;
   for(let j=0;j<p.array.length;j++){pp.push(p.array[j]);nn.push(n.array[j])}
   for(let j=0;j<(a.index?a.index.count:p.count);j++)ii.push(off+(a.index?a.index.array[j]:j));
   obj.removeFromParent();obj.geometry.dispose();a.dispose()
  }
  let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(pp,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nn,3));geo.setIndex(ii);put(group,geo,m);
 }
}
for(let g of [base,lid,face,outer,rear,pad,pendant,stars])weld(g);
butterfly(rear,0,2.124,.534,.376,false).rotation.z=PI-.32;
tw(base,1.39,.118,.223,1.26);
for(let y of [-2.395,2.395])slab(y<0?base:lid,steel,0,y,-.268,3.10,4.195,.024,.53,.01);
let open=0,focus=0,angle=0,velocity=0,yaw=0,tilt=0,kick=0,w=0,h=0,keyTimer=0,needsFrame=true;
const mouse=new T.Vector2(),ray=new T.Raycaster();
function size(){
 w=innerWidth;h=innerHeight;cam.aspect=w/h;cam.updateProjectionMatrix();
 const dpr=Math.min(Math.max(software?1.10:1.65,devicePixelRatio),2.6,Math.sqrt((software?950000:3850000)/(w*h)));
 renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);needsFrame=true
}
size();window.addEventListener('resize',size);
function hit(x,y){
 if(!opened||studio.resting)return studio.hit(x,y);
 mouse.set(x/w*2-1,1-y/h*2);ray.setFromCamera(mouse,cam);
 const p=ray.intersectObjects(hits,false)[0];if(!p)return null;
 const i=p.object.userData.part,X=p.uv.x*(i===1?1672:1671),Y=(1-p.uv.y)*941;
 if(i===0)return {action:'flip'};
 if(i===1){
  const key=studio.liveKeys.find(([,a,b,rx,ry])=>Math.abs(X-a)<rx&&Math.abs(Y-b-.09*(X-a))<ry);
  if(key)return {action:key[0]}
 }else{
  const q=studio.glassPoint(i,X,Y);
  if(q.x>=0&&q.x<=1&&q.y>=0&&q.y<=1)return {action:'screen',x:q.x,y:q.y}
 }
 return null
}
function press(name){
 const i=pressureNames.indexOf(name);
 if(i<0)return;
 texUniforms.key.value=i;texUniforms.amount.value=1;keyTimer=performance.now()+129;needsFrame=true
}
function refresh(){display.needsUpdate=true;needsFrame=true}
function rotate(dx,dy){needsFrame=true;yaw+=dx*6/Math.min(w,h);tilt=clamp(tilt+dy*4/h,-1.15,1.15);kick=clamp(kick+dx*.013,-2.2,2.2);velocity=clamp(dx*.057,-1.9,1.9)}
function reset(){yaw=(yaw%TAU+3*PI)%TAU-PI;velocity=0;tilt=0}
// Keep the phase independent of manual yaw. Each revolution spends extra
// time near the front, speeding up smoothly through the narrow side views.
let wasOpen=false,wasShopping=true,held=false,phase=0,autoYaw=0,hold=0;
function advanceTurn(dt){
 const period=16,frontRate=.14;
 phase=(phase+dt)%period;
 autoYaw=frontRate*phase+(TAU-frontRate*period)*ease(clamp((phase-5)/6))
}
const wrapAngle=a=>Math.atan2(sin(a),cos(a));
const damp=(x,y,t)=>x+(y-x)*(1-Math.exp(-t)),ease=x=>x*x*(3-2*x);
function draw(t,dt,opened,reading,dragging){
 if(!studio.loaded)return;
 const changed=opened!==wasOpen||shopping!==wasShopping;
 if(changed||(dragging&&!held)){
  // Transfer the current pose, so the first drag starts exactly where the
  // automatic turn left off, even if the phone is facing away.
  yaw=wrapAngle(yaw+autoYaw);
  phase=autoYaw=0
 }
 held=dragging;wasShopping=shopping;
 if(changed||dragging||open!==Number(opened))hold=1.8;
 else hold=Math.max(0,hold-dt);
 if(opened!==wasOpen){kick=opened?1.08:-1.1;wasOpen=opened;reset()}
 const goal=Number(opened),near=Number(opened&&reading);
 if(tinyMotion){
  open=goal;focus=near
 }else{
  const delta=software&&dt>.105&&dt<.5?dt*1.49:dt;
  open=clamp(open+Math.sign(goal-open)*Math.min(delta*1.46,Math.abs(goal-open)));
  focus=clamp(focus+Math.sign(near-focus)*Math.min(delta*2.42,Math.abs(near-focus)))
 }
 if(!dragging){
  yaw+=velocity*dt;velocity*=Math.exp(-8*dt);yaw=(yaw%TAU+3*PI)%TAU-PI;
  yaw=damp(yaw,0,dt*5.8);tilt=damp(tilt,0,dt*5.8)
 }
 const j=tinyMotion?0:1,f=ease(open),z=ease(focus)*f;
 const spin=Math.hypot(yaw,tilt);
 const settled=spin<.001&&open===goal&&focus===near;
 const rotating=shopping&&turntable.enabled&&turntable.visible&&!held&&!hold&&settled;
 if(rotating)advanceTurn(dt);
 const index=f<.5?0:z<.5?1:2;
 studio.show(index,settled);
 if(texUniforms.amount.value>0&&performance.now()>=keyTimer){texUniforms.amount.value=0;needsFrame=true}
 if(settled&&!rotating&&!needsFrame&&!dragging&&Math.abs(angle)+Math.abs(kick)<(software?.052:.003))return;
 if(settled)yaw=tilt=velocity=0;
 needsFrame=!settled;
 const current=reading?2:1;
 texUniforms.mode.value=studio.defaultLCD(current)?current:0;
 const mix=(a,b,c)=>a*(1-f)+b*(f-z)+c*z;
 const field=key=>mix(...poses.map(p=>p[key]));
 // Pan the projection, so resizing the viewport leaves the focal point fixed.
 const rects=[0,1,2].map(studio.fit),val=fn=>mix(...rects.map(fn));
 const sceneScale=val(r=>r.scale),midX=val(r=>r.left+r.scale*r.W*.5),midY=val(r=>r.top+r.scale*470.5);
 cam.fov=Math.atan(h/(2*field(7)*sceneScale))*360/PI;
 cam.updateProjectionMatrix();
 cam.projectionMatrix.elements[8]=1-2*midX/w;
 cam.projectionMatrix.elements[9]=2*midY/h-1;
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 root.rotation.order='ZXY';
 const pitch=field(0)+.052*(1-f),heading=field(1)-.14*(1-f),roll=field(2)-.111*(1-f);
 const turn=wrapAngle(yaw+autoYaw);
 root.rotation.set(pitch+tilt,heading+turn,roll);
 lid.rotation.x=field(3);
 root.scale.set(field(8),field(9),1);
 const cy=field(5)-.42*Math.exp(-(((f-.679)/.167)**2)),cx=field(4);
 // Balance the handset and the pendant as it goes around to the other side.
 const pan=shopping?(.74-.18*f)*(1-cos(turn)):0;
 const aligned=new V(cx+pan,cy,0);
 // Orbit around the center of the folded shell instead of its hinge.
 let center=new V(0,-2.28*(1-f)+z*1.91,0);
 aligned.add(center.clone().applyEuler(new T.Euler(field(0),field(1),field(2),'ZXY'))).sub(center.applyEuler(root.rotation));
 root.position.copy(aligned);
 cam.position.z=field(6)+Math.min(Math.hypot(turn,tilt),1.4)*1.06+f*Math.min(Math.abs(tilt),.65)*4+sin(PI*f)*(3.55+3.35*Math.exp(-(((f-.714)/.19)**2)));
 chain.position.set(1.627,mix(.48,3.18,3.22),-.239);
 cam.updateMatrixWorld();world.updateMatrixWorld(true);
 // In the full-length view the top edge starts close to the viewport.
 // Allow extra headroom on a vertical drag, smoothly following both halves.
 if(f>0&&z<.999){
  let depth=cam.position.z;
  const top=Math.max(12,midY-(val(r=>r.top)+sceneScale*4));
  const bottom=Math.max(12,val(r=>r.top)+sceneScale*937-midY);
  for(const g of [face,pad])for(const x of [-1.22,1.22])for(const localZ of [-.43,-.06]){
   const p=new V(x,g===face?4.59:-4.48,localZ).applyMatrix4(g.matrixWorld);
   depth=Math.max(depth,p.z+field(7)*sceneScale*Math.abs(p.y)/(p.y>0?top:bottom))
  }
  cam.position.z+=(depth-cam.position.z)*(1-z)*f;
  cam.updateMatrixWorld()
 }

 let sub=Math.ceil(dt/.011);
 for(let i=0;i<sub;i++){
  const step=dt/sub;
  kick+=(-angle*34-kick*6.45)*step;angle+=kick*step
 }
 const inv=chain.getWorldQuaternion(new T.Quaternion()).invert();
 const stem=new V(1,0,0).applyQuaternion(inv.clone().invert());
 const side=Math.tanh(3.4*stem.x);
 const swing=mix(.539,.203,.35)*side+angle*j;
 for(let k=0;k<2;k++){
  let pos=new V;
  for(let i=0;i<links[k].length;i++){
   let o=links[k][i],u=i/links[k].length,a=swing*(k?.57:1)+.071*cos(PI*u)*side,dist=k?.095:[8,13,19,9,14,20].includes(i)?.153:.092;
   const tangent=new V(sin(a),-cos(a),.032+.25*stem.z+.075*sin(u*PI)*angle).normalize().applyQuaternion(inv);
   const len=k?mix(1.51,2.42,1.59):mix(1.13,1.567,1.117);
   pos.addScaledVector(tangent,dist*len);o.position.copy(pos);
   o.scale.set(1,!k&&[8,13,19,23].includes(i)?1:len,1);o.quaternion.setFromUnitVectors(new V(0,-1,0),tangent)
  }
  let item=k?stars:pendant;item.position.copy(pos);item.quaternion.copy(inv);item.rotateZ(swing*.35-.16);item.rotateY(angle*.65+sin(turn)*.7);
  item.scale.setScalar(mix(1.09,1.404,1.026))
 }
 for(let {o,seed,size} of twinkles){
  const glow=Math.pow(Math.max(0,cos(root.rotation.x*3+seed+root.rotation.y*3+lid.rotation.x)),6);
  o.material.opacity=.66+.31*glow;o.scale.setScalar(size*(.69+.46*glow));o.material.rotation=.69+.09*sin(turn+seed)
 }
 renderer.render(world,cam);
}
studio.useModel();
return {draw,hit,rotate,reset,refresh,press,software,get rotation(){return wrapAngle(yaw+autoYaw)},get busy(){return open!==Number(opened)||focus!==Number(opened&&readMode)},get zoom(){return focus},toss(){kick=2.1;yaw=.255;velocity=1.9}}
}
