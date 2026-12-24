import {ashlar,buildEnds} from './gate-stone.js';
import {courts} from './precincts.js';

const {sin,cos,PI,abs,max,min,pow}=Math;
const TAU=2*PI;
const mix=(a,b,t)=>a+(b-a)*t;
function profile(stops,t){
  for(let i=1;i<stops.length;i++){
    const [a,x]=stops[i-1],[b,y]=stops[i];
    if(t<=b)return mix(x,y,max(0,(t-a)/(b-a)));
  }
  return stops.at(-1)[1];
}
const bell=(value,width)=>Math.exp(-((value/width)**2));

// The photograph provides UVs and fine relief. The architectural profile,
// setbacks and projecting pavilions are in world units, independent of view.
export function atelier(T,root){
  function add(parent,g,m,x=0,y=0,z=0){
    const mesh=new T.Mesh(g,m);
    mesh.position.set(x,y,z);
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }
  function group(parent,x=0,y=0,z=0,angle=0){
    const g=new T.Group();
    g.position.set(x,y,z);g.rotation.y=angle;parent.add(g);
    return g;
  }
  function photo(name,shade,amount){
    const map=new T.TextureLoader().load(new URL('./textures/'+name+'.jpg',import.meta.url).href);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=8;
    const m=new T.MeshStandardMaterial({color:shade,map,bumpMap:map,bumpScale:amount,roughness:.93,side:T.DoubleSide});
    // Retain photographed occlusion while reducing the second layer of direct light.
    m.emissiveMap=map;m.emissive.set(0x79716b);
    return m;
  }
  function surface(parent,m,nx,ny,point){
    const pos=[],uv=[],index=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const [x,y,z,s,t]=point(i/nx,j/ny);
      pos.push(x,y,z);uv.push(s,1-t);
      const k=j*(nx+1)+i;
      if(i&&j)index.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(index);g.computeVertexNormals();
    return add(parent,g,m);
  }
  function lathe(parent,m,points,x,y,z,sides=32){
    return add(parent,new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),sides),m,x,y,z);
  }
  return {add,group,photo,surface,lathe};
}

// Reference coordinates in the west elevation scaled to 1320 x 880.
// Correct the small tilt of the camera and convergence towards the ridge.
function westUV(x,y){
  return [(654+.021*(536-y)+x)/1320,(y+x*.018)/880];
}
const altitude=y=>8.45+(535-y)*.0316;
const across=(x,y)=>x*.0305*(1+.00026*(535-y));
const boxColor='#b79a78',ledge='#cca779',shade='#927355';

// A carved horseshoe shrine with an arched recess, flared scrollwork,
// stepped sill and the makara mask above it. The lip projects most at the rim.
function dormer(A,parent,mat,x,y,z,width,height,patch){
  const [left,top,right,bottom]=patch;
  const base=A.group(parent,x,y,z);
  const outline=v=>profile([[0,.93],[.10,1],[.32,.91],[.56,.79],[.73,.58],[.8,.36],[.93,.205],[1,.065]],v);
  function front(u,v){
    const p=(2*u-1)*outline(v),arc=Math.hypot(p,(v-.328)*2.14);
    const depth=.066+.085*bell(arc-.61,.22)+.068*bell(arc-.36,.067)+.075*bell(v-.11,.09)+.195*bell(v-.855,.145);
    return [p*width*.5,v*height,width*depth,mix(left,right,(p+1)*.5)/1320,mix(bottom,top,v)/880];
  }
  A.surface(base,mat,52,44,front);
  for(const edge of [0,1])A.surface(base,mat,2,42,(u,v)=>{
    const p=front(edge,v);p[3]+=(.5-u)*.018;
    p[2]=mix(-.085,p[2],edge?1-u:u);
    return p;
  });
  A.surface(base,mat,42,2,(u,v)=>{
    const p=front(u,0);p[2]=mix(-.085,p[2],v);return p;
  });
}

