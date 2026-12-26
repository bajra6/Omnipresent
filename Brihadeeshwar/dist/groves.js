import {outer,inner} from './precincts.js';

// Fixed planting keeps the paths, collisions, alpha-tested shadows and
// map positions stable across visits, independent of the device budget.
export function plantGrounds(T,group,block){
  let seed=1010;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*random();
  const {PI,cos,sin}=Math;
  const bark=new T.TextureLoader().load(new URL('./textures/compound-bark.jpg',import.meta.url).href);
  const foliage=new T.TextureLoader().load(new URL('./textures/compound-foliage.webp',import.meta.url).href);
  for(const map of [bark,foliage]){
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
  }
  bark.wrapS=bark.wrapT=T.RepeatWrapping;
  const wood=new T.MeshLambertMaterial({map:bark,color:0xd4b290,side:T.DoubleSide});
  const leaves=new T.MeshLambertMaterial({map:foliage,side:T.DoubleSide,alphaTest:.395,vertexColors:true});
  // The normals of each twig fan already point away from the crown.
  // Keep this direction on both faces for the soft lighting of thin leaves.
  leaves.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      normal *= faceDirection;
    `);
  };
  const limbs=[],clusters=[],palms=[],palmLeaves=[],contacts=[];
  const node=new T.Object3D(),axis=new T.Vector3(0,1,0),dir=new T.Vector3();
  function place(list,x,y,z,rx,ry,rz,w,h,d,tint){
    node.rotation.set(rx,ry,rz,'YXZ');
    node.position.set(x,y,z);
    node.scale.set(w,h,d);
    node.updateMatrix();
    list.push([node.matrix.clone(),tint]);
  }
  function segment(x,y,z,a,b,c,r,tint,root=false){
    dir.set(a-x,b-y,c-z);
    const length=dir.length();
    node.quaternion.setFromUnitVectors(axis,dir.normalize());
    node.position.set((x+a)/2,(y+b)/2,(z+c)/2);
    node.scale.set(r,length*1.082,r);
    node.updateMatrix();
    (root?palms:limbs).push([node.matrix.clone(),tint]);
  }
  function root(x,z,r,outside){
    const w=2*r+.16;
    if(!outside)block(x,z,w,w);
    place(contacts,x,.042,z,0,range(0,PI),0,w*3.3,1,w*2.7,new T.Color(0xffffff));
  }
  // Place overlapping branch fans around multiple curved forks per tree.
  // Each cluster is a complete crownlet, repeated as an instance.
  function tree(x,z,h,r,outside=false){
    const woodTint=new T.Color().setScalar(range(.48,1.08));
    const radius=h*.031;
    const lx=range(-.76,.76),lz=range(-.73,.79);
    root(x,z,radius,outside);
    segment(x,-.074,z,x+lx*.47,h*.32,z+lz*.47,radius,woodTint);
    segment(x+lx*.47,h*.296,z+lz*.47,x+lx,h*.553,z+lz,radius*.716,woodTint);
    const n=outside?4:8;
    const base=range(0,PI*2);
    const tint=new T.Color().setHSL(range(.186,.293),range(.18,.396),range(.417,.596));
    for(let j=0;j<n;j++){
      const theta=base+j*2.399+range(-.218,.238);
      const progress=j/(n-1);
      const reach=r*(.83-.73*progress)*range(.685,1);
      const tipX=x+lx+cos(theta)*reach,tipZ=z+lz+sin(theta)*reach;
      const tipY=h*(.51+progress*.288+range(-.046,.063));
      const bendX=x+lx*.737+cos(theta+.29)*reach*.574;
      const bendZ=z+lz*.737+sin(theta+.29)*reach*.574;
      const joint=h*(.283+.212*progress);
      const bendY=joint+(tipY-joint)*.474;
      segment(x+lx*joint/h*1.744,joint,z+lz*joint/h*1.744,bendX,bendY,bendZ,radius*.393,woodTint);
      segment(bendX,bendY,bendZ,tipX,tipY,tipZ,radius*.235,woodTint);
      const size=r*range(.479,.776);
      const grade=tint.clone().multiplyScalar((.625+.562*progress)*range(.884,1.116));
      place(clusters,tipX,tipY,tipZ,range(-.28,.28),theta,range(-.35,.35),size,h*range(.155,.228),size*range(.82,1.154),grade);
    }
  }
  function palm(x,z,h,outside=false){
    root(x,z,.182,outside);
    const angle=range(0,PI*2),lean=range(.15,1.16);
    let a=x,b=0,c=z;
    for(let j=1;j<=5;j++){
      const q=j/5,sway=lean*q*(1.47-.47*q);
      const px=x+cos(angle)*sway,pz=z+sin(angle)*sway;
      segment(a,b,c,px,q*h,pz,.215-.073*q,new T.Color(.72,.66,.58),true);
      a=px;b=q*h;c=pz;
    }
    for(let i=0;i<15;i++){
      const k=i/15;
      const hue=new T.Color().setHSL(range(.184,.279),.46,.491).multiplyScalar(.486+k*.743);
      const len=range(.791,1.14);
      place(palmLeaves,a,b,c,range(-.24,.24),angle+2.4*i,-.54+1.26*k,len,len,len,hue);
    }
  }
  // The aerial view shows palms along the south walk, a thicker grove
  // against the north wall, and small clusters at the two garden corners.
  for(let j=0;j<22;j++)palm(-44+range(-1,1),-92+j*7.12+range(-.866,.866),range(7.9,13.6));
  for(let j=0;j<27;j++){
    const z=inner.west-2+j*6.61;
    tree(range(42.1,46.8),z,range(6.2,12.6),range(3.48,5.452));
    if(j%3===0)palm(48,z+3.1,range(10,15));
    if(j%4===2)tree(-47,z+range(-1,1),range(5.42,9.37),range(3.16,3.748));
  }
  for(let j=-6;j<=6;j++)tree(j*6.81,outer.west+range(4.88,8.411),range(6.67,13),range(3.24,5.14));
  for(const s of [-1,1]){
    for(const [x,z,h,r] of [[26,69,10.7,5.87],[30.89,72,8.54,3.69],[32.71,64.7,11.11,4.76],
      [41.42,70.11,8.81,4.56],[18.61,65.1,4.96,2.962],[45,80,12.58,5.32]]){
      tree(s*x,z+range(-1.01,1.3),h*range(.89,1.094),r);
    }
    tree(s*16.424,93.02,7.77,4.02);
    tree(s*14.107,97.066,5.57,3.73);
    tree(s*19.078,98.867,8.37,4.561);
    for(let i=0;i<5;i++){
      const z=12.178+range(0,3.331);
      for(const d of [-5.7,4.31])tree(s*range(42.56,48.1),z+d+i*11.059,range(4.4,8.64),range(2.673,4.44));
    }
    for(let i=0;i<8;i++)tree(s*(12.3+i*5.5),range(126,133),range(5.82,10.24),range(3.77,6.483),true);
    tree(s*28.23,95.32,8.13,4.24);
    for(let j=0;j<8;j++){
      tree(s*range(29,51),range(90,100),range(6.21,10.51),range(3.14,5));
    }
    for(let j=0;j<12;j++){
      tree(s*range(58,79),range(104,137),range(6,13),range(5.13,7.45),true);
    }
    // Taller foliage continues beyond the enclosure towards the town.
    for(let j=0;j<31;j++){
      const z=outer.west+range(-7,2.4)+j*7.65;
      tree(s*range(56.82,61.4),z,range(7.41,15.01),range(5.56,7.3),true);
      tree(s*range(67,86),z,range(10,18.3),range(6,9),true);
      if(j%3===0)palm(s*range(54.5,58),z+3,range(11,17),true);
    }
    for(let i=0;i<27;i++)tree(s*range(3,94),range(-160,-122),range(8,18),range(6,10),true);
    for(let i=0;i<18;i++)tree(s*range(53.5,91),range(-139,-108),range(5.11,14),range(4.911,8.22),true);
    for(let i=0;i<7;i++)tree(s*(6+i*7.5),-113,range(7,15),range(4.91,7.614),true);
    for(let i=0;i<6;i++)tree(s*(10+i*8),134+range(-2,2),range(8,14),range(4.773,6.52),true);
  }
  // Group trees spatially for frustum culling, sharing all vertex buffers.
  function instances(name,geometry,material,entries,cast=true){
    const bins=new Map();
    for(const entry of entries){
      const e=entry[0].elements;
      const cell=Math.floor(e[12]/52)+64*Math.floor(e[14]/58);
      if(!bins.has(cell))bins.set(cell,[]);
      bins.get(cell).push(entry);
    }
    for(const bin of bins.values())populate(name,geometry,material,bin,cast);
  }
  function populate(name,geometry,material,entries,cast){
    const mesh=new T.InstancedMesh(geometry,material,entries.length);
    mesh.name=name;
    entries.forEach(([matrix,tint],i)=>{
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,tint);
    });
    mesh.castShadow=cast;
    mesh.receiveShadow=true;
    group.add(mesh);
  }
  const trunk=new T.CylinderGeometry(.547,1,1,7,2,true);
  const palmTrunk=new T.CylinderGeometry(.9,1,1,9,4,true);
  instances('Forking trees',trunk,wood,limbs);
  instances('Palm trunks',palmTrunk,wood,palms);
  // Bend the sprays out from their stems. Four different photographed
  // leaf arrangements share one small alpha-tested atlas.
  const p=[],uv=[],n=[],idx=[],rgb=[];
  for(let i=0;i<22;i++){
    const a=i*2.4,t=(i+.5)/22,b=Math.asin(1.8*t-.88);
    const turn=range(-.68,.68);
    const f=new T.Vector3(cos(a)*cos(b),sin(b),sin(a)*cos(b));
    const tangent=new T.Vector3(-sin(a),0,cos(a)).applyAxisAngle(f,turn);
    const top=new T.Vector3().crossVectors(tangent,f);
    const anchor=f.clone().multiplyScalar(.293);
    const tile=i%4;
    const start=p.length/3;
    const len=range(.81,1.183);
    for(let j=0;j<=2;j++)for(let k=0;k<=2;k++){
      const u=k*.5,v=j*.5;
      const vertex=anchor.clone().addScaledVector(f,v*len)
        .addScaledVector(tangent,(u-.5)*len*1.246)
        .addScaledVector(top,.277*v-.241*v*v-.183*Math.abs(u-.5));
      const norm=vertex.clone().normalize().addScaledVector(top,.314).normalize();
      const gain=(.506+.495*v)*(.912+.271*t);
      rgb.push(gain,gain,gain);
      p.push(...vertex.toArray());n.push(...norm.toArray());
      uv.push((tile%2+.007+.986*u)*.5,(1-Math.floor(tile/2)+.008+.984*v)*.5);
      const at=start+j*3+k;
      if(j&&k)idx.push(at-4,at-1,at,at-4,at,at-3);
    }
  }
  const spray=new T.BufferGeometry();
  for(const [name,arr,stride] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',rgb,3]])
    spray.setAttribute(name,new T.Float32BufferAttribute(arr,stride));
  spray.setIndex(idx);
  instances('Broadleaf crowns',spray,leaves,clusters);
  // A pinnate leaf with tapered, down-curving leaflets, also used for the
  // lower palms just beyond the garden wall.
  const frond=[],shades=[];
  const rib=t=>[4.1*t,1.194*sin(t*PI)-.947*t,0];
  for(let j=0;j<32;j++){
    const t=j/32,tip=rib(t);
    for(const s of [-1,1]){
      const w=.686*sin((t+.028)*PI*.966)**.711;
      const d=.471+.129*sin(18.24*t+s);
      const end=[tip[0]+d,tip[1]-.45*w,w*s];
      frond.push(...tip,...rib(t+.028),...end,...end,...rib(t+.028),end[0]+.116,end[1]-.089,end[2]*.957);
      for(const f of [.42,.63,1,1,.63,.95])shades.push(f,f,f);
    }
  }
  const leaf=new T.BufferGeometry();
  leaf.setAttribute('position',new T.Float32BufferAttribute(frond,3));
  leaf.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  leaf.computeVertexNormals();
  const fronds=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  instances('Palm fronds',leaf,fronds,palmLeaves);
  const shade=new T.PlaneGeometry(2,2).rotateX(-PI/2);
  const ao=new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x1b1b08});
  ao.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float d=length(2.0*rootCoord-1.0);
      diffuseColor.a=.793*(1.-smoothstep(.02,.98,d));
      #include <opaque_fragment>
    `);
    shader.vertexShader='varying vec2 rootCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n rootCoord=uv;');
    shader.fragmentShader='varying vec2 rootCoord;\n'+shader.fragmentShader;
  };
  instances('Root shade',shade,ao,contacts,false);
}
