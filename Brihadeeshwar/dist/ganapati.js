import {atelier} from './devotional.js';
import {porchColumn,shrineGranite} from './shrine-stone.js';
import {mason} from './mason.js';
import {batch,stonePhoto,mould,crop} from './temple-stone.js';
import {vinayaka,mushika} from './vinayaka.js';

const {PI,sin,cos,abs,min,max,sqrt}=Math;
const sides=[-1,1],uv=crop(960,640);
const band=uv(225,583,539,634);
export const ganesha={name:'Ganesha shrine',x:-15.43,z:-80.7,deck:1.31,width:7.42,
  back:-2.99,front:6.32,run:2.49,stair:2.56};
const {deck,width,back,front,run,stair}=ganesha;

export function buildGanapati(T,root,kit){
  const {x,z,name}=ganesha;
  const block=(a,b,w,d,walkable)=>kit.block(x+a,z+b,w,d,walkable);
  const put=(shape,a,y,b,...rest)=>kit.put(shape,x+a,y,z+b,...rest);
  const {g,A,box:core,end}=mason(T,root,{...kit,put,block},name);
  g.position.set(x,0,z);
  const mineral=kit.materials.granite.map;
  const dressed=shrineGranite(T,mineral);
  const ashlar=batch(T,g,dressed);
  const stone={grid:(n,m,at)=>ashlar.grid(n,m,(u,v)=>{
    const [a,y,b,,,light=1]=at(u,v);
    const shade=y>deck+.02&&y<4.36&&b>2.31&&b<5.5?.78:1;
    return [a,y,b,(a+.83*b)*.48,(y+.65*b-.29*a)*.48,shade*light*(.76+.24*min(y,1))];
  })};
  const survey=A.photo('ganapati',0xffffff,0).map;
  const carving=batch(T,g,stonePhoto(T,survey,2.63,.02,mineral,.93));
  // Cut sections through the plinth, columns and sloping eaves. A course
  // can step either in or out without softening the shadow underneath it.
  function profile(x,z,rows,round=.035,steps=5){
    mould(stone,[x,z,0],rows,band,steps,round);
  }
  function ledge(x,z,w,d,rows){
    profile(x,z,rows.map(([y,f,l])=>[y,w+f,d+f,l]),.008);
  }

  // Keep the same granite palette across the porch and the sculpted
  // surfaces, including faces in the deep shade below the eaves.
  function box(x,y,z,w,h,d,light=.91){
    const b=y-h/2,t=y+h/2,r=min(.019,w*.12,h*.12,d*.12);
    profile(x,z,[[b,-r,.54],[b+r,0,.8],[t-r,0,1],[t,-r,1],[t,-min(w,d)*.5,1]]
      .map(([h,f,l])=>[h,w/2+f,d/2+f,l*light]),.008,2);
  }
  function course(x,z,w,d,y,h,n,side=false){
    for(let i=0;i<n;i++){
      const q=(i+.5)/n-.5;
      box(x+(side?0:w*q),y+h/2,z+(side?d*q:0),side?w:w/n-.003,h,
        side?d/n-.003:d,.87+.13*cos(57*i+x*38+y*12+z*2));
    }
  }

  // Wide unrailed granite flight. Leave both paths past the vahana open.
  const mid=(front+back)/2,half=(front-back)/2;
  ledge(0,mid,width/2,half,[[0,-.01,.55],[.085,0,.86],[.31,0,.87],
    [.335,-.026,.78],[.352,-.028,.94],[.73,-.028,1],[.78,-.05,.85],
    [.821,-.088,.88],[.863,-.08,1],[.904,-.014,1],[.96,-.014,.76],
    [.98,-.102,.61],[1.205,-.102,.95],[1.219,-.026,.81],[1.246,0,1],
    [1.30,0,.94],[deck,-.008,1],[deck,-width/2,.9]]);
  for(const [y,h,w,n] of [[.039,.291,.037,6],[.349,.402,.007,5],[.973,.228,-.066,8]]){
    for(const s of sides){
      course(s*(width/2+w-.071),mid,.142,2*half-.12,y,h,n+2,true);
      course(0,mid+s*(half+w-.075),width+2*w,.15,y,h,n);
    }
  }
  // A few large worn paving slabs instead of a seamless porch floor.
  for(let i=0;i<3;i++)course(0,3.136+i*1.245,7.35,1.243,deck-.059,.065,5);
  for(const s of sides){
    block(s*(width+stair)/4,front,(width-stair)/2,.045,true);
    block(s*(width/2-.045),mid,.09,half*2,true);
  }
  for(let i=0;i<9;i++){
    const h=deck*(i+1)/9,d=run/18;
    const l=.72+.09*sin(i*7);
    ledge(0,front+run-d*(2*i+1),stair/2,d,[[.002,-.006,.56],[h-.026,-.002,l],
      [h-.015,.003,l],[h-.005,-.005,.98],[h,-.015,l+.18]]);
    stone.grid(18,4,(u,v)=>[(u-.5)*(stair-.03),h-.008*sin(PI*u)**2,
      front+run-d*(2*i+1)+(1-2*v)*(d-.014),0,0,l+.21-.16*v**5]);
  }

  // Projecting pilasters return around the back. Behind the porch the
  // door remains a deep open reveal, with no image across its opening.
  box(0,deck+1.62,-1.275,5.55,3.24,3.01,.87);
  block(0,.62,5.68,7.10);
  core(0,deck+.113,1.405,2.29,.226,2.38,'#78634e');
  box(0,deck+.097,2.683,2.272,.197,.212,.74);
  core(0,deck+1.55,.27,2.48,3.1,.14,'#302621');
  core(0,4.405,1.44,2.45,.32,2.29,'#6b5745');
  for(let j=0;j<5;j++){
    const y=1.693+j*.491;
    course(0,-2.737,5.513,.123,y,.489,5+j%2);
    for(const s of sides)course(s*2.739,-.096,.126,5.28,y,.489,5+j%2,true);
  }
  function post(x,z,r,h=3.14){
    const section=[[0,1.22,.67],[.065,1.22,.96],[.075,1.16,1],[.089,1.16,.84],
      [.115,.98,.88],[.14,1,.95],[.695,1,1],[.708,1.13,.88],[.73,1.13,.93],
      [.745,.89,.66],[.764,.88,.96],[.79,1.07,1],[.809,1.12,1],[.831,1.02,.82],
      [.838,.93,.71],[.859,1.25,.96],[.881,1.26,1],[.896,1.18,.77],
      [.918,1.47,.81],[.952,1.59,.95],[1,1.59,.71]];
    profile(x,z,section.map(([y,k,l])=>[deck+y*h,k*r,k*r,l]),.11,3);
  }
  for(const s of sides){
    core(s*1.946,deck+1.62,1.4,1.658,3.24,2.36,'#96785b');
    box(s*1.973,deck+1.552,2.548,1.609,3.106,.115,.7);
    for(let j=0;j<7;j++){
      const y=1.728+j*.369;
      box(s*1.117,y,2.603,.113,.368,.163,.83);
      mould(carving,[s*1.116,2.7,0],[[y-.18,.074,.044,.7],[y-.14,.082,.071,.96],
        [y,.085,.073,.94],[y+.15,.081,.063,.89],[y+.185,.071,.054,.78]],uv(460,227,489,272));
    }
    post(s*1.29,2.63,.153);
    post(s*2.57,2.6,.142);
    for(const q of [-2.51,-1.91,-.52,.52,1.91,2.33])post(s*2.777,q,.137);
    for(const q of [.54,1.97,2.53])post(s*q,-2.788,.142);
  }
  attendants(T,g,A,mineral,box,post,carving);
  for(const [w,d,y] of [[2.82,2.8,deck],[2.85,2.83,1.565],[2.84,2.82,4.22]]){
    ledge(0,-.093,w,d,[[y,0,.62],[y+.073,.047,1],[y+.1,.04,.89],[y+.13,.004,.8]]);
  }

  // Enclosed side cheeks, small pierced stone windows and two front
  // posts with a square-to-faceted shaft and splayed, scalloped corbel.
  for(const s of sides){
    const x=3.382*s,depth=3.746;
    for(const q of [3.218,5.42])box(x,deck+1.496,q,.418,2.992,1.61,.94);
    for(const q of [2.58,6.06])post(x,q,.21,2.983);
    for(const [y,h] of [[deck+.082,.164],[4.138,.11],[4.258,.123]])
      box(x,y,4.319,.547,h,3.849,.89);
    // Shallow arched surround of the perforated window.
    for(const t of sides)box(x,2.052,4.319+t*.319,.553,.757,.106,.89);
    box(x,1.655,4.319,.565,.094,.845,.96);
    put('arch',s*3.628,2.403,4.319,.752,.761,.375,'#edcda1','trim',s*PI/2);
    put('arch',s*3.132,2.403,4.319,.752,.761,.375,'#edcda1','trim',-s*PI/2);
    box(x,deck+.202,4.319,.416,.404,.612);
    box(x,deck+2.067,4.319,.416,1.874,.612);
    block(x,4.34,.429,depth);
    for(const q of [4.061,4.577,4.319])box(x,deck+.772,q,.414,.736,q===4.319?.064:.103);
    for(const y of [1.73,1.964,2.202,2.437])box(x,y,4.319,.424,.065,.567);
    box(s*3.005,deck+1.495,2.57,.7,2.99,.38);
    block(s*3.005,2.57,.76,.4);
    const px=s*1.536;
    block(px,5.875,.395,.41);
    porchColumn(stone,px,5.875,deck,4.165-deck,.212);
  }
  core(0,4.265,5.872,7.15,.22,.621);
  course(0,6.164,7.17,.15,4.207,.149,6);
  core(0,4.361,4.33,7.18,.142,3.885);
  ledge(0,4.265,3.62,2.033,[[4.289,0,.61],[4.351,.097,.75],[4.433,.307,.77],
    [4.474,.356,.94],[4.531,.362,.94],[4.602,.34,1],[4.74,.247,1],
    [4.826,.139,1],[4.842,.056,.79],[4.909,.056,.93],[4.942,.13,.89],
    [4.991,.128,1],[5.016,.063,1],[5.016,-2.033,.93]]);
  course(0,6.305,7.424,.195,4.938,.102,9);
  for(const s of sides)course(s*3.611,4.2,.203,4.064,4.938,.102,5,true);
  box(0,4.638,-.085,5.83,.301,5.72);
  ledge(0,-.085,2.88,2.83,[[4.34,-.033,.72],[4.401,0,.96],[4.48,0,.78],
    [4.526,.095,.88],[4.638,.131,1],[4.705,.178,.91],[4.85,.166,1],
    [4.947,.098,.98],[4.986,.02,.74],[5.067,.02,.98],[5.067,-2.83,1]]);

  crown(carving,profile,put);
  vinayaka(T,g,A.photo,deck);
  const puja=atelier(T,g,'Vinayaka offerings',0,deck,0,1,mineral);
  for(const s of sides)puja.lamp(.87*s,.226,2.39,1.22);
  puja.flowers(0,.228,2.49,1.27,17);
  puja.finish();
  mushika(T,g,mineral,stone,deck,4.71);
  block(0,4.71,.634,.824);
  ashlar.finish();
  carving.finish();
  end();
}


