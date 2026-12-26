import {batch,stonePhoto,mould,crop} from './temple-stone.js';
import {eastPorch} from './vimana-porch.js';

// Sri vimana, exterior only. Coordinates are in metres above courtyard level.
// The horizontal cuts use the temple plan's section. Survey coordinates are
// independent of the resolution of the locally bundled photographs.
const {PI,sin,cos,abs,min,max,sqrt,pow,hypot}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const bell=(x,s)=>Math.exp(-((x/s)**2));
function sample(rows,v){
  let i=1;
  while(i<rows.length-1&&v>rows[i][0])i++;
  const [a,p]=rows[i-1],[b,q]=rows[i];
  return mix(p,q,(v-a)/(b-a));
}

const close=crop(1740,1392);
const detail=crop(582,1032);
const front=(x,y)=>[.084+x*.562/562,.39+y*.273/426];


// Scalloped, fan-shaped nasis. Rows of carved buds, recurved tips and a
// crest give the front and the edge of each hood different silhouettes.
function fan(batch,x,y,z,a,w,h,thickness,quality=1){
  const c=cos(a),s=sin(a);
  const cut=[[0,.8],[.07,.982],[.29,1],[.43,.932],[.55,.792],[.67,.655],
    [.726,.48],[.758,.295],[.818,.31],[.887,.233],[.93,.104],[1,.018]];
  const point=(u,v)=>{
    const e=sample(cut,v)*(1+.036*cos(v*PI*24)),p=(2*u-1)*e;
    const r=hypot(p,(v-.191)*1.63),angle=Math.atan2(v-.19,p);
    const rows=(.5+.5*cos(35*r))*(.068+.12*pow(abs(cos(10*angle)),4));
    const lips=.17*bell(r-.54,.289)+.125*bell(abs(p)-.61,.253)*bell(v-.129,.135);
    const depth=thickness*(.54+rows+lips+.245*bell(v-.78,.128)-.3*v*v);
    const height=h*(v+.057*(1-v)*bell(p,.162));
    return [p*w/2,height,depth,(951+p*158)/1740,(789-365*v)/1392];
  };
  function face(u,v,back=0){
    const [p,dy,d,S,V]=point(u,v);
    const depth=mix(d,-thickness*(.64+v*.394),back)-h*.331*v*v;
    const q=p*(1-.126*back);
    return [x+q*c+depth*s,y+dy,z-q*s+depth*c,S+back*.037,V+.017*back,1-.27*back];
  }
  batch.grid(14*quality,16*quality,face);
  for(const edge of [0,1]){
    batch.grid(6,16*quality,(u,v)=>{
      const t=edge?u:1-u,p=face(edge,v,t);
      p[3]=(.373+v*.044);
      p[4]=.366+t*.038;
      p[5]=.843+.116*cos(11*t);
      return p;
    });
    batch.grid(12*quality,2,(u,v)=>face(u,edge,edge?v:1-v));
  }
}

