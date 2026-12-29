import {setupMusic} from './music.js';
import {outerOutline,innerOutline,gates,maratha,outer,withinWorld,locationName} from './precincts.js';
import {courtyardHeight,shrineAt} from './court.js';
import {templeHeight,openTempleEdge} from './halls.js';
import {cloisterHeight} from './cloister.js';
import {pavilionHeight} from './nandi.js';
import * as T from './vendor/three.module.min.js';
import {buildArchitecture} from './architecture.js';
import {flybys} from './birds.js';
import {buildEnvironment} from './environment.js';

const ground=(x,z)=>courtyardHeight(x,z,templeHeight(x,z));
const el=id=>document.getElementById(id);
const canvas=el('world'), panel=el('panel');
function track(event,params={}){
  window.gtag?.('event',event,params);
}

let loadFinished=false;
function recordLoad(outcome,params={}){
  if(loadFinished)return;
  loadFinished=true;
  track(outcome,{load_time_ms:Math.round(performance.now()),...params});
}
window.addEventListener('pagehide',event=>{
  if(!event.persisted)recordLoad('load_abandoned');
});
const views=[
  {name:'Maratha entrance',x:0,z:maratha.east+27,yaw:0,pitch:.249},
  {name:'Keralantakan east',x:0,z:maratha.east-3.88,yaw:0,pitch:.615,lens:88},
  {name:'Outer courtyard',x:12,z:outer.east-9,yaw:-.5,pitch:.22},
  {name:'Rajarajan east',x:0,z:outer.east-6.4,yaw:0,pitch:.326,frameGate:true},
  {name:'Eastern courtyard',x:14,z:42,yaw:-.23,pitch:.32},
  {name:'Nandi pavilion',x:-10.6,z:13.25,yaw:2.164,pitch:.158},
  {name:'North cloister',x:34.64,z:-8,yaw:0,pitch:.013},
  {name:'Behind the vimana',x:-6,z:-82,yaw:2.908,pitch:.51},
  {name:'Keralantakan west',x:0,z:61.4,yaw:Math.PI,pitch:.338},
  {name:'Outer rampart',x:40.4,z:44,yaw:.057,pitch:.087},
  {name:'Vimana crown',x:-31,z:30,yaw:Math.atan2(31,86),pitch:Math.atan2(57.5,Math.hypot(31,86)),lens:8.6},
  {name:'Rajarajan west',x:0,z:31.7,yaw:Math.PI,pitch:.357,frameGate:true},
  {name:'Rajarajan south',x:-31,z:35.5,yaw:2.154,pitch:.254,lens:43},
  {name:'Rajarajan north',x:31,z:76.5,yaw:-.987,pitch:.254,lens:43},
  {name:'Rajarajan guardians',x:-3.38,z:67.6,yaw:-.323,pitch:.52},
  {name:'Keralantakan south',x:-33,z:outer.east-23,yaw:2.172,pitch:.286,lens:46},
  {name:'Keralantakan north',x:32,z:outer.east-10,yaw:-1.874,pitch:.295,lens:51},
  {name:'Entrance porch',x:0,z:10,yaw:0,pitch:0.255},
  {name:'Mukha mandapa',x:0,z:-8.22,yaw:0,pitch:0.093},
  {name:'Maha mandapa',x:0,z:-24,yaw:0,pitch:0},
  {name:'Antarala',x:0,z:-40.93,yaw:0,pitch:0},
  {name:'Sanctuary threshold',x:0,z:-47.81,yaw:0,pitch:.022,lens:45},
  {name:'Pradakshina path',x:6.95,z:-49.27,yaw:0,pitch:0},
  {name:'Vimana south',x:-29,z:-56,yaw:Math.PI/2,pitch:.568,lens:79},
  {name:'Periyanayaki Amman',x:1.31,z:5.51,yaw:2.037,pitch:.168,lens:56},
  {name:'Nataraja mandapa',x:14.75,z:40,yaw:1.571,pitch:.147,lens:57},
  {name:'Subramanya shrine',x:7,z:-73.5,yaw:1.435,pitch:0.338},
  {name:'Ganesha shrine',x:-15.43,z:-65.2,yaw:0,pitch:.114,lens:51},
  {name:'Karuvoorar shrine',x:9.32,z:-71.1,yaw:0,pitch:0.138},
  {name:'Chandikesvara shrine',x:13.37,z:-57.62,yaw:2.61,pitch:.27,lens:58},
  {name:'Vimana east',x:-23,z:-7,yaw:Math.atan2(23,49),pitch:.426},
  {name:'Vimana corner',x:-28,z:-81,yaw:Math.atan2(28,-25),pitch:.506,lens:74},
  {name:'Vimana east porch',x:-26,z:-4,yaw:Math.atan2(26,35),pitch:.402,lens:32},
  {name:'Vimana and halls',x:24,z:1,yaw:Math.atan2(-24,34),pitch:.384,lens:64},
  {name:'Mandapa stonework',x:-19,z:-19,yaw:Math.atan2(19,5),pitch:.214,lens:49},
  {name:'Compound from above',x:0,z:maratha.east+21,yaw:0,pitch:-.443,lens:54,aerial:true},
];
const progress=el('progress'),stage=el('stage'),percent=el('percent');
function advance(value,label){
  progress.value=value;
  percent.textContent=value+'%';
  stage.textContent=label;
}