// Sugeesh's rear view, 1920 x 2890. Fit each part in image coordinates
// before turning the section. All the small hollows between limbs are open.
function attendants(T,g,A,mineral,box,post,carving){
  const map=A.photo('ganapati-rear',0xffffff,0).map;
  const figures=batch(T,g,stonePhoto(T,map,4.3,.009,mineral,.993));
  const scale=.00393;
  function figure(x,z,angle,foot,mirror,back){
    const c=cos(angle),s=sin(angle);
    function part(rows,depth,face=false){
      figures.grid(face?30:16,rows.length-1,(u,v)=>{
        const [y,l,r,b]=rows[Math.round((1-v)*(rows.length-1))];
        const a=(u-.5)*2*PI,f=cos(a),p=(l+r+(r-l)*sin(a))/2;
        const h=(p-109)*scale*mirror;
        const spot=(px,py,w,t)=>Math.exp(-(((p-px)/w)**2+((y-py)/t)**2));
        const nose=face?7*spot(110,151,4,11)+3*spot(110,163,9,2)
          -3*spot(100,145,5,3)-3*spot(120,145,5,3):0;
        const d=scale*(depth+b*f+nose*max(0,f));
        return [x+c*h+s*d,foot+(460-y)*scale,z-s*h+c*d,(886+p)/1920,
          (2170+y)/2890,.66+.38*max(0,f)];
      });
    }
    // Tapered head-dress, earlobes, eyes and chin.
    part([[45,109,111,0],[53,94,125,15],[63,89,131,19],[70,95,126,16],
      [77,91,129,20],[86,86,136,22],[95,87,133,21],[105,81,139,26],
      [117,81,139,25],[124,85,135,23],[133,83,137,28],[141,84,136,28],
      [145,85,135,27],[151,86,134,28],[159,88,132,26],[163,91,129,24],
      [170,96,124,20],[175,103,117,9],[177,109,110,0]],33,true);
    for(const q of [78,142])part([[125,q-2,q+2,2],[142,q-8,q+8,8],[153,q-5,q+5,5],
      [162,q-10,q+10,9],[176,q-6,q+6,5],[180,q,q,0]],27);
    part([[161,95,125,15],[181,89,131,20],[187,65,151,31],[202,55,165,35],
      [219,60,160,36],[237,76,144,29],[249,83,137,24],[263,77,143,32],
      [272,66,151,38],[280,64,154,39],[291,60,158,38],[307,62,156,37],
      [335,70,149,32],[347,88,131,24]],22);
    for(const q of [88,130]){
      part([[300,q-17,q+17,18],[324,q-23,q+23,22],[347,q-22,q+22,21],
        [369,q-17,q+17,17],[394,q-16,q+16,17],[419,q-12,q+12,14],
        [434,q-14,q+14,15],[442,q-12,q+12,12],[450,q-18,q+18,24],
        [460,q-17,q+17,22]],25);
    }
    part([[189,66,74,5],[203,49,77,15],[218,46,68,14],[239,45,67,13],
      [256,43,71,14],[269,44,70,14],[276,53,64,6]],32);
    part([[256,44,69,10],[245,42,67,13],[219,48,68,12],[212,44,64,12],
      [201,46,61,10],[198,54,57,1]],56);
    part([[189,139,153,6],[202,143,170,16],[218,148,173,15],[245,151,176,14],
      [252,147,179,16],[264,151,176,13],[297,146,170,12],[310,139,167,15],
      [319,127,161,13],[333,119,142,8],[338,118,122,0]],41);
    if(back)for(const q of [38,181])part([[118,q-6,q+4,4],[140,q-15,q+14,13],
      [162,q-15,q+15,15],[193,q-8,q+9,9],[218,q-9,q+10,10],[239,q-14,q+16,14],
      [266,q-5,q+6,8]],13);
  }
  function bay(x,z,a,hasFigure,mirror){
    const c=cos(a),s=sin(a);
    const course=(y,w,h,d,l)=>box(x,y,z,a===PI||a===0?w:d,h,a===PI||a===0?d:w,l);
    course(1.755,1.04,.124,.39,.8);
    course(1.852,.908,.071,.348,1);
    for(const k of sides)post(x+c*k*.423,z-s*k*.423,.075,2.35);
    for(const [y,w,h,d,l] of [[3.571,.946,.102,.366,.61],[3.657,1.13,.077,.443,1],
      [3.735,1.19,.089,.478,.96],[3.819,.924,.079,.357,.73]])course(y,w,h,d,l);
    mould(figures,[x,z,a],[[3.84,.435,.157,.69],[3.872,.47,.19,.96],
      [4.015,.42,.19,1],[4.109,.318,.124,.94],[4.126,.007,.006,.84]],
      crop(1920,2890)(843,1786,1120,1937),8,.36,true);
    if(hasFigure)figure(x+s*.057,z+c*.057,a,1.88,mirror,a===PI);
  }
  for(const s of sides){
    bay(s*1.938,2.65,0,true,-s);
    for(const q of [-1.24,1.24])bay(s*2.812,q,s*PI/2,false,s);
    // Stepped mouldings running around the sanctum below the blind niches.
    for(const [y,h,d] of [[1.533,.082,.18],[1.687,.084,.234],[4.197,.104,.21]]){
      box(s*2.833,y,-.091,d,h,5.57,.94);
      if(s===1)box(0,y,-2.862,5.85,h,d,.94);
    }
    post(s*.686,-2.875,.123,3.01);
  }
  bay(0,-2.89,PI,true,1);
  // Arched Ganapati relief between the two recumbent bulls over the porch.
  box(0,5.087,6.029,1.037,.148,.434);
  const niche=[[5.142,.427,.169,1],[5.474,.427,.169,.94],[5.611,.407,.163,.89],
    [5.74,.343,.154,1],[5.862,.194,.132,1],[5.932,.026,.062,.96]];
  mould(carving,[0,6.024,0],niche,uv(455,411,568,552),9,.28,true);
  mould(carving,[0,6.172,0],[[5.169,.15,.07,.71],[5.226,.218,.126,1],
    [5.383,.182,.136,1],[5.49,.183,.115,1],[5.591,.073,.074,1]],
    uv(479,482,546,552),8,.74,true);
  figures.finish();
}

