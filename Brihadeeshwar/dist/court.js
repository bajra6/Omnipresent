import {atelier} from './devotional.js';
import {roundedSections} from './sculpture.js';
import {dancingShiva} from './nataraja.js';
import {shrineAltar} from './icons.js';
import {blossom} from './shrine-stone.js';
import {batch} from './temple-stone.js';
import {ganesha,buildGanapati} from './ganapati.js';
import {courtBuilding,siteHeight} from './court-building.js';

const amman={name:'Periyanayaki Amman',x:26.52,z:9.58,south:true,deck:.4,width:8.58,
  back:-4.04,front:18.52,run:0,ground:.36};
const nataraja={name:'Nataraja mandapa',x:25,z:40,south:true,deck:.812,width:6.77,
  back:-5.18,front:5.18,run:1.84,stair:2.21};
const subramanya={name:'Subramanya shrine',x:27,z:-76,south:false,deck:2.16,width:8.26,
  back:-4.16,front:19.21,rails:true,run:4.49,stair:2.52};
const sideFlight={z:15.418,width:1.644,run:4.03};
const karuvoorar={name:'Karuvoorar shrine',x:9.32,z:-79,deck:.694,width:5.96,
  back:-2.516,front:2.524,run:1.585,stair:2.114};
const chandikesvara={name:'Chandikesvara shrine',x:18.2,z:-49.7,south:true,deck:1.411,width:4.52,
  back:-2.358,front:4.641,run:0};
const sites=[chandikesvara,karuvoorar,ganesha,subramanya,nataraja,amman];

export function courtyardHeight(x,z,base){
  for(const site of sites)base=siteHeight(site,x,z,base);
  const landing=subramanya.x-subramanya.width/2;
  const foot=landing-sideFlight.run;
  if(x>=foot&&x<landing&&Math.abs(z-subramanya.z-sideFlight.z)<sideFlight.width/2)
    return subramanya.deck*(x-foot)/sideFlight.run;
  if(z>=-54.588 && z< -51.96 && Math.abs(x-14.848)<.717)return 1.411*(z+54.588)/2.628;
  return base;
}

