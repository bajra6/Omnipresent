import {atelier,bronze} from './devotional.js';
import {batch} from './temple-stone.js';
import {ritualMetal,pujaMaterial} from './puja.js';
import {stonework,blossom,porchColumn} from './shrine-stone.js';

const {PI,cos,sin,sqrt,max}=Math;
export function garbhagriha(T,g,kit,floor,Z){
  const a=atelier(T,g,'Rajarajeshvara',0,floor,Z,1,kit.materials.granite.map);
  const {turn,grid,wire,lamp}=a,tau=2*PI;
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
  // The passage opens into the gallery on both sides of the threshold.
  // Keep the clear crossing at z=-48.3, outside the protected chamber.
  kit.block(0,Z+2.39,5,9.78);
  const stone=new T.MeshStandardMaterial({map:null,side:T.DoubleSide});
  const metal=ritualMetal(T,a.group);
  const surface=(x,y,z,u,v,l=1)=>[x,y,z,u/1254,v/1254,l];
  // Wrap the markings around a 1.50 m shaft. Only the front bears ash,
  // kumkum and the chain. Return the sides into plain polished granite.
  const shaft=[[1.603,.75,1222],[2.31,.75,696],[2.39,.75,652],[2.592,.75,440],
    [2.731,.75,398],[2.852,.75,361],[3.203,.749,192],[3.269,.732,165],[3.34,.719,141],
    [3.452,.669,120],[3.551,.594,104],[3.619,.495,93],[3.69,.365,85],
    [3.73,.214,81],[3.75,.001,79]];
  const polished=batch(T,a.group,stone);
  const shell=(t,py,r)=>surface(r*sin(t),0,r*cos(t),245+157*sin(t),py,.7+.31*cos(t));
  polished.grid(128,shaft.length-1,(u,v)=>{
    const [y,r,py]=shaft[Math.round(v*(shaft.length-1))],t=(u-.5)*2*PI;
    const p=shell(t,py,r);p[1]=y;
    if(cos(t)<0){p[3]=(97+12*sin(t*2))/1254;p[4]=(525+66*cos(t))/1254;}
    return p;
  });
  // A separate pleated silk wrap and raised centre pleat.
  metal.grid(128,40,(u,v)=>{
    const t=2*PI*(u-.5),f=.5+.5*cos(15*t+v*1.73);
    const r=.77+.014*f+.007*sin(31*t+v*5)+.033*(1-v)**3+.022*max(0,cos(t))**36;
    const p=shell(t,1213-526*v,r);
    p[1]=1.622+.818*v-.044*cos(t)+.009*sin(7*t+v);
    p[3]=(245+174*sin(t))/1254;
    p[5]=.8+.19*f;return p;
  });
  // The strands wrap the shoulders and hang free at the pedestal.
  for(const s of [-1,1]){
    const path=new T.CatmullRomCurve3([[0,3.789,.025],[.346,3.719,.123],[.644,3.49,.235],
      [.765,3.141,.307],[.796,2.64,.321],[.815,2.13,.37],[.856,1.658,.486]]
      .map(([x,y,z])=>new T.Vector3(x*s,y,z)));
    const frames=path.computeFrenetFrames(96,false),pts=path.getSpacedPoints(96);
    metal.grid(16,96,(u,v)=>{
      const k=Math.round(v*96),t=u*2*PI,r=.057+.007*sin(223*v)+.004*cos(7*t+51*v);
      const p=pts[k].clone().addScaledVector(frames.normals[k],r*sin(t)).addScaledVector(frames.binormals[k],r*cos(t));
      return surface(p.x,p.y,p.z,245+s*(197+13*sin(t)),245+953*v,.81+.18*cos(v*173));
    });
  }
  // Flower medallion resting at the crown.
  metal.grid(36,20,(u,v)=>{
    const t=tau*u,f=PI*v,q=sin(f);
    return surface(.205*q*sin(t),3.746-.108*cos(f),.174+.129*q*cos(t),248+55*q*sin(t),50+32*cos(f));
  });

  // Thiruvachi: relief work on two shafts, a recessed repouss? panel,
  // a curved rim with a scalloped silhouette and the projecting crest.
  const archY=3.476;
  const pillar=[[1.57,60,1225],[1.68,59,1199],[1.72,48,1190],[1.845,46,1088],
    [1.874,42,1069],[1.91,50,1044],[1.994,45,998],[2.264,44,888],
    [2.31,50,878],[2.39,43,797],[2.861,41,558],[2.924,47,525],
    [3.03,45,483],[3.132,56,447],[3.184,66,433],[3.254,64,423],
    [3.385,55,387],[3.52,55,347],[3.65,45,291]];
  for(const s of [-1,1]){
    metal.grid(40,pillar.length-1,(u,v)=>{
      const [h,r,py]=pillar[Math.round(v*(pillar.length-1))],t=tau*u;
      const w=r*.0069;
      return surface(1.344*s+w*sin(t),h,-1.136+.53*w*cos(t),765+211*s+.91*r*sin(t),py,.63+.26*cos(t));
    });
  }
  metal.grid(52,40,(u,v)=>{
    const x=2*u-1,top=archY+1.005*sqrt(max(0,1-x*x));
    return surface(1.192*x,1.56+(top-1.56)*v,-1.48-.092*cos(PI*x),
      765+147*x,1160-(816+116*sqrt(max(0,1-x*x)))*v,.56);
  });
  metal.grid(136,32,(u,v)=>{
    const t=PI*u,c=cos(t),s=sin(t);
    const r=145+v*(113+13*cos(20*t));
    return surface(.00663*r*c,archY+.00489*r*s,-1.253+.154*sin(PI*v)+.052*cos(5*PI*v),
      766+r*c,354-.91*r*s,.68+.16*sin(v*PI));
  });
  const crest=[[3.975,2,244],[4.11,29,185],[4.32,50,144],[4.43,99,121],
    [4.626,77,76],[4.75,49,40],[4.82,2,20]];
  metal.grid(36,crest.length-1,(u,v)=>{
    const [h,r,py]=crest[Math.round(v*(crest.length-1))],t=tau*u;
    return surface(.0058*r*sin(t),h,-1.023+.0017*r*cos(t),775+r*sin(t),py,.87);
  });
  // One atlas is shared with the lamp bodies. Give the stone its own
  // specular response so a lamp reflects differently on stone and brass.
  metal.finish();
  const atlas=pujaMaterial(T).map;
  stone.map=stone.bumpMap=stone.emissiveMap=atlas;
  stone.emissive.set(0x9b8980);stone.roughness=.39;stone.bumpScale=.00062;
  polished.finish();
  a.flowers(0,1.644,2.019,4.36,123,2.16);
  for(const s of [-1,1]){
    lamp(1.179*s,0,2.898,1.84);
    a.flowers(.879*s,0,2.883,.389,15+s);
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
  const light=new T.PointLight(0xffdb9c,11,7,2);
  light.position.set(-.627,2.949,2.53);a.group.add(light);
}
