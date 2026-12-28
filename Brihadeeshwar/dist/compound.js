import {outer, inner, maratha, shoulder} from './precincts.js';
import {plantGrounds} from './groves.js';

// The photo shows a pale walking surface on top of a much darker,
// battered wall. Sweep the section around the gateway returns as well
// as the long runs. World-scale UVs carry through the changes of height.
function ramparts(T,root,materials,block){
  const pos=[],uv=[],col=[],indices=[];
  const tint=new T.Color();
  let seed=3924;
  function noise(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function run(x,z,angle,length,depth,height,front=false){
    const c=Math.cos(angle),s=Math.sin(angle);
    const point=(u,y,d)=>[x+c*u+s*d,y,z-s*u+c*d];
    const across=Math.abs(c)>.5;
    block(x,z,across?length:depth,across?depth:length);
    function face(vertices,shade,ao=1){
      const start=pos.length/3;
      const [a,b,,d]=vertices;
      const ab=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
      const ad=new T.Vector3().fromArray(d).sub(new T.Vector3().fromArray(a));
      const normal=ab.cross(ad).normalize();
      tint.set(shade).multiplyScalar(ao);
      for(const [px,y,pz] of vertices){
        pos.push(px,y,pz);
        if(Math.abs(normal.y)>.7)uv.push(px/6,pz/6);
        else uv.push((px*normal.z-pz*normal.x)/6,y/4);
        col.push(tint.r,tint.g,tint.b);
      }
      indices.push(start,start+1,start+2,start,start+2,start+3);
    }
    // Each bed has a square joint, a recessed edge, and a sloping cap.
    function course(lo,hi,y,bottom,top,h,color,shade=1,offset=0){
      const a=(u,k,dir)=>point(u,y+h*k,offset+dir*(k?top:bottom)/2);
      for(const sign of [-1,1]){
        const l=sign===1?lo:hi,r=sign===1?hi:lo;
        face([a(l,0,sign),a(r,0,sign),a(r,1,sign),a(l,1,sign)],color,shade);
        face([a(r,0,sign),a(r,0,-sign),a(r,1,-sign),a(r,1,sign)],color,shade*.88);
      }
      face([a(lo,1,1),a(hi,1,1),a(hi,1,-1),a(lo,1,-1)],color,shade*1.13);
      face([a(lo,0,-1),a(hi,0,-1),a(hi,0,1),a(lo,0,1)],color,shade*.54);
    }
    const span=length/2,stone='#ac8c6b',rim='#ba9a76',foot='#796953';
    const sill=front?1.39:1.08;
    const top=height-.34,body=depth-.24;
    course(-span,span,-.05,depth+.15,depth,.27,foot);
    course(-span,span,.22,depth,depth-.1,sill-.22,foot);
    course(-span,span,sill,depth+.08,depth+.04,.116,rim);
    course(-span,span,sill+.116,depth+.04,body,.18,stone);
    course(-span,span,sill+.296,body,body-.126,top-sill-.296,stone);
    course(-span,span,top,body+.044,depth-.053,.183,foot);
    course(-span,span,top+.183,depth,depth,.157,rim);
    const bays=Math.ceil(length/(front?4.08:5.65));
    const pitch=length/bays;
    for(let i=0;i<bays;i++){
      const u=-span+(i+.5)*pitch;
      // Low wedge parapet sections, with exposed ends and open drainage slots.
      const wear=noise()*.087;
      const offset=angle===0?depth/2-.408:0;
      const width=angle===0?.794:depth-.17;
      course(u-pitch/2+.027,u+pitch/2-.027,height,width,width-.018,.32,'#79685a',1,offset);
      course(u-pitch/2+.027,u+pitch/2-.027,height+.32,width-.018,width-.321,.301+wear,'#8c7866',1,offset);
      const base=sill+.311;
      for(const side of [-1,1]){
        if(front||i%2===0){
          course(u-.244,u+.244,base,.45,.321,top-base,stone,.873,side*(body/2-.032));
          course(u-.317,u+.317,top-.226,.459,.492,.202,rim,1,side*(body/2-.03));
        }
        if(front){
          course(u+.798,u+1.001,height-.458,.062,.062,.198,'#34261e',.5,side*(body/2-.04));
          // Heavy stone dividers run across the top of the broad rampart.
          const r=u+pitch*.5;
          if(side===1)course(r-.126,r+.126,height,depth+.054,depth-.12,.426,'#766556');
        }
      }
    }
  }
  const {halfWidth:w,west,east}=outer;
  const width=3.32,wing=(w-outer.portal)/2,extension=maratha.east-east;
  for(const s of [-1,1]){
    run(s*(w+outer.portal)/2,east,0,2*wing+.12,width,4.33,true);
    run(s*shoulder,east+extension/2,s*Math.PI/2,extension+.12,3.05,4.33,true);
    run(s*w,(west+east)/2,s*Math.PI/2,east-west,1.62,3.83);
  }
  run(0,west,Math.PI,2*w+1.62,1.62,3.83);
  const geometry=new T.BufferGeometry();
  for(const [attr,values,size] of [['position',pos,3],['uv',uv,2],['color',col,3]])
    geometry.setAttribute(attr,new T.Float32BufferAttribute(values,size));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const stone=materials.wall.clone();
  stone.vertexColors=true;
  stone.emissive.set(0x644832);
  stone.emissiveMap=stone.map;
  stone.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float damp=texture2D(map,vMapUv*.381).r;
      float dirt=texture2D(map,vMapUv*vec2(2.14,.424)).g;
      diffuseColor.rgb *= 1.16 + 2.13*smoothstep(.11,.32,damp)+1.48*dirt;
      float moss=smoothstep(.154,.373,texture2D(map,vMapUv*vec2(.872,.338)).g);
      diffuseColor.rgb*=mix(vec3(.77,.74,.68),vec3(1.28,1.26,1.22),moss);
    `);
  };
  const mesh=new T.Mesh(geometry,stone);
  mesh.name='Outer wall and joined entrance passage';
  mesh.castShadow=mesh.receiveShadow=true;
  root.add(mesh);
}


// Outside face of the inner enclosure. The cloister supplies the core
// and courtyard roof. Align the projecting bays with its pillar rhythm.
function innerWall(put,block){
  const {east,west,halfWidth:w}=inner;
  function face(x,z,a,length,count){
    const c=Math.cos(a),s=Math.sin(a);
    function slab(u,y,d,width,h,depth,color,kind='granite'){
      put('box',x+c*u+s*d,y,z-s*u+c*d,width,h,depth,color,kind,a);
    }
    slab(0,1.78,.433,length,3.55,.121,'#b4a18a','wall');
    for(const [y,h,d,r,shade] of [[.305,.59,.471,.251,'#8a7660'],
      [.642,.104,.487,.283,'#c5a27b'],[2.878,.112,.512,.205,'#ae9578'],
      [3.426,.221,.527,.232,'#c4ab90'],[3.59,.112,.594,.281,'#987b5a'],
      [3.736,.184,.477,.147,'#604f3f'],[3.912,.17,.579,.329,'#b39a77'],
      [4.092,.203,.531,.291,'#d1b696']]){
      slab(0,y,d,length,h,r,shade);
    }
    const gap=length/count;
    for(let i=0;i<count;i++){
      const u=(i+.5-count/2)*gap;
      slab(u,1.805,.51,.584,2.285,.327,'#b99e7c');
      slab(u,.763,.555,.779,.194,.426,'#b1926d');
      slab(u,2.693,.571,.705,.166,.416,'#c9aa86');
      slab(u,3.094,.564,.912,.322,.538,'#af9074');
      // Small slit vents and sloped stone coping sets.
      slab(u+gap*.44,1.976,.503,.203,.117,.031,'#372a24');
      slab(u,4.24,.051,gap-.045,.171,.914,'#977c5f');
      if(i%2===0){
        put('slope',x+c*u,4.417,z-s*u,.967,.256,.891,'#b09072','granite',a);
        put('box',x+c*u,4.592,z-s*u,.49,.129,.469,'#baa081','granite',a);
      }
    }
    const across=Math.abs(c)>.5;
    block(x+.55*s,z+.55*c,across?length:.57,across?.57:length);
  }
  for(const sign of [-1,1]){
    face(sign*w,(west+east)/2,sign*Math.PI/2,east-west,38);
    face(sign*(w+11.61)/2,east,0,w-11.61,7);
  }
  face(0,west,Math.PI,2*w,19);
}

// Road, inspection paths, lawns and planted ground share one horizontal mesh.
// Preserve the centreline from the eastern approach through both thresholds.
function grounds(T,parent,put){
  const grass=new T.TextureLoader().load(new URL('./textures/outer-lawn.webp',import.meta.url).href);
  grass.colorSpace=T.SRGBColorSpace;
  grass.wrapS=grass.wrapT=T.RepeatWrapping;
  grass.anisotropy=4;
  const map=new T.MeshStandardMaterial({map:grass,bumpMap:grass,bumpScale:.012,
    vertexColors:true,roughness:1});
  map.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 dust=texture2D(map,vMapUv*.17+vec2(.321,.03)).rgb;
      float wear=smoothstep(.16,.49,dust.r);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.146,.093,.044)*vColor.rgb,.64*wear);
      diffuseColor.rgb*=.82+.94*texture2D(map,vMapUv*.48).g;
    `);
  };
  const p=[],uv=[],tints=[],indices=[];
  function turf(x0,x1,z0,z1,level,shade){
    const step=level<0 ? 45 : 1.9;
    const nx=Math.ceil((x1-x0)/step),nz=Math.ceil((z1-z0)/step);
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const x=x0+(x1-x0)*i/nx,z=z1-(z1-z0)*j/nz;
      const edge=Math.min(i,nx-i,j,nz-j);
      const k=p.length/3;
      const a=(.919+.134*Math.cos(x*.472+z*.223)*Math.sin(z*.547)-.27*Math.exp(-edge))*shade;
      p.push(x,level,z);
      uv.push(x/5.8,z/5.8);
      tints.push(a*.949,a,a*.677);
      if(i&&j)indices.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);
    }
  }
  const {west,east,halfWidth:w}=outer;
  const side=inner.halfWidth;
  for(const sign of [-1,1]){
    const lawn=(l,r,...params)=>turf(...(sign<0?[-r,-l]:[l,r]),...params);
    lawn(2.22,side-1.57,inner.east+5.295,east-6.171,.028,1.48);
    lawn(side+1.62,w-1.8,inner.west-1.62,east-3.25,.028,1.084);
    lawn(w+1.06,132,west-37,152,.019,.713);
    lawn(11.01,w+1.06,east+1.726,maratha.east+4,.023,1.051);
    lawn(4.75,w+1.06,maratha.east+4,152,.023,.952);
    lawn(2.64,4.75,maratha.east+4,141,.033,.912);
    // Flush kerbs separating the bridge walk from the lawns.
    for(const [d,lo,hi] of [[side-1.57,inner.east+5.295,east-6.171],
      [side+1.62,inner.west-1.62,east-3.25],[4.75,maratha.east+4,140.4]]){
      put('box',sign*d,.064,(lo+hi)/2,.164,.124,hi-lo,'#ac9574');
    }
    for(const z of [inner.east+5.295,east-6.171]){
      put('box',sign*(side+.65)/2,.067,z,side-3.73,.131,.164,'#c0a27c');
    }
    // Make good the narrow cut at the Maratha shoulders.
    put('box',sign*7.193,2.518,maratha.east+1.162,1.301,5.036,3.686,'#776250','wall');
    put('box',sign*7.2,5.157,maratha.east+1.165,1.491,.243,3.774,'#9d8870');
  }
  turf(-side-1.62,side+1.62,west+1.88,inner.west-1.62,.025,.779);
  turf(-w-1.07,w+1.07,west-37,west-.933,.018,.776);
  // A narrow earth margin at either side of the paved ceremonial path.
  for(const s of [-1,1]){
    put('box',s*2.574,.025,maratha.east+17.5,.133,.049,29.051,'#c8af8f');
  }
  // Continue the ground beyond the walkable boundary in elevated views.
  // This strip lies below the courtyard paving, with no overlapping faces.
  turf(-460,460,-460,460,-.117,.82);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const grassland=new T.Mesh(geo,map);
  grassland.name='Lawns and perimeter groves';
  grassland.receiveShadow=true;
  parent.add(grassland);
}

export function buildCompound(T,root,{materials,put,block}){
  const group=new T.Group();
  group.name='Outer compound';
  root.add(group);
  ramparts(T,group,materials,block);
  innerWall(put,block);
  grounds(T,group,put);
  plantGrounds(T,group,block);
}