function periyanayaki(T,root,kit){
  const b=courtBuilding(T,root,kit,amman);
  shrineAltar(T,b,amman,'Periyanayaki');
  const {stone,slab,profile,pedestal,pillar,porch,chamber,bay,peak,end}=b;
  // The open, six-post front sits almost flush with the court. Only the
  // enclosed part has a high plinth. The eave sweeps back down both sides.
  // Leave the approach clear between raised side courses.
  for(const s of [-1,1])pedestal(-3.68,9.11,1.34,.04,1.27,3.03*s);
  for(const s of [-1,1])b.block(s*3.03,2.715,1.34,12.79);
  pedestal(-3.68,-3.194,5.14,.04,1.27);
  chamber(-3.42,9.18,6.77,3.84,2.095);
  porch(9.18,18.37,8.357,3.84,[.976,2.331,3.746],[9.83,12.59,15.19,17.912]);
  // The flared ends of the transverse beams turn inwards over the aisle.
  for(const z of [9.83,12.59,15.19,17.912]){
    for(const s of [-1,1])for(const x of [.976,2.331,3.746]){
      profile(x*s,z,[[3.782,.216,.197,.59],[3.826,.283,.202,.77],
        [3.861,.324,.237,.96],[3.874,.321,.236,.88],[3.908,.309,.201,.57],
        [3.938,.412,.202,.87],[4.007,.472,.212,.94],[4.124,.481,.217,.84],
        [4.158,.538,.251,.89],[4.212,.539,.252,.89],[4.236,.548,.251,.77]]);
      for(const k of [-1,1])for(const q of [-1,1]){
        blossom(stone,x*s+q*.342,4.052,z+k*.214,k>0?0:Math.PI,.088);
      }
    }
  }
  for(let i=1;i<15;i++)slab(0,4.218,9.19+i*.605,7.91,.06,.034,.47);
  for(const s of [-1,1]){
    const a=s*Math.PI/2;
    for(const z of [-3,-1.43,1.43,2.7,4.11,5.75,7.19,8.81]){
      pillar(3.407*s,z,1.302,2.926,.126);
    }
    bay(s*3.437,0,a,1.38,2.489,1.47,true);
    bay(s*3.437,4.913,a,1.38,2.489,.947,true);
    for(const z of [-2.26,2.11,3.406,6.496,8.028]){
      slab(3.414*s,2.51,z,.118,2.291,.926,.86);
      slab(3.425*s,3.688,z,.157,.116,1.041);
    }
    for(const z of [9.835,12.59,15.19,17.912]){
      // Outer square piers have a deep shoulder at the eave.
      slab(s*3.828,3.982,z,.747,.522,.693,.79);
    }
    for(let i=0;i<33;i++)slab(s*3.48,4.597,-2.95+i*.367,.29,.196,.165,.83);
  }
  bay(0,-3.497,Math.PI,1.38,2.49,1.47,true);
  for(let i=-19;i<=19;i++)slab(i*.207,4.995,18.297,.135,.134,.168,.81);
  slab(0,5.108,13.76,7.926,.253,8.746,.82);
  // Set back the upper gallery beneath the domical crown.
  for(const [y,r,h] of [[4.985,3.195,1.61],[6.595,2.374,1.278]]){
    const t=y+h;
    slab(0,y+h*.5,0,2*r,h,2*r,.72);
    profile(0,0,[[t-.232,r+.083,r+.083,.58],[t-.182,r+.298,r+.298,.77],
      [t-.093,r+.247,r+.247,1],[t-.052,r+.128,r+.128,.86],[t,r+.145,r+.145,.97],
      [t,r-.93,r-.93,.85]]);
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2,s=Math.sin(a),c=Math.cos(a);
      bay(s*(r+.058),c*(r+.058),a,y+.055,h*.873,h*.791);
      for(const d of [-.91,-.548,.548,.91])pillar(s*r+c*r*d,c*r-s*r*d,y,h-.158,.105);
    }
    for(const s of [-1,1])for(const k of [-1,1]){
      profile(s*(r-.4),k*(r-.4),[[t,.44,.44,.67],[t+.148,.451,.451,.88],
        [t+.212,.394,.394,1],[t+.397,.276,.276,.98],[t+.476,.103,.103,.91],[t+.594,0,0,1]],0,.55,4);
    }
  }
  peak(7.81,2.021,2.115);
  end();
}

// Stagger the vertical joints between successive masonry courses, keeping
// both quoins flush with the entrance. The joints are actual bevels.
function sideWall(b,x,z,length,y,h,w,n,across){
  b.block(x,z,w,length);
  for(let j=0;j<n;j++){
    const edge=i=>z+length*((i>0&&i<across?i+(j%2)*.391:i)/across-.5);
    for(let k=0;k<across;k++){
      const a=edge(k),c=edge(k+1);
      b.slab(x,y+h*(j+.5)/n,(a+c)/2,w,h/n,c-a,.764+.133*Math.sin(13*k+21*j+x));
    }
  }
}

