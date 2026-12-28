import {atelier,gold,bronze,cream,red,black} from './devotional.js';
import {stonework,blossom,porchColumn} from './shrine-stone.js';

const {PI,cos,sin,sqrt,max}=Math;
export function garbhagriha(T,g,kit,floor,Z){
  const a=atelier(T,g,'Rajarajeshvara',0,floor,Z,1,kit.materials.granite.map);
  const {turn,bead,grid,wire,chain,lamp}=a;
  // IGNCA, Linga panel 01. Three courses, .60 + .45 + .60 m.
  const base=0x413532;
  turn('stone',base,0,0,0,[[0,0],[0,2.18],[.034,2.23],[.118,2.23],[.152,2.2],
    [.171,2.118],[.201,2.118],[.242,2.16],[.271,2.15],[.311,2.05],[.395,1.974],
    [.43,1.96],[.482,2.031],[.536,2.055],[.577,2.05],[.6,1.926],[.6,0]],96);
  turn('stone',0x302a29,0,0,0,[[.6,1.902],[.656,1.921],[.68,1.859],[.716,1.807],
    [.833,1.815],[.879,1.79],[.937,1.84],[.984,1.925],[1.05,1.925]],96);
  turn('stone',base,0,0,0,[[1.05,1.91],[1.078,2.016],[1.12,2.097],[1.176,2.097],
    [1.192,2.021],[1.233,2.02],[1.32,2.136],[1.428,2.217],[1.478,2.25],[1.622,2.25],
    [1.65,2.222],[1.65,2.127],[1.596,2.097],[1.588,1.982],[1.641,.798],[1.65,0]],96);
  // Northern outlet. The lip drops towards the centre of the channel.
  grid('stone',base,14,8,(u,v)=>{
    const t=2*u-1;
    return [2.036+v*.456,1.601+.05*t**6-v*.028,t*(.29-.09*v)];
  });
  for(const s of [-1,1])grid('stone',base,6,1,(u,v)=>
    [2.036+u*.456,1.651-.028*u-.182*(1-v),s*(.29-.09*u)]);
  const stone=0x201f21;
  turn('stone',stone,0,0,0,[[1.61,.75],[2.89,.75],[3.12,.748],[3.228,.739],
    [3.344,.715],[3.437,.678],[3.534,.608],[3.626,.504],[3.691,.389],
    [3.729,.241],[3.745,.113],[3.75,0]],112,(p,t)=>{
      p[3]=.83+.12*sin(t*16)+.054*sin(p[1]*73+t*4);return p;
    });
  // Keep the threshold clear of the lamps without closing the outer gallery.
  kit.block(0,Z+1.28,5,7.56);

  // Ivory cloth and its zari border follow the stone, including the back.
  grid('silk',cream,128,24,(u,v,j)=>{
    const t=2*PI*u,r=.773+.016*cos(t*15)+.01*sin(t*29+v*3)+.044*(1-v)**4;
    const y=1.631+v*.904-.061*cos(t)+.007*sin(67*v+t*6);
    return [r*sin(t),y,r*cos(t),.87+.1*sin(35*v+t*4)+.08*cos(t*15),
      j===2||j===20||j===23?0x983216:j<3||j>19?gold:cream];
  });
  // The crest, ash bars and bindu are fitted to the curvature of the shaft.
  const front=(x,y,d=.013)=>{
    const r=.75*sqrt(max(.001,1-(max(0,y-3.16)/.594)**2));
    return [x,y,d+sqrt(max(.001,r*r-x*x))];
  };
  for(let j=0;j<3;j++)grid('silk',0xfff4d6,54,4,(u,v)=>{
    const x=(u-.5)*.831,h=2.773+j*.134+.095*v+.004*sin(8*u+j);
    return [...front(x,h,.013+.003*sin(PI*v)),.99+.084*cos(u*26+j)];
  });
  for(const s of [-1,1]){
    wire('metal',gold,[front(s*.391,2.766,.021),front(s*.407,2.94,.023),front(s*.398,3.14,.019)],.021);
    const path=Array.from({length:15},(_,i)=>{
      const t=i/14;
      return front(.18*s*sin(t*PI)**.81,3.268+t*.421,.028);
    });
    chain(path,.019,18,true);
    wire('metal',gold,[front(s*.293,3.243),front(s*.117,3.204),front(0,3.194)],.018);
  }
  for(const [h,r] of [[2.638,.097],[3.44,.042]]){
    const z=front(0,h,.025)[2];
    bead('metal',gold,0,h,z,r,r,.016,24);
    bead('silk',red,0,h,z+.013,r*.52,r*.52,.015,20);
  }
  for(const s of [-1,1]){
    const line=(dx,dz)=>[[0,3.778,.012],[s*dx*.62,3.687,.203],[s*dx,3.39,dz*.89],
      [s*dx*1.046,3.142,dz],[s*dx*1.084,2.45,dz],[s*dx*1.137,1.717,dz+.074]];
    chain(line(.612,.478),.027,49,true);
    wire('silk',0x8f1624,line(.725,.336),v=>.046+.009*cos(198*v),72);
    wire('metal',gold,line(.762,.261),.016,36);
  }
  chain([[-.344,2.85,.709],[-.291,2.314,.761],[-.16,2.026,.824],[0,1.937,.851],
    [.16,2.026,.824],[.291,2.314,.761],[.344,2.85,.709]],.021,57);
  for(let i=0;i<83;i++){
    const t=(i-41)*.031,r=1.86+.129*cos(i*13);
    bead('silk',i%5<2?red:i%7?cream:gold,sin(t)*r,1.642+.009*sin(i),cos(t)*r,.051,.039,.056,6);
  }
  // Tall brass lamps either side, oil flames in front of the threshold.
  for(const s of [-1,1]){
    lamp(1.203*s,0,2.954,1.72);
    kit.block(s*1.203,Z+2.954,.52,.52);
    lamp(s*1.423,1.636,.712,1.859);
    for(const h of [2.159,2.486,2.818])
      turn('metal',gold,s*1.423,h,.712,[[0,.047],[.044,.153],[.082,.221],[.104,.22],[.091,.044]]);
  }
  // Embossed prabha behind the stone and a suspended ablution vessel.
  for(let j=0;j<3;j++){
    const r=1.625+j*.069;
    wire('metal',j===1?bronze:gold,Array.from({length:35},(_,i)=>
      [r*cos(i*PI/34),2.723+r*sin(i*PI/34),-.681]),j===1?.065:.029,52,10);
    for(const s of [-1,1])wire('metal',gold,[[s*r,1.58,-.681],[s*r,2.73,-.681]],.044,2);
  }
  for(let i=0;i<47;i++){
    const t=i*PI/46;
    bead('metal',gold,1.704*cos(t),2.723+1.704*sin(t),-.596,.046,.046,.032,8);
  }
  turn('metal',bronze,0,4.181,0,[[0,.024],[.061,.027],[.088,.091],[.115,.154],
    [.169,.226],[.241,.246],[.295,.224],[.365,.142],[.412,.144],[.432,.185],[.459,.178],[.441,0]],40);
  for(const s of [-1,1])wire('metal',bronze,[[s*.169,4.613,0],[0,5.193,0],[0,9.88,0]],.012,8);
  const {stone:wall,slab,finish}=stonework(T,a.group,kit.materials.granite.map);
  for(const s of [-1,1]){
    for(let j=0;j<9;j++){
      slab(2.458*s,.34+j*.68,0,.116,.679,5,.58+.08*sin(j));
    }
    for(const t of [1.649,2.786,3.602])porchColumn(wall,s*1.666,t,0,4.963,.137,true);
    for(const t of [3.687,4.454,5.241,5.697]){
      slab(s*1.623,2.474,t,.176,4.946,.192,.91);
      if(s===1)slab(0,4.846,t,3.223,.225,.218);
    }
    porchColumn(wall,s*1.932,-2.281,0,5.942,.201,true);
  }
  for(let j=0;j<10;j++)for(let k=-1;k<=1;k++)slab(k*1.656,.326+j*.652,-2.448,1.65,.65,.114,.51+.061*cos(j+7*k));
  for(let j=0;j<5;j++){
    slab(0,4.951+j*.196,0,4.93-j*.411,.207,4.93-j*.411,.83);
  }
  blossom(wall,0,4.85,3.806,0,.102);
  for(let j=0;j<7;j++)for(let k=-1;k<=1;k++)
    slab(k*1.041,.005,2.798+j*1.035,1.039,.016,1.033,.65);
  finish();a.finish();
  const light=new T.PointLight(0xffc275,16,7,2);
  light.position.set(-.627,2.949,2.53);a.group.add(light);
}
