import {buildCloister} from './cloister.js';
import {buildCompound} from './compound.js';
import {buildKeralantakan,buildVimanaCrown} from './keralantakan.js';
import {buildRajarajan} from './rajarajan.js';
import {buildMaratha} from './maratha.js';
import {buildSanctuary} from './sanctuary.js';
import {buildCourt} from './court.js';
import {buildHalls} from './halls.js';
import {buildPavilion} from './nandi.js';
import {installCarving} from './carving.js';
import { dressGranite, stoneMaterial, reliefPanels, masonry } from './surfaces.js';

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
  const granite=materials.granite=dressGranite(stoneMaterial(THREE,'granite',.19));
  granite.userData.granite=true;
  granite.aoMapIntensity=.25;
  // The north niche frames sit in shade throughout dusk. Match the
  // reflected light on the adjacent cut stone without lifting the grilles.
  const niche=materials.niche=granite.clone();
  dressGranite(niche);
  niche.color.setRGB(2.34,1.97,1.55);
  niche.emissive.set(0x4e321c);
  const relief = reliefPanels(THREE);
  materials.carving = relief.material;
  const frieze = new THREE.TextureLoader().load(new URL('./textures/frieze.jpg',import.meta.url).href);
  frieze.colorSpace = THREE.SRGBColorSpace;
  frieze.anisotropy = 8;
  materials.frieze = new THREE.MeshStandardMaterial({
    map:frieze, bumpMap:frieze, bumpScale:.016, roughness:.93
  });
  const sandstone='#b49e83', light='#c4ae91', ledge='#baa389', shadow='#826e58', ochre='#b09273';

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
    const gain = mat === 'wall' ? 2.15 : (mat === 'trim'||mat === 'granite') ? 1.45 : 1;
    batch.colors.push(color.set(shade).clone().multiplyScalar(gain*(.91+random()*.18)));
  }
  function face(cx,cz,yaw,r) {
    const s=Math.sin(yaw),c=Math.cos(yaw);
    return (form,u,y,v,w,h,d,col,mat,rot=0,rz=0,rx=0)=>put(form,cx+c*u+s*(r+v),y,cz-s*u+c*(r+v),w,h,d,col,mat,yaw+rot,rz,rx);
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
  function pillars(f,u,y,h,w=1) {
    let level=y;
    const stack=(shape,hh,ww,dd,shade)=>{f(shape,u,level+hh*h/2,0,ww*w,hh*h,dd*w,shade);level+=hh*h;};
    stack('box',.08,1.07,1.07,ledge);stack('slope',.09,1.03,1.03,light);stack('box',.18,.79,.79,sandstone);
    stack('shaft',.33,.81,.81,ledge);stack('box',.11,.74,.74,light);
    stack('shaft',.04,.89,.89,ochre);stack('capital',.10,1.13,1.13,light);
    stack('box',.035,1.25,1.25,sandstone);stack('slope',.035,1.59,1.27,light);
  }
  installCarving(THREE,geometries);
  const dressed=(form,x,y,z,w,h,d,tint,kind='trim',...rotation)=>
    put(form,x,y,z,w,h,d,tint,kind==='trim'?'granite':kind,...rotation);
  const kit={put:dressed,block,materials:{...materials,trim:granite},photos:new Map()};
  const crownBase=buildSanctuary(THREE,root,kit);
  buildHalls(THREE,root,kit);
  const nandi=buildPavilion(THREE,root,{put,block,pillars,face,figure,friezeCourse,materials});
  buildVimanaCrown(THREE,root,0,crownBase,-56,kit.materials,nandi,kit.vimanaMap);
  buildRajarajan(THREE,root,{put,block,materials});
  buildCloister(THREE,root,{put:dressed,materials,block,geometries});
  buildCourt(THREE,root,kit);
  buildCompound(THREE,root,{materials,put,block});
  buildKeralantakan(THREE,root,{materials,block,put});
  buildMaratha(THREE,root,block,materials);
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
