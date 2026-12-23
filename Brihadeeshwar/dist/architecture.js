import {buildPavilion} from './nandi.js';
import { stoneMaterial, reliefPanels, masonry } from './surfaces.js';

// The courtyard's eastern approach is +Z. All dimensions are in metres.
// Original sculptural interpretation, with separate batches for masonry and cut stone.
export function buildArchitecture(THREE, scene) {
  const root = new THREE.Group();
  root.name = 'Brihadeeshwar temple complex';
  scene.add(root);
  const obstacles = [];
  const pi = Math.PI;
  const block = (x, z, w, d) => obstacles.push({minX:x-w/2, maxX:x+w/2, minZ:z-d/2, maxZ:z+d/2});
  let seed = 71421;
  const random = () => { seed = (Math.imul(seed,1664525) + 1013904223) >>> 0; return seed/4294967296; };
  const materials = {
    wall: stoneMaterial(THREE, 'stone_floor', .72),
    trim: stoneMaterial(THREE, 'rock_boulder_dry', .38),
    metal: new THREE.MeshStandardMaterial({roughness:.37,metalness:.61}),
  };
  const relief = reliefPanels(THREE);
  materials.carving = relief.material;
  const frieze = new THREE.TextureLoader().load(new URL('./textures/frieze.jpg',import.meta.url).href);
  frieze.colorSpace = THREE.SRGBColorSpace;
  frieze.anisotropy = 8;
  materials.frieze = new THREE.MeshStandardMaterial({
    map:frieze, bumpMap:frieze, bumpScale:.016, roughness:.93
  });
  const sandstone='#b49e83', light='#c4ae91', ledge='#baa389', shadow='#826e58', ochre='#b09273', pale='#d0bc9d';
  const brass='#bc9250';
  const lathe=(points,sides)=>new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),sides);
  function frustum(top) {
    const points=[],indices=[],uv=[];
    const lower=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
    const addFace=(a,b,c,d)=>{let i=points.length/3;points.push(...a,...b,...c,...d);uv.push(0,0,1,0,1,1,0,1);indices.push(i,i+1,i+2,i,i+2,i+3);};
    for(let i=0;i<4;i++) {
      const a=lower[i],b=lower[(i+1)%4];
      addFace([b[0],-.5,b[1]],[a[0],-.5,a[1]],[a[0]*top,.5,a[1]*top],[b[0]*top,.5,b[1]*top]);
    }
    addFace([-.5*top,.5,-.5*top],[-.5*top,.5,.5*top],[.5*top,.5,.5*top],[.5*top,.5,-.5*top]);
    addFace([-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));g.setIndex(indices);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
  }
  // Rounded barrel roof profile for salas and the crown of the gopuram.
  function barrel() {
    const profile=new THREE.Shape();profile.moveTo(-.5,0);profile.bezierCurveTo(-.47,.30,-.35,.5,0,.5);
    profile.bezierCurveTo(.35,.5,.47,.30,.5,0);profile.closePath();
    const g=new THREE.ExtrudeGeometry(profile,{depth:1,bevelEnabled:false,curveSegments:4});
    g.translate(0,-.25,-.5);g.rotateY(pi/2);return g;
  }
  function archGeometry() {
    const shape=new THREE.Shape();shape.absarc(0,0,.5,0,pi,false);
    shape.lineTo(-.435,0);shape.absarc(0,0,.435,pi,0,true);shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:.25,bevelEnabled:false,curveSegments:6});
    g.translate(0,0,-.125); return g;
  }
  const geometries={
    ...relief.geometries,
    box:new THREE.BoxGeometry(1,1,1), round:new THREE.SphereGeometry(.5,16,10),
    small:new THREE.SphereGeometry(.5,6,4), shaft:new THREE.CylinderGeometry(.5,.5,1,8),
    taper:new THREE.CylinderGeometry(.34,.5,1,8), slope:frustum(.82), pyramid:frustum(.4),
    barrel:barrel(), arch:archGeometry(),
    capital:lathe([[.34,-.5],[.30,-.26],[.47,.13],[.48,.27],[.40,.34],[.5,.45],[.5,.5]],8),
    dome:lathe([[0,-.5],[.45,-.5],[.51,-.43],[.52,-.32],[.48,-.25],[.54,-.18],[.55,-.08],[.5,.10],[.39,.27],[.26,.37],[.14,.41],[.11,.5],[0,.5]],8),
    pot:lathe([[.35,-.5],[.24,-.29],[.5,.05],[.43,.21],[.2,.33],[.23,.41],[.02,.5]],8)
  };
  const strips = { arches:[.603,.996], lions:[.25,.595], lotus:[.005,.245] };
  for (const [name, [bottom,top]] of Object.entries(strips)) {
    const strip = new THREE.PlaneGeometry(1,1);
    const uv = strip.attributes.uv;
    for (let i=0;i<uv.count;i++) {
      uv.setXY(i,.005+uv.getX(i)*.949,THREE.MathUtils.lerp(bottom,top,uv.getY(i)));
    }
    geometries[name]=strip;
  }
  const batches=new Map(), dummy=new THREE.Object3D(), color=new THREE.Color();
  function put(form,x,y,z,w,h,d,shade=light,mat='trim',ry=0,rz=0,rx=0) {
    const key=form+' '+mat;
    if(!batches.has(key)) batches.set(key,{form,mat,matrices:[],colors:[]});
    dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix();
    const batch=batches.get(key);batch.matrices.push(dummy.matrix.clone());
    const gain = mat === 'wall' ? 2.15 : mat === 'trim' ? 1.45 : 1;
    batch.colors.push(color.set(shade).clone().multiplyScalar(gain*(.91+random()*.18)));
  }
  function face(cx,cz,yaw,r) {
    const s=Math.sin(yaw),c=Math.cos(yaw);
    return (form,u,y,v,w,h,d,col,mat,rot=0,rz=0,rx=0)=>put(form,cx+c*u+s*(r+v),y,cz-s*u+c*(r+v),w,h,d,col,mat,yaw+rot,rz,rx);
  }
  function courses(x,z,y,w,d,levels) {
    for(const [height,extra,col,form='box',mat='trim'] of levels) {
      put(form,x,y+height/2,z,w+extra,height,d+extra,col,mat);y+=height;
    }
    return y;
  }
  function friezeCourse(x,z,y,width,depth,height,pattern) {
    // Fit a whole number of relief sections to each face, including the corners.
    for (let side=0;side<4;side++) {
      const span = side%2 ? depth : width;
      const distance = (side%2 ? width : depth)/2;
      const place = face(x,z,side*pi/2,distance+.012);
      const count = Math.max(1,Math.round(span/(height*(pattern==='lotus'?11:7.6))));
      const section = span/count;
      for(let i=0;i<count;i++) {
        place(pattern,(i+.5)*section-span/2,y,0,section,height,1,'#e1cfb7','frieze');
      }
    }
  }
  function plinth(x,z,y,w,d,h=1) {
    friezeCourse(x,z,y+.37*h,w+1.15,d+1.15,.335*h,'lions');
    friezeCourse(x,z,y+1.70*h,w+1.06,d+1.06,.23*h,'lotus');
    return courses(x,z,y,w,d,[[.20*h,1.0,shadow],[.34*h,1.15,ledge],[.18*h,.65,pale],
      [.61*h,.36,sandstone,'box','wall'],[.26*h,.74,light,'slope'],[.23*h,1.06,ledge],[.14*h,.60,shadow],[.24*h,.8,light]]);
  }
  let guardian = 0;
  function figure(f,u,y,a) {
    const height = 2.46*a;
    const width = .98*a;
    const center = y+height/2;
    f('box',u,center,.025*a,width+.12*a,height+.1*a,.15*a,shadow);
    const carving = a < .8 ? 'miniature' : 'guardian';
    f(carving+guardian,u,center,.105*a,width,height,a,'#fff1dc','carving');
    guardian = (guardian+1)%4;
    for(const side of [-1,1]){
      const post=u+side*.56*a;
      f('shaft',post,center,.115*a,.135*a,height,.15*a,ledge);
      f('capital',post,y+height-.12*a,.12*a,.24*a,.24*a,.25*a,light);
    }
    f('box',u,y,.11*a,1.39*a,.14*a,.44*a,ledge);
    f('box',u,y+height,.12*a,1.42*a,.11*a,.43*a,light);
    f('slope',u,y+height+.115*a,.11*a,1.55*a,.14*a,.49*a,ledge);
  }
  function kudu(f,x,y,w) {
    f('small',x,y+.13*w,0,w*.69,w*.60,.17*w,shadow);
    f('arch',x,y+.06*w,.09*w,w,w,w,light);
    f('arch',x,y+.06*w,.14*w,.77*w,.77*w,.68*w,pale);
    for (let i=1;i<=5;i++) {
      const angle = i*pi/6;
      f('small',x+.47*w*Math.cos(angle),y+w*(.06+.47*Math.sin(angle)),.18*w,.105*w,.12*w,.105*w,ledge);
    }
    f('small',x,y+.30*w,.11*w,.21*w,.30*w,.19*w,ledge);
    f('pot',x,y+.62*w,.04*w,.22*w,.3*w,.20*w,ochre);
  }
  function pillars(f,u,y,h,w=1) {
    let level=y;
    const stack=(shape,hh,ww,dd,shade)=>{f(shape,u,level+hh*h/2,0,ww*w,hh*h,dd*w,shade);level+=hh*h;};
    stack('box',.08,1.07,1.07,ledge);stack('slope',.09,1.03,1.03,light);stack('box',.18,.79,.79,sandstone);
    stack('shaft',.33,.81,.81,ledge);stack('box',.11,.74,.74,light);
    stack('shaft',.04,.89,.89,ochre);stack('capital',.10,1.13,1.13,light);
    stack('box',.035,1.25,1.25,sandstone);stack('slope',.035,1.59,1.27,light);
  }
  function wallStorey(x,z,y,w,d,h,elaborate) {
    put('box',x,y+h/2,z,w,h,d,sandstone,'wall');
    for(let side=0;side<4;side++) {
      const span=side%2?d:w,r=(side%2?w:d)/2;
      const f=face(x,z,side*pi/2,r+.04), n=Math.max(2,Math.round(span/4));
      for(let i=0;i<=n;i++) pillars(f,(i/n-.5)*(span-.8),y,h,.82);
      for(let i=0;i<n;i++) {
        const u=((i+.5)/n-.5)*(span-.8);
        if(elaborate || i%2===0) figure(f,u,y+h*.13,Math.min(1.34,h*.30));
      }
    }
    friezeCourse(x,z,y+h+.55,w+1.35,d+1.35,.2,'lotus');
    return courses(x,z,y+h,w,d,[[.16,.7,shadow],[.29,1.05,light,'slope'],[.20,1.35,ledge]]);
  }
  function rooftopShrine(f,u,y,w,corner) {
    const h=w*.58;
    f('box',u,y+h*.23,-w*.14,w*.84,h*.45,w*.72,ochre);
    f('box',u,y+h*.48,-w*.14,w,h*.14,w*.88,light);
    f(corner?'pyramid':'barrel',u,y+h*.76,-w*.14,w*.93,corner?h*.44:h*.95,w*.80,ledge);
    f('pot',u,y+h*1.06,-w*.14,w*.15,h*.32,w*.15,light);
    for(const sign of [-1,1]){
      f('shaft',u+sign*w*.34,y+h*.24,w*.23,w*.1,h*.44,w*.1,light);
      f('capital',u+sign*w*.34,y+h*.41,w*.23,w*.16,h*.14,w*.16,pale);
    }
    const archWidth=w*.56;
    f('arch',u,y+h*.34,w*.29,archWidth,archWidth,archWidth,light);
    f('small',u,y+h*.46,w*.29,archWidth*.47,archWidth*.45,.1*w,shadow);
    f('pot',u,y+h*.87,w*.29,w*.13,w*.16,w*.13,pale);
  }
  // Treated as thirteen receding talas, with kutas at the corners and salas along each face.
  function vimana(x,z) {
    let y=plinth(x,z,0,24.4,24.4,1.36);
    y=wallStorey(x,z,y,23,23,4.85,true);
    y=wallStorey(x,z,y,22.1,22.1,4.45,true);
    for(let tier=0;tier<13;tier++) {
      const t=tier/13,w=21.65-16.2*t,h=2.75-.9*t;
      y=courses(x,z,y,w,w,[[h*.48,-.34,sandstone,'box','wall'],[h*.065,.08,shadow],
        [h*.17,.58,light,'slope'],[h*.07,.8,ledge],[h*.07,-.18,shadow],[h*.145,-.08,ochre,'slope']]);
      friezeCourse(x,z,y-h*.25,w+.84,w+.84,h*.17,'arches');
      for(let side=0;side<4;side++){
        const f=face(x,z,side*pi/2,w*.5+.035);
        const n=tier<4?5:tier<9?3:2;
        for(let j=0;j<=n;j++){
          // Each corner shrine straddles its two visible elevations.
          const u=(j/n-.5)*(w-.9);
          if(j<n) rooftopShrine(f,u,y-h*.18,Math.min(2.35,w/(n+1)*.87),j===0);
          if(j<n) {
            const b=u+(w-.9)/(2*n);
            f('box',b,y-h*.73,0,.26,h*.45,.31,light);
            const bay=(w-.9)/n;
            for(const side of [-1,1]){
              figure(f,b+side*bay*.235,y-h*.96,h*.175);
            }
            kudu(f,b,y-h*.57,Math.min(.81,w*.085));
          }
        }
      }
    }
    y=courses(x,z,y,5.1,5.1,[[.48,.62,light],[.80,.1,ochre,'shaft'],[.47,.3,ledge,'shaft']]);
    for(let i=0;i<8;i++){
      const a=i*pi/4;
      put('round',x+Math.sin(a)*2.65,y+.30,z+Math.cos(a)*2.65,1.14,1.18,1.18,ledge);
    }
    put('shaft',x,y+.06,z,6.96,.42,6.96,ledge,'trim',pi/8);
    put('shaft',x,y+.31,z,7.56,.24,7.56,light,'trim',pi/8);
    put('dome',x,y+2.94,z,7.2,5.35,7.2,light,'trim',pi/8);
    for(let i=0;i<8;i++) {
      const crownFace=face(x,z,i*pi/4,3.36);
      kudu(crownFace,0,y+.62,1.5);
      crownFace('pot',0,y+1.85,-.15,.4,.66,.4,pale);
    }
    put('capital',x,y+5.48,z,1.65,.48,1.65,ledge);
    put('pot',x,y+6.49,z,1.45,1.84,1.45,brass,'metal');
    put('taper',x,y+7.8,z,.24,1.13,.24,brass,'metal');
    block(x,z,26,26);
  }
  vimana(0,-25);
  function hall(x,z,w,d,height) {
    const y=plinth(x,z,0,w+.8,d+.8,1);
    const top=wallStorey(x,z,y,w,d,height,false);
    courses(x,z,top,w,d,[[.45,1.25,ledge,'slope'],[.40,.8,sandstone,'slope'],[.25,.20,light]]);
    for(let side=0;side<4;side++){
      const span=side%2?d:w, f=face(x,z,side*pi/2,(side%2?w:d)*.5);
      const n=Math.max(2,Math.round(span/3.3));
      for(let k=0;k<n;k++) rooftopShrine(f,(k/n-.5)*(span-1),top+.27,1.25,k===0);
    }
    block(x,z,w+1.8,d+1.8);
  }
  hall(0,-8,16.2,10.9,4.35);
  hall(0,1.0,13.1,8.1,3.55);
  for(let i=0;i<6;i++) put('box',0,.15*(6-i),5.6+i*.42,7.7,.30*(6-i),.65,ledge,'wall');
  block(0,6.45,8,3.1);
  buildPavilion(THREE,root,{put,block,pillars,face,figure,friezeCourse,materials});
  // The gate has two solid side masses and an open axial passage.
  function gopuram(x,z,tiers) {
    for(const s of [-1,1]){
      const xx=x+s*5.12;
      let y=plinth(xx,z,0,5.5,6.6,.85);
      wallStorey(xx,z,y,5.4,6.3,4.7,true);
      block(xx,z,6.65,7.75);
    }
    let y=courses(x,z,6.9,16.4,7.7,[[.64,.75,ledge],[.40,.47,light,'slope']]);
    friezeCourse(x,z,7.22,17.15,8.45,.61,'lions');
    for(let k=0;k<tiers;k++) {
      const w=15.8-k*1.8,d=7.2-k*.84,h=2.43-.16*k;
      y=courses(x,z,y,w,d,[[h*.63,0,ochre,'box','wall'],[h*.12,.3,shadow],[h*.17,.67,light,'slope'],[h*.08,.54,ledge]]);
      friezeCourse(x,z,y-h*.045,w+.55,d+.55,.10*h,'lotus');
      for(const side of [0,1,2,3]){
        const f=face(x,z,side*pi/2,(side%2?w:d)/2);
        const n=side%2?2:Math.max(3,7-k);
        for(let j=0;j<n;j++){
          const u=((j+.5)/n-.5)*(side%2?d:w);
          figure(f,u,y-h+.13,Math.min(.63,h*.27));
          rooftopShrine(f,u,y-.04,Math.min(1.24,(side%2?d:w)/n*.73),j===0);
        }
      }
    }
    put('barrel',x,y+.72,z,8.55,2.83,3.78,light);
    for(let k=-3;k<=3;k++) put('pot',x+k*1.12,y+1.80,z,.42,.71,.42,brass,'metal');
  }
  // Gate order follows the supplied illustrated plan. Spacing is approximate.
  gopuram(0,56,3); // Rajarajan Tiruvasal opens into the main courtyard.
  // Cloister walls and the rhythms of their sheltered colonnades.
  for(const s of [-1,1]){
    put('box',s*48,1.95,-.7,.75,3.9,114,sandstone,'wall');
    put('box',s*48,4.04,-.7,1,.28,114.4,light);
    put('slope',s*46,3.46,-.7,4.6,.51,114,ledge);
    for(let z=-55;z<=53;z+=4.2) pillars(face(s*44.15,z,0,0),0,.06,3.19,.63);
    put('box',s*28.17,1.95,56,40.2,3.9,.85,sandstone,'wall');
    put('box',s*28.17,4.0,56,40.3,.33,1.02,light);
    block(s*28.17,56,40.2,.85);
  }
  put('box',0,1.95,-57.6,96,3.9,.8,sandstone,'wall');
  put('slope',0,3.46,-55.9,96,.51,4.45,ledge);
  for(let x=-46;x<47;x+=4.2) pillars(face(x,-53.94,0,0),0,.06,3.19,.63);
  block(0,-57.6,96,.8);
  for(const s of [-1,1]) block(s*48,-.7,.75,114);
  for(const s of [-1,1]) for(let z=-55;z<=53;z+=4.2) block(s*44.15,z,1.0,1.0);
  for(let x=-46;x<47;x+=4.2) block(x,-53.94,1,1);
  function subsidiary(x,z,w) {
    let y=plinth(x,z,0,w,w+1.7,.70);
    y=wallStorey(x,z,y,w-.3,w+1.4,3.2,true);
    for(let k=0;k<3;k++){
      let d=w-k*1.7;
      y=courses(x,z,y,d,d,[[.72,0,ochre,'box','wall'],[.31,.5,light,'slope'],[.22,.3,ledge]]);
      for(let j=0;j<4;j++) rooftopShrine(face(x,z,j*pi/2,d*.5),0,y-.27,1.25,false);
    }
    put('dome',x,y+1.04,z,3.5,2.1,3.5,light,'trim',pi/8);
    put('pot',x,y+2.39,z,.55,.69,.55,brass,'metal');
    block(x,z,w+1.1,w+2.8);
  }
  subsidiary(-29,-35,8.5);subsidiary(31,-33,7.1);subsidiary(31,19,7.6);
  function enclosureWall(x,z,width,depth,height) {
    put('box',x,height/2,z,width,height,depth,sandstone,'wall');
    put('box',x,.25,z,width+.25,.5,depth+.25,shadow);
    put('box',x,height+.12,z,width+.22,.24,depth+.22,light);
    block(x,z,width+.25,depth+.25);
  }

  // The first enclosed court connects the two gopurams.
  for (const side of [-1,1]) {
    enclosureWall(side*48,74,.85,36,3.4);
    enclosureWall(side*28.2,92,39.6,.85,3.4);
    for (let x=11;x<47;x+=3) {
      put('box',side*x,3.75,92,.85,.7,1.05,ledge);
    }
  }
  gopuram(0,92,5); // Keralantakan Tiruvasal.

  // Low walls frame the approach to the plain Maratha entrance.
  const entrancePlaster='#d0c4ac';
  for (const side of [-1,1]) {
    enclosureWall(side*12,100,.85,16,2.5);
    put('box',side*7.65,2.75,108,8.7,5.5,2.1,entrancePlaster,'wall');
    put('box',side*3.8,3.0,108,1.5,6,2.6,light);
    put('box',side*3.8,.35,108,1.85,.7,2.85,ledge);
    put('capital',side*3.8,5.7,108,1.9,.6,2.8,light);
    block(side*7.65,108,8.7,2.1);
    block(side*3.8,108,1.85,2.85);
  }
  // A continuous vaulted soffit carries the masonry over the entrance.
  const vault = new THREE.Shape();
  vault.moveTo(-3.25,0);
  vault.lineTo(-2.88,0);
  vault.bezierCurveTo(-2.88,1.35,-1.58,2.15,0,2.15);
  vault.bezierCurveTo(1.58,2.15,2.88,1.35,2.88,0);
  vault.lineTo(3.25,0);
  vault.lineTo(3.25,2.7);
  vault.lineTo(-3.25,2.7);
  vault.closePath();
  const vaultMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(vault,{
    depth:2.38, bevelEnabled:true, bevelThickness:.04, bevelSize:.035, bevelSegments:2
  }),materials.trim.clone());
  vaultMesh.material.color.set('#e5d2af');
  vaultMesh.position.set(0,3.45,106.81);
  vaultMesh.castShadow=vaultMesh.receiveShadow=true;
  root.add(vaultMesh);
  for(const side of [-1,1]){
    const facade = face(0,108,side===1?0:pi,1.21);
    for(const sign of [-1,1]){
      facade('box',sign*3.55,1.72,.14,1.32,3.44,.44,ledge);
      facade('box',sign*3.55,.48,.21,1.46,.24,.54,light);
      facade('box',sign*3.55,3.4,.2,1.54,.26,.65,light);
      for(const offset of [-.46,.46]){
        facade('shaft',sign*3.55+offset,1.98,.39,.18,2.65,.18,pale);
      }
      figure(face(0,108,side===1?0:pi,1.57),sign*3.55,.77,.82);
    }
    facade('arch',0,3.45,.1,6.67,4.96,1.06,ledge);
    facade('arch',0,3.45,.24,6.04,4.49,.65,light);
    for(let j=0;j<=26;j++){
      const angle = pi*j/26;
      facade('small',3.21*Math.cos(angle),3.45+2.36*Math.sin(angle),.27,.135,.145,.12,pale);
    }
  }
  courses(0,108,6.05,9.6,2.6,[[.21,.08,shadow],[.22,.51,light,'slope'],[.17,.64,ledge],[.36,.18,pale],[.15,.56,ledge]]);
  friezeCourse(0,108,6.84,9.78,2.78,.35,'lotus');
  for(let i=-4;i<=4;i++){
    put('pot',i*1.03,7.40,108,.42,.54,.42,ledge);
  }
  for(const {form,mat,matrices,colors} of batches.values()){
    if (form === 'box') {
      root.add(masonry(THREE, geometries.box, materials[mat], matrices, colors, mat === 'wall'));
      continue;
    }
    const mesh=new THREE.InstancedMesh(geometries[form],materials[mat],matrices.length);
    matrices.forEach((matrix,i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,colors[i]);});
    mesh.name='Temple '+form+' '+mat;mesh.castShadow=true;mesh.receiveShadow=true;
    mesh.computeBoundingSphere();
    if (mat === 'carving') mesh.frustumCulled = false;
    root.add(mesh);
  }
  return {obstacles};
}
