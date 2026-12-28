// Batched turned metal, stone, silk and flowers. The axes here are local
// to the shrine, with +Z towards its doorway and zero at the finished floor.
const {sin,cos,PI,max,min}=Math, tau=2*PI;
export const gold=0xe6b864,bronze=0x99602e,black=0x393637,cream=0xffebb9,red=0xb21929;
export function atelier(T,parent,name,x,y,z,scale=1,grain){
  const group=new T.Group();group.name=name;
  group.position.set(x,y,z);group.scale.setScalar(scale);parent.add(group);
  const curves=new Map(),color=new T.Color();
  function grid(kind,tint,n,m,at){
    if(!curves.has(kind))curves.set(kind,{p:[],c:[],idx:[]});
    const {p,c,idx}=curves.get(kind),base=p.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [x,y,z,l=1,col=tint]=at(i/n,j/m,j);
      p.push(x,y,z);
      color.set(col).multiplyScalar(l);c.push(color.r,color.g,color.b);
      const k=base+j*(n+1)+i;
      if(i&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
    }
  }
  // Each ring can move off axis, for turned heads, cloth and bent limbs.
  function turn(kind,col,x,y,z,rows,n=24,shape){
    grid(kind,col,n,rows.length-1,(u,v,j)=>{
      const [h,w,d=w,cx=0,cz=0,l=1]=rows[j],a=tau*(u-.5);
      const p=[x+cx+w*sin(a),y+h,z+cz+d*cos(a),l];
      return shape?shape(p,a,v,j):p;
    });
  }
  function bead(kind,col,x,y,z,w,h=w,d=w,n=10){
    grid(kind,col,n,Math.max(4,n/2),(u,v)=>{
      const a=u*tau,b=v*PI;
      return [x+w*sin(b)*sin(a),y-h*cos(b),z+d*sin(b)*cos(a),.67+.33*v];
    });
  }
  function wire(kind,col,points,r,n=16,sides=7){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const frames=path.computeFrenetFrames(n,false);
    const sample=path.getSpacedPoints(n);
    grid(kind,col,sides,n,(u,v,j)=>{
      const a=u*tau,q=typeof r==='function'?r(v):r;
      const p=sample[j].clone().addScaledVector(frames.normals[j],q*cos(a))
        .addScaledVector(frames.binormals[j],-q*sin(a));
      return [p.x,p.y,p.z];
    });
    return path;
  }
  function chain(points,r,count,flower=false){
    const kind=flower?'silk':'metal';
    const path=wire(kind,flower?0x6b3616:bronze,points,r*.51,count,5);
    const line=path.getSpacedPoints(count);
    line.forEach(({x,y,z},j)=>{
      const col=flower?(j%15<3?red:j%15===3?gold:cream):gold;
      bead(kind,col,x,y,z,r,r,r,6);
      if(flower)for(let k=0;k<4;k++){
        const a=k*PI/2+j*.88;
        bead(kind,col,x+r*.67*cos(a),y+r*.68*sin(a),z+r*.34,r*.62,r*.6,r*.71,6);
      }
    });
  }
  function lamp(x,y,z,h){
    contact(x,z,h*.227,h*.216,y+.003);
    turn('metal',bronze,x,y,z,[[0,0],[0,.136],[.022,.143],[.04,.132],[.058,.092],
      [.083,.079],[.124,.041],[.173,.039],[.18,.055],[.22,.054],[.233,.028],
      [.51,.022],[.535,.045],[.549,.04],[.56,.025],[.653,.024],[.677,.044],
      [.699,.05],[.713,.043],[.735,.062],[.78,.136],[.798,.152],[.822,.148],
      [.81,.116],[.798,.029],[.887,.028],[.908,.047],[.935,.042],[1,0]]
      .map(([a,r])=>[a*h,h*r]),32,(p,a,v,j)=>{
        if(j>=18&&j<=21){
          const lip=h*.037*max(0,cos(5*a))**6;
          p[0]+=lip*sin(a);p[2]+=lip*cos(a);
        }
        p[3]=.82+.25*cos(j*4);return p;
      });
    for(let j=0;j<5;j++){
      const a=j*tau/5,b=x+.16*h*sin(a),c=z+.16*h*cos(a);
      turn('fire',0xffc032,b,y+.81*h,c,[[0,.006],[.019,.014],[.032,.012],[.058,.006],[.083,0]]
        .map(([dy,r])=>[dy*h,r*h,r*h,h*dy*dy*1.2]),8,(p,a,v)=>[...p.slice(0,3),v<.6?3.6:1.4,v<.6?0xffe49e:0xff8613]);
    }
  }
  // Short contact shadows at the feet of each lamp and under the altar.
  function contact(x,z,w,d,y=.003){
    grid('contact',0xffffff,24,4,(u,v)=>[x+sin(tau*u)*v*w,y,z+cos(tau*u)*v*d,1-v*v]);
  }
  function finish(){
    for(const [kind,{p,c,idx}] of curves){
      const geo=new T.BufferGeometry();
      for(const [id,a] of [['position',p],['color',c]])geo.setAttribute(id,new T.Float32BufferAttribute(a,3));
      geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
      const metal=kind==='metal',silk=kind==='silk',fire=kind==='fire';
      if(kind==='contact'){
        const opacity=new T.MeshBasicMaterial({color:0x140b07,transparent:true,
          depthWrite:false,side:T.DoubleSide,vertexColors:true});
        geo.setAttribute('color',new T.Float32BufferAttribute(c.flatMap((f,i)=>i%3?[]:[1,1,1,.71*f**3]),4));
        group.add(new T.Mesh(geo,opacity));continue;
      }
      const m=fire?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):
        new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
          metalness:metal?.63:.055,roughness:metal?.31:silk?.85:.41});
      if(!fire){
        // A warm reflected band from the lamps, evaluated on the carved
        // surface. No extra lights affecting the rest of the courtyard.
        m.onBeforeCompile=shader=>{
          if(grain){
            shader.uniforms.iconStone={value:grain};
            shader.vertexShader='varying vec3 localP;\n'+shader.vertexShader.replace('#include <begin_vertex>',
              '#include <begin_vertex>\n localP=position;');
            shader.fragmentShader='uniform sampler2D iconStone; varying vec3 localP;\n'+shader.fragmentShader.replace(
              '#include <roughnessmap_fragment>',`
              #include <roughnessmap_fragment>
              vec2 coord=vec2(localP.x+.623*localP.z,localP.y+.448*localP.z);
              float wear = texture2D(iconStone,coord*1.46).g;
              float speck = texture2D(iconStone,coord*5.1).r;
              roughnessFactor=clamp(roughnessFactor+(speck-.25)*.37,.22,.93);
              diffuseColor.rgb*=.77+.54*wear+.34*speck;
              `);
          }
          shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
            float wrapLight = .52+.48*dot(normal,normalize(vec3(.54,.38,.75)));
            float glint=pow(max(0.,dot(reflect(normalize(-vViewPosition),normal),normalize(vec3(-.29,.46,.83)))),12.);
            vec3 honey=vec3(1.,.70,.39);
            outgoingLight+=honey*(diffuseColor.rgb*(.13+wrapLight*${metal?'.42':'.3'})+
               glint*${metal?'.34':silk?'.005':'.047'});
            #include <opaque_fragment>`);
        };
        m.customProgramCacheKey=()=>'sanctum-'+kind+!!grain;
      }
      const mesh=new T.Mesh(geo,m);mesh.name=name+' '+kind;
      mesh.receiveShadow=!fire;group.add(mesh);
    }
  }
  return {group,grid,turn,bead,wire,chain,lamp,contact,finish};
}
