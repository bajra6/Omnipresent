import {ashlar,reliefBatch} from './gate-stone.js';
import {atelier} from './keralantakan.js';

// Reuse a single texture and one relief mesh per photograph on a building.
// Source coordinates run from the top-left, in the units of its survey crop.
export function mason(T,root,kit,name){
  const {materials,put,block}=kit;
  const A=atelier(T,root),g=A.group(root);g.name=name;
  const mat=materials.trim.clone();mat.color.set(0xb9936f);
  const box=ashlar(T,g,materials,put,0,'#bba080');
  const batches=new Map();
  function photo(id,w,h){
    if(!kit.photos.has(id)){
      const m=A.photo(id,0xd2c5b7,.021);
      m.emissive.set(0x665c53);
      if(!['raja','fresco','dancing','vinayaka'].includes(id))m.userData.reliefStone=true;
      kit.photos.set(id,m);
    }
    const m=kit.photos.get(id);
    if(!batches.has(m))batches.set(m,reliefBatch(T,g,m,mat));
    const batch=batches.get(m);
    return function relief(rect,x,y,z,angle,width,height,depth=0,profile=null,segments=26){
      const [l,t,r,b]=rect,c=Math.cos(angle),s=Math.sin(angle);
      batch.grid(segments,segments,(u,v)=>{
        const a=(u-.5)*width;
        const d=profile?profile(u,v):depth*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
        return [x+c*a+s*d,y+v*height,z-s*a+c*d,(l+(r-l)*u)/w,(b+(t-b)*v)/h];
      });
    };
  }
  // A calibrated elevation with perspective correction. Each survey row
  // describes a stone course, with top-origin pixel coordinates at both ends.
  function elevation(id,w,h,x,z,angle,rows,profile,segments=80){
    photo(id,w,h);
    const c=Math.cos(angle),s=Math.sin(angle);
    // One shared grid per face keeps the silhouettes continuous between courses.
    batches.get(kit.photos.get(id)).grid(segments,(rows.length-1)*8,(u,v)=>{
      const p=v*(rows.length-1),i=Math.min(Math.floor(p),rows.length-2);
      const [y,r,l,t,right,t2]=rows[i].map((a,j)=>a+(p-i)*(rows[i+1][j]-a));
      const a=(2*u-1)*r,d=r+(profile?.(u,v,y)||0);
      return [x+c*a+s*d,y,z-s*a+c*d,(l+(right-l)*u)/w,(t+(t2-t)*u)/h];
    });
  }
  // Loft the outline of a relief in closed horizontal rings. The back of
  // each carving meets the recess. Width, centre line and projection vary
  // independently from the feet to the crown. Sample the source in frontal
  // projection so a turned edge never drags distant scenery onto the return.
  function sculpture(id,rect,x,y,z,angle,width,height,depth,outline,detail=null,n=26){
    const [l,t,r,b]=rect,c=Math.cos(angle),s=Math.sin(angle);
    batches.get(kit.photos.get(id)).grid(n,n*1.5,(u,v)=>{
      const i=Math.max(1,outline.findIndex(row=>row[0]>=v));
      const [v0,l0,r0,d0]=outline[i-1],[v1,l1,r1,d1]=outline[i];
      const f=(v-v0)/(v1-v0);
      const left=l0+f*(l1-l0),right=r0+f*(r1-r0);
      const a=(u-.5)*Math.PI*2,front=Math.cos(a);
      const q=(left+right+(right-left)*Math.sin(a))*.5;
      const p=(q-.5)*width;
      const d=depth*((d0+f*(d1-d0))*front+(front>0&&detail?detail(q,v)*front:0));
      return [x+c*p+s*d,y+height*v,z-s*p+c*d,l+(r-l)*q,b+(t-b)*v,.84+.16*front];
    });
  }
  function pilaster(x,y,z,h,w=.6,solid=true){
    if(solid)block(x,z,w,w);
    put('bellStone',x,y+h*.801,z,w*1.52,h*.115,w*1.52,'#cea87f','granite');
    put('roll',x,y+h*.142,z,w*1.16,h*.065,w*1.16,'#bb9b78','granite');
    let floor=y;
    for(const [f,r,color] of [[.076,1.42,'#a58a70'],[.043,1.26,'#d2b28a'],[.683,1,'#c3a483'],
      [.045,.82,'#ad8865'],[.037,.87,'#d4b48c'],[.052,1.52,'#ac8866'],[.064,1.92,'#b99774']]){
      box(x,floor+h*f/2,z,w*r,h*f,w*r,color);floor+=h*f;
    }
  }
  function end(){
    box.finish();
    for(const b of batches.values())b.finish();
  }
  return {g,A,sculpture,elevation,photo,box,pilaster,end,block,put,mat};
}
