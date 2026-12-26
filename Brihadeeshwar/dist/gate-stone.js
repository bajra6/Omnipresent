import {dressGranite} from './surfaces.js';
// Static geometry for the entrance towers. All dimensions in metres.
// This is kept local to the gates so the rest of the courtyard can continue
// to use its lighter instanced masonry.
const {abs,max,min,hypot,cos,sin,PI}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>max(0,min(1,t));
const bell=(t,r)=>Math.exp(-((t/r)**2));

function mesh(T,parent,mat,p,uv,indices,normal,color){
  const g=new T.BufferGeometry();
  const attr=(name,data,n)=>g.setAttribute(name,new T.Float32BufferAttribute(data,n));
  attr('position',p,3);attr('uv',uv,2);
  g.setIndex(indices);
  if(normal)attr('normal',normal,3);else g.computeVertexNormals();
  if(color)attr('color',color,3);
  const m=new T.Mesh(g,mat);
  m.castShadow=m.receiveShadow=true;
  parent.add(m);
  return m;
}

// Model the small worn arris on each course. Keep the centres flat and
// give the bevel a real radius in world units even on a twenty-metre slab.
export function ashlar(T,gate,materials,put,z,base){
  const batch={};
  const tint=new T.Color();
  function block(x,y,d,w,h,l,col=base,kind='trim'){
    if(kind==='metal'||min(w,h,l)<.06){
      put('box',x,y,z+d,w,h,l,col,kind);return;
    }
    const {p,n,uv,idx,c}=batch[kind]??={p:[],n:[],uv:[],idx:[],c:[]};
    const r=min(.055,.179*min(w,h,l)),size=[w/2,h/2,l/2],origin=[x,y,d];
    const variation=.983+.062*sin(x*71.3+y*124.1+d*3.95);
    tint.set(col).multiplyScalar(variation*(kind==='wall'?2.24:1.54));
    // Circumferential seams share identical positions and normals. UVs
    // are planar on each face so the grain is never stretched over a corner.
    for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
      const a=(axis+1)%3,b=(axis+2)%3,k=p.length/3;
      const cuts=q=>[-q,-q+r,q-r,q];
      const ca=cuts(size[a]),cb=cuts(size[b]);
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        const v=[0,0,0],normal=[0,0,0];
        v[axis]=sign*size[axis];v[a]=sign*ca[i];v[b]=cb[j];
        for(let k=0;k<3;k++)normal[k]=Math.sign(v[k])*max(0,abs(v[k])-size[k]+r);
        const len=hypot(...normal);
        for(let k=0;k<3;k++){
          v[k]+=origin[k]+normal[k]*(r/len-1);normal[k]/=len;
        }
        p.push(...v);n.push(...normal);
        const u=axis===0?-v[2]*sign:v[0]*(axis===2?sign:1);
        const scale=kind==='wall'?9.7:3.28;
        uv.push(u/scale,(axis===1?-v[2]:v[1])*1.36/scale);
        const ao=(.905+.095*normal[1])*(v[1]<.05?.67:1);
        c.push(tint.r*ao,tint.g*ao,tint.b*ao);
        const at=k+j*4+i;
        if(i&&j)idx.push(at-5,at-4,at,at-5,at,at-1);
      }
    }
  }
  block.finish=()=>{
    for(const [kind,{p,n,uv,idx,c}] of Object.entries(batch)){
      const mat=materials[kind].clone();mat.vertexColors=true;
      mat.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          vec3 weather = texture2D(map, vMapUv*0.317+vec2(0.43,0.57)).rgb;
          vec3 fines = texture2D(map, vMapUv*4.12+vec2(0.7,0.2)).rgb;
          float stain = smoothstep(0.10,0.46,weather.g);
          diffuseColor.rgb *= mix(vec3(.68,.63,.58),vec3(1.19,1.18,1.15),stain);
          diffuseColor.rgb *= 0.91 + 0.25*fines.g;
        `);
      };
      if(mat.userData.granite)dressGranite(mat);
      mesh(T,gate,mat,p,uv,idx,n,c).name='Dressed granite - '+kind;
    }
  };
  return block;
}

// A library of connected, shaped reliefs, collected in a single mesh per
// material and elevation. A chart maps normalized surface coordinates to
// the original rectified image, independently of the depth of the carving.
export function reliefBatch(T,parent,mat,stone){
  const returns=stone?reliefBatch(T,parent,stone):null;
  const p=[],uv=[],idx=[],colors=[];
  const scale=matchMedia('(pointer:coarse)').matches ? .65 : 1;
  function grid(nx,ny,point){
    nx=Math.max(1,Math.ceil(nx*scale));ny=Math.max(1,Math.ceil(ny*scale));
    const start=p.length/3,mask=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const [x,y,d,s,t,light=1,visible=true]=point(i/nx,j/ny);
      mask.push(visible);
      p.push(x,y,d);uv.push(s,1-t);colors.push(light,light,light);
      const k=start+j*(nx+1)+i;
      const at=k-start;
      if(i&&j&&mask[at]&&mask[at-nx-2]){
        if(mask[at-nx-1])idx.push(k-nx-2,k-nx-1,k);
        if(mask[at-1])idx.push(k-nx-2,k,k-1);
      }
    }
  }
  // Rear and front edges are independent of screen/view direction.
  function shell(nx,ny,front,back,cheek){
    grid(nx,ny,front);
    // Use a separate material on the reveals. Stretching the last few
    // pixels of the photographed face here leaves long horizontal streaks.
    for(const side of [0,1]){
      const sideBatch=cheek?grid:returns.grid;
      sideBatch(cheek?12:2,ny,(u,v)=>{
        const a=front(side,v),t=side?u:1-u;
        a[2]=mix(a[2],back,t);
        if(cheek)return cheek(a,t,v,side);
        return [a[0],a[1],a[2],a[2]*.56,a[1]*.56,1.22-.45*t];
      });
      returns.grid(nx,2,(u,v)=>{
        const a=front(u,side),t=side?v:1-v;
        a[2]=mix(a[2],back,t);
        return [...a.slice(0,3),a[0]*.56,a[2]*.56,side?1.24:.74];
      });
    }
  }
  function finish(){
    returns?.finish();
    if(!idx.length)return;
    const material=mat.clone();material.vertexColors=true;
    if(mat.userData.reliefStone){
      // Keep the local contrast of chisel marks while removing the baked
      // colour cast of the original sunlit or shaded elevation.
      material.emissive.set(0x4b453e);
      material.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
          vec3 reliefSample=texture2D(map,vMapUv).rgb;
          float luma=dot(reliefSample,vec3(.4,.48,.12));
          diffuseColor.rgb *= vec3(.82,.604,.412)*(.082+.769*sqrt(luma));
        `);
      };
    }
    return mesh(T,parent,material,p,uv,idx,null,colors);
  }
  return {grid,shell,finish};
}

