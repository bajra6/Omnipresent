import {batch} from './temple-stone.js';
import {atelier} from './devotional.js';
import {sculpt} from './sculpture.js';

const {PI,sin,cos}=Math,tau=PI*2;
export function dancingShiva(T,b){
  const a=atelier(T,b.g,'Dancing Shiva',0,1.224,-4.068,1.132,b.granite);
  const mat=b.A.photo('ananda-tandava',0xefdfcd,.0014);
  mat.roughness=.415;mat.metalness=.31;mat.emissive.set(0xa18a70);
  // Keep the atlas background out of narrow edges on the sash and locks.
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n diffuseColor.rgb=max(diffuseColor.rgb,vec3(.049,.022,.009));');
  };
  mat.customProgramCacheKey=()=>'ananda-bronze';
  const scale=.001918,base=1232,mid=617;
  const {loft,limb,face,finish}=sculpt(T,a.group,mat,mid,base,scale,true,1254);
  // Double lotus seat, reclining Apasmara, planted foot and bent knee.
  loft([[981,409,824,157,0],[1001,398,830,202,0],[1017,385,841,224,0],
    [1070,403,822,212,0],[1089,414,807,192,0],[1110,387,843,205,0],
    [1158,348,878,238,0],[1183,345,879,242,0],[1209,325,902,249,0],
    [1224,325,900,250,0],[1232,389,828,217,0]],(x,y,t)=>11*sin(23*t),72);
  limb([[458,947,49,18],[513,945,52,41],[599,948,35,40],[646,941,23,39],[720,966,12,21],[745,973,31,10]]);
  loft([[880,486,506,7,63],[899,460,523,35,65],[922,455,532,39,67],
    [950,481,529,28,69],[962,499,506,5,68]]);
  limb([[472,970,83,8],[510,979,97,17],[565,952,90,22],[572,934,68,15]]);
  limb([[598,597,0,57],[579,673,2,39],[557,726,14,31],[587,784,26,31],
    [617,858,38,21],[631,886,33,24],[589,904,52,15],[546,909,65,4]],1.16,28);
  // Waist, chest, neck and the central crest. The nose, lips, eyelids and
  // cheeks project forward, separately from the headdress and ear pendants.
  loft([[267,604,660,25,6],[311,594,669,44,6],[340,528,722,63,1],[377,531,722,71,1],
    [430,567,689,49,6],[470,582,701,53,8],[514,577,722,62,13],
    [555,541,749,71,21],[596,536,709,77,31],[637,581,658,45,33],[643,615,617,0,33]]);
  loft([[76,617,621,1,0],[109,596,643,25,0],[146,585,658,39,0],[165,581,669,46,0],
    [189,582,672,46,0],[205,574,683,59,3],[229,579,687,56,9],[260,588,679,54,11],
    [294,604,667,49,16],[310,631,641,6,18]],face(633,239,48),56);
  for(const s of [-1,1]){
    const x=633+s*56;
    limb([[x,215,24,11],[x,255,24,11],[x,284,41,8],[x,302,44,11],[x+s*12,294,40,4]]);
  }
  // The raised left leg crosses towards the viewer's left in the
  // Thanjavur museum bronze. Reverse only this casting's lateral axis.
  const foot=new T.Group();
  foot.scale.x=-.905;foot.position.x=.022;a.group.add(foot);
  const raised=sculpt(T,foot,mat,mid,base,scale,true,1254);
  raised.limb([[600,572,57,58],[655,581,85,55],[754,548,109,34],[823,579,121,36],
    [906,621,131,21],[949,652,136,17],[1001,673,147,15],[1038,678,142,3]],1.09,28);
  raised.limb([[577,541,64,19],[529,536,61,21],[489,589,52,25],[402,586,21,32],
    [310,596,7,54],[252,586,4,25],[212,531,3,4]],.48);
  raised.limb([[673,552,57,23],[698,655,43,15],[676,714,37,14],[695,762,24,3]],.61);
  raised.finish();
  // Two rear arms with drum and flame. Two forward gestures.
  limb([[555,354,-17,29],[484,390,-27,27],[402,433,-36,24],[358,402,-17,23],
    [312,351,3,17],[311,311,11,16],[331,279,14,6]]);
  limb([[281,284,19,21],[304,280,18,18],[323,278,19,10],[346,273,21,20],[353,270,20,18]]);
  limb([[702,351,-21,28],[757,386,-30,29],[838,441,-27,22],[887,391,-4,20],
    [909,349,3,14],[945,338,9,10],[980,317,12,4]]);
  loft([[245,945,946,0,16],[280,931,960,18,22],[298,923,972,23,23],
    [318,939,963,15,20],[325,948,951,2,19]]);
  limb([[542,359,12,28],[466,398,26,28],[401,431,53,24],[401,414,98,20],
    [410,389,122,26],[408,365,132,20]],.76,24);
  limb([[706,355,55,33],[665,384,96,33],[591,411,121,24],[492,440,142,21],
    [466,461,153,18],[450,491,156,16]],1,24);
  for(let i=0;i<4;i++){
    const x=390+i*10,h=[341,326,319,324][i];
    limb([[x+2,378,147,5],[x,h+5,148,4.7],[x,h,149,1]],.94,10);
    limb([[439+8*i,489,164,5],[429+9*i,515,166,4.8],[425+11*i,537+10*sin(i*1.28),167,2]],1,10);
  }
  limb([[426,398,140,9],[437,379,148,6],[435,356,148,3]]);
  for(const s of [-1,1])for(let j=0;j<6;j++){
    const px=s===1?691:569,x=k=>px+k*s,y=240+11*j;
    limb([[px,y,-27,6],[x(49),y+4,-31,5],[x(111),y-32+4*j,-35,5],
      [x(162),y-42+8*j,-39,5],[x(201-13*(j%2)),y-51+11*j,-41,2]],.94,10);
  }
  // Scrolls connect the lower ends of the fire ring to the lotus seat.
  limb([[354,873,-52,18],[392,900,-51,24],[429,929,-47,22],[421,976,-45,26],[441,1001,-43,31]]);
  limb([[880,873,-52,18],[839,900,-51,24],[805,929,-47,22],[806,976,-45,26],[789,1001,-43,31]]);
  finish();

  // Round moulded aureole, leaving air between the flame tips. Each tip
  // has the curled profile of the top flame, rotated in the plane of the ring.
  const frame=batch(T,a.group,mat);
  const vertex=(x,y,z,u,v,l)=>[(x-mid)*scale,(base-y)*scale,z*scale,u/1254,v/1254,l];
  frame.grid(192,20,(u,v)=>{
    const t=(u-.5)*5.432,r=434+21*cos(v*tau),x=617+r*sin(t),y=526-r*cos(t);
    return vertex(x,y,-52+21*sin(tau*v),x,y,.85+.15*sin(tau*v));
  });
  const flame=[[7,1,0],[23,8,0],[33,18,-2],[47,31,-1],[57,30,1],[69,13,0],[76,6,0]];
  for(let i=-14;i<=14;i++){
    const t=i*.18;
    frame.grid(18,flame.length-1,(u,v)=>{
      const [py,r,off]=flame[Math.round(v*(flame.length-1))];
      const q=off+r*sin(tau*u),h=526-py;
      return vertex(617+h*sin(t)+q*cos(t),526-h*cos(t)+q*sin(t),
        -52+.47*r*cos(tau*u),620+q,py,.85+.15*cos(tau*u));
    });
  }
  frame.finish();
  for(const s of [-1,1])a.lamp(s*.922,0,.337,.956);
  a.contact(0,0,.68,.446);
  a.flowers(0,0,.412,1.37,69);
  a.finish();
}
