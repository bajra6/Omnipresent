import {mason} from './mason.js';

// Local +Z points out through a shrine door. Shrine geometry, its collision
// rectangles and the floor sampler all use the same quarter-turn.
const pi=Math.PI;
export function courtBuilding(T,root,kit,site){
  const {name,x,z,south,deck,width,front,back,run,ground=0}=site;
  const angle=south?-pi/2:0;
  const block=(a,b,w,d)=>south?kit.block(x-b,z+a,d,w):kit.block(x+a,z+b,w,d);
  const put=(form,a,y,b,w,h,d,tint,kind,ry=0,...rest)=>
    kit.put(form,x+(south?-b:a),y,z+(south?a:b),w,h,d,tint,kind,ry+angle,...rest);
  const m=mason(T,root,{...kit,block,put},name);
  const {g,box,pilaster}=m;
  g.position.set(x,0,z);g.rotation.y=angle;
  const dark='#806651',edge='#d6b18a',sand='#bca080';
  const levels=(start,end,w,rows)=>{
    for(const [y,h,add,col] of rows)box(0,y,(start+end)/2,w+add,h,end-start+add,col);
  };
  levels(back,front,width,[[deck*.22,deck*.44,0,dark],[deck*.46,deck*.09,.22,edge],
    [deck*.664,deck*.32,-.12,sand],[deck*.852,deck*.062,.07,dark],[deck*.94,deck*.12,.23,edge]]);
  const count=run?Math.ceil((deck-ground)/.168):0;
  for(let j=0;j<count;j++){
    const h=(deck-ground)*(1-j/count),b=front+run*(j+.5)/count;
    box(0,ground+h/2,b,site.stair,h,run/count,j%2?dark:sand);
    for(const s of [-1,1])box(s*(site.stair/2+.166),ground+h/2+.142,b,.319,h+.284,run/count,edge);
  }
  if(run)for(const s of [-1,1])block(s*(site.stair/2+.166),front+run/2,.319,run);
  function cornice(start,end,w,y){
    levels(start,end,w,[[y+.096,.205,.316,sand],[y+.238,.088,.54,dark],[y+.396,.249,.837,edge],
      [y+.564,.105,.68,dark],[y+.691,.159,.541,sand]]);
  }
  function chamber(a,b,w,h){
    box(0,deck+h/2,(a+b)/2,w,h,b-a);block(0,(a+b)/2,w,b-a);
    cornice(a,b,w,deck+h);
    for(const s of [-1,1]){
      for(const t of [a+.268,b-.268])pilaster(s*w*.49,deck,t,h,.411,false);
      pilaster(s*1.056,deck,b+.093,h,.396,false);
    }
    box(0,deck+h*.416,b+.047,1.82,h*.838,.131,'#30201b');
    for(const s of [-1,1])for(let j=0;j<4;j++)
      box(s*(.109+.204*j),deck+h*.382,b+.12,.191,h*.759,.093,'#553525');
    for(const f of [.132,.561,.72])box(0,deck+h*f,b+.198,1.624,.088,.066,'#825a2a','metal');
    box(0,deck+h*.822,b+.132,2.66,.245,.481,edge);
  }
  function porch(a,b,w,h,cols,rows,ornament){
    cornice(a,b,w,deck+h);
    for(const col of cols)for(const s of [-1,1]){
      const u=s*col;
      for(const t of rows){
        pilaster(u,deck,t,h,.467);
        if(ornament)ornament(u,deck,t,h);
      }
      box(u,deck+h-.19,(a+b)/2,.534,.389,b-a,dark);
    }
    for(const t of rows)box(0,deck+h-.139,t,w,.284,.616,sand);
  }
  function peak(y,rise,r){
    put('dome',0,y+rise/2,0,2*r,rise,2*r,edge,'trim',pi/8);
    put('shaft',0,y+rise,0,.62,.12,.62,dark);
    put('pot',0,y+rise+.44,0,.432,.827,.432,'#cd9241','metal');
  }
  return {...m,cornice,chamber,porch,peak};
}

export function siteHeight(site,x,z,base){
  const {south,deck,front,back,width,run,stair,ground=0}=site;
  const u=Math.abs(south?z-site.z:x-site.x),d=south?site.x-x:z-site.z;
  if(u<=width/2+.03&&d>=back&&d<=front)return deck;
  if(u<=stair/2&&d>front&&d<front+run)return deck-(deck-ground)*(d-front)/run;
  return base;
}
