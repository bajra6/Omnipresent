import {roundedSections} from './sculpture.js';
import {batch,mould} from './temple-stone.js';

const {PI,sin,cos,abs,min,max}=Math;
const tau=2*PI;

// Subdued mineral variation on the carved mouse.
function polished(T,granite,color){
  const mat=new T.MeshStandardMaterial({color,map:granite,roughness:.39,side:T.DoubleSide,
    bumpMap:granite,bumpScale:.0006,emissive:0x0c0a09});
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      float speck=texture2D(map,vMapUv).g;
      diffuseColor.rgb*=.79+.72*min(speck,.68);
    `);
  };
  return mat;
}

// The existing shrine photograph is a material atlas. Trace individual
// cross sections in its 780 x 1048 survey view, with depth in the same
// units. Only the carved surfaces carry UVs, never the doorway behind them.
export function vinayaka(T,hall,photo,deck){
  const group=new T.Group();
  group.name='Seated Vinayaka';
  group.position.set(0,deck+.217,1.34);
  group.scale.setScalar(.00306);
  hall.add(group);
  const stone=photo('vinayaka',0xd3c9bc,.002);
  stone.emissive.set(0x81746b);
  stone.roughness=.49;
  const cut=batch(T,group,stone);
  function point(x,y,z,ao=1,u=x,v=y){
    return [x-377,964-y,z,u/780,v/1048,ao];
  }
  // [height in image, left, right, centre depth, radius in depth]
  function section(rows,n=32,detail,torso=false){
    rows=roundedSections(rows);
    cut.grid(n,rows.length-1,(u,v)=>{
      const [y,l,r,d,b]=rows[Math.round(v*(rows.length-1))];
      const a=tau*(u-.5),q=cos(a),x=(l+r+(r-l)*sin(a))*.5;
      const z=d+q*b+(detail?detail(x,y)*max(0,q):0);
      // The trunk covers the centre in the source. Carry the polish and
      // carved horizontal bands of the exposed flank around the belly.
      if(torso)return point(x,y,z,.47+.43*q,319-69*abs(sin(a)),max(394,min(y,550)));
      return point(x,y,z,.59+.41*max(q,0));
    });
  }
  // Seat, crossed legs and the swelling of the abdomen behind the trunk.
  section([[968,120,620,61,0],[963,99,637,61,170],[942,100,638,61,187],
    [877,109,639,61,187],[861,111,644,60,193],[852,113,642,60,187],
    [819,125,628,55,158],[795,185,566,57,138],[785,304,434,54,0]],44);
  section([[853,212,272,155,18],[845,193,282,146,69],[809,172,259,120,88],
    [782,134,237,95,89],[749,109,223,79,104],[710,98,219,72,103],
    [673,104,229,65,96],[644,120,224,59,73],[608,163,239,38,57],[593,201,222,32,0]]);
  section([[837,524,547,144,14],[812,494,568,130,66],[771,504,626,119,78],
    [741,525,649,97,90],[700,539,650,74,104],[667,526,622,57,94],
    [628,499,561,34,73],[574,467,511,27,52],[531,446,473,29,0]]);
  section([[719,254,478,25,38],[636,221,511,18,144],[582,225,518,17,163],
    [542,238,509,15,161],[516,239,503,14,149],[485,245,495,11,144],
    [426,233,501,7,122],[398,230,506,5,126],[347,257,467,5,114],
    [312,303,414,5,65],[281,372,373,5,0]],36,null,true);

  // Rear arms and implements, front arm raised in blessing and the
  // upturned hand under the end of the trunk.
  section([[609,109,137,36,8],[581,73,154,27,46],[545,59,145,16,48],
    [493,55,119,-8,36],[435,57,103,-12,32],[398,58,101,-10,30],
    [360,68,107,-4,18],[282,92,126,0,18],[252,84,153,0,35],
    [219,87,160,1,37],[193,102,161,0,27],[162,121,153,1,16],[150,139,140,0,0]]);
  section([[582,625,628,17,1],[557,591,667,4,51],[509,601,686,-2,44],
    [467,625,695,0,38],[441,630,698,0,31],[426,635,700,3,37],
    [397,635,698,0,38],[372,636,687,-2,34],[356,625,663,0,24],
    [337,621,643,0,14],[289,593,632,0,15],[260,575,624,0,22],
    [225,575,621,0,25],[204,586,613,0,18],[199,600,601,0,0]]);
  section([[595,136,161,185,2],[583,110,192,172,44],[551,97,204,157,58],
    [514,112,220,134,62],[480,149,230,97,58],[434,174,248,64,67],
    [402,213,267,33,52],[387,249,265,23,5]]);
  section([[584,128,168,200,8],[565,107,179,204,38],[537,95,180,204,46],
    [512,94,174,210,43],[495,114,163,211,33],[479,127,154,206,18],[473,142,143,202,1]]);
  section([[640,571,586,170,9],[625,559,632,151,41],[590,545,633,130,60],
    [549,514,619,96,67],[492,505,600,79,61],[446,493,576,61,60],
    [419,479,557,37,52],[393,493,523,15,11]]);
  // Fan-shaped ears with raised rims and dished centres.
  for(const s of [-1,1]){
    const outline=s<0 ? [[486,112,113],[423,126,190],[394,136,219],[371,143,279],
      [321,151,296],[267,172,295],[220,202,297],[204,220,293],[202,250,251]]:
      [[518,620,621],[432,538,600],[393,493,587],[368,436,579],
        [318,419,557],[256,421,533],[211,428,505],[201,453,495],[202,468,470]];
    section(outline.map(([y,l,r])=>[y,l,r,28,59]),32,(x,y)=>
      .29*abs(x-362)+13*cos((x-363)*.058+y*.028)-.13*(y-236));
  }
  // Brow, cheeks, tapered crown with stacked rings and twin tusks.
  section([[413,348,374,106,8],[395,317,407,105,69],[372,296,429,104,83],
    [347,281,436,103,95],[311,278,436,104,101],[282,278,435,108,100],
    [257,282,427,107,97],[237,280,426,107,107],[212,286,425,105,109],
    [196,292,420,104,104],[182,297,413,96,91],[169,304,410,92,81],
    [159,298,411,92,85],[148,304,406,93,78],[134,315,393,92,64],
    [122,324,386,92,53],[111,335,376,92,42],[97,346,366,92,20],[89,355,356,92,0]],48,
    (x,y)=>-13*Math.exp(-(((abs(x-356)-38)/15)**2+((y-259)/10)**2)));
  for(const x of [320,420])section([[391,x-1,x+1,242,0],[382,x-11,x+9,228,13],
    [368,x-12,x+10,211,16],[349,x-11,x+7,181,14],[334,x,x+1,168,0]],16);

  // Sweep a tapering, curved section around the elbow of the trunk.
  // The local normal turns with the centreline, including the downward tip.
  const path=[[363,260,158,22],[363,292,177,38],[365,335,191,44],[366,375,210,42],
    [366,413,222,37],[366,444,236,36],[366,453,237,36],[365,488,254,33],
    [364,515,271,32],[366,535,286,30],[372,548,297,28],[383,555,302,26],
    [399,559,305,24],[423,558,309,22],[457,552,307,21],[490,545,301,21],
    [518,544,298,20],[544,548,291,21],[566,554,281,22],[586,565,269,25],
    [598,579,261,25],[601,594,256,24],[601,604,252,20],[597,612,248,14],[595,613,246,0]];
  cut.grid(32,path.length-1,(u,v)=>{
    const i=Math.round(v*(path.length-1)),[x,y,z,r]=path[i];
    const a=path[max(i-1,0)],b=path[min(path.length-1,i+1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],t=tau*u,f=r*sin(t)/Math.hypot(dx,dy);
    return point(x-dy*f,y+dx*f,z+cos(t)*r,.77+.23*cos(t));
  });
  // Suppress the pink cloth where the turned edges of the dark stone
  // stray into the fabric, leaving the forehead and trunk markings intact.
  stone.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 surface=texture2D(map,vMapUv).rgb;
      float pink=smoothstep(.025,.12,min(surface.b,surface.r)-surface.g);
      surface=mix(surface,vec3(.024,.023,.022),pink);
      diffuseColor.rgb*=surface;
    `).replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=surface;');
  };
  cut.finish();

  // Pink angavastram. Two ribbons over the shoulders and a separate
  // catenary across the knees. The hem curls forward at the lower fold.
  const silk=stone.clone();
  silk.color.set(0xe0cfc7);
  silk.roughness=.91;
  silk.bumpScale=.001;
  silk.emissive.set(0x755a4a);
  const cloth=batch(T,group,silk);
  for(const s of [-1,1]){
    cloth.grid(12,28,(u,v)=>{
      const x=s<0?123+103*v:608-109*v;
      const w=20+29*v,y=(s<0?525:599)*(1-v)+191*v;
      const fold=sin(19*u+2*v);
      return point(x+w*(u-.5),y,214-65*v+fold*3-135*v**13,
        .92+.12*fold,x+w*(u-.5)*.65,y);
    });
  }
  cloth.grid(54,24,(u,v)=>{
    const w=2*u-1,k=1-w*w;
    const x=104+498*u;
    const top=575+31*w+28*w*w-9*sin(6*u);
    const bottom=top+(825-top)*k**.82;
    const waves=sin(v*37+4*w+3*w*w)+.4*sin(v*74-6*u);
    const z=184+38*k+37*sin(PI*v)*k+6*waves*k-15*w-30*abs(w)**12;
    const t=1-v;
    return point(x,top+(bottom-top)*t,z,.93+.075*waves,
      355+210*w,608+23*w+19*w*w+165*t*k);
  });
  cloth.finish();

  // Small ruffled flower heads, resting in the hollow behind the trunk.
  // Keep the colour variations of the actual petals on each whorl.
  const flowers=batch(T,group,silk);
  for(const [x,y,r] of [[418,515,23],[442,505,11],[472,516,9],[183,510,12],[194,524,8]]){
    const d=x<250?176:284;
    flowers.grid(38,15,(u,v)=>{
      const a=tau*u,b=PI*(v-.5);
      const frill=cos(9*a+4*b)*.12+.09*sin(19*b+3*a);
      const q=r*(1+frill)*cos(b);
      const dx=q*sin(a),dy=-r*(1+frill)*sin(b);
      return point(x+dx,y+dy,d+q*cos(a),.87+frill,x+.83*dx,y+.83*dy);
    });
  }
  flowers.finish();
}

