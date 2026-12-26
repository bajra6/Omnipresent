import {courtBuilding,siteHeight} from './court-building.js';

const amman={name:'Periyanayaki Amman',x:26.52,z:9.58,south:true,deck:1.38,width:8.58,
  back:-4.04,front:18.52,run:2.54,stair:3.42,ground:.36};
const nataraja={name:'Nataraja mandapa',x:25,z:40,south:true,deck:.812,width:6.77,
  back:-5.18,front:5.18,run:1.84,stair:2.21};
const subramanya={name:'Subramanya shrine',x:27,z:-76,south:false,deck:2.16,width:8.26,
  back:-4.16,front:19.21,run:4.49,stair:2.52};
const ganesha={name:'Ganesha shrine',x:-15.43,z:-80.7,deck:1.122,width:5.52,
  back:-2.68,front:6.32,run:2.49,stair:2.04};
const karuvoorar={name:'Karuvoorar shrine',x:9.32,z:-79,deck:.694,width:5.96,
  back:-2.516,front:2.524,run:1.585,stair:2.114};
const chandikesvara={name:'Chandikesvara shrine',x:18.2,z:-49.7,south:true,deck:1.411,width:4.52,
  back:-2.358,front:4.641,run:0};
const sites=[chandikesvara,karuvoorar,ganesha,subramanya,nataraja,amman];

export function courtyardHeight(x,z,base){
  for(const site of sites)base=siteHeight(site,x,z,base);
  if(x>=18.84 && x<22.87 && Math.abs(z+60.582)<.822)return 2.16*(x-18.84)/4.03;
  if(z>=-54.588 && z< -51.96 && Math.abs(x-14.848)<.717)return 1.411*(z+54.588)/2.628;
  return base;
}

function periyanayaki(T,root,kit){
  const {photo,elevation,porch,chamber,peak,box,end}=courtBuilding(T,root,kit,amman);
  const wall=photo('amman',550,412);
  const medallion=photo('hall',526,394);
  chamber(-3.416,9.13,6.77,4.18);
  porch(9.06,18.37,8.357,4.18,[1.88,3.73],[10.1,12.59,15.19,17.912],(x,y,z)=>{
    box(x,y+1.572,z,.506,.568,.481,'#d4b38f');
    for(const s of [-1,1]){
      medallion([390,247,430,294],x,y+1.32,z+s*.249,s>0?0:Math.PI,.457,.508,.034,null,10);
    }
  });
  for(const s of [-1,1]){
    const a=s*Math.PI/2;
    wall([248,222,320,250],s*3.405,1.386,0,a,6.06,4.139,.16);
    wall([345,222,428,250],s*3.405,1.386,6.171,a,5.122,4.139,.147);
    for(const z of [-3.01,3.36,8.7])box(s*3.054,5.989,z,.715,.59,.673);
  }
  wall([246,222,324,250],0,1.388,-3.435,Math.PI,6.05,4.132,.156);
  const rows=[[6.32,3.16,247,215,299,215],[7.82,3.16,248,203,299,203],[7.99,3.28,248,201,299,201],
    [8.14,2.49,254,199,293,199],[9.541,2.49,256,188,292,188],[9.69,2.62,256,186,292,186],
    [9.84,2.12,257,185,291,185],[10.73,2.12,257,178,291,178]];
  for(let k=0;k<4;k++)elevation('amman',550,412,0,0,k*Math.PI/2,rows,
    (u,v)=>.22*(Math.sin(u*Math.PI*4)**2)*Math.sin(Math.PI*v),44);
  box(0,10.768,0,4.392,.172,4.392);
  peak(10.824,2.396,2.168);
  end();
}

