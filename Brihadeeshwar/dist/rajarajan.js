import {ashlar,buildEnds,reliefBatch,torana} from './gate-stone.js';
import {courts} from './precincts.js';
import {atelier} from './keralantakan.js';

const {PI,sin,cos,abs}=Math;
const clamp=t=>Math.max(0,Math.min(t,1));
const mix=(a,b,t)=>a+(b-a)*t;

// Coordinates refer to the two full elevations at half resolution. Rectify
// camera roll once, then give each piece of masonry its own bounded UVs.
const eastUV=(x,y)=>[x/1200,(y+.019*(x-564))/860];
const westUV=(x,y)=>[x/752,(y-.017*(x-386))/575];
const sideUV=(x,y)=>[x/780,y/2140];

// Silhouettes traced in the two individual 1:1 guardian crops. The hand,
// club, lifted foot and supporting leg remain distinct in the shadow gaps.
const keepers=[
  {origin:[410,910],base:451,center:144,
   outline:[[65,450],[75,425],[68,406],[57,385],[64,373],[54,385],[59,340],
    [70,299],[56,271],[52,244],[35,218],[41,191],[55,190],[74,224],[91,210],
    [101,183],[52,182],[31,177],[32,137],[23,114],[35,96],[49,99],[62,95],
    [55,114],[59,133],[53,154],[99,147],[108,133],[121,129],[128,98],
    [146,69],[161,38],[160,23],[168,14],[182,13],[189,22],[184,34],[178,38],
    [190,74],[185,92],[169,109],[164,134],[169,146],[183,137],[195,146],
    [193,157],[179,162],[209,174],[216,188],[224,183],[216,156],[214,132],
    [224,127],[231,140],[242,119],[252,124],[250,147],[241,160],[262,197],
    [257,215],[234,217],[209,208],[196,238],[178,259],[192,293],[187,307],
    [199,318],[218,305],[233,316],[226,333],[209,341],[217,377],[225,450],
    [111,450],[116,415],[140,399],[144,363],[174,335],[156,304],[142,286],
    [112,285],[97,362],[88,376],[103,408],[100,428],[120,438],[129,451]],
   layers:[
    [[108,145],[120,126],[123,105],[143,77],[165,36],[180,39],[189,83],[167,115],[162,141],[151,157],[131,157]],
    [[169,163],[194,168],[207,190],[202,213],[193,240],[176,254],[178,231],[162,238],[167,220],[186,209],[178,195]],
    [[66,267],[76,251],[112,242],[164,255],[180,273],[191,313],[209,316],[227,309],[231,325],[182,353],[172,335],[151,306],[145,284],[78,289]]
   ]},
  {origin:[1540,910],base:461,center:134,
   outline:[[58,461],[61,435],[45,393],[41,356],[53,337],[41,301],[37,246],
    [31,222],[45,183],[40,145],[24,122],[28,101],[41,104],[55,121],[62,111],
    [67,131],[58,149],[59,174],[78,187],[95,165],[87,153],[94,120],[105,82],
    [107,55],[100,49],[106,39],[121,38],[127,45],[120,55],[148,98],[162,138],
    [167,151],[174,144],[181,158],[198,174],[209,181],[199,158],[195,123],
    [207,116],[222,132],[230,128],[225,156],[249,188],[251,207],[235,220],
    [215,213],[199,204],[184,192],[174,218],[206,237],[219,265],[212,296],
    [213,338],[234,352],[235,384],[215,385],[211,413],[209,432],[224,452],
    [216,461],[124,461],[128,414],[136,382],[147,379],[156,408],[168,362],
    [177,331],[171,303],[130,294],[107,352],[101,365],[92,405],[104,420],[111,458]],
   layers:[
    [[95,154],[97,116],[108,69],[118,55],[148,106],[157,136],[152,163],[140,176],[121,169],[108,158]],
    [[47,230],[58,214],[112,202],[166,170],[185,169],[197,186],[174,215],[134,230],[88,228],[72,256],[67,271],[53,254]],
    [[43,315],[90,334],[103,274],[118,260],[180,236],[211,251],[218,276],[188,294],[125,292],[104,352],[88,369],[55,352]]
   ]}
];

// Distance to the traced silhouette, in pixels of the individual crop.
// Rounding stops at the nearest contour, so the voids below each raised
// knee and between the arms are preserved even at an oblique angle.
function insideDistance(x,y,outline){
  let inside=false,d2=1e6;
  for(let i=0,k=outline.length-1;i<outline.length;k=i++){
    const [a,b]=outline[k],[c,d]=outline[i];
    if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))inside=!inside;
    const dx=c-a,dy=d-b,t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy));
    d2=Math.min(d2,(x-a-dx*t)**2+(y-b-dy*t)**2);
  }
  return inside?Math.sqrt(d2):0;
}

