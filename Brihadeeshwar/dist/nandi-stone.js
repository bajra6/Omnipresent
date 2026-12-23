// Local axes in metres. The carved base sits at y=0 and the muzzle faces -Z.
// A single signed field supplies both the sculpture and the contact surface
// for the cloth, collars and flowers.
export function carveNandi(T) {
  const step=.033, nx=105, ny=136, nz=212, plane=nx*ny;
  const x0=-52*step, y0=-.165, z0=-3.63;
  const field=new Float32Array(plane*nz).fill(5);
  const clamp=(n,limit)=>Math.max(0,Math.min(limit,n));

  // Smooth unions in a bounded neighbourhood of each chisel stroke.
  function stroke(x,y,z,rx,ry,rz,k,tilt=0,roll=0,cut=false) {
    const c=Math.cos(tilt), s=Math.sin(tilt), a=Math.cos(roll), b=Math.sin(roll);
    const pad=k+.09, ex=rx+Math.abs(b)*ry+pad, ey=ry+Math.abs(s)*rz+Math.abs(b)*rx+pad;
    const ez=rz+Math.abs(s)*ry+pad;
    const low=(p,r,o)=>Math.max(0,Math.floor((p-r-o)/step));
    const hx=clamp(Math.ceil((x+ex-x0)/step),nx-1), hy=clamp(Math.ceil((y+ey-y0)/step),ny-1);
    const hz=clamp(Math.ceil((z+ez-z0)/step),nz-1),lx=low(x,ex,x0),ly=low(y,ey,y0);
    for(let iz=low(z,ez,z0);iz<=hz;iz++){
      const dz=z0+iz*step-z;
      for(let iy=ly;iy<=hy;iy++){
        const dy=y0+iy*step-y, v=c*dy+s*dz, w=(c*dz-s*dy)/rz;
        let i=iz*plane+iy*nx+lx;
        for(let ix=lx;ix<=hx;ix++,i++){
          const dx=x0+ix*step-x,u=(a*dx+b*v)/rx,t=(a*v-b*dx)/ry;
          const r=Math.sqrt(u*u+t*t+w*w);
          const d=r*(r-1)/Math.sqrt((u/rx)**2+(t/ry)**2+(w/rz)**2+1e-9);
          const old=cut?-field[i]:field[i],h=Math.max(0,k-Math.abs(old-d));
          const m=Math.min(old,d)-h*h/(4*k);
          field[i]=cut?-m:m;
        }
      }
    }
  }

  // Load-bearing belly, haunches, withers and the sloping dewlap.
  stroke(0,.98,.14,1.19,1.21,2.56,.26);
  stroke(0,1.16,1.35,1.16,1.08,1.36,.31);
  stroke(0,.42,.03,1.09,.78,2.58,.18);
  stroke(0,.11,.04,1.17,.4,2.59,.1);
  stroke(0,1.36,-1.17,1.09,1.32,1.29,.32);
  stroke(0,2.24,-.15,.606,.72,.61,.105);
  stroke(0,2.19,-1.48,.86,1.36,.99,.26,-.23);
  stroke(0,1.14,-2.04,.53,1.32,.48,.14,-.05);
  // A high forehead, full jowls and an upturned, split upper muzzle.
  stroke(0,3.12,-1.91,.835,.80,.88,.2);
  stroke(0,3.18,-2.37,.68,.61,.91,.21,.16);
  stroke(0,3.24,-2.85,.645,.46,.5,.12);
  stroke(0,2.965,-2.74,.56,.265,.58,.065);
  for(const side of [-1,1]){
    const tool=(x,y,z,rx,ry,rz,k,tilt=0,roll=0,cut=false)=>
      stroke(side*x,y,z,rx,ry,rz,k,tilt,side*roll,cut);
    tool(.57,3.05,-2.04,.28,.49,.48,.1);
    tool(.295,3.26,-2.956,.387,.356,.392,.08);
    tool(.73,3.46,-2.235,.118,.132,.32,.056,.14);
    tool(.773,3.32,-2.284,.145,.128,.199,.035,0,0,true);
    tool(.445,3.315,-3.239,.113,.085,.165,.03,.36,.34,true);
    // Carved ears with a hollow under their folded rim and short horn buds.
    tool(.96,3.16,-1.76,.453,.16,.246,.085,-.35,-.35);
    tool(1.066,3.185,-1.945,.294,.092,.127,.03,0,-.37,true);
    tool(.459,3.78,-1.665,.172,.219,.181,.075,.32,-.33);
    // Upper arm, folded cannon bone, knee pad and hoof.
    tool(.935,.89,-1.48,.475,.54,.92,.1,.42);
    tool(1.007,.423,-2.034,.385,.641,.458,.082,.14);
    tool(.981,.203,-1.318,.396,.373,1.054,.048);
    tool(.976,.195,-.59,.344,.259,.38,.028);
    tool(.961,.864,1.41,.454,.807,1.064,.16,.18);
    tool(.995,.288,1.746,.42,.406,.864,.064);
    tool(1.097,.315,.694,.303,.33,.554,.05,-.29);
    tool(1.151,.33,.298,.263,.263,.33,.032,-.29);
    tool(1.354,.325,.308,.075,.034,.31,.018,-.29,0,true);
  }
  stroke(0,3.34,-3.33,.029,.28,.062,.017,0,0,true);
  stroke(0,3.022,-3.194,.648,.042,.303,.026,.115,0,true);
  for(let z=0;z<nz;z++) for(let y=0;y<6;y++) for(let x=0;x<nx;x++){
    const i=z*plane+y*nx+x;
    field[i]=Math.max(field[i],-.014-(y0+y*step));
  }

  function sample(x,y,z){
    const u=clamp((x-x0)/step,nx-1.001),v=clamp((y-y0)/step,ny-1.001),w=clamp((z-z0)/step,nz-1.001);
    const ix=u|0,iy=v|0,iz=w|0,i=ix+iy*nx+iz*plane;
    const a=u-ix,b=v-iy,c=w-iz;
    const row=j=>field[j]*(1-a)+field[j+1]*a;
    return (1-c)*((1-b)*row(i)+b*row(i+nx))+c*((1-b)*row(i+plane)+b*row(i+plane+nx));
  }

  // Surface nets. Share one vertex per crossing cell and join the four
  // incident cells around each crossing edge with consistent winding.
  const ids=new Int32Array(field.length),pos=[],faces=[],strides=[1,nx,plane];
  const corners=[0,1,nx,nx+1,plane,plane+1,plane+nx,plane+nx+1];
  // A diagonal pair of inside corners on one face would join four
  // triangles at a single edge. Resolve these sub-cell saddles before
  // extracting the mesh, moving the nearest sample across the zero set.
  for(let i=plane+nx+1;i<field.length-plane-nx-1;i++){
    if(Math.abs(field[i])>.1) continue;
    for(let axis=0;axis<3;axis++){
      const b=i+strides[axis],c=i+strides[(axis+1)%3],d=b+c-i;
      if(field[i]*field[b]>=0 || field[i]*field[c]>=0 || field[i]*field[d]<=0) continue;
      let nearest=i;
      for(const j of [b,c,d]) if(Math.abs(field[j])<Math.abs(field[nearest])) nearest=j;
      field[nearest]=-Math.sign(field[nearest])*.001;
    }
  }
  for(let z=0;z<nz-1;z++) for(let y=0;y<ny-1;y++) for(let x=0;x<nx-1;x++){
    const i=z*plane+y*nx+x, inside=field[i]<0;
    let j=1;
    while(j<8 && (field[i+corners[j]]<0)===inside) j++;
    if(j===8) continue;
    let vx=0,vy=0,vz=0,count=0;
    for(let axis=0;axis<3;axis++) for(let p=0;p<8;p++){
      if(p&(1<<axis)) continue;
      const idx=i+corners[p],d=field[idx],e=field[idx+strides[axis]];
      if((d<0)===(e<0)) continue;
      const t=d/(d-e);
      vx+=axis===0?t:p&1;
      vy+=axis===1?t:(p>>1)&1;
      vz+=axis===2?t:p>>2;
      count++;
    }
    const a=ids[i]=pos.length/3;
    pos.push(x0+(x+vx/count)*step,y0+(y+vy/count)*step,z0+(z+vz/count)*step);
    for(let axis=0;axis<3;axis++){
      if((field[i+strides[axis]]<0)===inside) continue;
      const u=strides[(axis+1)%3],v=strides[(axis+2)%3];
      const b=ids[i-u],c=ids[i-u-v],d=ids[i-v];
      if(inside) faces.push(a,b,c,a,c,d);
      else faces.push(a,d,c,a,c,b);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();

  // Sample occlusion in the grooves and at the underside of the sculpture.
  const tint=[],normals=geometry.attributes.normal.array;
  for(let i=0;i<pos.length;i+=3){
    const x=pos[i],y=pos[i+1],z=pos[i+2];
    let ao=1;
    for(const r of [.065,.17,.34]){
      const d=sample(x+normals[i]*r,y+normals[i+1]*r,z+normals[i+2]*r);
      ao-=.24*clamp(1-d/r,1);
    }
    ao*=.45+.55*clamp(y*5,1);
    tint.push(ao,ao,ao);
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  return {geometry,sample};
}
