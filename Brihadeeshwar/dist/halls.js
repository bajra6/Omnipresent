import {hallExterior,porchPosts} from './hall-exterior.js';
import {carving} from './carving.js';
import {mason} from './mason.js';

const floor=2.88,terrace=.36;
// Each entry specifies the head of a staircase and its outward normal.
// Both the carved treads and the walkable slope use these measurements.
const stairs=[
  [0,-7.4,0,1,4.42,5.68,terrace,16],
  ...[-1,1].flatMap(s=>[[s*5.52,-11.31,s,0,2.68,5.91,terrace,16],
    [s*7.01,-41.7,s,0,3.08,5.38,0,17]])
];
export function terraceHeight(x,z){
  const inset=Math.min(13.12-Math.abs(x),34-z,z+14.32);
  return Math.max(0,Math.min(terrace,(inset+.58)*terrace/.58));
}
export function templeHeight(x,z){
  const a=Math.abs(x);
  if((z>=-12.95&&z<=-7.39&&a<=5.54)||(z>=-44.21&&z<=-12.9&&a<=7.04)||
     (z>=-68&&z<=-44&&a<=11.6))return floor;
  for(const [cx,cz,nx,nz,w,len,base] of stairs){
    const d=(x-cx)*nx+(z-cz)*nz,side=(x-cx)*nz-(z-cz)*nx;
    if(d>=0&&d<=len&&Math.abs(side)<w/2+.44)return floor-(floor-base)*d/len;
  }
  return terraceHeight(x,z);
}

// Only the open porch and exterior stair flights allow a large height change.
// The carved piers, walls and sanctum still use solid collision boxes.
export function openTempleEdge(x,z){
  if(z>=-12.95)return true;
  return stairs.some(([cx,cz,nx,nz,w,len])=>{
    const d=(x-cx)*nx+(z-cz)*nz;
    return d>=0&&d<=len&&Math.abs((x-cx)*nz-(z-cz)*nx)<=w/2+.44;
  });
}

// Face the two doorways into the cross-passage. Keep the arrows on the
// outer ends of the signs when viewed from either direction.
function exitSigns(T,group){
  const plane=new T.PlaneGeometry(.78,.255);
  for(const side of [-1,1]){
    const label=document.createElement('canvas');
    label.width=512;label.height=168;
    const ctx=label.getContext('2d');
    ctx.fillStyle='#382417';
    ctx.fillRect(0,0,512,168);
    ctx.strokeStyle='#c59958';
    ctx.lineWidth=5;
    ctx.strokeRect(9,9,494,150);
    ctx.fillStyle='#ffebbc';
    ctx.font='bold 88px Arial, sans-serif';
    ctx.textAlign='center';
    ctx.fillText('EXIT',256-side*82,116);
    ctx.translate(256+side*140,84);
    ctx.scale(side,1);
    ctx.beginPath();
    ctx.moveTo(-65,0);ctx.lineTo(63,0);
    ctx.moveTo(18,-43);ctx.lineTo(63,0);ctx.lineTo(18,43);
    ctx.lineWidth=17;ctx.lineCap='round';ctx.lineJoin='round';
    ctx.strokeStyle=ctx.fillStyle;ctx.stroke();
    const map=new T.CanvasTexture(label);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    const material=new T.MeshBasicMaterial({map,toneMapped:false});
    for(const [facing,z,jamb] of [[1,-44,1.73],[-1,-39.86-.723/2,1.47]]){
      const sign=new T.Mesh(plane,material);
      sign.rotation.y=facing===1?0:Math.PI;
      sign.position.set(facing*side*(jamb+.47),floor+1.73,z+facing*.016);
      group.add(sign);
    }
  }
}