export function buildTalas(T,g,kit,A,Z){
  
  const tile=A.photo('vimana-detail',0xffffff,0).map;
  const sunrise=A.photo('vimana-east',0xffffff,0).map;
  const crown=A.photo('vimana-crown',0xffffff,0).map;
  kit.vimanaMap=crown;
  const tiers=batch(T,g,stonePhoto(T,tile,1.38,.058,kit.materials.trim.map));
  const sculpture=batch(T,g,stonePhoto(T,sunrise,5.93,.003,kit.materials.trim.map));
  const aged=batch(T,g,stonePhoto(T,crown,5.06,.004,kit.materials.trim.map));
  // Closed mass behind the projecting shrines. Rounded drip moulds and
  // deep, narrow undercuts keep each storey legible against the sky.
  const eaves=close(638,1232,1253,1301);
  const shaft=close(749,921,825,1030);
  const roofs=[detail(363,797,478,855),detail(155,788,225,844),
    detail(268,603,319,657),detail(238,704,297,747)];
  const masonry=detail(386,863,471,909);
  let y=15.24;
  for(let i=0;i<13;i++){
    const h=39.6/13*(1.205-i*.41/12);
    const r=12.24-i*.658;
    const f=h/3.72,outer=r-.074;
    function ring(batch,rows,uv){
      mould(batch,[0,Z,0],rows.map(([t,inset,ao])=>[y+t*h,outer-inset*f,outer-inset*f,ao]),uv,10,.013);
    }
    ring(tiers,[[0,1,.83],[.073,1,.97],[.115,1.18,.74],[.72,1.18,.78],[.84,.97,.47]],masonry);
    ring(tiers,[[.241,.746,.654],[.253,.53,.597],[.278,.527,1],[.326,.575,1],[.343,.781,.92]],masonry);
    ring(aged,[[.69,1.16,.49],[.731,.963,.81],[.763,.887,.92],[.787,.91,.64],
      [.803,.454,.51],[.832,.389,1],[.86,.416,.83],[.883,.111,.61],[.91,.015,.98],
      [.964,.047,1.18],[.995,.19,.98],[1,.23,1],[1,1.76,.86],[1.013,1.76,.63]],eaves);
    // The count decreases as the top narrows. A central sala, intermediate
    // pilasters and hemispherical corner kutas step forward in different planes.
    const count=i<4?6:i<10?5:4;
    const step=(r-.823*f)/count;
    for(let side=0;side<4;side++){
      const a=side*PI/2,c=cos(a),s=sin(a);
      // Wrapped friezes across the recessed wall, with a separate lip and
      // projecting corbels between the small shrines.
      for(let j=-count;j<count;j++){
        const x=(j+.5)*step,depth=outer-.858*f;
        const row=(i+side+abs(j))%3;
        const [l,t,right,b]=[close(770,1098,891,1249),close(1093,1117,1225,1245),
          close(980,1105,1072,1246)][row];
        aged.grid(7,9,(u,v)=>{
          const pos=x+(u-.5)*step*1.012;
          const cut=.038+.156*bell(v-.294,.144)+.096*bell(v-.652,.092);
          const d=depth+cut*f;
          return [pos*c+d*s,y+h*(v*.69+.071),Z-pos*s+d*c,mix(l,right,u),mix(b,t,v),.673+.314*v];
        });
        const width=step*.167;
        mould(aged,[x*c+depth*s,Z-x*s+depth*c,a],[[.59,.63,.699],[.624,.881,.938],[.718,1,.862],[.754,.972,.571]]
          .map(([v,w,l])=>[y+h*v,w*width,w*.409*f,l]),close(870,1136,927,1192),2,.092);
      }
      // The axial group is taller and more deeply set than its neighbours.
      if(side||i>4){
        const at=outer+.247*f;
        const W=step*1.075;
        const levels=[[.039,.761,.87],[.131,.853,1.036],[.197,.698,.892],[.25,.61,.816],
          [.692,.612,.889],[.721,.758,.736],[.782,.858,1.034],[.864,.699,1.049],[.919,.481,.891]];
        mould(tiers,[s*at,Z+c*at,a],levels.map(([v,w,l])=>[y+h*v,W*w,f*(w+.028),l]),masonry,5,.121);
        const sculpted=i<8?i%2===0:i===9;
        if(sculpted){
          // Seated central figure with attendants under the axial canopy.
          const band=(l,t,r,b)=>detail(l*.624,t*.633+544.896,r*.624,b*.633+544.896);
          const [l,t,r,b]=[band(146,287,338,371),band(259,119,386,181),
            band(16,562,221,692)][(Math.floor(i/2)+side)%3];
          tiers.grid(32,18,(u,v)=>{
            const m=u*2-1;
            const d=at+f*(.691+.293*bell(m,.289)*bell(v-.487,.421)
              +.167*bell(abs(m)-.71,.187)*bell(v-.477,.413)+.076*sin(PI*v));
            const dx=m*W*.804;
            return [c*dx+s*d,y+(.165+v*.529)*h,Z-s*dx+c*d,mix(l,r,u),mix(b,t,v),1.08];
          });
          mould(aged,[s*(at+.53*f),Z+c*(at+.53*f),a],[[.67,.829,.761],[.711,1,1],[.82,.943,1],[.926,.552,.997],[.926,0,1]]
            .map(([v,w,q])=>[y+h*v,W*w,.688*f*w,q]),close(626,467,773,571),5,.172);
          for(let q=-1;q<=1;q++)mould(aged,[s*(at+.518*f)+q*c*W*.44,Z+c*(at+.518*f)-q*s*W*.44,a],
            [[.89,.06],[.941,.122],[.975,0]].map(([v,w])=>[y+h*v,w*f,w*f,1.08]),shaft,2,1);
        }else{
          fan(aged,s*(at+.836*f),y+h*.409,Z+c*(at+.836*f),a,W*1.02,h*.516,.291*f,2);
          mould(tiers,[s*(at+.747*f),Z+c*(at+.747*f),a],[[.1,.511],[.224,.467],[.338,.466],[.379,.617],[.468,.602]]
            .map(([v,w])=>[y+h*v,w*W,.369*f,.951]),masonry,4,.117);
        }
      }
      for(let k=-count;k<count;k++){
        if(k===0)continue;
        const u=k*step,corner=k===-count;
        const gable=abs(k)%2===0&&!corner;
        const wide=!corner&&abs(k)===count-2&&i>5;
        const w=step*(corner?.564:wide?.681:gable?.498:.428);
        const base=outer-(corner?.766:wide?.535:gable?.719:.846)*f;
        const x=u*c+s*base,z=Z-u*s+c*base;
        const rise=h*(wide?.445:corner?.396:gable?.334:.316);
        const b=y+.037*h;
        const d=corner?w:max(.473*f,w*.673);
        const section=([v,radius,shade])=>[b+v*rise,radius*w,radius*d,shade];
        mould(tiers,[x,z,a],[[0,.802,.65],[.113,.829,1],[.23,.705,.92],[.257,.629,.79],
          [.783,.629,.929],[.807,.692,.786],[.922,.728,.85],[1,.876,.63]].map(section),masonry,3,.082);
        const roofY=b+rise,cap=h*(corner?.364:wide?.319:.293);
        const profile=wide||gable?
          [[0,.8,.48],[.06,1,.87],[.165,1,1.09],[.257,.806,.82],[.35,.834,.94],[.427,1,.874],
          [.566,1.045,1.18],[.818,.915,1.19],[.94,.807,1],[1,.671,.88],[1,0,.953]]:
          [[0,.765,.592],[.133,.95,1],[.233,.827,.75],[.367,1,1.031],[.615,.945,1.014],
          [.846,.673,1.07],[.95,.349,1.067],[1,.124,.97],[1,0,.91]];
        mould(tiers,[x,z,a],profile.map(([v,p,l])=>[roofY+v*cap,w*p,d*p,l]),
          roofs[wide?0:corner?1:(abs(k)+i)%2+2],4,wide?.115:.23);
        if(gable){
          const off=d*1.018;
          fan(aged,x+off*s,roofY+.245*cap,z+off*c,a,1.768*w,cap*1.16,.346*f,1);
        }
        if(!corner&&(wide||k%2)){
          const n=wide?3:1;
          for(let j=0;j<n;j++){
            const p=(j-(n-1)*.5)*w*.52;
            const R=f*.157,top=roofY+.916*cap;
            mould(aged,[x+c*p,z-s*p,a],[[0,.624],[.28,1],[.593,.954],[.725,.436],[1,0]]
              .map(([t,v])=>[top+.361*f*t,R*v,R*v,1]),shaft,2,1);
          }
        }
      }
    }
    y+=h;
  }
  eastPorch({T,g,kit,Z,aged,east:sculpture,batch,stonePhoto,mould,fan});
  eastFront(sculpture,aged,tiers,Z);
  tiers.finish();sculpture.finish();aged.finish();
  dressBase(T,g,kit,Z);
  return y;
}

