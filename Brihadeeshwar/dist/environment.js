export function buildEnvironment(T,scene) {
  let seed=84619;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const ctx=canvas.getContext('2d');
  const pixels=ctx.createImageData(1024,1024);
  const fields=[8,32,128].map(size=>({size,values:Float32Array.from({length:size*size},random)}));
  function noise(field,x,y) {
    const {size,values}=field,u=x*size/1024,v=y*size/1024;
    const i=u|0,j=v|0, a=u-i,b=v-j;
    const at=(p,q)=>values[(q%size)*size+(p%size)];
    return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b;
  }
  const stone=Array.from({length:128},()=>random()*16);
  for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){
    const row=y>>6,sx=(x+(row%2)*64)%1024;
    const offset=noise(fields[1],x,y)*1.6,edge=Math.min(sx%128,128-sx%128,y%64,64-y%64);
    let value=119+stone[row*8+(sx>>7)]+noise(fields[0],x,y)*23+noise(fields[1],x,y)*16+noise(fields[2],x,y)*14+random()*11;
    if(edge<1+offset)value-=31;else if(edge<3+offset)value+=9;
    const p=(y*1024+x)*4;pixels.data[p]=value+11;pixels.data[p+1]=value+3;pixels.data[p+2]=value-8;pixels.data[p+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(19,19);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const ground=new T.Mesh(new T.PlaneGeometry(255,255),new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.085,roughness:.91}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const hemi=new T.HemisphereLight(0xe3edff,0xb49c7b,1.58);scene.add(hemi);
  const sun=new T.DirectionalLight(0xffe5b6,2.55);sun.position.set(-48,63,41);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-75,right:75,top:78,bottom:-78,near:1,far:205});sun.shadow.normalBias=.055;sun.shadow.bias=-.00025;scene.add(sun);
  scene.fog=new T.FogExp2(0xe3d4b8,.0026);
  const sky=new T.Mesh(new T.SphereGeometry(350,32,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{warm:{value:1}},vertexShader:`
  varying vec3 dir;
  void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`
  varying vec3 dir;uniform float warm;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
  void main(){vec3 n=normalize(dir);float h=max(n.y,0.);vec3 c=mix(mix(vec3(.85,.87,.84),vec3(.96,.86,.70),warm),vec3(.32,.56,.72),pow(h,.54));vec2 uv=n.xz/(h+.09)*1.3;
  float cloud=noise(uv)*.54+noise(uv*2.1)*.26+noise(uv*4.3)*.14+noise(uv*8.7)*.06;
  c=mix(c,vec3(.96,.94,.88),smoothstep(.51,.77,cloud)*smoothstep(.0,.19,h)*.68);
  float glow=max(dot(n,normalize(vec3(-48.,63.,41.))),0.);c+=vec3(.21,.16,.09)*pow(glow,12.);gl_FragColor=vec4(c,1.);}`}));
  scene.add(sky);
  // Palms outside the enclosure silhouette the low horizon.
  const trunks=[],fronds=[],dummy=new T.Object3D();
  for(let i=0;i<85;i++){
    let x=(random()-.5)*168,z=(random()-.5)*185;
    if(Math.abs(x)<52&&Math.abs(z)<69){if(i%2)x=(x<0?-1:1)*(53+random()*21);else z=(z<0?-1:1)*(69+random()*18);}
    const h=6+random()*7;dummy.position.set(x,h*.5,z);dummy.rotation.set(0,0,0);dummy.scale.set(.22,h,.22);dummy.updateMatrix();trunks.push(dummy.matrix.clone());
    for(let k=0;k<10;k++){const a=k*.627+random()*.3;dummy.position.set(x,h,z);dummy.rotation.set(0,a,0);dummy.scale.setScalar(.7+random()*.5);dummy.updateMatrix();fronds.push(dummy.matrix.clone());}
  }
  function instances(geometry,material,matrices){const m=new T.InstancedMesh(geometry,material,matrices.length);matrices.forEach((v,i)=>m.setMatrixAt(i,v));scene.add(m);}
  instances(new T.CylinderGeometry(.68,1,1,7),new T.MeshLambertMaterial({color:0x7b6c51}),trunks);
  const verts=[];
  for(let i=0;i<19;i++){let u=i/19,x=u*4,y=1.35*Math.sin(Math.PI*u)-u*.9,w=.55*Math.sin(Math.PI*(.09+u*.88));for(const side of [-1,1])verts.push(x,y,0,x+.13,y+.04,0,x+.48,y-.28,side*w);}
  const leaf=new T.BufferGeometry();leaf.setAttribute('position',new T.Float32BufferAttribute(verts,3));leaf.computeVertexNormals();instances(leaf,new T.MeshLambertMaterial({color:0x526037,side:T.DoubleSide}),fronds);
  return festival=>{sky.material.uniforms.warm.value=festival?1:0;sun.color.setHex(festival?0xffe4b9:0xfff2dd);sun.intensity=festival?2.55:2.22;};
}