function guardian(T,f,dir,stone){
  const {origin:[ox,oy],base,center,outline,layers}=keepers[dir<0?0:1];
  const x=px=>dir*5.92+(px-center)*.01105,y=py=>3.62+(base-py)*.01108;
  const path=new T.Shape(outline.map(([px,py])=>new T.Vector2(x(px),y(py))));
  const core=new T.ExtrudeGeometry(path,{depth:.505,bevelEnabled:true,
    bevelSegments:5,bevelThickness:.157,bevelSize:.025,curveSegments:4});
  const {position,uv}=core.attributes;
  const tint=[];
  for(let i=0;i<position.count;i++){
    const a=position.getX(i),b=position.getY(i);
    const fade=clamp((position.getZ(i)+.138)/.775);
    const tone=i<core.groups[0].count?1:.18+.58*fade;
    tint.push(tone,tone*.948,tone*.923);
    if(i<core.groups[0].count){
      uv.setXY(i,(ox+center+(a-dir*5.92)/.01105)/2400,1-(oy+base-(b-3.62)/.01108)/1720);
    }else uv.setXY(i,uv.getX(i)*.574,uv.getY(i)*.574);
  }
  core.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  const reveal=stone.clone();
  reveal.vertexColors=true;
  const carving=new T.Mesh(core,[f.m,reveal]);
  carving.position.z=3.257;
  carving.castShadow=carving.receiveShadow=true;
  f.group.add(carving);
  const dome=(d,r)=>sin(clamp(d/r)*PI/2);
  f.relief.grid(105,179,(u,v)=>{
    const px=mix(17,268,u),py=mix(base,9,v);
    const distance=insideDistance(px,py,outline);
    const roll=dome(distance,30);
    let d=3.903;
    if(distance>0){
      d+=.024+.144*roll;
      const [face,arm,knee]=layers;
      d+=.063*dome(insideDistance(px,py,face),19);
      d+=.079*dome(insideDistance(px,py,arm),17);
      d+=.067*dome(insideDistance(px,py,knee),23);
      // The lower hands and foot rest forward of the upper pair of arms.
      d+=.036*roll*clamp((py-160)/105);
    }
    return [x(px),y(py),d,
      (ox+px)/2400,(oy+py)/1720,.81+.19*roll,!!distance];
  });
}