async function start(){
  // Paint the welcome panel before creating the WebGL context.
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  advance(4,'Building the temple');
  const manager=T.DefaultLoadingManager;
  let failed=false;
  manager.onError=url=>{
    failed=true;
    recordLoad('temple_load_failed',{reason:'texture'});
    console.error('Asset failed to load',url);
  };
  manager.onProgress=(_,loaded,total)=>{
    const label='Loading textures ('+loaded+' of '+total+')';
    advance(Math.max(progress.value,15+Math.floor(70*loaded/total)),label);
  };

  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.08,480);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
  // Keep the manager open while the browser paints and decodes between builds.
  manager.itemStart('courtyard');
  const {obstacles}=await buildArchitecture(T,scene);
  // Keep one local lamp for the four secondary shrines. Its position is
  // attached to the altar and its intensity fades before changing rooms.
  const altarLight=new T.PointLight(0xffce89,0,5.8,2);
  scene.add(altarLight);
  const altars=[];
  scene.traverse(o=>{
    if(!['Periyanayaki','Shanmukha','Chandikesvara','Dancing Shiva'].includes(o.name))return;
    const pos=o.localToWorld(new T.Vector3(-.43,1.59,1.63));
    altars.push({pos,k:o.scale.x});
  });
  function lightAltar(){
    let strength=0;
    for(const {pos,k} of altars){
      const f=T.MathUtils.smoothstep(12-camera.position.distanceTo(pos),0,7);
      if(f<=strength)continue;
      strength=f;altarLight.position.copy(pos);
      altarLight.distance=4.45*k;
      altarLight.intensity=7.6*k*k*f;
    }
    if(!strength)altarLight.intensity=0;
  }
  const shadowSize = matchMedia('(pointer:coarse)').matches ? 2048 : 4096;
  const sky=buildEnvironment(T,scene,obstacles,Math.min(renderer.capabilities.maxTextureSize,shadowSize));
  const fly=flybys(T,scene);
  // Only the fixed architecture casts shadows.
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  let dirty=true;
  let ready=false;
  advance(Math.max(progress.value,15),'Loading stonework and scenery');
  // Upload shared textures in small batches rather than doing every upload
  // in the first render. Give the welcome panel time to handle scrolling.
  async function prepareTextures(){
    const textures=new Set(),materials=new Set();
    scene.traverse(object=>{
      if(!object.material)return;
      if(Array.isArray(object.material))object.material.forEach(m=>materials.add(m));
      else materials.add(object.material);
    });
    for(const material of materials){
      for(const value of Object.values(material)){
        if(value?.isTexture&&value.image&&!value.isRenderTargetTexture)textures.add(value);
      }
    }
    let count=0,start=performance.now();
    for(const texture of textures){
      renderer.initTexture(texture);
      count++;
      if(performance.now()-start<12)continue;
      advance(85+Math.floor(10*count/textures.size),'Preparing the stonework');
      await new Promise(resolve=>setTimeout(resolve,0));
      start=performance.now();
    }
  }
  manager.onLoad=async()=>{
    if(failed){
      el('loading').textContent='A temple texture failed to load. Refresh the page to try again.';
      return;
    }
    try {
      await prepareTextures();
    }catch(error){
      // Let Three retry any remaining uploads during the normal first draw.
      console.warn('Texture preparation incomplete',error);
    }
    advance(96,'Rendering the courtyard');
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      ready=true;
      renderer.shadowMap.needsUpdate=true;
      dirty=true;
    }));
  };
  manager.itemEnd('courtyard');
  const player=new T.Object3D(),keys=new Set(),heldArrows=new Map();
  const arrows=el('arrows'),lesson=el('lesson');
  let walkStarted=false;
  const visited=new Set();
  function recordVisit(){
    if(!walkStarted||!lesson.hidden||overhead||!window.gtag)return;
    const {x,z}=player.position;
    if(Math.abs(x)<1.7&&z<=-47&&z>=-50&&!visited.has('sanctum')){
      visited.add('sanctum');
      track('sanctum_reached');
    }
    const shrine=pavilionHeight(x,z)>0?'Nandi pavilion':shrineAt(x,z);
    if(shrine&&!visited.has(shrine)){
      visited.add(shrine);
      track('shrine_visit',{shrine_name:shrine});
    }
  }
  let yaw,pitch,last=0,frameTime=0,frameCount=0;
  let pixelRatio=Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.25:1.65);
  let lens=0,frameGate=false,overhead=false;
  const walkingFog=scene.fog.density;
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
  let lastFloor,eyeOffset=0;
  function teleport(v){
    lastFloor=undefined;eyeOffset=0;
    overhead=!!v.aerial;
    scene.fog.density=overhead ? .00312 : walkingFog;
    if(lens!==(v.lens||0)||frameGate!==!!v.frameGate){lens=v.lens||0;frameGate=!!v.frameGate;resize();}
    dirty=true;player.position.set(v.x,0,v.z);yaw=v.yaw;pitch=v.pitch;player.rotation.y=Math.PI-yaw;el('landmark').textContent=v.name;
    recordVisit();
  }
  const stops={'#compound':35,'#maratha':0,'#vimana-halls':33,'#hall-stone':34,'#vimana-porch':32,'#vimana-east':30,'#vimana-corner':31,'#chandikesvara':29,'#karuvoorar':28,'#ganesha':27,'#subramanya':26,'#nataraja':25,'#amman':24,'#sanctum':21,'#gallery':22,'#south':23,'#porch':17,'#mukha':18,'#maha':19,'#antarala':20,'#cloister':6,'#nandi':5,'#keralantakan':1,'#keralantakan-west':8,'#vimana':10,'#rampart':9,
    '#rajarajan':3,'#rajarajan-east':3,'#rajarajan-west':11,'#rajarajan-south':12,'#rajarajan-north':13,'#rajarajan-guardians':14,
    '#keralantakan-south':15,'#keralantakan-north':16};
  // Interior starts leave the exterior bookmarks and compact map intact.
  const darshan=new Map([
    ['#devi',{name:'Periyanayaki Amman',x:22.94,z:9.58,yaw:Math.PI/2,pitch:-.015,lens:55}],
    ['#kartikeya',{name:'Subramanya shrine',x:27,z:-72.58,yaw:0,pitch:-.086,lens:59}],
    ['#chandikesvara-inside',{name:'Chandikesvara shrine',x:15.84,z:-49.7,yaw:Math.PI/2,pitch:-.228,lens:55}],
    ['#nataraja-inside',{name:'Nataraja mandapa',x:24.84,z:40,yaw:Math.PI/2,pitch:.012,lens:49}]
  ]);
  const followLink=()=>teleport(darshan.get(location.hash) ?? views[stops[location.hash] ?? 0]);
  followLink();
  window.addEventListener('hashchange',followLink);
  const buttons=[...arrows.querySelectorAll('button')];
  function markArrows(){
    for(const button of buttons)button.classList.toggle('active',pressed(button.dataset.step)===1);
  }
  // A brief tap can begin and end between two slow WebGL frames.
  const pendingSteps=new Set();
  function finishStep(id){
    if(pendingSteps.delete(id))update(.055);
    if(typeof id==='string')keys.delete(id);
    else heldArrows.delete(id);
    markArrows();
    checkPractice();
    dirty=true;
  }
  function stopWalking(){
    pendingSteps.clear();
    keys.clear();
    heldArrows.clear();
    markArrows();
  }
  window.addEventListener('blur',stopWalking);document.addEventListener('visibilitychange',()=>{last=0;stopWalking();});
  function plan(){
    const c=el('plan'),ctx=c.getContext('2d');
    // Keep north up. Both obstacles and the marker use the walk's
    // east (+Z) and north (+X) axes at the same scale.
    const scale=Math.min((c.width-52)/(maratha.east+28-outer.west),(c.height-36)/(2*outer.halfWidth));
    const sx=z=>c.width/2+(z-(outer.west+maratha.east+28)/2)*scale;
    const sy=x=>c.height/2-x*scale;
    ctx.clearRect(0,0,c.width,c.height);
    ctx.fillStyle='#a99b7e';
    for(const o of obstacles){
      ctx.fillRect(sx(o.minZ),sy(o.maxX),Math.max(1,sx(o.maxZ)-sx(o.minZ)),Math.max(1,sy(o.minX)-sy(o.maxX)));
    }
    ctx.lineWidth=1.8;ctx.strokeStyle='#6c604d';
    for(const outline of [outerOutline,innerOutline]){
      ctx.beginPath();
      for(const [z,x] of outline)ctx.lineTo(sx(z),sy(x));
      ctx.stroke();
    }
    ctx.textAlign='center';
    ctx.fillStyle='#312e23';ctx.font='bold 13px sans-serif';
    ctx.fillText('W',12,120);ctx.fillText('E',388,120);
    ctx.fillText('N',200,17);ctx.fillText('S',200,222);
    // Keep the numbered entrances visible when the visitor is in a gate.
    ctx.font='bold 12px sans-serif';
    for(const [i,gate] of gates.entries()){
      const x=sx(gate.east),y=sy(0);
      ctx.fillStyle='#594d36';
      ctx.fillRect(x-1,y-12,2,12);
      ctx.beginPath();ctx.arc(x,y-19,8.6,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff';ctx.fillText(String(i+1),x,y-15);
    }
    ctx.save();
    ctx.translate(sx(player.position.z),sy(player.position.x));
    ctx.rotate(yaw-Math.PI/2);
    ctx.fillStyle='#b4341e';ctx.strokeStyle='#fff';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(4,-3);ctx.lineTo(-4,-3);ctx.closePath();
    ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.restore();
  }
  const touchControls=matchMedia('(pointer:coarse)');
  const progressBar=el('lessonProgress'),reading=el('lessonValue');
  const carving=el('carving'),sight=el('sight');
  const lookSteps=['turn','return','aim'];
  let resumeStep='turn',dragMode=false;
  const locked=()=>document.pointerLockElement===canvas;
  const angleTo=target=>Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw));
  let distance=0,goalYaw=0,goalPitch=0,turnSpan=0,returnView=null;
  const seenSteps=new Set();
  function teach(step){
    // Releasing the pointer or changing input devices can repeat a prompt.
    if(!seenSteps.has(step)){
      seenSteps.add(step);
      if(step==='done')track('tutorial_complete');
      else track('tutorial_step',{step_name:step});
    }
    const touch=touchControls.matches;
    const steps=touch ? ['walk','side',...lookSteps,'map']
      : ['walk','side','capture',...lookSteps,'release','map'];
    const directions={
      capture:['Click the temple once','Click anywhere on the temple view below. Your pointer will disappear so you can look around. Press Esc to bring it back.'],
      release:['Press Esc to get your pointer back','Find the Escape key at the top left of your keyboard. Press it once so you can use the buttons again.'],
      map:['Open the map',touch
        ? 'Tap Map at the bottom right. Choose a place to teleport there instantly, or finish practice here.'
        : 'Click Map at the bottom right or press M. Choose a place to teleport there instantly, or finish practice here.'],
      walk:['Walk forward 5 metres',touch
        ? 'Keep your finger on the gold up arrow. Lift it when the bar fills.'
        : 'Hold the Up arrow (\u2191) or W. Keep holding until the bar fills, then let go.'],
      side:['Step right 2 metres',touch
        ? 'Hold the gold right arrow. Lift your finger when the bar fills.'
        : 'Hold the Right arrow (\u2192) or D to move sideways. Let go when the bar fills.'],
      turn:['Turn around',touch
        ? 'Swipe sideways across the temple. Lift your finger and swipe again until you face away from the gate.'
        : 'Move your mouse or slide a finger across your trackpad to turn all the way around. You can also hold J or L.'],
      return:['Find the arched entrance',touch
        ? 'Swipe sideways again until the arch is in front of you.'
        : 'Move your mouse or slide your finger sideways on the trackpad until you face the gate again. J or L works too.'],
      aim:['Look up at the carving',touch
        ? 'Swipe up on the gate. Bring the gold circle over the white dot.'
        : 'Move the mouse or slide one finger up on your trackpad until the gold circle reaches the white dot. You can also hold I.'],
      done:['Ready to explore',touch
        ? 'Tap Explore to start. Use Map any time to visit another place.'
        : 'Choose Explore, then click the temple to look around. Press Esc for the pointer or M for the map.']
    };
    const [title,tip]=directions[step];
    const looking=lookSteps.includes(step);
    const dragTips={
      turn:'Click and drag sideways across the scene to turn around. Repeat as needed, or hold J or L.',
      return:'Drag sideways until the gate is in front of you. You can also hold J or L.',
      aim:'Drag upwards to bring the gold circle to the white dot, or hold I.'
    };
    lesson.classList.remove('release');
    lesson.dataset.step=step;
    el('lessonStep').textContent=step==='done'?'Practice complete':
      'Step '+(steps.indexOf(step)+1)+' of '+steps.length+(looking&&locked()?'  \u00b7  Esc for pointer':'');
    el('lessonTitle').textContent=title;
    el('lessonTip').textContent=looking&&dragMode&&!touch ? dragTips[step] : tip;
    el('mapButton').hidden=step!=='map';
    el('help').hidden=true;
    lesson.scrollTop=0;
    el('skipLesson').hidden=locked();
    el('skipLesson').textContent=step==='done'?'Explore':'Skip';
    lesson.hidden=false;
    el('lessonMeter').hidden=!looking&&step!=='walk'&&step!=='side';
    carving.hidden=sight.hidden=step!=='aim';
    distance=0;
    if(step==='turn')goalYaw=Math.PI;
    if(step==='return'){
      const p=player.position;
      goalYaw=Math.atan2(-p.x,p.z-(maratha.east+3));
    }
    if(step==='turn'||step==='return')turnSpan=Math.abs(angleTo(goalYaw));
    if(step==='aim'){
      // The central sculpted niche on the east face of the Maratha gate.
      const range=Math.hypot(player.position.x,player.position.z-(maratha.east+3));
      goalPitch=Math.atan2(10.14-camera.position.y,range);
      turnSpan=Math.abs(goalPitch-pitch);
    }
    if(!el('lessonMeter').hidden)showProgress(0);
  }
  function showProgress(fraction){
    const step=lesson.dataset.step;
    const percent=Math.round(100*T.MathUtils.clamp(fraction,0,1));
    progressBar.value=percent;
    const text=step==='walk'||step==='side'
      ?distance.toFixed(1)+' / '+(step==='walk'?5:2)+' m'
      :percent+'%';
    if(reading.textContent!==text)reading.textContent=text;
    if(step==='aim'){
      const height=canvas.clientHeight;
      const offset=Math.tan(goalPitch-pitch)/Math.tan(camera.fov*Math.PI/360);
      carving.style.left='50%';
      carving.style.top=height*(1-offset)/2+'px';
    }
  }
  touchControls.addEventListener('change',()=>{
    stopWalking();
    if(!lesson.hidden){
      const travelled=distance;
      const step=lesson.dataset.step;
      if(touchControls.matches){
        if(locked())document.exitPointerLock();
        teach(step==='capture'?resumeStep:step==='release'?'map':step);
      }else if(lookSteps.includes(step))promptCapture(step);
      else teach(step);
      distance=travelled;
      checkPractice();
    }
  });
  function beginPractice(){
    seenSteps.clear();
    track('tutorial_begin',{practice_type:walkStarted?'replay':'first'});
    stopWalking();
    music.beginPractice();
    panel.close();
    // Keep bookmarked starts and a visitor's place when replaying via Help.
    const p=player.position;
    if(!panel.classList.contains('welcome')||location.hash){
      returnView={x:p.x,z:p.z,yaw,pitch,lens,aerial:overhead,frameGate,name:el('landmark').textContent};
    }
    teach('walk');
    teleport(views[0]);
    canvas.focus({preventScroll:true});
  }
  function leaveLesson(){
    if(locked())document.exitPointerLock();
    lesson.hidden=carving.hidden=sight.hidden=true;
    el('mapButton').hidden=el('help').hidden=false;
    if(returnView)teleport(returnView);
    returnView=null;
    stopWalking();
  }
  function finishPractice(){
    const step=lesson.dataset.step;
    if(step!=='done')track('tutorial_skip',{step_name:step});
    leaveLesson();
    if(!walkStarted){
      walkStarted=true;
      track('walk_start',{tutorial_result:step==='done'?'completed':'skipped'});
      recordVisit();
    }
    lookTravel=0;
    showLookHint();
    music.enterWalk();
    canvas.focus();
  }
  // Each exercise uses one axis. Cap travel at the requested distance so
  // a long press cannot carry someone beyond the entrance or past a target.
  function checkPractice(){
    if(lesson.hidden)return;
    const step=lesson.dataset.step;
    if(step==='walk'||step==='side'){
      const goal=step==='walk'?5:2;
      const remaining=goal-distance;
      showProgress(distance/goal);
      if(remaining>.001)return;
      if(heldArrows.size||keys.size){
        if(el('lessonTitle').textContent!=='Now let go'){
          el('lessonTitle').textContent='Now let go';
          el('lessonTip').textContent=touchControls.matches?'Lift your finger to stop.':'Release the key to stop.';
        }
      }else if(step==='walk')teach('side');
      else if(touchControls.matches)teach('turn');
      else promptCapture('turn');
    }else if(step==='turn'||step==='return'){
      const left=angleTo(goalYaw);
      showProgress(1-Math.abs(left)/turnSpan);
      if(Math.abs(left)<.085){
        yaw+=left;
        if(look||pressed('KeyJ','KeyL')){
          if(!lesson.classList.contains('release')){
            lesson.classList.add('release');
            el('lessonTitle').textContent=step==='turn'?'You turned around!':'There is the gate!';
            el('lessonTip').textContent=look?'Lift your finger to finish the turn.':'Release the key to finish the turn.';
          }
          return;
        }
        teach(step==='turn'?'return':'aim');
      }
    }else if(step==='aim'){
      showProgress(1-Math.abs(goalPitch-pitch)/turnSpan);
      if(Math.abs(goalPitch-pitch)<.022){
        pitch=goalPitch;
        teach(touchControls.matches?'map':'release');
      }
    }
  }
  function promptCapture(step){
    resumeStep=step;
    teach('capture');
  }
  el('skipLesson').onclick=e=>{
    // Enter/Space on a focused button must never skip an exercise.
    if(lesson.dataset.step==='done'||e.detail>0)finishPractice();
  };
  el('practice').onclick=beginPractice;
  function showPanel(map){
    if(!lesson.hidden&&(!map||lesson.dataset.step!=='map'))return;
    el('stayHere').hidden=lesson.hidden;
    document.exitPointerLock?.();
    stopWalking();
    el('directions').hidden=map;
    el('mapView').hidden=!map;
    panel.setAttribute('aria-labelledby',map?'mapTitle':'verse');
    el('references').open=false;
    if(map)plan();
    if(!panel.open)panel.showModal();
    if(map)el('mapTitle').focus({preventScroll:true});
    panel.scrollTop=0;
    el('directions').scrollTop=0;
  }
  el('enter').onclick=beginPractice;
  el('stayHere').onclick=()=>{
    panel.close();
    teach('done');
    canvas.focus();
  };
  panel.addEventListener('close',()=>{
    panel.classList.remove('welcome');
    if(lesson.hidden)music.enterWalk();
    el('practice').hidden=false;
    el('references').open=false;
  });
  el('help').onclick=()=>showPanel(false);el('mapButton').onclick=()=>showPanel(true);el('close').onclick=()=>panel.close();
  panel.addEventListener('click',e=>{if(!panel.classList.contains('welcome')&&e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close();}});
  const music=setupMusic(el('musicButton'));
  canvas.addEventListener('click',music.start);

  const mapOrder=[0,1,3,5,33,10,6,35];
  for(const i of mapOrder){
    const v=views[i];
    const button=document.createElement('button');
    button.textContent=i===1?'Keralantakan':i===3?'Rajarajan':v.name;
    button.onclick=()=>{
      track('map_teleport',{destination:button.textContent});
      teleport(v);
      panel.close();
      if(!lesson.hidden){
        // An explicit map choice takes precedence over a saved replay position.
        returnView=null;
        teach('done');
      }
      canvas.focus();
    };
    el('locations').append(button);
  }
  const valid=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyI','KeyJ','KeyK','KeyL','ShiftLeft','ShiftRight']);
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'&&!panel.open){
      if(locked())document.exitPointerLock();
      else if(!lesson.hidden&&lesson.dataset.step==='release')teach('map');
      return;
    }
    if(e.code==='KeyB' && ready && !panel.open && lesson.hidden){
      if(!e.repeat)music.toggle();
      return;
    }
    if(!panel.classList.contains('welcome')&&(e.code==='KeyM'||e.key?.toLowerCase()==='m') && ready){
      e.preventDefault();
      if(e.repeat)return;
      if(panel.open && !el('mapView').hidden){
        panel.close();
        canvas.focus();
      }else showPanel(true);
      return;
    }
    if(panel.open||!valid.has(e.code))return;
    if(ready&&!e.repeat)music.start();
    e.preventDefault();
    if(ready&&!e.repeat&&!e.code.startsWith('Shift'))pendingSteps.add(e.code);
    keys.add(e.code);
    if(!e.repeat)markArrows();
    if(e.code.startsWith('Arrow')||['KeyW','KeyA','KeyS','KeyD'].includes(e.code))showLookHint();
  });
  window.addEventListener('keyup',e=>{
    if(keys.has(e.code))finishStep(e.code);
  });
  const hint=el('hint');
  let lookTravel=0;
  const lookThreshold=.06; // About three degrees, enough to ignore small finger movements.
  function showLookHint(){
    if(!lesson.hidden||panel.open||lookTravel>=lookThreshold)return;
    const touch=touchControls.matches;
    hint.classList.toggle('swipe',touch);
    const message=locked()?'Move your mouse or use your trackpad to look around. Esc releases the pointer.':touch?'Swipe on the temple view to look around':dragMode?'Click and drag to look around':'Click anywhere on the temple view to look around';
    if(hint.textContent!==message)hint.textContent=message;
    hint.style.opacity=1;
  }
  let look=null;
  function turn(dx,dy){
    dirty=true;
    const speed=lens ? .0025*Math.max(.136,lens/63) : .0025;
    const turning=!lesson.hidden&&['turn','return'].includes(lesson.dataset.step);
    const horizontal=turning?Math.max(speed,Math.PI/(canvas.clientWidth*.77)):speed;
    rotateView(dx*horizontal,-dy*speed);
  }
  function rotateView(horizontal,vertical){
    if(lesson.hidden){
      const oldPitch=pitch;
      yaw+=horizontal;
      pitch=T.MathUtils.clamp(pitch+vertical,-1.35,1.45);
      if(lookTravel<lookThreshold){
        lookTravel+=Math.hypot(horizontal,pitch-oldPitch);
        if(lookTravel>=lookThreshold)hint.style.opacity=0;
      }
    }else if(lesson.dataset.step==='aim'){
      pitch=Math.min(goalPitch,Math.max(views[0].pitch,pitch+vertical));
    }else if(lesson.dataset.step==='turn'||lesson.dataset.step==='return'){
      const left=angleTo(goalYaw);
      if(Math.abs(left)<.085)return;
      const crossing=Math.sign(left)===Math.sign(horizontal)&&Math.abs(horizontal)>Math.abs(left);
      yaw+=crossing?left:horizontal;
    }
  }
  function useDrag(){
    dragMode=true;
    if(!lesson.hidden&&lesson.dataset.step==='capture')teach(resumeStep);
    showLookHint();
  }
  document.addEventListener('pointerlockerror',useDrag);
  canvas.onpointerdown=e=>{
    if(e.button!==0||panel.open)return;
    canvas.focus();
    if(e.pointerType==='mouse'&&!dragMode){
      if(locked()||(!lesson.hidden&&lesson.dataset.step!=='capture'))return;
      if(!canvas.requestPointerLock)useDrag();
      else {
        try { canvas.requestPointerLock()?.catch(useDrag); } catch { useDrag(); }
        return;
      }
    }
    if(!lesson.hidden&&lesson.dataset.step==='capture')teach(resumeStep);
    look={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0};
    canvas.setPointerCapture(e.pointerId);
  };
  document.addEventListener('mousemove',e=>{
    if(locked()&&!panel.open)turn(e.movementX,e.movementY);
  });
  canvas.onpointermove=e=>{
    if(panel.open||locked())return;
    if(e.pointerType==='mouse'&&!e.buttons)showLookHint();
    if(look?.id!==e.pointerId)return;
    look.travel+=Math.hypot(e.clientX-look.x,e.clientY-look.y);
    turn(e.clientX-look.x,e.clientY-look.y);
    look.x=e.clientX;look.y=e.clientY;
  };
  canvas.onlostpointercapture=()=>{
    const tapped=look&&look.travel<6&&touchControls.matches;
    look=null;
    if(tapped)showLookHint();
    if(!lesson.hidden)dirty=true;
  };
  document.addEventListener('pointerlockchange',()=>{
    stopWalking();
    if(!lesson.hidden){
      const step=lesson.dataset.step;
      if(locked()&&step==='capture')teach(resumeStep);
      else if(!locked()&&step==='release')teach('map');
      else if(!locked()&&!touchControls.matches&&lookSteps.includes(step))promptCapture(step);
    }
    lookTravel=0;
    showLookHint();
  });
  // Track each finger separately so releasing one direction leaves the
  // other held direction and any physical keyboard input intact.
  arrows.oncontextmenu=e=>e.preventDefault();
  for(const button of buttons){
    button.onpointerdown=e=>{
      if(e.button!==0||panel.open)return;
      button.setPointerCapture(e.pointerId);
      heldArrows.set(e.pointerId,button.dataset.step);
      pendingSteps.add(e.pointerId);
      markArrows();
      showLookHint();
      music.start();
    };
    button.onpointerup=e=>finishStep(e.pointerId);
    button.onpointercancel=button.onlostpointercapture=e=>{
      if(!heldArrows.has(e.pointerId))return;
      pendingSteps.delete(e.pointerId);
      finishStep(e.pointerId);
    };
    // Keyboard and assistive technology can activate a button without a pointer.
    button.onclick=e=>{
      if(e.detail===0){
        const tap=Symbol('step');
        heldArrows.set(tap,button.dataset.step);
        markArrows();
        setTimeout(()=>finishStep(tap),210);
      }
    };
  }
  const solid=obstacles.filter(o=>!o.walkable);
  function occupied(x,z,padding){return solid.some(o=>x>o.minX-padding&&x<o.maxX+padding&&z>o.minZ-padding&&z<o.maxZ+padding);}
  function allowed(x,z){
    if(!withinWorld(x,z)||occupied(x,z,.29))return false;
    const p=player.position;
    return openTempleEdge(x,z)||openTempleEdge(p.x,p.z)||
      Math.abs(templeHeight(x,z)-templeHeight(p.x,p.z))<.3;
  }
  function pressed(...codes){
    for(const code of heldArrows.values())if(codes.includes(code))return 1;
    return Number(codes.some(c=>keys.has(c)));
  }
  function update(dt){
    if(dt>0)pendingSteps.clear();
    const p=player.position;
    rotateView((pressed('KeyL')-pressed('KeyJ'))*1.4*dt,(pressed('KeyI')-pressed('KeyK'))*dt);
    let side=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft');
    let forward=pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown');
    const training=!lesson.hidden;
    if(training){
      side=lesson.dataset.step==='side'?Math.max(0,side):0;
      forward=lesson.dataset.step==='walk'?Math.max(0,forward):0;
    }
    const len=Math.max(1,Math.hypot(side,forward)),sn=Math.sin(yaw),cs=Math.cos(yaw);
    const vx=(sn*forward+cs*side)/len,vz=(-cs*forward+sn*side)/len,oldX=p.x,oldZ=p.z;
    const stride=training
      ?Math.min(dt*2.1,Math.max(0,(lesson.dataset.step==='walk'?5:2)-distance))
      :dt*(pressed('ShiftLeft','ShiftRight')?10:5);
    // Short collision checks keep the faster run from jumping over stair risers.
    if(vx||vz){
      const count=Math.max(1,Math.ceil(stride/.18));
      const dx=vx*stride/count,dz=vz*stride/count;
      for(let i=0;i<count;i++){
        if(dx&&allowed(p.x+dx,p.z))p.x+=dx;
        if(dz&&allowed(p.x,p.z+dz))p.z+=dz;
      }
    }
    const walking=p.x!==oldX||p.z!==oldZ;
    if(training){
      distance+=Math.hypot(p.x-oldX,p.z-oldZ);
      checkPractice();
    }
    if(walking){
      if(overhead){
        overhead=false;
        scene.fog.density=walkingFog;
        pitch=views[0].pitch;
        yaw=views[0].yaw;
      }
      if(lens||frameGate){lens=0;frameGate=false;resize();}
      const diff=Math.atan2(vx,vz)-player.rotation.y;player.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,dt*13);
      const name=locationName(p.x,p.z);
      recordVisit();
      if(el('landmark').textContent!==name)el('landmark').textContent=name;
    }
    const floor=Math.max(ground(p.x,p.z),cloisterHeight(p.x,p.z),pavilionHeight(p.x,p.z));
    // Ease large ledge changes without sinking the camera into the stone.
    if(lastFloor!==undefined&&Math.abs(lastFloor-floor)>.3)
      eyeOffset=Math.max(-1.2,eyeOffset+lastFloor-floor);
    lastFloor=floor;
    eyeOffset*=Math.exp(-15*dt);
    if(Math.abs(eyeOffset)<.005)eyeOffset=0;
    camera.position.set(p.x,1.7+floor+eyeOffset,p.z);
    if(overhead)camera.position.set(0,77,180);
    sky.position.copy(camera.position);
    camera.rotation.set(pitch,-yaw,0,'YXZ');
    lightAltar();
  }
  function frame(now){
    const real=last?(now-last)/1000:0,dt=Math.min(real,.055);last=now;
    const moving = !panel.open && (keys.size > Number(keys.has('ShiftLeft'))+Number(keys.has('ShiftRight')) || heldArrows.size > 0);
    if (ready && !document.hidden) {
      if(moving||dirty)update(panel.open ? 0 : dt);
      const birdsChanged=!panel.open && fly(now,camera,yaw);
      if(moving||dirty||birdsChanged)renderer.render(scene, camera);
      dirty = eyeOffset!==0&&!panel.open;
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
      if(!el('loading').hidden && !renderer.getContext().isContextLost()){
        advance(100,'Courtyard ready');
        recordLoad('temple_ready');
        el('loading').hidden=true;
        el('enter').hidden=false;
      }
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
start().catch(error=>{
  console.error(error);
  const failedContext=/creating WebGL context|WebGL 2 is not available/i.test(error.message);
  recordLoad('temple_load_failed',{reason:failedContext?'webgl':'startup'});
  el('loading').textContent=failedContext
    ? 'This browser could not start WebGL 2. Check hardware acceleration or try a WebGL 2 browser.'
    : 'The courtyard could not finish loading. '+error.message;
});
