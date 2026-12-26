// X runs north, +Z runs east. The outer gateway projects from the enclosure.
// Estimate the short return length from the spacing of the two towers in compound.png.
export const outer={name:'Keralantakan Tiruvasal',halfWidth:51,west:-107,east:91,portal:11.96};
export const inner={name:'Rajarajan Tiruvasal',halfWidth:37.5,west:-94,east:56,portal:8.05};
export const maratha={name:'Maratha entrance',east:outer.east+17.6,portal:7.82};
export const gates=[maratha,outer,inner];

// The ends of the cross wall meet the sides of Keralantakan. Each return
// steps inward from there to the shoulder of the smaller Maratha arch.
const {halfWidth:w,east,west,portal}=outer;
export const shoulder=9.31;
export const outerOutline=[
  [maratha.east,maratha.portal],[maratha.east,shoulder],[east,shoulder],
  [east,w],[west,w],[west,-w],[east,-w],[east,-shoulder],
  [maratha.east,-shoulder],[maratha.east,-maratha.portal]
];
export const innerOutline=[
  [inner.east,inner.portal],[inner.east,inner.halfWidth],[inner.west,inner.halfWidth],
  [inner.west,-inner.halfWidth],[inner.east,-inner.halfWidth],[inner.east,-inner.portal]
];

export function withinWorld(x,z){
  return Math.abs(x)<w-.78 && z>west+.78 && z<maratha.east+28;
}

export function locationName(x,z){
  const side=Math.abs(x);
  if(z>maratha.east-3.1 && side<shoulder)return 'Maratha entrance';
  if(z>east+5.1)return side<shoulder?'Entrance passage':'Eastern approach';
  if(z>east-6&&side<portal)return outer.name;
  if(side>inner.halfWidth || z<inner.west)return 'Outer rampart';
  if(z>inner.east+6)return 'Outer courtyard';
  if(z>inner.east-5)return 'Rajarajan Tiruvasal';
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
