import {buildTalas} from './vimana.js';
import {carving} from './carving.js';
import {mason} from './mason.js';

export function buildSanctuary(T,root,kit){
  const {g,A,box,block,pilaster,photo,sculpture,end,put}=mason(T,root,kit,'Sri vimana and pradakshina path');
  const floor=2.88,Z=-56,pi=Math.PI;
  const buff='#be9870',dark='#79604b',edge='#cdac83';
  function wall(x,z,w,d,top=15.24,y=floor){
    box(x,(y+top)/2,z,w,top-y,d,'#927a64');block(x,z,w,d);
  }
  // Outer masonry and the tall square chamber are independent shells.
  // The gallery is continuous around the chamber with two east returns.
  for(const [a,b,w,col] of [[0,.22,25.4,dark],[.22,1.22,24.86,buff],
    [1.22,1.58,25.3,edge],[1.58,1.74,25.06,dark],[1.74,2.37,24.78,buff],
    [2.37,2.54,25,edge],[2.54,floor,24.65,buff]])box(0,(a+b)/2,Z,w,b-a,w,col);
  for(const s of [-1,1]){
    wall(s*10.2,Z,3.6,24);
    wall(s*5.07,-45.79,6.68,3.58);
    wall(s*4.12,Z,3.24,11.48);
    wall(s*2.07,-51.88,.88,3.24);
    for(const z of [-62.8,-59.31,-56,-52.69,-49.2])pilaster(s*8.23,floor,z,5.5,.614);
    pilaster(s*1.99,floor,-49.93,5.1,.637);
    pilaster(s*2.02,floor,-46.98,5.4,.66);
  }
  wall(0,-66.2,16.8,3.6);
  wall(0,-60.12,5,3.24);
  box(0,11.43,-45.86,3.46,7.61,3.78,dark);
  box(0,11.6,-51.88,3.26,7.278,3.24,dark);
  box(0,13.99,Z,23.8,2.5,23.8,dark);
  for(const s of [-1,1]){
    box(s*7.14,10.43,Z,2.89,4.19,16.8,dark);
    box(0,10.43,Z+s*7.14,11.4,4.19,2.77,dark);
  }
  // Two painted bays. Their placement in the gallery is interpretive.
  photo('raja',401,858)([6,4,392,835],-5.756,3.16,Z,-pi/2,2.14,4.59);
  photo('fresco',500,648)([57,33,439,609],5.756,3.18,Z,pi/2,3.05,4.56);
  for(const id of ['raja','fresco'])kit.photos.get(id).emissive.set(0xa69684);
  // Dark dressed stone, with the linga and the stepped avudaiyar turned
  // as separate continuous profiles. Leave viewing space at the threshold.
  const granite=kit.materials.trim.clone();granite.color.set(0x251f1a);
  granite.roughness=.33;
  const brass=new T.MeshStandardMaterial({color:0xe99e39,roughness:.36,metalness:.46});
  const ember=new T.MeshBasicMaterial({color:0xffce65});
  A.lathe(g,granite,[[0,0],[2.04,0],[2.05,.18],[1.95,.25],[1.8,.29],[1.79,.42],[1.7,.53],
    [1.59,.63],[1.52,.81],[1.6,.88],[1.8,.92],[2.025,1.12],[2.039,1.22],[2.16,1.29],
    [2.16,1.42],[2.03,1.46],[1.853,1.405],[.82,1.405],[0,1.42]],0,floor,Z,72);
  A.lathe(g,granite,[[.934,1.387],[.938,3.94],[.929,4.17],[.907,4.33],[.848,4.49],
    [.752,4.61],[.58,4.69],[.29,4.756],[0,4.777]],0,floor,Z,80);
  block(0,Z,4.3,4.3);
  for(const y of [3.36,3.547,3.734]){
    A.surface(g,new T.MeshStandardMaterial({color:0xf0e4cf}),40,3,(u,v)=>{
      const a=1.92*(u-.5);
      return [.944*Math.sin(a),floor+y+(v-.5)*.102*Math.sin(pi*u)**.29+.008*Math.sin(u*21),.944*Math.cos(a)+Z,u,v];
    });
  }
  A.add(g,new T.SphereGeometry(.137,28,18),new T.MeshStandardMaterial({color:0xac2010}),0,6.43,Z+.94).scale.z=.28;
  // Standing oil lamps with a flared bowl and five small points of light.
  for(const s of [-1,1]){
    const x=s*1.31,z=-52.89;
    A.lathe(g,brass,[[0,0],[.237,0],[.264,.045],[.206,.12],[.115,.176],[.06,.312],
      [.093,.394],[.049,.56],[.046,1.144],[.106,1.25],[.12,1.346],[.29,1.453],
      [.297,1.495],[.081,1.477],[.057,1.641],[.083,1.702],[0,1.884]],x,floor,z);
    for(let k=0;k<5;k++){
      const a=2*pi*k/5;
      A.add(g,new T.SphereGeometry(.026,9,7),ember,x+.261*Math.sin(a),floor+1.539,z+.261*Math.cos(a)).scale.y=2.48;
    }
    block(x,z,.52,.52);
  }
  const lamp=new T.PointLight(0xffb052,43,8,2);
  lamp.position.set(.71,5.52,-53.09);g.add(lamp);

  // A pair of square storeys. A niche is the space left between the
  // projecting jambs, with a sculpture standing forward of the back wall.
  photo('west',800,1200);
  photo('south',716,955);
  const corner=photo('north2',787,525);
  photo('natwall',1024,678);
  photo('pair',960,640);
  const facade=carving(kit);
  const positions=[-10.12,-6.12,-2.34,2.34,6.12,10.12];
  // Individual source windows, read from left to right in the survey.
  const motifs=[
    [[130,675,151,720],[224,682,241,720],[305,656,329,720],[376,653,407,723],[454,683,468,719],[526,686,539,719]],
    [[142,549,162,582],[231,557,243,586],[309,558,323,586],[382,558,396,590],[445,564,460,595],[514,576,528,603]]
  ];
  const rear=[
    [[178,825,195,890],[292,805,329,894],[417,802,454,896],[537,842,558,897],[655,846,677,902]],
    [[189,658,211,698],[304,666,325,703],[423,666,445,708],[533,673,554,716],[645,678,664,719]]
  ];
  for(let face=0;face<4;face++){
    const a=face*pi/2,c=Math.cos(a),s=Math.sin(a);
    const {part,strip,arch,post}=facade(0,Z,12,a);
    for(let j=0;j<2;j++){
      const y=j?8.565:floor,h=j?5.846:5.021;
      for(const [k,u] of positions.entries()){
        if(!face&&Math.abs(u)<7&&j===0)continue;
        const major=Math.abs(u)<3;
        const w=major?2.865:2.396;
        const low=y+h*.149,rise=h*(major?.693:.596);
        const d=major?.403:.286;
        strip(u,y+.026,.108,w+.211,h*.117,.536,dark);
        strip(u,low-.159,.259,w+.325,.204,.884,edge);
        strip(u,low+rise,.339,w+.156,.168,1.025,dark);
        part('cornice',u,low+rise+.151,.329,w+.521,.407,1.317,edge);
        arch(u,low+rise+.289,.877,.81,!j);
        strip(u,low,.016,w*.541,rise,.097,'#534136');
        for(const sign of [-1,1]){
          post(u+sign*w*.401,low,d,.484,rise);
          part('drop',u+sign*w*.313,low+rise-.297,d+.198,.172,.28,.164,edge);
        }
        const south=face===3,src=south?motifs[j][k]:rear[j][Math.max(0,k-1)];
        let [l,t,r,b]=src,sw=south?716:800,sh=south?955:1200;
        let texture=south?'south':'west';
        if(!j&&face===3&&k===0){
          texture='natwall';[l,t,r,b,sw,sh]=[650,175,865,565,1024,678];
        }else if(!j&&face===2&&k===0){
          texture='pair';[l,t,r,b,sw,sh]=[400,112,559,422,960,640];
        }else if((face===1||face===0)&&!major){
          // The corner survey shows pilasters on the returns, without
          // enough detail to identify a deity. Use the carved stonework.
          const rect=[[26,354,44,378],[110,358,128,381],[166,365,183,387],[208,365,230,394]];
          corner(rect[(k+j)%4],u*c+12.11*s,low,Z-u*s+12.11*c,a,w*.47,rise,.112,null,16);
          continue;
        }
        const pose=texture==='natwall'?'dance':texture==='pair'?'staff':
          !j&&major?(k===2?'left':'right'):k===0||k===5?'bent':'standing';
        niche(sculpture,texture,[l/sw,t/sh,r/sw,b/sh],u,a,Z,low+.027,
          w*(major?.574:.51),rise-.038,pose);
      }
      if(face||j){
        const start=face?y+.16:9.49;
        const top=y+h-.134;
        strip(0,start,.066,1.956,top-start,.185,'#251e1a');
        for(let k=-2;k<=2;k++)strip(.463*k,start,.222,.061,top-start,.132,buff);
        for(let k=0;k<=7;k++)strip(0,start+k*(top-start)/7,.214,1.938,.069,.123,buff);
      }
    }
  }
  for(const [y,w,h,col] of [[8.028,24.82,.295,dark],[8.283,25.02,.224,edge],[8.482,24.6,.178,buff],
    [14.52,24.62,.328,dark],[14.794,25.12,.228,edge],[15.065,24.791,.357,buff]]){
    // Split the waist cornice over the side galleries to keep the tall chamber clear.
    if(y<10){
      for(const s of [-1,1]){
        box(s*(w+10)/4,y,Z,(w-10)/2,h,w,col);
        box(0,y,Z+s*(w+10)/4,10,h,(w-10)/2,col);
      }
    }else box(0,y,Z,w,h,w,col);
  }
  end();
  // Clear the projecting base at walking height, including the far corners.
  for(const s of [-1,1]){
    // Follow the plinth at body height, leaving the narrow north passage open.
    block(s*12.33,Z,.8,25.46);
    block(s*9.615,Z+12.365,6.23,.73);
  }
  block(0,Z-12.365,25.46,.73);
  return buildTalas(T,g,kit,A,Z);
}

