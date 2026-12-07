// Festival life, drawn in metres with the figures facing local +Z.
const TAU = Math.PI * 2;

function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// A small indexed mesh builder keeps the fabric, jewellery and anatomy in
// one draw call per visitor. Coordinates here are in the skeleton's rest pose.
function meshBuilder(T, rigged = false) {
  const vertices = [], normals = [], colors = [], joints = [], indices = [];
  const transform = new T.Matrix4(), rotation = new T.Quaternion();
  const scale = new T.Vector3(), offset = new T.Vector3(), v = new T.Vector3();
  const normalMatrix = new T.Matrix3(), tint = new T.Color();
  function add(shape, color, pos, size, orient = [0, 0, 0], joint = 0) {
    rotation.setFromEuler(new T.Euler(...orient));
    transform.compose(offset.set(...pos), rotation, scale.set(...size));
    normalMatrix.getNormalMatrix(transform);
    const first = vertices.length / 3;
    tint.set(color);
    const p = shape.getAttribute('position'), n = shape.getAttribute('normal');
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(transform);
      vertices.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i).applyMatrix3(normalMatrix).normalize();
      normals.push(v.x, v.y, v.z);
      colors.push(tint.r, tint.g, tint.b);
      if (rigged) joints.push(joint, 0, 0, 0);
    }
    const idx = shape.index;
    for (let i = 0, end = idx ? idx.count : p.count; i < end; i++)
      indices.push(first + (idx ? idx.getX(i) : i));
  }
  function finish() {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    if (rigged) {
      geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(joints, 4));
      const weights = new Float32Array(joints.length);
      for (let i = 0; i < weights.length; i += 4) weights[i] = 1;
      geo.setAttribute('skinWeight', new T.BufferAttribute(weights, 4));
    }
    geo.computeBoundingSphere();
    return geo;
  }
  return {add, finish};
}

