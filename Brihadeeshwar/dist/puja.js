import {batch} from './temple-stone.js';

const {PI,cos,sin,max,min}=Math,tau=2*PI;
const cache=new WeakMap();
export function pujaMaterial(T){
  let material=cache.get(T.DefaultLoadingManager);
  if(!material){
    const map=new T.TextureLoader().load(new URL('./textures/puja.webp',import.meta.url).href);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=6;
    material=new T.MeshStandardMaterial({map,color:0xf1ded1,roughness:.4,metalness:.37,
      bumpMap:map,bumpScale:.0015,emissiveMap:map,emissive:0x957357,side:T.DoubleSide});
    cache.set(T.DefaultLoadingManager,material);
  }
  return material;
}
export function ritualMetal(T,parent){
  return batch(T,parent,pujaMaterial(T));
}

// Diameters and elevations follow the lamp at the right of the puja atlas.
// A five-lobed rim holds separate oil, wicks and two-tone flame tips.
const profile=[[1226,0],[1226,84],[1213,87],[1191,81],[1177,84],[1165,79],[1154,59],
  [1137,52],[1124,37],[1093,30],[1082,42],[1074,40],[1060,22],[1037,27],[1021,21],
  [1011,25],[998,28],[979,34],[961,29],[948,21],[909,18],[882,20],[873,30],[861,21],
  [844,20],[823,33],[804,33],[789,19],[758,19],[747,27],[737,24],[718,19],[692,36],
  [674,31],[655,18],[580,18],[560,28],[548,20],[519,20],[502,37],[490,38],[476,21],
  [446,18],[434,23],[407,14],[383,19],[368,14],[351,29],[336,25],[322,16],
  [310,37],[299,39],[293,55],[273,70],[268,90],[262,89],[262,78],[268,28],
  [254,25],[236,17],[222,19],[209,28],[196,22],[186,14],[174,20],[165,15],[151,33],
  [132,37],[113,27],[93,13],[79,16],[66,10],[52,6],[42,7],[22,0]];
export function vilakku(cut,{turn,wire,contact},x,y,z,h){
  const foot=h*.09,level=y+.797*h;
  contact(x,z,foot*1.87,foot*1.67,y+.004);
  cut.grid(40,profile.length-1,(u,v)=>{
    const [py,r]=profile[Math.round(v*(profile.length-1))],t=tau*(u-.5);
    const lip=py<=276&&py>=261?max(0,cos(5*t))**5:0;
    const radius=(r*(1+.028*cos(14*t))+lip*18)*h/1070;
    return [x+sin(t)*radius,y+(1226-py)*h/1204,z+cos(t)*radius,
      (1160+.88*r*sin(t))/1254,py/1254,.84+.23*cos(t)+.07*sin(19*t)];
  });
  turn('stone',0x4b2609,x,level-.004*h,z,[[0,h*.071],[.001,h*.024]],36);
  for(let j=0;j<5;j++){
    const t=tau*j/5,s=sin(t),c=cos(t);
    const px=x+.099*h*s,pz=z+.099*h*c;
    wire('stone',0x452205,[[x+.062*h*s,level,z+.062*h*c],[px,level+.005*h,pz],
      [px+.003*s,level+.014*h,pz+.003*c]],h*.0038,5,6);
    const height=.048*h*(1+.12*sin(x*53+j*12.3));
    turn('fire',0xffb524,px,level+.009*h,pz,
      [[0,.002],[.12,.007],[.32,.008],[.54,.005],[.83,.002],[1,0]]
      .map(([v,r])=>[height*v,r*h,r*h,v*v*height*(.115+.1*sin(j+z))]),10,
      (p,a,v)=>[...p.slice(0,3),v<.25?1.2:v<.72?3:1.5,v<.25?0xf67313:v<.72?0xffde73:0xff950a]);
  }
}

// Model a flower once per variety. Individual concave petals overlap in
// offset whorls. Per-instance colour, roll and tilt break up repetition.
function blossom(T,type){
  const p=[],c=[],indices=[],col=new T.Color();
  const jasmine=type===0,rose=type===1,leaf=type===3;
  const layers=leaf?1:jasmine?2:rose?4:3;
  for(let k=0;k<layers;k++){
    const count=leaf?1:jasmine?6:rose?7-k:12-k;
    for(let j=0;j<count;j++){
      const angle=j*tau/count+2.4*k,reach=1-.198*k;
      for(let v=0;v<=4;v++)for(let u=0;u<=4;u++){
        const t=v/4,b=u*.5-1;
        const w=b*(.008+sin(t*PI)**.63)*(leaf?.34:jasmine?.36:rose?.62:.32)*reach;
        const r=reach*t*(1-.075*b*b)+.04*sin(j*5+k)*t;
        const h=leaf?.08*sin(PI*t)-.09*b*b:
          .13*k+t*(.19+.18*k+.09*sin(j*37))+.25*sin(PI*t)+b*b*(.09+.07*sin(7*j))-.12*t**4;
        const i=p.length/3;
        p.push(r*cos(angle)-w*sin(angle),h,r*sin(angle)+w*cos(angle));
        col.set(leaf?0x87ae42:jasmine?0xfff4d4:rose?0xcb1233:0xffad12);
        col.multiplyScalar((.37+.77*t)*(1+.16*cos(angle*3)+.07*k));
        c.push(col.r,col.g,col.b);
        if(u&&v)indices.push(i-6,i-1,i,i-6,i,i-5);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}
const petals=new WeakMap();
export function offerings(T,parent,x,y,z,width,seed=11,arc=0){
  let resources=petals.get(T.DefaultLoadingManager);
  if(!resources){
    resources={flowers:[0,1,2,3].map(t=>blossom(T,t)),mat:new T.MeshStandardMaterial({
      side:T.DoubleSide,vertexColors:true,roughness:.84,emissive:0x1f1006})};
    petals.set(T.DefaultLoadingManager,resources);
  }
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const n=Math.ceil(width*10),rows=[[],[],[],[]],dummy=new T.Object3D();
  function place(kind,q,h,d,r){
    const t=q*arc;
    dummy.position.set(x+(arc?width*sin(t)/arc:q*width),y+h,z+d+(arc?width*(cos(t)-1)/arc:0));
    dummy.rotation.set(kind===3?.12:(.28+.89*random()),random()*tau,(random()-.5)*.89,'ZXY');
    dummy.scale.setScalar(r*(.86+random()*.24));dummy.updateMatrix();
    rows[kind].push(dummy.matrix.clone());
  }
  for(let i=0;i<n;i++){
    const q=(i+.28+.44*random())/n-.5;
    place(3,q,.012,-.062,.166);
    place(i%3===0?1:2,q,.045,.015*random(),.069);
    for(let j=0;j<3;j++)place(0,q+(random()-.5)/n,.022+.058*random(),.097*random()-.024,.038);
    if(i%3===1)place(1,q+(random()-.5)/n,.074+.04*random(),-.033*random(),.078);
  }
  rows.forEach((matrices,i)=>{
    const mesh=new T.InstancedMesh(resources.flowers[i],resources.mat,matrices.length);
    matrices.forEach((m,k)=>mesh.setMatrixAt(k,m));
    mesh.name=['Jasmine','Roses','Marigolds','Leaves'][i];
    mesh.receiveShadow=true;parent.add(mesh);
  });
}
