import { stoneMaterial } from './surfaces.js';

function courtyardFloor(T, obstacles) {
  const ground = new T.PlaneGeometry(256, 256, 384, 384);
  ground.rotateX(-Math.PI/2);
  ground.translate(0,0,16);
  const points = ground.attributes.position;
  const colors = new Float32Array(points.count * 3);
  colors.fill(1);
  // Ambient light falls off at the foot of each wall, pillar and plinth.
  for (const box of obstacles) {
    const reach = Math.min(2.6, .8 + Math.min(box.maxX-box.minX, box.maxZ-box.minZ));
    const firstColumn = Math.max(0, Math.floor((128 + box.minX - reach) * 1.5));
    const lastColumn = Math.min(384, Math.ceil((128 + box.maxX + reach) * 1.5));
    const firstRow = Math.max(0, Math.floor((112 + box.minZ - reach) * 1.5));
    const lastRow = Math.min(384, Math.ceil((112 + box.maxZ + reach) * 1.5));
    for (let row = firstRow; row <= lastRow; row++) {
      for (let col = firstColumn; col <= lastColumn; col++) {
        const i = row * 385 + col;
        const x = points.getX(i), z = points.getZ(i);
        const dx = Math.max(0, box.minX-x, x-box.maxX);
        const dz = Math.max(0, box.minZ-z, z-box.maxZ);
        const occlusion = 1 - .65 * Math.exp(-3 * Math.hypot(dx,dz) / reach);
        const value = Math.min(colors[i*3], occlusion);
        colors.set([value, value, value], i*3);
      }
    }
  }
  ground.setAttribute('color', new T.BufferAttribute(colors,3));
  const paving = stoneMaterial(T, 'red_sandstone_pavement', .58, 49);
  paving.vertexColors = true;
  paving.color.setRGB(1.5,1.62,1.75);
  const floor = new T.Mesh(ground, paving);
  floor.receiveShadow = true;
  return floor;
}

export function buildEnvironment(T, scene, obstacles, shadowSize) {
  let seed = 84619;
  const random = () => ((seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  scene.add(courtyardFloor(T, obstacles));
  const hemi = new T.HemisphereLight(0xe2edff, 0xd8b699, 1.94);
  const sun = new T.DirectionalLight(0xffe8c9, 3.05);
  sun.position.set(-126, 127.5, 129.5);
  sun.target.position.set(0, 0, 26);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, {left:-132, right:132, top:112, bottom:-112, near:.1, far:320});
  sun.shadow.normalBias = .025;
  sun.shadow.bias = -.00008;
  scene.add(hemi, sun, sun.target);
  scene.fog = new T.FogExp2(0xe9ded1, .0032);
  scene.background = new T.Color(0xb4cde1);
  const panorama = new T.TextureLoader().load(new URL('./textures/sky.jpg', import.meta.url).href);
  panorama.colorSpace = T.SRGBColorSpace;
  const dome = new T.Mesh(
    new T.SphereGeometry(330, 64, 32),
    new T.MeshBasicMaterial({map:panorama, side:T.BackSide, depthWrite:false, fog:false, toneMapped:false})
  );
  dome.rotation.y = Math.PI;
  dome.renderOrder = -1;
  scene.add(dome);
  // Palms outside the enclosure silhouette the low horizon.
  const trunks=[],fronds=[],dummy=new T.Object3D();
  for(let i=0;i<85;i++){
    let x=(random()-.5)*168,z=(random()-.5)*185;
    if(Math.abs(x)<74&&z>-85&&z<145)x=(x<0?-1:1)*(75+random()*11);
    const h=6+random()*7;dummy.position.set(x,h*.5,z);dummy.rotation.set(0,0,0);dummy.scale.set(.22,h,.22);dummy.updateMatrix();trunks.push(dummy.matrix.clone());
    for (let k=0;k<16;k++) {
      const angle=k*2.4+random()*.24;
      dummy.position.set(x,h,z);
      dummy.rotation.set(0,angle,(k%4)*.23-.33,'YXZ');
      dummy.scale.setScalar(.82+random()*.52);
      dummy.updateMatrix();
      fronds.push(dummy.matrix.clone());
    }
  }
  function instances(geometry,material,matrices){const m=new T.InstancedMesh(geometry,material,matrices.length);matrices.forEach((v,i)=>m.setMatrixAt(i,v));scene.add(m);}
  instances(new T.CylinderGeometry(.68,1,1,7),new T.MeshLambertMaterial({color:0x7b6c51}),trunks);
  const verts=[];
  function rib(t) {
    return [4.4*t, 1.55*Math.sin(Math.PI*t)-t*.9, 0];
  }
  for (let i=0;i<26;i++) {
    const u=i/26;
    const a=rib(u), b=rib((i+1)/26);
    const width=.73*Math.sin(Math.PI*(.04+u*.96))**.7;
    for (const side of [-1,1]) {
      const tip=[a[0]+.5, a[1]-.34, side*width];
      const next=[tip[0]+.115,tip[1]+(b[1]-a[1])-.07,side*width*.97];
      verts.push(...a,...b,...tip,...tip,...b,...next);
    }
  }
  const leaf=new T.BufferGeometry();leaf.setAttribute('position',new T.Float32BufferAttribute(verts,3));leaf.computeVertexNormals();instances(leaf,new T.MeshLambertMaterial({color:0x526037,side:T.DoubleSide}),fronds);
  return dome;
}