// Ashlar between the base pilasters. Select uninterrupted granite from
// the elevation, keeping visitors and the garden railing out of the wall.
function graniteBays(A,gate,s,footing,box){
  const end=A.group(gate,0,0,0,s*PI/2);
  const shaft=[-4.474,-3.84,-2.48,-1.33,1.33,2.48,3.84,4.474];
  for(let i=1;i<shaft.length;i++){
    if(i===4)continue;
    const l=shaft[i-1],r=shaft[i];
    const left=i%2?214:-276;
    A.surface(end,footing,12,25,(u,v)=>{
      const x=mix(l,r,u);
      const ledge=.087*bell(v-.055,.045)+.078*bell(v-.882,.063);
      return [x,4.14+3.09*v,11.337+ledge,...westUV(left+u*33,mix(644,566,v))];
    });
    if(i===7)continue;
    for(const [height,w,h,d] of [[4.278,.413,.13,.415],[4.391,.343,.09,.362],
      [6.847,.396,.109,.351],[7.017,.501,.119,.43],[7.385,.65,.123,.581]]){
      box(s*11.417,height,r,d,h,w,boxColor);
    }
  }
  for(const d of [-1,1]){
    // Carry the pronounced roll of the plinth around both ends.
    A.surface(end,footing,32,36,(u,v)=>{
      const y=1.83+2.276*v;
      const z=profile([[1.83,12.237],[1.93,12.242],[1.955,11.982],[2.403,11.98],
        [2.462,12.054],[2.673,12.046],[2.705,11.848],[2.991,11.848],
        [3.03,11.676],[3.438,11.776],[3.68,11.662],[4.106,11.612]],y)
        +.152*bell(y-3.64,.129);
      return [d*mix(.014,4.697,u),y,z,...westUV(d*mix(167,356,u),mix(752,662,v))];
    });
    A.surface(end,footing,37,14,(u,v)=>[d*mix(.015,4.976,u),v*1.747,12.143,
      ...westUV(207+u*174,mix(801,757,v))]);
    const f=A.group(gate,0,0,0,d<0?PI:0);
    for(const [lo,hi] of [[2.053,4.63],[5.688,8.44],[8.44,11.29]]){
      const left=lo<3?178:lo<7?-275:210;
      A.surface(f,footing,32,23,(u,v)=>[
        s*mix(lo,hi,u),4.148+3.118*v,4.497+.063*bell(v-.053,.029),
        ...westUV(left+u*57,mix(641,561,v))]);
    }
    for(let j=0;j<2;j++){
      A.surface(f,footing,37,14,(u,v)=>[
        s*(2.054+5.03*(j+u)),v*1.734,5.012,...westUV(206+(j?1-u:u)*181,mix(799,758,v))]);
    }
  }
}

