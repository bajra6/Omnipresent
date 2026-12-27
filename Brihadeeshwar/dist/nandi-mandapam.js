import {batch,stonePhoto,mould,crop} from './temple-stone.js';

const {PI,cos,sin,abs,sqrt}=Math;
const rise=.165, run=.31, steps=7;
export const deck=.36+rise*steps,pavilionZ=20.4;

const halfWidth=5.83,halfLength=5.31,porchEnd=6.87;
const stairWidth=2.38,approach=steps*run;
const mastZ=pavilionZ-10.6;
export function pavilionHeight(x,z){
  const a=Math.abs(x),d=z-pavilionZ;
  if((a<=halfWidth&&Math.abs(d)<=halfLength)||(a<=2.74&&d>=-porchEnd&&d<0))return deck;
  let distance=Infinity;
  if(a<=stairWidth/2)distance=d-halfLength;
  if(Math.abs(d)<=stairWidth/2)distance=a-halfWidth;
  return distance>=0&&distance<approach?deck-distance*rise/run:0;
}

const uv=crop(1280,1280);
const fascia=uv(6,1006,399,1120);
const sand='#bf9b74',shade='#957759',rim='#d6b489';
const aisle=5.22,inner=2.16,bay=1.56;
const sides=[-1,1];

// Loft horizontal sections through the silhouette of a carving. Coordinates
// in the carving atlas keep the incisions registered on both sculpted flanks.
// Rows run from feet to crown: [pixel y, left, right, half-thickness].
function carving(cut,x,z,y,dir,scale,centre,rows,segments=16){
  const bottom=rows[0][0];
  cut.grid(segments,rows.length-1,(u,v)=>{
    const i=Math.round(v*(rows.length-1));
    const [t,l,r,d]=rows[i],a=2*PI*u;
    const p=(l+r)/2,q=(r-l)*.5*sin(a);
    return [x+dir*(p+q-centre)*scale,y+(bottom-t)*scale,z+cos(a)*d*scale,
      (p+q)/1280,t/1280,.68+.32*Math.abs(cos(a))];
  });
}

