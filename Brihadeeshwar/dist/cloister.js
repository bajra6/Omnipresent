import {shrineGranite,shaft} from './shrine-stone.js';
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
// A dressed square pier carries a splayed shoulder and a projecting corbel.
function columnStone(T,geometries,materials){
  const material=materials.shaftStone=shrineGranite(T,materials.granite.map);
  material.vertexColors=true;
  // Keep the same instance-space granite coordinates on the soffits,
  // plinth and dressed slabs. A cloned material would lose the shader hook.
  const slab=geometries.cloisterSlab=new T.BoxGeometry(1,1,1);
  const normals=slab.attributes.normal,values=[];
  for(let i=0;i<normals.count;i++){
    const l=normals.getY(i)<0?.57:1;
    values.push(l,l,l);
  }
  slab.setAttribute('color',new T.Float32BufferAttribute(values,3));
  const positions=[],shades=[],uv=[],indices=[];
  function skin(nx,ny,vertex){
    const start=positions.length/3;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const [x,y,z,,,l]=vertex(i/nx,j/ny);
      positions.push(x,y,z);
      uv.push(x+.81*z,y+.23*z-.12*x);
      shades.push(l,l,l);
      const k=start+j*(nx+1)+i;
      if(i&&j)indices.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);
    }
  }
  // Keep the shafts plain, as in the gallery. Worn edges open into
  // broader facets at the spring of the capital. No seams between faces.
  const stone={grid:skin};
  shaft(stone,0,0,[
    [.18,.228,.082,.36],[.218,.231,.067,.58],[.287,.23,.075,.78],
    [.308,.219,.061,.7],[.333,.219,.056,.91],[.467,.22,.085,.99],
    [.872,.218,.073,1],[1.445,.216,.056,1],[2.015,.214,.074,1],
    [2.58,.21,.064,.98],[2.659,.21,.082,.89],[2.701,.209,.125,.81],
    [2.716,.226,.147,.75],[2.746,.226,.155,.99],[2.758,.201,.232,.63],
    [2.788,.206,.284,.83],[2.815,.221,.39,.93],[2.859,.298,.51,.91],
    [2.889,.302,.51,.85],[2.902,.296,.522,.7],[2.929,.336,.478,.95],
    [2.958,.349,.452,1],[3.047,.354,.443,.98],[3.082,.338,.334,.82],
    [3.093,.306,.205,.59],[3.115,.315,.109,.76],[3.137,.347,.094,.93]
  ]);
  // Four shallow, radiating fans sit within the central faces of the
  // flared capital. The return faces and grooves catch raking light.
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    const flares=[[2.827,.234,.089,.55],[2.881,.301,.11,.74],[2.903,.308,.124,.91],
      [2.964,.351,.151,.97],[3.034,.354,.158,.94],[3.062,.344,.161,.68]];
    skin(12,5,(u,v)=>{
      const [y,r,w,l]=flares[Math.round(v*5)];
      const flute=Math.sin(Math.PI*3*u)**2;
      const d=r+.027*flute*Math.sin(Math.PI*v),p=(2*u-1)*w;
      return [c*p+s*d,y,c*d-s*p,0,0,l*(.71+.34*flute)];
    });
  }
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
          return [sign*(x*c+z*s),h,sign*(z*c-x*s),0,0,(v?l1:l0)*(long?1:.897)];
        });
      }
    }
  }
  corbel(0,[[3.114,.012,.01,.46],[3.12,.348,.334,.66],[3.142,.363,.347,1],
    [3.214,.363,.347,.97],[3.232,.33,.326,.756]]);
  for(const a of [0,Math.PI/2]){
    corbel(a,[[3.174,.217,.168,.55],[3.208,.264,.187,.678],
      [3.236,.333,.201,.784],[3.273,.396,.213,.886],[3.298,.46,.219,.921],
      [3.312,.483,.224,.85],[3.326,.491,.224,.64],[3.339,.528,.228,.88],
      [3.366,.554,.23,1],[3.406,.558,.23,1],[3.436,.541,.23,.91],
      [3.451,.501,.218,.687],[3.463,.531,.218,.753],
      [3.49,.487,.207,.708],[3.496,.023,.012,.64]]);
  }
  const pillar=geometries.cloisterPost=new T.BufferGeometry();
  pillar.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  pillar.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  pillar.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  pillar.setIndex(indices);
  pillar.computeVertexNormals();
}

