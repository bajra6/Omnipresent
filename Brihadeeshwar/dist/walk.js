import {courts,withinWorld,locationName} from './precincts.js';
import {pavilionHeight} from './nandi.js';
import * as T from './vendor/three.module.min.js';
import {buildArchitecture} from './architecture.js';
import {buildEnvironment} from './environment.js';

const el=id=>document.getElementById(id);
const canvas=el('world'), panel=el('panel');
const views=[
  {name:'Maratha entrance',x:0,z:136.9,yaw:0,pitch:.253},
  {name:'Keralantakan east',x:0,z:114.9,yaw:0,pitch:.318},
  {name:'Outer courtyard',x:12,z:77,yaw:-.5,pitch:.22},
  {name:'Rajarajan east',x:0,z:80.2,yaw:0,pitch:.357,frameGate:true},
  {name:'Eastern courtyard',x:14,z:42,yaw:-.23,pitch:.32},
  {name:'Nandi pavilion',x:-6.35,z:18.66,yaw:2.04,pitch:.16},
  {name:'North cloister',x:40,z:-8,yaw:-1.17,pitch:.43},
  {name:'Behind the vimana',x:-24,z:-50,yaw:2.38,pitch:.51},
  {name:'Keralantakan west',x:0,z:61.4,yaw:Math.PI,pitch:.338},
  {name:'Outer rampart',x:65.5,z:69,yaw:-.1,pitch:.04},
  {name:'Vimana crown',x:-29,z:79,yaw:.272,pitch:.405,lens:6.5},
  {name:'Rajarajan west',x:0,z:31.7,yaw:Math.PI,pitch:.357,frameGate:true},
  {name:'Rajarajan south',x:-31,z:35.5,yaw:2.154,pitch:.254,lens:43},
  {name:'Rajarajan north',x:31,z:76.5,yaw:-.987,pitch:.254,lens:43},
  {name:'Rajarajan guardians',x:-3.38,z:67.6,yaw:-.323,pitch:.52},
  {name:'Keralantakan south',x:-33,z:63,yaw:2.172,pitch:.286,lens:46},
  {name:'Keralantakan north',x:33,z:109,yaw:-.969,pitch:.286,lens:46},
];
function start(){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.08,480);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
  const {obstacles}=buildArchitecture(T,scene);
  const shadowSize = matchMedia('(pointer:coarse)').matches ? 2048 : 4096;
  const sky=buildEnvironment(T,scene,obstacles,Math.min(renderer.capabilities.maxTextureSize,shadowSize));
  // All scenery is static. Recompute shadows when the relief meshes finish loading.
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  let dirty=true;
  let ready=false;
  T.DefaultLoadingManager.onLoad=()=>{
    ready=true;
    renderer.shadowMap.needsUpdate=true;
    dirty=true;
  };
  const player=new T.Object3D(),keys=new Set(),stick={x:0,y:0};
  let yaw,pitch,last=0,frameTime=0,frameCount=0;
  let pixelRatio=Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.25:1.65);
  let lens=0,frameGate=false;
  function resize(){
    dirty=true;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    camera.aspect=canvas.clientWidth/canvas.clientHeight;
    // Preserve enough horizontal view for the full row of niches in portrait.
    camera.fov=lens ? Math.min(109,Math.max(lens,(lens<10?5.4:lens*.947)/camera.aspect)) : T.MathUtils.clamp(2*Math.atan(.339/camera.aspect)*180/Math.PI,63,79);
    if(frameGate){
      // Fit the full plinth on narrow displays until the visitor moves.
      const fit=2*Math.atan(.69/camera.aspect)*180/Math.PI;
      camera.fov=Math.max(camera.fov,Math.min(115,fit));
    }
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);resize();
  function teleport(v){
    if(lens!==(v.lens||0)||frameGate!==!!v.frameGate){lens=v.lens||0;frameGate=!!v.frameGate;resize();}
    dirty=true;player.position.set(v.x,0,v.z);yaw=v.yaw;pitch=v.pitch;player.rotation.y=Math.PI-yaw;el('landmark').textContent=v.name;}
  const stops={'#nandi':5,'#keralantakan':1,'#keralantakan-west':8,'#vimana':10,'#rampart':9,
    '#rajarajan':3,'#rajarajan-east':3,'#rajarajan-west':11,'#rajarajan-south':12,'#rajarajan-north':13,'#rajarajan-guardians':14,
    '#keralantakan-south':15,'#keralantakan-north':16};
  const followLink=()=>teleport(views[stops[location.hash] ?? 0]);
  followLink();
  window.addEventListener('hashchange',followLink);
  function stopWalking(){keys.clear();stick.x=stick.y=0;el('knob').style.transform='';}
  window.addEventListener('blur',stopWalking);document.addEventListener('visibilitychange',()=>{last=0;stopWalking();});
  function plan(){
    const c=el('plan'),ctx=c.getContext('2d');
    const sx=z=>17+(140-z)*1.64,sy=x=>115-x*1.41;
    ctx.clearRect(0,0,c.width,c.height);
    ctx.fillStyle='#a99b7e';
    for(const o of obstacles){
      ctx.fillRect(sx(o.maxZ),sy(o.maxX),Math.max(1,sx(o.minZ)-sx(o.maxZ)),Math.max(1,sy(o.minX)-sy(o.maxX)));
    }
    ctx.lineWidth=1.8;ctx.strokeStyle='#6c604d';
    for(const {halfWidth:w,west,east,portal} of courts){
      ctx.beginPath();
      for(const [z,x] of [[east,portal],[east,w],[west,w],[west,-w],[east,-w],[east,-portal]]){
        ctx.lineTo(sx(z),sy(x));
      }
      ctx.stroke();
    }
    // Numbered gates correspond to the supplied visitor map.
    ctx.font='bold 12px sans-serif';
    for(const [number,z] of courts.map((c,i)=>[i+1,c.east])){
      ctx.fillStyle='#594d36';ctx.beginPath();ctx.arc(sx(z),sy(0),9,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(String(number),sx(z),sy(0)+4);
    }
    ctx.textAlign='start';
    ctx.fillStyle='#312e23';ctx.font='14px sans-serif';ctx.fillText('E',5,120);ctx.fillText('W',384,120);
    ctx.fillStyle='#9b4323';ctx.strokeStyle='white';ctx.beginPath();ctx.arc(sx(player.position.z),sy(player.position.x),5,0,Math.PI*2);ctx.fill();ctx.stroke();
  }
  function showPanel(map){document.exitPointerLock?.();stopWalking();el('directions').hidden=map;el('mapView').hidden=!map;if(map)plan();panel.showModal();}
  el('help').onclick=()=>showPanel(false);el('mapButton').onclick=()=>showPanel(true);el('close').onclick=()=>panel.close();
  panel.addEventListener('click',e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close();}});
  const mapOrder=[0,1,8,15,16,2,3,11,12,13,14,4,5,6,7,10,9];
  for(const i of mapOrder){const v=views[i];const button=document.createElement('button');button.textContent=v.name;button.onclick=()=>{teleport(v);panel.close();canvas.focus();};el('locations').append(button);}
  const valid=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyI','KeyJ','KeyK','KeyL']);
  window.addEventListener('keydown',e=>{if(panel.open||e.ctrlKey||e.metaKey||e.altKey||!valid.has(e.code))return;e.preventDefault();keys.add(e.code);el('hint').style.opacity=0;});
  window.addEventListener('keyup',e=>keys.delete(e.code));
  let look=null;
  function turn(dx,dy){
    dirty=true;
    const speed=lens ? .0025*Math.max(.136,lens/63) : .0025;
    yaw+=dx*speed;
    pitch=T.MathUtils.clamp(pitch-dy*speed,-1.35,1.45);
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.focus();
    if(e.pointerType==='mouse'){
      try { canvas.requestPointerLock?.()?.catch(()=>{}); } catch {}
    } else {
      look={id:e.pointerId,x:e.clientX,y:e.clientY};
      canvas.setPointerCapture(e.pointerId);
    }
  };
  document.addEventListener('mousemove',e=>{
    if(document.pointerLockElement===canvas&&!panel.open)turn(e.movementX,e.movementY);
  });
  canvas.onpointermove=e=>{
    if(panel.open||document.pointerLockElement===canvas)return;
    if(e.pointerType==='mouse'){
      // Immediate mouse-look also works when pointer lock is unavailable.
      turn(e.movementX,e.movementY);
    } else if(look?.id===e.pointerId){
      turn(e.clientX-look.x,e.clientY-look.y);look.x=e.clientX;look.y=e.clientY;
    }
  };
  canvas.onlostpointercapture=()=>{look=null;};
  document.addEventListener('pointerlockchange',()=>{
    stopWalking();
    el('hint').textContent=document.pointerLockElement===canvas?'WASD to walk \u00b7 Esc for menus':'Move mouse to look \u00b7 Click for continuous look';
    el('hint').style.opacity=1;
  });
  const pad=el('pad');let touch=null;
  function movePad(e){const rect=pad.getBoundingClientRect(),r=rect.width*.35;
    const x=(e.clientX-rect.left-rect.width*.5)/r,y=(e.clientY-rect.top-rect.height*.5)/r,l=Math.max(1,Math.hypot(x,y));
    stick.x=x/l;stick.y=-y/l;el('knob').style.transform='translate('+stick.x*r+'px,'+-stick.y*r+'px)';}
  pad.onpointerdown=e=>{if(touch!==null)return;touch=e.pointerId;pad.setPointerCapture(touch);movePad(e);};
  pad.onpointermove=e=>{if(touch===e.pointerId)movePad(e);};pad.onlostpointercapture=()=>{touch=null;stick.x=stick.y=0;el('knob').style.transform='';};
  function occupied(x,z,padding){return obstacles.some(o=>x>o.minX-padding&&x<o.maxX+padding&&z>o.minZ-padding&&z<o.maxZ+padding);}
  function allowed(x,z){
    return withinWorld(x,z)&&!occupied(x,z,.29);
  }
  const pressed=(...codes)=>Number(codes.some(c=>keys.has(c)));
  function update(dt){
    const p=player.position;
    yaw+=(pressed('KeyL')-pressed('KeyJ'))*1.4*dt;
    pitch=T.MathUtils.clamp(pitch+(pressed('KeyI')-pressed('KeyK'))*dt,-1.35,1.45);
    const side=stick.x+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'),forward=stick.y+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown');
    const len=Math.max(1,Math.hypot(side,forward)),sn=Math.sin(yaw),cs=Math.cos(yaw);
    const vx=(sn*forward+cs*side)/len,vz=(-cs*forward+sn*side)/len,oldX=p.x,oldZ=p.z;
    if(allowed(p.x+vx*dt*3.7,p.z))p.x+=vx*dt*3.7;
    if(allowed(p.x,p.z+vz*dt*3.7))p.z+=vz*dt*3.7;
    const walking=p.x!==oldX||p.z!==oldZ;
    if(walking){
      if(lens||frameGate){lens=0;frameGate=false;resize();}
      const diff=Math.atan2(vx,vz)-player.rotation.y;player.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,dt*13);
      const name=locationName(p.x,p.z);
      if(el('landmark').textContent!==name)el('landmark').textContent=name;
    }
    camera.position.set(p.x,1.7+pavilionHeight(p.x,p.z),p.z);
    sky.position.copy(camera.position);
    camera.rotation.set(pitch,-yaw,0,'YXZ');
  }
  function frame(now){
    const real=last?(now-last)/1000:0,dt=Math.min(real,.055);last=now;
    const moving = !panel.open && (keys.size > 0 || stick.x !== 0 || stick.y !== 0);
    if (ready && !document.hidden && (moving || dirty)) {
      update(panel.open ? 0 : dt);
      renderer.render(scene, camera);
      dirty = false;
      if (moving && real > 0) {
        frameTime += Math.min(real,.1);
        frameCount++;
        if (frameCount >= 60) {
          if (frameTime/frameCount > .041 && pixelRatio > .78) {
            pixelRatio = Math.max(.76,pixelRatio*.8);
            resize();
          }
          frameCount = frameTime = 0;
        }
      }
      el('loading').hidden=true;
    }
    requestAnimationFrame(frame);
  }
  canvas.addEventListener('webglcontextrestored',()=>{
    renderer.shadowMap.needsUpdate=true;
    dirty=true;
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();el('loading').hidden=false;el('loading').textContent='Graphics paused. Reload the page to return to the courtyard.';});
  requestAnimationFrame(frame);
}
try{start();}catch(error){console.error(error);el('loading').textContent='The 3D courtyard could not open. Enable hardware graphics acceleration or try a WebGL-capable browser.';}