// A small carved mouse looking up the axis of the porch, towards -Z.
// The reference does not resolve the mount, so its scale is interpretive.
export function mushika(T,hall,granite,stone,deck,z){
  const top=deck+.244;
  mould(stone,[0,z,0],[[deck,.32,.418,.68],[deck+.048,.32,.418,1],
    [deck+.065,.302,.4,1],[deck+.09,.267,.367,.72],[deck+.163,.267,.367,.98],
    [deck+.19,.293,.391,.73],[top-.014,.31,.412,1],[top,.304,.407,1],
    [top,0,0,.92]],[0,0,1,1],5,.24);
  const mat=polished(T,granite,0x605955);
  const mouse=batch(T,hall,mat);
  const pt=(x,y,d,l=1)=>[x,top+y,z+d,(x+.8*d)*1.35,(y-.5*d)*1.35,l*(.63+.37*min(1,6*y))];
  const body=[[.309,.12,0,0],[.29,.121,.07,.079],[.25,.125,.114,.105],
    [.18,.139,.154,.135],[.092,.157,.161,.152],[.038,.186,.144,.152],
    [-.023,.22,.124,.14],[-.065,.263,.111,.136],[-.102,.298,.098,.115],
    [-.124,.313,.112,.12],[-.158,.323,.115,.108],[-.203,.329,.095,.088],
    [-.246,.332,.075,.065],[-.29,.342,.046,.037],[-.322,.352,.022,.021],[-.331,.354,0,0]];
  mouse.grid(32,body.length-1,(u,v)=>{
    const [d,y,w,r]=body[Math.round(v*(body.length-1))];
    return pt(w*sin(tau*u),y+r*cos(tau*u),d,.85+.32*cos(tau*u));
  });
  function oval(x,y,d,w,h,r,l=1,lean=0){
    mouse.grid(12,9,(u,v)=>{
      const a=tau*u,b=PI*(v-.5);
      return pt(x+w*sin(a)*cos(b),y+h*sin(b),d+r*cos(a)*cos(b)+lean*sin(b),l);
    });
  }
  oval(0,.354,-.32,.028,.025,.023,.38);
  for(const s of [-1,1]){
    oval(.115*s,.108,.107,.071,.112,.136,.87);
    oval(.11*s,.027,-.016,.05,.03,.118);
    oval(.069*s,.105,-.113,.048,.114,.046,.95,.056);
    oval(.07*s,.021,-.187,.04,.02,.058);
    oval(.09*s,.353,-.208,.014,.017,.014,.23);
    // Concave ears with a thick rolled rim and a stone web at the root.
    const rim=[[0,.022],[.75,.009],[1,-.014],[.97,-.03],[.82,-.034],[.66,-.024],[.42,-.008],[0,0]];
    mouse.grid(20,rim.length-1,(u,v)=>{
      const [r,h]=rim[Math.round(v*(rim.length-1))],a=tau*u;
      return pt(s*(.092+.024*r*cos(a)+.049*r*sin(a)),.407+.06*r*cos(a),
        -.131+h+.047*r*sin(a),.57+.47*r);
    });
  }
  const curve=new T.CatmullRomCurve3([[0,.109,.254],[.02,.04,.315],[.117,.018,.331],
    [.207,.016,.239],[.22,.016,.047],[.244,.013,-.05],[.231,.01,-.13]]
    .map(p=>new T.Vector3(...p)));
  mouse.grid(8,30,(u,v)=>{
    const {x,y,z:d}=curve.getPoint(v),t=curve.getTangent(v),r=.021*(1-.81*v);
    return pt(x+t.z*r*cos(tau*u),y+r*sin(tau*u),d-t.x*r*cos(tau*u));
  });
  mouse.finish();
}
