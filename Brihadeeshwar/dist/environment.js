import { stoneMaterial } from './surfaces.js';

function courtyardFloor(T, obstacles) {
  const ground = new T.PlaneGeometry(256, 272, 384, 408);
  ground.rotateX(-Math.PI/2);
  ground.translate(0,0,10);
  const points = ground.attributes.position;
  const colors = new Float32Array(points.count * 3);
  colors.fill(1);
  // Ambient light falls off at the foot of each wall, pillar and plinth.
  for (const box of obstacles) {
    const reach = Math.min(2.6, .8 + Math.min(box.maxX-box.minX, box.maxZ-box.minZ));
    const firstColumn = Math.max(0, Math.floor((128 + box.minX - reach) * 1.5));
    const lastColumn = Math.min(384, Math.ceil((128 + box.maxX + reach) * 1.5));
    const firstRow = Math.max(0, Math.floor((126 + box.minZ - reach) * 1.5));
    const lastRow = Math.min(408, Math.ceil((126 + box.maxZ + reach) * 1.5));
    for (let row = firstRow; row <= lastRow; row++) {
      for (let col = firstColumn; col <= lastColumn; col++) {
        const i = row * 385 + col;
        const x = points.getX(i), z = points.getZ(i);
        const dx = Math.max(0, box.minX-x, x-box.maxX);
        const dz = Math.max(0, box.minZ-z, z-box.maxZ);
        const occlusion = 1 - .65 * Math.exp(-3 * Math.hypot(dx,dz) / reach);
        const value = Math.min(colors[i*3], occlusion);
        colors.set([value, value, value], i*3);
      }
    }
  }
  ground.setAttribute('color', new T.BufferAttribute(colors,3));
  const paving = stoneMaterial(T, 'red_sandstone_pavement', .58, 49);
  paving.vertexColors = true;
  paving.color.setRGB(1.5,1.62,1.75);
  const floor = new T.Mesh(ground, paving);
  floor.receiveShadow = true;
  return floor;
}

export function buildEnvironment(T, scene, obstacles, shadowSize) {
  scene.add(courtyardFloor(T, obstacles));
  const hemi = new T.HemisphereLight(0xc6ccff, 0xe5af8c, 1.32);
  const sun = new T.DirectionalLight(0xffaa65, 2.36);
  sun.position.set(-98, 18.9, -149);
  sun.target.position.set(0, 0, 26);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, {left:-132, right:132, top:112, bottom:-112, near:.1, far:320});
  sun.shadow.normalBias = .025;
  sun.shadow.bias = -.00008;
  scene.add(hemi, sun, sun.target);
  scene.fog = new T.FogExp2(0xb69aad, .0046);
  scene.background = new T.Color(0x876e84);
  const panorama = new T.TextureLoader().load(new URL('./textures/sky.webp', import.meta.url).href);
  panorama.colorSpace = T.SRGBColorSpace;
  const dome = new T.Mesh(
    new T.SphereGeometry(330, 64, 32),
    new T.ShaderMaterial({
      uniforms:{panorama:{value:panorama}},
      side:T.BackSide,depthWrite:false,toneMapped:false,
      vertexShader:`
        varying vec3 ray;
        void main(){
          ray=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform sampler2D panorama;
        varying vec3 ray;
        void main(){
          vec3 dir=normalize(ray);
          vec3 sunDir=normalize(vec3(-.56,.108,-1.));
          float h=max(0.,dir.y);
          float toward=max(0.,dot(dir,sunDir));
          // Remap the photographed cloud cover to a lower band of sky.
          // Suppress the original midday hotspot by using cloud density.
          vec2 p=vec2(fract(.68+atan(dir.x,-dir.z)/6.2831853),
                      .5+asin(clamp(h,0.,1.))/3.14159265);
          p.y+=.096*sin((p.y-.5)*6.2831853);
          vec3 photo=texture2D(panorama,p).rgb;
          float cloud=smoothstep(.09,.95,photo.r+.22*photo.g);
          vec3 sky=mix(vec3(.30,.23,.32),vec3(.99,.44,.15),pow(toward,3.));
          sky=mix(sky,vec3(.105,.114,.24),smoothstep(.015,.48,h));
          sky=mix(sky,vec3(.013,.026,.084),smoothstep(.26,.96,h));
          vec3 vapour=mix(vec3(.102,.077,.131),vec3(.96,.315,.141),
                          (.23+.77*toward)*exp(-2.8*h));
          vapour*=.65+.62*photo.r;
          vec3 color=mix(sky,vapour,.8*cloud);
          color+=vec3(1.,.44,.17)*(.46*pow(toward,19.)+.72*pow(toward,270.));
          color+=vec3(.8,.71,.49)*(1.-smoothstep(.007,.009,length(dir-sunDir)));
          gl_FragColor=vec4(color,1.);
          #include <colorspace_fragment>
        }`
    })
  );
  panorama.wrapS=T.RepeatWrapping;
  dome.renderOrder = -1;
  scene.add(dome);
  return dome;
}
