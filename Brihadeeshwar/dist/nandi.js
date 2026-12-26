import {carveNandi} from './nandi-stone.js';

const PI=Math.PI, TAU=2*PI, {sin,cos}=Math;
export const pavilionZ=20.4;
const rise=.165, run=.31, steps=7, deck=.36+rise*steps;
export function pavilionHeight(x,z){
  const outside=Math.max(Math.abs(x)-4.92,Math.abs(z-pavilionZ)-5.4);
  return Math.max(0,Math.min(deck,deck-outside*rise/run));
}

// Project the granite in three directions to keep the grain at the same
// physical scale across the brow, cheeks and flanks, without any UV seams.
function polishedStone(T,rock){
  const stone=new T.MeshStandardMaterial({color:0x636463,roughness:.43,vertexColors:true});
  stone.onBeforeCompile=shader=>{
    shader.uniforms.granite={value:rock.map};
    const vary='varying vec3 stoneP, stoneN;\n';
    shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nstoneP=position; stoneN=normal;');
    shader.fragmentShader=vary+'uniform sampler2D granite;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec3 p=stoneP*.76;
        vec3 w=pow(abs(normalize(stoneN)),vec3(4.));
        w/=dot(w,vec3(1.));
        vec3 grain=w.x*texture2D(granite,p.zy).rgb+
          w.y*texture2D(granite,p.xz).rgb+w.z*texture2D(granite,p.xy).rgb;
        float fleck=texture2D(granite,vec2(p.x+p.z*.64,p.y-p.z*.7)*4.).g;
        diffuseColor.rgb*=(.30+1.12*grain)*(.78+fleck*.68);
      `)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(.297+grain.g*.25+fleck*.13,.29,.64);')
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition);
        vec3 r1=cross(dp2,normal),r2=cross(normal,dp1);
        float det=dot(dp1,r1),h=.0014*grain.g+.0007*fleck;
        normal=normalize(normal-sign(det)*(dFdx(h)*r1+dFdy(h)*r2)/max(abs(det),1.e-10));
      `);
  };
  return stone;
}

