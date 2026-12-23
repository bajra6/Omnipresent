import {crown} from './maratha-reliefs.js';

const PI=Math.PI, center=108, front=3, spring=6.39, radius=2.03;

// The Maratha gateway and Keralantakan tower are separate buildings.
// Dimensions are estimated from the opening and the east elevation photos.
export function buildMaratha(T,root,block,materials){
  const gate=new T.Group();
  gate.name='Maratha entrance';
  gate.position.z=center;
  root.add(gate);
  const finish=new T.TextureLoader().load(new URL('./textures/maratha-plaster.jpg',import.meta.url).href);
  finish.colorSpace=T.SRGBColorSpace;
  finish.wrapS=finish.wrapT=T.RepeatWrapping;
  finish.anisotropy=8;
  const lime=new T.MeshStandardMaterial({
    map:finish,bumpMap:finish,bumpScale:.012,color:0xd4e5e8,roughness:.94
  });
  // Recesses inside the tunnel see much less sky than the east facade.
  lime.onBeforeCompile=shader=>{
    const varying='varying vec3 gatePoint;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ngatePoint=(modelMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float edge=abs(gatePoint.z-108.);
      float inside=(1.-smoothstep(2.02,2.4,abs(gatePoint.x)))*(1.-smoothstep(.65,3.02,edge));
      float damp=1.-smoothstep(.0,1.35,gatePoint.y);
      float wash=texture2D(map, vMapUv*.425+vec2(.7,.23)).g;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.58,.12))),.31);
      float drip=texture2D(map,vMapUv*vec2(6.,.65)).r;
      float streak=(1.-smoothstep(.0,.74,abs(gatePoint.y-6.32)))*max(0.,.64-drip);
      diffuseColor.rgb*=mix(.85,1.27,wash)*(1.-.52*damp)*(1.-.69*inside)*(1.-.8*streak);
    `);
  };
  const chisel=materials.trim.clone();
  chisel.color.set(0xa9a092);
  chisel.normalScale.setScalar(.34);
  const patina=chisel.clone();
  patina.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=vMapUv*vec2(2.,.8);
      float weather=texture2D(map,p).g*.54+texture2D(map,p*3.5).g*.46;
      float flakes=smoothstep(.31,.47,weather);
      diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.57,.62,.69),
        vec3(.37,.34,.29)*(.54+weather),flakes);
    `);
  };
  const black=new T.MeshStandardMaterial({color:0x241e1a,roughness:.76,metalness:.25});
  const dark=lime.clone();dark.color.set(0x675349);
  const lip=lime.clone();lip.color.set(0xd5e4e6);
  const wall=materials.wall.clone();wall.color.set(0x908786);
  const glass=new T.MeshStandardMaterial({color:0x9f9889,roughness:.32,metalness:.25});
  function add(g,m,x=0,y=0,z=0){
    const obj=new T.Mesh(g,m);
    obj.position.set(x,y,z);
    obj.castShadow=obj.receiveShadow=true;
    gate.add(obj);
    return obj;
  }
  // Meter-scaled UVs for the front faces, returns and barrel soffit.
  function stone(g,m,x=0,y=0,z=0){
    const {position:p,normal:n,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const a=p.getX(i)+x,b=p.getY(i)+y,c=p.getZ(i)+z;
      const unit=m===chisel?2.4:m===wall?8:5.85;
      if(Math.abs(n.getZ(i))>.65)uv.setXY(i,(a+.16*c)/unit,b/unit);
      else if(Math.abs(n.getY(i))>.7)uv.setXY(i,a/unit,-c/unit);
      else uv.setXY(i,c/unit,b/unit);
    }
    return add(g,m,x,y,z);
  }
  function box(x,y,z,w,h,d,m=lime){
    return stone(new T.BoxGeometry(w,h,d),m,x,y,z);
  }
  function solid(path,width,z,m=lime,bevel=.012){
    const geom=new T.ExtrudeGeometry(path,{depth:width,curveSegments:42,bevelEnabled:bevel>0,
      bevelThickness:bevel,bevelSize:bevel,bevelSegments:2});
    return stone(geom,m,0,0,z);
  }
  function molding(points,r,m){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return stone(new T.TubeGeometry(path,points.length*2,r,10,false),m);
  }
  // A full tunnel including the curved intrados. The lower edges of the
  // ogee shoulders terminate in inward-turning scrolls and bull pedestals.
  const facade=new T.Shape();
  facade.moveTo(-7.84,0);
  facade.lineTo(-radius,0);
  facade.lineTo(-radius,spring);
  facade.absarc(0,spring,radius,PI,0,true);
  facade.lineTo(radius,0);
  facade.lineTo(7.84,0);
  const shoulder=[ [2.92,8.25],[4.09,8.25],[4.54,8.01],[4.99,7.28],
    [5.48,6.84],[6.19,6.62],[6.62,6.72],[6.83,6.97],[7.84,6.97] ];
  const curve=new T.SplineCurve(shoulder.map(([x,y])=>new T.Vector2(x,y))).getPoints(80);
  for(const p of [...curve].reverse()) facade.lineTo(p.x,p.y);
  facade.lineTo(1.94,8.25);
  facade.lineTo(1.94,8.91);
  facade.lineTo(.95,8.91);
  facade.lineTo(.95,9.08);
  facade.lineTo(-.95,9.08);
  facade.lineTo(-.95,8.91);
  facade.lineTo(-1.94,8.91);
  facade.lineTo(-1.94,8.25);
  for(const p of curve)facade.lineTo(-p.x,p.y);
  facade.closePath();
  solid(facade,front*2,-front,lime,.016);
  for(const s of [-1,1]){
    block(s*(7.84+radius)/2,center,7.84-radius,front*2);
    // Profiled side cornices and the shallow rectangular panels at the jambs.
    for(const side of [-1,1]){
      const z=side*front;
      box(s*4.94,spring-.06,z,5.81,.12,.19);
      box(s*3.25,5.4,z,2.38,.049,.063,lip);
      box(s*4.46,5.86,z,.052,.94,.069);
      box(s*3.045,7.29,z,.063,1.82,.082,lip);
      for(const [offset,r] of [[.0,.053],[-.1,.022]]){
        molding(curve.map(p=>[s*p.x,p.y+offset,z+side*.04]),r,lip);
      }
      const spiral=[];
      for(let j=0;j<=48;j++){
        const a=-PI*.5+PI*2.1*j/48,r=.235-.182*j/48;
        spiral.push([s*(6.50+r*Math.cos(a)),6.905+r*Math.sin(a),z+side*.077]);
      }
      molding(spiral,.046,lip);
    }
    // Outer enclosure and the lower, weather-darkened defensive walls.
    box(s*28,2.35,-.44,40.38,4.7,1.46,wall);
    box(s*28,5.02,-.44,40.4,.64,1.44,chisel);
    box(s*28,5.38,-.44,40.45,.155,1.62,chisel);
    block(s*10.05,center-.44,4.43,1.46);
    box(s*12,1.43,-8,.85,2.86,16,wall);
    box(s*12,2.9,-8,1.02,.15,16,chisel);
    block(s*12,center-8,.85,16);
    for(let i=0;i<10;i++)box(s*(8.35+1.26*i),4.48,.303,.11,.14,.035,black);
    box(s*7.31,6.83,front-.24,1.095,.27,.62);
    box(s*7.31,6.962,front-.24,1.15,.065,.73,lip);
    box(s*3.78,8.14,front-.185,.885,.14,.57);
    box(s*2.69,8.232,front-.18,1.38,.105,.58,lip);
    box(s*1.5,8.851,front-.18,1.415,.1,.58,lip);
  }
  box(0,9.005,front-.125,1.91,.076,.55,lip);
  for(const s of [-1,1]){
    for(const [dr,r,m] of [[.017,.036,lip],[.083,.033,lime],[.406,.036,lip]]){
      const points=Array.from({length:97},(_,j)=>{
        const a=PI*j/96;
        return [(radius+dr)*Math.cos(a),spring+(radius+dr)*Math.sin(a),s*(front+.028)];
      });
      molding(points,r,m);
    }
  }
  crown(T,gate,lime,front,spring,radius);

  // Open guard pavilions, each with an arched doorway on three sides.
  function guard(x){
    const z=front+1.07;
    const opening=new T.Shape();
    opening.moveTo(-1.092,0);opening.lineTo(-.545,0);
    opening.lineTo(-.545,1.635);
    opening.bezierCurveTo(-.545,1.94,-.38,2.13,0,2.265);
    opening.bezierCurveTo(.38,2.13,.545,1.94,.545,1.635);
    opening.lineTo(.545,0);opening.lineTo(1.092,0);
    opening.lineTo(1.092,2.58);opening.lineTo(-1.092,2.58);
    opening.closePath();
    for(const s of [0,-1,1]){
      const panel=solid(opening,.205,0,lime,.012);
      panel.position.set(x+s*.892,0,z+(s===0?.892:0));
      panel.rotation.y=s*PI/2;
    }
    box(x,1.23,z-.986,2.12,2.46,.195,dark);
    box(x,2.529,z,2.24,.1,2.24);
    box(x,2.625,z,2.34,.132,2.34,chisel);
    box(x,2.754,z,2.53,.154,2.53,chisel);
    box(x,2.858,z,2.41,.056,2.41,chisel);
    const profile=[[1.02,0],[1.01,.07],[.96,.105],[.95,.151],[.918,.185]];
    for(let i=1;i<24;i++){
      const a=i/23*PI/2;
      profile.push([.918*Math.cos(a),.185+.762*Math.sin(a)]);
    }
    const lathe=(pts,base)=>{
      const g=new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),56);
      if(x>0)g.rotateY(2.14);
      return add(g,patina,x,base,z);
    };
    lathe(profile,2.88);
    lathe([[.21,0],[.21,.06],[.135,.086],[.095,.15],[.132,.185],[.144,.24],
      [.071,.303],[.047,.409],[.071,.437],[.052,.464],[0,.524]],3.80);
    // Keep the three doorways traversable while blocking the four piers.
    for(const a of [-1,1])for(const b of [-1,1]){
      block(x+a*.818,center+z+b*.818,.553,.553);
    }
    block(x,center+z-.986,2.12,.195);
  }
  for(const s of [-1,1])guard(s*3.81);
  // Present-day open iron gates folded back along the jambs.
  for(const s of [-1,1]){
    const x=s*(radius-.079);
    for(const y of [.19,1.01,2.24,2.58])box(x,y,1.45,.052,.052,2.77,black);
    for(let i=0;i<=19;i++)box(x,1.37,.07+i*.145,.029,2.47,.029,black);
    for(const z of [.07,2.83])box(x,1.32,z,.084,2.64,.084,black);
    block(x,center+1.45,.12,2.82);
  }
  for(const z of [-2.31,-1.16,0,1.16,2.31]){
    box(0,spring+radius-.14,z,.023,.34,.023,black);
    add(new T.CylinderGeometry(.06,.075,.204,12),black,0,spring+radius-.349,z);
    add(new T.CylinderGeometry(.066,.055,.033,12),glass,0,spring+radius-.467,z);
  }
  // The small floodlight in the photographs is fixed behind the crest.
  box(0,10.42,front-.33,.046,2.82,.055,black);
  box(0,11.64,front-.306,.39,.242,.118,black).rotation.x=.21;
  box(0,11.64,front-.24,.321,.179,.016,glass).rotation.x=.21;
}