export function buildKeralantakan(T,root,{materials,block,put}){
  const z=courts[1].east;
  const A=atelier(T,root),gate=A.group(root,0,0,z);
  gate.name='Keralantakan · outer gopuram';
  const west=A.photo('keralantakan-west',0xdad1c6,.033);
  const east=A.photo('keralantakan-east',0xc7d1d7,.022);
  const niches=A.photo('keralantakan-sides',0xb5a597,.024);
  niches.emissive.set(0x47413c);
  const footing=west.clone();footing.emissive.set(0x362d28);footing.color.set(0xbdb2ad);
  const granite=materials.trim.clone();granite.color.set(0xc5a480);
  const dark=new T.MeshStandardMaterial({color:0x28201b,roughness:.91});
  const box=ashlar(T,gate,materials,put,z,boxColor);
  const reliefScale=matchMedia('(pointer:coarse)').matches? .66 : 1;
  const segment=n=>Math.ceil(n*reliefScale);
  const faces=[A.group(gate),A.group(gate,0,0,0,PI)];
  faces[0].name='East · Shiva and Kali';
  faces[1].name='West · Vishnu and Narasimha';

  // Granite adhisthana. Leave the opening clear all the way through the
  // base and bring the masonry back to the line of the tall slit windows.
  for(const s of [-1,1]){
    const left=2.04;
    block(s*7.1,z,10.12,10.12);
    let y=0;
    for(const [h,r,d,tint] of [[1.73,12.12,4.99,'#af8461'],[.19,12.21,5.08,ledge],
      [.54,11.95,4.9,shade],[.23,12,5,ledge],[.31,11.81,4.86,boxColor],
      [.39,11.61,4.71,boxColor],[.10,11.68,4.79,shade],[.28,11.55,4.74,ledge],
      [.14,11.54,4.71,shade],[.19,11.57,4.72,boxColor],[3.19,11.31,4.48,'#a58061'],
      [.22,11.47,4.6,ledge],[.38,11.58,4.71,boxColor]]){
      box(s*(left+r)/2,y+h/2,0,r-left,h,2*d,tint,h>1?'wall':'trim');
      y+=h;
    }
    for(const d of [-1,1]){
      // Rounded moulding above the inscribed foundation.
      const roll=new T.CylinderGeometry(.183,.183,9.55,20);
      roll.rotateZ(PI/2);
      A.add(gate,roll,granite,s*6.845,3.63,d*4.74);
      for(const x of [2.51,3.76,4.58,5.88,7.14,8.43,9.32,10.53,11.06]){
        box(s*x,5.83,d*4.554,.27,3.05,.265,boxColor);
        box(s*x,7.14,d*4.66,.51,.195,.388,shade);
        box(s*x,7.32,d*4.68,.66,.18,.49,ledge);
      }
      // The east side has blind niches. The two grilled vents face the garden.
      if(d===-1){
        const x=s*5.15;
        A.add(gate,new T.BoxGeometry(.64,1.98,.075),dark,x,5.42,-4.57);
        for(let j=-1;j<=1;j++)box(x+j*.16,5.42,-4.62,.026,1.98,.035,'#463329','metal');
        for(let j=0;j<5;j++)box(x,4.60+.39*j,-4.627,.66,.029,.035,'#392519','metal');
      }
      for(const x of [2.45,6.12,9.1,10.99]){
        box(s*x,7.61,d*4.63,.83,.53,.92,shade);
        box(s*x,7.85,d*4.74,1.16,.19,1.05,ledge);
      }
    }
    // Stone shutters and mouldings from the granite base in the survey
    // photograph, bounded above the visitors and below the openings.
    for(const f of faces){
      const widths=[[1.8,12.18],[2.09,11.95],[2.65,12.01],[3,11.85],[3.5,11.65],[4.12,11.57]];
      const ends=[[1.8,5.1],[2,5.11],[2.03,4.94],[2.41,4.94],[2.46,5.02],
        [2.69,5.02],[2.72,4.87],[3.34,4.87],[3.42,4.82],[3.6,4.95],[3.78,4.83],[4.1,4.77]];
      A.surface(f,footing,72,72,(u,v)=>{
        const h=mix(1.81,4.09,v),x=mix(2.066,profile(widths,h),u);
        return [x*s,h,profile(ends,h)+.031,...westUV(s*mix(77,371,u),mix(751,663,v))];
      });
    }
    // Shallow bossed joints, interrupted at the door jambs.
    for(const d of [-1,1])for(const h of [.46,1.16,2.48,3.05,5.1,5.86,6.59]){
      const depth=h<1.73?5:h<2.69?4.91:h<4?4.87:4.494;
      for(let j=0;j<19;j++){
        const x=2.37+j*.48;
        if(h>4 && abs(x-5.15)<.41)continue;
        put('small',s*x,h,z+d*depth,.093,.092,.078,'#aa8664');
      }
    }
    // The deep portal is roofed with successive granite beams on brackets.
    for(const dz of [-4.13,-2.22,0,2.22,4.13]){
      box(s*1.893,7.02,dz,.49,.36,.62,shade);
      box(s*1.855,7.32,dz,.65,.29,.73,boxColor);
      box(s*1.89,3.44,dz,.32,6.88,.475,'#a08367');
    }
    graniteBays(A,gate,s,footing,box);
    const shrine=A.group(gate,s*11.4,4.06,0,s*PI/2);
    shrine.name=s<0?'South - Dakshinamurti':'North - Brahma';
    box(s*11.45,5.66,0,.45,3.19,1.91,boxColor);
    A.surface(shrine,niches,50,80,(u,v)=>{
      const a=2*u-1;
      const frame=.164*bell(abs(a)-.83,.15)+.104*bell(v-.92,.08);
      const body=.21*bell(a,.46)*bell(v-.51,.44);
      return [a*.912,v*3.14,.29+max(frame,body),.004+.491*u+(s>0?.5:0),.995-.99*v];
    });
    for(const y of [4.08,7.22])box(s*11.65,y,0,.66,.17,2.14,ledge);
    for(const k of [-3.84,-2.48,-1.33,1.33,2.48,3.84]){
      box(s*11.36,5.8,k,.32,3.12,.29);
      box(s*11.42,7.26,k,.42,.28,.58,ledge);
    }
  }
  for(const dz of [-4.13,-2.22,0,2.22,4.13])box(0,7.52,dz,4.36,.36,.87,shade);
  box(0,7.98,0,23.59,.61,9.84,shade);
  box(0,8.32,0,24.01,.21,10.27,ledge);
  box(0,8.52,0,24.23,.24,10.41,boxColor);
  // The carved, rolling lip runs continuously across the gate.
  for(const f of faces)A.surface(f,west,144,10,(u,v)=>{
    const x=mix(-391,391,u),y=mix(534,512,v);
    return [12.16*(2*u-1),altitude(y),5.21-.39*v*v,...westUV(x,y)];
  });

  // Five setbacks traced from the elevation. Rows are ordered bottom up.
  // Control points give image-space half width and depth of the roof eaves.
  const profiles=[];
  const stories=[
    [513,398,4.54,[[0,355],[.54,352],[.68,333],[.79,306],[1,299]]],
    [398,319,3.99,[[0,296],[.3,279],[.44,249],[.78,238],[1,232]]],
    [319,262,3.48,[[0,231],[.31,226],[.47,214],[.94,204],[1,195]]],
    [262,209,2.99,[[0,198],[.47,191],[.75,177],[1,168]]],
    [209,160,2.48,[[0,172],[.51,168],[1,166]]]
  ];
  for(const [level,[bottom,top,depth,stops]] of stories.entries()){
    const h=altitude(top)-altitude(bottom);
    const half=v=>across(profile(stops,v),mix(bottom,top,v));
    const setback=v=>depth+.16*bell(v-.065,.085)-.14*v;
    const core=half(1)-.08;
    box(0,altitude(bottom)+h/2,0,core*2,h+.025,depth*2-.41,boxColor);
    for(const [index,f] of faces.entries()){
      const firstEast=index===0&&level===0;
      const material=west;
      if(firstEast){
        // Preserve the aspect of each scene and the straight central grille.
        const bays=[
          [-8.76,-6.46,.002,.14,.25],[-6.45,-1.02,.14,.443,.05],
          [-1.02,1.02,.443,.557,.25],[1.02,6.45,.557,.86,.05],[6.46,8.76,.86,.998,.25]
        ];
        for(const [a,b,lo,hi,advance] of bays){
          const panel=(u,v)=>{
            const x=mix(a,b,u);
            const d=depth+.49+advance+.14*bell(v-.7,.12)
              +(a===-1.02?0:.118*sin(PI*u)*sin(PI*v));
            return [x,altitude(bottom)+h*v,d,mix(lo,hi,u),.99-v*.98];
          };
          A.surface(f,east,50,42,panel);
          for(const edge of [0,1])A.surface(f,granite,2,18,(u,v)=>{
            const p=panel(edge,v);p[2]-=(edge?u:1-u)*1.14;p[3]=u*.42;p[4]=v;return p;
          });
          for(const edge of [0,1])A.surface(f,east,22,2,(u,v)=>{
            const p=panel(u,edge);p[2]-=(edge?v:1-v)*1.16;return p;
          });
        }
        for(const side of [-1,1]){
          box(side*7.57,altitude(top)+.25,4.35,2.41,.53,1.91,boxColor);
          box(side*7.57,altitude(top)+.56,4.4,2.71,.21,2,ledge);
          dormer(A,f,west,side*7.57,altitude(top)+.59,5.12,2.56,2.47,[394,307,478,400]);
        }
      }
      const elev=(u,v)=>{
        const x=(2*u-1)*half(v),a=abs(x)/half(v);
        const centre=.24*bell(a,.28);
        const pavilion=.24*bell(a-.714,.114);
        const detail=.048*cos(a*PI*12)*sin(v*PI)**2*min(1,a*8);
        const front=setback(v)+centre+pavilion+detail;
        const uv=westUV((2*u-1)*profile(stops,v),mix(bottom,top,v));
        return [x,altitude(bottom)+v*h,front,...uv];
      };
      A.surface(f,material,segment(202-level*17),segment(level?38:68),elev);
      // Close the projecting cornices above and below each relief.
      for(const v of [0,1])A.surface(f,material,100,2,(u,t)=>{
        const p=elev(u,v);p[2]=mix(depth-.84,p[2],v?1-t:t);return p;
      });
    }
    profiles.push({lo:altitude(bottom),hi:altitude(top),half,setback,core});
  }
  buildEnds(T,A,gate,granite,profiles);
  buildRoof(T,A,gate,faces,west,granite,box,put,z);
  garden(T,A,gate,box,put,z,block);
  box.finish();
}