function danceHall(T,root,kit){
  const {photo,porch,pilaster,box,block,end}=courtBuilding(T,root,kit,nataraja);
  const y=nataraja.deck,h=3.94;
  porch(-5.04,5.11,6.73,h,[1.172],[-2.36,-.68,1.00,2.68,4.36]);
  for(const s of [-1,1]){
    box(s*3.12,y+h/2,0,.416,h,10.24);block(s*3.12,0,.416,10.24);
    for(const z of [-4.63,-2.35,0,2.35,4.63])pilaster(s*3.36,y,z,h,.407,false);
    for(const z of [-2.92,4.918]){
      box(s*2.154,y+h/2,z,1.74,h,.362);
      block(s*2.154,z,1.74,.362);
    }
    for(const z of [-2.68,4.98])pilaster(s*1.37,y,z,h,.41,false);
  }
  block(0,-4.94,6.22,.386);
  box(0,y+h/2,-4.94,6.22,h,.386);
  box(0,1.016,-4.17,2.88,.405,1.34,'#806444');
  block(0,-4.17,2.88,1.34);
  // Photographic reproduction of the Chola Nataraja fresco, set into
  // a recessed wall behind the ten columns shown on the site plan.
  photo('dancing',226,302)([29,14,206,284],0,1.246,-4.733,0,2.194,3.344);
  kit.photos.get('dancing').emissive.set(0xcab28b);
  for(const s of [-1,1])box(s*1.155,2.936,-4.657,.113,3.44,.223,'#ca9865');
  end();
}

function murugan(T,root,kit){
  const {photo,elevation,box,chamber,porch,block,put,end}=courtBuilding(T,root,kit,subramanya);
  const side=photo('muruga',960,720),pi=Math.PI;
  chamber(-3.721,13.967,7.42,3.716);
  porch(14.06,19.129,8.079,3.626,[1.868,3.673],[14.515,16.329,18.719]);
  // The southern flight joins the entrance platform between the pillar rows.
  for(let j=0;j<13;j++){
    const h=2.16*(1-j/13),x=-4.13-(j+.5)*.31;
    box(x,h/2,15.418,.31,h,1.644);
    for(const s of [-1,1]){
      box(x,h/2+.152,15.418+s*.93,.31,h+.304,.248,'#ceb285');
    }
  }
  for(const s of [-1,1])block(-6.145,15.418+s*.93,4.03,.248);
  const fluting=(u,v)=>Math.sin(pi*v)**.325*(.032+.172*Math.sin(pi*u*13)**6+.115*Math.sin(pi*u*4)**8);
  for(const s of [-1,1]){
    const a=s*pi/2;
    // Read across the south elevation from west to east.
    side([51,474,706,585],s*3.732,2.16,5.109,a,17.661,3.721,0,fluting,88);
    side([46,453,705,475],s*4.147,5.882,5.109,a,18.379,.704,.062,null,22);
    side([60,590,679,676],s*4.256,.104,4.764,a,17.645,2.039,.054,null,25);
    side([339,378,705,448],s*3.659,6.617,8.916,a,10.172,1.812,0,
      (u,v)=>.136*(1-Math.cos(10*pi*u))*Math.sin(v*pi),55);
  }
  side([54,475,314,584],0,2.173,-3.748,pi,7.284,3.707,0,fluting,58);
  // Graduated miniature shrines on the parapet, above the long mandapa.
  box(0,7.47,8.896,7.335,1.716,10.25);
  for(let k=0;k<6;k++){
    const z=4.616+1.729*k;
    for(const s of [-1,1]){
      put('dome',s*3.186,8.47,z,1.007,.766,1.007,'#b09371','trim',pi/8);
      put('pot',s*3.186,8.973,z,.17,.308,.17,'#b19478');
    }
  }
  const rows=[[6.63,3.96,145,624,796,624],[8.36,3.96,169,534,772,534],
    [8.59,3.37,225,512,710,512],[9.672,3.325,227,445,696,445],[9.85,3.385,232,436,691,436],
    [10.072,2.815,258,426,677,426],[11.466,2.815,267,374,661,374],[11.62,2.925,282,365,642,365],
    [11.778,2.217,317,354,615,354],[12.67,2.217,327,317,601,317],[12.807,2.356,340,313,594,313],
    [13.018,1.807,390,298,545,298],[13.946,1.807,391,258,543,258]];
  for(let i=0;i<4;i++)elevation('subramanya',960,640,0,0,i*pi/2,rows,
    (u,v)=>Math.sin(pi*u)**.4*(.097+.168*Math.cos(pi*u*4)**4+.081*Math.sin(pi*v*7)),64);
  // Octagonal diamond-tiled cap and a sculpted dormer on each cardinal face.
  put('dome',0,14.748,0,4.402,1.976,4.402,'#a1805b','trim',pi/8);
  for(let i=0;i<4;i++){
    const a=i*pi/2;
    side([183,117,242,172],2.072*Math.sin(a),13.964,2.072*Math.cos(a),a,1.291,1.143,.19);
  }
  put('pot',0,16.053,0,.531,.963,.531,'#c08e43','metal');
  end();
}

