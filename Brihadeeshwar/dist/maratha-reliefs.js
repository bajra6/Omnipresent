// Iconography reference: AMJ ShotS, "Fascinating Marvels of Dravidian
// Architecture – Part 3 (Thanjavur Big Temple)", DSC_0132.
// Original reconstructed artwork, not a scan. Atlas rectangles
// use pixel coordinates from the upper left. The colour key is used only
// during mesh construction. The finished objects have opaque faces and sides.
const niches=[
  ['Brahma',4,397,-2.69,8.25,1.34,1.76],
  ['Ganesha',398,792,-1.49,8.86,1.37,1.85],
  ['Shiva and Parvati',793,1379,0,9.02,1.86,2.25],
  ['Kartikeya',1380,1770,1.49,8.86,1.37,1.85],
  ['Vishnu',1771,2170,2.69,8.25,1.34,1.76],
];

function readAtlas(T,file,ready){
  new T.TextureLoader().load(new URL('./textures/'+file+'.webp',import.meta.url).href,source=>{
    const canvas=document.createElement('canvas');
    const w=canvas.width=source.image.width,h=canvas.height=source.image.height;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(source.image,0,0);
    const pixels=ctx.getImageData(0,0,w,h), data=pixels.data;
    const height=new Float32Array(w*h);
    for(let j=0;j<w*h;j++){
      const i=j*4,r=data[i],g=data[i+1],b=data[i+2];
      if(b>r+8 || g>r+10){
        height[j]=-1;
        // A stone-coloured bleed prevents blue seams at lower mip levels.
        data[i]=168;data[i+1]=124;data[i+2]=88;
      }else{
        height[j]=(.45*r+.45*g+.1*b)/255;
        data[i+1]=Math.min(g,r*.92);
        data[i+2]=Math.min(b,r*.8);
      }
    }
    ctx.putImageData(pixels,0,0);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=8;
    const material=new T.MeshStandardMaterial({
      map,bumpMap:map,bumpScale:.007,roughness:.96,color:0xdad1c7
    });
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float tone=dot(diffuseColor.rgb,vec3(.32,.57,.11));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(tone),.32)+vec3(.026,.016,.012);
      `);
    };
    ready({material,w,h,height});
    source.dispose();
  });
}

// Trace the silhouette on a grid and stitch its exposed edges to the back.
// The projecting frame, recessed sanctuary, figures and shallow surface
// carving each contribute separately to depth.
function relief(T,atlas,rect,cols,rows,project,profile){
  if(matchMedia('(pointer:coarse)').matches){
    cols=Math.round(cols*.7);
    rows=Math.round(rows*.7);
  }
  const [x0,y0,x1,y1]=rect,{w,h,height}=atlas;
  const pos=[],uv=[],tri=[],walls=[],edges=new Map(),stride=cols+1;
  const ids=new Int32Array(stride*(rows+1)).fill(-1);
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/rows,x=Math.round(x0+(x1-x0)*u),y=Math.round(y1-(y1-y0)*v);
    const k=y*w+x;
    if(height[k]<0) continue;
    let sum=0,count=0;
    for(let dy=-8;dy<=8;dy+=4)for(let dx=-8;dx<=8;dx+=4){
      const value=height[k+dy*w+dx];
      if(value>=0){sum+=value;count++;}
    }
    const z=profile(u,v,sum/count,height[k]);
    ids[j*stride+i]=pos.length/3;
    pos.push(...project(u,v,z),...project(u,v,0));
    uv.push(x/w,1-y/h,x/w,1-y/h);
  }
  function face(a,b,c){
    if(a<0||b<0||c<0) return;
    tri.push(a,b,c);
    for(const [p,q] of [[a,b],[b,c],[c,a]]){
      const key=Math.min(p,q)*pos.length+Math.max(p,q);
      if(!edges.delete(key)) edges.set(key,[p,q]);
    }
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const k=j*stride+i,a=ids[k],b=ids[k+1],c=ids[k+stride+1],d=ids[k+stride];
    if(a<0||c<0){face(a,b,d);face(b,c,d);}
    else {face(a,b,c);face(a,c,d);}
  }
  for(const [p,q] of edges.values())walls.push(q,p,p+1,q,p+1,q+1);
  for(let i=0;i<tri.length;i+=3)walls.push(tri[i]+1,tri[i+2]+1,tri[i+1]+1);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(tri.concat(walls));
  g.addGroup(0,tri.length,0);
  g.addGroup(tri.length,walls.length,1);
  g.computeVertexNormals();
  return g;
}

export function crown(T,gate,stucco,front,spring,radius){
  const smooth=T.MathUtils.smoothstep;
  const place=(name,g,material,x,y,z,mirror=false)=>{
    const m=new T.Mesh(g,[material,stucco]);
    m.name=name;
    m.position.set(x,y,z);
    if(mirror)m.scale.x=-1;
    m.receiveShadow=m.castShadow=true;
    gate.add(m);
  };
  readAtlas(T,'maratha-niches',atlas=>{
    for(const [name,left,right,x,base,width,tall] of niches){
      const center=x===0;
      const reliefDepth=(u,v,mean,detail)=>{
        const side=Math.abs(u-.5)*2;
        const edge=Math.hypot(side,Math.max(0,v-.59)*2.4);
        const frame=Math.max(smooth(edge,.62,.79),1-smooth(v,.045,.076));
        const body=center?Math.min(Math.abs(u-.361),Math.abs(u-.67))*3.5:side;
        const round=Math.sqrt(Math.max(0,1-(body*1.36)**2));
        const figure=smooth(mean,.245,.493)*(.12+.19*round);
        return .105+Math.max(.194*frame,figure)+.04*mean+.014*detail;
      };
      const g=relief(T,atlas,[left,2,right,719],center?106:76,130,
        (u,v,d)=>[(u-.5)*width,v*tall,d],reliefDepth);
      const forward=center ? .075 : Math.abs(x)<2 ? .04 : 0;
      place(name,g,atlas.material,x,base,front-.23+forward);
    }
  });
  readAtlas(T,'maratha-animals',atlas=>{
    const carvings=[
      ['Seated sage',[9,14,404,554],3.79,8.19,.85,1.03,.48],
      ['Heraldic lion',[405,38,728,554],6.22,6.63,.7,.85,.49],
      ['Reclining Nandi',[737,138,1296,554],7.32,6.97,1.09,.64,.59],
      ['Makara',[1299,157,1769,554],2.37,spring-.005,.55,.435,.24]
    ];
    for(const [name,rect,x,y,width,tall,depth] of carvings){
      const g=relief(T,atlas,rect,70,80,(u,v,d)=>[(u-.5)*width,v*tall,d],
        (u,v,mean,fine)=>depth*(.19+.55*Math.sqrt(4*u*(1-u))+.205*mean+.035*fine));
      for(const s of [-1,1])place(name,g,atlas.material,x*s,y,front-depth*.54,
        name==='Makara'?s>0:s<0);
    }
    // Three continuous runs of sixteen flame leaves and rosettes, bent
    // onto the actual extrados. Tangents point to the right at the apex.
    for(let span=0;span<3;span++){
      const g=relief(T,atlas,[1,589,1772,880],320,44,(u,v,d)=>{
        const a=Math.PI*(.974-.948*(span+u)/3),r=radius+.082+.564*v;
        return [r*Math.cos(a),r*Math.sin(a),d];
      },(u,v,l,q)=>.07+.043*l+.022*q+.032*Math.sin(Math.PI*v));
      place('Lotus and flame archivolt',g,atlas.material,0,spring,front+.006);
    }
  });
}
