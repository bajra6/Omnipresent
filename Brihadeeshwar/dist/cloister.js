import {inner} from './precincts.js';

// Survey axes: east is +Z. The plan's Rajarajan threshold stays at Z=56.
// Its 872 x 434 pixel rectangle is dimensioned 150 x 75 metres.
const {east,west,halfWidth,portal}=inner;
export const onPlan=(px,py)=>[(781-py)*75/434,east+(px-1258)*150/872];

export function cloisterHeight(x,z){
  if(Math.abs(x)>halfWidth||z<west||z>east)return 0;
  return Math.abs(x)>halfWidth-4.63||z<west+4.63||(z>east-4.63&&Math.abs(x)>11.68)?.18:0;
}

// Heights are measured from the courtyard. Profiles are estimated from the
// two sides of the Thanjavur gallery. The stone shafts rest on the flagstones.
// The capital is turned, the projecting corbel is cut along the beam.
function columnStone(T,geometries,materials){
  const stone=new T.TextureLoader().load(new URL('./textures/cloister-stone.jpg',import.meta.url).href);
  stone.colorSpace=T.SRGBColorSpace;
  stone.wrapS=stone.wrapT=T.RepeatWrapping;
  stone.anisotropy=8;
  const material=materials.shaftStone=new T.MeshStandardMaterial({
    map:stone,bumpMap:stone,bumpScale:.0015,roughness:.946,vertexColors:true
  });
  // The same four faces are turned independently from bay to bay. Preserve
  // the grey abrasion line at the floor and vary the reflected courtyard light.
  material.emissiveMap=stone;
  material.emissive.set(0x372f28);
  // Reduce the contrast of sunlit crystals. Sample mineral variation
  // in world space so adjacent posts retain distinct mottling.
  material.onBeforeCompile=shader=>{
    shader.uniforms.grain={value:materials.trim.map};
    shader.vertexShader='varying vec3 stonePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      stonePoint=(instanceMatrix*vec4(transformed,1.)).xyz;
    `);
    shader.fragmentShader='uniform sampler2D grain; varying vec3 stonePoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 crystal=texture2D(map,vMapUv).rgb;
      vec2 plane=vec2(stonePoint.x+.91*stonePoint.z,stonePoint.y+.13*stonePoint.z);
      float vein=texture2D(grain,plane*.28).r;
      float pit=texture2D(grain,plane*1.39).g;
      float rise=stonePoint.y-.18;
      float wear=smoothstep(.02,.53,rise+.14*(vein-.3));
      vec3 body=mix(vec3(.292,.255,.21),crystal,.52);
      diffuseColor.rgb *= body*(.736+.715*vein+.381*pit)*mix(.68,1.,wear);
    `);
  };
  const positions=[],shades=[],uv=[],indices=[];
  function skin(nx,ny,vertex){
    const start=positions.length/3;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const [x,y,z,u,v,l]=vertex(i/nx,j/ny);
      positions.push(x,y,z);
      uv.push(u,v);
      shades.push(l,l,l);
      const k=start+j*(nx+1)+i;
      if(i&&j)indices.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);
    }
  }
  // Chamfered square shaft. The closer stations around the corners
  // follow a nicked arris while the centre of each dressed face stays flat.
  const courses=[
    [.18,.226,.39],[.201,.228,.556],[.263,.227,.885],[.34,.224,.927],
    [.54,.221,.961],[.81,.218,1],[1.129,.216,1],[1.581,.215,1],
    [2.025,.212,1],[2.412,.21,.963],[2.632,.211,.882],[2.686,.21,.753],
    [2.705,.225,.696],[2.752,.231,.94],[2.764,.218,.826],[2.766,.172,.68]
  ];
  const cuts=[-1,-.953,0,.953,1];
  for(let face=0;face<4;face++){
    const angle=face*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
    skin(cuts.length-1,courses.length-1,(u,v)=>{
      const [y,r,light]=courses[Math.round(v*(courses.length-1))];
      const f=cuts[Math.round(u*(cuts.length-1))];
      const chip=.009+.004*Math.sin(39*y+face*41)+.006*Math.cos(23*y);
      const q=f*(r-chip),d=r-(Math.abs(f)===1?chip:0);
      return [c*q+s*d,y,c*d-s*q,.48+.481*f,(y-.18)/2.586,
        light*(1-.092*Math.abs(f)**10)];
    });
  }
  // Roll the neck into a shallow bell with a flat abacus above it.
  const collar=[[2.754,.151,.543],[2.784,.174,.91],[2.807,.196,1.14],
    [2.837,.193,.85],[2.858,.181,.737],[2.884,.179,.857],[2.914,.207,.967],
    [2.988,.297,1],[3.025,.31,1.04],[3.053,.316,.903],[3.069,.289,.82],
    [3.092,.316,1.07],[3.128,.322,.939],[3.152,.301,.712],[3.16,.144,.457]];
  skin(24,collar.length-1,(u,v)=>{
    const [y,r,shade]=collar[Math.round(v*(collar.length-1))];
    const angle=2*Math.PI*u;
    const radius=r*(1+.029*Math.cos(8*angle));
    return [radius*Math.sin(angle),y,radius*Math.cos(angle),u*4.51,.51+(y-2.76)*.39,shade];
  });
  // Sweep the two bracket ends separately from the shaft. The underside
  // recedes in a double curve. The flat bearing finishes at the beam soffit.
  function corbel(angle,rows){
    const c=Math.cos(angle),s=Math.sin(angle);
    for(let j=1;j<rows.length;j++){
      const [y0,a0,b0,l0]=rows[j-1],[y1,a1,b1,l1]=rows[j];
      for(let k=0;k<4;k++){
        const long=k%2===0;
        skin(1,1,(u,v)=>{
          const w=v?a1:a0,d=v?b1:b0,h=v?y1:y0;
          const t=2*u-1;
          const x=long?w*t:w,z=long?d:-t*d;
          const sign=k<2?1:-1;
          // Project the underside on the horizontal plane to avoid streaking.
          const bed=Math.abs(y1-y0)<.021 && Math.abs(a1-a0)>.029;
          const tu=bed?x/.543:(long?x:-z)/.481;
          return [sign*(x*c+z*s),h,sign*(z*c-x*s),
            tu+.413,bed?.486+z*.417:h*.411,(v?l1:l0)*(long?1:.897)];
        });
      }
    }
  }
  corbel(0,[[3.114,.012,.01,.46],[3.12,.348,.334,.66],[3.142,.363,.347,1],
    [3.214,.363,.347,.97],[3.232,.33,.326,.756]]);
  for(const a of [0,Math.PI/2]){
    corbel(a,[[3.174,.217,.168,.55],[3.208,.264,.187,.678],
      [3.236,.333,.201,.784],[3.278,.418,.211,.886],[3.335,.467,.218,.921],
      [3.385,.491,.226,1],[3.431,.526,.23,.879],[3.463,.531,.218,.753],
      [3.49,.487,.207,.708],[3.496,.023,.012,.64]]);
  }
  const pillar=geometries.cloisterPost=new T.BufferGeometry();
  pillar.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  pillar.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  pillar.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  pillar.setIndex(indices);
  pillar.computeVertexNormals();
}