// The two-storey stone base uses a continuous torus, projecting offsets,
// short runs of yali carving, and separate sloping drip courses. The east
// returns stop at the existing hall so the doorway stays open.
function dressBase(T,g,kit,Z){
  const stone=kit.materials.trim.map;
  const hoods=batch(T,g,stonePhoto(T,kit.vimanaMap,4.92,.004,stone));
  const cut=batch(T,g,stonePhoto(T,kit.photos.get('west').map,5.27,.002,stone));
  const sun=batch(T,g,stonePhoto(T,kit.photos.get('south').map,1.46,.026,stone));
  const dressed=batch(T,g,stonePhoto(T,stone,2.97,.009,stone));
  const ornament=batch(T,g,stonePhoto(T,kit.materials.frieze.map,2.1,.005,stone));
  const W=crop(800,1200),S=crop(716,955);
  for(let j=0;j<4;j++){
    const a=j*PI/2,s=sin(a),c=cos(a);
    const place=(u,y,d,l,t,ao)=>[u*c+d*s,y,Z-u*s+d*c,l,t,ao];
    function run(target,section,windows,n,bottom,top,relief=0){
      for(let k=0;k<n;k++){
        const [l,t,r,b]=windows?.[(k+j)%windows.length]??[];
        const start=mix(bottom,top,k/n),end=mix(bottom,top,(k+1)/n);
        target.grid(relief?26:9,section.length-1,(u,v)=>{
          const i=Math.round(v*(section.length-1));
          const [y,d,light]=section[i];
          const q=mix(start,end,u);
          const depth=relief*sin(PI*v)**.65*(.35+.65*sin(PI*u*2)**2);
          // Cut a narrow joint with a bevelled edge rather than leaving a gap.
          const seam=u===0||u===1;
          const S=windows?mix(l,r,u):q*d*.373+j*.189;
          const V=windows?mix(b,t,v):-y*.433;
          return place(q*d,y,d+depth-(seam?.016:0),S,V,light*(seam?.755:1));
        });
      }
    }
    const spans=j?[[-1,1,12]]:[[-1,-.55,3],[.55,1,3]];
    for(const [lo,hi,n] of spans){
      run(dressed,[[.04,12.72,.61],[.202,12.72,.839],[.235,12.636,1],
        [.274,12.596,.706],[1.068,12.596,.921],[1.132,12.633,.893],
        [1.178,12.721,.68],[1.253,12.732,1.083],[1.303,12.716,1.071]],
        null,n,lo,hi);
      run(cut,[[1.285,12.692,.653],[1.33,12.831,.83],[1.391,12.826,1.093],
        [1.448,12.688,.819],[1.503,12.67,1.16],[1.54,12.559,1.18],
        [1.891,12.55,.78]], [W(384,971,481,1003),W(501,967,587,1003)],n,lo,hi);
      const torus=Array.from({length:13},(_,i)=>{
        const p=i*PI/12;
        return [2.084-.379*cos(p),12.502+.353*sin(p),.96-.31*cos(p)];
      });
      run(dressed,torus,null,n,lo,hi);
      const animals=Array.from({length:4},(_,i)=>[i*.2,.416,i*.2+.4,.739]);
      run(ornament,[[2.361,12.53,.56],[2.439,12.624,.742],[2.513,12.63,.912],
        [2.728,12.674,1.032],[2.884,12.718,1.11],[2.953,12.506,.782],[2.994,12.014,.82]],
        animals,n,lo,hi,.115);
      for(const top of [8.49,15.157]){
        run(cut,[[-.846,12.229,.593],[-.749,12.506,.746],[-.687,12.767,.656],
          [-.602,12.873,.854],[-.466,12.895,1.05],[-.288,12.827,1.183],
          [-.182,12.746,1.127],[-.138,12.603,.988],[.031,12.501,1.16],[.055,12.04,.966]]
          .map(([y,d,v])=>[top+y,d,v]),[W(309,737,423,763),W(514,745,574,772),W(191,732,241,752)],n,lo,hi);
        run(ornament,[[-.152,12.45,.547],[-.099,12.579,.75],[.006,12.72,.928],[.193,12.631,1.131],[.295,12.136,1]]
          .map(([y,d,v])=>[top+y,d,v]),animals,n,lo,hi,.106);
        const count=n===12?9:2;
        for(let k=0;k<count;k++){
          const x=12.61*mix(lo,hi,(k+.5)/count);
          fan(hoods,x*c+12.928*s,top-.579,Z-x*s+12.928*c,a,1.04,.849,.117,1);
        }
      }
    }
    // Narrow piers alternate with the figure bays. Each returns under
    // a bracket, with a relief tablet above a stepped square pedestal.
    for(const sign of [-1,1])for(const gap of [4.234,8.107,11.628]){
      if(!j&&gap<7)continue;
      for(const [y,h] of [[2.982,4.748],[8.761,5.697]]){
        const x=gap*sign;
        const at=(q,v,d)=>[c*q+s*d,v,Z-s*q+c*d];
        const [cx,,cz]=at(x,0,12.351);
        const rows=[[0,.61,.639],[.079,.591,.92],[.101,.714,1.12],[.146,.667,1.023],
          [.168,.552,.809],[.212,.609,.906],[.248,.49,1],[.292,.437,.986],
          [.793,.437,.871],[.826,.49,.843],[.868,.487,.74],[.884,.661,1.029],
          [.938,.576,.849],[.971,.73,.897],[1,.739,.863]];
        mould(sun,[cx,cz,a],rows.map(([t,r,l])=>[y+h*t,r,r*.834,l]),
          S(198,556,212,594),4,.057);
        const tablet=gap>10?S(118,673,128,715):S(416,676,427,718);
        const [l,t,r,b]=tablet;
        sun.grid(15,27,(u,v)=>place(x+(u-.5)*.775,y+h*(.318+.421*v),
          12.726+.056*sin(u*PI)*sin(v*PI),mix(l,r,u),mix(b,t,v),1.012));
      }
    }
  }
  dressed.finish();ornament.finish();hoods.finish();cut.finish();sun.finish();
}


