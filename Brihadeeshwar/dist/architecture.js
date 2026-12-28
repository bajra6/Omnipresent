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
export async function buildArchitecture(THREE, scene) {
  const root = new THREE.Group();
  root.name = 'Brihadeeshwar temple complex';
  scene.add(root);
  const obstacles = [];
  const pi = Math.PI;
  // Walkable edges still cast contact shadows and appear on the map.
  const block = (x, z, w, d, walkable=false) => obstacles.push({walkable,minX:x-w/2, maxX:x+w/2, minZ:z-d/2, maxZ:z+d/2});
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
  const frieze = new THREE.TextureLoader().load(new URL('./textures/frieze.webp',import.meta.url).href);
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
  installCarving(THREE,geometries);
  const dressed=(form,x,y,z,w,h,d,tint,kind='trim',...rotation)=>
    put(form,x,y,z,w,h,d,tint,kind==='trim'?'granite':kind,...rotation);
  const kit={put:dressed,block,materials:{...materials,trim:granite},photos:new Map()};
  // Let image requests start and leave time for input on the welcome panel.
  let sliceStart=performance.now();
  async function yieldToBrowser(){
    if(performance.now()-sliceStart<12)return;
    await new Promise(resolve=>setTimeout(resolve,0));
    sliceStart=performance.now();
  }
  await yieldToBrowser();
  const crownBase=buildSanctuary(THREE,root,kit);
  await yieldToBrowser();
  buildHalls(THREE,root,kit);
  await yieldToBrowser();
  const nandi=buildPavilion(THREE,root,{put,block,face,materials});
  await yieldToBrowser();
  buildVimanaCrown(THREE,root,0,crownBase,-56,kit.materials,nandi,kit.vimanaMap);
  await yieldToBrowser();
  buildRajarajan(THREE,root,{put,block,materials});
  await yieldToBrowser();
  buildCloister(THREE,root,{put:dressed,materials,block,geometries});
  await yieldToBrowser();
  await buildCourt(THREE,root,kit,yieldToBrowser);
  await yieldToBrowser();
  buildCompound(THREE,root,{materials,put,block});
  await yieldToBrowser();
  buildKeralantakan(THREE,root,{materials,block,put});
  await yieldToBrowser();
  buildMaratha(THREE,root,block,materials);
  await yieldToBrowser();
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