export function buildCloister(T,root,{put,block,geometries,materials}){
  const W=halfWidth,stone='#aa9278',pale='#c2ac8c',deep='#856e58';
  const profile=[[.34,0],[.35,.065],[.31,.105],[.27,.12],[.27,.19],[.35,.226],[.358,.28],
    [.174,.288],[.16,.31],[.16,.636],[.154,.67],[.134,.71],[.102,.741],[.064,.758],[0,.766]];
  geometries.linga=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),18);
  materials.basalt=materials.trim.clone();
  materials.basalt.normalScale.setScalar(.095);
  materials.basalt.roughness=.56;
  columnStone(T,geometries,materials);
  const stoneTones=['#fff4df','#e7ded1','#f5ede1','#d8cfc0','#f9efdc'];
  let sequence=896;
  function variation(){
    sequence=(Math.imul(sequence,1664525)+1013904223)>>>0;
    return sequence/4294967296;
  }

  // Lay out all four runs in local coordinates (along the wall, inward).
  function run(x,z,angle,len,count,shrines,gate=false){
    const c=Math.cos(angle),s=Math.sin(angle);
    function at(u,d){return [x+c*u+s*d,z-s*u+c*d]}
    function solid(u,d,w,l){
      const [a,b]=at(u,d);
      block(a,b,Math.abs(c)*w+Math.abs(s)*l,Math.abs(c)*l+Math.abs(s)*w);
    }
    function part(u,y,d,w,h,l,tint=stone,form='box',mat='trim'){
      const [a,b]=at(u,d);
      put(form,a,y,b,w,h,l,tint,mat,angle);
    }
    solid(0,0,len,.85);
    if(!gate){
      part(0,1.95,0,len,3.9,.85);
      part(0,4,0,len+.02,.33,1.02,pale);
    }else{
      // Rajarajan already supplies the courtyard facing.
      part(0,1.95,0,len,3.9,.85,stone,'box','wall');
      part(0,4,0,len,.33,1.02,pale);
    }
    const span=gate?len-3.63:len;
    const offset=gate?Math.sign(x)*-1.815:0;
    part(offset,.091,2.44,span,.182,4.39,pale);
    // Each bay has a transverse stone lintel and a jointed soffit.
    part(offset,3.751,2.376,span,.17,4.93,stone);
    part(offset,3.584,4.659,span,.151,.326,pale);
    part(offset,3.5,4.721,span,.058,.251,deep);
    part(offset,3.472,4.816,span,.09,.09,pale);
    part(offset,3.875,2.356,span,.137,5.112,pale);
    for(const r of [1.64,4.03])part(offset,3.601,r,span,.231,.467,stone);
    const pitch=(span-(gate?3.9:8))/count;
    for(let i=0;i<count;i++){
      const u=offset+(i+.5-count/2)*pitch+(gate?-Math.sign(x)*1.95:0);
      for(const r of [1.64,4.03]){
        solid(u,r,.47,.47);
        const [px,pz]=at(u,r);
        const rotation=angle+Math.floor(variation()*4)*Math.PI/2;
        const shade=stoneTones[Math.floor(variation()*stoneTones.length)];
        put('cloisterPost',px,0,pz,1,1,1,shade,'shaftStone',rotation);
      }
      part(u,3.591,2.389,.399,.221,4.412,stone);
      // Thin joints break up the ceiling, matching the transverse slabs.
      part(u,3.678,2.402,.028,.036,4.449,deep);
      part(u,3.847,4.857,.03,.115,.016,deep);
    }
    const usable=span-(gate?2:4);
    for(let i=0;i<shrines;i++){
      const u=offset+((i+.5)/shrines-.5)*usable;
      part(u,.245,.915,.82,.13,.811,deep);
      part(u,.31,.915,1,1,1,'#565357','linga','basalt');
      part(u,.556,1.219,.116,.072,.338,'#565357','box','basalt');
    }
    solid(offset,.905,usable,.872);
  }
  for(const sign of [-1,1]){
    run(sign*W,(west+east)/2,-sign*Math.PI/2,east-west+.85,66,90);
    run(sign*(W+portal)/2,east,Math.PI,W-portal,19,14,true);
  }
  run(0,west,0,2*W,30,44);
}