// Nayaka portrait facing the central aisle. Cross sections in metres from
// the pedestal: height, back, front, half breadth. Preserve the stone web
// behind the skirt, tapering to the neck under the chin.
function portrait(cut){
  const {exp,max,min}=Math;
  const bell=(x,w)=>exp(-((x/w)**2));
  function loft(rows,n=24,carve=null){
    cut.grid(n,rows.length-1,(u,v)=>{
      const [h,back,front,r,l=1,shift=0]=rows[Math.round(v*(rows.length-1))];
      const a=-2*PI*u;
      let x=(front+back+(front-back)*cos(a))/2,z=r*sin(a),ao=l;
      if(carve)[x,z,ao]=carve(x,h,z,a,l);
      return [x,h,z+shift,0,0,ao*(.73+.27*Math.min(1,Math.max(0,x*7)))];
    });
  }
  // The vertical pleats fall away from the hip sash. Cut the girdle,
  // necklaces and hem into the same mass as the shoulders and abdomen.
  loft([[0,-.083,.266,.189],[.039,-.092,.293,.197],[.057,-.089,.283,.194,.78],
    [.101,-.07,.232,.168],[.126,-.069,.224,.17,.72],[.14,-.071,.236,.177],
    [.158,-.069,.222,.168],[.186,-.07,.219,.166,.75],[.239,-.069,.225,.172],
    [.357,-.072,.238,.183],[.486,-.078,.241,.192],[.587,-.074,.226,.186],
    [.66,-.076,.208,.172],[.722,-.078,.198,.164,.84],[.738,-.072,.222,.177],
    [.76,-.068,.226,.179],[.776,-.065,.204,.172,.72],[.795,-.072,.219,.174],
    [.811,-.077,.216,.173],[.828,-.067,.198,.163,.76],[.871,-.066,.195,.157],
    [.955,-.069,.21,.172],[1.018,-.067,.207,.18],[1.082,-.07,.21,.202],
    [1.143,-.073,.219,.224],[1.202,-.066,.21,.238],[1.24,-.049,.18,.217],
    [1.267,-.028,.162,.149],[1.277,-.026,.165,.132,.73],[1.295,-.029,.161,.125],
    [1.313,-.021,.14,.104],[1.377,-.012,.146,.097]],32,(x,h,z,a,l)=>{
      if(h<.825){
        const fold=cos(23*a+2.6*h+1.41*cos(a*3))*.009+cos(38*a-3*h)*.005;
        const sash=bell(abs(z)-.11+.082*(h-.18),.023);
        const d=fold+.037*sash+.018*bell(z,.033);
        return [x+cos(a)*d,z+sin(a)*d,l+fold*8-.14*sash];
      }
      const chain=bell(h-1.09-2.9*z*z,.013)+bell(h-1.142-2.7*z*z,.009);
      return [x+.018*chain*max(0,cos(a)),z,l-.14*chain];
    });

  // A continuous brow, recessed lids, nose bridge, lips and chin. Sample
  // densely at the eyes and mouth to keep the profile readable from the side.
  const face=[];
  for(let j=0;j<=52;j++){
    const h=1.291+j*.005;
    const width=.128*Math.pow(max(0,1-((h-1.421)/.13)**2),.36);
    face.push([h,.081-width*.958,.091+width*1.071,width]);
  }
  loft(face,80,(x,h,z,a)=>{
    const q=abs(z),front=max(0,cos(a)),eye=q-.055;
    const lid=h-1.435-.004*sin(53*eye);
    const socket=bell(eye,.039)*bell(lid,.018);
    const ridge=bell(eye,.046)*bell(lid-.021,.006);
    const corner=bell(eye,.027);
    const seam=corner*bell(lid+.002,.0024);
    const iris=bell(eye,.008)*bell(lid-.002,.006);
    const bridge=bell(z,.017)*bell(h-1.416,.05);
    const nostril=bell(q-.016,.006)*bell(h-1.385,.004);
    const nose=bell(z,.024)*bell(h-1.393,.013)+.38*bell(q-.022,.008)*bell(h-1.39,.007);
    const lip=h-1.358-.003*(q/.045)**2;
    const mouth=bell(z,.043);
    const slit=mouth*bell(lip,.003);
    const mustache=bell(q-.025,.026)*bell(lip-.014+.014*(q/.052)**3,.006);
    const detail=.009*ridge-.009*socket+.011*corner*bell(lid,.008)-.004*seam
      +.029*bridge+.024*nose-.008*nostril+.01*bell(q-.061,.033)*bell(h-1.405,.026)
      +.011*mouth*(bell(lip-.006,.004)+bell(lip+.007,.005))-.007*slit
      +.009*mustache+.019*bell(h-1.32,.022);
    const recess=.17*socket+.51*seam+.42*iris+.49*nostril+.65*slit+.25*mustache
      +.2*bell(eye,.042)*bell(lid-.014,.003);
    return [x+detail*front,z,max(.19,1-front*recess)];
  });
  // Layered conical headcloth with a fluted upper knot.
  loft([[1.479,-.051,.207,.121],[1.5,-.081,.223,.154,.69],[1.524,-.078,.228,.156],
    [1.538,-.082,.214,.146],[1.553,-.074,.217,.142],[1.566,-.082,.192,.137],
    [1.579,-.086,.174,.129],[1.602,-.092,.141,.119],[1.617,-.085,.112,.11,.72],
    [1.638,-.091,.124,.111],[1.656,-.094,.109,.096],[1.668,-.068,.096,.082,.7],
    [1.691,-.066,.088,.075],[1.712,-.041,.075,.061],[1.731,-.012,.037,.026],
    [1.742,.009,.011,0]],32,(x,h,z,a,l)=>{
      const groove=.007*cos(a*17+14*h);
      return [x+cos(a)*groove,z+sin(a)*groove,l+9*groove];
    });

  for(const s of sides){
    // Earrings sit directly below the projecting lobes.
    loft([[1.294,.065,.069,.001],[1.311,.026,.105,.021],[1.329,.021,.108,.027],
      [1.346,.033,.097,.019],[1.367,.056,.08,.016],[1.391,.03,.093,.027],
      [1.413,.014,.085,.028],[1.451,.018,.076,.025],[1.465,.036,.068,.01]]
      .map(row=>[...row,1,s*.126]),12);
    // Sweep shoulder to elbow to wrist in one skin. Each row gives the
    // centre of a section and its radius normal to the path of the arm.
    const arm=[[.026,1.204,.158,.071],[.081,1.192,.188,.099],[.118,1.158,.208,.096],
      [.135,1.129,.217,.088],[.146,1.108,.219,.096],[.159,1.087,.222,.096],
      [.165,1.073,.222,.083],[.194,1.016,.228,.074],[.227,.976,.231,.071],
      [.248,.96,.224,.068],[.284,.965,.205,.069],[.327,.994,.165,.072],
      [.361,1.034,.126,.062],[.4,1.077,.087,.05],[.404,1.089,.081,.064],
      [.418,1.103,.071,.064],[.426,1.11,.063,.045],[.443,1.136,.039,.046]];
    cut.grid(14,arm.length-1,(u,v)=>{
      const i=Math.round(v*(arm.length-1)),[x,y,z,r]=arm[i];
      const a=arm[max(i-1,0)],b=arm[min(i+1,arm.length-1)];
      const dx=b[0]-a[0],dy=b[1]-a[1],k=2*PI*u,t=r*cos(k)/Math.hypot(dx,dy);
      return [x-t*dy,y+t*dx,s*(z+r*sin(k)),0,0,i===13||i===6?.68:1];
    });
    // Palms touch along their inner edges. Shallow channels divide the fingers.
    loft([[1.104,.414,.449,.012],[1.133,.392,.476,.032],[1.161,.389,.497,.036],
      [1.193,.391,.508,.037],[1.219,.404,.51,.032],[1.231,.413,.507,.029],
      [1.266,.422,.495,.026],[1.292,.429,.485,.023],[1.31,.443,.473,.015],[1.319,.451,.456,0]]
      .map(([h,b,f,w])=>[h,b,f,w,1,s*w*.93]),20,(x,h,z,a)=>{
        const groove=h>1.19 ? Math.pow((1+cos(2*PI*(x-.408)*42))/2,4) : 0;
        return [x,z*(1-.118*groove),1-.59*groove];
      });
  }
}

