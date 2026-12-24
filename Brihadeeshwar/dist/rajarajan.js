import {courts} from './precincts.js';
import {atelier} from './keralantakan.js';

const {PI,sin,cos,abs}=Math;
const mix=(a,b,t)=>a+(b-a)*t;

// Coordinates refer to the two full elevations at half resolution. Rectify
// camera roll once, then give each piece of masonry its own bounded UVs.
const eastUV=(x,y)=>[x/1200,(y+.019*(x-564))/860];
const westUV=(x,y)=>[x/752,(y-.017*(x-386))/575];
const sideUV=(x,y)=>[x/780,y/2140];

// Silhouettes traced in the two individual 1:1 guardian crops. The hand,
// club, lifted foot and supporting leg remain distinct in the shadow gaps.
const keepers=[
  {origin:[410,910],base:451,center:144,
   outline:[[65,450],[75,425],[68,406],[57,385],[64,373],[54,385],[59,340],
    [70,299],[56,271],[52,244],[35,218],[41,191],[55,190],[74,224],[91,210],
    [101,183],[52,182],[31,177],[32,137],[23,114],[35,96],[49,99],[62,95],
    [55,114],[59,133],[53,154],[99,147],[108,133],[121,129],[128,98],
    [146,69],[161,38],[160,23],[168,14],[182,13],[189,22],[184,34],[178,38],
    [190,74],[185,92],[169,109],[164,134],[169,146],[183,137],[195,146],
    [193,157],[179,162],[209,174],[216,188],[224,183],[216,156],[214,132],
    [224,127],[231,140],[242,119],[252,124],[250,147],[241,160],[262,197],
    [257,215],[234,217],[209,208],[196,238],[178,259],[192,293],[187,307],
    [199,318],[218,305],[233,316],[226,333],[209,341],[217,377],[225,450],
    [111,450],[116,415],[140,399],[144,363],[174,335],[156,304],[142,286],
    [112,285],[97,362],[88,376],[103,408],[100,428],[120,438],[129,451]],
   layers:[
    [[108,145],[120,126],[123,105],[143,77],[165,36],[180,39],[189,83],[167,115],[162,141],[151,157],[131,157]],
    [[169,163],[194,168],[207,190],[202,213],[193,240],[176,254],[178,231],[162,238],[167,220],[186,209],[178,195]],
    [[66,267],[76,251],[112,242],[164,255],[180,273],[191,313],[209,316],[227,309],[231,325],[182,353],[172,335],[151,306],[145,284],[78,289]]
   ]},
  {origin:[1540,910],base:461,center:134,
   outline:[[58,461],[61,435],[45,393],[41,356],[53,337],[41,301],[37,246],
    [31,222],[45,183],[40,145],[24,122],[28,101],[41,104],[55,121],[62,111],
    [67,131],[58,149],[59,174],[78,187],[95,165],[87,153],[94,120],[105,82],
    [107,55],[100,49],[106,39],[121,38],[127,45],[120,55],[148,98],[162,138],
    [167,151],[174,144],[181,158],[198,174],[209,181],[199,158],[195,123],
    [207,116],[222,132],[230,128],[225,156],[249,188],[251,207],[235,220],
    [215,213],[199,204],[184,192],[174,218],[206,237],[219,265],[212,296],
    [213,338],[234,352],[235,384],[215,385],[211,413],[209,432],[224,452],
    [216,461],[124,461],[128,414],[136,382],[147,379],[156,408],[168,362],
    [177,331],[171,303],[130,294],[107,352],[101,365],[92,405],[104,420],[111,458]],
   layers:[
    [[95,154],[97,116],[108,69],[118,55],[148,106],[157,136],[152,163],[140,176],[121,169],[108,158]],
    [[47,230],[58,214],[112,202],[166,170],[185,169],[197,186],[174,215],[134,230],[88,228],[72,256],[67,271],[53,254]],
    [[43,315],[90,334],[103,274],[118,260],[180,236],[211,251],[218,276],[188,294],[125,292],[104,352],[88,369],[55,352]]
   ]}
];