function lookup(rows,y,k){
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i];
    if(y<=b[0])return mix(a[k],b[k],clamp((y-a[0])/(b[0]-a[0])));
  }
  return rows.at(-1)[k];
}

// Each course is traced separately. A row gives the source scan line,
// half-width in the photo, half-width in metres, and the projection from
// the temple axis. Thin shelves at the eaves are not smoothed into the wall.
function story(batch,chart,lo,hi,rows,features,back,edge){
  const {cx,width,height}=chart;
  const first=rows[0][0],last=rows.at(-1)[0];
  const front=(u,v)=>{
    const py=mix(first,last,v);
    const q=2*u-1;
    const px=cx+q*lookup(rows,py,1);
    const y=mix(hi,lo,v);
    const [half,depth]=edge?edge(1-v):[lookup(rows,py,2),lookup(rows,py,3)];
    const x=q*half;
    let z=depth-.072*clamp((abs(q)-.96)*25);
    for(const [c,r,t,b,amount] of features){
      const a=abs(px-c)/r;
      if(a>=1||py<t||py>b)continue;
      const along=(py-t)/(b-t);
      const edge=clamp((1-a)*7)*clamp(10*min(along,1-along));
      z+=amount*edge*(.78+.22*cos(a*PI*.75));
    }
    return [x,y,z,px/width,py/height];
  };
  batch.shell(94,Math.ceil((hi-lo)*15),(u,v)=>front(u,1-v),back);
}

