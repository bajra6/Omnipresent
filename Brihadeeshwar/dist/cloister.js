import {courts} from './precincts.js';

// Survey axes: east is +Z. The plan's Rajarajan threshold stays at Z=56.
// Its 872 x 434 pixel rectangle is dimensioned 150 x 75 metres.
const {east,west,halfWidth,portal}=courts[2];
export const onPlan=(px,py)=>[(781-py)*75/434,east+(px-1258)*150/872];

export function cloisterHeight(x,z){
  if(Math.abs(x)>halfWidth||z<west||z>east)return 0;
  return Math.abs(x)>halfWidth-4.63||z<west+4.63||(z>east-4.63&&Math.abs(x)>11.68)?.18:0;
}

export function buildCloister(T,root,{put,block,geometries,materials}){
  const W=halfWidth,stone='#aa9278',pale='#c2ac8c',deep='#856e58';
  const profile=[[.34,0],[.35,.065],[.31,.105],[.27,.12],[.27,.19],[.35,.226],[.358,.28],
    [.174,.288],[.16,.31],[.16,.636],[.154,.67],[.134,.71],[.102,.741],[.064,.758],[0,.766]];
  geometries.linga=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),18);
  materials.basalt=materials.trim.clone();
  materials.basalt.normalScale.setScalar(.095);
  materials.basalt.roughness=.56;
  // The face of a square post from Sindugab's oblique cloister photograph.
  const map=new T.TextureLoader().load(new URL('./textures/cloister.jpg',import.meta.url).href);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  materials.shaftStone=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.009,roughness:.95});
  const post=geometries.cloisterPost=new T.BoxGeometry(1,1,1);
  const uv=post.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i),v=uv.getY(i);
    uv.setXY(i,(437+26*u-111*v)/580,1-(246-21*u-128*v)/386);
  }

  // Lay out all four runs in local coordinates (along the wall, inward).
  function run(x,z,angle,len,count,shrines,gate=false){
    const c=Math.cos(angle),s=Math.sin(angle);
    function at(u,d){return [x+c*u+s*d,z-s*u+c*d]}
    function solid(u,d,w,l){
      const [a,b]=at(u,d);
      block(a,b,Math.abs(c)*w+Math.abs(s)*l,Math.abs(c)*l+Math.abs(s)*w);
    }
    function part(u,y,d,w,h,l,tint=stone,form='box',mat='trim'){
      const [a,b]=at(u,d);
      put(form,a,y,b,w,h,l,tint,mat,angle);
    }
    solid(0,0,len,.85);
    if(!gate){
      part(0,1.95,0,len,3.9,.85);
      part(0,4,0,len+.02,.33,1.02,pale);
    }else{
      // Rajarajan already supplies the courtyard facing.
      part(0,1.95,0,len,3.9,.85,stone,'box','wall');
      part(0,4,0,len,.33,1.02,pale);
    }
    const span=gate?len-3.63:len;
    const offset=gate?Math.sign(x)*-1.815:0;
    part(offset,.091,2.44,span,.182,4.39,pale);
    part(offset,3.652,2.376,span,.335,4.93);
    part(offset,3.875,2.356,span,.137,5.112,pale);
    for(const r of [1.64,4.03])part(offset,3.394,r,span,.254,.49,deep);
    const pitch=(span-(gate?3.9:8))/count;
    for(let i=0;i<count;i++){
      const u=offset+(i+.5-count/2)*pitch+(gate?-Math.sign(x)*1.95:0);
      for(const r of [1.64,4.03]){
        solid(u,r,.48,.48);
        part(u,.312,r,.61,.26,.61);
        part(u,1.65,r,.413,2.44,.413,'#d0c8bf','cloisterPost','shaftStone');
        part(u,2.869,r,.495,.135,.495,pale);
        part(u,3.055,r,.653,.242,.656,stone,'capital');
        part(u,3.224,r,.902,.12,.703,pale);
      }
      part(u,3.439,2.389,.334,.245,4.419);
    }
    const usable=span-(gate?2:4);
    for(let i=0;i<shrines;i++){
      const u=offset+((i+.5)/shrines-.5)*usable;
      part(u,.245,.915,.82,.13,.811,deep);
      part(u,.31,.915,1,1,1,'#565357','linga','basalt');
      part(u,.556,1.219,.116,.072,.338,'#565357','box','basalt');
    }
    solid(offset,.905,usable,.872);
  }
  for(const sign of [-1,1]){
    run(sign*W,(west+east)/2,-sign*Math.PI/2,east-west+.85,66,90);
    run(sign*(W+portal)/2,east,Math.PI,W-portal,19,14,true);
  }
  run(0,west,0,2*W,30,44);
}
