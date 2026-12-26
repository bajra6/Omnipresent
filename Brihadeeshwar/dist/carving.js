// Local Y is up. A facade faces +Z before the cardinal rotation.
// All recurring pieces use the existing instancing path, including the
// turned members, multi-centred cornices and scalloped gables.
const pi=Math.PI;
export function installCarving(T,forms){
  function rings(rows,sides=8,petals=0){
    const p=[],uv=[],idx=[],step=2*pi/sides;
    rows.forEach(([h,r,flare=0],j)=>{
      for(let i=0;i<=sides;i++){
        const a=step*(i+.5),b=(r+flare*Math.cos(a*petals))/Math.cos(step/2);
        p.push(b*Math.sin(a),h,b*Math.cos(a));uv.push(1.6*i/sides,h);
        const k=j*(sides+1)+i;
        if(i&&j)idx.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1);
      }
    });
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    return g;
  }
  forms.bellStone=rings([[0,.257],[.09,.272],[.18,.324],[.242,.317],[.33,.257],
    [.48,.285,.025],[.69,.42,.039],[.79,.47,.036],[.825,.473],[.903,.42],[.939,.5],[1,.5]],24,8);
  forms.talaPost=rings([[0,.391],[.05,.433],[.094,.342],[.139,.366],[.188,.294],
    [.677,.261],[.713,.34],[.75,.273],[.809,.306],[.915,.478],[.956,.406],[1,.5]],8);
  forms.kuta=rings([[0,.38],[.122,.477],[.168,.495],[.272,.432],[.362,.478],
    [.537,.467],[.714,.388],[.854,.279],[.934,.183],[.995,.128],[1,0]],8);
  forms.roll=rings([[0,.402],[.098,.373],[.16,.456],[.44,.496],[.62,.493],
    [.805,.445],[.91,.386],[1,.403]],12);
  forms.cornice=rings([[0,.442],[.142,.452],[.217,.489],[.314,.5],[.572,.491],
    [.794,.468],[.942,.42],[1,.41]],4);
  forms.sala=rings([[0,.413],[.146,.493],[.243,.476],[.32,.385],[.43,.403],
    [.51,.49],[.648,.468],[.806,.415],[.92,.32],[.976,.19],[1,0]],4);
  // Pear-shaped kudu, a deep reveal and a fluted horseshoe with a curled
  // foot at each end. The inner opening remains physically open.
  const profile=new T.Shape();
  profile.moveTo(-.36,0);profile.bezierCurveTo(-.5,.016,-.53,.095,-.435,.182);
  for(let i=0;i<=26;i++){
    const a=pi*i/26,r=.442+(i%2?.059:0);
    profile.lineTo(-r*Math.cos(a),.236+r*Math.sin(a));
  }
  profile.bezierCurveTo(.535,.102,.489,.011,.36,0);
  profile.lineTo(.145,.011);profile.lineTo(.183,.104);
  profile.bezierCurveTo(.435,.562,-.435,.562,-.183,.104);
  profile.lineTo(-.145,.011);profile.closePath();
  forms.kuduFrame=new T.ExtrudeGeometry(profile,{depth:.142,steps:1,
    bevelThickness:.021,bevelSize:.012,bevelSegments:1,curveSegments:8});
  const scroll=new T.CatmullRomCurve3(Array.from({length:14},(_,i)=>{
    const a=i*.46,r=.032+i*.0083;
    return new T.Vector3(.295+r*Math.cos(a),.134+r*Math.sin(a),.168);
  }));
  forms.volute=new T.TubeGeometry(scroll,15,.022,5,false);
  forms.leftVolute=forms.volute.clone().rotateY(pi).translate(0,0,.336);
  const arch=new T.CatmullRomCurve3(Array.from({length:22},(_,i)=>{
    const a=(i/21*1.214-.107)*pi;
    return new T.Vector3(.312*Math.cos(a),.231+.31*Math.sin(a),.163);
  }));
  forms.archBead=new T.TubeGeometry(arch,23,.032,6,false);
  forms.rosette=rings([[0,.49],[.056,.495],[.092,.428],[.101,.355,.092],
    [.152,.272,.071],[.148,.212],[.197,.142],[.214,0]],28,7);
  forms.drop=rings([[0,0],[.16,.21],[.3,.375],[.6,.5],[.739,.41],[.83,.45],[1,.226]],8);
}

export function carving(kit,material='granite'){
  const {put}=kit;
  const stone='#bba080',light='#d0b490',dark='#84705b';
  function face(x,z,d,a){
    const c=Math.cos(a),s=Math.sin(a);
    function part(form,u,y,v,w,h,l,tint=stone,roll=0,tilt=0){
      put(form,x+c*u+s*(d+v),y,z-s*u+c*(d+v),w,h,l,tint,material,a,roll,tilt);
    }
    function strip(u,y,v,w,h,l,tint){
      part('box',u,y+h/2,v,w,h,l,tint);
    }
    function arch(u,y,v,w,full=true){
      part('kuduFrame',u,y,v,w,w,w,light);
      part('archBead',u,y,v,w,w,w,stone);
      if(full){
        for(const key of ['volute','leftVolute'])part(key,u,y,v,w,w,w,light);
        part('drop',u,y+.618*w,v+.064*w,w*.18,w*.237,w*.158,light);
      }
    }
    function post(u,y,v,w,h){
      strip(u,y,v,w*.94,h*.079,w*.92,dark);
      strip(u,y+h*.079,v,w*1.09,h*.042,w*1.01,light);
      strip(u,y+h*.121,v,w*.786,h*.566,w*.78,stone);
      part('talaPost',u,y+.682*h,v,w*.982,h*.158,w*.972,light);
      part('bellStone',u,y+.831*h,v,w*1.236,.12*h,w*1.184,stone);
      strip(u,y+.951*h,v,w*1.494,.049*h,w*1.442,light);
    }
    return {part,strip,arch,post};
  }
  return face;
}