function danceHall(T,root,kit){
  const b=courtBuilding(T,root,kit,nataraja);
  const {porch,pillar,slab,block,end}=b;
  const y=nataraja.deck,h=3.56,t=y+h;
  porch(-5.04,5.11,6.73,h,[1.172],[-2.36,-.68,1,2.68,4.677],false);
  for(const s of [-1,1]){
    sideWall(b,s*3.079,0,10.227,y,h,.541,10,8);
    for(const z of [-4.79,-2.35,0,2.35,4.79])pillar(s*3.31,z,y,h,.145);
    for(const z of [-3.556,-1.174,1.174,3.556]){
      const a=s*Math.PI/2;
      // Shallow blind openings beneath the drip ledge.
      slab(s*3.384,y+1.86,z,.088,1.746,1.101,.64);
      for(const q of [-1,1])pillar(s*3.442,z+q*.457,y+.973,1.542,.081);
      for(const [dy,w,t,d] of [[.94,1.38,.12,.19],[2.473,1.28,.097,.254],
        [2.598,1.421,.139,.332],[2.721,1.261,.101,.224]]){
        slab(s*3.413,y+dy,z,w,t,d,.97,a);
      }
    }
    for(const [dy,depth] of [[.135,.229],[.286,.098],[2.98,.11],[3.265,.19]])
      slab(s*3.339,y+dy,0,.241,depth,10.263);
    slab(s*2.154,y+h/2,-2.92,1.74,h,.362);
    block(s*2.154,-2.92,1.74,.362);
    pillar(s*1.37,-2.68,y,h,.184);
    pillar(s*3.041,5.073,y,h,.209);
    slab(s*2.948,t-.275,5.044,.882,.524,.71,.77);
  }
  slab(0,t+.927,0,6.673,.312,10.111,.81);
  block(0,-4.94,6.22,.386);
  slab(0,y+h/2,-4.94,6.22,h,.386);
  slab(0,1.016,-4.17,2.88,.405,1.34,.61);
  block(0,-3.06,5.66,3.88);
  dancingShiva(T,b);
  for(const s of [-1,1])pillar(s*1.219,-4.512,1.204,3.151,.115);
  end();
}

