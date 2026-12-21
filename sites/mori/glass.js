// A single reusable WebGL view. Model units correspond to the source photo's
// pixels. The label follows the curved wall, independent of the ice surface.
const glassView = (() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  let renderer, camera, world, model, wall, cap, surfaceMesh, holder, still, frame;
  let base = 0, yaw = 0, pitch = 0, drag, speed = 0, last = 0, failed = false;
  const cache = new Map();
  const observer = new ResizeObserver(resize);

  function create() {
    const T = window.THREE;
    const canvas=document.createElement('canvas');
    const opts={alpha:true,antialias:true,powerPreference:'low-power'};
    const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
    if(!context) throw new Error('WebGL unavailable');
    renderer = new T.WebGLRenderer({canvas,context,...opts});
    renderer.setClearColor(0,0);
    renderer.domElement.setAttribute('aria-hidden','true');
    renderer.domElement.addEventListener('webglcontextlost', fallback);
    const w = 216, h = 345;
    camera = new T.OrthographicCamera(-w,w,h,-h,1,3000);
    camera.position.z = 1500;
    world = new T.Scene();
    model = new T.Group();
    world.add(model);

    // Tapered, gently rounded glass with a bevel at the foot. The side UVs
    // undo the projected curvature of a front photograph. The rear samples
    // the unprinted portion of the same drink.
    const rows = [[46,174],[51,174],[56,172],[88,170],[145,164],[220,156],[315,146],[408,136],[497,126],[530,122],[537,119],[543,111]];
    const segments = 160, vertices = [], uv = [], triangles = [], projection = [];
    rows.forEach(([y,r],j) => {
      for (let i=0; i<=segments; i++) {
        const angle = i/segments*tau-Math.PI;
        const sin = Math.sin(angle), cos = Math.cos(angle);
        const x = sin*r, z = cos*r;
        // Project the same drink along two perpendicular axes. Each tangent
        // blends into the next view before a texel can stretch across a side.
        vertices.push(x,(289-y)/.975,z);
        uv.push((180+x)/360,1-(y+Math.abs(z)*.223)/575);
        projection.push((180+z)/360,1-(y+Math.abs(x)*.223)/575,cos);
        if (j && i) {
          const k=j*(segments+1)+i, a=k-segments-1;
          triangles.push(a-1,k-1,a,k-1,k,a);
        }
      }
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('projectionData',new T.Float32BufferAttribute(projection,3));
    geo.setIndex(triangles);
    geo.computeVertexNormals();
    wall = new T.ShaderMaterial({
      uniforms:{drink:{value:null}},
      vertexShader:`
        attribute vec3 projectionData;
        varying vec3 proj;
        varying vec2 coords;
        varying vec3 viewNormal;
        void main(){
          coords=uv;
          proj=projectionData;
          viewNormal=normalMatrix*normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform sampler2D drink;
        varying vec2 coords;
        varying vec3 viewNormal;
        varying vec3 proj;
        vec3 plain(vec2 st) {
          vec3 original=texture2D(drink,st).rgb;
          float band=smoothstep(.415,.45,st.y)*(1.-smoothstep(.71,.76,st.y));
          float label=1.-smoothstep(.223,.265,abs(st.x-.5));
          // Two unprinted strips meet beneath the logo. Sampling across
          // both sides preserves the matcha grain and the milk marbling.
          float x=st.x-.5;
          float ripple=.017*sin(46.*st.y+6.*x)+.014*sin(18.*st.y-17.*x);
          vec2 left=vec2(.22+x*.43+ripple,st.y+.019*sin(x*24.));
          vec2 right=vec2(.78+x*.43+ripple,st.y+.018*cos(x*17.));
          vec3 hidden=mix(texture2D(drink,left).rgb,texture2D(drink,right).rgb,smoothstep(-.09,.08,x+ripple));
          return mix(original,hidden,label*band);
        }
        void main(){
          vec2 st=coords;
          vec3 c=texture2D(drink,st).rgb;
          if(proj.z<0.) c=plain(st);
          c=mix(plain(proj.xy),c,smoothstep(.54,.815,abs(proj.z)));
          vec3 n=normalize(viewNormal);
          float edge=pow(1.-max(n.z,0.),3.);
          float light=exp(-pow(abs(n.x+.83)*23.,2.))*.14+exp(-pow(abs(n.x-.93)*29.,2.))*.34;
          c=c*(.98-.055*n.x)+vec3(1.,.945,.72)*(light+edge*.28);
          gl_FragColor=vec4(c,1.);
        }`
    });
    model.add(new T.Mesh(geo,wall));

    const surface = new T.CircleGeometry(174,segments);
    surface.rotateX(-Math.PI/2);
    for(let i=0;i<surface.attributes.position.count;i++) {
      const x=surface.attributes.position.getX(i),z=surface.attributes.position.getZ(i);
      surface.attributes.uv.setXY(i,(180+x)/360,1-(46+z*.223)/575);
    }
    cap=new T.MeshBasicMaterial({toneMapped:false});
    const top=surfaceMesh=new T.Mesh(surface,cap);
    top.position.y=(289-46)/.975;
    model.add(top);
    // Hand-blown lip, foot and tiny highlights in the condensation.
    const gleam=new T.MeshBasicMaterial({color:0xfff4cb,transparent:true,opacity:.52});
    for(const [radius,y,tube] of [[174,46,1.2],[171,49,.8],[120,537,1.2],[123,517,.8]]){
      const ring=new T.Mesh(new T.TorusGeometry(radius,tube,6,128),gleam);
      ring.rotation.x=Math.PI/2;
      ring.position.y=(289-y)/.975;
      model.add(ring);
    }
    const drops=new T.InstancedMesh(new T.SphereGeometry(1,6,5),gleam,96);
    const dot=new T.Object3D();
    for (let i=0;i<drops.count;i++){
      const a=i*2.39996, y=81+((i*97)%417), r=179-.107*y;
      const s=.6+1.35*Math.pow(Math.sin(i*22),4);
      dot.position.set(r*Math.sin(a),(289-y)/.975,r*Math.cos(a));
      dot.scale.set(s*.7,s*1.28,s*.7);
      dot.updateMatrix();
      drops.setMatrixAt(i,dot.matrix);
    }
    model.add(drops);
  }

  function fallback() {
    failed = true;
    if (renderer) renderer.domElement.remove();
    if (holder) holder.classList.remove('rendered');
    document.body.classList.add('noGL');
  }
  function resize(){
    if(!holder || !renderer || failed) return;
    const width = Math.min(880, Math.round(holder.offsetWidth*1.2*Math.min(devicePixelRatio,2)));
    if (!width) return;
    renderer.setSize(width,Math.round(width*575/360),false);
    request();
  }
  function request(){
    if(!frame) frame=requestAnimationFrame(draw);
  }
  function draw(t) {
    frame=0;
    if(!holder) return;
    const dt=Math.min(38,t-last||16);
    last=t;
    if(!drag && !motion.matches){
      yaw+=speed*dt;
      speed*=Math.exp(-dt/225);
      pitch*=Math.exp(-dt/130);
      if(Math.abs(speed)>.00002 || Math.abs(pitch)>.001) request();
    }
    const rotation=yaw+base;
    if(failed){
      still.style.transform='perspective(600px) rotateY('+Math.sin(rotation)*30+'deg) rotateX('+pitch+'rad)';
    }else if(wall.uniforms.drink.value){
      model.rotation.set(.225+pitch,rotation,0,'XYZ');
      // The ice floats freely, so turning the glass barely carries it along.
      surfaceMesh.rotation.y=-rotation+Math.sin(rotation)*.095;
      renderer.render(world,camera);
      holder.classList.add('rendered');
    }
  }
  function detach() {
    observer.disconnect();
    if (!holder) return;
    holder.classList.remove('rendered');
    for(const e of ['onpointerdown','onpointermove','onpointerup','onpointercancel','onkeydown']) holder[e]=null;
    holder.removeAttribute('tabindex');
    renderer?.domElement.remove();
    if(still) still.style.transform='';
    holder=drag=null;
  }
  function attach(target){
    if(holder===target && still.src===target.querySelector('img').src) return;
    detach();
    holder=target;
    still=holder.querySelector('img');
    base=speed=pitch=yaw=0;
    try{
      if(!renderer && !failed) create();
      if(!failed){
        const source=still.src;
        if(!cache.has(source)){
          const texture=new THREE.Texture(still.cloneNode());
          texture.image.onload=()=>{texture.needsUpdate=true;request()};
          if(texture.image.complete) texture.needsUpdate=true;
          texture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
          cache.set(source,texture);
        }
        const texture=cache.get(source);
        wall.uniforms.drink.value=texture;
        // The wall shader reads the sRGB photographic samples directly.
        cap.map=texture;
        cap.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <colorspace_fragment>','')};
        cap.needsUpdate=true;
        holder.append(renderer.domElement);
        observer.observe(holder);
        resize();
      }
    }catch(error){fallback()}
    holder.tabIndex=0;
    holder.setAttribute('role','group');
    holder.setAttribute('aria-label',still.alt+'. Drag or use left and right arrows to turn. Home resets.');
    holder.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0)return;
      holder.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,t:e.timeStamp,start:e.clientX};
      speed=0;
    };
    holder.onpointermove=e=>{
      if(!drag || !e.isPrimary)return;
      const delta=(e.clientX-drag.x)*4.2/holder.offsetWidth;
      speed=Math.max(-.014,Math.min(.014,delta/Math.max(e.timeStamp-drag.t,10)));
      yaw+=delta;
      pitch=Math.max(-.116,Math.min(.19,(e.clientY-drag.y)*.002));
      drag.x=e.clientX;drag.t=e.timeStamp;
      request();
    };
    holder.onpointerup=holder.onpointercancel=e=>{
      if(!drag)return;
      if(Math.abs(e.clientX-drag.start)<4 && e.type==='pointerup'){
        if(motion.matches)yaw+=Math.PI/2; else speed=.011;
      }else if(e.timeStamp-drag.t>85) speed=0;
      drag=null;
      if(motion.matches)pitch=0;
      request();
    };
    holder.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
      e.preventDefault();speed=0;
      yaw=e.key==='Home'?0:yaw+(e.key==='ArrowLeft'?-.45:.45);
      request();
    };
    request();
  }
  return {attach,detach,turn(angle){if(base!==angle){base=angle;request()}}};
})();