// A ring is [height, x radius, z radius, centre x, centre z].
function fabric(T, rings, folds = 0, n = 24) {
  const points = [], index = [];
  rings.forEach(([y, rx, rz, cx = 0, cz = 0], j) => {
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n, crease = 1 + folds * Math.cos(a * 8 + j * 0.12);
      points.push(cx + rx * Math.sin(a) * crease, y, cz + rz * Math.cos(a) * crease);
      if (j) {
        const b = (j - 1) * n + i, c = (j - 1) * n + (i + 1) % n;
        index.push(b, c, b + n, c, c + n, b + n);
      }
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

const joints = [
  [-1,0,0,0], [0,0,.96,0], [1,0,.55,0],
  [1,-.205,.445,0], [3,0,-.283,0], [1,.205,.445,0], [5,0,-.283,0],
  [0,-.099,.89,0], [7,0,-.435,0], [0,.099,.89,0], [9,0,-.435,0]
];
const looks = [
  // skin, main cloth, upper cloth, woven border, wrapped sari
  ['#8c5539','#e3cfad','#596959','#a9532b',false],
  ['#865237','#873d38','#c36a43','#e0ad5c',true],
  ['#875735','#ded2af','#b95d34','#a77b39',false],
  ['#75462e','#315e5b','#975240','#c69e5d',true],
  ['#a66c49','#d1ad78','#775844','#77462e',false],
  ['#865438','#bc7939','#73443f','#e1b979',true],
  ['#70432f','#e3d5ba','#5c6869','#a65b43',false],
  ['#a16a48','#694a65','#a27c4b','#d6ae68',true],
];

function personGeometry(T, look, index, shapes) {
  const [skin, lower, upper, trim, sari] = look;
  const b = meshBuilder(T, true), ball = shapes.ball;
  const ink = '#29201e', hair = index % 4 === 2 ? '#3b302a' : '#241f1b';
  function ell(color, x, y, z, sx, sy, sz, joint, rot = 0) {
    b.add(ball, color, [x,y,z], [sx,sy,sz], [0,0,rot], joint);
  }
  function cloth(color, rings, joint, folds = .015) {
    const geo = fabric(T, rings, folds);
    b.add(geo,color,[0,0,0],[1,1,1],undefined,joint);
    geo.dispose();
  }
  // Neck, tapered face, jaw, swept hair and the outlines of the eyes.
  ell(skin,0,1.502,.003,.066,.091,.064,1);
  ell(skin,0,1.627,.005,.103,.137,.099,2);
  ell(skin,0,1.585,.028,.082,.084,.073,2);
  ell(hair,0,1.683,-.012,.106,.090,.102,2);
  ell(hair,0,1.64,-.055,.093,.099,.065,2);
  ell(skin,0,1.617,.098,.025,.035,.024,2);
  ell('#815040',0,1.58,.093,.028,.005,.006,2);
  for (const s of [-1,1]) {
    ell(skin,s*.097,1.628,0,.021,.039,.023,2);
    ell(ink,s*.040,1.646,.093,.019,.004,.005,2);
    ell(hair,s*.041,1.659,.093,.023,.006,.004,2,-s*.09);
    if (sari) ell(trim,s*.101,1.591,.008,.012,.014,.009,2);
  }
  if (sari) {
    ell(hair,0,1.59,-.119,.076,.071,.056,2);
    for(let i=0;i<9;i++){
      const a=i*.45-1.8;
      ell('#e7daba',Math.sin(a)*.070,1.61+Math.cos(a)*.042,-.139,.014,.013,.012,2);
    }
    ell('#9b332a',0,1.665,.100,.009,.009,.003,2);
  } else if(index % 3) {
    ell(hair,0,1.599,.103,.040,.007,.005,2);
  }
  const shoulder = sari ? .186 : .210;
  cloth(upper,[[.905,.171,.118],[1.03,.158,.109],[1.19,.153,.109],[1.33,.187,.128],[1.41,shoulder,.114],[1.449,.133,.090],[1.46,.073,.065]],1);
  // Pallav / angavastram follows a shoulder down the front and back.
  if(sari) {
    ell(lower,-.048,1.273,.107,.074,.245,.027,1,.59);
    ell(trim,-.096,1.293,.125,.009,.221,.010,1,.59);
    ell(lower,.037,1.28,-.101,.085,.239,.026,1,-.53);
  } else {
    ell(lower,-.134,1.30,.085,.055,.19,.045,1,-.12);
    ell(trim,-.169,1.30,.112,.009,.178,.016,1,-.12);
    ell(lower,-.139,1.269,-.080,.059,.207,.035,1,-.12);
    ell(lower,-.146,1.446,0,.064,.025,.096,1);
  }
  for (const s of [-1,1]) {
    const arm = s < 0 ? 3 : 5, leg = s < 0 ? 7 : 9;
    ell(skin,s*.217,1.265,.003,.054,.163,.054,arm,-s*.05);
    ell(upper,s*.208,1.373,.002,.070,.086,.071,arm,-s*.05);
    ell(skin,s*.224,1.021,.010,.044,.140,.043,arm+1);
    ell(skin,s*.224,.887,.018,.041,.069,.029,arm+1);
    ell(skin,s*.198,.902,.042,.015,.046,.016,arm+1,s*.22);
    if (sari) ell(trim,s*.223,.936,.013,.043,.013,.043,arm+1);
    ell(skin,s*.100,.675,0,.080,.228,.083,leg);
    ell(skin,s*.100,.282,0,.055,.204,.060,leg+1);
    ell(skin,s*.102,.065,.040,.059,.063,.117,leg+1);
    if (!sari) {
      cloth(lower,[[.245,.066,.071,s*.102,.004],[.28,.091,.092,s*.102,0],
        [.51,.106,.107,s*.094,.004],[.76,.112,.125,s*.084,0],[.92,.110,.113,s*.084,0]],leg,.067);
      cloth(trim,[[.262,.081,.086,s*.102,0],[.278,.089,.092,s*.102,0]],leg,.052);
    }
  }
  if (sari) {
    cloth(lower,[[.115,.217,.150],[.155,.225,.150],[.47,.191,.139],[.78,.188,.132],[.92,.182,.133],[1.06,.155,.118]],0,.062);
    cloth(trim,[[.134,.224,.153],[.157,.227,.152]],0,.058);
    cloth(trim,[[.176,.224,.151],[.182,.222,.151]],0,.056);
    ell(lower,.045,.605,.12,.046,.45,.041,0,.07);
  } else {
    cloth(lower,[[.64,.175,.136],[.71,.193,.155],[.86,.193,.148],[1.014,.161,.119]],0,.05);
    cloth(trim,[[.964,.173,.133],[1.003,.167,.129]],0,.022);
  }
  return b.finish();
}

function makePerson(T, geometry, material, scale) {
  const root = new T.Group(), bones = [];
  const mesh = new T.SkinnedMesh(geometry,material);
  for (const [parent,x,y,z] of joints) {
    const bone = new T.Bone();
    bone.position.set(x,y,z);
    (parent < 0 ? mesh : bones[parent]).add(bone);
    bones.push(bone);
  }
  mesh.bind(new T.Skeleton(bones));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  root.add(mesh);
  root.scale.setScalar(scale);
  return {root,bones};
}

function pose({bones}, t, amount, phase) {
  const sin = Math.sin(t + phase), cos = Math.cos(t + phase);
  bones[0].position.y = (.008 + .017 * Math.abs(cos)) * amount;
  bones[1].rotation.set(.025*amount, -.072*sin*amount, .026*cos*amount);
  bones[2].rotation.y = .11*Math.sin(t*.21+phase);
  for (const [side,arm,leg] of [[-1,3,7],[1,5,9]]) {
    const swing = sin*side;
    bones[leg].rotation.x = -.42*swing*amount;
    bones[leg+1].rotation.x = Math.max(0,-swing)*.55*amount;
    bones[arm].rotation.set(.31*swing*amount,0,side*.045);
    bones[arm+1].rotation.x = -.12 - Math.max(0,-swing)*.18*amount;
  }
}

function festivalArt(T, group, shapes) {
  const b = meshBuilder(T), {ball,rod} = shapes;
  const brass = '#a78348', dark = '#6b4e32', gold = '#e6a53e';
  const cloths = ['#9e462d','#c48b3e','#88462f','#b35c34'];
  const flame = meshBuilder(T);
  const rodShape = (color,x,y,z,rx,h,rz=rx) =>
    b.add(rod,color,[x,y,z],[rx,h,rz]);
  const sphere = (color,x,y,z,rx,ry,rz) =>
    b.add(ball,color,[x,y,z],[rx,ry,rz]);
  function lamp(x,z,h) {
    rodShape(dark,x,.045,z,.255,.09);
    rodShape(brass,x,.107,z,.212,.048);
    sphere(brass,x,.173,z,.17,.08,.17);
    rodShape(brass,x,h*.51,z,.042,h-.24);
    for(const y of [.32,h*.50,h*.71,h-.12]) sphere(brass,x,y,z,.084,.060,.084);
    sphere(brass,x,h-.018,z,.210,.066,.210);
    rodShape(brass,x,h+.10,z,.034,.22);
    sphere(brass,x,h+.23,z,.057,.068,.057);
    for(let k=0;k<5;k++) {
      const a=k*TAU/5, xx=x+.186*Math.sin(a), zz=z+.186*Math.cos(a);
      sphere(dark,xx,h+.017,zz,.046,.020,.046);
      flame.add(ball,'#ffd083',[xx,h+.072,zz],[.022,.061,.022],[0,0,-.075]);
    }
  }
  for (const s of [-1,1]) {
    for(let i=0;i<7;i++) lamp(s*7.7,3+i*7.25,1.1+(i%2)*.15);
    for(let i=0;i<4;i++) lamp(s*16.5,-10-i*9,1.22);
  }
  const bannerPositions = [];
  for (const s of [-1,1]) {
    for (let i=0;i<5;i++) {
      const x=s*11.3,z=7+i*9.35,h=4.75+(i%2)*.2;
      rodShape(dark,x,h/2,z,.047,h);
      rodShape(brass,x,.26,z,.071,.49);
      sphere(gold,x,h+.072,z,.087,.124,.087);
      bannerPositions.push([x,z,h,cloths[(i+(s>0?1:0))%4],s]);
      if(i===4) continue;
      const nextH=4.75+((i+1)%2)*.2;
      for(let k=0;k<=43;k++) {
        const f=k/43, yy=h*(1-f)+nextH*f-.66*Math.sin(f*Math.PI)-.30;
        const zz=z+9.35*f;
        sphere(k%9<3?'#d7b95e':k%9<6?'#c87728':'#db9224',x,yy,zz,.074,.085,.126);
        if(k%5===2) {
          b.add(ball,'#596139',[x,yy-.16,zz],[.036,.18,.067],[.32,.1,s*.12]);
          b.add(ball,'#6d783f',[x,yy-.14,zz],[.036,.16,.057],[-.38,-.1,s*.18]);
        }
      }
    }
  }
  const decorMaterial = new T.MeshStandardMaterial({vertexColors:true,roughness:.71});
  const decorations = new T.Mesh(b.finish(),decorMaterial);
  decorations.castShadow = decorations.receiveShadow = true;
  group.add(decorations);
  group.add(new T.Mesh(flame.finish(),new T.MeshBasicMaterial({vertexColors:true})));

  // Two-tailed silk standards. Their top edges stay attached to the poles.
  const points=[],idx=[],rgb=[],free=[];
  function banner(x,z,h,col,s) {
    const n=12,m=8,color=new T.Color();
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const u=i/n,v=j/m, first=points.length/3;
      const bottom=.70+u*(.50-.74*Math.sin(Math.PI*u));
      points.push(x+s*.19*Math.sin(u*7+.4)*u,h-.12-v*bottom-.11*u,z+1.52*u);
      color.set(v<.12||v>.88||i===n?'#c7a069':col);
      rgb.push(color.r,color.g,color.b);
      free.push(u);
      if(i&&j) idx.push(first-1,first-n-2,first,first-n-2,first-n-1,first);
    }
  }
  bannerPositions.forEach(([x,z,h,col,s])=>banner(x,z,h,col,s));
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(idx); geo.computeVertexNormals();
  const flags=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));
  flags.castShadow=true;
  group.add(flags);
  const pos=geo.attributes.position;
  return t=>{
    for(let i=0;i<free.length;i++) {
      const u=free[i],p=i*3;
      pos.setX(i,points[p]+(.13*Math.sin(points[p+2]*2.4-t*2.4)+.06*Math.sin(u*11+t*2))*u);
    }
    pos.needsUpdate=true;
  };
}