function murugan(T,root,kit){
  const b=courtBuilding(T,root,kit,subramanya);
  shrineAltar(T,b,subramanya,'Shanmukha');
  const {photo,elevation,slab,chamber,porch,pillar,bay,profile,stairs,peak,end,block,sculpture}=b;
  const side=photo('muruga',960,720),pi=Math.PI;
  chamber(-3.721,13.967,7.42,3.716,2.669);
  porch(14.06,19.129,8.079,3.626,[1.868,3.673],[14.515,16.329,18.719]);
  const {deck:floor,back,front,width,stair}=subramanya;
  // The projecting plinth extends beyond the chamber walls. The visitor
  // can reach the raised porch through the two stair openings only.
  const edge=width/2;
  const sideStart=sideFlight.z-sideFlight.width/2,sideEnd=sideFlight.z+sideFlight.width/2;
  stairs(-edge,sideFlight.z,-pi/2,sideFlight.width,sideFlight.run,0,floor,true);
  block(0,back,width,.36);
  for(const s of [-1,1]){
    const x=s*edge;
    const rail=(a,b)=>block(x,(a+b)/2,.32,b-a);
    if(s<0){
      rail(back,sideStart);
      rail(sideEnd,front);
    }else rail(back,front);
    block(s*(edge+stair/2)/2,front,edge-stair/2,.21);
  }
  for(const s of [-1,1]){
    const a=s*pi/2;
    for(const [y,w,h,l] of [[.839,.17,.103,.74],[1.467,.245,.173,.82],[1.739,.222,.063,.91],
      [2.215,.298,.141,.91],[2.355,.239,.104,.73],[5.637,.327,.149,.74]]){
      slab(s*(y<floor?4.054:3.758),y,5.1,w,h,17.86,l);
    }
    // Closely spaced column pairs break the wall into three projecting pavilions.
    for(const z of [-3.39,-2.77,-1.43,1.43,2.69,3.16,4.172,6.574,7.732,8.246,9.25,12.167,13.18]){
      pillar(3.77*s,z,2.39,3.267,.142);
      profile(3.78*s,z,[[.888,.227,.254,.72],[1.02,.282,.318,.88],
        [1.126,.238,.283,1],[1.218,.206,.204,.69],[1.303,.226,.233,.88],
        [1.384,.258,.276,1],[1.537,.257,.285,.91],[1.588,.199,.229,.59],
        [1.858,.198,.214,.94],[1.913,.266,.311,1],[2.019,.332,.334,.91],[2.198,.29,.318,.93]]);
    }
    for(const z of [0,5.392,10.69]){
      const window=z>4&&z<7;
      bay(3.876*s,z,a,2.426,2.953,1.59,window);
      if(!window)side([z?540:171,519,z?565:192,575],s*3.949,2.517,z,a,.696,2.025,.183);
      slab(s*3.953,1.429,z,.412,1.46,1.976,.84);
      for(const y of [.842,1.22,1.637,2.073])slab(s*3.994,y,z,.431,.114,2.124);
    }
    // The parapet is a run of small shrines, each with its own shadow
    // beneath the eave. Keep the ornaments registered to the long elevation.
    for(let i=0;i<6;i++){
      const z=4.58+i*1.737;
      const x=s*(3.252+(i%2)*.099);
      slab(x,7.095,z,.743,1.42,1.757);
      const left=403+48*i;
      side([left,375,left+48,448],x+s*.381,6.543,z,a,1.722,1.804,0,
        (u,v)=>.072+.161*Math.sin(pi*v)*Math.cos(3*pi*u)**6,16);
      for(const k of [-1,1])pillar(x+s*.409,z+k*.695,6.525,1.245,.078);
      slab(x,7.826,z,1.123,.137,1.795);
      // Dressed returns between the slightly staggered sculpted faces.
      if(i<5)slab(s*3.595,7.163,z+.8685,.204,1.303,.135,.83);
      profile(x,z,[[7.883,.534,.722,.81],[7.953,.514,.721,.98],[8.108,.462,.681,1],
        [8.253,.346,.534,.98],[8.301,.132,.209,.89],[8.424,.072,.086,1],[8.476,0,0,.92]],0,.64,4);
    }
    for(const x of [s*1.219,s*2.89])pillar(x,-3.798,2.285,3.473,.153);
    bay(1.975*s,-3.797,pi,2.396,2.913,1.18);
  }
  // Bed the tower and the hall parapet into continuous granite. The
  // carved elevation has four open faces and the projecting bays step in.
  slab(0,6.633,0,7.978,.155,7.992,.81);
  slab(0,7.461,0,7.86,1.676,7.86,.75);
  slab(0,7.326,8.759,7.166,1.896,10.566,.82);
  slab(0,7.841,8.767,7.394,.139,10.576,.91);
  // The carved faces extend beyond the caps. A continuous roll closes
  // their upper edges against the roof, including the tower junction.
  profile(0,8.746,[[8.217,3.642,5.243,.61],[8.259,3.729,5.287,.79],
    [8.302,3.817,5.32,.95],[8.348,3.815,5.319,1],[8.37,3.754,5.289,.76],
    [8.4,3.731,5.274,.95],[8.433,3.64,5.24,.88]]);
  for(const s of [-1,1]){
    slab(s*3.62,7.186,3.962,.593,1.427,.442,.85);
    slab(s*3.62,7.928,3.962,.652,.106,.502);
    slab(s*3.624,8.134,3.911,.451,.424,.495,.81);
  }
  // The west photograph shows a single standing figure between two
  // smaller jamb carvings. Wrap the carving around a tapered stone core.
  const survey='subramanya-rear';
  photo(survey,500,750);
  const crop=(l,t,r,bottom)=>[l/500,t/750,r/500,bottom/750];
  bay(0,-3.841,pi,2.435,2.947,1.549);
  profile(0,-3.992,[[2.449,.501,.221,.71],[2.522,.493,.216,.93],
    [2.575,.443,.173,1],[2.672,.418,.154,.83],[2.711,.444,.182,.99]]);
  sculpture(survey,crop(242,435,278,496),0,2.688,-3.976,pi,.811,1.94,.228,[
    [0,.12,.87,.68],[.07,.17,.87,.79],[.21,.25,.81,.63],[.37,.15,.89,.81],
    [.49,.22,.84,.72],[.61,.06,.97,1],[.71,.025,.94,.87],[.75,.27,.76,.59],
    [.82,.32,.69,.69],[.9,.39,.62,.46],[1,.49,.54,.06]
  ],null,32);

  // Continuous stone courses follow the plinth all the way around the
  // projecting feet. The thin photographic bands used to cut through them.
  profile(0,-4.089,[[.67,4.112,.121,.74],[.73,4.136,.158,.93],
    [.781,4.135,.161,1],[.827,4.109,.125,.73],[.897,4.096,.117,.84],
    [.94,4.123,.153,1],[.998,4.113,.144,.93],[1.035,4.079,.103,.79]]);
  profile(0,-4.09,[[1.894,4.064,.112,.67],[1.931,4.099,.154,.82],
    [1.981,4.142,.191,.98],[2.023,4.14,.191,1],[2.041,4.09,.142,.69],
    [2.096,4.098,.146,.88],[2.134,4.152,.195,1],[2.181,4.146,.193,.89]]);
  for(const s of [-1,1]){
    const x=s*.957;
    slab(x,3.457,-3.804,.399,2.15,.213,.85);
    const l=s<0?291:205;
    sculpture(survey,crop(l,452,l+18,498),x,2.53,-3.926,pi,.312,1.486,.098,[
      [0,.24,.76,.52],[.15,.19,.78,.74],[.36,.29,.76,.6],[.55,.06,.94,.9],
      [.74,.13,.89,.85],[.8,.28,.72,.6],[.91,.31,.69,.55],[1,.48,.52,.08]
    ],null,16);
    for(const p of [1.49,2.544,3.247])pillar(p*s,-3.82,2.284,3.438,.121);
    for(let i=0;i<7;i++){
      const centre=s*(.301+.548*i);
      slab(centre,2.07,-4.231,.403,.134,.073,.82);
      blossom(b.stone,centre,2.071,-4.266,pi,.061,8);
    }
    for(const offset of [.639,1.68,2.79,3.692]){
      profile(s*offset,-4.048,[[.358,.233,.127,.78],[.71,.231,.133,.83],
        [.789,.297,.197,.91],[.838,.31,.202,.87],[1.13,.287,.182,.8],
        [1.263,.242,.153,1],[1.359,.232,.128,.73],[1.565,.157,.107,.92],
        [1.708,.196,.156,1],[1.812,.211,.184,.74],[2.035,.267,.172,.81]]);
    }
  }
  const rows=[[6.63,3.96,145,624,796,624],[8.36,3.96,169,534,772,534],
    [8.59,3.37,225,512,710,512],[9.672,3.325,227,445,696,445],[9.85,3.385,232,436,691,436],
    [10.072,2.815,258,426,677,426],[11.466,2.815,267,374,661,374],[11.62,2.925,282,365,642,365],
    [11.778,2.217,317,354,615,354],[12.67,2.217,327,317,601,317],[12.807,2.356,340,313,594,313],
    [13.018,1.807,390,298,545,298],[13.946,1.807,391,258,543,258]];
  for(let i=0;i<4;i++)elevation('subramanya',960,640,0,0,i*pi/2,rows,
    (u,v)=>Math.sin(pi*u)**.4*(.097+.168*Math.cos(pi*u*4)**4+.081*Math.sin(pi*v*7)),64);
  peak(13.899,1.978,2.119);
  end();
}