// End gables. The arched courses project in front of the seated figure,
// with the carved flaring flame tips cut into the silhouette.
export function torana(batch,uv,rect,x,y,d,w,h,back,profile){
  const [l,t,r,b]=rect;
  const contour=profile||[[0,.94],[.07,1],[.22,.93],[.38,.98],[.54,.88],[.69,.675],
    [.79,.43],[.83,.307],[.92,.26],[.96,.16],[1,.045]];
  batch.shell(62,64,(u,v)=>{
    const roll=lookup(contour,v,1);
    const rim=roll*(1-.031*(1+cos(v*77))*(v>.29?1:0));
    const a=(u*2-1)*rim;
    const radial=hypot(a,(v-.278)*2.02);
    const bands=.046*bell(radial-.511,.048)+.049*bell(radial-.68,.074)+.044*bell(radial-.846,.092);
    const cavity=-.056*clamp((.48-radial)*12)+.048*bell(a,.22)*bell(v-.308,.247);
    const lion=.079*bell(a,.247)*bell(v-.786,.146);
    const lip=.019*bell(v-.046,.045);
    return [x+w*a/2,y+h*v,d+w*(bands+cavity+lion+lip),...uv(mix(l,r,.5+a/2),mix(b,t,v))];
  },back);
}

// Small projecting end pavilions. Their tympana and roofs stand upright
// against the sloping mass so the carving reads from the path below.
function pavilion(b,chart,rect,x,lo,d,w,h,back,arched){
  const [l,t,r,floor]=rect;
  b.shell(22,29,(u,v)=>{
    const a=u*2-1;
    const s=clamp((v-.66)/.34);
    const radius=Math.sqrt(1-.984*s*s);
    const q=a*radius;
    const rib=bell(abs(q)-.733,.142)*clamp(1.3-abs(v-.324)*4.2);
    const roof=clamp((v-.584)*20);
    const roll=arched?bell(hypot(q,(v-.532)*2.7)-.724,.174):radius*(1-.55*q*q);
    const overhang=.09*bell(v-.596,.028)+.075*bell(v-.079,.034);
    const depth=d-(chart.width===1024?.47:.29)*v*v+w*(overhang+.093*rib+.149*roll*roof+.079*bell(q,.457)*bell(v-.352,.231));
    return [x+w*q*(.5+overhang*.38),lo+h*v,depth,
      mix(l,r,.5+.5*q)/chart.width,mix(floor,t,v)/chart.height];
  },back,(p,s,v,side)=>{
    // Turn the tiled roof and the fluted outer pilaster around the corner.
    // Take only masonry from either side of the niche for these returns.
    const cap=clamp((v-.61)*19);
    const course=.037*bell(v-.566,.035)+.029*bell(v-.116,.037);
    p[0]+=(side?1:-1)*sin(s*PI)*(course+.067*cap);
    const band=cap?(.655+.155*cos(s*PI*4)):(.089+.051*cos(s*PI*6));
    return [p[0],p[1],p[2],mix(l,r,side?1-band:band)/chart.width,
      mix(floor,t,v*.921)/chart.height,.938-.34*s];
  });
}