// All six supports use the same stone portrait, rotated towards the bull.
// Keep a single vertex buffer and a single draw call for the fine carving.
function portraitSet(T,hall,granite){
  const source=new T.Group(),cut=dressedStone(T,source,granite);
  portrait(cut);
  cut.finish();
  const {geometry,material}=source.children[0];
  const figures=new T.InstancedMesh(geometry,material,6);
  figures.name='Nandi - carved Nayaka portraits';
  let i=0;
  for(const side of sides)for(const d of [-4,-3,3]){
    const floor=d===-4 ? .36 : deck;
    const k=(5.01+deck-floor)/5.01;
    const basis=new T.Matrix4().makeRotationY(side===1 ? PI : 0);
    basis.scale(new T.Vector3(k,k,k));
    basis.setPosition(side*(inner-.491),floor+.733*k,pavilionZ+d*bay);
    figures.setMatrixAt(i++,basis);
  }
  figures.castShadow=figures.receiveShadow=true;
  hall.add(figures);
}

// The four tall square corner posts and the intermediate side posts have
// narrow chamfers, three relief registers and small pendant corbels.
function aislePost(cut,stone,x,z,y,block,variant){
  const shaft=uv(46,1010,186,1058);
  const alt=uv(713,960,797,1156);
  const band=uv(836,187,895,231);
  const layers=[
    [0,.252,.7],[.052,.252,1],[.079,.23,.87],[.827,.23,1],
    [.854,.244,1],[.883,.244,.81],[.907,.224,.77],[.934,.238,1],[.963,.22,.81],
    [1,.19,.9],[1.43,.19,.96],[1.458,.221,.88],[1.503,.221,1],
    [1.514,.235,.73],[1.547,.235,1],[1.58,.224,.91],[1.61,.234,.74],
    [1.654,.234,1],[1.686,.222,.96],[2.34,.222,1],[2.382,.244,.94],
    [2.426,.244,1],[2.445,.219,.77],[2.48,.237,1],[2.53,.205,.86],
    [2.574,.185,.95],[3.15,.185,.91],[3.19,.207,.85],[3.234,.225,.92],
    [3.263,.239,1],[3.295,.211,.71],[3.33,.229,.94],[3.356,.22,.81],
    [3.39,.215,.96],[3.44,.227,1],[3.96,.227,.88],[4,.284,.8],[4.07,.284,.98]];
  mould(stone,[x,z,0],layers.map(([h,w,a])=>[y+h,w,w,a]),shaft,5,.105,true);
  block(x,z,.49,.49);
  // Rounded heads and folded hands stand proud of the sunk panels.
  for(let j=0;j<4;j++){
    const angle=j*PI/2,c=cos(angle),s=sin(angle);
    for(const [h,w,height,kind] of [[.08,.41,.74,0],[1.7,.403,.624,1]]){
      const [l,t,r,b]=(j+variant+kind)%2?uv(838,739,890,896):alt;
      cut.grid(10,17,(u,v)=>{
        const a=(u-.5)*w;
        const dome=(px,py,rx,ry)=>sqrt(Math.max(0,1-((u-px)/rx)**2-((v-py)/ry)**2));
        const arch=dome(.5,.47,.5,.5);
        const detail=.049*dome(.5,.754,.17,.132)+.054*dome(.5,.49,.295,.18)
          +.046*dome(.5,.27,.22,.24)+.027*dome(.53,.55,.15,.135);
        const depth=(kind ? .218 : .226)+arch*.016+detail;
        return [x+c*a+s*depth,y+h+height*v,z-s*a+c*depth,l+u*(r-l),b+v*(t-b),.74+.26*arch];
      });
    }
    mould(cut,[x+s*.227,z+c*.227,angle],[[3.994,0,0,.53],[4.082,.172,.162,.8],
      [4.161,.195,.245,.94],[4.226,.205,.338,1],[4.29,.225,.39,.96],[4.36,.223,.39,.72]]
      .map(([h,w,d,a])=>[h+y,w,d,a]),uv(27,1005,163,1057),3);
    mould(cut,[x+s*.525,z+c*.525,0],[[3.925,.006],[3.97,.049],[4.04,.087],
      [4.075,.081],[4.096,.133],[4.143,.136],[4.19,.152],[4.265,.175]]
      .map(([h,w])=>[h+y,w,w,.89]),band,4,.72);
  }
}

