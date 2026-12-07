// The courtyard's eastern approach is +Z. All dimensions are in metres.
// Original sculptural interpretation, with separate batches for masonry and cut stone.
export function buildArchitecture(THREE, scene) {
  const root = new THREE.Group();
  root.name = 'Brihadeeshwar temple complex';
  scene.add(root);
  const obstacles = [];
  const pi = Math.PI;
  const block = (x, z, w, d) => obstacles.push({minX:x-w/2, maxX:x+w/2, minZ:z-d/2, maxZ:z+d/2});
  let seed = 71421;
  const random = () => { seed = (Math.imul(seed,1664525) + 1013904223) >>> 0; return seed/4294967296; };
  function stoneTexture(jointed) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const field = ctx.createImageData(512,512);
    for (let i=0; i<field.data.length; i+=4) {
      const grain = random()+random()+random()-1.5;
      const v = 213+grain*29;
      field.data.set([v+3, v+1, v, 255],i);
    }
    ctx.putImageData(field,0,0);
    // Periodic cloudy mineral variation under the sharper flecks.
    for (let i=0;i<100;i++) {
      let x=random()*512,y=random()*512,r=4+random()*36;
      const value=random()>.55?'255,250,236':'73,63,54';
      for (const dx of [-512,0,512]) for (const dy of [-512,0,512]) {
        const cx=x+dx,cy=y+dy;
        if(cx+r<0 || cy+r<0 || cx-r>512 || cy-r>512) continue;
        const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
        g.addColorStop(0,'rgba('+value+',.15)'); g.addColorStop(1,'rgba('+value+',0)');
        ctx.fillStyle=g;ctx.fillRect(cx-r,cy-r,r*2,r*2);
      }
    }
    if (jointed) {
      const rows=[0,54,118,179,248,311,383,444,512];
      for(let row=0;row<rows.length-1;row++) {
        const y=rows[row],h=rows[row+1]-y;
        const joints=[0,115,261,369,512];
        const offset=row%2===0?19:83;
        for(let j=0;j<4;j++) {
          const x=joints[j]+offset,w=joints[j+1]-joints[j],t=random();
          for(const shift of [-512,0]) {
            ctx.fillStyle=t>.45?'rgba(255,238,208,'+(t*.09)+')':'rgba(76,68,57,'+((1-t)*.1)+')';
            ctx.fillRect(x+shift,y,w,h);
            ctx.fillStyle='rgba(47,42,34,.53)';
            ctx.fillRect(x+shift,y,1.45,h);
            ctx.fillStyle='rgba(255,251,232,.46)';
            ctx.fillRect(x+shift+1.45,y+1,1,h-1);
          }
        }
        ctx.fillStyle='rgba(37,31,25,.51)';ctx.fillRect(0,y,512,1.8);
        ctx.fillStyle='rgba(255,248,226,.56)';ctx.fillRect(0,y+1.8,512,1);
      }
    }
    const texture=new THREE.CanvasTexture(canvas);
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.anisotropy=4;
    texture.colorSpace=THREE.SRGBColorSpace;
    return texture;
  }
  // Use the renderer's standard material path for visible and shadow passes.
  function material(texture) {
    return new THREE.MeshStandardMaterial({
      map: texture, bumpMap: texture, bumpScale: .035, roughness: .94
    });
  }
  const materials={
    wall:material(stoneTexture(true)), trim:material(stoneTexture(false)),
    metal:new THREE.MeshStandardMaterial({roughness:.37,metalness:.61})
  };
  const sandstone='#ac8765', light='#c3a07b', ledge='#b39371', shadow='#70573f', ochre='#a77a51', pale='#cbb38d';
  const basalt='#4c4941', brass='#bc9250';
  const lathe=(points,sides)=>new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),sides);
  function frustum(top) {
    const points=[],indices=[];
    const lower=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
    const addFace=(a,b,c,d)=>{let i=points.length/3;points.push(...a,...b,...c,...d);indices.push(i,i+1,i+2,i,i+2,i+3);};
    for(let i=0;i<4;i++) {
      const a=lower[i],b=lower[(i+1)%4];
      addFace([b[0],-.5,b[1]],[a[0],-.5,a[1]],[a[0]*top,.5,a[1]*top],[b[0]*top,.5,b[1]*top]);
    }
    addFace([-.5*top,.5,-.5*top],[-.5*top,.5,.5*top],[.5*top,.5,.5*top],[.5*top,.5,-.5*top]);
    addFace([-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();return g;
  }
  // Rounded barrel roof profile for salas and the crown of the gopuram.
  function barrel() {
    const profile=new THREE.Shape();profile.moveTo(-.5,0);profile.bezierCurveTo(-.47,.30,-.35,.5,0,.5);
    profile.bezierCurveTo(.35,.5,.47,.30,.5,0);profile.closePath();
    const g=new THREE.ExtrudeGeometry(profile,{depth:1,bevelEnabled:false,curveSegments:4});
    g.translate(0,-.25,-.5);g.rotateY(pi/2);return g;
  }
  function archGeometry() {
    const shape=new THREE.Shape();shape.absarc(0,0,.5,0,pi,false);
    shape.lineTo(-.345,0);shape.absarc(0,0,.345,pi,0,true);shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:.25,bevelEnabled:false,curveSegments:6});
    g.translate(0,0,-.125); return g;
  }
  const geometries={
    box:new THREE.BoxGeometry(1,1,1), round:new THREE.SphereGeometry(.5,9,6),
    small:new THREE.SphereGeometry(.5,6,4), shaft:new THREE.CylinderGeometry(.5,.5,1,8),
    taper:new THREE.CylinderGeometry(.34,.5,1,8), slope:frustum(.82), pyramid:frustum(.4),
    barrel:barrel(), arch:archGeometry(),
    capital:lathe([[.34,-.5],[.30,-.26],[.47,.13],[.48,.27],[.40,.34],[.5,.45],[.5,.5]],8),
    dome:lathe([[.45,-.5],[.51,-.43],[.52,-.32],[.48,-.25],[.54,-.18],[.55,-.08],[.5,.10],[.39,.27],[.26,.37],[.14,.41],[.11,.5]],8),
    pot:lathe([[.35,-.5],[.24,-.29],[.5,.05],[.43,.21],[.2,.33],[.23,.41],[.02,.5]],8)
  };
  const batches=new Map(), dummy=new THREE.Object3D(), color=new THREE.Color();
  function put(form,x,y,z,w,h,d,shade=light,mat='trim',ry=0,rz=0,rx=0) {
    const key=form+' '+mat;
    if(!batches.has(key)) batches.set(key,{form,mat,matrices:[],colors:[]});
    dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix();
    const batch=batches.get(key);batch.matrices.push(dummy.matrix.clone());
    batch.colors.push(color.set(shade).clone().multiplyScalar(.965+random()*.07));
  }
  function face(cx,cz,yaw,r) {
    const s=Math.sin(yaw),c=Math.cos(yaw);
    return (form,u,y,v,w,h,d,col,mat,rot=0,rz=0,rx=0)=>put(form,cx+c*u+s*(r+v),y,cz-s*u+c*(r+v),w,h,d,col,mat,yaw+rot,rz,rx);
  }
  function courses(x,z,y,w,d,levels) {
    for(const [height,extra,col,form='box',mat='trim'] of levels) {
      put(form,x,y+height/2,z,w+extra,height,d+extra,col,mat);y+=height;
    }
    return y;
  }
  function plinth(x,z,y,w,d,h=1) {
    return courses(x,z,y,w,d,[[.20*h,1.0,shadow],[.34*h,1.15,ledge],[.18*h,.65,pale],
      [.61*h,.36,sandstone,'box','wall'],[.26*h,.74,light,'slope'],[.23*h,1.06,ledge],[.14*h,.60,shadow],[.24*h,.8,light]]);
  }
  // A shallow stone figure in the niche, with a crown, bent arms and flanking pilasters.
  function figure(f,u,y,a) {
    const piece=(type,x,dy,v,w,h,d,col,rz=0)=>f(type,u+x*a,y+dy*a,v*a,w*a,h*a,d*a,col,'trim',0,rz);
    piece('box',0,.95,.04,.99,1.91,.11,shadow);
    piece('box',0,.08,.21,.84,.17,.41,ledge);
    piece('taper',-.10,.45,.21,.23,.68,.25,ochre,.07);piece('taper',.12,.44,.2,.22,.68,.25,ochre,-.12);
    piece('taper',0,.74,.19,.58,.48,.35,ledge);piece('round',0,1.06,.18,.59,.56,.36,ledge);
    piece('small',.02,1.47,.20,.31,.37,.29,light);piece('taper',.02,1.74,.19,.30,.31,.29,ledge);
    piece('small',.02,1.93,.18,.16,.16,.18,ochre);
    piece('round',-.28,1.03,.22,.18,.50,.17,ledge,-.25);
    piece('round',.31,1.14,.22,.16,.40,.20,ledge,.62);
    piece('small',.39,1.39,.25,.14,.26,.15,light);
    for(const sign of [-1,1]) {
      piece('shaft',sign*.63,.84,.13,.18,1.58,.20,light);
      piece('capital',sign*.63,1.69,.12,.30,.23,.26,ledge);
    }
    piece('box',0,1.88,.12,1.6,.17,.46,light);
    piece('arch',0,1.94,.12,1.15,1.15,1.15,pale);
    piece('small',0,2.53,.12,.19,.30,.23,ledge);
  }
  function kudu(f,x,y,w) {
    f('small',x,y+.13*w,0,w*.69,w*.60,.17*w,shadow);
    f('arch',x,y+.06*w,.09*w,w,w,w,light);
    f('small',x,y+.30*w,.11*w,.21*w,.30*w,.19*w,ledge);
    f('pot',x,y+.62*w,.04*w,.22*w,.3*w,.20*w,ochre);
  }
  function pillars(f,u,y,h,w=1) {
    let level=y;
    const stack=(shape,hh,ww,dd,shade)=>{f(shape,u,level+hh*h/2,0,ww*w,hh*h,dd*w,shade);level+=hh*h;};
    stack('box',.08,1.07,1.07,ledge);stack('slope',.09,1.03,1.03,light);stack('box',.18,.79,.79,sandstone);
    stack('shaft',.33,.81,.81,ledge);stack('box',.11,.74,.74,light);
    stack('shaft',.04,.89,.89,ochre);stack('capital',.10,1.13,1.13,light);
    stack('box',.035,1.25,1.25,sandstone);stack('slope',.035,1.59,1.27,light);
  }
  function wallStorey(x,z,y,w,d,h,elaborate) {
    put('box',x,y+h/2,z,w,h,d,sandstone,'wall');
    for(let side=0;side<4;side++) {
      const span=side%2?d:w,r=(side%2?w:d)/2;
      const f=face(x,z,side*pi/2,r+.04), n=Math.max(2,Math.round(span/4));
      for(let i=0;i<=n;i++) pillars(f,(i/n-.5)*(span-.8),y,h,.82);
      for(let i=0;i<n;i++) {
        const u=((i+.5)/n-.5)*(span-.8);
        if(elaborate || i%2===0) figure(f,u,y+h*.13,Math.min(1.34,h*.30));
      }
    }
    return courses(x,z,y+h,w,d,[[.16,.7,shadow],[.29,1.05,light,'slope'],[.20,1.35,ledge]]);
  }
  function rooftopShrine(f,u,y,w,corner) {
    const h=w*.58;
    f('box',u,y+h*.23,-w*.14,w*.84,h*.45,w*.72,ochre);
    f('box',u,y+h*.48,-w*.14,w,h*.14,w*.88,light);
    f(corner?'pyramid':'barrel',u,y+h*.76,-w*.14,w*.93,corner?h*.44:h*.95,w*.80,ledge);
    f('pot',u,y+h*1.06,-w*.14,w*.15,h*.32,w*.15,light);
    kudu(f,u,y+h*.34,w*.56);
  }
  // Treated as thirteen receding talas, with kutas at the corners and salas along each face.
  function vimana(x,z) {
    let y=plinth(x,z,0,24.4,24.4,1.36);
    y=wallStorey(x,z,y,23,23,4.85,true);
    y=wallStorey(x,z,y,22.1,22.1,4.45,true);
    for(let tier=0;tier<13;tier++) {
      const t=tier/13,w=21.65-16.2*t,h=2.75-.9*t;
      y=courses(x,z,y,w,w,[[h*.48,-.34,sandstone,'box','wall'],[h*.065,.08,shadow],
        [h*.17,.58,light,'slope'],[h*.07,.8,ledge],[h*.07,-.18,shadow],[h*.145,-.08,ochre,'slope']]);
      for(let side=0;side<4;side++){
        const f=face(x,z,side*pi/2,w*.5-.15);
        const n=tier<4?5:tier<9?3:2;
        for(let j=0;j<=n;j++){
          // Each corner shrine straddles its two visible elevations.
          const u=(j/n-.5)*(w-.9);
          if(j<n) rooftopShrine(f,u,y-h*.34,Math.min(1.9,w/(n+1)*.82),j===0);
          if(j<n) {
            const b=u+(w-.9)/(2*n);
            f('box',b,y-h*.73,0,.26,h*.45,.31,light);
            kudu(f,b,y-h*.57,Math.min(.81,w*.085));
          }
        }
      }
    }
    y=courses(x,z,y,5.1,5.1,[[.48,.62,light],[.80,.1,ochre,'shaft'],[.47,.3,ledge,'shaft']]);
    for(let i=0;i<8;i++){
      const a=i*pi/4;
      put('round',x+Math.sin(a)*2.65,y+.30,z+Math.cos(a)*2.65,1.14,1.18,1.18,ledge);
    }
    put('dome',x,y+2.64,z,7.2,5.35,7.2,light,'trim',pi/8);
    put('capital',x,y+5.48,z,1.65,.48,1.65,ledge);
    put('pot',x,y+6.38,z,1.05,1.55,1.05,brass,'metal');
    put('taper',x,y+7.47,z,.17,.75,.17,brass,'metal');
    block(x,z,26,26);
  }
  vimana(0,-25);
  function hall(x,z,w,d,height) {
    const y=plinth(x,z,0,w+.8,d+.8,1);
    const top=wallStorey(x,z,y,w,d,height,false);
    courses(x,z,top,w,d,[[.45,1.25,ledge,'slope'],[.40,.8,sandstone,'slope'],[.25,.20,light]]);
    for(let side=0;side<4;side++){
      const span=side%2?d:w, f=face(x,z,side*pi/2,(side%2?w:d)*.5);
      const n=Math.max(2,Math.round(span/3.3));
      for(let k=0;k<n;k++) rooftopShrine(f,(k/n-.5)*(span-1),top+.27,1.25,k===0);
    }
    block(x,z,w+1.8,d+1.8);
  }
  hall(0,-8,16.2,10.9,4.35);
  hall(0,1.0,13.1,8.1,3.55);
  for(let i=0;i<6;i++) put('box',0,.15*(6-i),5.6+i*.42,7.7,.30*(6-i),.65,ledge,'wall');
  block(0,6.45,8,3.1);
  // The recumbent bull faces the sanctum, with folded forelegs and a prominent hump.
  function nandi(z,y) {
    const bull=(shape,x,dy,dz,w,h,d,shade=basalt,rz=0,rx=0)=>put(shape,x,y+dy,z+dz,w,h,d,shade,'trim',0,rz,rx);
    bull('round',0,1.27,.2,2.5,2.12,4.85);
    for(const s of [-1,1]){
      bull('round',s*.85,.61,.96,1.07,.89,2.3);
      bull('round',s*.81,.39,-1.29,.65,.63,1.97);
      bull('round',s*.82,.26,-2.08,.54,.43,.58,'#373731');
    }
    bull('round',0,2.11,-.72,1.89,1.63,1.77);
    bull('round',0,2.06,-1.41,1.60,2.11,1.8,basalt,0,-.32);
    bull('round',0,2.71,-2.06,1.55,1.39,1.67);
    bull('round',0,2.40,-2.74,1.25,.72,.99,'#49473f');
    for(const s of [-1,1]){
      bull('round',s*.89,2.79,-1.96,.84,.32,.53,basalt,s*.26);
      bull('taper',s*.46,3.40,-1.85,.36,.83,.34,'#666253',-s*.31,-.16);
      bull('small',s*.57,3.79,-1.79,.17,.19,.16,'#797262');
      bull('small',s*.61,2.91,-2.48,.15,.14,.18,'#292b26');
      bull('round',s*.33,2.54,-3.13,.16,.11,.13,'#272a24');
    }
    for(let k=0;k<11;k++){
      const t=k/10*pi;
      bull('small',.77*Math.cos(t),1.97-.68*Math.sin(t),-2.09,.17,.19,.14,'#82715b');
    }
    bull('pot',0,1.15,-2.10,.26,.40,.24,'#918067');
  }
  const pavilionTop=plinth(0,22,0,9.3,10.3,.61);
  put('box',0,pavilionTop+.16,22,5,.32,7.6,shadow);
  nandi(22,pavilionTop+.32);
  for(const x of [-4,4]) for(const z of [17.7,22,26.3]) pillars(face(x,z,0,0),0,pavilionTop,4.52,.78);
  for(const z of [17.7,26.3]) for(const x of [-1.85,1.85]) pillars(face(x,z,0,0),0,pavilionTop,4.52,.73);
  const py=pavilionTop+4.52;
  courses(0,22,py,9.9,11,[[.44,.15,ledge],[.32,.75,light,'slope'],[.22,.90,shadow],[.48,.35,ledge,'slope']]);
  for(let side=0;side<4;side++){
    const f=face(0,22,side*pi/2,side%2?4.9:5.45);
    for(const u of [-3.9,-1.95,0,1.95,3.9]) rooftopShrine(f,u,py+1.36,1.25,Math.abs(u)>3);
  }
  block(0,22,10.5,11.5);
  // The gate has two solid side masses and an open axial passage.
  function gopuram(x,z) {
    for(const s of [-1,1]){
      const xx=x+s*5.12;
      let y=plinth(xx,z,0,5.5,6.6,.85);
      wallStorey(xx,z,y,5.4,6.3,4.7,true);
      block(xx,z,6.65,7.75);
    }
    let y=courses(x,z,6.9,16.4,7.7,[[.64,.75,ledge],[.40,.47,light,'slope']]);
    for(let k=0;k<5;k++) {
      const w=15.8-k*1.8,d=7.2-k*.84,h=2.43-.16*k;
      y=courses(x,z,y,w,d,[[h*.63,0,ochre,'box','wall'],[h*.12,.3,shadow],[h*.17,.67,light,'slope'],[h*.08,.54,ledge]]);
      for(const side of [0,1,2,3]){
        const f=face(x,z,side*pi/2,(side%2?w:d)/2);
        const n=side%2?2:Math.max(3,7-k);
        for(let j=0;j<n;j++){
          const u=((j+.5)/n-.5)*(side%2?d:w);
          figure(f,u,y-h+.13,Math.min(.63,h*.27));
          rooftopShrine(f,u,y-.04,Math.min(1.24,(side%2?d:w)/n*.73),j===0);
        }
      }
    }
    put('barrel',x,y+.72,z,8.55,2.83,3.78,light);
    for(let k=-3;k<=3;k++) put('pot',x+k*1.12,y+1.80,z,.42,.71,.42,brass,'metal');
  }
  gopuram(0,56);
  // Cloister walls and the rhythms of their sheltered colonnades.
  for(const s of [-1,1]){
    put('box',s*48,1.95,-.7,.75,3.9,114,sandstone,'wall');
    put('box',s*48,4.04,-.7,1,.28,114.4,light);
    put('slope',s*46,3.46,-.7,4.6,.51,114,ledge);
    for(let z=-55;z<=53;z+=4.2) pillars(face(s*44.15,z,0,0),0,.06,3.19,.63);
    put('box',s*28.17,1.95,56,40.2,3.9,.85,sandstone,'wall');
    put('box',s*28.17,4.0,56,40.3,.33,1.02,light);
    block(s*28.17,56,40.2,.85);
  }
  put('box',0,1.95,-57.6,96,3.9,.8,sandstone,'wall');
  put('slope',0,3.46,-55.9,96,.51,4.45,ledge);
  for(let x=-46;x<47;x+=4.2) pillars(face(x,-53.94,0,0),0,.06,3.19,.63);
  block(0,-57.6,96,.8);
  for(const s of [-1,1]) block(s*48,-.7,.75,114);
  for(const s of [-1,1]) for(let z=-55;z<=53;z+=4.2) block(s*44.15,z,1.0,1.0);
  for(let x=-46;x<47;x+=4.2) block(x,-53.94,1,1);
  function subsidiary(x,z,w) {
    let y=plinth(x,z,0,w,w+1.7,.70);
    y=wallStorey(x,z,y,w-.3,w+1.4,3.2,true);
    for(let k=0;k<3;k++){
      let d=w-k*1.7;
      y=courses(x,z,y,d,d,[[.72,0,ochre,'box','wall'],[.31,.5,light,'slope'],[.22,.3,ledge]]);
      for(let j=0;j<4;j++) rooftopShrine(face(x,z,j*pi/2,d*.5),0,y-.27,1.25,false);
    }
    put('dome',x,y+1.04,z,3.5,2.1,3.5,light,'trim',pi/8);
    put('pot',x,y+2.39,z,.55,.69,.55,brass,'metal');
    block(x,z,w+1.1,w+2.8);
  }
  subsidiary(-29,-35,8.5);subsidiary(31,-33,7.1);subsidiary(31,19,7.6);
  for (const x of [-48,48]) {
    put('box',x,2,60.6,.85,4,9.2,sandstone,'wall');
    put('box',x,4.15,60.6,1.1,.3,9.2,light);
    block(x,60.6,.85,9.2);
  }
  put('box',0,2,65.2,96,4,.85,sandstone,'wall');
  put('box',0,4.15,65.2,96,.3,1.1,light);
  block(0,65.2,96,.85);
  for(const {form,mat,matrices,colors} of batches.values()){
    const mesh=new THREE.InstancedMesh(geometries[form],materials[mat],matrices.length);
    matrices.forEach((matrix,i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,colors[i]);});
    mesh.name='Temple '+form+' '+mat;mesh.castShadow=true;mesh.receiveShadow=true;
    mesh.computeBoundingSphere();root.add(mesh);
  }
  return {obstacles};
}