// Rice-flour kolam with symmetric loops laid directly on the courtyard.
function kolam(T,group) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  ctx.translate(256,256);
  ctx.strokeStyle='rgba(240,221,187,.85)';
  ctx.lineWidth=2.4;
  for(let j=0;j<12;j++){
    ctx.save();ctx.rotate(j*TAU/12);
    for(const offset of [0,7]){
      ctx.beginPath();ctx.moveTo(0,34+offset);
      ctx.bezierCurveTo(-60,90,-24,161,0,181-offset);
      ctx.bezierCurveTo(24,161,60,90,0,34+offset);
      ctx.stroke();
    }
    ctx.beginPath();ctx.arc(0,201,4,0,TAU);ctx.fillStyle='#dcb087';ctx.fill();
    ctx.restore();
  }
  for(const radius of [23,28,192,197,214]){
    ctx.beginPath();ctx.arc(0,0,radius,0,TAU);ctx.stroke();
  }
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
  for(const [x,z,k] of [[0,39,5.2],[-11,10,3.5],[11,10,3.5]]) {
    const mesh=new T.Mesh(new T.PlaneGeometry(k,k),mat);
    mesh.rotation.x=-Math.PI/2;
    mesh.position.set(x,.038,z);
    group.add(mesh);
  }
}