// Paired west doorposts descend to ground level outside the projecting
// plinth. The inner pair stands on the deck, beneath the same raised lintel.
function royalPost(cut,stone,side,z,base,height,block){
  const x=side*inner,dir=-side;
  const stem=uv(33,1020,244,1051),flute=uv(114,326,196,563);
  const scale=height/5.01;
  const part=(offset,rows,rect=stem,roundness=.093)=>{
    mould(stone,[x+dir*offset,z,0],rows.map(([h,w,d=w,l=1])=>[base+h*scale,w,d,l]),rect,5,roundness,true);
  };
  block(x,z,.89,.88);
  block(x+dir*.68,z,.63,.48);
  part(-.115,[[0,.397,.43,.74],[.064,.397,.43],[.084,.358,.4],[.49,.358,.4],
    [.53,.375,.415],[.562,.375,.415,.8],[.59,.348,.39],[1.51,.348,.39],
    [1.55,.37,.4],[1.594,.37,.4,.74],[1.627,.34,.385],[2.58,.34,.385],
    [2.61,.381,.416],[2.667,.381,.416,.89],[2.706,.349,.384],
    [3.81,.349,.384],[3.845,.406,.448,.82],[3.96,.406,.448],[4,.39,.418],
    [4.25,.39,.418],[4.31,.459,.471],[4.63,.459,.471,.65]]);
  // Small shrine pedestal, recessed neck and flaring, ribbed lotus capital.
  part(.267,[[0,.309,.383,.72],[.109,.309,.383],[.131,.263,.327],[.214,.265,.323],
    [.245,.298,.36],[.312,.298,.36,.86],[.344,.251,.287],[.441,.24,.278],
    [.497,.278,.305],[.548,.308,.338],[.586,.308,.338],[.612,.269,.297,.77],
    [.672,.296,.33],[.737,.296,.33],[.776,.232,.262,.83],[2.64,.232,.262],
    [2.75,.345,.373],[2.827,.345,.373],[2.86,.376,.4],[2.964,.376,.4],
    [3.013,.317,.352,.71],[3.05,.365,.397],[3.12,.398,.429],[3.26,.398,.429],
    [3.29,.32,.357,.7],[3.365,.281,.311],[3.435,.273,.303],[3.50,.301,.335],
    [3.566,.37,.39],[3.614,.406,.43],[3.74,.437,.452],[3.773,.465,.485],
    [3.81,.438,.452,.75],[3.89,.472,.498],[3.93,.428,.481,.75],[4.033,.428,.481],
    [4.06,.535,.543],[4.23,.535,.543,.83],[4.27,.579,.57],[4.38,.579,.57]],flute);
  for(const s of sides){
    for(const [dx,r,rect] of [[-.165,.383,uv(1189,662,1265,824)],[.146,.285,uv(40,1009,113,1059)]]){
      mould(stone,[x+dx*dir,z+s*r,0],[[.069,.157,.04],[.131,.165,.058],[.171,.152,.048],
        [1.48,.152,.048],[1.53,.178,.074],[1.59,.178,.074],[1.66,.152,.06],
        [2.57,.152,.06],[2.63,.164,.067],[2.69,.164,.067],[2.73,.141,.046],
        [3.522,.141,.046],[3.61,.192,.082],[3.868,.19,.082]]
        .map(([h,w,d])=>[base+h*scale,w,d,.96]),rect,3,.11,true);
    }
  }
  // Standing donor in anjali, hands, high headdress and yajna-pedestal.
  const figure=(offset,h,unit,centre,rows)=>carving(cut,x+offset*dir,z,base+h*scale,dir,unit*scale,centre,rows);
  // Seated yali bracket. Its jaw projects beyond the shaft over the aisle.
  figure(.214,4.25,.00446,207,[[217,190,300,40],[199,175,299,51],[169,148,282,58],
    [151,125,291,54],[137,111,310,61],[124,110,359,64],[108,120,381,56],
    [97,122,384,55],[75,134,389,46],[54,156,391,39],[47,200,363,37],
    [31,281,350,28],[25,299,328,4]]);
  part(.085,[[4.845,.593,.486,.72],[4.911,.716,.533],[5.015,.792,.556]],uv(7,1008,200,1046));
}

// Use the vimana's dressed granite at a fixed metres-per-tile scale. The
// orientation of the cut determines the projection, including tread returns.
function dressedStone(T,hall,granite){
  const material=stonePhoto(T,granite,2.97,.009,granite,.31);
  material.bumpScale=.0024;
  const stone=batch(T,hall,material);
  function grid(nx,ny,sample){
    stone.grid(nx,ny,(u,v)=>{
      const [x,y,z,,,ao=1]=sample(u,v);
      const foot=Math.min(1,Math.max(0,(y-.36)/.53));
      const weather=.78+.18*foot+.04*sin(x*1.73+z*.93)*sin(3.2*y+z);
      return [x,y,z,(x+.817*z)*1.17,(y+.68*z-.38*x)*1.17,ao*weather];
    });
  }
  return {grid,finish:stone.finish};
}