// The eastern face has a broad sculpted arch above the doorway. In the
// oblique survey the door is right of the centreline due to foreshortening.
// Register its centre separately from the tympanum and the figure groups.
function eastFront(east,aged,tiers,Z){
  const xform=(u,v,d,S,V,shade=1)=>[u,v,Z+d,...front(S,V),shade];
  // The shoulders recede in steps. The side returns are cut in solid stone.
  const bounds=[[0,9.477],[.174,9.109],[.379,8.231],[.569,7.513],[.721,6.434],
    [.814,5.28],[.891,3.465],[.926,1.881],[1,.131]];
  const outline=[[0,230],[.34,195],[.54,161],[.721,138],[.814,111],[.89,79],[.925,41],[1,4]];
  // Source-space silhouettes on the east survey. The lower register
  // comprises standing groups, the upper one is seated under three hoods.
  // Sample the same projection on both sides of a ledge to keep it aligned
  // when seen from the stair, where the panels are strongly foreshortened.
  const groups=[
    [129,311,384,17],[172,298,377,18],[205,303,379,15],[239,280,381,23],[284,280,356,21],
    [594,286,367,21],[637,294,371,18],[680,298,383,19],[714,308,384,16],[748,316,383,16],
    [262,216,280,16],[301,200,278,24],[375,209,277,15],[441,173,277,38],
    [501,210,275,16],[550,210,277,16],[588,212,277,16],
    [75,409,496,18],[119,404,474,16],[765,409,469,18],[804,410,471,18]
  ];
  function carvingDepth(px,py){
    let h=0;
    for(const [cx,upper,lower,r] of groups){
      if(py<upper||py>lower||abs(px-cx)>r*1.54)continue;
      const u=(px-cx)/r,v=(py-upper)/(lower-upper);
      const head=bell(u,.524)*bell(v-.204,.167);
      const torso=bell(u,.831)*bell(v-.49,.215);
      const arms=bell(abs(u)-.819,.235)*bell(v-.398,.143);
      const foot=upper<270?bell(u,1.022)*bell(v-.815,.148):
        bell(abs(u)-.373,.332)*bell(v-.787,.233);
      h=max(h,(head+torso*.83+arms*.43+foot*.745)*min(.565,r*.019));
    }
    for(const [x,r,y] of [[441,48,206],[378,27,217],[503,27,217]]){
      if(py>281||abs(px-x)>r+17)continue;
      const radius=hypot(px-x,min(py-y,0));
      h+=.253*bell(radius-r,5.45)+.117*bell(radius-r-9,4);
    }
    return h;
  }
  const face=(u,v,returnDepth=0)=>{
    const sx=249+(u*2-1)*sample(outline,v),sy=289-206*v;
    const px=1.65+1.74*sx,py=1.673*sy-18.64;
    const pos=u*2-1,width=sample(bounds,v),x=pos*width;
    const shoulder=1-sqrt(max(0,1-pos*pos));
    const contour=15.946-v*4.211-.041*x*x-1.132*shoulder;
    const ledge=.236*bell(py-382,4.11)+.161*bell(py-278,3.34);
    const step=.113*(Math.tanh((py-382)/2.7)+Math.tanh((py-278)/2.3));
    const arch=bell(hypot(x/2.61,(v-.518)/.422)-1,.134);
    const relief=carvingDepth(px,py)+step+ledge+.311*arch+.316*bell(x,1.476)*bell(v-.677,.227)+.188*bell(sin(x*2.58),.66)*sin(v*PI);
    return xform(x,20.553+12.071*v,mix(contour+relief,6.799,returnDepth),
      sx,sy,(1-.47*returnDepth)*(1-.26*bell(py-388,4.6)-.21*bell(py-285,3)));
  };
  east.grid(196,112,face);
  // The courses curve round the semicircular gable. Take independent
  // sections at the edges of each course to preserve the cut under the lip.
  for(const [py,span] of [[382,1],[277,.77],[193,.37]]){
    const centre=(465-py)/344;
    for(const sign of [-1,1]){
      const lo=py===382?.345:.252;
      const profile=[[-.131,0,.54],[-.099,.204,.72],[-.043,.246,.86],
        [.043,.237,1.14],[.079,.145,1.02],[.138,.146,.911],[.15,-.028,.886]];
      const row=(p,j,t=0)=>{
        const [dy,r,light]=profile[j],v=centre+dy/12.071;
        const q=lo+(1-lo)*p;
        const x=sign*sample(bounds,v)*q;
        const d=15.946-v*4.211-.041*x*x-1.132*(1-sqrt(max(0,1-q*q)));
        const out=r*span+.238;
        const xx=x+sign*out*(.17*q+.83*q**10);
        const zz=mix(d+out*(1-.91*q**12),6.824,t);
        return [xx,20.553+12.071*v,Z+zz,.41+.19*(p+t),.897-.022*j/6,light];
      };
      aged.grid(58,6,(u,v)=>row(sign>0?u:1-u,Math.round(6*v)));
      aged.grid(10,6,(u,v)=>row(1,Math.round(v*6),sign>0?u:1-u));
    }
  }
  // Separate the stepped sides from the curved front. The returns have
  // shallow vertical ribs, with a narrower band crossing each horizontal bed.
  for(const k of [0,1])aged.grid(36,112,(u,v)=>{
    const t=k?u:1-u,sign=k?1:-1;
    const p=face(k,v,t);
    const rib=pow(.5+.5*cos(PI*8*t),9)*sin(PI*t);
    const belt=bell(v-.235,.013)+bell(v-.542,.014)+bell(v-.791,.009);
    return [p[0]+sign*(.132*rib+.145*belt),p[1],p[2],
      .476+.157*t,.823-.324*v,.88+.136*rib-.18*belt];
  });
  // Trace the tiers of the standing attendants in the same coordinates
  // as the photograph. Carve their diadems, shoulders, belts and legs
  // on closed sections projected from the curved wall behind each group.
  for(const [cx,upper,lower,r] of groups){
    if(upper>390)continue;
    const seated=upper<270;
    const body=[[0,.061],[.063,.29],[.158,.37],[.192,.42],[.246,.391],[.29,.29],
      [.324,.631],[.405,.739],[.485,.54],[.539,.467],[.583,.593],[.639,.605],
      [.728,seated?.823:.487],[.856,seated?.945:.451],[.954,seated?.694:.437],[1,.082]];
    function carving(x0,x1,y0,y1,scale,shape){
      east.grid(12,20,(u,w)=>{
        const phi=(u-.5)*2*PI,py=mix(y1,y0,w);
        const radius=sample(shape,1-w);
        const px=mix(x0,x1,.5+.5*radius*sin(phi));
        const v=(465-py)/344;
        const sx=(px-1.65)/1.74;
        const q=(sx-249)/sample(outline,v);
        const p=face((1+q)/2,v);
        const push=scale*(.78*cos(phi)*radius-.203)+.029*cos(42*w)*radius;
        return [p[0],p[1],p[2]+push,p[3],p[4],.852+.208*cos(phi)];
      });
    }
    carving(cx-r,cx+r,upper,lower,r*.027,body);
    for(const sign of [-1,1]){
      const x=cx+sign*r*.811,h=lower-upper;
      carving(x-.34*r,x+.34*r,upper+.255*h,upper+.604*h,.195,
        [[0,.037],[.2,.728],[.47,.988],[.85,.596],[1,.188]]);
      if(!seated)carving(cx+(sign*.285-.263)*r,cx+(sign*.285+.263)*r,
        upper+.592*h,lower,.213,[[0,.43],[.16,1],[.64,.701],[.88,.589],[.95,.931],[1,.47]]);
    }
  }
  // Re-entrant scrolls and the high central arch extend beyond the
  // sculpted field. Keep side figures tied to the same reference windows.
  for(const sign of [-1,1]){
    east.grid(29,30,(u,v)=>{
      const q=sign>0?u:1-u;
      const x=sign*(1.31+2.943*q),y=21.631+v*(3.31-1.228*sin(PI*q));
      return xform(x,y,14.399+.879*sin(v*PI)+.586*(1-q),257+sign*(49+56*q),264-v*(64-25*sin(PI*q)));
    });
  }
  fan(aged,0,21.412,Z+15.968,0,4.577,4.517,1.136,3);
  mould(tiers,[0,Z+15.061,0],[[20.381,2.464,1.06,.72],[20.779,2.651,1.26,1.063],
    [21.429,2.438,1.144,1.03],[21.493,0,0,.809]],detail(141,742,223,770),5,.106);
}

