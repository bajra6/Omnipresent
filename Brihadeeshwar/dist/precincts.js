// World X is north, +Z east. Modelled boundaries, in metres.
// All wall segments are shared by rendering, collision and the visitor map.
export const courts=[
  {name:'Maratha entrance',halfWidth:71,west:-118,east:120,portal:7.82,height:4.7},
  {name:'Keralantakan Tiruvasal',halfWidth:60,west:-106,east:86,portal:11.25,height:4.18},
  {name:'Rajarajan Tiruvasal',halfWidth:37.5,west:-94,east:56,portal:8.05,height:3.9}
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
  if(z>courts[0].east-4 || side>60 || z< -106)return z>courts[0].east-4?'Maratha entrance':'Outer rampart';
  if(z>99)return 'Entrance court';
  if(z>80)return 'Keralantakan Tiruvasal';
  if(z>62 || side>37.5 || z< -94)return 'Outer courtyard';
  if(z>51)return 'Rajarajan Tiruvasal';
  if(x>17 && x<31 && z>36 && z<44)return 'Nataraja mandapa';
  if(x>18 && x<32 && z< -52 && z> -82)return 'Subramanya shrine';
  if(x< -11 && x> -20 && z< -67 && z> -86)return 'Ganesha shrine';
  if(x>5.4 && x<13 && z< -69 && z> -84)return 'Karuvoorar shrine';
  if(x>12 && x<21 && z< -46 && z> -55)return 'Chandikesvara shrine';
  if(x>5 && x<32 && z>4.7 && z<14.3)return 'Periyanayaki Amman';
  if(side<15 && z>13 && z<31)return 'Nandi pavilion';
  if(side<7.1 && z< -7 && z> -44)return z> -13?'Entrance porch':z> -29?'Mukha mandapa':z> -40?'Maha mandapa':'Antarala';
  if(z<= -44 && z> -68 && side<8.32)return side>5.7||z< -61.6?'Pradakshina path':'Sanctuary';
  if(z< -71)return 'Behind the vimana';
  if(side>32)return x>0?'North cloister':'South cloister';
  return z<0?'Main shrine':'Eastern courtyard';
}