function vinayagar(T,root,kit){
  const {box,block,photo,pilaster,porch,cornice,elevation,peak,end}=courtBuilding(T,root,kit,ganesha);
  const deck=ganesha.deck,h=3.69;
  porch(2.19,6.24,5.38,3.156,[1.67],[3.143,5.728]);
  cornice(-2.513,2.514,5.014,deck+h);
  box(0,deck+h/2,-.784,4.98,h,3.374);
  block(0,-.784,4.98,3.374);
  for(const s of [-1,1]){
    box(1.713*s,deck+h/2,1.729,1.55,h,1.727);
    block(1.713*s,1.729,1.55,1.727);
    pilaster(s*1.166,deck,2.636,h,.374,false);
    for(const z of [-2.182,0,2.19])pilaster(s*2.487,deck,z,h,.377,false);
  }
  box(0,4.412,1.744,1.939,.801,1.708);
  box(0,1.396,1.782,1.921,.537,1.841,'#624c39');
  block(0,2.041,1.96,1.303);
  box(0,2.831,.949,2.03,2.612,.093,'#1b1612');
  // Trace the trunk, crown, two knees and raised arms of the photographed
  // Vinayagar separately. The recess conceals the edges of the relief.
  const idol=photo('vinayaka',1904,2559);
  idol([125,136,1754,2325],0,1.627,1.019,0,1.86,2.489,0,(u,v)=>{
    const a=2*u-1;
    const mound=(x,y,w,h)=>Math.exp(-(((a-x)/w)**2+((v-y)/h)**2));
    const curve=.038+.363/(1+Math.exp(42*(v-.453)));
    return .278*mound(0,.429,.64,.331)+.328*mound(0,.763,.347,.232)
      +.194*mound(curve,.581,.132,.202)+.143*mound(.519,.419,.21,.064)
      +.197*mound(Math.sign(a)*.537,.221,.279,.149)+.134*mound(Math.sign(a)*.754,.579,.183,.248);
  },84);
  kit.photos.get('vinayaka').emissive.set(0xaca69c);
  const rows=[[5.528,2.456,191,574,822,583],[6.513,2.456,198,486,804,497],
    [6.719,2.179,219,471,784,481],[7.436,2.179,248,378,749,391],
    [7.528,1.95,255,366,737,381],[8.387,1.95,284,285,716,303],
    [8.911,1.853,307,235,684,240],[9.024,1.553,342,221,651,230],[9.669,1.553,356,156,646,161]];
  for(let k=0;k<4;k++)elevation('ganapati',960,640,0,0,k*Math.PI/2,rows,
    (u,v)=>Math.sin(Math.PI*u)**.3*(.196*Math.cos((u-.5)*Math.PI*5)**4+.135*Math.sin(Math.PI*v*4)**2),68);
  peak(9.641,1.566,1.876);
  end();
}