// Coordinates on the two end elevations are in source pixels. Surface
// features are anchored to the same coordinates as the texture. Keep the
// pitch and the return of each eave independent of the tiers above it.
function rajarajanEnd(b){
  const chart={cx:444,width:887,height:1774};
  const course=(...args)=>story(b,chart,...args);
  course(.29,2.16,[[1659,438,4.419,11.52],[1680,438,4.419,11.565],
    [1694,438,4.419,11.5],[1767,438,4.419,11.53]],
    [68,233,434,644,807].map(x=>[x,61,1670,1767,.082]),11.25);
  course(2.58,4.74,[[1395,393,4.02,10.47],[1416,395,4.14,10.63],
    [1429,418,4.27,10.86],[1456,418,4.28,10.83],[1462,403,4.08,10.58],
    [1493,403,4.08,10.56],[1507,419,4.26,10.87],[1527,419,4.3,10.93],
    [1547,416,4.26,10.87],[1558,407,4.21,10.76],[1612,407,4.21,10.76],
    [1639,423,4.33,10.96],[1654,431,4.48,11.43]],
    [[444,29,1395,1534,.135]],10.15);
  const shafts=[85,225,317,446,566,669,798];
  course(4.72,8.8,[[1063,420,4.15,10.64],[1090,395,4.12,10.47],
    [1117,387,3.922,10.405],[1352,387,3.922,10.409],
    [1374,397,4.07,10.55],[1396,397,3.971,10.52]],
    shafts.flatMap(x=>[[x,18,1063,1396,.132],[x,36,1081,1166,.199],
      [x,47,1086,1116,.12],[x,28,1332,1388,.086]]),10.06);
  course(8.76,9.99,[[974,411,4.34,11.02],[991,425,4.55,11.18],
    [1027,434,4.722,11.29],[1036,434,4.714,11.27],[1042,423,4.46,10.85],
    [1081,411,4.32,10.64]],[],10.26);
  const flanks=(xs,r,t,b,d)=>xs.map(x=>[x,r,t,b,d]);
  course(9.94,12.76,[[757,304,2.891,9.335],[770,334,3.01,9.678],
    [793,381,3.167,10.076],[838,393,3.443,10.437],[868,403,3.511,10.53],
    [878,403,3.653,10.5],[948,400,3.729,10.51],[960,402,3.764,10.596],
    [975,402,3.792,10.67],[987,409,3.73,10.58]],
    [...flanks([151,730],85,757,982,.285),...flanks([257,307,574,627],23,856,969,.153),
     [444,153,780,871,.236],[444,56,839,957,.28]],7.49);
  course(12.71,14.94,[[588,262,2.439,7.34],[611,313,2.53,7.525],
    [651,351,2.605,7.683],[676,350,2.671,7.77],[687,343,2.925,7.883],
    [729,343,3.011,7.999],[753,346,3.04,8.153],[773,360,3.115,8.25]],
    [...flanks([163,723],65,592,759,.242),...flanks([338,548],44,659,749,.223),
     [444,75,589,753,.293],[444,29,652,740,.128]],5.66);
  course(14.91,16.07,[[494,219,2.395,6.055],[509,243,2.518,6.144],
    [548,263,2.683,6.28],[556,255,2.71,6.34],[593,259,2.73,6.496],
    [615,269,2.821,6.552]],[[444,41,495,595,.263],...flanks([272,609],29,524,615,.204)],5.58);
  course(16,17.217,[[403,204,2.223,5.995],[424,205,2.168,5.795],
    [466,205,2.191,5.805],[487,216,2.302,5.974],[503,219,2.337,5.942]],
    flanks([298,443,591],27,411,485,.165),5.32);
  for(const s of [-1,1]){
    pavilion(b,chart,s<0?[73,747,240,969]:[645,747,811,969],
      s*2.591,10.077,10.729,1.634,2.255,9.469,false);
    pavilion(b,chart,s<0?[107,589,227,750]:[661,589,780,750],
      s*2.146,12.876,7.926,1.21,1.938,7.182,false);
  }
  torana(b,(x,y)=>[x/887,y/1774],[225,5,660,412],0,17.15,6.029,4.83,3.89,5.39,
    [[0,.903],[.086,.964],[.18,.94],[.31,.99],[.48,.905],[.58,.78],
     [.713,.6],[.763,.441],[.852,.307],[.935,.23],[.96,.125],[1,.024]]);
}

