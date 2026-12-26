// A pair of distant kites. The shoulder and wrist rotate separately,
// with a trailing edge that sweeps back into split primary feathers.
export function flybys(T,scene){
  const flock=new T.Group();
  flock.name='Evening kites';
  scene.add(flock);
  const feathers=new T.MeshStandardMaterial({color:0x362b27,roughness:.96,side:T.DoubleSide,transparent:true});
  function kite(){
    const bird=new T.Group();
    flock.add(bird);
    function body(x,y,z,rx,ry,rz){
      const mesh=new T.Mesh(new T.SphereGeometry(1,10,7),feathers);
      mesh.position.set(x,y,z);mesh.scale.set(rx,ry,rz);bird.add(mesh);
    }
    body(0,0,0,.085,.084,.283);
    body(0,.026,.236,.063,.06,.086);
    body(0,.013,.316,.031,.025,.042);
    function surface(parent,outline){
      const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,z)));
      const geometry=new T.ShapeGeometry(shape);
      geometry.rotateX(Math.PI/2);
      const m=new T.Mesh(geometry,feathers);
      parent.add(m);
      return m;
    }
    const tail=surface(bird,[[-.06,-.14],[-.16,-.5],[0,-.437],[.16,-.5],[.06,-.14]]);
    const wings=[-1,1].map(side=>{
      const arm=surface(bird,[[.035,.15],[.28,.192],[.413,.17],[.413,-.103],[.256,-.163],[.045,-.139]]);
      arm.scale.x=side;
      const wrist=surface(arm,[[0,.17],[.165,.141],[.393,.067],[.28,.05],
        [.45,-.012],[.29,.002],[.447,-.081],[.27,-.048],[.412,-.14],
        [.244,-.088],[.33,-.168],[.134,-.136],[0,-.103]]);
      wrist.position.x=.413;
      return {arm,wrist,side};
    });
    return {bird,pose(t){
      const flap=Math.max(0,Math.sin(t*1.84))**2;
      const phase=t*18.3;
      for(const {arm,wrist,side} of wings){
        arm.rotation.z=side*(.14+.62*flap*Math.sin(phase));
        wrist.rotation.z=-.17+.52*flap*Math.sin(phase-1.32);
      }
      tail.rotation.y=.12*Math.sin(t*2);
      bird.rotation.z=.31*Math.sin(t*1.62)+.13;
      bird.rotation.x=.076*Math.cos(t*2);
    }};
  }
  const pair=[kite(),kite()];
  const rand=Math.random;
  let start=null,next=0,last=0,distance,height,duration,sign,drift;
  flock.visible=false;
  return (now,camera,yaw)=>{
    if(now<next||now-last<1000/30)return false;
    if(start===null){
      start=now;
      distance=29+rand()*9;
      height=26+rand()*5;
      duration=10+rand()*4;
      drift=rand()*10-5;
      sign=rand()<.5?-1:1;
      flock.position.copy(camera.position);
      flock.rotation.y=-yaw;
      for(const {bird} of pair)bird.rotation.order='YXZ';
      flock.visible=true;
    }
    last=now;
    const t=(now-start)/1000,u=t/duration;
    if(u>=1){
      flock.visible=false;start=null;next=now+6000+rand()*17000;
      return true;
    }
    feathers.opacity=Math.min(1,u*7,(1-u)*7);
    for(const [i,{bird,pose}] of pair.entries()){
      const x=sign*((u-.5)*118-i*4.2);
      const z=-distance-i*3+drift*u+2*Math.sin(t*.68+i);
      bird.position.set(x,height+i*1.3+1.22*Math.sin(t*.84+i),z);
      bird.rotation.y=Math.atan2(sign*118,drift+1.36*duration*Math.cos(t*.68+i));
      pose(t+i*1.47);
    }
    return true;
  };
}