function ambience() {
  let ctx,master,wind,voices,nextChime=0,nextBird=0;
  let enabled=false,festival=true;
  const random=seeded(397),vowels=[];
  function gain(value,target){
    const g=ctx.createGain();g.gain.value=value;g.connect(target);return g;
  }
  function filter(kind,frequency,Q,target) {
    const f=ctx.createBiquadFilter();
    f.type=kind;f.frequency.value=frequency;f.Q.value=Q;f.connect(target);return f;
  }
  function init(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    ctx=new Audio();master=gain(0,ctx.destination);
    wind=gain(.085,master);voices=gain(festival ? .31 : 0,master);
    const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
    const samples=noise.getChannelData(0);let lp=0;
    for(let i=0;i<samples.length;i++){
      lp=.954*lp+.046*(random()*2-1);samples[i]=lp*2;
    }
    const air=ctx.createBufferSource();air.buffer=noise;air.loop=true;
    air.connect(filter('lowpass',1350,.48,wind));air.start();
    for(let i=0;i<5;i++){
      const level=gain(0,voices),src=ctx.createOscillator();
      src.type='sawtooth';src.frequency.value=88+random()*84;
      const f1=filter('bandpass',460,1.9,level),f2=filter('bandpass',1110,3.1,level);
      src.connect(f1);src.connect(f2);src.start();
      vowels.push({src,f1,f2,level,next:ctx.currentTime+random()*2});
    }
    nextChime=ctx.currentTime+3;nextBird=ctx.currentTime+4;
  }
  function setFestival(on){
    festival=on;
    if(ctx)voices.gain.setTargetAtTime(on ? .31 : 0,ctx.currentTime,.28);
  }
  function setAudio(on){
    enabled=on;
    if(on&&!ctx){try{init();}catch{return;}}
    if(!ctx)return;
    if(on&&ctx.state==='suspended')ctx.resume().catch(()=>{});
    master.gain.setTargetAtTime(on ? .52 : 0,ctx.currentTime,.10);
  }
  function ping(t,f,length,volume,endFrequency=0) {
    const osc=ctx.createOscillator(),env=gain(.00001,master);
    osc.frequency.setValueAtTime(f,t);
    if(endFrequency)osc.frequency.exponentialRampToValueAtTime(endFrequency,t+length*.8);
    env.gain.setValueAtTime(.00001,t);env.gain.exponentialRampToValueAtTime(volume,t+.018);
    env.gain.exponentialRampToValueAtTime(.00001,t+length);
    osc.connect(env);osc.start(t);osc.stop(t+length+.03);
    osc.onended=()=>{osc.disconnect();env.disconnect();};
  }
  function update() {
    if(!enabled||!ctx||ctx.state!=='running')return;
    const t=ctx.currentTime;
    if(festival){
      for(const v of vowels)if(t>=v.next){
        const d=.095+random()*.18;
        v.src.frequency.setTargetAtTime(88+random()*95,t,.032);
        v.f1.frequency.setTargetAtTime(300+random()*450,t,.026);
        v.f2.frequency.setTargetAtTime(800+random()*1000,t,.03);
        v.level.gain.cancelScheduledValues(t);
        v.level.gain.setValueAtTime(.0001,t);
        v.level.gain.linearRampToValueAtTime(.011+random()*.017,t+d*.24);
        v.level.gain.exponentialRampToValueAtTime(.0001,t+d);
        v.next=t+d+.025+(random()<.25?random()*.8:0);
      }
      if(t>=nextChime) {
        for(const [r,vol,len] of [[1,.055,2.8],[2.42,.021,1.9],[3.15,.011,1.2],[4.16,.007,.75]])
          ping(t,326*r,len,vol);
        nextChime=t+22+random()*23;
      }
    }
    if(t>=nextBird) {
      const f=1600+random()*600;
      ping(t,f,.17,.018,f*1.27);ping(t+.21,f*1.19,.13,.012,f*.94);
      nextBird=t+9+random()*16;
    }
  }
  return {setFestival,setAudio,update};
}