function buildRoof(T,A,gate,faces,west,granite,box,put,z){
  // The raised central mask overlaps the middle of the seven ridge pots.
  // Small flanking kudus sit below the crest on each face.
  const roofY=altitude(160);
  const roofPatch=(u,v)=>westUV(mix(-141,141,u),mix(153,102,v));
  const big=[394,307,478,400],small=[718,392,778,455];
  for(const f of faces){
    for(const side of [-1,1]){
      if(f===faces[1])dormer(A,f,west,side*7.07,altitude(401),4.27,2.62,2.96,big);
      dormer(A,f,west,side*5.48,altitude(323),3.78,2.14,2.26,[456,248,528,321]);
      dormer(A,f,west,side*4.45,altitude(264),3.26,1.58,1.65,[498,205,552,262]);
      dormer(A,f,west,side*3.38,altitude(210),2.91,1.31,1.14,[535,176,578,207]);
      dormer(A,f,west,side*9.02,altitude(405),4.05,1.65,1.84,[345,342,397,398]);
      // Project the end pavilions beyond the first row of stucco groups.
      const pavilion=A.group(f,side*9.53,altitude(513),4.22);
      box(side*9.04,altitude(513)+1.05,(f===faces[0]?1:-1)*4.14,2.32,2.13,1.11,boxColor);
      A.surface(pavilion,west,28,26,(u,v)=>{
        const w=2.66*(v<.68?1:Math.sqrt(max(0,1-((v-.68)/.32)**2)));
        const d=.56+.19*cos((u-.5)*PI)+.14*bell(v-.65,.05);
        return [(u-.5)*w,v*2.7,d,(325+(u-.5)*w*19)/1320,(501-v*74)/880];
      });
      dormer(A,f,west,side*3.02,roofY-.12,2.22,1.16,1.03,small);
    }
    dormer(A,f,west,0,altitude(324),3.87,2.42,2.67,[620,236,701,322]);
    dormer(A,f,west,0,roofY-.22,2.25,2.25,2.95,[626,80,699,169]);
    A.surface(f,west,110,12,(u,v)=>[(2*u-1)*5.72,roofY-.28+.44*v,
      2.18+.055*sin(TAU*v),...westUV(mix(-158,158,u),mix(166,147,v))]);
  }
  // Rounded shala. Map the actual diamond lattice over the two slopes
  // and crest, with separate bead courses and flaring end scrolls.
  for(const side of [-1,1]){
    A.surface(gate,west,132,36,(u,v)=>{
      const a=v*PI/2;
      return [side*(2*u-1)*5.37,roofY+.1+3.35*sin(a),side*2.14*pow(cos(a),1.08),...roofPatch(u,v)];
    });
    const end=A.group(gate,side*5.32,roofY,0,side*PI/2);
    A.surface(end,west,58,32,(u,v)=>{
      const a=(u-.5)*PI;
      return [2.14*pow(abs(sin(a)),1.08)*Math.sign(a),3.35*cos(a)*v+.1,.02+.13*cos(3*a),...roofPatch(u,v)];
    });
    // Swept wing tips and lobes on the two gable ends.
    for(const dir of [-1,1]){
      const wing=A.group(end,dir*1.72,.16,.03);
      A.surface(wing,west,28,36,(u,v)=>{
        const a=(u-.5)*PI;
        const r=.64*pow(1-v,.34)*(.89+.125*cos(v*44));
        return [dir*(r*sin(a)-.75*v*v),v*4.18,.23+r*cos(a)+.16*v,
          ...westUV(-158+u*12,147-v*38)];
      });
      A.surface(wing,west,25,24,(u,v)=>{
        const r=.23*(1-v*v);
        return [dir*(-.53-.56*v+r*cos(u*TAU)),3.58+.59*v,.27-.8*v+r*sin(TAU*u),
          ...westUV(-143+u*22,145-19*v)];
      });
    }
  }
  box(0,roofY+3.69,0,10.44,.58,.27,ledge);
  box(0,roofY+3.98,0,10.63,.13,.33,ledge);
  const pot=new T.MeshStandardMaterial({color:0xc48f5b,roughness:.71});
  const tip=new T.MeshStandardMaterial({color:0x493828,roughness:.58});
  for(const x of [-3.92,-2.64,-1.32,0,1.32,2.64,3.92]){
    A.lathe(gate,pot,[[.18,0],[.23,.05],[.27,.13],[.32,.22],[.318,.29],[.275,.36],[.18,.425],[.13,.45],[.16,.49],[0,.49]],x,roofY+4.017,0).scale.set(1.14,1.39,1.14);
    A.lathe(gate,tip,[[.105,0],[.102,.058],[.055,.103],[0,.163]],x,roofY+4.68,0,16).scale.setScalar(1.29);
  }
  for(let i=-23;i<=23;i++)put('round',i*.216,roofY+4.036,z,.159,.133,.158,ledge);
}

