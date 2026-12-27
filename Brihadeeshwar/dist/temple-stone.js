// Keep the vertices at every change of course even on small displays.
// Only the horizontal sampling of fine relief varies with screen density.
export function batch(T,parent,material){
  const p=[],uv=[],light=[],tri=[];
  const budget=matchMedia('(pointer:coarse)').matches?.68:1;
  function grid(nx,ny,at){
    nx=nx>10?Math.ceil(nx*budget):nx;
    const start=p.length/3;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const [x,y,z,s,t,l=1]=at(i/nx,j/ny);
      p.push(x,y,z);uv.push(s,1-t);light.push(l,l,l);
      const k=start+i+(nx+1)*j;
      if(i&&j)tri.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);
    }
  }
  function finish(){
    const geometry=new T.BufferGeometry();
    for(const [name,values,size] of [['position',p,3],['uv',uv,2],['color',light,3]])
      geometry.setAttribute(name,new T.Float32BufferAttribute(values,size));
    geometry.setIndex(tri);
    geometry.computeVertexNormals();
    material.vertexColors=true;
    const mesh=new T.Mesh(geometry,material);
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
  }
  return {grid,finish};
}

const {PI,sin,cos,abs,min,max,sqrt,pow}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
// Balance reflected colour across daylight, hazy and backlit source images.
// Bump is secondary to physical relief. Never displace the masonry by its
// photographic brightness, which would turn cast shadows into cavities.
export function stonePhoto(T,map,exposure,black,granite,contrast=1){
  const m=new T.MeshStandardMaterial({map,roughness:.91,side:T.DoubleSide,
    bumpMap:map,bumpScale:.026,emissiveMap:map,emissive:0x724828});
  m.onBeforeCompile=shader=>{
    shader.uniforms.mineralMap={value:granite};
    shader.vertexShader='varying vec3 cutPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n cutPosition = position;');
    shader.fragmentShader='uniform sampler2D mineralMap; varying vec3 cutPosition;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 src = mix(vec3(.19),texture2D(map,vMapUv).rgb,${contrast.toFixed(3)});
      float y = dot(src,vec3(.38,.5,.12));
      float level = max(0.0,(y-${black.toFixed(4)})*${exposure.toFixed(3)});
      float patina = clamp(src.r-src.g,-.1,.16);
      vec3 grain = vec3(.89,.515,.258) + vec3(.17,-.013,-.11)*patina;
      vec2 stoneUV = vec2(cutPosition.x+cutPosition.z*.817,cutPosition.y+.21*cutPosition.z);
      float quartz = texture2D(mineralMap,stoneUV*.64).g;
      float stain = texture2D(mineralMap,stoneUV*.113).r;
      // Preserve carving contrast but limit differences in direct sun between photos.
      float stoneValue = (.104 + .91*level/(.49+level))*(.765+.54*quartz+.405*stain);
      diffuseColor.rgb *= grain*stoneValue;
    `).replace('#include <emissivemap_fragment>',`
      totalEmissiveRadiance *= stoneValue * (.29 + .67 * vColor.r);
    `);
  };
  m.customProgramCacheKey=()=> 'temple-granite-'+exposure+'-'+black+'-'+contrast;
  return m;
}

// A turned or polygonal section. Each row is [elevation, half-width,
// half-depth, ambient light]. Returns and undersides use their own vertices.
export function mould(batch,origin,rows,uv,steps=4,roundness=.18,byHeight=false){
  const [x,z,angle]=origin,c=cos(angle),s=sin(angle);
  const [l,t,r,b]=uv;
  const power=a=>Math.sign(a)*pow(abs(a),roundness);
  for(let k=0;k<4;k++){
    const a=k*PI/2,ca=Math.round(cos(a)),sa=Math.round(sin(a));
    batch.grid(steps,rows.length-1,(u,v)=>{
      const q=v*(rows.length-1),i=min(rows.length-2,Math.floor(q)),f=q-i;
      const [y,w,d,ao]=rows[i].map((value,j)=>mix(value,rows[i+1][j],f));
      const p=2*u-1,ax=roundness===1?sin(p*PI/4):p*pow(.5,roundness*.5);
      const az=roundness===1?cos(p*PI/4):power(sqrt(max(0,1-pow(abs(ax),2/roundness))));
      const dx=(ax*ca+az*sa)*w,dz=(az*ca-ax*sa)*d;
      const ty=byHeight?(y-rows[0][0])/(rows.at(-1)[0]-rows[0][0]):v;
      return [x+c*dx+s*dz,y,z-s*dx+c*dz,mix(l,r,u),mix(b,t,ty),ao];
    });
  }
}

export const crop=(w,h)=>(l,t,r,b)=>[l/w,t/h,r/w,b/h];