export function buildRajarajan(T,root,{put,block,materials}){
  const A=atelier(T,root),z=courts[2].east,gate=A.group(root,0,0,z);
  gate.name='Rajarajan Tiruvasal';
  const east=A.photo('rajarajan-east',0xc4c5c6,.012);
  const west=A.photo('rajarajan-west',0xe1d6cb,.014);
  const side=A.photo('rajarajan-side',0xe4d2bd,.013);
  const shrine=west.clone();
  shrine.color.set(0xd6cbbe);
  shrine.emissive.set(0x605952);
  const stone='#a58465',clay='#b59471',edge='#c6a883',dark='#785e47';
  const box=ashlar(T,gate,materials,put,z,stone);
  const jamb=2.02;
  const terra=materials.trim.clone();terra.color.set(0xd3ae82);
  const faces=[{s:1,m:east,uv:eastUV},{s:-1,m:west,uv:westUV}];
  const courtyard={s:-1,m:shrine,uv:westUV};
  for(const f of [...faces,courtyard]){
    f.group=A.group(gate,0,0,0,f.s===1?0:PI);
    f.relief=reliefBatch(T,f.group,f.m,terra);
  }

  // Keep the panel returns recessed behind the projecting stone stiles.
  function plaque(f,x,y,d,w,h,rect){
    const [l,t,r,b]=rect;
    f.relief.grid(Math.ceil(w*10),Math.ceil(h*11),(u,v)=>{
      const a=clamp(Math.min(u*w,(1-u)*w,v*h,(1-v)*h)*16);
      return [x+w*(u-.5),y+h*v,d+.029*a,...f.uv(mix(l,r,u),mix(b,t,v)),.72+.28*a];
    });
  }
  // Work in the courtyard photograph's left-to-right coordinates. Use
  // individual full-resolution crops for the two unequal shrine facades.
  function courtyardPier(dir){
    const x=dir*5.86,left=dir<0;
    const slab=(a,y,d,w,h,l,c='#c3a483')=>box(-a,y,-d,w,h,l,c);
    const panel=(a,lo,d,w,h,rect)=>{
      const [l,t,r,b]=rect;
      courtyard.relief.grid(Math.ceil(w*11),Math.ceil(h*12),(u,v)=>{
        const edge=clamp(Math.min(u*w,(1-u)*w,v*h,(1-v)*h)*14);
        return [a+(u-.5)*w,lo+v*h,d+.022*edge,mix(l,r,u)/1504,mix(b,t,v)/1150,.77+.23*edge];
      });
    };
    // Face the courtyard side of the adjoining wall with broad granite
    // courses. Keep the coping, approach face and collision line intact.
    const length=courts[2].halfWidth-11.34;
    for(const [i,[lo,hi]] of [[0,.367],[.367,1.294],[1.294,2.26],[2.26,3.198],[3.198,3.84]].entries()){
      const count=i%2?12:14;
      const cut=j=>length*(j===0||j===count?j:j+.139*sin(j*71.3+dir+i*23.5))/count;
      for(let j=0;j<count;j++){
        const a=cut(j),b=cut(j+1);
        slab(dir*(11.34+(a+b)/2),(hi+lo)/2,.439,b-a,hi-lo,.114,i===0?'#927c66':'#b3a18a');
      }
    }
    for(const [y,h,d] of [[.393,.132,.524],[3.347,.12,.485],[3.769,.151,.531]]){
      slab(dir*(11.34+length/2),y,d,length,h,.166,'#beaa90');
    }
    // The wall between the projecting shrines has broad dressed stones,
    // a bevelled waist course and a separate standing figure at either end.
    slab(dir*6.15,6.165,3.58,8.26,5.11,.69,'#b89b7c');
    for(const [a,width] of [[2.885,1.72],[9.094,2.365]]){
      const cx=dir*a;
      slab(cx,3.738,4.025,width,.302,.376);
      slab(cx,4.276,4.003,width,.449,.311,'#c9aa85');
      slab(cx,4.616,4.028,width,.181,.475);
      slab(cx,4.795,4.077,width,.169,.433,'#d6b692');
      slab(cx,8.602,4.062,width,.303,.484,'#af8c6c');
      courtyard.relief.shell(25,10,(u,v)=>{
        const bevel=clamp(Math.min(v*3.4,(1-v)*3.2));
        const px=left?mix(565,637,u):mix(914,986,u);
        return [cx+(u-.5)*width,3.812+v*.46,4.175+.155*bevel,
          px/1504,mix(855,808,v)/1150];
      },3.878);
    }
    panel(dir*2.849,4.872,3.941,1.58,3.405,left?[560,637,644,758]:[917,631,999,750]);
    const niche=dir*9.21;
    panel(niche,4.882,3.954,1.156,2.814,left?[190,662,243,771]:[1309,653,1360,759]);
    for(const sign of [-1,1]){
      slab(niche+sign*.488,6.275,4.062,.119,2.765,.242);
      slab(niche+sign*.488,7.523,4.082,.211,.177,.292);
    }
    for(const y of [4.914,7.732])slab(niche,y,4.126,1.243,.146,.297,'#d3b28b');
    // The two relief sequences are distinct. The short panels next to the
    // passage are the stone door surrounds, not copies of the outer frieze.
    panel(dir*9.696,.357,4.449,3.276,1.727,left?[14,959,274,1062]:[1293,942,1501,1040]);
    panel(dir*2.848,.357,4.449,1.511,1.727,left?[548,946,636,1064]:[924,937,1002,1053]);
    for(const a of [2.107,3.577,8.085,11.342]){
      slab(dir*a,1.221,4.487,.134,1.819,.159);
      slab(dir*a,1.988,4.53,.213,.143,.209);
    }
    // Roll the lip out over the carved plinth and return it into each bay.
    function cornice(cx,width,lo,h,d,rect){
      const [l,t,r,b]=rect;
      courtyard.relief.shell(Math.ceil(width*13),12,(u,v)=>{
        const curve=clamp((v-.07)*7)*clamp((1-v)*2.23);
        return [cx+(u-.5)*(width+.068*curve),lo+h*v,d+.139*curve,
          mix(l,r,u)/1504,mix(b,t,v)/1150,.81+.19*clamp(5*v)];
      },d-.205);
    }
    cornice(dir*9.828,3.51,2.142,.519,4.702,left?[15,903,273,942]:[1288,881,1500,926]);
    cornice(dir*2.834,1.601,2.142,.519,4.702,left?[546,901,637,939]:[916,891,1009,931]);
    // Stone surrounds, two recessed openings and the upper votive niche.
    for(const [lo,hi,depth,w] of [
      [0,.182,5.579,4.322],[.182,.382,5.5,4.164],[.382,.535,5.57,4.245],
      [2.105,2.31,5.506,4.244],[2.31,2.623,5.556,4.399],[2.623,2.827,5.35,4.08],
      [4.843,5.042,5.329,4.112],[5.042,5.412,5.421,4.337],[5.412,5.672,5.309,4.057],
      [7.12,7.278,5.106,3.876],[7.278,7.486,5.212,4.018],[7.486,7.572,5.194,3.951]
    ])slab(x,(hi+lo)/2,(depth+3.89)/2,w,hi-lo,depth-3.89);
    cornice(x,4.423,2.149,.474,5.566,left?[274,898,544,942]:[1012,886,1283,929]);
    cornice(x,4.353,5.035,.388,5.466,left?[278,725,549,757]:[1008,715,1277,747]);
    cornice(x,3.995,7.211,.303,5.233,left?[318,611,544,641]:[1008,600,1234,629]);
    for(const [lo,hi,d,w] of [[.531,2.11,5.361,4.051],[2.823,4.853,5.161,3.841]]){
      const y=(lo+hi)/2,h=hi-lo,lower=lo<1;
      slab(x,y,4.812,.95,h,.356,'#211914');
      if(lower&&left)panel(x,lo,5.006,.922,h,[392,979,434,1060]);
      for(const j of [-1,1]){
        const width=w/2-.45;
        const at=x+j*(.45+width/2);
        slab(at,y,(d+3.87)/2,width,h,d-3.87);
        const rect=lower?
          (left?(j<0?[304,990,371,1059]:[447,986,521,1058]):(j<0?[1049,978,1117,1044]:[1196,970,1267,1039])):
          (left?(j<0?[308,824,378,883]:[450,819,521,882]):(j<0?[1041,806,1111,868]:[1189,801,1254,866]));
        panel(at,lo+.072,d+.009,width-.075,h-.14,rect);
        for(const a of [.546,w/2-.228]){
          const post=x+j*a;
          slab(post,y,d+.041,.183,h,.218,'#c9ac8a');
          slab(post,hi-.238,d+.091,.264,.134,.268);
          slab(post,hi-.111,d+.126,.397,.115,.329,'#d4b28c');
          slab(post,lo+.098,d+.082,.291,.189,.263);
        }
      }
      slab(x,lo+.051,d+.082,w+.047,.112,.25,'#d9b996');
    }
    for(const [y,d,w,h] of [[.079,5.671,1.906,.158],[.236,5.578,1.692,.158],[.397,5.498,1.482,.164]]){
      slab(x,y,d,w,h,.221,'#b99873');
    }
    slab(x,6.394,4.415,3.672,1.464,1.054);
    panel(x,5.429,5.328,4.022,.242,left?[305,706,539,728]:[1023,695,1267,719]);
    panel(x,5.782,4.963,3.554,1.211,left?[332,641,532,713]:[1016,635,1220,707]);
    for(const sign of [-1,1]){
      for(const a of [.537,1.526]){
        const post=x+sign*a;
        slab(post,6.376,5.013,.149,1.356,.187);
        slab(post,6.862,5.047,.256,.12,.224);
        slab(post,6.981,5.066,.32,.113,.277);
      }
    }
    slab(x,5.731,5.089,3.91,.141,.371,'#dbbb97');
  }
  // The massive granite piers are stepped solid courses like Keralantakan.
  // Keep a continuous jamb at the passage and leave both niches recessed.
  const pier=(dir,a,b,lo,hi,depth,c,m='trim')=>
    box(dir*(a+b)/2,(lo+hi)/2,0,b-a,hi-lo,depth*2,c,m);
  for(const dir of [-1,1]){
    block(dir*(jamb+11.65)/2,z,11.65-jamb,9.44);
    block(dir*5.86,z-5.08,4.46,1.35);
    for(const [lo,hi,r,d,c] of [
      [0,.17,11.64,4.66,dark],[.17,.31,11.58,4.57,edge],[.31,2.14,11.46,4.43,stone],
      [2.14,2.24,11.54,4.54,dark],[2.24,2.45,11.65,4.72,clay],[2.45,2.56,11.57,4.63,edge],
      [2.56,2.74,11.39,4.47,stone],[2.74,2.86,10.8,4.29,dark],[2.86,3.39,10.64,4.17,stone],
      [3.39,3.51,10.72,4.23,clay],[3.51,3.61,10.67,4.21,edge]
    ])pier(dir,jamb,r,lo,hi,d,c);
    // Individual narrative panels divided by slightly proud stone stiles.
    const panels=[[1711,1515,1825,1660],[1892,1518,1993,1668],[2006,1522,2126,1672],[2135,1526,2274,1675],[480,1496,620,1654]];
    for(let i=0;i<7;i++){
      const x=dir*(2.73+1.338*i);
      const [l,t,r,b]=panels[(dir>0?i:10-i)%panels.length];
      plaque(faces[0],x,.389,4.448,1.214,1.655,[l/2,(t-.019*(l-1128))/2,r/2,(b-.019*(r-1128))/2]);
      box(x+dir*.646,1.21,4.451,.109,1.795,.15,clay);
      box(x+dir*.646,2.025,4.49,.18,.15,.18,edge);
    }
    for(const off of [2.9,4.18,5.73,7.41,9.07,10.53]){
      box(dir*off,2.61,4.53,.19,.16,.24,clay);
      put('round',dir*off,2.695,z+4.57,.17,.16,.17,edge);
    }
    const inner=4.48,outer=7.36;
    pier(dir,jamb,10.28,3.61,8.72,3.28,dark,'wall');
    // The west face uses dressed stone right up to the passage.
    courtyardPier(-dir);
    for(const [a,b] of [[jamb,inner],[outer,10.28]]){
      box(dir*(a+b)/2,6.165,3.56,b-a,5.11,.73,stone,'wall');
      for(const [lo,hi,reach,c] of [[3.61,3.89,4.03,stone],[3.89,4.13,4.21,clay],
        [4.13,4.23,4.25,edge],[4.23,4.67,4.035,stone],[4.67,4.8,4.16,clay],
        [4.8,4.91,4.09,dark],[8.24,8.44,4.06,clay],[8.44,8.72,4.19,dark]]){
        box(dir*(a+b)/2,(lo+hi)/2,3.88+(reach-3.88)/2,b-a,hi-lo,reach-3.88,c);
      }
    }
    // The projecting courses change direction at each bay below the
    // pilasters. Chamfer the upper edge of the large projecting course.
    for(const [left,right,l,r] of (dir<0?
      [[2.034,4.457,346,441],[7.382,10.423,82,215]]:
      [[2.034,4.457,687,776],[7.382,10.423,912,1036]])){
      faces[0].relief.shell(46,32,(u,v)=>{
        const y=3.522+1.408*v;
        const section=clamp((v-.175)*10)-clamp((v-.492)*6);
        const roll=sin(PI*clamp(v*1.99));
        const a=dir*mix(left,right,dir>0?u:1-u);
        const breaks=clamp((abs(a)-9.119)*22)+clamp((3.29-abs(a))*14);
        const bevel=.143*section+.054*roll+.123*clamp((v-.775)*19);
        return [a,y,4.12+bevel+.113*breaks,...eastUV(mix(l,r,u),mix(675,608,v))];
      },3.912);
    }
    for(const s of [-1,1]){
      for(const a of s===1?[2.34,3.49,4.29,7.54,8.38,9.73,10.13]:[2.36,3.24,8.56,9.86]){
        const x=dir*a;
        box(x,6.59,s*3.976,.305,3.55,.279,clay);
        if(s===1){
          const u=a<5?(dir>0?742:391):(dir>0?944:174);
          plaque(faces[0],x,5.22,4.119,.284,2.504,[u-6,509,u+6,593]);
        }
        for(const [cy,w,h,l,c] of [[4.96,.458,.19,.358,edge],[5.13,.39,.15,.323,stone],
          [7.81,.398,.134,.35,stone],[7.97,.515,.19,.433,clay],[8.13,.64,.128,.458,edge],[8.31,.79,.2,.543,stone]]){
          box(x,cy,s*4.031,w,h,l,c);
        }
      }
    }
    // Small outer devakoshthas at the same level as the gatekeepers.
    plaque(faces[0],dir*9.07,4.93,3.953,.87,2.68,dir<0?[96,526,135,629]:[977,523,1014,626]);
    for(const y of [4.92,7.63])box(dir*9.07,y,4.025,1.08,.139,.37,edge);
    guardian(T,faces[0],dir,terra);
    box(dir*5.92,3.624,3.86,2.866,.125,1.14,clay);
    for(const [lo,hi,d,r,c] of [[8.72,8.89,4.295,10.5,clay],[8.89,9.14,4.44,10.73,stone]]){
      pier(dir,jamb,r,lo,hi,d,c);
    }
  }
  // A coffered lintel in front of an arched iron fanlight. The doors stand
  // against the reveals, so the route to the Nandi pavilion stays clear.
  box(0,8.81,0,5.6,.63,8.37,dark);
  for(const dir of [-1,1]){
    for(const s of [-1,1]){
      for(const [y,w,h,d] of [[7.98,.41,.35,3.95],[8.26,.66,.24,4.03],[8.47,.86,.19,4.16]]){
        box(dir*(jamb-w*.33),y,d*s,w,h,.67,stone);
      }
      for(const depth of [1.65,3.07]){
        box(dir*2.02,4.16,s*depth,.23,8.32,.4,stone);
        box(dir*1.94,.57,s*depth,.32,1.14,.55,dark);
        box(dir*1.89,7.87,s*depth,.42,.8,.63,clay);
      }
    }
    box(dir*1.885,2.59,.16,.092,5.18,2.61,'#382920');
    for(let k=0;k<14;k++)box(dir*1.823,2.59,-1.09+k*.19,.041,5.1,.03,'#221912','metal');
    for(let k=0;k<6;k++){
      box(dir*1.8,.28+k*.92,.16,.061,.087,2.63,'#3c3026','metal');
      for(let i=0;i<8;i++)put('small',dir*1.755,.29+k*.92,z-.97+i*.32,.069,.075,.075,'#9b7443','metal');
    }
  }
  for(let i=-3;i<=3;i++)box(0,8.45,i*1.12,4.16,.22,.29,stone);
  const iron='#362c23';
  box(0,5.62,1.61,4.04,.13,.12,iron,'metal');
  put('arch',0,5.62,z+1.61,4.06,4.08,.49,iron,'metal');
  for(let j=-17;j<=17;j++){
    const x=j*.103,h=Math.sqrt(1.81**2-x*x);
    box(x,5.62+h/2,1.61,j===0?.089:.027,h,.045,iron,'metal');
  }
  for(const dir of [-1,1])put('box',dir*.627,6.25,z+1.61,.074,1.81,.073,iron,'metal',0,-dir*PI/4);


  // The lower kapota rolls out over a band of deeply shaded brackets.
  box(0,8.923,0,6.1,.45,8.75,stone);
  box(0,9.176,0,21.73,.139,8.962,dark);
  box(0,9.467,0,21.76,.519,8.821,clay);
  box(0,9.82,0,21.37,.257,8.485,stone);
  for(const f of faces){
    const [l,t,r,b]=f.s>0?[69,417,1043,456]:[85,261,688,284];
    f.relief.shell(153,18,(u,v)=>{
      const roll=sin(PI*(.19+.808*v));
      const a=u*2-1;
      const projection=.23*clamp((.411-abs(a))*20);
      return [a*(10.697+.51*roll),9.172+.808*v,4.401+.399*roll+projection,
        ...f.uv(mix(l,r,u),mix(b,t,v)),.68+.32*clamp(v*4)];
    },4.098);
  }
  // The original two photographs have different convergence and roll.
  // Widths are in metres, with a separate pixel interval for each face.
  // Each level has its own projecting hood, corners and recessed opening.
  const levels=[
    {lo:9.948,hi:13.055,d:3.64,half:7.771,mid:2.98,
     east:[564,43.2,289,416],west:[386,27.25,186,267],window:[.51,1.638],
     figures:[[.986,.39],[2.415,.394],[3.791,.29],[4.499,.27],[5.782,.44],[6.865,.36],[7.478,.21]]},
    {lo:13.025,hi:15.989,d:2.857,half:5.802,mid:2.28,
     east:[564,41.3,177,289],west:[385,26.1,110,189],window:[.461,1.284],
     figures:[[.94,.416],[1.867,.31],[2.483,.26],[3.43,.24],[4.185,.271],[5.043,.31],[5.527,.194]]},
    {lo:15.95,hi:17.16,d:2.165,half:5.55,mid:1.44,
     east:[564,40,140,177],west:[385,26.3,86,112],
     figures:[[1.57,.284],[2.436,.408],[3.678,.39],[4.436,.309],[5.174,.37]]}
  ];
  for(const [i,level] of levels.entries()){
    const {lo,hi,half,mid,d,window,figures}=level;
    const h=hi-lo;
    box(0,lo+h/2,0,2*half-.12,h,2*d-.27,clay);
    for(const f of faces){
      const [cx,scale,t,b]=f.s>0?level.east:level.west;
      const front=d+.539;
      function section(left,right,bottom){
        const nx=Math.ceil((right-left)*13);
        f.relief.shell(nx,Math.ceil((hi-bottom)*18),(u,v)=>{
          const x=mix(left,right,u),a=abs(x);
          const y=mix(bottom,hi,v),q=(y-lo)/h;
          const ledge=.109*clamp(1-abs(q-.052)*15)+.098*clamp(1-abs(q-.944)*23);
          const bay=clamp((mid-a+.057)*7.6);
          const outer=clamp((a-mid-1.021)*4.81);
          const sala=.11*sin(PI*clamp((q-.425)*2.35));
          let depth=d+mix(.055+.228*outer,.538,bay)+ledge+sala;
          const limbs=sin(PI*clamp((q-.056)*(i===2?1.19:2.083)));
          for(const [c,r] of figures){
            const off=(a-c)/r;
            if(abs(off)<1)depth+=.205*(1-off*off)*limbs;
          }
          return [x,y,depth,...f.uv(cx+x*scale,mix(b,t,q))];
        },d-.219);
      }
      if(window){
        const [r,height]=window,top=lo+height;
        section(-half,-r,lo);
        section(r,half,lo);
        section(-r,r,top);
        box(0,lo+height/2,f.s*(d+.025),2*r+.027,height,.055,'#211812','metal');
        for(const dir of [-1,1]){
          box(dir*(r+.054),lo+height/2,f.s*(front+.039),.09,height,.136,edge);
        }
        if(f.s<0&&i===0){
          // Cover the photographed window head with its lintel so there
          // is only one opening under the central arch.
          f.relief.shell(24,9,(u,v)=>[
            (u-.5)*1.61,top+.019+v*.646,front+.143+.058*sin(v*PI),
            ...westUV(mix(361,412,u),mix(212,198,v))],front-.1);
        }else box(0,top+.059,f.s*(front+.038),r*2+.32,.12,.178,edge);
        box(0,lo+.06,f.s*(front+.064),r*2+.38,.12,.188,stone);
      }else section(-half,half,lo);
    }
  }

  // Corner kutas. The little domes spring from the same bands as the
  // adjoining shrines, with their own curved hips and turned finials.
  const urn=[[.094,0],[.151,.05],[.097,.13],[.163,.19],[.17,.263],[.093,.32],[.086,.376],[0,.471]];
  for(const [level,base,x,w,d,h] of [[0,9.94,9.084,2.68,3.813,1.687],[1,13.021,6.608,1.672,3.051,1.295]]){
    for(const dir of [-1,1]){
      const cx=dir*x;
      box(cx,base+h/2,0,w-.065,h,2*d-.226,clay);
      for(const f of faces){
        const left=dir*f.s<0;
        const rect=level===0?
          (f.s>0?(left?[91,351,198,415]:[922,347,1024,415]):(left?[98,229,168,265]:[604,228,674,264])):
          (f.s>0?(left?[264,246,322,285]:[805,241,862,288]):(left?[192,156,232,184]:[538,155,574,183]));
        f.relief.shell(32,29,(u,v)=>{
          const a=2*u-1,ridge=.112*clamp(1-abs(v-.133)*9);
          const column=.088*clamp(1-abs(abs(a)-.675)*7.419);
          return [dir*f.s*x+a*(w*.5+ridge),base+v*h,d+column+ridge+.093*sin(PI*v),
            ...f.uv(mix(rect[0],rect[2],u),mix(rect[3],rect[1],v))];
        },d-.262);
      }
    }
  }
  // In the east view the broad shalas beside the opening have a projecting
  // lip and little pillars, with a distinct standing figure in each recess.
  for(const f of faces){
    for(const dir of [-1,1]){
      for(const [x,y,d,w,h,rect] of [
        [1.814,11.39,4.283,2.206,1.261,f.s>0?(dir<0?[432,297,528,353]:[603,297,696,353]):(dir<0?[298,187,354,218]:[416,187,473,218])],
        [4.314,14.07,3.291,2.128,1.068,f.s>0?(dir<0?[347,213,437,256]:[694,213,784,256]):(dir<0?[250,129,304,157]:[466,129,520,157])]
      ]){
        const hood=(u,v)=>[dir*x+(u-.5)*w,y+h*v,d+.042+.122*sin(PI*v*.765),
          ...f.uv(mix(rect[0],rect[2],u),mix(rect[3],rect[1],v))];
        A.surface(f.group,f.m,2,12,hood);
        for(const k of [0,1])A.surface(f.group,terra,1,12,(u,v)=>{
          const p=hood(k,v);
          return [p[0],p[1],mix(d-.089,p[2],k?1-u:u),u*.14,v*.54];
        });
        box(dir*x,y-.02,f.s*(d+.055),w+.071,.101,.322,edge);
        box(dir*x,y+h,f.s*d,w+.04,.132,.39,clay);
      }
      // Pilaster mouldings break up the long lower face without crossing
      // the statues or the opening.
      for(const [x,y,h,d] of [[2.914,10.07,2.58,4.14],[4.081,10.12,2.45,3.855],
        [7.672,10.08,2.71,3.945],[2.279,13.26,2.48,3.391],[5.734,13.18,2.49,3.21]]){
        box(dir*x,y+h/2,f.s*d,.109,h,.139,clay);
        for(const k of [0,1])box(dir*x,y+k*h,f.s*d,.249,.165,.259,edge);
      }
    }
  }

  // Raised kudu arches share a stepped outline but retain their own
  // carved centres and masks from the corresponding elevation.
  function kudu(f,x,y,d,w,h,rect,deep){
    torana(f.relief,f.uv,rect,x,y,d,w,h,d-deep);
  }
  for(const f of faces){
    const e=f.s>0;
    for(const dir of [-1,1]){
      // The corner cupolas have their own carved faces and finials.
      for(const [cx,y,d,w,h,rect] of [
        [9.5,11.493,4.021,1.971,1.445,e?(dir<0?[96,309,164,356]:[954,321,1023,369]):(dir<0?[99,216,139,237]:[636,208,671,229])],
        [6.66,14.16,3.27,1.46,1.132,e?(dir<0?[258,216,306,252]:[820,223,866,263]):(dir<0?[196,146,222,165]:[548,145,574,163])]
      ]){
        const slope=(u,v)=>{
          const a=2*u-1;
          const roll=clamp((v-.39)/.61),radius=Math.sqrt(1-.96*roll*roll);
          const profile=radius*(1-.054*clamp(1-abs(v-.08)*16));
          const brow=.059*clamp(1-abs(v-.122)*18);
          const x=a*profile;
          const z=d-w*.275+w*.405*radius*Math.sqrt(1-.948*a*a)+brow;
          return [dir*cx+w*x*.5,y+h*v,z,...f.uv(mix(rect[0],rect[2],.5+.5*x),mix(rect[3],rect[1],v))];
        };
        f.relief.shell(38,28,slope,d-w*.638);
        A.lathe(f.group,terra,urn,dir*cx,y+h*.968,d-w*.324,20).scale.setScalar(1.094);
      }
      const x=dir*5.93;
      const c=e?(dir<0?292:833):(dir<0?219:554);
      if(e)kudu(f,x,9.99,4.339,2.64,3.26,[c-53,255,c+53,366],.69);
      else kudu(f,x,10.184,4.339,2.64,3.066,[c-41,180,c+41,277],.69);
    }
    if(e){
      kudu(f,0,12.04,4.498,2.93,2.98,[504,209,624,323],1.52);
      kudu(f,0,14.88,3.772,2.22,2.39,[521,120,609,207],1.38);
    }else{
      // Register the bottom of each west arch to its own lintel.
      kudu(f,0,12.225,4.498,2.93,2.745,[343,124,427,201],1.52);
      kudu(f,0,15.035,3.772,2.22,2.19,[352,76,418,127],1.38);
    }
  }

  // A long tiled shala with a straight ridge. The two gable ends are
  // closed by their own photographed end plates and swept stone fins.
  for(const f of faces){
    A.surface(f.group,f.m,68,24,(u,v)=>{
      const a=v*PI/2;
      const uv=f.s>0?eastUV(mix(335,789,u),mix(139,64,sin(a))):
        westUV(mix(240,529,u),mix(83,40,sin(a)));
      return [(u-.5)*11.4,17.16+2.9*sin(a),2.35*cos(a),...uv];
    });
    kudu(f,0,17.12,2.645,2.518,2.918,f.s>0?[512,38,614,134]:[351,20,420,80],2.69);
  }
  for(const s of [-1,1]){
    const end=A.group(gate,0,0,0,s*PI/2);
    A.surface(end,side,44,12,(u,v)=>{
      const a=(u-.5)*PI,x=2.35*sin(a),t=cos(a)*v;
      return [x,17.16+2.9*t,5.7,...sideUV(218+x*25,450-250*t+7*x)];
    });
    for(const dir of [-1,1]){
      A.surface(end,side,20,28,(u,v)=>{
        const a=u*2*PI,r=.364*(1-.47*v)*(1+.099*cos(39*v));
        return [dir*(2.19-1.48*v*v+r*cos(a)),17.16+3.912*v,5.61+r*sin(a)+.22*v*v,
          ...sideUV(119+33*u,433-237*v)];
      });
      A.surface(end,side,18,18,(u,v)=>{
        const a=u*2*PI,r=.276*(1-.946*v);
        return [dir*(.765+r*cos(a)),20.597+.61*v+r*sin(a),5.821-.76*v,
          ...sideUV(107+32*u,311-75*v)];
      });
    }
  }
  buildEnds(T,A,gate,terra);
  box(0,20.145,0,11.14,.37,.39,edge);
  for(let i=-22;i<=22;i++)put('round',i*.244,20.318,z,.23,.132,.272,edge);
  const kalasha=[[.19,0],[.22,.055],[.17,.113],[.27,.157],[.346,.26],[.358,.39],
    [.324,.495],[.228,.581],[.143,.62],[.205,.68],[.19,.73],[.136,.765],
    [.097,.86],[.146,.896],[.147,.966],[.065,1.084],[0,1.202]];
  for(let i=-2;i<=2;i++)A.lathe(gate,terra,kalasha,1.74*i,20.296,0,32).scale.set(1.14,1.275,1.14);
  for(const f of [...faces,courtyard])f.relief.finish();
  box.finish();
}

