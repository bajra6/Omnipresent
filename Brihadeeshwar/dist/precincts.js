// World X is north, +Z east. Modelled boundaries, in metres.
// All wall segments are shared by rendering, collision and the visitor map.
export const courts=[
  {name:'Maratha entrance',halfWidth:71,west:-82,east:120,portal:7.82,height:4.7},
  {name:'Keralantakan Tiruvasal',halfWidth:60,west:-70,east:86,portal:11.25,height:4.18},
  {name:'Rajarajan Tiruvasal',halfWidth:48,west:-57.6,east:56,portal:8.05,height:3.9}
];

export function buildOuterWalls(put,block){
  for(const [i,court] of courts.slice(0,2).entries()){
    const {halfWidth:w,west,east,portal,height:h}=court;
    const wall=(x,z,width,depth)=>{
      put('box',x,h/2,z,width,h,depth,i?'#96826d':'#77695b','wall');
      put('box',x,.235,z,width+.19,.47,depth+.19,'#776251');
      put('box',x,h+.105,z,width+.12,.21,depth+.12,'#a18e76');
      block(x,z,width+.19,depth+.19);
    };
    for(const s of [-1,1]){
      wall(w*s,(west+east)/2,.97,east-west+.97);
      // The existing Maratha front has a separate weathered parapet.
      if(i)wall(s*(w+portal)/2,east,w-portal,1.06);
    }
    wall(0,west,2*w,.97);
  }
}

export function withinWorld(x,z){
  const outer=courts[0];
  return Math.abs(x)<outer.halfWidth-.78 && z>outer.west+.78 && z<outer.east+19.3;
}

export function locationName(x,z){
  const side=Math.abs(x);
  if(z>courts[0].east-4 || side>60 || z< -70)return z>courts[0].east-4?'Maratha entrance':'Outer rampart';
  if(z>99)return 'Entrance court';
  if(z>80)return 'Keralantakan Tiruvasal';
  if(z>62 || side>48 || z< -57.6)return 'Outer courtyard';
  if(z>51)return 'Rajarajan Tiruvasal';
  if(side<15 && z>13 && z<31)return 'Nandi pavilion';
  if(z< -40)return 'Behind the vimana';
  if(side>35)return x>0?'North cloister':'South cloister';
  return z<0?'Main shrine':'Eastern courtyard';
}