// The documented Karuvur entrance has a low parapet, two slender central
// columns and coursed granite side walls with a plain open front.
function sageHall(T,root,kit){
  const b=courtBuilding(T,root,kit,karuvoorar);
  const {A,g,box,slab,block,porch,pillar,end}=b;
  const y=karuvoorar.deck,h=2.934;
  porch(-2.436,2.342,5.861,h,[1.043],[-.533,2.115],false);
  for(const s of [-1,1]){
    sideWall(b,s*2.623,0,4.812,y,h,.594,9,5);
    pillar(s*2.633,2.308,y,h,.188);
    slab(s*2.59,y+.209,0,.814,.418,5.022,.84);
    box(s*1.007,2.1,-2.012,.212,2.654,.245,'#bc954f','metal');
  }
  // Close the outside in the same staggered stone courses as the returns.
  block(0,-2.28,5.25,.42);
  for(let j=0;j<9;j++){
    const edge=i=>5.24*((i>0&&i<5?i+(j%2)*.35:i)/5-.5);
    for(let i=0;i<5;i++){
      const left=edge(i),right=edge(i+1);
      slab((left+right)/2,y+h*(j+.5)/9,-2.296,right-left,h/9,.366,.79+.082*Math.sin(i*11+j*23));
    }
  }
  box(0,3.349,-2.017,2.239,.227,.258,'#bc954f','metal');
  slab(0,y+.13,-2.405,5.36,.26,.199,.87);
  slab(0,4.544,0,5.937,.319,4.989,.72);
  for(let i=-10;i<=10;i++)slab(i*.293,4.146,2.618,.289,.173,.195,.87);
  slab(0,.889,-1.714,2.134,.399,1.202,.56);
  slab(0,1.132,-1.714,2.257,.115,1.269,.76);
  block(0,-.68,4.76,3.2);
  // Trace separate sections through the crown, face, shawl, folded legs,
  // arms and flower strands in Hari Shankar05's portrait of Karuvurar.
  const mat=A.photo('karuvurar',0xead6bd,.002);
  mat.emissive.set(0x8e7f68);
  const cut=batch(T,g,mat);
  function section(rows){
    rows=roundedSections(rows);
    cut.grid(40,rows.length-1,(u,v)=>{
      const [py,l,r,d,offset]=rows[Math.round((1-v)*(rows.length-1))];
      const a=(u-.5)*2*Math.PI,px=(l+r+(r-l)*Math.sin(a))/2;
      const depth=offset+d*Math.cos(a);
      return [(px-485)*.00272,1.179+(876-py)*.00272,-1.704+depth*.00272,
        px/960,py/1280,.73+.27*Math.cos(a)];
    });
  }
  section([[271,482,482,0,0],[302,446,524,39,0],[355,424,543,52,0],[394,419,557,63,0],
    [419,422,551,61,4],[432,423,548,72,8],[475,425,546,79,10],[511,436,540,71,19],
    [542,444,526,59,21],[581,457,514,43,29],[604,483,483,0,38]]);
  section([[378,478,492,0,-41],[459,395,575,53,-43],[503,373,595,67,-39],[528,367,601,86,-24],[578,354,623,106,-18],
    [683,267,691,127,0],[736,350,635,131,6],[786,363,621,119,2],[805,469,469,0,0]]);
  section([[735,486,486,0,10],[759,367,634,112,20],[791,307,677,144,19],
    [821,295,709,147,22],[859,322,672,129,12],[876,376,623,39,12]]);
  for(const k of [-1,1]){
    const strand=rows=>section(rows.map(([py,c,r,d,b])=>[py,486+k*c-r,486+k*c+r,d,b]));
    strand([[558,97,0,0,0],[597,131,43,51,4],[704,160,42,54,65],[757,167,34,38,99],
      [789,165,32,36,126],[830,168,25,32,132],[854,167,0,0,124]]);
    strand([[264,0,1,1,32],[273,19,14,13,46],[305,38,22,19,51],[357,60,21,21,53],[441,89,27,24,61],
      [529,124,37,33,66],[592,113,39,34,95],[681,64,35,31,137],
      [735,16,29,27,152],[777,2,24,23,171],[809,4,0,0,157]]);
  }
  cut.finish();
  const puja=atelier(T,g,'Karuvoorar offerings',0,1.19,-1.714,1,b.granite);
  for(const s of [-1,1])puja.lamp(s*.884,0,.34,.815);
  puja.flowers(0,0,.525,1.37,29);
  puja.finish();
  end();
}