// Main sanctuary. This tower has a single octagonal shikhara and kalasha,
// distinct from the elongated roof above the outer gateway.
export function buildVimanaCrown(T,root,x,y,z,materials,nandi){
  const A=atelier(T,root),crown=A.group(root,x,y,z);
  crown.name='Sri Vimana · octagonal shikhara';
  const photo=A.photo('vimana-crown',0xece9e1,.016);
  photo.emissive.set(0x989b9c);
  const bullShape=miniature(T,nandi);
  const stone=materials.trim.clone();stone.color.set(0xc7a882);
  const brass=new T.MeshStandardMaterial({color:0xdda035,metalness:.43,roughness:.32});
  const rim=new T.MeshStandardMaterial({color:0x563b1e,metalness:.46,roughness:.46});
  const oct=(points)=>A.lathe(crown,stone,points,0,0,0,8).rotation.y=PI/8;
  A.add(crown,new T.BoxGeometry(7.82,.45,7.82),stone,0,.15,0);
  oct([[3.41,.31],[3.54,.49],[3.55,.66],[3.31,.83],[3.31,2.04],[3.67,2.14],
    [3.85,2.38],[3.73,2.55],[3.6,2.65],[3.55,2.84],[3.4,2.92]]);
  const rAt=v=>3.63*Math.sqrt(max(.001,1-v*v));
  for(let i=0;i<8;i++){
    const panel=A.group(crown,0,0,0,i*PI/4);
    // Eight planar facets carrying the lozenge tiles and applied pendants.
    A.surface(panel,photo,40,40,(u,v)=>{
      const r=rAt(v),a=(u-.5)*2;
      return [a*r*sin(PI/8),2.8+3.04*v,r*cos(PI/8),
        (323+82*(u-.5))/870,(333-v*82-17*(u-.5))/696];
    });
    A.surface(panel,photo,40,16,(u,v)=>[(u-.5)*2.72,.58+1.53*v,3.12,
      (470+97*(u-.5))/870,(523-v*76)/696]);
    const large=i%2===0;
    const size=large?2.9:1.78;
    // Relief follows the feathered crest and the scrolls of the real kudu.
    const edge=v=>profile([[0,.94],[.24,1],[.45,.91],[.62,.71],[.8,.49],[1,.018]],v);
    const crest=(u,v)=>{
      const a=(2*u-1)*edge(v);
      const d=.21*bell(Math.hypot(a,(v-.21)*2)-.55,.21)+.23*bell(v-.64,.15);
      return [a*size*.5,2.38+v*size*1.08,3.53-.72*v*v+d,
        (478+78*a)/870,(397-163*v)/696];
    };
    A.surface(panel,photo,44,48,crest);
    for(const s of [0,1])A.surface(panel,stone,2,40,(u,v)=>{
      const p=crest(s,v);p[2]-=1.08*(s?u:1-u);p[3]=u*.46;p[4]=v;return p;
    });
    // Pairs of couchant bulls guard the corners of the square platform.
    if(large)for(const side of [-1,1]){
      const bull=A.add(panel,bullShape,stone,side*2.67,.372,3.41);
      bull.scale.setScalar(.225);
      bull.rotation.y=-side*PI/2;
    }
  }
  oct([[.98,5.71],[.87,5.9],[.63,6.02],[.48,6.05]]);
  A.lathe(crown,brass,[[.27,0],[.37,.1],[.39,.19],[.24,.29],[.33,.36],[.51,.48],
    [.614,.65],[.64,.79],[.614,.96],[.53,1.08],[.27,1.19],[.23,1.23],[.29,1.32],
    [.3,1.43],[.19,1.51],[.34,1.59],[.32,1.76],[.17,2.14],[.06,2.39],[0,2.52]],0,5.99,0,56);
  for(const [r,h] of [[.642,6.8],[.367,7.56]])A.lathe(crown,rim,[[r-.02,0],[r,.022],[r,.062],[r-.04,.092]],0,h,0,48);
}