// The upper storeys are registered to the pixels of the Ganapati survey.
// Each row is [height, half width, left, top, right, projection, shade].
// The breaks in plan follow the central shrine, flanking bays and corners.
function crown(cut,profile,put){
  const rows=[[5.05,2.83,158,631,840,0,.72],[5.196,2.91,151,605,853,.037,1],
    [5.371,2.79,170,581,829,.08,1],[5.39,2.693,180,575,824,.054,.8],
    [5.478,2.665,183,566,821,.08,.91],[5.871,2.61,185,512,817,.12,1],
    [6.028,2.593,193,493,812,.13,.84],[6.081,2.638,191,486,814,.11,.99],
    [6.181,2.59,199,472,808,.096,.91],[6.222,2.49,211,466,794,.072,.68],
    [6.502,2.425,224,422,788,.17,.98],[6.766,2.347,235,391,774,.16,1],
    [6.827,2.341,242,382,769,.14,.89],[6.868,2.198,254,376,758,.096,.71],
    [7.038,2.16,259,349,754,.108,.96],[7.364,2.075,268,305,741,.16,.98],
    [7.449,2.165,267,292,740,.15,.97],[7.52,2.173,272,281,735,.14,1],
    [7.557,1.997,281,274,724,.126,.77],[7.795,1.895,295,245,712,.142,.96],
    [7.956,1.762,308,219,700,.092,.96],[8.012,1.556,344,210,665,.067,.66],
    [8.297,1.556,341,166,666,.041,.83],[8.377,1.663,326,151,675,.056,1]];
  for(let k=0;k<4;k++){
    const a=k*PI/2,s=sin(a),c=cos(a);
    cut.grid(96,2*(rows.length-1),(u,v)=>{
      const p=v*(rows.length-1),i=min(rows.length-2,Math.floor(p));
      const [y,w,l,t,r,d,light]=rows[i].map((q,j)=>q+(rows[i+1][j]-q)*(p-i));
      const q=u*2-1,h=abs(q);
      const bay=1.34*max(0,min(1,(.297-h)*37))+.8*max(0,1-abs(h-.536)*7)
        +.49*max(0,1-abs(h-.867)*9);
      const depth=w+d*(bay+.24*sin(12*PI*u)**4+.13*cos(31*PI*u)**4);
      return [c*q*w+s*depth,y,c*depth-s*q*w,(l+(r-l)*u)/960,(t+4*q)/640,light];
    });
    // Projecting seated Ganesha and attendants under the carved arches.
    for(const [x,t,b,w,d,rect] of [[0,5.457,6.053,.285,2.765,[477,480,549,555]],
      [-.712,5.404,6.163,.19,2.685,[408,461,455,569]],
      [.721,5.404,6.156,.186,2.668,[578,471,619,571]],
      [0,6.94,7.415,.229,2.31,[477,285,542,350]]]){
      mould(cut,[c*x+s*d,c*d-s*x,a],[[0,.91,.46],[.063,1,.63],[.24,1.03,.77],
        [.445,.84,.84],[.626,.98,.69],[.74,.57,.53],[.85,.64,.59],[1,.21,.2]]
        .map(([f,r,h])=>[t+(b-t)*f,r*w,h*w,1]),uv(...rect),6,.84,true);
    }
    // A cardinal crest and its recurved stone finial rise above the dome.
    const crest=[[8.212,.393,1.566,451,180,553],[8.346,.385,1.775,451,154,554],
      [8.507,.42,1.75,450,128,555],[8.721,.343,1.688,459,91,547],
      [8.858,.225,1.572,471,70,534],[8.972,.121,1.544,481,53,520],
      [9.049,.041,1.517,493,37,508]];
    cut.grid(24,crest.length-1,(u,v)=>{
      const [y,w,r,l,t,right]=crest[Math.round(v*(crest.length-1))];
      const q=2*u-1,b=r-.24+.335*sqrt(max(0,1-q*q))+.039*cos(8*PI*u);
      return [c*w*q+s*b,y,c*b-s*w*q,(l+(right-l)*u)/960,t/640,1];
    });
  }
  // Octagonal shikhara. Each lozenge is raised along the curvature.
  for(let j=0;j<8;j++){
    const a=j*PI/4,s=sin(a),c=cos(a);
    cut.grid(28,20,(u,v)=>{
      const t=PI/2*v,q=(u*2-1)*.414214;
      const tile=sin(PI*(5*u+3*v))*sin(PI*(5*u-3*v));
      const r=(1.58+.027*abs(tile))*cos(t);
      return [(c*q+s)*r,8.342+.969*sin(t),(c-s*q)*r,
        (396+52*u)/960,(126-32*v)/640,.8+.26*abs(tile)];
    });
  }
  profile(0,0,[[9.26,.28,.28,.95],[9.337,.215,.215,1],[9.381,.119,.119,.86],
    [9.407,.11,.11,1],[9.514,.061,.061,1]],1,7);
  put('pot',0,9.582,0,.259,.318,.259,'#bc8e49','metal');
  put('taper',0,9.84,0,.042,.338,.042,'#8d7457','metal');
  put('round',0,10.008,0,.078,.083,.078,'#cb9b5b','metal');

  // Recumbent bulls on the corners of the porch parapet, facing outward.
  for(const side of sides)for(const z of [2.669,5.983]){
    const x=side*3.126;
    profile(x,z,[[5,.439,.209,.79],[5.065,.438,.206,1],[5.087,.406,.175,.89],
      [5.101,.39,.164,.97],[5.108,0,0,.95]]);
    const body=[[-.36,.061,0,0],[-.316,.089,.085,.12],[-.207,.114,.114,.157],
      [-.066,.104,.1,.135],[.057,.135,.133,.134],[.124,.156,.153,.146],
      [.18,.127,.126,.143],[.259,.088,.087,.131],[.33,.069,.064,.092],[.36,.045,0,0]];
    cut.grid(16,body.length-1,(u,v)=>{
      const [dx,h,r,w]=body[Math.round(v*(body.length-1))];
      return [x+side*dx,5.104+h+r*cos(u*2*PI),z+w*sin(u*2*PI),.47+.056*v,.955-.044*u,1];
    });
    mould(cut,[x+side*.224,z,0],[[5.176,.078,.11,1],[5.302,.1,.095,1],
      [5.416,.115,.097,1],[5.482,.062,.072,1],[5.49,0,0,1]],band,5,.81);
    put('round',x+side*.328,5.363,z,.171,.146,.136,'#cfaa7e');
    for(const s of sides){
      put('taper',x+side*.218,5.512,z+s*.064,.044,.149,.044,'#c8a178','trim',0,0,s*.25);
      put('round',x+side*.191,5.422,z+s*.111,.089,.053,.122,'#c8a178');
    }
  }
}