function keralantakanEnd(b,profiles){
  const chart={cx:512,width:1024,height:1536};
  const course=(...args)=>story(b,chart,...args);
  course(7.41,9.18,[[1279,493,4.85,11.935],[1293,504,5.07,12.171],
    [1332,504,5.27,12.292],[1341,504,5.26,12.235],[1356,495,5.16,12.095],
    [1384,495,5.15,12.082],[1396,492,5.05,12.17],[1407,492,5.08,12.11],
    [1422,465,4.99,11.964],[1451,463,4.77,11.862],[1478,446,4.68,11.672]],[],11.24);
  // The gopuram has five diminishing setbacks. Re-use a narrower section
  // of the bull frieze on the short penultimate floor under the seated ganas.
  const tiers=[
    [[[1034,393],[1056,448],[1098,486],[1125,486],[1177,476],[1265,476],[1284,486]],
     [[80,59,1034,1261,.205],[211,61,1044,1279,.328],[342,61,1034,1264,.204],
      [518,79,1034,1276,.446],[702,57,1034,1263,.214],[836,56,1044,1272,.32],
      [953,46,1052,1268,.208],[517,47,1096,1221,.182]]],
    [[[779,344],[792,367],[832,429],[887,434],[991,429],[1039,442]],
     [[125,39,780,1023,.182],[232,57,797,1023,.275],[352,49,781,1021,.237],
      [521,72,779,1026,.371],[683,54,784,1024,.226],[795,53,799,1022,.269],
      [896,41,794,1021,.231]]],
    [[[577,215],[592,281],[619,332],[642,347],[740,350],[788,358]],
     [[236,66,590,760,.242],[372,49,591,755,.176],[514,62,582,776,.321],
      [661,53,591,769,.174],[789,59,601,767,.241]]],
    [[[830,224],[866,232],[979,239],[1034,245]],
     [[352,51,830,1023,.242],[520,69,830,1024,.329],[682,51,830,1023,.242]]],
    [[[452,223],[470,225],[549,225],[572,227],[590,230]],
     [[343,43,459,572,.223],[512,61,452,579,.28],[682,43,459,573,.223]]]
  ];
  for(const [i,{lo,hi,half,setback,core}] of profiles.entries()){
    const [rows,features]=tiers[i];
    course(lo-.017,hi+.012,rows,features,core-.15,v=>{
      const eave=.089*bell(v-.042,.034)+.067*bell(v-.178,.028);
      return [setback(v)+.016+eave,half(v)+.089+eave];
    });
  }
  for(const s of [-1,1]){
    // Seated figures, flanking bull niches and the lozenge-tiled cupolas.
    pavilion(b,chart,s<0?[142,1041,283,1269]:[763,1041,903,1269],
      s*2.827,9.374,11.21,1.392,2.833,9.943,true);
    pavilion(b,chart,s<0?[172,799,290,997]:[743,799,860,997],
      s*2.681,12.913,9.283,1.145,2.089,7.913,true);
    pavilion(b,chart,s<0?[159,575,307,742]:[717,575,865,742],
      s*2.494,15.383,7.613,1.279,1.526,6.557,false);
  }
  pavilion(b,chart,[423,1012,609,1267],0,9.299,11.396,1.758,3.145,9.328,true);
  pavilion(b,chart,[438,765,600,1004],0,12.828,9.39,1.597,2.513,7.484,true);
  pavilion(b,chart,[437,580,583,744],0,15.367,7.784,1.441,1.608,6.27,true);
  torana(b,(x,y)=>[x/1024,y/1536],[250,16,774,461],0,20.227,5.832,4.76,4.235,5.195,
    [[0,.88],[.07,.95],[.21,.906],[.36,.878],[.48,.833],[.56,.73],
     [.625,.633],[.68,.47],[.775,.425],[.82,.244],[.9,.152],[1,.016]]);
}

export function buildEnds(T,A,gate,stone,profiles){
  const name=profiles?'keralantakan-end':'rajarajan-end';
  const mat=A.photo(name,profiles?0xe1d1c1:0xe6c8aa,.027);
  mat.emissive.set(0x665b51);
  const north=A.group(gate,0,0,0,PI/2);
  const b=reliefBatch(T,north,mat,stone);
  if(profiles)keralantakanEnd(b,profiles);else rajarajanEnd(b);
  b.finish();
  const south=north.clone();
  south.rotation.y=-PI/2;
  gate.add(south);
  north.name='North elevation';
  south.name='South elevation';
}