function chandesha(T,root,kit){
  const b=courtBuilding(T,root,kit,chandikesvara);
  shrineAltar(T,b,chandikesvara,'Chandikesvara');
  const {slab,photo,block,put,chamber,stairs,porch,pillar,bay,elevation,peak,profile,end}=b;
  const pi=Math.PI,detail=photo('chandesha',500,632);
  chamber(-2.133,2.073,4.177,2.356,1.896);
  porch(2.117,4.588,4.289,2.356,[],[],false);
  stairs(-2.26,3.352,-pi/2,1.433,2.628,0,1.411,true);
  for(const s of [-1,1]){
    const a=s*pi/2;
    // Deep square corner piers and pilasters just below the beam.
    slab(s*1.679,2.589,4.121,.78,2.356,.833);
    block(s*1.679,4.121,.78,.833);
    for(const q of [3.841,4.37])pillar(s*2.02,q,1.411,2.35,.109);
    pillar(s*1.382,4.529,1.411,2.35,.114);
    for(const q of [-1.844,-1.071,.943,1.79]){
      pillar(s*2.101,q,1.414,2.348,.113);
      pillar(q,-2.161,1.414,2.348,.113);
    }
    bay(s*2.124,0,a,1.496,1.864,1.01);
    detail([261,544,290,630],s*2.212,1.566,0,a,.446,1.451,.117);
    for(let j=0;j<10;j++){
      // Individually projecting frieze panels below the corner piers.
      const z=-2.019+j*.67;
      if(s<0&&z>2.48&&z<4.18)continue;
      detail([169,392,232,418],s*2.262,1.15,z,a,.657,.196,.069,null,8);
    }
    // Couchant bulls on the two front corners, above the piers.
    const x=s*1.664;
    slab(x,4.553,4.024,.589,.102,1.008);
    profile(x,4.027,[[4.593,.227,.442,.72],[4.667,.244,.439,.95],
      [4.818,.209,.406,1],[4.914,.129,.291,1],[4.942,0,0,.9]],0,.76,5);
    profile(x,4.331,[[4.686,.135,.137,.85],[4.949,.127,.11,.94],[5.016,.145,.138,1],
      [5.115,.113,.103,.95],[5.148,0,0,1]],0,.76,5);
    put('round',x,5.009,4.478,.204,.144,.172,'#cfa974');
    for(const k of [-1,1])put('taper',x+k*.096,5.137,4.328,.052,.161,.047,'#cfa974','trim',0,-k*.23);
  }
  bay(0,-2.177,pi,1.496,1.864,1.01);
  const rows=[[4.491,1.924,86,423,440,423],[4.625,1.92,96,402,428,402],
    [4.72,1.782,107,391,420,391],[5.119,1.744,109,356,417,356],
    [5.387,1.681,116,325,409,325],[5.476,1.439,139,321,385,321],
    [5.932,1.379,150,279,374,279],[6.059,1.428,147,263,379,263],
    [6.165,1.129,164,252,363,252],[6.594,1.079,170,201,347,201]];
  for(let k=0;k<4;k++){
    const a=k*pi/2;
    elevation('chandesha',500,632,0,0,a,rows,
      (u,v)=>Math.sin(pi*u)*(.194*Math.cos(4*pi*u)**4+.063*Math.sin(9*pi*v)**4),44);
    if(k>=2)continue;
    for(const s of [-1,1]){
      const x=s*1.489;
      profile(x,1.489*s*(k%2?1:-1),[[4.513,.334,.334,.66],[4.776,.337,.337,.91],
        [4.818,.368,.368,.85],[5.031,.356,.356,.98],[5.229,.291,.291,.93],
        [5.334,.124,.124,.87],[5.399,0,0,1]],0,.46,4);
    }
  }
  peak(6.551,1.074,1.149);
  end();
}

export async function buildCourt(T,root,kit,yieldToBrowser){
  for(const build of [periyanayaki,chandesha,sageHall,buildGanapati,murugan,danceHall]){
    build(T,root,kit);
    await yieldToBrowser();
  }
}