// The documented Karuvur entrance has a low parapet, two slender central
// columns and coursed granite side walls with a plain open front.
function sageHall(T,root,kit){
  const {box,block,porch,pilaster,end}=courtBuilding(T,root,kit,karuvoorar);
  const y=karuvoorar.deck,h=2.934;
  porch(-2.436,2.342,5.861,h,[1.043],[-1.36,.242,2.115]);
  for(const s of [-1,1]){
    block(s*2.623,0,.594,4.812);
    for(let j=0;j<9;j++){
      for(let k=0;k<5;k++){
        const a=-2.41+4.82*k/5,b=a+4.82/5;
        const left=k===0?a:a+(j%2)*.374,right=k===4?b:b+(j%2)*.374;
        box(s*2.623,y+h*(j+.5)/9,(left+right)/2,.59,h/9,right-left,
          ['#9a8b78','#b8a88a','#8d8171','#978467'][(2*k+j)%4]);
      }
    }
    pilaster(s*2.633,y,2.308,h,.469,false);
    box(s*1.644,y+h/2,-2.214,1.43,h,.5,'#756658');
  }
  box(0,2.133,-2.433,2.391,h,.119,'#291f19');block(0,-2.28,5.61,.569);
  for(let i=-5;i<=5;i++)box(i*.163,1.957,-2.071,.029,2.52,.032,'#675344','metal');
  for(const a of [1.016,2.39,3.176])box(0,a,-2.047,1.921,.042,.053,'#705d4c','metal');
  box(0,4.487,0,5.937,.319,4.989,'#70645a');
  for(let i=-10;i<=10;i++)box(i*.293,4.146,2.734,.289,.173,.195,'#ab9b84');
  end();
}

function chandesha(T,root,kit){
  const {box,block,photo,chamber,porch,elevation,put,peak,end}=courtBuilding(T,root,kit,chandikesvara);
  const pi=Math.PI;
  chamber(-2.133,2.073,4.177,2.356);
  porch(2.117,4.588,4.289,2.356,[1.79],[4.331]);
  for(let i=0;i<9;i++){
    const x=-2.26-.292*(i+.5),h=1.411*(1-i/9);
    box(x,h/2,3.352,.292,h,1.433);
    for(const s of [-1,1])box(x,h/2+.12,3.352+s*.868,.291,h+.245,.248);
  }
  for(const s of [-1,1])block(-3.574,3.352+s*.868,2.628,.248);
  const facade=photo('chanda',616,409);
  // Balance the deep red shadow in the west-side reference at dusk.
  kit.photos.get('chanda').color.setRGB(.72,1.47,1.62);
  kit.photos.get('chanda').emissive.setRGB(.21,.46,.63);
  for(const s of [-1,1]){
    facade([67,264,236,323],2.108*s,1.43,0,s*pi/2,4.061,2.323,.091);
    facade([66,329,321,379],2.389*s,.031,1.144,s*pi/2,6.884,1.372,.029);
  }
  facade([72,265,205,326],0,1.422,-2.159,pi,3.676,2.332,.11);
  for(let k=0;k<4;k++){
    const a=k*pi/2;
    elevation('chanda',616,409,0,0,a,[[4.525,1.953,70,240,201,240],[5.649,1.953,77,199,195,199],
      [5.78,1.503,87,190,185,190],[6.453,1.503,92,165,179,165],
      [6.614,1.104,101,158,169,158],[7.24,1.104,100,133,171,133]],
      (u,v)=>.213*Math.sin(pi*u*3)**2*Math.sin(pi*v),38);
    photo('pillars',449,299)([252,53,291,82],1.201*Math.sin(a),7.185,1.201*Math.cos(a),a,.947,.786,.183);
  }
  peak(7.213,1.516,1.331);
  for(const s of [-1,1])put('pot',s*1.802,4.634,4.165,.303,.471,.303,'#a88654');
  end();
}

export function buildCourt(T,root,kit){
  periyanayaki(T,root,kit);
  chandesha(T,root,kit);
  sageHall(T,root,kit);
  vinayagar(T,root,kit);
  murugan(T,root,kit);
  danceHall(T,root,kit);
}