// The stone basement returns at the shoulders of the projecting west bay.
// Leave the centre of each stair open through the mouldings and collision rim.
function platform(cut,box,block){
  const z=pavilionZ;
  const courses=[[.355,.01,.64],[.42,.03,.87],[.46,.07,.93],[.48,.13,.67],
    [.61,.13,.87],[.65,.15,.84],[.68,.15,.58],[.704,.186,.61],
    [1.025,.186,.93],[1.05,.155,.74],[1.09,.108,.92],[1.15,.065,1],
    [1.22,.065,.83],[1.235,.13,.59],[1.29,.13,.66],[1.305,.043,.94],
    [1.355,.014,1],[1.407,0,.92],[1.429,.042,.72],[deck,.042,1]];
  function edge(x,d,angle,length){
    const s=sin(angle),c=cos(angle),n=Math.ceil(length/1.65);
    for(let k=0;k<n;k++){
      cut.grid(3,courses.length-1,(u,v)=>{
        const [y,inset,ao]=courses[Math.round(v*(courses.length-1))];
        const du=(u+k)*length/n-length/2;
        const shade=(u===0||u===1) ? .76 : 1;
        return [x+c*du-s*inset,y,z+d-s*du-c*inset,0,0,ao*shade];
      });
    }
    // Split the curb only at the actual flights. Walkers can skirt the bull.
    block(x,z+d,Math.abs(c)*length+.055,Math.abs(s)*length+.055);
  }
  const end=stairWidth/2;
  for(const s of [-1,1]){
    edge(s*(halfWidth+end)/2,halfLength,0,halfWidth-end);
    edge(s*(halfWidth+2.74)/2,-halfLength,PI,halfWidth-2.74);
    for(const t of [-1,1])edge(s*halfWidth,t*(halfLength+end)/2,s*PI/2,halfLength-end);
    edge(s*2.74,-(halfLength+porchEnd)/2,s*PI/2,porchEnd-halfLength);
  }
  edge(0,-porchEnd,PI,5.48);
  for(const [w,l,d] of [[halfWidth*2,halfLength*2,0],[5.48,porchEnd-halfLength,-(porchEnd+halfLength)/2]]){
    box(0,.87,d,w-.39,1.04,l-.39,shade);
    const n=Math.ceil(w/1.7),m=Math.ceil(l/1.8);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=(i+.5-n/2)*w/n,z0=z+d+(j+.5-m/2)*l/m,hw=w/n/2,hl=l/m/2;
      mould(cut,[x,z0,0],[[deck-.122,hw,hl,.58],[deck-.019,hw,hl,.77],
        [deck-.004,hw-.006,hl-.006,.93],[deck,hw-.019,hl-.019,1.06],
        [deck,0,0,1]],fascia,4,.008);
    }
  }
}

// All seven worn lips, the raked cheeks and the rolled ends are solid profiles.
function flights(stone,block){
  for(const [x,d,a] of [[0,halfLength,0],[halfWidth,0,PI/2],[-halfWidth,0,-PI/2]]){
    const s=sin(a),c=cos(a);
    const point=(u,y,v,ao)=>[x+c*u+s*v,y,pavilionZ+d-s*u+c*v,0,0,ao];
    for(let i=0;i<steps;i++){
      const nose=(steps-i)*run,h=.36+(i+1)*rise;
      // Rolled arris with a small concave return beneath the tread.
      const profile=[[-rise-.002,-.006,.54],[-.14,-.006,.83],[-.041,-.006,1],
        [-.032,.004,.94],[-.021,.01,1],[-.009,.006,1.08],[-.002,-.006,1.13],
        [0,-.027,1.04],[0,-.16,1],[0,-run-.012,.68]];
      stone.grid(36,profile.length-1,(u,v)=>{
        const [dy,dz,ao]=profile[Math.round(v*(profile.length-1))];
        const wear=sin(PI*u)**2*(.008+.002*sin(37*u+i));
        return point((u-.5)*(stairWidth+.028),h+dy-wear,nose+dz,
          ao*(.71+.29*Math.min(1,u*10,(1-u)*10)));
      });
    }
    // A single raked cheek on either side, terminating in a rolled stone end.
    for(const side of sides){
      const centre=side*(stairWidth/2+.159),toe=approach-.134;
      block(x+c*centre+s*approach/2,pavilionZ+d-s*centre+c*approach/2,abs(c)*.318+abs(s)*approach,abs(s)*.318+abs(c)*approach);
      stone.grid(16,26,(u,v)=>{
        const q=toe*(1-v),f=Math.min(1,Math.max(0,(q-.11)/(toe-.31)));
        const h=deck+.175-(deck-.695)*f*f*(3-2*f);
        const [width,y,ao]=[[.166,.36,.57],[.166,.435,.88],[.144,.47,.8],
          [.144,h-.082,.94],[.156,h-.051,.94],[.156,h-.029,1],
          [.146,h-.008,1.1],[.122,h,1],[0,h,.98]][8-Math.round(abs(u-.5)*16)];
        return point(centre+Math.sign(u-.5)*width,y,q,ao);
      });
      // Close both sides of the rail with a rounded, bevelled drum.
      const profile=[[-.188,0],[-.188,.164],[-.183,.205],[-.161,.235],[-.13,.248],
        [.13,.248],[.161,.235],[.183,.205],[.188,.164],[.188,0]];
      stone.grid(30,profile.length-1,(u,v)=>{
        const [offset,r]=profile[Math.round(v*(profile.length-1))],angle=2*PI*u;
        return point(centre+offset,.626+r*cos(angle),toe+r*sin(angle),.9+.12*cos(angle));
      });
    }
  }
}

