import {mason} from './mason.js';
import {stonework,porchColumn,blossom} from './shrine-stone.js';
import {stonePhoto} from './temple-stone.js';

// The door is at local +Z. Apply the same turn to walking, collision,
// detail meshes and the instanced fittings.
const {PI,sin,cos,min,max,abs}=Math;
const signs=[-1,1];
export function courtBuilding(T,root,kit,site){
  const {name,x,z,south,deck,width,front,back,run,ground=0}=site;
  const angle=south?-PI/2:0;
  const block=(a,b,w,d,walkable)=>south?kit.block(x-b,z+a,d,w,walkable):kit.block(x+a,z+b,w,d,walkable);
  const put=(form,a,y,b,w,h,d,tint,kind,ry=0,...rest)=>
    kit.put(form,x+(south?-b:a),y,z+(south?a:b),w,h,d,tint,kind,ry+angle,...rest);
  const m=mason(T,root,{...kit,block,put},name);
  const {g}=m;
  g.position.set(x,0,z);g.rotation.y=angle;
  const granite=kit.materials.granite.map;
  const {stone,slab,profile,finish}=stonework(T,g,granite);
  const base=deck-ground;
  function cornice(start,end,w,y,curved=false){
    const rows=curved?
      [[0,0,.45],[.08,.046,.71],[.137,.096,.83],[.203,.39,.56],
       [.212,.446,.71],[.257,.45,1],[.282,.332,.99],[.338,.254,1],
       [.451,.136,.97],[.579,.071,.95],[.647,-.005,.87],[.695,-.131,.69],
       [.702,-.144,.62],[.754,-.108,1]]:
      [[0,0,.6],[.11,0,.85],[.145,.076,.95],[.184,.076,.77],[.214,.037,.53],
       [.274,.063,.82],[.312,.286,.68],[.338,.363,.89],[.387,.372,1],
       [.552,.291,1],[.597,.238,.9],[.617,.172,.7],[.686,.174,.93],[.732,.12,.86]];
    const centre=(end+start)/2,depth=end-start;
    slab(0,y+.067,centre,w,.139,depth,.72);
    profile(0,centre,rows.map(([dy,r,l])=>[y+dy,w/2+r,depth/2+r,l]),0,.014,5);
    slab(0,y+.759,centre,w+(curved?-.19:.25),.04,depth+(curved?-.19:.25));
    // A joint at each individual overhanging roof tile.
    for(const a of [0,PI,PI/2,-PI/2]){
      const l=a===0||a===PI?w:depth,r=a===0||a===PI?depth/2:w/2;
      const n=Math.round(l/(curved?.51:.76)),s=sin(a),c=cos(a);
      for(let i=1;i<n;i++){
        stone.grid(1,rows.length-1,(u,v)=>{
          const [dy,offset]=rows[Math.round(v*(rows.length-1))];
          const t=(i/n-.5)*l+(u-.5)*.014,d=r+offset+.004;
          return [c*t+s*d,y+dy,centre+c*d-s*t,0,0,.34];
        });
      }
    }
  }
  function pedestal(a,b,w,y,rise,x=0){
    const courses=[[0,0,.52],[.073,0,.91],[.089,-.032,.86],[.123,-.044,.83],
      [.14,-.09,.65],[.33,-.09,.91],[.351,-.037,.94],[.382,.01,.93],
      [.421,.01,.86],[.455,-.056,.71],[.489,-.132,.66],[.697,-.132,.91],
      [.712,-.074,.71],[.758,-.017,.92],[.812,-.004,1],[.848,-.026,.96],
      [.879,-.109,.73],[.903,-.143,.66],[.936,-.04,.71],[.954,.014,.96],
      [.989,.014,1],[1,-.018,1]];
    const f=min(1,rise);
    profile(x,(a+b)/2,courses.map(([dy,d,t])=>[y+dy*rise,w/2+d*f,(b-a)/2+d*f,t]),0,.01);
    slab(x,y+rise-.046,(a+b)/2,w-.016,.096,b-a-.016);
    for(const s of signs){
      const n=Math.ceil((b-a)/.37);
      for(let j=0;j<n;j++)slab(x+s*(w/2-.076*f),y+rise*.232,a+(j+.5)*(b-a)/n,.075*f,.203*rise,.093,.87);
    }
  }
  if(base>.1)pedestal(back,front,width,ground,base);
  else slab(0,deck-.166,(back+front)/2,width,.332,front-back);

  function stairs(x,z,a,w,d,y0,y1,rail){
    const c=cos(a),s=sin(a),n=Math.ceil((y1-y0)/.169),step=d/n;
    for(let j=0;j<n;j++){
      const h=(y1-y0)*(1-j/n),t=step*(j+.5);
      slab(x+s*t,y0+h/2,z+c*t,w,h,step+.002,.76+.085*cos(j*5),a);
      slab(x+s*(t+.006),y0+h-.021,z+c*(t+.006),w+.008,.045,step+.02,.97,a);
    }
    if(!rail)return;
    for(const k of signs){
      const u=(w/2+.149)*k;
      block(x+c*u+s*d/2,z-s*u+c*d/2,abs(c)*.298+abs(s)*d,abs(s)*.298+abs(c)*d,true);
      stone.grid(10,22,(q,v)=>{
        const t=(1-v)*d,f=max(0,min(1,(t/d-.034)/.89));
        const h=y1+.228-(y1-y0-.174)*f*f*(3-2*f);
        const [dx,y,l]=[[.154,y0,.52],[.154,h-.109,.91],[.166,h-.079,.84],
          [.164,h-.026,.95],[.139,h,.97],[0,h,1]][5-Math.round(abs(q-.5)*10)];
        const p=u+Math.sign(q-.5)*dx;
        return [x+p*c+t*s,y,z-p*s+t*c,0,0,l];
      });
      const tx=x+c*u+s*(d-.065),tz=z-s*u+c*(d-.065);
      slab(tx,y0+.198,tz,.32,.39,.222,.82,a);
      for(const side of signs)blossom(stone,tx+c*side*.162,y0+.228,tz-s*side*.162,a+side*PI/2,.146);
    }
  }
  if(run)stairs(0,front,0,site.stair,run,ground,deck,!!site.rails);

  function pillar(x,z,y,h,r=.2,solid=false){
    porchColumn(stone,x,z,y,h,r,true);
    if(solid)block(x,z,2*r,2*r);
  }
  function porch(a,b,w,h,cols,rows,curved=true){
    cornice(a,b,w,deck+h,curved);
    for(const col of cols)for(const s of signs){
      const x=s*col;
      for(const d of rows)pillar(x,d,deck,h,.193,true);
      slab(x,deck+h-.044,(a+b)/2,.493,.099,b-a,.77);
    }
    for(const t of rows)slab(0,deck+h-.045,t,w,.101,.549,.69);
  }
  function chamber(a,b,w,h,opening){
    // Two leaves, returned jambs, and a walkable aisle in the footprint
    // previously occupied by the solid core. Keep the outside elevations.
    const thick=.47,room=(w-opening)/2,dy=h*.88;
    function wall(x,z,width,depth){
      slab(x,deck+h/2,z,width,h,depth,.74);block(x,z,width,depth);
    }
    wall(0,a+.24,w,.48);
    cornice(a,b,w,deck+h);
    const long=b>5;
    for(const s of signs){
      wall(s*(w-thick)/2,(a+b)/2,thick,b-a);
      wall(s*(opening+room)/2,b-.244,room,.488);
      for(const t of [a+.268,b-.268])pillar(s*w*.49,t,deck,h,.16);
      pillar(s*(opening/2+.14),b+.084,deck,h,.127);
      for(const k of [0,1,2]){
        const x=s*(opening/2+.056+.129*k);
        slab(x,deck+dy/2,b+.07-k*.055,.109,dy,.18,.83+.056*k);
      }
      // Open timber leaves with projecting brass strap ends.
      const d=opening*.459,x=s*(opening*.5-.056);
      m.box(x,deck+dy*.5,b-.52-d/2,.106,dy,d,'#774328');
      for(const f of [.09,.34,.66,.91]){
        m.box(x-s*.063,deck+dy*f,b-.52-d/2,.029,.057,d,'#d49952','metal');
        for(let k=0;k<5;k++)put('small',x-s*.091,deck+dy*f,b-.56-k*d*.209,
          .065,.059,.059,'#d59c4d','metal');
      }
      if(long){
        for(let z=2.54;z<b-1.41;z+=2.09){
          pillar(s*(opening*.5+.241),z,deck,h,.199,true);
          if(s===1)slab(0,deck+h-.127,z,w-.87,.264,.437,.68);
        }
        slab(s*(opening*.5+.24),deck+h-.119,(b+1.8)/2,.613,.24,b-1.8,.85);
        wall(s*(w+opening)*.25,1.857,(w-opening)*.5,.426);
        pillar(s*(opening/2+.046),2.121,deck,h,.172,true);
      }
      for(let j=0;j<7;j++)slab(s*(w/2-thick),deck+h*(j+.5)/7,(a+b)/2,
        .067,h/7-.004,b-a-.91,.54+.07*cos(j));
    }
    for(let j=0;j<7;j++)slab(0,deck+h*(j+.5)/7,a+.465,w-.94,h/7-.004,.107,.61);
    slab(0,deck+(dy+h)*.5,b-.136,opening+.08,h-dy,.731,.78);
    slab(0,deck+dy,b+.076,opening+.737,.141,.448);
    for(let j=0;j<Math.floor(b-a);j++)
      slab(0,deck+.003,b-.5-j,opening+.036,.015,.996,.72+.062*cos(9*j));
  }
  // Local recess, slender attached columns and a projecting canopy.
  function bay(x,z,a,y,h,w,grille=false){
    const s=sin(a),c=cos(a);
    slab(x,y+h*.5,z,w,h,.139,grille?.21:.63,a);
    for(const k of signs)pillar(x+c*k*w*.431+s*.096,z-s*k*w*.431+c*.096,y,h*.894,w*.092);
    for(const [f,t,l,d,m] of [[0,.054,1.25,.34,.96],[.813,.056,1.22,.36,.67],
      [.867,.054,1.36,.467,1],[.941,.105,1.13,.36,.88],[1,.045,1.29,.39,.92]])
      slab(x+s*.089,y+h*f,z+c*.089,w*l,h*t,d,m,a);
    blossom(stone,x+s*.27,y+h*.942,z+c*.27,a,min(h*.061,w*.134));
    if(grille){
      for(let i=-2;i<=2;i++)slab(x+c*i*w*.107+s*.105,y+h*.412,z-s*i*w*.107+c*.105,.028,h*.79,.039,.46,a);
      for(let i=1;i<=7;i++)slab(x+s*.102,y+h*.1*i,z+c*.102,w*.645,.031,.039,.46,a);
    }
  }
  function peak(y,rise,r){
    // Eight distinct faces, a rolled bead, diamond courses and crests.
    const rows=[[0,.88,.61],[.038,1,.86],[.094,1,1],[.129,.961,.81],[.147,.933,.72],
      [.184,.982,1],[.211,.966,1],[.246,.941,.78],[.37,.921,.97],[.56,.835,1],
      [.724,.702,.96],[.846,.532,.98],[.933,.319,1],[.963,.206,.89],[1,.119,.78],[1,0,.93]];
    for(let j=0;j<8;j++){
      const a=PI*j/4,c=cos(a),s=sin(a);
      stone.grid(20,45,(u,v)=>{
        const f=v*(rows.length-1),i=min(rows.length-2,Math.floor(f));
        const [t,q,l]=rows[i].map((x,k)=>x+(rows[i+1][k]-x)*(f-i));
        const relief=t>.22?.034*abs(sin(PI*(5*u+t*5))*sin(PI*(5*u-t*5))):0;
        const d=r*q*(1+relief),p=d*(2*u-1)*.414214;
        return [c*p+s*d,y+t*rise,c*d-s*p,0,0,l*(.79+6*relief)];
      });
      if(j%2)continue;
      const d=r*.926;
      profile(s*d,c*d,[[0,.281,.131],[.19,.29,.145],[.348,.254,.141],
        [.5,.19,.124],[.621,.125,.094],[.74,.032,.073],[.798,0,0]]
        .map(([h,w,b])=>[y+h*rise,w*r,b*r,.91]),a,.34,5);
      blossom(stone,s*r*1.062,y+rise*.285,c*r*1.062,a,.223*r,12);
    }
    put('pot',0,y+rise+.277,0,.342,.622,.342,'#ad843f','metal');
  }
  function end(){
    finish();m.end();
    for(const mesh of g.children){
      const mat=mesh.material;
      if(!mat?.userData.reliefStone)continue;
      mesh.material=stonePhoto(T,mat.map,2.85,.012,granite,.9);
      mesh.material.vertexColors=true;
    }
  }
  return {...m,granite,stone,profile,slab,pedestal,stairs,porch,pillar,cornice,chamber,bay,peak,end};
}

export function siteHeight(site,x,z,base){
  const {south,deck,front,back,width,run,stair,ground=0}=site;
  const u=Math.abs(south?z-site.z:x-site.x),d=south?site.x-x:z-site.z;
  if(u<=width/2+.03&&d>=back&&d<=front)return deck;
  if(u<=stair/2&&d>front&&d<front+run)return deck-(deck-ground)*(d-front)/run;
  return base;
}