export function buildHalls(T,root,kit){
  const {g,A,box,pilaster,photo,sculpture,block,put,end}=mason(T,root,kit,'Mukha and Maha mandapas');
  const facade=carving(kit);
  const survey=photo('steps',920,613);
  photo('door',526,348);

  const seated=photo('statue',500,782);
  const sand='#bca181',light='#d1b38d',dark='#856b56',slate='#887669';
  const pi=Math.PI;
  for(const [y,w,h,d] of [[.087,27.24,.174,49.32],[.261,26.24,.174,48.32]]){
    box(0,y,9.84,w,h,d,sand);
  }
  // Jointed stone flags across the Nandi court.
  for(let i=0;i<16;i++)for(let j=0;j<26;j++)
    box((i-7.5)*1.63,.32,9.84+(j-12.5)*1.85,1.624,.08,1.844,(i+j)%3?'#b18b6e':'#af8668');
  const railStone=kit.materials.trim.clone();
  railStone.color.set(0xdda36d);
  railStone.emissive.set(0x593418);
  for(const [x,z,nx,nz,width,len,base,count] of stairs){
    const dy=(floor-base)/count,run=len/count;
    for(let i=0;i<count;i++){
      const d=(i+.5)*run,h=floor-base-i*dy;
      box(x+nx*d,base+h/2,z+nz*d,nx?run:width,h,nx?width:run,i%3?slate:'#ac9681');
    }
    for(const s of [-1,1]){
      const along=(width/2+.224)*s;
      const cx=x+nz*along,cz=z-nx*along;
      block(cx+nx*len/2,cz+nz*len/2,nx?len:.44,nx?.44:len,true);
      const points=new T.Shape();
      points.moveTo(0,base);points.lineTo(len,base);points.lineTo(len,base+.48);
      points.bezierCurveTo(len-.46,base+.45,len-.82,base+.58,len-1,base+.91);
      points.lineTo(.66,floor+.494);points.lineTo(0,floor+.5);points.closePath();
      const geo=new T.ExtrudeGeometry(points,{depth:.407,bevelThickness:.034,bevelSize:.036,bevelSegments:3});
      const uv=geo.attributes.uv;
      for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)/2,uv.getY(j)/2);
      const rail=A.add(g,geo,railStone,cx+nz*.203,0,cz-nx*.203);
      rail.rotation.y=Math.atan2(-nz,nx);
    }
  }
  // Raised platform and continuous floor. The open central axis passes
  // through each wall, with returns at the north and south side doors.
  function base(w,z0,z1){
    for(const [a,b,extra,col] of [[0,.24,.56,dark],[.24,.42,.45,light],[.42,1.02,.13,sand],
      [1.02,1.21,.46,light],[1.21,1.369,.284,dark],[1.369,2,.06,sand],[2,2.24,.325,light],
      [2.24,2.6,.194,sand],[2.6,2.71,.38,dark],[2.71,floor,0,light]]){
      box(0,(a+b)/2,(z0+z1)/2,w+extra,b-a,z1-z0,col);
    }
  }
  base(14.02,-44.2,-12.93);base(11.04,-12.93,-7.4);
  function pier(x,z,w,d,h){
    box(x,floor+h/2,z,w,h,d);block(x,z,w,d);
  }
  function doorway(z,w,h,span){
    for(const s of [-1,1]){
      pier(s*(span+w)/4,z,(span-w)/2,.723,h);
      pilaster(s*(w/2+.244),floor,z+.351,h,.455,false);
    }
    box(0,floor+h-.45,z,w,.9,.77,dark);
  }
  doorway(-13.23,2.72,4.75,13.92);doorway(-29.21,2.79,5.42,13.92);
  doorway(-39.86,2.94,5.42,13.92);
  exitSigns(T,g);
  for(const s of [-1,1]){
    for(const [a,b,h] of [[-44.2,-43.225,5.42],[-40.16,-29,5.42],[-29,-13.47,4.75]]){
      pier(s*6.71,(a+b)/2,.6,b-a,h);
    }
    for(const dz of [-7.949,-10.011,-12.51]){
      for(const a of porchPosts)pilaster(s*a,floor,dz,4.22,.513);
    }
    for(const a of [4.01,6.22]){
      const x=s*a;
      survey([1,201,233,248],x,2.251,-12.815,0,2.2,.34,.05);
    }
    // Individual guardians from the entrance photograph. Their crowns,
    // bent knees and raised hands have different silhouettes.
    const x=s*2.544;
    for(let j=0;j<6;j++)box(x,3.23+.7*j,-12.795,1.935,.699,.289,j%2?'#efce9e':'#f1c997');
    gatekeeper(sculpture,x,s);
    const bay=facade(x,-12.621,0,0);
    for(const k of [-1,1])bay.post(k*1.018,3.042,.133,.198,3.93);
    box(x,2.997,-12.626,2.192,.237,.65,light);
    box(x,7.008,-12.602,2.192,.274,.761,light);
  }
  // Use the two distinct rows of the Mukha mandapa and leave the middle
  // aisle open through the denser Maha mandapa.
  function column(x,z,h){
    pilaster(x,floor,z,h,.551);
    box(x,floor+1.229,z,.621,.601,.621,light);
    for(const s of [-1,1]){
      put('rosette',x,floor+1.229,z+s*.313,.438,.438,.438,light,'granite',s>0?0:pi,0,pi/2);
      if(Math.abs(x)>5&&z< -33&&z> -37)
        seated([36,120,453,707],x,floor+2.042,z+s*.286,s>0?0:pi,.469,.679,.078,null,16);
      box(x,floor+1.529,z,.625,.083,.624,light);
    }
  }
  for(const s of [-1,1]){
    for(const a of [2.317,4.355]){
      for(let i=0;i<7;i++)column(a*s,-14.7-i*2.119,4.75);
      box(a*s,7.494,-21.14,.56,.328,15.66,dark);
    }
    for(const a of [1.995,3.779,5.512]){
      for(let i=0;i<5;i++)column(a*s,-30.504-i*2.01,5.42);
      box(a*s,8.131,-34.6,.586,.382,10.63,dark);
    }
  }
  for(const [a,b,w,h] of [[-13,-7.142,11.51,4.22],[-29.33,-12.849,14.52,4.75],[-44.34,-29.16,14.52,5.42]]){
    const d=b-a,y=floor+h;
    for(const [rise,thick,extra,col] of [[.126,.262,0,sand],[.34,.189,.62,light],[.575,.319,.444,slate],[.769,.107,.636,light],[.944,.261,-.29,sand]])
      box(0,y+rise,(a+b)/2,w+extra,thick,d+extra,col);
    for(let z=a+.49;z<b;z+=1.126)box(0,y-.078,z,w-.964,.163,.187,light);
  }
  for(const s of [-1,1])box(s*5.08,6.949,-10.16,.443,.38,5.927,slate);
  // Soft pools of lamp light along the shaded route.
  for(const z of [-16,-25,-35,-42]){
    const lamp=new T.PointLight(0xffc17a,22,9,2);
    lamp.position.set(0,5.715,z);g.add(lamp);
    put('shaft',0,6.948,z,.035,2.275,.035,'#9c692b','metal');
    put('pot',0,5.944,z,.36,.361,.36,'#c59047','metal');
    const flame=A.add(g,new T.SphereGeometry(.075,10,7),new T.MeshBasicMaterial({color:0xffcb78}),0,5.821,z);
    flame.scale.y=1.58;
  }
  end();
  hallExterior(T,g,A,kit,stairs);
}

