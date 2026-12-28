import {batch,stonePhoto,crop,mould} from './temple-stone.js';

// Source rectangles use Nicholas.iyadurai's side elevation at 40% scale.
// Keep the masonry courses horizontal. Map the engraved stones individually
// so that holes, rounded bands and the returns of pillars have real depth.
// Keep both the structural piers and their carved outer skins clear of
// the entrance sculptures. The rear pair used to run through the figures.
export const porchPosts=[3.998,5.25];
export function hallExterior(T,g,A,kit,stairs){
  const {PI,sin,cos,abs,max,min,exp}=Math;
  const mineral=kit.materials.trim.map;
  const photo=A.photo('mandapa-wall',0xffffff,0).map;
  const wall=batch(T,g,stonePhoto(T,photo,2.68,.014,mineral));
  const trim=batch(T,g,stonePhoto(T,photo,2.31,.006,mineral));
  const stone=crop(1160,770.4);
  const shaft=stone(588,159,625,359),joint=stone(264,128,376,347);
  const rim=stone(467,67,734,109),carved=stone(316,362,530,396);
  const mix=(x,y,t)=>x+t*(y-x);
  const bell=(x,r)=>exp(-((x/r)**2));
  const rects=[stone(211,121,368,360),stone(486,120,579,360),
    stone(637,121,732,360),stone(851,120,996,360),stone(1053,124,1138,357)];

  // Positive u runs to the viewer's right on all three elevations.
  function elevation(x,z,a){
    const s=sin(a),c=cos(a);
    function point(u,y,d,S,V,l){
      return [x+c*u+s*d,y,z+c*d-s*u,S,V,l];
    }
    function strip(start,end,rows,uv,mesh=wall,n=6){
      const [l,t,r,b]=uv;
      mesh.grid(n,rows.length-1,(u,v)=>{
        const [y,d,h]=rows[Math.round(v*(rows.length-1))];
        return point(mix(start,end,u),y,d,mix(l,r,u),mix(b,t,v),h);
      });
    }
    function pier(u,d,rows,uv=shaft){
      mould(trim,[x+c*u+s*d,z+c*d-s*u,a],rows,uv,3,.042);
    }
    function block(u,y,d,w,h,depth,uv=shaft,shade=1){
      const bevel=min(.025,h*.17,w*.14,depth*.14),r=w*.5,q=depth*.5;
      pier(u,d,[[y,0,0,.48*shade],[y,r-bevel,q-bevel,.65*shade],
        [y+bevel,r,q,.85*shade],[y+h-bevel,r,q,shade],
        [y+h,r-bevel,q-bevel,1.08*shade],[y+h,0,0,.91*shade]],uv);
    }
    // A grid of open squares set well behind a rebated jamb. Each grille
    // casts onto a dark reveal, independent of the wall's source texture.
    function window(u,y,w,h,rows){
      block(u,y-.04,.035,w+.12,h+.08,.086,shaft,.041);
      const pitch=w/4,dy=h/rows;
      for(let i=0;i<=4;i++)block(u-w/2+pitch*i,y,.108,.072,h,.068,shaft,.716);
      for(let i=0;i<=rows;i++)block(u,y+dy*i-.032,.105,w,.064,.083,shaft,.731);
      for(const dir of [-1,1]){
        block(u+dir*(w/2+.063),y-.093,.154,.14,h+.183,.233,shaft);
        block(u,y+(dir>0?h:-.142),.141,w+.441,.147,.276,rim);
      }
      block(u,y+h+.139,.119,w+.514,.088,.185,joint);
    }
    // A continuous rolled base below a row of individually projecting
    // animal heads. The inscription band lies below the roll.
    function plinth(lo,hi,d=0){
      const n=Math.ceil((hi-lo)/2.71);
      for(let j=0;j<n;j++){
        const a=mix(lo,hi,j/n),b=mix(lo,hi,(j+1)/n);
        const band=(rows,uv)=>strip(a,b,rows.map(([y,r,l])=>[y,r+d,l]),uv);
        band([[.034,.343,.624],[.204,.351,.891],[.279,.295,1.036],[.875,.265,.84],
          [.963,.319,.716],[1.007,.377,.943]],stone(642+183*(j%2),525,823+183*(j%2),574));
        band([[.991,.37,.732],[1.076,.387,1.06],[1.16,.347,1.1],[1.209,.236,.914],
          [1.324,.238,.702],[1.367,.293,.934],[1.423,.312,.89]],stone(353,476,609,516));
        band([[1.412,.284,.844],[1.472,.237,1],[1.969,.24,.933],[2.011,.272,.676]],
          stone(74+j%3*279,435,341+j%3*279,471));
        const turn=Array.from({length:11},(_,i)=>[2.303-.312*cos(i*PI/10),
          .244+.226*sin(i*PI/10),.938-.295*cos(i*PI/10)]);
        band(turn,stone(j%2?896:53,398,j%2?1145:302,432));
        band([[2.594,.237,.641],[2.661,.343,.803],[2.729,.345,1.111],[2.765,.208,.793],
          [3.201,.168,.912],[3.278,.312,1.06],[3.323,.046,1.08]],carved);
      }
      const count=Math.round((hi-lo)/.544);
      const heads=[[0,50],[52,97],[98,141],[143,185],[188,231],[234,281],[332,378],[382,426],
        [429,473],[522,565],[571,616],[672,714],[721,768],[941,989],[994,1032]];
      for(let k=0;k<count;k++){
        const [l,r]=heads[k%heads.length];
        wall.grid(12,9,(p,v)=>{
          const u=p*2-1;
          const cheek=bell(abs(u)-.48,.33)*bell(v-.53,.321);
          const muzzle=bell(u,.414)*bell(v-.391,.252);
          const brow=bell(u,.731)*bell(v-.782,.163);
          const depth=.156+sin(PI*p)*sin(PI*v)*(.133+.119*cheek+.218*muzzle+.176*brow);
          return point(mix(lo,hi,(k+p)/count),2.721+v*.548,d+depth,
            mix(l,r,p)/1160,(397-35*v)/770.4,.789+.253*v);
        });
      }
    }
    // Deep outer pilasters with a faceted corbel and a stepped bearing.
    function pilaster(u,top,wide=false){
      const w=wide?.344:.275;
      const rows=[[3.25,1,.86],[3.404,1,.947],[3.452,.887,1.064],[3.508,.817,.797],
        [top-.847,.814,.983],[top-.791,.95,.704],[top-.73,.96,.974],[top-.654,.878,.944],
        [top-.567,1.269,.723],[top-.21,1.873,1.018],[top-.132,1.876,.866],[top,1.893,.617]];
      mould(trim,[x+c*u+s*.251,z+c*.251-s*u,a],
        rows.map(([y,r,l])=>[y,w*r,.205*r,l]),shaft,3,.042,true);
      if(wide){
        block(u,3.486,.451,.555,.218,.136,rim);
        block(u,top-.992,.481,.616,.16,.19,carved);
        for(const j of [-1,1])block(u+j*.171,3.748,.426,.058,top-4.773,.107,joint);
      }
    }
    function bay(lo,hi,top,index){
      const u=(lo+hi)*.5,w=hi-lo;
      const open=index%3!==1;
      const y=4.297,h=index%2?1.144:1.43,r=.346;
      const tex=rects[index%rects.length];
      function fill(a,b,low,high,uv){
        const [l,t,right,bottom]=uv;
        const dy=top-3.257;
        strip(a,b,[[low,.203,.923],[high,.203,.932]],
          [l,mix(bottom,t,(high-3.257)/dy),right,mix(bottom,t,(low-3.257)/dy)]);
      }
      if(open){
        fill(lo,u-r,3.257,top,tex);
        fill(u+r,hi,3.257,top,rects[(index+2)%5]);
        fill(u-r,u+r,3.257,y,tex);
        fill(u-r,u+r,y+h,top,tex);
        window(u,y,r*2,h,index%2?6:8);
      }else fill(lo,hi,3.257,top,tex);
      // Worn metal/stone bosses embedded in the lower ashlar.
      for(const j of [-1,1])for(let k=0;k<2;k++){
        const centre=u+j*w*.294;
        trim.grid(8,4,(p,q)=>point(centre+.047*q*cos(2*PI*p),3.737+k*.447+.047*q*sin(2*PI*p),
          .201+.086*(1-q*q),.41+.021*p,.44+.01*q,.82));
      }
    }
    function fascia(lo,hi,y){
      const count=Math.ceil((hi-lo)/1.42);
      for(let k=0;k<count;k++){
        const a=mix(lo,hi,k/count),b=mix(lo,hi,(k+1)/count);
        strip(a,b,[[y-.14,.198,.47],[y-.107,.516,.562],[y-.035,.535,.878],[y+.113,.537,.973],
          [y+.202,.601,.692],[y+.269,.611,.972],[y+.313,.571,1.027],[y+.401,.637,.624],
          [y+.495,.68,.889],[y+.663,.618,1.064],[y+.712,.583,1.073],[y+.83,.346,1.04],
          [y+1.09,.328,.94],[y+1.09,-.049,.976]],stone(221+152*(k%5),45,365+152*(k%5),116));
      }
    }
    return {block,strip,bay,plinth,pilaster,fascia,pier,point};
  }
  // Dress the visible treads, curved copings and rolled ends in the
  // same stone as the hall. Collision still follows the existing slope.
  for(const [x,z,nx,nz,width,len,base,count] of stairs){
    const rise=(2.88-base)/count,run=len/count;
    const local=(u,y,v,l,t,shade=1)=>[x+nz*u+nx*v,y,z-nx*u+nz*v,l,t,shade];
    for(let j=0;j<count;j++){
      const y=2.892-j*rise,d=run*(j+1)+.012;
      const row=[[y-rise-.018,d,.646],[y-.038,d,.84],[y-.017,d+.008,.954],
        [y,d-.013,1.076],[y,d-run-.021,.956]];
      trim.grid(12,4,(u,v)=>{
        const [h,p,light]=row[Math.round(v*4)];
        return local(width*(u-.5),h,p,.191+.76*u,.569+.035*v+.005*(j%2),light);
      });
    }
    for(const s of [-1,1]){
      const u=s*(width*.5+.224);
      const end=len-.301,h=base+.49;
      const path=[[0,3.381],[.66,3.375],[len-1,base+.91],
        [len-.873,base+.783],[len-.745,base+.654],[len-.60,base+.59],[end,h]];
      for(const dir of [-1,1]){
        trim.grid(14,path.length-1,(a,b)=>{
          const [d,y]=path[Math.round(b*(path.length-1))];
          return local(u+.239*dir,mix(base,y,a),d,.737+d*.019,.157+(y-base)*a*.086,.956);
        });
      }
      trim.grid(12,path.length-1,(a,b)=>{
        const [d,y]=path[Math.round(b*(path.length-1))],p=2*a-1;
        return local(u+p*.271,y+.103-.171*abs(p)**5,d,.267+.043*a,.158+.042*d);
      });
      trim.grid(28,8,(a,b)=>{
        const p=2*a*PI,t=2*b-1,r=.324-.049*abs(t)**5;
        return local(u+.308*t,h+r*sin(p),end+r*cos(p),.727+.129*a,.32+.111*b);
      });
      for(const dir of [-1,1]){
        trim.grid(28,14,(a,b)=>{
          const p=2*PI*a,r=.296*b;
          const relief=.038*cos(b*PI*5)+.054*exp(-((b-.52)**2)*21)*cos(p*8);
          return local(u+dir*(.326+relief),h+r*sin(p),end+r*cos(p),
            .795+.052*b*cos(p),.289+.068*b*sin(p));
        });
      }
    }
  }
  // The long halls meet at a change in roof height. Stop the western
  // end against the return of the vimana, clear of the side stairs.
  for(const sign of [-1,1]){
    const side=elevation(sign*7.01,0,sign*PI/2);
    const z0=37.197,z1=29.14,z2=12.946;
    side.plinth(...(sign<0?[-z0,-z2]:[z2,z0]));
    for(const [start,end,n,y] of [[z0,z1,3,8.3],[z1,z2,6,7.63]]){
      const lo=sign>0?end:-start,hi=sign>0?start:-end;
      for(let i=0;i<n;i++){
        const a=mix(lo,hi,i/n),b=mix(lo,hi,(i+1)/n);
        side.bay(a,b,y,Math.abs((a+b)*.5)<15?1:i+(start===z0?3:0));
        if(sign*a!==z1||start===z0)side.pilaster(a,y,i===0||i===n-1);
        kit.block(7.231*sign,-sign*a,.535,.586);
      }
      if(sign*hi!==z1||start===z0)side.pilaster(hi,y,true);
      side.fascia(lo,hi,y);
    }
    // End bay and the two low parapets visible over the entrance porch.
    const east=elevation(0,-12.93,0);
    const centre=sign*5.542;
    east.block(centre,8.579,.028,3.811,.389,.813,rim);
    east.block(centre,8.921,-.124,3.705,1.248,.675,stone(222,121,367,337));
    east.block(centre,10.14,-.119,3.756,.156,.756,rim);
    east.pilaster(sign*6.978,7.63,true);
    east.pilaster(sign*5.77,7.63);
    east.fascia(centre-1.72,centre+1.72,7.63);
    side.block(15.6*sign,8.68,-.048,5.412,1.492,.586,rects[4]);
    side.block(15.6*sign,10.144,-.048,5.458,.153,.612,rim);
    // Short return of the two parapet wings over the enclosed hall.
    const rear=elevation(0,-18.264,PI);
    rear.block(centre,8.693,0,3.606,1.473,.443,joint);
    rear.block(centre,10.147,0,3.657,.143,.502,rim);
    const inner=elevation(sign*3.905,0,-sign*PI/2);
    inner.block(-15.624*sign,8.69,0,5.267,1.469,.431,joint);
    inner.block(-15.624*sign,10.14,0,5.282,.154,.502,rim);
    // The existing entry is open on three faces. Profile the tops of the
    // columns without reducing the space around a stair or the central path.
    for(const z of [-7.949,-10.011,-12.51])for(const pos of porchPosts){
      const x=pos*sign;
      const profile=[[2.879,.449],[3.048,.456],[3.11,.377],[3.402,.369],[3.449,.399],
        [3.521,.376],[3.58,.303],[5.643,.301],[5.786,.362],[5.863,.318],
        [5.927,.299],[6.161,.452],[6.207,.432],[6.297,.305],[6.357,.325],
        [6.429,.468],[6.523,.451],[6.588,.477],[6.917,.593],[7.123,.591]];
      mould(trim,[x,z,0],profile.map(([y,r],j)=>[y,r,r,j%3?.931:.764]),shaft,4,.071,true);
    }
    const wing=elevation(5.52*sign,0,sign*PI/2);
    for(const [a,b] of [[7.456,9.74],[12.874,12.984]]){
      const ends=sign>0?[a,b]:[-b,-a];
      wing.plinth(...ends);
    }
  }
  const porch=elevation(0,-7.142,0);
  for(const [a,b] of [[-5.566,-2.561],[2.561,5.566]])porch.plinth(a,b);
  // The stone canopy is a sweep with two shallow shoulders. The upturned
  // lower edge and curved underside are independent of the roof slab.
  function canopy(lo,hi,face,front){
    const count=Math.ceil((hi-lo)/.862);
    const profile=[[6.929,-.258,.51],[6.934,.77,.606],[6.973,1.183,.673],
      [7.034,1.196,.882],[7.127,.999,.932],[7.283,.877,1],[7.542,.718,1.013],
      [7.726,.598,1],[7.812,.412,1],[7.875,.379,.729],[7.941,.439,.932],
      [8.018,.452,1],[8.071,.381,1.047],[8.192,.349,1.02],[8.192,-.21,.933]];
    for(let i=0;i<count;i++){
      const x0=mix(lo,hi,i/count),x1=mix(lo,hi,(i+1)/count);
      trim.grid(7,profile.length-1,(u,v)=>{
        const [y,d,ao]=profile[Math.round(v*(profile.length-1))];
        const p=mix(x0,x1,u),offset=front?.557*min(1,max(0,(3.098-abs(p))*2.02)):0;
        const e=u===0||u===1;
        const u0=.19+i%5*.13;
        const corner=max(0,abs(p)-5.25);
        return face.point(p,y+(e?-.018:0),d+offset+(front?corner*.049:0),u0+.112*u,
          .144-v*.078,ao*(e?.769:1));
      });
    }
  }
  canopy(-5.83,5.83,porch,true);
  for(const s of [-1,1]){
    const wing=elevation(s*5.52,0,s*PI/2);
    canopy(...(s>0?[7.142,12.934]:[-12.934,-7.142]),wing,false);
    // Turn the roll and inscription courses through the corner. The thin
    // exposed edge at either side of a staircase is dressed as a return.
    const edge=[[.318,.335,.68],[.91,.302,.87],[1.052,.409,1.04],[1.224,.276,.84],
      [1.372,.337,.945],[1.462,.315,.724],[1.94,.317,.952],[2.062,.391,.864],
      [2.286,.483,1.036],[2.471,.446,.916],[2.637,.319,.754],
      [2.743,.398,.932],[3.178,.375,1.02],[3.286,.274,1.098],[3.321,.019,1]];
    trim.grid(12,edge.length-1,(u,v)=>{
      const [y,r,light]=edge[Math.round(v*(edge.length-1))];
      const p=u*PI/2;
      return [s*(5.51+r*sin(p)),y,-7.459+(r+.328)*cos(p),.464+.112*u,.476+.18*(1-v),light];
    });
    for(const [x,z,a] of [[s*2.556,-7.142,0],[s*5.52,-9.733,s*PI/2]]){
      trim.grid(5,edge.length-1,(u,v)=>{
        const [y,r,light]=edge[Math.round(v*(edge.length-1))];
        return [x+(r*u-.016)*sin(a),y,z+(r*u-.016)*cos(a),.751+.089*u,.471+.178*(1-v),light];
      });
    }
    // Rolled cap over the side wall and its dressed end.
    const end=elevation(0,-12.928,0);
    end.block(s*7.144,7.632,.269,.909,.586,.924,rim);
    end.block(s*7.168,8.186,.264,.827,.37,.872,carved);
    end.block(s*6.079,6.501,.108,2.099,.184,.433,carved);
    // Deep jamb on the corner bay shown at the edge of the side survey.
    const bay=elevation(7.01*s,0,s*PI/2),centre=s*14.273;
    bay.block(centre,3.318,.246,1.582,.274,.484,carved);
    bay.block(centre,6.68,.294,1.711,.233,.587,rim);
    for(const dir of [-1,1]){
      bay.pier(centre+dir*.596,.386,[[3.56,.197,.178,.886],[3.73,.216,.207,1.06],
        [3.782,.128,.135,.965],[6.185,.114,.117,.793],[6.34,.167,.16,1.043],
        [6.465,.211,.208,.911],[6.693,.23,.23,.631]]);
    }
    wall.grid(26,42,(u,v)=>{
      const p=2*u-1;
      const torso=bell(p,.519)*bell(v-.594,.247);
      const legs=bell(abs(p)-.213,.213)*bell(v-.266,.317);
      const crown=bell(p,.313)*bell(v-.824,.134);
      return bay.point(centre+p*.466,3.557+3.125*v,.28+.361*torso+.196*legs+.279*crown,
        (24+30*u)/1160,(323-133*v)/770.4,.868+.156*sin(PI*v));
    });
    // Mitred corner of the eave.
    const corner=elevation(s*5.52,-7.142,0);
    const bend=[[6.93,.347],[6.969,1.18],[7.047,1.191],[7.143,.944],[7.456,.78],
      [7.74,.565],[7.839,.413],[8.166,.37]];
    trim.grid(12,bend.length-1,(u,v)=>{
      const [y,r]=bend[Math.round(v*(bend.length-1))],a=u*PI/2;
      return corner.point(s*r*sin(a),y,r*cos(a),.423+.139*u,.141-.066*v,.783+.227*v);
    });
  }
  wall.finish();
  trim.finish();
}