export function buildLife(THREE, scene) {
  const T=THREE, festivalGroup=new T.Group();
  scene.add(festivalGroup);
  const rnd=seeded(6171);
  const shapes={ball:new T.SphereGeometry(1,8,5),rod:new T.CylinderGeometry(1,1,1,10)};
  const portraitShapes={ball:new T.SphereGeometry(1,14,10)};
  const personMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.92});
  const models=looks.map((look,i)=>personGeometry(T,look,i,i===0 ? portraitShapes : shapes));
  portraitShapes.ball.dispose();
  const player=makePerson(T,models[0],personMaterial,1);
  player.root.name='Visitor';
  scene.add(player.root);
  const crowd=[];
  function visitor(x,z,angle,route=null){
    const look=1+Math.floor(rnd()*(models.length-1));
    const person=makePerson(T,models[look],personMaterial,.92+rnd()*.12);
    person.root.position.set(x,0,z);person.root.rotation.y=angle;
    festivalGroup.add(person.root);
    crowd.push({...person,x,z,angle,route,phase:rnd()*TAU,speed:.48+rnd()*.22});
  }
  // Listeners face a companion, with enough space between groups to pass.
  for(const [x,z,a] of [[-6,38,.9],[9,30,-.7],[-10,14,2.3],[15,4,-1.3],[-19,-13,1.7],[18,-35,2.2],[22,33,.4],[-24,40,.5]]){
    visitor(x,z,a);
    visitor(x+Math.sin(a)*1.1,z+Math.cos(a)*1.1,a+Math.PI);
  }
  for(const [x,z,dx,dz] of [[-4,39,.8,7],[5.1,36,.5,6],[14,19,.4,10],[-17,0,0,12],[22,-18,.8,13],[-21,-39,5,0],[6,-48,10,.5],[-30,22,0,10]]) {
    visitor(x,z,0,[dx,dz]);
  }
  const flags=festivalArt(T,festivalGroup,shapes);
  kolam(T,festivalGroup);
  shapes.ball.dispose();shapes.rod.dispose();
  const audio=ambience();
  let festival=true,walk=0,playerStep=0,lastFlags=-1;
  return {
    avatar:player.root,
    setFestival(on){
      festival=Boolean(on);festivalGroup.visible=festival;audio.setFestival(festival);
    },
    setAudio(on){audio.setAudio(Boolean(on));},
    update(elapsed,delta,playerIsWalking){
      walk+=(Number(Boolean(playerIsWalking))-walk)*(1-Math.exp(-delta*14));
      playerStep+=delta*(7.3*walk+.65*(1-walk));
      pose(player,playerStep,walk,0);
      if(festival) {
        if(elapsed-lastFlags>.05){flags(elapsed);lastFlags=elapsed;}
        for(const c of crowd) {
          if(!c.route){pose(c,elapsed*.9,0,c.phase);continue;}
          const [dx,dz]=c.route,len=Math.hypot(dx,dz);
          const u=elapsed*c.speed/len+c.phase;
          c.root.position.set(c.x+dx*Math.sin(u),0,c.z+dz*Math.sin(u));
          const turn=(1-Math.tanh(5*Math.cos(u)))*Math.PI/2;
          c.root.rotation.y=Math.atan2(dx,dz)+turn;
          pose(c,elapsed*4.8,Math.abs(Math.cos(u))*.72,c.phase);
        }
      }
      audio.update();
    }
  };
}