function canopy(T,parent,cut,box){
  const z=pavilionZ;
  const high=deck+5.01,low=deck+4.36;
  // The middle spine steps out beyond both side aisles. The two end
  // corbels on the west pass the leading edge of the stone basement.
  const spans=[[-aisle,-inner,low],[-inner,inner,high],[inner,aisle,low]];
  const mural=new T.TextureLoader().load(new URL('./textures/nandi-lotus.jpg',import.meta.url).href);
  mural.colorSpace=T.SRGBColorSpace;
  mural.anisotropy=8;
  const paint=new T.MeshStandardMaterial({map:mural,roughness:.98});
  const ceiling=new T.PlaneGeometry(1,1);
  for(const [a,b,h] of spans){
    const top=h===high,left=top?-2.89:a-(a===-aisle?.6:0),right=top?2.89:b+(b===aisle?.6:0);
    const d0=top?-7.035:-5.29,d1=top?5.659:5.29;
    const w=(right-left)/2,l=(d1-d0)/2,x=(right+left)/2,d=(d0+d1)/2;
    // Sloping outer lip, narrow shadow lines and weathered parapet.
    const profile=top?
      [[0,.16,.78],[.106,.16,.92],[.136,.102,.84],[.186,.102,.72],[.239,.04,.96],
        [.269,.034,1],[.322,.025,.89],[.362,.097,.64],[.656,.097,.95],
        [.791,.164,.94],[.809,.18,1],[.81,w,.95]]:
      [[0,.164,.77],[.117,.164,1],[.155,.139,.67],[.205,.069,1],[.287,.066,.94],
        [.426,.041,1],[.478,0,.97],[.546,0,.94],[.552,.067,.98],[.554,w,.95]];
    mould(cut,[x,z+d,0],profile.map(([y,r,ao],i)=>[h+y,w-r,i===profile.length-1?0:l-r,ao]),fascia,12,.007,true);
    box(x,h+.025,d,2*w-.315,.052,2*l-.315,shade);
    const bays=top?[-6.24,-4.68,-1.56,1.56,4.68]:[-4.68,-1.56,1.56,4.68];
    for(let i=0;i<bays.length;i++){
      const dz=bays[i],length=bays[i+1]-dz;
      box((a+b)/2,h-.097,dz,b-a+.31,.206,.318,shade);
      if(!length)continue;
      const panel=new T.Mesh(ceiling,paint);
      panel.rotation.x=PI/2;
      panel.scale.set(b-a-.27,length-.28,1);
      panel.position.set((a+b)/2,h-.021,z+dz+length/2);
      parent.add(panel);
    }
    for(const X of [a,b])box(X,h-.087,d,.348,.182,l*2-.264,shade);
    // Coursed coping on top of the central nave.
    if(top)for(const s of sides){
      for(let i=0;i<6;i++)box(s*2.666,h+.847,d+(i-2.5)*l/3,.317,.158,l/3-.011,sand);
      box(s*2.666,h+.808,d,.359,.049,2*l,rim);
    }
  }
  const sign=document.createElement('canvas');
  sign.width=768;sign.height=176;
  const ctx=sign.getContext('2d');
  ctx.fillStyle='#efe2c9';ctx.fillRect(0,0,768,176);
  ctx.strokeStyle='#66412d';ctx.lineWidth=12;ctx.strokeRect(0,0,768,176);
  ctx.fillStyle='#8a2d22';ctx.font='bold 115px "Nirmala UI", sans-serif';ctx.textAlign='center';
  ctx.fillText('சிவ சிவ',384,123,725);
  const label=new T.CanvasTexture(sign);
  label.colorSpace=T.SRGBColorSpace;
  const board=new T.Mesh(new T.PlaneGeometry(2.21,.51),new T.MeshStandardMaterial({map:label}));
  board.position.set(0,high-.54,z+5.46);
  parent.add(board);
  box(0,high-.54,5.41,2.24,.54,.082,shade);
  for(const s of [-1,1])box(s*.76,high-.18,5.41,.024,.36,.024,shade);
}