// West approach. A paved central walk separates two lightly worn lawns.
// The path and the low edging stay walkable, with openings at both ends.
function garden(T,A,gate,box,put,z,block){
  const grass=new T.TextureLoader().load(new URL('./textures/outer-lawn.jpg',import.meta.url).href);
  grass.colorSpace=T.SRGBColorSpace;
  grass.wrapS=grass.wrapT=T.RepeatWrapping;
  grass.repeat.set(5.7,4.2);
  grass.anisotropy=8;
  const turf=new T.MeshStandardMaterial({map:grass,bumpMap:grass,bumpScale:.014,color:0xb8ba9a,roughness:1});
  turf.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 patchColor=texture2D(map,vMapUv*.126+vec2(.31,.04)).rgb;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.159,.097,.047),
        .47*smoothstep(.17,.44,patchColor.r));
    `);
  };
  for(const side of [-1,1]){
    const g=new T.PlaneGeometry(25.3,18.9);
    g.rotateX(-PI/2);
    const lawn=A.add(gate,g,turf,side*14.87,.026,-15.63);
    lawn.castShadow=false;
    for(let i=0;i<21;i++)box(side*2.13,.066,-6.63-i*.9,.179,.134,.894,'#bfa482');

    // Dark painted railings, with short gaps where the paths cross.
    for(let i=0;i<12;i++){
      if(i===2 || i===3)continue;
      const d=-7.36-i*1.46;
      block(side*2.228,z+d,.042,1.46);
      for(const y of [.19,.746])box(side*2.228,y,d,.036,.034,1.47,'#314538','metal');
      for(let j=0;j<8;j++){
        const h=j===0?.875:.804;
        put('shaft',side*2.228,h*.5,z+d+.73-j*.1825,.028,h,.028,'#324532','metal');
      }
    }
    put('shaft',side*2.228,.43,z-24.15,.041,.86,.041,'#314538','metal');
  }
}

// Cluster the pavilion carving into a single low-resolution mesh shared
// by the eight small stone Nandis. Preserve the flat base while averaging.
function miniature(T,source){
  const p=source.attributes.position,index=source.index.array;
  const cells=new Map(),ids=new Uint32Array(p.count),positions=[],faces=[],uv=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const key=Math.round(x*7)+64*Math.round(y*7)+4096*Math.round(z*7);
    let cell=cells.get(key);
    if(!cell){
      cell={id:cells.size,x:0,y:0,z:0,count:0};
      cells.set(key,cell);
    }
    cell.x+=x;cell.y+=y;cell.z+=z;cell.count++;
    ids[i]=cell.id;
  }
  for(const cell of cells.values()){
    const x=cell.x/cell.count,y=cell.y/cell.count,z=cell.z/cell.count;
    positions.push(x,max(0,y),z);uv.push((x+z)*.23,y*.23);
  }
  for(let i=0;i<index.length;i+=3){
    const a=ids[index[i]],b=ids[index[i+1]],c=ids[index[i+2]];
    if(a!==b&&b!==c&&a!==c)faces.push(a,b,c);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}
