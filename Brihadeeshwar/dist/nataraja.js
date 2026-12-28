import {roundedSections} from './sculpture.js';
import {batch} from './temple-stone.js';
import {atelier,bronze,gold} from './devotional.js';

// Silhouettes traced in a 500 x 667 view of the Thanjavur museum bronze.
// Profiles are in image space, with depth measured towards the visitor.
// Only the cast surfaces use the photograph. The aureole, flying locks,
// flames and jewellery have open spaces between them.
export function dancingShiva(T,b){
  const a=atelier(T,b.g,'Dancing Shiva',0,1.224,-4.068,1.132,b.granite);
  const mat=b.A.photo('nataraja-bronze',0xffceb0,.0013);
  mat.roughness=.38;mat.metalness=.26;
  mat.color.multiplyScalar(3.3);mat.emissive.set(0xe6b491);
  // At a turned edge the photographic sample can stray beyond the bronze
  // onto the pale museum wall. Roll those bright pixels back into patina.
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 casting=texture2D(map,vMapUv).rgb;
      float spill=smoothstep(.18,.64,max(casting.g,casting.b));
      casting=mix(casting,vec3(.052,.032,.018),spill);
      diffuseColor.rgb*=casting;
    `).replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=casting;');
  };
  mat.customProgramCacheKey=()=>'chola-bronze';
  const bronzeCast=batch(T,a.group,mat);
  const scale=.00399;
  const xyz=(x,y,z)=>[(x-250)*scale,(653-y)*scale,z*scale];
  const cast=(x,y,d,l)=>[...xyz(x,y,d),x/500,y/667,l];
  function rings(rows,d,n=32){
    rows=roundedSections(rows.map(([y,l,r,b,z=0])=>[y,l,r,b,z]));
    bronzeCast.grid(n,rows.length-1,(u,v)=>{
      const [y,left,right,r,q=0]=rows[Math.round((1-v)*(rows.length-1))],t=2*Math.PI*(u-.5);
      const x=(left+right+(right-left)*Math.sin(t))*.5;
      return cast(x,y,d+q+r*Math.cos(t),.83+.28*Math.cos(t));
    });
  }
  // Cross-sections normal to each arm or leg, even where they cross.
  function sweep(rows,n=20){
    rows=roundedSections(rows);
    bronzeCast.grid(n,rows.length-1,(u,v)=>{
      const i=Math.round(v*(rows.length-1)),[x,y,z,r]=rows[i];
      const p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+1)];
      const t=2*Math.PI*u,angle=Math.atan2(q[1]-p[1],q[0]-p[0]),w=r*Math.sin(t);
      return cast(x-w*Math.sin(angle),y+w*Math.cos(angle),z+r*Math.cos(t),.82+.27*Math.cos(t));
    });
  }
  rings([[536,218,249,18],[551,190,276,37],[568,161,294,68],[579,165,291,66],
    [589,168,288,67],[601,165,292,66],[614,144,312,83],[632,132,319,93],[645,161,308,81],[654,208,270,35]],0,48);
  rings([[508,188,202,3],[517,175,225,17],[524,173,281,21],[545,179,288,22],[560,201,279,15],[571,222,239,4]],13);
  rings([[194,259,280,7],[207,250,289,19],[216,238,300,22],[230,209,314,31],
    [244,209,317,37],[263,229,300,35],[281,239,293,27],[296,246,301,26],
    [312,250,315,36],[328,244,320,37],[347,255,316,29],[361,286,297,5]],4);
  rings([[111,257,266,3],[120,244,277,13],[135,234,289,19],[149,246,281,18],
    [161,243,289,22],[174,242,288,24],[185,244,289,25],[198,245,288,25],
    [209,253,283,21],[216,265,276,5]],28,36);
  sweep([[277,331,0,22],[258,361,1,22],[237,389,1,20],[219,429,5,14],[226,443,6,13],
    [239,469,9,13],[247,490,10,10],[256,512,12,10],[245,521,13,6],[227,522,14,1]]);
  sweep([[308,340,25,10],[291,343,38,21],[259,334,43,18],[237,326,49,15],
    [203,356,49,14],[170,389,54,9],[155,400,59,9],[138,408,60,11],[121,415,62,4]]);
  sweep([[227,241,-7,14],[198,246,-9,16],[167,254,-14,11],[132,265,-14,10],
    [115,245,-11,9],[98,218,-7,7],[95,198,-4,7],[103,185,1,2]]);
  sweep([[301,234,-12,12],[322,249,-13,13],[352,278,-12,13],[372,294,-10,11],
    [394,273,-6,11],[422,249,-4,6],[441,250,-3,6],[457,255,-3,1]]);
  sweep([[221,244,26,14],[196,260,36,10],[165,281,44,10],[150,295,53,6],[168,271,59,6],[168,237,62,3]]);
  sweep([[303,236,22,15],[280,242,41,17],[251,249,53,13],[223,252,61,14],
    [191,265,65,10],[178,287,67,9],[174,309,68,5],[178,318,67,1]]);
  const {wire,bead,lamp}=a;
  const copper=0x855431,patina=0x543d2b;
  function thread(points,w,col=patina,n=14){
    wire('metal',col,points.map(p=>xyz(...p)),w*scale,n,7);
  }
  // A continuous, double-beaded rim, with individually curled fire tongues.
  for(const [r,w,d,col] of [[204,11,-21,patina],[196,2,-12,bronze],[212,2,-12,copper]]){
    const pts=Array.from({length:65},(_,j)=>[255+r*Math.sin(j*Math.PI/32),310-(r+11)*Math.cos(j*Math.PI/32),d]);
    thread(pts,w,col,96);
  }
  for(let k=-20;k<=20;k++){
    const t=k*Math.PI/23,c=Math.cos(t),s=Math.sin(t);
    const point=(x,y)=>[255+(215+y)*s+x*c,310-(226+y)*c+x*s,-20];
    for(const m of [-1,0,1]){
      const h=m?16:23;
      thread([point(0,-2),point(m*4,6),point(7*m+2,h*.73),point(7*m,h)],2.9,copper,6);
    }
    bead('metal',bronze,...xyz(...point(0,1)),.021,.021,.015,8);
  }
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const endX=264+s*(142+i*4);
      thread([[262+21*s,181+i*6,-8],[267+s*49,144+i*14,-5],
        [264+s*88,149+i*13,-4],[264+s*113,156+i*13,-8],[endX,156+i*14,-9]],2.18,patina);
      bead('metal',copper,...xyz(endX,156+i*14,-9),.014);
    }
    bead('metal',bronze,...xyz(266+s*27,202,29),.018,.027,.016);
  }
  for(let i=0;i<5;i++){
    thread([[133+i*4,404+i*2,62],[115+i*6,411+i*2,62]],2.11,patina,3);
    thread([[170+i*2,302,68],[168+i*3,316+(i%3)*3,68]],1.75,patina,3);
  }
  for(const s of [-1,1])thread([[88,169,1],[88+s*13,169,1]],1.6,bronze,4);
  for(let i=0;i<3;i++)thread([[441+i*4,249,2],[438+i*5,239,2],[444+i*4,230,2]],2.81,copper,6);
  thread([[241,215,24],[252,226,42],[269,232,46],[295,216,29]],2.21,bronze);
  thread([[279,215,35],[254,260,46],[250,304,40]],1.264,bronze);
  for(const [x,y,z] of [[86,170,0],[443,231,0],[191,525,28]])bead('metal',patina,...xyz(x,y,z),.048,.05,.034);
  for(const s of [-1,1])lamp(s*.867,0,.39,.88);
  a.contact(0,0,.54,.39);
  bronzeCast.finish();a.finish();
}