// Octagonal neck, alternating large and small nasis, a diamond-cut dome
// and eight couchant bulls. Dimensions are local to the shikhara group,
// whose finial terminates at the height marked on the site elevation.
export function shikhara(T,A,crown,bullShape,map,stone){
  const {tan}=Math;
  const atlas=batch(T,crown,stonePhoto(T,map,5.44,.005,stone.map));
  const tile=batch(T,crown,stonePhoto(T,map,3.87,.006,stone.map));
  const bulls=stone.clone();
  bulls.color.set(0xc2a78e);
  bulls.emissive.set(0x382516);
  bulls.normalScale.setScalar(.074);
  const azimuth=PI/8;
  const apothem=cos(azimuth);
  // Shade each return of the octagon independently. The lower lip sits
  // in deep shade, and the neck samples dressed stone below the crest.
  function oct(rows){
    for(let i=0;i<8;i++){
      const a=i*PI/4,c=cos(a),s=sin(a);
      for(let k=1;k<rows.length;k++){
        const [r0,y0]=rows[k-1],[r1,y1]=rows[k];
        const shade=.87-.56*max(0,r1-r0)/hypot(r1-r0,y1-y0);
        atlas.grid(14,1,(u,v)=>{
          const r=mix(r0,r1,v),x=(2*u-1)*r*sin(azimuth),d=r*apothem;
          return [x*c+d*s,mix(y0,y1,v),d*c-x*s,
            (807+249*u)/1740,(890-23*k/rows.length-16*v)/1392,shade];
        });
      }
    }
  }
  const edge=close(881,899,918,1056);
  mould(atlas,[0,0,0],[[0,3.934,3.934,.699],[.083,4.098,4.098,.88],[.247,4.122,4.122,1.18],
    [.337,4.016,4.016,1.02],[.38,.002,.002,.908]],close(791,1060,1278,1102),12,.018);
  oct([[3.463,.32],[3.642,.513],[3.51,.635],[3.331,.733],[3.31,1.747],
    [3.439,1.888],[3.487,2.04],[3.69,2.097],[3.971,2.18],[3.968,2.429],[3.88,2.493],
    [3.775,2.57],[3.676,2.881],[3.772,2.926],[3.778,3.012],[3.641,3.061]]);
  const radius=v=>3.733*sqrt(max(.0001,1-v*v));
  const fine=!matchMedia('(pointer:coarse)').matches;
  for(let side=0;side<8;side++){
    const a=side*PI/4,c=cos(a),s=sin(a),major=side%2===0;
    const place=(x,h,d,tx,ty,ao=1)=>[c*x+s*d,h,c*d-s*x,tx/1740,ty/1392,ao];
    // The necklace, rosettes and rim sit above the lozenge joints. Taper
    // the diamond grid towards the pole so that joints meet at the hips.
    tile.grid(fine?98:56,fine?96:56,(u,v)=>{
      const p=2*u-1;
      const meridian=sin(v*PI*.494);
      const arc=v*7.12;
      const joint=abs(sin(PI*(p*3.5+arc))*sin(PI*(p*3.5-arc)));
      const bead=pow(max(0,1-abs(p)*1.011),.75);
      const depth=.062*pow(joint,.42)*min(1,v*9)*(1-meridian**6);
      const r=radius(meridian)+depth+.092*bead;
      return place(p*r*sin(azimuth),3.007+2.837*meridian,r*apothem,
        591+u*77,551-v*55-26*u,.239+.89*min(1,joint*5.4));
    });
    // Turned panels of the octagonal drum and its cornice.
    for(const [low,high,r,t,b] of [[.577,1.93,3.11,935,1044],[2.185,2.431,3.677,800,854],
      [2.493,2.974,3.566,709,789]]){
      atlas.grid(40,6,(u,v)=>{
        const q=2*u-1;
        const rib=.026*pow(abs(cos(PI*7*u)),12);
        return place(q*r*tan(azimuth),mix(low,high,v),r+rib,
          low<1?733+u*87:817+u*281,mix(b,t,v),.926);
      });
    }
    if(major){
      // A seated figure and twin attenuated pilasters under each large hood.
      atlas.grid(34,36,(u,v)=>{
        const p=u*2-1;
        const d=.238*bell(p,.57)*bell(v-.417,.396)+.109*bell(p,.253)*bell(v-.741,.177);
        return place(p*.612,.599+v*1.321,3.153+d,901+105*u,1037-v*141);
      });
      for(const k of [-1,1]){
        const x=.827*k,z=3.214;
        mould(atlas,[x*c+s*z,z*c-s*x,a],[[.442,.246],[.57,.249],[.714,.166],[1.572,.161],
          [1.652,.208],[1.72,.181],[1.777,.245],[1.872,.258],[1.932,.323],[2.119,.325]]
          .map(([h,w])=>[h,w,w,.912]),edge,6,.095);
        const bull=A.add(crown,bullShape,bulls,k*2.598*c+s*3.482,.367,3.482*c-s*k*2.598);
        bull.scale.setScalar(.211);
        bull.rotation.y=a-k*PI/2;
      }
      mould(atlas,[s*3.425,c*3.425,a],[[1.884,1.122,.391,.629],[1.965,1.372,.518,.979],
        [2.05,1.482,.598,.836],[2.116,1.51,.684,.859],[2.419,1.557,.686,1.017],
        [2.531,1.452,.576,1.05],[2.552,.01,.002,.806]],close(811,793,1107,851),13,.059);
    }
    const d=major?3.811:3.648;
    fan(atlas,s*d,major?2.379:2.323,c*d,a,major?2.964:1.542,major?2.775:1.309,major?.402:.314,3);
    if(!major){
      for(const k of [-1,0,1]){
        const q=k*.84;
        // Articulated leaf pendants on the unobstructed diagonal facets.
        for(let j=0;j<8;j++){
          const v=.252+j*.068,off=radius(v+.035)*apothem+.087;
          const u=q*(1-v*v)**.5;
          mould(atlas,[c*u+s*off,c*off-s*u,a],[[0,.051],[.068,.071],[.157,.047],[.204,.067]]
            .map(([y,w])=>[3+v*2.837+y,w,w,.981]),close(829,468,844,518),2,.422);
        }
        atlas.grid(36,10,(u,v)=>{
          const angle=u*2*PI,r=(.302+.032*cos(12*angle))*v;
          const h=3.623+r*sin(angle);
          const z=radius((h-3.007)/2.837)*apothem+.106+.109*(1-v*v)+.048*cos(3*PI*v);
          return place(q+r*cos(angle),h,z,701+52*v*cos(angle),604-49*v*sin(angle));
        });
      }
    }
  }
  // The lower row of oval beads follows the eight facets of the rim.
  for(let k=0;k<8;k++){
    const a=k*PI/4;
    for(let j=-4;j<=4;j++){
      const u=j*.301,d=k%2?3.687:4.111;
      atlas.grid(12,5,(p,v)=>{
        const phi=p*2*PI,dx=u+.119*v*cos(phi),dz=d+.053*(1-v*v);
        return [dx*cos(a)+dz*sin(a),2.264+.076*v*sin(phi),dz*cos(a)-dx*sin(a),
          (892+10*v*cos(phi))/1740,(821-12*v*sin(phi))/1392,1.071];
      });
    }
  }
  const collar=new T.MeshStandardMaterial({color:0x684426,metalness:.53,roughness:.49});
  // A lightly pitted surface catches the low sun on the beaten metal.
  const spike=new T.MeshStandardMaterial({color:0xe2b565,metalness:.42,roughness:.41,
    bumpMap:stone.map,bumpScale:.011,emissive:0x452a0c});
  spike.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      float flecks = texture2D(bumpMap,vBumpMapUv*vec2(2.8,1.8)).g;
      float patina = texture2D(bumpMap,vBumpMapUv*vec2(.77,.54)).g;
      diffuseColor.rgb *= .45 + .87*flecks + .68*patina;
    `);
  };
  oct([[1.214,5.646],[1.25,5.739],[1.002,5.818],[.695,5.869],[.534,5.979],[0,5.987]]);
  atlas.finish();tile.finish();
  A.lathe(crown,spike,[[.314,0],[.404,.094],[.375,.191],[.251,.257],[.471,.362],
    [.598,.491],[.673,.657],[.678,.81],[.64,.943],[.546,1.074],[.336,1.179],[.24,1.23],
    [.327,1.323],[.329,1.41],[.217,1.486],[.354,1.55],[.4,1.63],[.353,1.778],
    [.235,2.001],[.06,2.44],[0,2.52]],0,5.99,0,56);
  for(const [r,h] of [[.589,6.468],[.692,6.777],[.584,7.021],[.344,7.308],[.425,7.557]]){
    A.lathe(crown,collar,[[r-.05,0],[r,.016],[r,.036],[r-.058,.052]],0,h,0,48);
    A.lathe(crown,spike,[[r-.054,0],[r+.007,.013],[r-.003,.029],[r-.051,.04]],0,h+.03,0,48);
  }
  // Present-day service lamp and slim lightning rod seen beside the kalasha.
  const metal=new T.MeshStandardMaterial({color:0x40362a,metalness:.4,roughness:.67});
  const conduit=(points,r)=>A.add(crown,new T.TubeGeometry(
    new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),28,r,6,false),metal);
  conduit([[-.78,5.747,0],[-.816,7.68,0],[-.904,8.664,0],[-.817,9.025,0],[-.419,9.081,0],[0,8.735,0]],.021);
  conduit([[.857,5.688,0],[.823,7.2,0],[.782,9.091,0]],.017);
  for(const h of [6.034,7.35,7.657])conduit([[-.805,h,0],[.816,h,0]],.014);
  A.lathe(crown,metal,[[.109,0],[.08,.062],[.026,.094]],0,8.65,0,14);
}
