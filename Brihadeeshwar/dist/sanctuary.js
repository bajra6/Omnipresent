import {batch,stonePhoto} from './temple-stone.js';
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
  photo('natwall',1024,678);
  photo('pair',960,640);
  const facade=carving(kit),northFrames=carving(kit,'niche');
  const positions=[-10.12,-6.12,-2.34,2.34,6.12,10.12];
  // The photographed recess is cut into the same masonry as its jambs.
  // A shallow, jointed return takes the shadow, leaving the grilles separate.
  photo('steps',920,613);
  const mineral=kit.materials.trim.map;
  const frames=batch(T,g,stonePhoto(T,mineral,3.05,.007,mineral));
  photo('vimana-niches',1211,1419);
  const frame=(u,a,low,w,h)=>{
    const c=Math.cos(a),s=Math.sin(a);
    for(let j=0;j<4;j++){
      const height=h/4;
      frames.grid(10,6,(p,q)=>{
        const x=u+(p-.5)*w*.853,y=low+height*(j+q);
        const end=Math.abs(2*p-1);
        const lip=q===0||q===1;
        const d=12.084+.134*end**6-(lip?.009:0);
        return [x*c+d*s,y,Z+d*c-x*s,x*.351,y*.339,
          (lip?.66:.934)*(1-.244*end**5)*(1-.31*((j+q)/4)**9)];
      });
    }
  };
  // Windows measured on the straight elevation. Coordinates are relative
  // to the horizontal line 915 pixels down the photograph.
  const upper=[[29,47,62,112],[222,46,248,114],[403,47,434,112],
    [593,51,623,112],[781,52,812,115],[986,57,1017,119]];
  const lower=[[0,329,23,425],[192,341,222,430],[371,293,432,438],
    [575,290,636,444],[790,372,821,443],[996,339,1034,444]];
  for(let face=0;face<4;face++){
    const a=face*pi/2;
    const {part,strip,arch,post}=(face===1?northFrames:facade)(0,Z,12,a);
    const grille=facade(0,Z,12,a).strip;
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
        frame(u,a,low,w,rise);
        for(const sign of [-1,1]){
          post(u+sign*w*.401,low,d,.484,rise);
          part('drop',u+sign*w*.313,low+rise-.297,d+.198,.172,.28,.164,edge);
        }
        if(!j&&k===0){
          if(face===3)niche(sculpture,'natwall',[650/1024,175/678,865/1024,565/678],
            u,a,Z,low+.027,w*.537,rise-.038,'dance');
          else niche(sculpture,'pair',[400/960,112/640,559/960,422/640],
            u,a,Z,low+.027,w*.553,rise-.038,'staff');
          continue;
        }
        if(!j&&major){
          const left=k===2;
          const uv=[(304+(left?202:584)/.65)/2024,(left?36:48)/(.65*1349),
            (304+(left?344:710)/.65)/2024,306/(.65*1349)];
          niche(sculpture,'steps',uv,u,a,Z,low+.023,w*.607,rise-.036,left?'left':'right');
          continue;
        }
        const [l,t,r,b]=(j?upper:lower)[k];
        const label=j&&(k===0||k===5)?'bent':'standing';
        const scale=.493;
        const high=rise*(j?.907:.871);
        const base=low+rise-high-.018;
        strip(u,low,.204,w*.518,base-low+.018,.544,buff);
        niche(sculpture,'vimana-niches',[l/1211,(t+915)/1419,r/1211,(b+915)/1419],
          u,a,Z,base,w*scale,high,label);
      }
      if(face||j){
        const start=face?y+.16:9.49;
        const top=y+h-.134;
        grille(0,start,.066,1.956,top-start,.185,'#251e1a');
        for(let k=-2;k<=2;k++)grille(.463*k,start,.222,.061,top-start,.132,buff);
        for(let k=0;k<=7;k++)grille(0,start+k*(top-start)/7,.214,1.938,.069,.123,buff);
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
  frames.finish();
  end();
  // Keep daylight in the source photos from changing the stone colour.
  for(const mesh of g.children){
    const m=mesh.material;
    if(!m?.userData.reliefStone)continue;
    const relief=stonePhoto(T,m.map,m.map===kit.photos.get('vimana-niches').map?4.9:2.5,.012,mineral);
    relief.vertexColors=true;
    mesh.material=relief;
  }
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
      h*(end-start)/100,w*radius,section,detail?(p,v)=>ornament(p,v,detail):null,detail?24:14);
  }
  function ornament(p,v,detail){
    if(detail===2){
      const spot=(u,y,r,h)=>Math.exp(-(((p-u)/r)**2+((v-y)/h)**2));
      return .31*spot(.5,.32,.037,.093)+.074*spot(.5,.231,.078,.021)
        -.078*(spot(.427,.371,.037,.029)+spot(.573,.371,.037,.029))
        +.113*spot(.5,.42,.128,.03)+.091*Math.sin(v*46)**4*(v>.47);
    }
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
    // Two separate guardians, registered to the close-up of the stair.
    // The left guardian rests a hand on his knee, the right reaches
    // across his chest. Coordinates below follow the unmirrored figure.
    const right=pose==='right';
    cut([[0,54,58,.04],[3,49,64],[5,52,60],[18,43,69,.86],[21,39,73],[23,41,71],
      [25,39,72],[27,44,69],[31,44,68],[35,49,63,.81],[37,48,64,.37]],.155,.147,2);
    cut([[32,49,62,.21],[36,30,75],[39,28,78],[46,32,71],[51,33,65],[57,26,65],
      [59,23,69],[66,25,56,.88],[69,33,49,.16]],.186,.118,1);
    for(const x of [40,72])cut([[25,x-2,x+2],[29,x-5,x+4],[34,x-4,x+3],[36,x-2,x+2,.04]],.057,.17);
    cut([[20,10,14,.01],[27,5,25],[33,8,24],[35,7,25],[41,10,23],[51,11,24],
      [54,15,29],[57,26,36,.09]],.077,.105);
    cut([[23,90,93,.04],[30,80,99],[35,82,98],[37,81,99],[47,83,96],[52,79,92],[54,66,80,.13]],.079,.11);
    cut([[35,68,71,.08],[39,64,80],[45,67,81],[48,66,82],[52,67,80,.51]],.102,.186);
    if(right){
      cut([[36,35,40,.08],[39,25,48],[42,24,63],[47,41,81],[49,55,86],[53,77,89],[56,81,87,.04]],.099,.296);
      cut([[25,89,93],[64,86,92],[78,84,96],[95,83,96],[100,84,96,.1]],.044,.213);
    }else{
      cut([[36,32,38,.12],[40,25,38],[45,21,35],[49,22,38],[52,24,37,.2]],.098,.251);
      cut([[46,70,77,.19],[49,65,80],[52,63,77],[55,64,69,.12]],.071,.267);
    }
    cut([[59,29,44,.21],[67,22,43],[74,24,42],[84,22,39],[94,25,38],[97,24,39],[99,17,43],[100,18,44,.1]],.131,.147);
    cut([[55,36,48,.04],[57,25,65],[60,22,80],[63,22,82],[67,53,82],[69,64,81],
      [75,66,81],[77,67,83],[79,68,89],[81,69,95],[83,69,79,.21]],.136,.236);
    cut([[83,70,77,.14],[85,62,87],[89,63,86],[93,67,83],[96,58,87],[100,55,92,.64]],.139,.161);
    return;
  }
  // Fine sections mark the rounded crown, temples, jaw and narrow neck.
  // The face, ear ornaments and rows of beads sit proud of the shoulders.
  const lifted=pose==='bent';
  cut([[0,46,54,.09],[2,43,57,.47],[5,42,59,.66],[6,44,58,.59],[13,37,62,.88],
    [14,34,65,.98],[16,35,65,.95],[17,38,61],[20,37,62],[24,40,61,.87],
    [26,46,55,.78],[28,42,59,.57],[31,34,66,.24]],.159,.133,2);
  cut([[26,44,55,.39],[31,21,79,.79],[35,21,79],[39,27,72],[44,32,69,.83],
    [48,31,69,.82],[50,27,72],[52,23,74],[54,24,75,.94],[58,28,71,.81],[62,28,68,.22]],.181,.117,1);
  for(const s of [-1,1]){
    const mirror=rows=>s<0?rows:rows.map(([y,x1,x2,d])=>[y,100-x2,100-x1,d]);
    cut(mirror([[18,33,37,.24],[21,30,39],[24,30,39],[26,34,38,.16]]),.045,.152);
    cut(mirror([[29,25,32,.16],[32,17,32],[36,14,29],[43,11,26,.79],
      [45,10,25],[52,16,27],[54,18,28,.86],[57,19,26,.21]]),.077,.145);
    cut(mirror([[52,24,35,.15],[56,18,32],[61,17,34],[73,19,28,.617],
      [84,12,23,.603],[88,15,24,.074]]),.052,.07);
  }
  for(const y of [49,52,55])cut([[y,27,72],[y+1,23,75],[y+2,26,73]],.206,.121);
  cut([[30,38,63,.17],[34,34,67],[37,41,59],[39,46,54,.12]],.047,.304);
  const leg=[[54,31,46,.41],[59,24,49],[67,25,46],[72,27,46,.93],[78,27,47],[86,31,45,.76],
    [92,30,44,.68],[94,29,46,.81],[96,26,44],[99,18,46],[100,17,48,.19]];
  cut(leg,.117,.136);
  if(lifted)cut([[51,55,61,.11],[56,46,82],[64,62,84],[74,60,72],[77,48,73,.29]],.123,.201);
  else cut(leg.map(([y,l,r,d])=>[y,100-r,100-l,d]),.117,.131);
}