// A single east-facing stone, read from the gallery looking west towards
// the vimana. The mask describes the depth of the cut in the shaft itself.
function kalvettu(T,granite,x,z){
  const face=document.createElement('canvas');
  face.width=512;
  face.height=768;
  const ctx=face.getContext('2d');
  ctx.fillStyle='black';
  ctx.fillRect(0,0,face.width,face.height);
  ctx.translate(256,0);
  ctx.textAlign='center';
  ctx.font='52px "Times New Roman", serif';
  ctx.letterSpacing='2px';
  ctx.lineJoin='round';
  const lines=['It is my','hearts desire','to build','something',
    'as grand and','serve the','people','around me'].map(line=>line.toUpperCase());
  // Taper the sides of each letter towards the bottom of the groove.
  for(const [width,tone] of [[7,'#383838'],[4,'#888'],[2,'#ddd']]){
    ctx.lineWidth=width;
    ctx.strokeStyle=tone;
    lines.forEach((line,i)=>ctx.strokeText(line,0,174+i*71,452));
  }
  ctx.fillStyle='white';
  lines.forEach((line,i)=>ctx.fillText(line,0,174+i*71,452));

  // Lotus and short, pointed rules, cut with the same tool as the lettering.
  ctx.strokeStyle='#ddd';
  ctx.lineWidth=5;
  for(let i=-2;i<=2;i++){
    ctx.save();
    ctx.translate(0,96);
    ctx.rotate(i*.55);
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.quadraticCurveTo(-28,-32,0,-66);
    ctx.quadraticCurveTo(28,-32,0,0);
    ctx.stroke();
    ctx.restore();
  }
  for(const y of [89,735])for(const sign of [-1,1]){
    const x=sign*(y===89?78:18);
    ctx.beginPath();
    ctx.moveTo(x,y-3);
    ctx.lineTo(sign*206,y);
    ctx.lineTo(x,y+3);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(0,724);ctx.lineTo(10,735);ctx.lineTo(0,746);ctx.lineTo(-10,735);ctx.fill();

  const depth=new T.CanvasTexture(face);
  depth.anisotropy=4;
  const material=shrineGranite(T,granite);
  material.vertexColors=true;
  const graniteShader=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    graniteShader(shader);
    shader.uniforms.carvingDepth={value:depth};
    shader.uniforms.postCentre={value:new T.Vector2(x,z)};
    shader.fragmentShader='uniform sampler2D carvingDepth; uniform vec2 postCentre;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 carvingUV=(cutPosition.xy-vec2(postCentre.x,2.18))/vec2(.38,.57)+.5;
        // The opposite face has the same XY projection.
        float front=step(.2,cutPosition.z-postCentre.y);
        float cut=front*texture2D(carvingDepth,carvingUV).r;
        float upper=texture2D(carvingDepth,carvingUV+vec2(0.,.0035)).r;
        float lower=texture2D(carvingDepth,carvingUV-vec2(0.,.0035)).r;
        float rim=front*(upper-lower);
        float value=mix(1.,.245,cut)+rim*1.04;
        diffuseColor.rgb*=max(.08,value);
        stoneValue*=max(.12,value);
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        // Millimetre-scale recess, with self-shadow and a worn lower lip.
        vec2 slope=vec2(dFdx(cut),dFdy(cut));
        normal=perturbNormalArb(-vViewPosition,normal,-.0024*slope,faceDirection);
      `);
  };
  material.customProgramCacheKey=()=>'cloister-kalvettu';
  return material;
}

export function buildCloister(T,root,{put,block,geometries,materials}){
  const W=halfWidth,stone='#e5ddd0',pale='#fbf4ec',deep='#ae9b89';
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
    function part(u,y,d,w,h,l,tint=stone,form='cloisterSlab',mat='shaftStone'){
      const [a,b]=at(u,d);
      put(form,a,y,b,w,h,l,tint,mat,angle);
    }
    solid(0,0,len,.85);
    part(0,1.95,0,len,3.9,.85);
    part(0,4,0,len+(gate?0:.02),.33,1.02,pale);
    const span=gate?len-3.63:len;
    const offset=gate?Math.sign(x)*-1.815:0;
    part(offset,.091,2.44,span,.182,4.39,pale);
    part(offset,.117,4.629,span,.072,.082,stone);
    part(offset,.051,4.641,span,.052,.096,deep);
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
        // South end of the east gallery, where the two courtyard rows meet.
        const marked=gate&&x<0&&i===count-4&&r===4.03;
        if(marked)materials.kalvettu=kalvettu(T,materials.granite.map,px,pz);
        put('cloisterPost',px,0,pz,1,1,1,shade,marked?'kalvettu':'shaftStone',rotation);
      }
      part(u,3.591,2.389,.399,.221,4.412,stone);
      // Stone courses on the interior return, with irregular joints.
      for(let j=0;j<6;j++){
        const l=u-pitch/2,r=u+pitch/2;
        const cut=u+pitch*(.19*Math.sin(i*7+j*13));
        for(const [start,end] of [[l,cut],[cut,r]]){
          part((start+end)/2,.473+j*.557,.433,end-start-.012,.545,.036,
            stoneTones[(j+i+(start===l?1:3))%stoneTones.length]);
        }
      }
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