export function buildRajarajan(T,root,{put,block,materials}){
  const A=atelier(T,root),z=courts[2].east,gate=A.group(root,0,0,z);
  gate.name='Rajarajan Tiruvasal';
  const east=A.photo('rajarajan-east',0xc4c5c6,.012);
  const west=A.photo('rajarajan-west',0xe1d6cb,.014);
  const side=A.photo('rajarajan-side',0xe4d2bd,.013);
  const shrine=west.clone();
  shrine.color.set(0xc4b6a3);
  shrine.emissive.set(0x362e29);
  const stone='#a58465',clay='#b59471',edge='#c6a883',dark='#785e47';
  const box=(x,y,d,w,h,l,c=stone,m='trim')=>put('box',x,y,z+d,w,h,l,c,m);
  const jamb=2.02;
  const terra=materials.trim.clone();terra.color.set(0xd3ae82);
  const reveal=materials.trim.clone();reveal.color.set(0x98734e);
  const faces=[{s:1,m:east,uv:eastUV},{s:-1,m:west,uv:westUV}];
  const courtyard={s:-1,m:shrine,uv:westUV};
  const ends=[-1,1].map(s=>({s,m:side,uv:sideUV}));
  for(const f of [...faces,...ends,courtyard]){
    f.group=A.group(gate,0,0,0,f.m===side?f.s*PI/2:f.s===1?0:PI);
    f.xyz=[];f.tex=[];f.index=[];
  }

  // Flat picture faces never span a setback. The returns and undersides
  // are solid, independently lit stone. Batch the plaques per elevation.
  function plaque(f,x,y,d,w,h,rect){
    const [l,t,r,b]=rect,i=f.xyz.length/3;
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const [a,c]=f.uv(mix(l,r,u),mix(b,t,v));
      f.xyz.push(x+w*(u-.5),y+h*v,d);
      f.tex.push(a,1-c);
    }
    f.index.push(i,i+1,i+2,i,i+2,i+3);
  }
  // Cut a closed, bevelled outline in stone. Map only the front face to
  // the sculpture. The cut edges use real scale granite grain.
  function carving(f,points,project,texture,d,thickness,bevel=.018){
    const path=new T.Shape(points.map(p=>new T.Vector2(...project(...p))));
    const g=new T.ExtrudeGeometry(path,{depth:thickness,bevelEnabled:true,
      bevelSegments:2,bevelThickness:bevel,bevelSize:bevel,curveSegments:5});
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      if(i<g.groups[0].count){
        const [u,v]=texture(p.getX(i),p.getY(i));uv.setXY(i,u,1-v);
      }else uv.setXY(i,uv.getX(i)*.54,uv.getY(i)*.54);
    }
    A.add(f.group,g,[f.m,reveal],0,0,d-thickness);
  }
  // The massive granite piers are stepped solid courses like Keralantakan.
  // Keep a continuous jamb at the passage and leave both niches recessed.
  const pier=(dir,a,b,lo,hi,depth,c,m='trim')=>
    box(dir*(a+b)/2,(lo+hi)/2,0,b-a,hi-lo,depth*2,c,m);
  for(const dir of [-1,1]){
    block(dir*(jamb+11.65)/2,z,11.65-jamb,9.44);
    block(dir*5.86,z-5.08,4.46,1.35);
    for(const [lo,hi,r,d,c] of [
      [0,.17,11.64,4.66,dark],[.17,.31,11.58,4.57,edge],[.31,2.14,11.46,4.43,stone],
      [2.14,2.24,11.54,4.54,dark],[2.24,2.45,11.65,4.72,clay],[2.45,2.56,11.57,4.63,edge],
      [2.56,2.74,11.39,4.47,stone],[2.74,2.86,10.8,4.29,dark],[2.86,3.39,10.64,4.17,stone],
      [3.39,3.51,10.72,4.23,clay],[3.51,3.61,10.67,4.21,edge]
    ])pier(dir,jamb,r,lo,hi,d,c);
    // Individual narrative panels divided by slightly proud stone stiles.
    const panels=[[1711,1515,1825,1660],[1892,1518,1993,1668],[2006,1522,2126,1672],[2135,1526,2274,1675],[480,1496,620,1654]];
    for(let i=0;i<7;i++){
      const x=dir*(2.73+1.338*i);
      const [l,t,r,b]=panels[(dir>0?i:10-i)%panels.length];
      plaque(faces[0],x,.389,4.448,1.214,1.655,[l/2,(t-.019*(l-1128))/2,r/2,(b-.019*(r-1128))/2]);
      box(x+dir*.646,1.21,4.451,.109,1.795,.15,clay);
      box(x+dir*.646,2.025,4.49,.18,.15,.18,edge);
    }
    for(const off of [2.9,4.18,5.73,7.41,9.07,10.53]){
      box(dir*off,2.61,4.53,.19,.16,.24,clay);
      put('round',dir*off,2.695,z+4.57,.17,.16,.17,edge);
    }
    const inner=4.48,outer=7.36;
    pier(dir,jamb,10.28,3.61,8.72,3.28,dark,'wall');
    // Back wall to the courtyard, and shoulders on the approach side.
    box(dir*6.15,6.165,-3.58,8.26,5.11,.69,stone,'wall');
    for(const [a,b] of [[jamb,inner],[outer,10.28]]){
      box(dir*(a+b)/2,6.165,3.56,b-a,5.11,.73,stone,'wall');
      for(const [lo,hi,reach,c] of [[3.61,3.89,4.03,stone],[3.89,4.13,4.21,clay],
        [4.13,4.23,4.25,edge],[4.23,4.67,4.035,stone],[4.67,4.8,4.16,clay],
        [4.8,4.91,4.09,dark],[8.24,8.44,4.06,clay],[8.44,8.72,4.19,dark]]){
        box(dir*(a+b)/2,(lo+hi)/2,3.88+(reach-3.88)/2,b-a,hi-lo,reach-3.88,c);
      }
    }
    for(const s of [-1,1]){
      for(const a of s===1?[2.34,3.49,4.29,7.54,8.38,9.73,10.13]:[2.36,3.24,8.56,9.86]){
        const x=dir*a;
        box(x,6.59,s*3.976,.305,3.55,.279,clay);
        for(const [cy,w,h,l,c] of [[4.96,.458,.19,.358,edge],[5.13,.39,.15,.323,stone],
          [7.81,.398,.134,.35,stone],[7.97,.515,.19,.433,clay],[8.13,.64,.128,.458,edge],[8.31,.79,.2,.543,stone]]){
          box(x,cy,s*4.031,w,h,l,c);
        }
      }
    }
    // Small outer devakoshthas at the same level as the gatekeepers.
    plaque(faces[0],dir*9.07,4.93,3.953,.87,2.68,dir<0?[96,526,135,629]:[977,523,1014,626]);
    for(const y of [4.92,7.63])box(dir*9.07,y,4.025,1.08,.139,.37,edge);
    const keeper=keepers[dir<0?0:1];
    const {origin:[ox,oy],base,center,outline,layers}=keeper;
    const project=(px,py)=>[dir*5.92+(px-center)*.01105,3.62+(base-py)*.01108];
    const tex=(x,y)=>[(ox+center+(x-dir*5.92)/.01105)/2400,(oy+base-(y-3.62)/.01108)/1720];
    carving(faces[0],outline,project,tex,4.046,.824,.031);
    for(const layer of layers)carving(faces[0],layer,project,tex,4.094,.079,.009);
    box(dir*5.92,3.624,3.86,2.866,.125,1.14,clay);
    // The west sub-shrines step out of the gate. Each opening is framed by
    // independent jambs, a lintel and a stone sill, with a recessed interior.
    const x=dir*5.86;
    for(const [lo,hi,d,w,c] of [[0,.19,5.64,4.34,stone],[.19,.39,5.54,4.17,clay],
      [.39,.53,5.59,4.28,edge],[2.1,2.26,5.5,4.26,dark],[2.26,2.51,5.68,4.48,clay],
      [2.51,2.63,5.59,4.35,edge],[2.63,2.83,5.28,3.99,stone],[4.85,5.04,5.36,4.16,stone],
      [5.04,5.28,5.56,4.45,clay],[5.28,5.41,5.5,4.37,edge],[5.41,5.65,5.23,4.06,stone],
      [7.13,7.28,5.08,3.82,stone],[7.28,7.48,5.29,4.03,clay],[7.48,7.57,5.24,3.95,edge]]){
      box(x,(hi+lo)/2,-(d+3.89)/2,w,hi-lo,d-3.89,c);
    }
    for(const [lo,hi,end,w] of [[.53,2.1,5.365,4.05],[2.83,4.85,5.16,3.84]]){
      const y=(lo+hi)/2;
      box(x,y,-4.81,.924,hi-lo,.39,'#211914','metal');
      for(const j of [-1,1]){
        box(x+j*(w+.86)/4,y,-(end+3.87)/2,(w-.86)/2,hi-lo,end-3.87,stone,'wall');
        for(const a of [.53,w/2-.22]){
          box(x+j*a,y,-end,.179,hi-lo,.21,clay);
          box(x+j*a,hi-.134,-end,.352,.17,.345,edge);
        }
      }
    }
    box(x,6.39,-4.402,3.68,1.48,1.03,stone);
    for(const [y,h,d,w] of [[.58,.104,5.41,4.11],[2.79,.132,5.34,4.083],[4.7,.145,5.28,4.073],
      [5.67,.114,5.27,3.99],[6.99,.159,5.012,3.78]]){
      box(x,y,-d,w,h,.2,edge);
    }
    for(const j of [-1,1]){
      for(const [lo,hi,d] of [[.65,2.05,5.374],[2.88,4.66,5.168]]){
        const a=x+j*1.113;
        box(a,(lo+hi)/2,-d,1.09,hi-lo,.086,clay);
        box(a,hi-.1,-d-.058,1.146,.151,.158,stone);
      }
    }
    plaque(courtyard,-x,5.057,5.572,4.374,.211,dir>0?[138,363,271,372]:[508,360,637,368]);
    plaque(courtyard,-x,5.66,4.932,3.58,1.456,dir>0?[162,321,270,358]:[501,320,611,355]);
    for(const j of [-1,1])box(x+j*1.58,6.39,-4.96,.213,1.5,.195,clay);
    for(const a of [2.84,9.23]){
      const w=a<4?1.44:3.02;
      plaque(courtyard,dir*a,.36,4.448,w,1.73,dir<0?[20,479,136,525]:[650,482,746,527]);
      for(const j of [-1,1])box(dir*a+j*(w/2-.059),1.237,-4.477,.125,1.79,.14,clay);
    }
    for(const [lo,hi,d,r,c] of [[8.72,8.89,4.295,10.5,clay],[8.89,9.14,4.44,10.73,stone]]){
      pier(dir,jamb,r,lo,hi,d,c);
    }
  }
  // A coffered lintel in front of an arched iron fanlight. The doors stand
  // against the reveals, so the route to the Nandi pavilion stays clear.
  box(0,8.81,0,5.6,.63,8.37,dark);
  for(const dir of [-1,1]){
    for(const s of [-1,1]){
      for(const [y,w,h,d] of [[7.98,.41,.35,3.95],[8.26,.66,.24,4.03],[8.47,.86,.19,4.16]]){
        box(dir*(jamb-w*.33),y,d*s,w,h,.67,stone);
      }
      for(const depth of [1.65,3.07]){
        box(dir*2.02,4.16,s*depth,.23,8.32,.4,stone);
        box(dir*1.94,.57,s*depth,.32,1.14,.55,dark);
        box(dir*1.89,7.87,s*depth,.42,.8,.63,clay);
      }
    }
    box(dir*1.885,2.59,.16,.092,5.18,2.61,'#382920');
    for(let k=0;k<14;k++)box(dir*1.823,2.59,-1.09+k*.19,.041,5.1,.03,'#221912','metal');
    for(let k=0;k<6;k++){
      box(dir*1.8,.28+k*.92,.16,.061,.087,2.63,'#3c3026','metal');
      for(let i=0;i<8;i++)put('small',dir*1.755,.29+k*.92,z-.97+i*.32,.069,.075,.075,'#9b7443','metal');
    }
  }
  for(let i=-3;i<=3;i++)box(0,8.45,i*1.12,4.16,.22,.29,stone);
  const iron='#362c23';
  box(0,5.62,1.61,4.04,.13,.12,iron,'metal');
  put('arch',0,5.62,z+1.61,4.06,4.08,.49,iron,'metal');
  for(let j=-17;j<=17;j++){
    const x=j*.103,h=Math.sqrt(1.81**2-x*x);
    box(x,5.62+h/2,1.61,j===0 ? .089 : .027,h,.045,iron,'metal');
  }
  for(const dir of [-1,1])put('box',dir*.627,6.25,z+1.61,.074,1.81,.073,iron,'metal',0,-dir*PI/4);


  // Continuous eaves, with the carved fascia on the vertical edge only.
  box(0,8.923,0,6.1,.45,8.75,stone);
  for(const [y,w,h,l,c] of [[9.147,21.89,.13,9.13,dark],[9.32,22.24,.216,9.49,edge],
    [9.656,22.08,.47,9.35,clay],[9.926,21.84,.098,9.18,edge]]){
    box(0,y,0,w,h,l,c);
  }
  for(const f of faces)plaque(f,0,9.397,4.688,21.98,.482,
    f.s>0?[62,425,1044,451]:[76,265,694,282]);

  // Each upper storey has a solid core and separate projecting bays.
  // The dimensions of each photographic strip are constant along its width.
  // The central openings have real setbacks and straight jambs.
  const levels=[
    {lo:9.97,hi:13.08,d:3.53,half:7.78,mid:2.98,
     east:[564,43.2,292,411],west:[386,27.3,185,258],window:[.51,1.638]},
    {lo:13.08,hi:15.95,d:2.79,half:5.86,mid:2.28,
     east:[564,41.3,179,287],west:[385,26.1,114,182],window:[.463,1.31]},
    {lo:15.95,hi:17.16,d:2.165,half:5.55,mid:1.44,
     east:[564,40,140,176],west:[385,26.3,86,110]}
  ];
  function bay(f,x,bottom,w,h,front,back,rect){
    box(x*f.s,bottom+h/2,f.s*(front+back)/2,w,h,front-back,clay);
    plaque(f,x,bottom,front+.009,w,h,rect);
  }
  for(const [i,level] of levels.entries()){
    const {lo,hi,half,mid,d,window}=level;
    const h=hi-lo;
    box(0,lo+h/2,0,2*half,h,2*d,clay);
    for(const f of faces){
      const [cx,scale,t,b]=f.s>0?level.east:level.west;
      const rect=(l,r,lower=lo,upper=hi)=>[cx+l*scale,mix(b,t,(upper-lo)/h),cx+r*scale,mix(b,t,(lower-lo)/h)];
      const section=(l,r,a,b,dist)=>bay(f,(l+r)/2,a,r-l,b-a,dist,d-.09,rect(l,r,a,b));
      const front=d+.568;
      for(const sign of [-1,1]){
        const spans=i===0?[mid,4.18,7.78]:i===1?[mid,3.04,5.86]:[mid,half];
        for(let k=1;k<spans.length;k++){
          const a=spans[k-1],b=spans[k];
          section(sign>0?a:-b,sign>0?b:-a,lo,hi,d+(k===1 ? .14 : .385));
        }
      }
      if(window){
        const [r,height]=window;
        const top=lo+height;
        section(-mid,-r,lo,hi,front);
        section(r,mid,lo,hi,front);
        section(-r,r,top,hi,front);
        box(0,lo+height/2,f.s*(d+.025),2*r,height,.055,'#211812','metal');
        for(const dir of [-1,1]){
          box(dir*(r+.054),lo+height/2,f.s*(front+.039),.09,height,.136,edge);
        }
        box(0,top+.059,f.s*(front+.038),r*2+.32,.12,.178,edge);
        box(0,lo+.06,f.s*(front+.064),r*2+.38,.12,.188,stone);
      }else section(-mid,mid,lo,hi,front);
    }
    // Crisp projecting cornices wrap around all four faces.
    box(0,hi-.014,0,half*2+.19,.124,2*d+1.16,stone);
    box(0,hi+.056,0,half*2+.3,.083,2*d+1.26,edge);
    for(const f of ends){
      const rect=[[402,1017,599,1256],[228,704,319,908],[163,465,253,558]][i];
      plaque(f,0,lo,half+.01,d*2,h-.069,rect);
      for(const a of [-.81,-.35,.35,.81]){
        box(f.s*(half+.033),lo+h/2,d*a,.148,h,.17,clay);
      }
    }
  }

  // Small, stepped corner shrines stand free of the storey above them.
  const urn=[[.094,0],[.151,.05],[.097,.13],[.163,.19],[.17,.263],[.093,.32],[.086,.376],[0,.471]];
  for(const [level,base,x,w,d,h] of [[0,9.97,9.12,2.56,3.81,1.79],[1,13.08,6.61,1.47,3.027,1.285]]){
    for(const dir of [-1,1]){
      const cx=dir*x;
      box(cx,base+h/2,0,w,h,2*d,clay);
      box(cx,base+.097,0,w+.105,.194,2*d+.167,edge);
      box(cx,base+h-.13,0,w+.18,.205,2*d+.209,stone);
      for(const f of faces){
        const left=dir*f.s<0;
        const rect=level===0?
          (f.s>0?(left?[91,351,198,415]:[922,347,1024,415]):(left?[95,224,168,258]:[603,223,674,259])):
          (f.s>0?(left?[264,246,322,285]:[805,241,862,288]):(left?[195,165,231,183]:[539,161,574,181]));
        plaque(f,dir*f.s*x,base+.15,d+.012,w,h-.34,rect);
        const end=d-w*.385;
        const cap=A.group(gate,cx,base+h,end*f.s);
        const radius=.395*w;
        A.lathe(cap,terra,[[radius,0],[radius*1.04,.084],[radius*.93,.336],[radius*.736,.516],
          [radius*.47,.65],[radius*.18,.684],[0,.701]],0,0,0,8);
        A.lathe(cap,terra,urn,0,.656,0,16).scale.setScalar(level ? .71 : .92);
      }
      for(const j of [-1,0,1]){
        const end=ends[dir===1?1:0];
        const span=2*d/3;
        const along=j*span;
        plaque(end,along,base+.18,x+w/2+.018,span-.05,h-.427,level?[98,674,238,880]:[231,972,394,1245]);
        box(dir*(x+w/2+.054),base+h-.16,along,.28,.134,span-.096,edge);
        for(const k of [-1,1])box(dir*(x+w/2+.042),base+h/2,along+k*(span*.5-.112),.15,h-.28,.136,clay);
      }
    }
  }

  // In the east view the broad shalas beside the opening have a projecting
  // lip and little pillars, with a distinct standing figure in each recess.
  for(const f of faces){
    for(const dir of [-1,1]){
      for(const [x,y,d,w,h,rect] of [
        [1.814,11.39,4.142,2.206,1.261,f.s>0?(dir<0?[432,297,528,353]:[603,297,696,353]):(dir<0?[299,185,364,214]:[407,185,471,214])],
        [4.314,14.07,3.214,2.128,1.068,f.s>0?(dir<0?[347,213,437,256]:[694,213,784,256]):(dir<0?[247,132,302,158]:[469,132,523,158])]
      ]){
        const hood=(u,v)=>[dir*x+(u-.5)*w,y+h*v,d+.042+.122*sin(PI*v*.765),
          ...f.uv(mix(rect[0],rect[2],u),mix(rect[3],rect[1],v))];
        A.surface(f.group,f.m,2,12,hood);
        for(const k of [0,1])A.surface(f.group,terra,1,12,(u,v)=>{
          const p=hood(k,v);
          return [p[0],p[1],mix(d-.089,p[2],k?1-u:u),u*.14,v*.54];
        });
        box(dir*x,y-.02,f.s*(d+.055),w+.071,.101,.322,edge);
        box(dir*x,y+h,f.s*d,w+.04,.132,.39,clay);
      }
      // Pilaster mouldings break up the long lower face without crossing
      // the statues or the opening.
      for(const [x,y,h,d] of [[2.914,10.07,2.58,4.14],[4.081,10.12,2.45,3.855],
        [7.672,10.08,2.71,3.945],[2.279,13.26,2.48,3.391],[5.734,13.18,2.49,3.21]]){
        box(dir*x,y+h/2,f.s*d,.109,h,.139,clay);
        for(const k of [0,1])box(dir*x,y+k*h,f.s*d,.249,.165,.259,edge);
      }
    }
  }

  // Raised kudu arches share a stepped outline but retain their own
  // carved centres and masks from the corresponding elevation.
  const arch=[[0,0],[0,.12],[.055,.18],[.025,.35],[.06,.5],[.136,.635],
    [.22,.727],[.335,.789],[.401,.822],[.385,.89],[.445,.909],[.5,1]];
  const outline=[...arch,...arch.slice(0,-1).reverse().map(([a,b])=>[1-a,b])];
  function kudu(f,x,y,d,w,h,rect,deep){
    const [l,t,r,b]=rect;
    const project=(u,v)=>[x+(u-.5)*w,y+v*h];
    const tex=(a,c)=>f.uv(mix(l,r,.5+(a-x)/w),mix(b,t,(c-y)/h));
    carving(f,outline,project,tex,d,deep,.024);
    box(f.s*x,y-.038,f.s*(d-.252),w+.09,.107,.582,edge);
  }
  for(const f of faces){
    const e=f.s>0;
    for(const dir of [-1,1]){
      // The corner cupolas have their own carved faces and finials.
      const dome=[[0,0],[0,.41],[.034,.633],[.119,.789],[.28,.904],[.5,.939],
        [.72,.904],[.881,.789],[.966,.633],[1,.41],[1,0]];
      for(const [cx,y,d,w,h,rect] of [
        [9.5,11.493,4.021,1.971,1.445,e?(dir<0?[93,308,168,363]:[949,316,1028,373]):(dir<0?[94,204,142,235]:[630,191,677,218])],
        [6.66,14.16,3.27,1.46,1.132,e?(dir<0?[258,216,306,252]:[820,223,866,263]):(dir<0?[194,141,223,163]:[548,137,575,158])]
      ]){
        const pos=(u,v)=>[dir*cx+w*(u-.5),y+h*v];
        const tex=(x,a)=>f.uv(mix(rect[0],rect[2],(x-dir*cx)/w+.5),mix(rect[3],rect[1],(a-y)/h));
        carving(f,dome,pos,tex,d,w*.78,.018);
        A.lathe(f.group,terra,urn,dir*cx,y+h*.92,d-w*.31,16);
        box(dir*cx,y,f.s*(d-.216),w+.074,.087,.52,edge);
      }
      const x=dir*5.93;
      const c=e?(dir<0?292:833):(dir<0?219:554);
      kudu(f,x,9.99,4.322,2.64,3.26,e?[c-53,255,c+53,366]:[c-41,158,c+41,272],.69);
    }
    kudu(f,0,12.04,4.387,2.93,2.98,e?[504,209,624,323]:[340,120,431,201],1.52);
    kudu(f,0,14.88,3.609,2.22,2.39,e?[521,120,609,207]:[351,62,420,122],1.38);
  }

  // A long tiled shala with a straight ridge. The two gable ends are
  // closed by their own photographed end plates and swept stone fins.
  for(const f of faces){
    A.surface(f.group,f.m,68,24,(u,v)=>{
      const a=v*PI/2;
      const uv=f.s>0?eastUV(mix(335,789,u),mix(139,64,sin(a))):
        westUV(mix(240,529,u),mix(83,40,sin(a)));
      return [(u-.5)*11.4,17.16+2.64*sin(a),2.35*cos(a),...uv];
    });
    kudu(f,0,17.12,2.713,2.64,3.43,f.s>0?[512,38,614,134]:[350,21,422,87],2.69);
  }
  for(const f of ends){
    const end=f.group;
    A.surface(end,side,44,12,(u,v)=>{
      const a=(u-.5)*PI,x=2.35*sin(a),t=cos(a)*v;
      return [x,17.16+2.64*t,5.7,...sideUV(218+x*25,450-250*t+7*x)];
    });
    const project=(u,v)=>[(u-.5)*4.46,17.18+v*3.66];
    const tex=(x,y)=>sideUV(220+x*31,461-98*(y-17.18)+8*x);
    carving(f,outline,project,tex,5.93,.36,.03);
    for(const dir of [-1,1]){
      A.surface(end,side,20,28,(u,v)=>{
        const a=u*2*PI,r=.331*(1-.48*v)*(1+.064*cos(39*v));
        return [dir*(2.19-1.69*v*v+r*cos(a)),17.16+3.54*v,5.61+r*sin(a)+.2*v*v,
          ...sideUV(151+31*u,440-278*v)];
      });
    }
  }
  for(const {s} of ends){
    for(const [y,h,l] of [[4.74,.14,.21],[4.87,.15,.32],[8.17,.15,.31],[8.32,.18,.28]]){
      box(s*10.297,y,0,l,h,7.98,clay);
    }
    for(const d of [-3.46,-1.36,1.36,3.46]){
      box(s*10.301,6.55,d,.259,3.14,.26,stone);
      for(const [y,w,h] of [[4.96,.41,.24],[5.15,.35,.21],[7.68,.39,.19],[7.86,.54,.14],[8.06,.61,.23]]){
        box(s*10.36,y,d,.38,h,w,clay);
      }
    }
  }
  for(const f of ends){
    for(const i of [-1,0,1]){
      plaque(f,i*2.495,.34,11.473,2.43,1.765,[77,1955,444,2133]);
      plaque(f,i*2.49,4.95,10.295,2.43,3.112,[120,1397,382,1664]);
    }
  }
  box(0,19.89,0,11.14,.37,.39,edge);
  for(let i=-22;i<=22;i++)put('round',i*.244,19.9,z,.23,.132,.272,edge);
  const kalasha=[[.19,0],[.22,.055],[.17,.113],[.27,.157],[.346,.26],[.358,.39],
    [.324,.495],[.228,.581],[.143,.62],[.205,.68],[.19,.73],[.136,.765],
    [.097,.86],[.146,.896],[.147,.966],[.065,1.084],[0,1.202]];
  for(let i=-2;i<=2;i++)A.lathe(gate,terra,kalasha,1.74*i,20.04,0,32).scale.set(1.08,1.24,1.08);
  for(const f of [...faces,...ends,courtyard]){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(f.xyz,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(f.tex,2));
    g.setIndex(f.index);g.computeVertexNormals();
    const panels=A.add(f.group,g,f.m);
    panels.castShadow=false;
  }
}