// Pixel outlines for the two different dvarapalas in Mortel's photograph.
// Neck, legs, staffs and arms pass in front of each other. Each silhouette
// becomes a 360 degree section, including the space under the raised knee.
function gatekeeper(sculpture,x,side){
  const left=side<0;
  const start=left?58:359,top=left?62:61;
  const rect=[start/526,top/348,(start+92)/526,(left?285:286)/348];
  const scale=3.96/455;
  function cut(rows,depth,offset=0,detail=null){
    const high=rows[0][0],low=rows[rows.length-1][0];
    const path=rows.slice().reverse().map(([y,a,b,d=1])=>[(low-y)/(low-high),a/205,b/205,d]);
    const v=t=>rect[1]+(rect[3]-rect[1])*t/455;
    sculpture('door',[rect[0],v(high),rect[2],v(low)],x,3.058+(455-low)*scale,-12.542+offset,
      0,1.71,(low-high)*scale,depth,path,detail,20);
  }
  const folds=(u,v)=>.05*Math.cos(69*v)+.06*Math.cos(23*v+u*5);
  if(left){
    cut([[333,151,156,0],[345,123,181],[392,125,179],[440,120,177],[449,111,182,.103]],.23,.012);
    cut([[259,50,79,.33],[303,44,95],[365,67,102],[423,78,108,.76],[440,63,114],[449,62,112,.02]],.215,.083);
    cut([[235,146,161,0],[246,98,188],[268,72,197],[291,106,188],[324,139,166,.74],
      [341,126,161],[349,122,167,.12]],.248,.19);
    cut([[218,71,120,.312],[244,55,129],[273,32,127],[298,23,108],[324,36,106,.28]],.294,.076,folds);
    cut([[142,79,141,.33],[166,65,153],[192,59,144],[228,67,126,.93],[253,53,115,.929],[267,65,106,.11]],.33,.095,folds);
    cut([[3,144,154,.01],[19,129,168,.67],[56,136,162,.83],[99,96,151],[123,81,150],
      [142,89,141],[158,98,129,.73],[169,92,128,.32]],.261,.19);
    cut([[98,19,36,.12],[115,10,47],[149,17,45],[166,32,81],[175,48,79,.334]],.132,.023);
    cut([[108,185,195,.1],[131,166,201],[155,174,201],[182,127,198],[191,129,152,.17]],.137,.011);
    cut([[152,73,91,.052],[179,54,83],[205,27,64],[225,19,48],[244,19,42,.28]],.14,.196);
    cut([[155,140,152,.06],[181,135,165],[211,151,180],[238,144,180],[251,162,182,.09]],.133,.221);
    cut([[59,72,83,.033],[79,57,94],[105,60,74],[207,26,40,.62],[227,22,34,.038]],.081,.257);
  }else{
    cut([[297,49,74,.224],[344,49,89],[381,8,68],[434,15,91],[448,14,98,.12]],.193,.035);
    cut([[235,97,137,.134],[265,34,137],[294,28,84],[320,36,72],[382,45,74],[407,30,77,.58],[412,27,72,.04]],.228,.072);
    cut([[239,114,166,.151],[293,113,169],[348,128,167],[421,123,151,.773],[443,111,167],[449,112,171,.03]],.217,.121);
    cut([[209,97,135,.143],[246,81,172],[277,97,181],[322,110,164,.378]],.311,.094,folds);
    cut([[144,88,117,.217],[166,51,151],[202,61,146],[234,94,158],[251,91,144,.23]],.337,.096,folds);
    cut([[1,88,97,.012],[23,75,118,.413],[86,82,123],[116,72,131],[142,78,127],[162,92,119,.38]],.265,.205);
    cut([[76,17,39,.03],[99,8,45],[128,14,37],[155,28,54],[180,47,82],[197,63,78,.14]],.145,.024);
    cut([[109,175,195,.12],[132,154,196],[158,166,191],[188,133,192],[201,128,163,.079]],.132,.031);
    cut([[175,45,65,.16],[198,7,68],[217,9,57],[231,32,52,.02]],.149,.204);
    cut([[156,135,149,.041],[173,108,150],[194,92,137],[211,74,111],[230,36,82],
      [255,25,46],[283,23,43,.415],[289,25,42,.015]],.154,.352);
    cut([[210,58,70,.016],[244,63,79],[375,87,100],[416,84,112],[445,88,102,.09]],.088,.216);
  }
}