// The kodi maram stands on the Nandi-sanctum axis. Model the blackened
// foot, embossed chest, copper sleeves and three bell-bearing crossarms.
function kodiMaram(T,parent,map,put,block,cut){
  const z=mastZ;
  block(0,z,1.86,1.86);
  mould(cut,[0,z,0],[[.36,.941,.68],[.43,.921,1],[.539,.852,.88],
    [.553,.777,.65],[.64,.777,.98],[.692,.847,.9],[.78,.847,.86],
    [.812,.751,.61],[1.176,.751,.96],[1.19,.84,.81],[1.302,.84,.98],
    [1.326,.898,.77],[1.442,.898,1],[1.461,.79,.95],[1.47,.48,.84],
    [1.619,.48,1],[1.637,0,1]].map(([h,w,a])=>[h,w,w,a]),uv(1086,269,1214,590),6,.045,true);
  const metal=new T.MeshStandardMaterial({map,color:0xe29146,roughness:.38,metalness:.51,side:T.DoubleSide});
  metal.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 age=texture2D(map,vMapUv).rgb;
      diffuseColor.rgb *= (.64+age.g*1.8);
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.116,.1,.065),smoothstep(.13,.36,age.g)*.52);
    `);
  };
  const bronze=batch(T,parent,metal);
  // The shaft and the square base use separate sections of the same atlas.
  const dark=uv(1093,935,1184,1086);
  const turn=(rows,tex=dark,round=1,x=0,d=0)=>{
    mould(bronze,[x,z+d,0],rows.map(([y,r,a=1])=>[y,r,r,a]),tex,round===1?8:4,round,true);
  };
  turn([[1.632,.385],[1.67,.389],[1.707,.362],[1.72,.342],[1.789,.31],[1.838,.245],
    [1.864,.233],[1.899,.197],[1.969,.245],[2.002,.25],[2.086,.221],[2.132,.16],
    [2.199,.16],[2.237,.207],[2.266,.239],[2.282,.286],[2.306,.286]]);
  for(let i=0;i<8;i++){
    const a=i*PI/4,dx=.205*sin(a),dz=.205*cos(a);
    turn([[1.83,.047],[1.906,.069],[1.967,.057],[2.002,.036],[2.057,.058],
      [2.089,.042],[2.102,.011]],dark,.81,dx,dz);
  }
  turn([[2.304,.29],[2.329,.318],[2.38,.318],[2.39,.266],[2.832,.266],
    [2.853,.318],[2.908,.318],[2.931,.284],[3.066,.232],[3.108,.163],[3.132,.152]],
    dark,.086);
  for(let i=0;i<4;i++){
    const a=i*PI/2,s=sin(a),c=cos(a);
    bronze.grid(18,18,(u,v)=>{
      const p=(u-.5)*.43,r=Math.hypot(u-.5,v-.5);
      const depth=.266+.028*Math.exp(-((r-.438)**2)*1950)+.055*Math.max(0,1-7*r*r);
      return [c*p+s*depth,2.405+.412*v,z-s*p+c*depth,(1085+95*u)/1280,(997-58*v)/1280,.92];
    });
    for(const t of sides)turn([[2.365,.043],[2.434,.058],[2.471,.034],
      [2.753,.034],[2.785,.054],[2.843,.054]],dark,1,t*.245,.24);
  }
  const start=3.105;
  for(let i=0;i<11;i++){
    const h=start+i*.434,r=.154-i*.0032;
    turn([[h,r],[h+.434,r-.0032]],dark);
    turn([[h-.036,r],[h-.025,r+.029],[h-.01,r+.042],[h+.021,r+.042],
      [h+.033,r+.024],[h+.052,r]],dark);
  }
  const neck=start+11*.434;
  turn([[neck-.05,.132],[neck,.162],[neck+.038,.25],[neck+.086,.253],
    [neck+.166,.215],[neck+.234,.158],[neck+.283,.123],[neck+.335,.112],
    [neck+.364,.139],[neck+.389,.107],[neck+.47,.094],[neck+.484,.095],
    [neck+1.746,.092],[neck+1.77,.096],[neck+1.783,.063],[neck+1.805,.058],[neck+1.846,.019],[neck+1.86,0]]);
  for(const s of sides){
    for(const t of sides){
      put('round',s*.176,neck+.089,z+t*.156,.102,.148,.095,'#b27845','metal');
      put('pot',s*.214,neck+.008,z+t*.203,.097,.17,.097,'#82512a','metal');
    }
  }
  // Profile from the side elevation. The long ends point towards the
  // vimana (-Z), and there is a much shorter return behind each collar.
  const reach=1.59,back=.37,pitch=.498,first=neck+.49;
  for(let i=0;i<3;i++){
    const y=first+i*pitch;
    // Forged edge, recessed web and raised shoulders at both through-rods.
    const stations=[[-back,.064],[-back+.024,.078],[-.17,.085],[0,.126],[.152,.088],
      [.45,.073],[.546,.094],[.71,.092],[.816,.079],[1.044,.074],
      [1.127,.093],[1.275,.094],[1.348,.076],[reach-.023,.075],[reach,.061]];
    const section=[[-.8,-.035],[-1,-.022],[-1,-.012],[-.82,-.008],[-.82,.011],
      [-1,.016],[-1,.028],[-.81,.036],[.81,.036],[1,.028],[1,.016],
      [.82,.011],[.82,-.008],[1,-.012],[1,-.022],[.8,-.035],[-.8,-.035]];
    bronze.grid(section.length-1,stations.length-1,(u,v)=>{
      const [q,w]=stations[Math.round(v*(stations.length-1))];
      const [dx,dy]=section[Math.round(u*(section.length-1))];
      return [dx*w,y+dy,z-q,.853+u*.07,.734+v*.09,dy<0?.64:1];
    });
    turn([[y-.075,.097],[y-.054,.131],[y-.037,.142],[y+.042,.142],[y+.054,.119],
      [y+.063,.104],[y+.083,.097]]);
    // The photograph shows a stack of hanging bells at each tip.
    for(const end of [-reach+.071,back-.06]){
      turn([[y-.122,.018],[y-.112,.038],[y-.086,.026],[y-.069,.034],
        [y-.052,.056],[y-.026,.048],[y+.034,.044],[y+.052,.026],[y+.086,0]],dark,1,0,end);
      turn([[y-.303,.018],[y-.295,.025],[y-.266,.021],[y-.255,.013],[y-.249,.057],
        [y-.255,.073],[y-.244,.081],[y-.232,.076],[y-.228,.064],[y-.191,.047],
        [y-.158,.043],[y-.149,.032],[y-.143,.014],[y-.103,.014]],dark,1,0,end);
    }
  }
  for(const d of [-1.196,-.621]){
    turn([[first-.06,.017],[first+2*pitch+.047,.017],[first+2*pitch+.062,.037],
      [first+2*pitch+.097,.022],[first+2*pitch+.13,0]],dark,1,0,d);
  }

  // Paired scrolls sweep from the throat to the bottom beam. Sweep each
  // path in its normal plane, so the round stock follows the curling tips.
  function scroll(path,radius){
    const curve=new T.CatmullRomCurve3(path.map(([q,h])=>new T.Vector3(0,first+h,z-q)));
    bronze.grid(8,path.length*4,(u,v)=>{
      const p=curve.getPoint(v),t=curve.getTangent(v),a=u*2*PI;
      const r=radius*(.59+.41*sin(PI*v)**.6);
      return [r*cos(a),p.y-r*sin(a)*t.z,p.z+r*sin(a)*t.y,.864+.043*u,.739+.084*v,.95];
    });
  }
  scroll([[.09,-.98],[.17,-.88],[.58,-.719],[.84,-.532],[.94,-.245],
    [1.022,-.116],[1.16,-.04],[1.306,-.076],[1.405,-.232]],.027);
  scroll([[.941,-.244],[.845,-.089],[.641,-.051],[.44,-.132],[.421,-.247],
    [.463,-.259],[.487,-.217]],.021);
  scroll([[.457,-.754],[.643,-.688],[.725,-.558],[.702,-.409],
    [.591,-.355],[.53,-.401],[.564,-.451]],.018);
  for(const s of sides){
    scroll([[.154*s,-.454],[.194*s,-.315],[.327*s,-.252],[.37*s,-.092],
      [.298*s,-.045],[.221*s,-.152],[.189*s,-.107]],.023);
    for(const q of [.16,.23,.3]){
      turn([[first-.233,.006],[first-.182,.027],[first-.148,.052],
        [first-.125,.041],[first-.052,.023],[first-.03,0]],dark,1,0,s*q);
    }
  }
  // Turned drops below the two small hooks.
  for(const [d,h] of [[-1.332,-.075],[-1.176,-.063],[-.421,-.218]]){
    turn([[first+h-.239,0],[first+h-.183,.026],[first+h-.092,.012],
      [first+h-.066,.044],[first+h-.053,.046],[first+h-.024,.022],[first+h+.018,.01]],dark,1,0,d);
  }
  bronze.finish();
}

export function buildMandapam(T,root,{put,block,materials}){
  const z=pavilionZ;
  const box=(x,y,d,w,h,l,col=sand,angle=0)=>put('box',x,y,z+d,w,h,l,col,'granite',angle);
  const hall=new T.Group();
  hall.name='Nandi mandapam - stonework and kodi maram';
  root.add(hall);
  const map=new T.TextureLoader().load(new URL('./textures/nandi-carvings.jpg',import.meta.url).href);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=8;
  const cut=batch(T,hall,stonePhoto(T,map,3.2,.017,materials.granite.map));
  const granite=dressedStone(T,hall,materials.granite.map);
  portraitSet(T,hall,materials.granite.map);
  platform(granite,box,block);
  flights(granite,block);
  for(const side of sides){
    for(const d of [-3,-1,1,3]){
      aislePost(cut,granite,side*aisle,z+d*bay,deck,block,side+(d+3)/2);
      if(abs(d)===3)royalPost(cut,granite,side,z+d*bay,deck,5.01,block);
      else aislePost(cut,granite,side*inner,z+d*bay,deck,block,1);
    }
    royalPost(cut,granite,side,z-4*bay,.36,5.01+deck-.36,block);
  }
  for(const s of sides)box(s*inner,deck+4.685,0,.42,.65,10.09,sand);
  canopy(T,hall,cut,box);
  kodiMaram(T,hall,map,put,block,cut);
  granite.finish();
  cut.finish();

  return box;
}