function sculpture(T,group,rock,put){
  const {geometry,sample}=carveNandi(T);
  const vec=(...args)=>new T.Vector3(...args);
  function mesh(g,m){
    const object=new T.Mesh(g,m);
    object.castShadow=object.receiveShadow=true;
    group.add(object);
    return object;
  }
  mesh(geometry,polishedStone(T,rock)).name='Nandi · granite monolith';
  // Bake a soft contact shadow into the horizontal slab. Sampling several
  // slices keeps it close to the actual footprint under each folded leg.
  const slab=new T.PlaneGeometry(3.48,6.6,88,166);
  slab.rotateX(-PI/2);
  slab.translate(0,.001,-.22);
  const points=slab.attributes.position,tones=[];
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),z=points.getZ(i);
    const distance=Math.min(sample(x,.05,z),sample(x,.22,z)+.045,sample(x,.42,z)+.115);
    const light=.12+.88*T.MathUtils.smoothstep(distance,0,.335);
    tones.push(light*.37,light*.284,light*.222);
    slab.attributes.uv.setXY(i,x/3.2,-(z+pavilionZ)/3.2);
  }
  slab.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  const base=rock.clone();
  base.vertexColors=true;
  mesh(slab,base).castShadow=false;
  const standard=(color,roughness=.53)=>new T.MeshStandardMaterial({color,roughness});
  const trim=rock.clone(), dark=standard(0x211f1c);
  trim.color.set(0x78736a);
  trim.normalScale.setScalar(.08);
  trim.roughness=.62;
  const cord=standard(0x560e21);
  const silk=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.78});
  silk.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 threadP;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nthreadP=position;');
    shader.fragmentShader='varying vec3 threadP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 st=vec2(threadP.x+threadP.z,threadP.y);
      float weave=sin(1370.*st.x)*sin(1520.*st.y);
      float fibers=fract(52.982*fract(dot(floor(st*980.),vec2(.06711,.005837))));
      float fade=1.-smoothstep(.0005,.004,length(fwidth(st)));
      diffuseColor.rgb*=.91+fade*(.043*weave+.095*(fibers-.5));
    `);
  };
  const tube=(points,r,m=trim,segments=points.length*2)=>
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),segments,r,8,false),m);
  const arc=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  function detail(form,p,w,h,d,color,ry=0,rz=0,rx=0,material='trim'){
    put(form,p.x,p.y+group.position.y,p.z+group.position.z,w,h,d,color,material,ry,rz,rx);
  }
  // March from outside to catch the outermost crossing, then bisect.
  function skin(origin,dir,extra=0){
    const test=r=>sample(origin.x+r*dir.x,origin.y+r*dir.y,origin.z+r*dir.z);
    let lo=1.5;
    while(lo>0 && test(lo)>0)lo-=.035;
    let hi=lo+.035;
    for(let i=0;i<10;i++){
      const mid=(hi+lo)/2;
      if(test(mid)<0) lo=mid;
      else hi=mid;
    }
    return origin.addScaledVector(dir,lo+extra/dir.length());
  }
  const neck=(a,y,lift)=>skin(vec(0,y,-1.55),vec(.94*sin(a),0,-cos(a)),lift);
  const sidePoint=(s,y,z,lift)=>skin(vec(0,y,z),vec(s,0,0),lift);
  for(const s of [-1,1]){
    const eye=sidePoint(s,3.32,-2.285,.018);
    detail('round',eye,.168,.176,.229,'#564f43');
    for(const direction of [1,-1]){
      tube(arc(20,t=>sidePoint(s,3.316+direction*.106*sin(PI*t),-2.445+.327*t,.01)),.023);
    }
    tube(arc(24,t=>sidePoint(s,3.358+.158*sin(PI*t)+.06*t,-2.565+.592*t,.004)),.027);
    // Incised scrolling floral patterns over the folded knee.
    for(let i=0;i<8;i++){
      tube(arc(20,t=>{
        const a=i*PI/4+.33*sin(TAU*t), r=.08+.155*sin(PI*t);
        return sidePoint(s,.77+r*sin(a),-1.84+r*cos(a),.002);
      }),.012);
    }
    tube(arc(48,t=>sidePoint(s,.77+.075*sin(t*TAU),-1.84+.075*cos(t*TAU),.002)),.015);
  }
  tube(arc(32,t=>{
    const x=(t-.5)*.95;
    return skin(vec(x,3.013+.037*x*x,-2.65),vec(0,0,-.67),.002);
  }),.014,dark);
  // Relief necklaces turn up behind the ears and disappear into the withers.
  function collar(t,y,r){
    const a=(t-.5)*4.75;
    return neck(a,y+.285*(1-cos(a)),r-.11*Math.max(0,(Math.abs(a)-2.13)/.245));
  }
  for(const y of [2.59,2.535,2.365,2.29,2.21]){
    tube(arc(96,t=>collar(t,y,.009)),y===2.29?.052:.03);
  }
  for(let i=0;i<84;i++){
    const t=(i+.5)/84, a=4.75*(t-.5);
    detail('round',collar(t,2.29,.04),.05,.111,.061,'#655f55',-a,-.55);
    if(i%2===0) detail('round',collar(t,2.453,.019),.115,.145,.102,'#655e55',-a);
  }
  for(let i=0;i<=32;i++){
    const t=i/32, a=(t-.5)*4.75;
    detail('taper',collar(t,2.119,.041),.127,.155,.119,'#655e55',-a);
    detail('shaft',collar(t,2.05,.043),.137,.034,.129,'#726858',-a);
    detail('round',collar(t,2.027,.04),.065,.065,.065,'#443c32');
  }

  // Rows follow the wrap around the flanks. Gold, red and turquoise selvages
  // share vertices with the pleats so the borders stay stitched to the silk.
  const bands=[[0,0x196d79],[.012,0xf6e8bc],[.022,0xc27a15],[.098,0xf7b634],
    [.112,0x962035],[.129,0xf7eee1],[.904,0xfff9ee],[.92,0x38727e],
    [.933,0xe59b20],[.985,0xecb83c],[1,0xb0252c]];
  function fabric(n,fn){
    const pos=[],colors=[],idx=[],rows=[];
    for(let b=1;b<bands.length;b++){
      const [v0,col]=bands[b-1],v1=bands[b][0],count=Math.ceil((v1-v0)*54);
      for(let j=0;j<=count;j++) rows.push([v0+(v1-v0)*j/count,col,j]);
    }
    for(const [v,col,j] of rows){
      const c=new T.Color(col);
      for(let i=0;i<=n;i++){
        const p=fn(i/n,v),k=pos.length/3;
        pos.push(...p.toArray());
        const shade=n===40 ? .89+.085*cos(6*PI*v+i/n) :
          .84+.085*sin(v*49+sin(6*PI*i/n+v)*1.8)+.045*cos(v*91);
        colors.push(c.r*shade,c.g*shade,c.b*shade);
        if(i && j) idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(idx);g.computeVertexNormals();
    mesh(g,silk);
  }
  function wrap(a,v,offset=0){
    const gather=Math.exp(-1.65*(1-cos(a)));
    const width=.899-.79*gather+.022*sin(3*a);
    const top=1.942+.066*cos(a)+.028*sin(4*a);
    const y=top-width*(1-v)-.048*sin(a)**2;
    const fold=.015*sin(49*v+1.8*sin(3*a+v))+.007*sin(91*v+sin(a*5))+.013*sin(5*a+v*8);
    return skin(vec(0,y,0),vec(1.26*sin(a),0,-2.64*cos(a)),.045+fold+offset);
  }
  fabric(192,(u,v)=>wrap(TAU*u,v));
  const knot=wrap(0,.54,.046);
  for(let i=0;i<7;i++){
    const p=knot.clone().add(vec((i-3)*.036,.014*cos(i),-.028*sin(i*PI/6)));
    detail('round',p,.084,.196-.012*Math.abs(i-3),.138,i===1?'#c38a31':'#d7c9ae',0,.35+.08*i,0,'fabric');
  }
  for(const s of [-1,1]){
    fabric(40,(t,v)=>{
      const x=s*(.035+.14*t+.044*sin(PI*t))+(.1+.185*t)*(v-.5);
      const y=knot.y-t*(s===1?.955:1.126)+.034*sin(8*v)*t;
      const p=skin(vec(x,y,-1.55),vec(0,0,-1.3),.064+.032*sin(6*PI*v+1.2*t));
      p.z=Math.min(p.z,knot.z-.017*t-.024*sin(1.5*PI*t)+.019*cos(7*PI*v));
      return p;
    });
  }
  // The floral loop sits against the front of the pleats and returns over
  // the shoulder. Match the spacing to arc length even near the knot.
  const flowers=arc(144,t=>{
    const a=(t-.5)*1.98, u=Math.abs(a)/.99;
    const target=1.635+.742*u**2;
    const lower=wrap(a,0),upper=wrap(a,1);
    const v=(target-lower.y)/(upper.y-lower.y);
    const p=wrap(a,Math.max(0,Math.min(v,1)),.029);
    if(v<0 || v>1){
      const offset=v<0?.036+.075*Math.exp(-a*a*10):.035;
      // Tuck both ends under the back of the carved collar.
      if(u>.93){
        return skin(vec(0,target,0),vec(1.26*sin(a),0,-2.64*cos(a)),offset-(u-.93)*1.14);
      }
      const contact=skin(vec(0,target,0),vec(1.26*sin(a),0,-2.64*cos(a)),offset);
      p.lerp(contact,Math.min(1,Math.abs(target-p.y)*16));
    }
    return p;
  });
  tube(flowers,.024,cord);
  const path=new T.CatmullRomCurve3(flowers),count=Math.ceil(path.getLength()/.039);
  let seed=121;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<=count;i++){
    const p=path.getPointAt(i/count);
    const hue=i%23<3?'#f9e5bb':i%23<5?'#e9930f':i%23===5?'#475625':i%3?'#9c0d2d':'#6e091e';
    for(let j=0;j<6;j++){
      const q=p.clone().add(vec(random()-.5,random()-.5,random()-.5).multiplyScalar(.062));
      detail('small',q,.047,.048,.046,hue,random()*PI,random()*PI,0,'fabric');
    }
  }
  // Reflected courtyard light reaches the underside of the muzzle.
  const bounce=new T.PointLight(0xfff1dc,17,6.6,2);
  bounce.position.set(-2.76,3.15,-3.78);
  const daylight=new T.PointLight(0xe3f1ff,21,6.4,2);
  daylight.position.set(3.45,3.08,-2.84);
  group.add(bounce,daylight);
  return geometry;
}

export function buildPavilion(T,root,{put,block,pillars,face,figure,friezeCourse,materials}){
  const z=pavilionZ,roof=deck+4.94;
  const sand='#b8a38a',light='#cab79c',grey='#948473';
  const box=(x,y,d,w,h,l,col=sand)=>put('box',x,y,z+d,w,h,l,col);
  // Broad, walkable perimeter treads. The elevation function uses these
  // same dimensions and smooths the risers for the first-person camera.
  for(let i=0;i<steps;i++){
    const extra=(steps-1-i)*run*2;
    const w=9.84+extra, d=10.8+extra;
    const slabs=Math.round(w/1.65);
    for(let j=0;j<slabs;j++){
      const x=(j+.5)*w/slabs-w/2;
      for(const s of [-1,1]){
        box(x,.36+(i+.5)*rise,s*(d-run)/2,w/slabs-.005,rise,run,i%2?light:sand);
        box(s*(w-run)/2,.36+(i+.5)*rise,x*(d-2*run)/w,run,rise,(d-2*run)/slabs-.005,sand);
      }
    }
    box(0,.36+(i+.5)*rise,0,w-2*run,rise,d-2*run,sand);
    box(0,.36+(i+.5)*rise-.012,0,w-.045,rise-.024,d-.045,grey);
  }
  box(0,deck+.071,-.22,3.54,.142,6.69,grey);
  box(0,deck+.168,-.22,3.38,.052,6.54,'#635143');
  box(0,deck+.228,-.22,3.48,.068,6.6,'#827669');
  const bull=new T.Group();
  bull.name='Nandi Mandapam';
  bull.position.set(0,deck+.262,z);
  root.add(bull);
  materials.fabric=new T.MeshStandardMaterial({roughness:.82});
  const monolith=sculpture(T,bull,materials.trim,put);
  block(0,z-.22,3.85,7.08);
  const bronze='#ac7840';
  for(let side=0;side<4;side++){
    const span=side%2?7.08:3.85, n=Math.round(span/.175);
    const f=face(0,z-.22,side*PI/2,side%2?1.925:3.54);
    for(const h of [.16,.96])f('box',0,deck+h,0,span,.037,.04,bronze,'metal');
    for(let i=0;i<n;i++){
      const u=span*(i/n-.5),r=i%5===0?.047:.023;
      f('shaft',u,deck+.54,0,r,1.08,r,bronze,'metal');
      f('taper',u,deck+1.133,0,.057,.135,.057,bronze,'metal');
      f('pot',u,deck+1.216,0,.061,.097,.061,bronze,'metal');
    }
  }
  for(const x of [-4.17,-1.94,1.94,4.17]){
    for(const d of Math.abs(x)>3?[-4.72,0,4.72]:[-4.72,4.72]){
      pillars(face(x,z+d,0,0),0,deck,roof-deck,.87);
      block(x,z+d,.92,.92);
      box(x,roof-.34,d,1.54,.24,1.27,light);
      box(x,roof-.16,d,1.86,.18,1.4,sand);
      for(const s of [-1,1]){
        figure(face(x,z+d,s*PI/2,.31),0,deck+.83,.71);
        figure(face(x,z+d,s===1?0:PI,.31),0,deck+.88,.68);
      }
    }
  }
  // Flat eaves, stone corbels and inset painted coffers.
  for(const x of [-4.17,-1.94,1.94,4.17]) box(x,roof-.125,0,.39,.28,10.46,grey);
  for(const d of [-4.72,-1.65,1.65,4.72]) box(0,roof-.1,d,9.93,.226,.32,grey);
  box(0,roof+.13,0,10.12,.26,11.05);
  box(0,roof+.32,0,10.45,.12,11.38,grey);
  box(0,roof+.455,0,10.63,.15,11.56,light);
  box(0,roof+.6,0,10.12,.14,11.04);
  friezeCourse(0,z,roof+.13,10.12,11.05,.25,'lions');
  friezeCourse(0,z,roof+.455,10.63,11.56,.145,'lotus');
  const mural=new T.TextureLoader().load(new URL('./textures/nandi-lotus.jpg',import.meta.url).href);
  mural.colorSpace=T.SRGBColorSpace;
  mural.anisotropy=8;
  const paint=new T.MeshStandardMaterial({map:mural,roughness:.98,emissiveMap:mural,emissive:0x999186});
  for(const x of [-3.055,0,3.055]) for(const d of [-3.185,0,3.185]){
    const panel=new T.Mesh(new T.PlaneGeometry(x?2.23:3.88,d?3.07:3.3),paint);
    panel.rotation.x=PI/2;
    panel.position.set(x,roof-.017,z+d);
    root.add(panel);
  }
  const sign=document.createElement('canvas');
  sign.width=768;sign.height=176;
  const ctx=sign.getContext('2d');
  ctx.fillStyle='#efe2c9';ctx.fillRect(0,0,768,176);
  ctx.strokeStyle='#66412d';ctx.lineWidth=12;ctx.strokeRect(0,0,768,176);
  ctx.fillStyle='#8a2d22';ctx.font='bold 115px "Nirmala UI", sans-serif';ctx.textAlign='center';
  ctx.fillText('சிவ சிவ',384,123,725);
  const label=new T.CanvasTexture(sign);
  label.colorSpace=T.SRGBColorSpace;
  const board=new T.Mesh(new T.PlaneGeometry(2.21,.51),new T.MeshStandardMaterial({map:label}));
  board.position.set(0,roof-.54,z+5.05);
  root.add(board);
  box(0,roof-.54,5,2.24,.54,.082,grey);
  for(const s of [-1,1])box(s*.76,roof-.18,5,.024,.36,.024,grey);
  return monolith;
}
