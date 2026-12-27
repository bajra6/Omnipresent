import {batch,stonePhoto,mould} from './temple-stone.js';

const {sin,cos,PI,abs,min,max}=Math;

// Use the vimana's mineral scan at a fixed world scale. Instance offsets
// vary the grain down long corridors. Preserve the fine spar on carved edges.
export function shrineGranite(T,granite){
  const m=stonePhoto(T,granite,2.7,.012,granite,.52);
  m.bumpScale=.003;
  m.emissive.set(0x52311c);
  const compile=m.onBeforeCompile;
  m.onBeforeCompile=shader=>{
    compile(shader);
    shader.vertexShader=shader.vertexShader.replace('cutPosition = position;',`
      cutPosition=position;
      #ifdef USE_INSTANCING
        cutPosition=(instanceMatrix*vec4(position,1.)).xyz;
      #endif
    `);
    shader.fragmentShader=shader.fragmentShader.replace('texture2D(map,vMapUv).rgb',`
      texture2D(map, vec2(cutPosition.x+.79*cutPosition.z,
        cutPosition.y+.45*cutPosition.z-.41*cutPosition.x)*.46).rgb`)
      .replace('diffuseColor.rgb *= grain*stoneValue;',`
        float fleck=texture2D(mineralMap,stoneUV*2.85).g;
        stoneValue*=.83+.43*fleck+.19*stain;
        diffuseColor.rgb*=grain*stoneValue;
      `);
  };
  m.customProgramCacheKey=()=>'precinct-granite-1';
  return m;
}

export function stonework(T,g,granite){
  const b=batch(T,g,shrineGranite(T,granite));
  const stone={grid:(n,m,sample)=>b.grid(n,m,(u,v)=>{
    const [x,y,z,,,l=1]=sample(u,v);
    return [x,y,z,x+.88*z,y+.63*z-.19*x,l*(.72+.28*min(y*2,1))];
  })};
  function profile(x,z,rows,angle=0,round=.02,steps=3){
    mould(stone,[x,z,angle],rows,[0,0,1,1],steps,round);
  }
  function slab(x,y,z,w,h,d,l=.94,a=0){
    const r=min(.018,.16*h,.12*w,.12*d),b=y-h/2,t=y+h/2;
    profile(x,z,[[b,-r,.58],[b+r,0,.78],[t-r,0,1],[t,-r,1],[t,-min(w,d)/2,.96]]
      .map(([v,k,q])=>[v,w/2+k,d/2+k,q*l]),a,.008,2);
  }
  return {stone,profile,slab,finish:b.finish};
}

// A cyclic row of petals, raised centre and cut annular grooves. The
// silhouette is on the face of the stone, not a disc standing off it.
export function blossom(stone,x,y,z,a,r,count=8){
  const c=cos(a),s=sin(a);
  const rings=[[1,0,0,.55],[.94,.069,0,1],[.85,.063,0,.88],
    [.816,.025,0,.51],[.72,.049,.1,.8],[.48,.088,.164,.92],
    [.29,.093,.037,.69],[.24,.148,0,1],[.14,.201,0,1],[0,.207,0,.9]];
  stone.grid(count*(r<.1?3:5),rings.length-1,(u,v)=>{
    const [w,d,b,l]=rings[Math.round(v*(rings.length-1))],p=u*PI*2;
    const petal=.5+.5*cos(p*count),h=w*r*sin(p),q=r*(d+b*petal);
    return [x+c*h+s*q,y+w*r*cos(p),z-s*h+c*q,0,0,l*(b?.51+.62*petal:1)];
  });
}

// Eight straight arrises. Vary the width of the corner cuts to pass
// from square stops to an octagonal neck without a twisted shaft.
export function shaft(stone,x,z,rows){
  for(let k=0;k<4;k++){
    const c=Math.round(cos(k*PI/2)),s=Math.round(sin(k*PI/2));
    for(const diagonal of [false,true])stone.grid(1,rows.length-1,(u,v)=>{
      const [y,r,f,l]=rows[Math.round(v*(rows.length-1))],cut=r*f;
      const w=diagonal?r-cut+u*cut:(r-cut)*(2*u-1),d=diagonal?r-u*cut:r;
      return [x+c*w+s*d,y,z+c*d-s*w,0,0,l*(diagonal?.83:1)];
    });
  }
}

export function porchColumn(stone,x,z,base,h,r,ornate=false){
  const lift=(f)=>base+h*f;
  const stops=ornate ? [[0,1.31,.06,.51],[.043,1.31,.06,.93],[.052,1.15,.04,1],
    [.074,1.15,.04,.85],[.084,1,.06,.66],[.284,1,.06,1],[.29,1.05,.08,.92],
    [.303,1.05,.08,.96],[.318,.87,.54,.72],[.622,.83,.54,1],[.639,1,.06,.76],
    [.784,1,.06,1],[.792,1.08,.07,1],[.808,1.08,.07,.7],[.82,.71,.46,.58]]:
    [[0,1.03,.05,.58],[.032,1.03,.05,.92],[.041,1,.06,.84],[.274,1,.06,1],
    [.284,.91,.574,.88],[.432,.91,.574,.97],[.443,1,.054,.75],[.593,1,.054,1],
    [.604,.88,.574,.83],[.753,.88,.574,1],[.763,.99,.055,.77],[.887,.99,.055,.9],
    [.9,1.14,.04,.72],[.924,1.15,.04,.81]];
  shaft(stone,x,z,stops.map(([f,w,cut,l])=>[lift(f),r*w,cut,l]));
  if(ornate){
    const bell=[[.805,.66,.57],[.818,.78,.97],[.831,.79,1],[.837,.708,.65],
      [.85,.72,.86],[.865,.89,.96],[.879,1.13,1],[.894,1.19,.92],[.9,1.12,.72],
      [.909,1.28,.96],[.918,1.25,.77],[.92,.74,.56]];
    stone.grid(r<.165?12:32,bell.length-1,(u,v)=>{
      const [f,w,l]=bell[Math.round(v*(bell.length-1))],a=2*PI*u;
      const flute=f>.85&&f<.9?.069*cos(r<.165?6*a:8*a):0;
      return [x+r*(w+flute)*sin(a),lift(f),z+r*(w+flute)*cos(a),0,0,l+flute*2];
    });
    shaft(stone,x,z,[[lift(.913),1.28*r,.055,.61],[lift(.922),1.43*r,.055,1],[lift(.94),1.43*r,.055,.88]]);
  }
  const head=[[.918,1.06,.91,.63],[.929,1.42,.95,.78],[.931,1.92,.98,.56],
    [.935,2.01,1,.94],[.946,2.044,1,1],[.958,2,1,.92],[.975,1.84,1,.94],[1,1.73,1,.65]];
  mould(stone,[x,z,0],head.map(([f,w,d,l])=>[lift(f),w*r,d*r,l]),[0,0,1,1],2,.07);
  if(r<.165)return;
  for(const s of [-1,1]){
    blossom(stone,x,lift(.957),z+s*.997*r,s<0?PI:0,r*.555);
    blossom(stone,x,lift(ornate?.19:.517),z+s*.992*r,s<0?PI:0,r*.71);
  }
}