// Outline coordinates are percentages of the individual survey window.
// Each part has its own front-to-back section. The raised leg, ankle and
// arm can project over the torso without filling in the space between them.
function niche(sculpture,texture,uv,u,a,Z,foot,w,h,pose){
  const c=Math.cos(a),s=Math.sin(a);
  const [l,t,r,b]=uv;
  const v=q=>t+(b-t)*q/100;
  const sign=pose==='right'?-1:1;
  function cut(outline,radius,z,detail=0){
    const start=outline[0][0],end=outline.at(-1)[0],d=12.128+z*w;
    const section=outline.slice().reverse().map(([y,x1,x2,depth=1])=>[
      (end-y)/(end-start),sign>0?x1/100:1-x2/100,sign>0?x2/100:1-x1/100,depth]);
    sculpture(texture,[l,v(start),r,v(end)],u*c+d*s,foot+(100-end)*h/100,Z-u*s+d*c,a,w,
      h*(end-start)/100,w*radius,section,detail?ornament:null,detail?20:12);
  }
  function ornament(p,v){
    return .048*Math.sin(57*v)**4+.108*Math.exp(-(((p-.5)/.11)**2+((v-.18)/.18)**2));
  }
  if(pose==='dance'){
    cut([[14,53,56,.04],[20,42,68],[29,51,85],[40,62,87],[64,49,79],[69,47,61,.08]],.183,.145);
    cut([[25,71,75,.1],[32,47,70],[39,23,54],[45,17,32],[51,16,24],[53,19,24,.03]],.082,.215);
    cut([[40,61,72,.04],[46,33,86],[52,27,72],[57,21,49],[67,8,29],[72,7,17,.09]],.143,.248);
    cut([[54,62,70,.03],[63,51,66],[71,52,65],[76,51,62,.157]],.123,.081);
    cut([[74,50,74,.234],[79,3,99],[99,4,98],[100,7,91,.12]],.158,.017);
    return;
  }
  if(pose==='staff'){
    cut([[1,34,39,.04],[9,27,47],[23,23,55],[28,30,52],[31,13,63],[42,21,57],[48,25,52],[57,15,58],[68,18,42,.22]],.189,.119,1);
    cut([[14,89,91,.01],[24,86,94],[52,86,93],[96,84,92,.17]],.057,.039);
    cut([[27,85,92,.21],[32,55,95],[37,48,84],[41,49,61,.02]],.093,.144);
    cut([[32,11,24,.23],[44,7,24],[60,2,17],[65,5,15,.02]],.098,.155);
    cut([[53,35,55,.12],[59,31,84],[64,53,84],[82,57,73],[85,45,76,.23]],.149,.234);
    cut([[58,25,42,.32],[76,21,43],[93,29,45],[99,27,45,.33]],.155,.137);
    cut([[80,62,68,.04],[83,51,84],[98,49,86],[100,52,89,.43]],.128,.078);
    return;
  }
  if(pose==='left'||pose==='right'){
    cut([[1,57,61,.06],[6,49,70,.54],[11,51,66],[21,43,76],[26,34,73],
      [29,39,70],[34,37,66],[37,45,64,.71],[40,41,68,.32]],.175,.16,1);
    cut([[31,47,62,.13],[36,26,76],[41,25,77],[52,31,61],[58,19,67],
      [63,15,58],[68,21,47,.22]],.228,.122,1);
    cut([[18,14,20,.02],[24,10,32],[32,14,29],[42,11,35],[45,25,32,.02]],.076,.096);
    cut([[27,87,91,.02],[31,74,98],[36,78,93],[46,69,86],[49,69,84,.05]],.079,.121);
    cut([[37,65,70,.14],[43,62,81],[49,63,85],[58,67,84],[62,71,83,.11]],.093,.223);
    cut([[37,21,27,.15],[45,16,36],[54,17,31],[57,23,35,.09]],.118,.228);
    cut([[58,23,39,.173],[67,14,43],[75,21,40],[82,19,37],[94,22,34],[98,17,40],[100,18,39,.082]],.139,.152);
    cut([[54,53,56,.162],[57,37,82],[62,32,85],[67,59,83],[73,54,73],[78,48,69],[81,42,69,.091]],.161,.236,1);
    cut([[78,47,62,.38],[81,39,72],[85,43,70],[91,48,69],[98,40,74],[100,41,75,.154]],.146,.077);
    return;
  }
  // Slender upper-storey figures, aligned with their original recesses.
  const raised=pose==='bent';
  cut([[0,46,54,.011],[7,39,60],[18,34,65],[26,37,62],[29,40,60,.56],
    [33,23,73],[39,30,70],[48,34,65],[55,22,69],[62,24,66,.35]],.175,.124,1);
  cut([[31,28,35,.1],[36,17,35],[49,13,28],[55,12,27],[57,15,23,.22]],.084,.138);
  cut([[19,84,87,.11],[25,74,91],[35,64,86],[42,65,82],[45,63,79,.12]],.084,.131);
  cut([[53,34,40,.23],[65,23,46],[79,28,41],[94,30,43],[98,21,47],[100,20,46,.16]],.117,.14);
  if(raised)cut([[51,55,61,.11],[56,46,82],[64,62,84],[74,60,72],[77,48,73,.29]],.123,.201);
  else cut([[53,53,62,.152],[61,49,72],[76,53,74],[94,54,67],[98,53,74],[100,53,75,.144]],.118,.129);
}

