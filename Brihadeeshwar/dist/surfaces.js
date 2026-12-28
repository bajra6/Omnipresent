// Photo scans from Poly Haven, served locally. Each set shares one UV layout.
export function stoneMaterial(T, asset, normalStrength, repeats = 1) {
  const loader = new T.TextureLoader();
  function texture(kind) {
    const map = loader.load(new URL('./textures/' + asset + '-' + kind + '.webp', import.meta.url).href);
    if (kind === 'color') map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(repeats, repeats);
    map.anisotropy = kind === 'color' ? 8 : 4;
    return map;
  }
  return new T.MeshStandardMaterial({
    map: texture('color'),
    normalMap: texture('normal'),
    normalScale: new T.Vector2(normalStrength, normalStrength),
    roughnessMap: texture('rough'),
    aoMap: texture('ao'),
    aoMapIntensity: .85
  });
}

// Desaturate the naturally pink scan to weathered grey-brown granite.
// Retain its mineral grain and map all exposed edges in the same palette.
export function dressGranite(material){
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 mineral=texture2D(map, vMapUv*2.38).rgb;
      vec3 stain=texture2D(map, vMapUv*.34+vec2(.28,.71)).rgb;
      float l=dot(mineral,vec3(.35,.52,.13));
      float m=dot(stain,vec3(.35,.52,.13));
      vec3 tone=vec3(.225+.52*l+.48*m)+.112*(mineral-vec3(l));
      diffuseColor.rgb*=tone;
    `);
  };
  return material;
}

// Bake each masonry face into a single static batch. Absolute dimensions keep
// the mortar courses level across adjoining pieces, even on rotated walls.
export function masonry(T, box, material, matrices, colors, jointed) {
  const positions = [], normals = [], tints = [], uvs = [], indices = [];
  const vertex = new T.Vector3(), normal = new T.Vector3();
  const tileWidth = jointed ? 12 : 3.2;
  const tileHeight = jointed ? 8 : 2.4;
  matrices.forEach((matrix, index) => {
    const offset = positions.length / 3;
    const tint = colors[index];
    for (let i = 0; i < box.attributes.position.count; i++) {
      vertex.fromBufferAttribute(box.attributes.position, i).applyMatrix4(matrix);
      normal.fromBufferAttribute(box.attributes.normal, i).transformDirection(matrix);
      positions.push(vertex.x, vertex.y, vertex.z);
      normals.push(normal.x, normal.y, normal.z);
      const horizontal = Math.abs(normal.y) > .5;
      const u = horizontal ? vertex.x : vertex.x * normal.z - vertex.z * normal.x;
      const v = horizontal ? -vertex.z : vertex.y;
      uvs.push(u / tileWidth, v / tileHeight);
      const shade = normal.y < -.5 ? .48 : vertex.y < .12 ? .64 : 1;
      tints.push(tint.r * shade, tint.g * shade, tint.b * shade);
    }
    for (const i of box.index.array) indices.push(offset + i);
  });
  const geometry = new T.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(tints, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  const surface = material.clone();
  surface.vertexColors = true;
  if(material.userData.granite)dressGranite(surface);
  const mesh = new T.Mesh(geometry, surface);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function reliefPanels(T) {
  const geometries = {};
  const cuts = [0, .242, .483, .741, 1];
  for (let i = 0; i < 4; i++) {
    for (const detail of ['guardian', 'miniature']) {
      const panel = detail === 'guardian'
        ? new T.PlaneGeometry(1, 1, 16, 36)
        : new T.PlaneGeometry(1, 1, 4, 8);
      const uv = panel.attributes.uv;
      for (let j = 0; j < uv.count; j++) {
        uv.setX(j, T.MathUtils.lerp(cuts[i] + .002, cuts[i+1] - .002, uv.getX(j)));
      }
      geometries[detail+i] = panel;
    }
  }
  const atlas = new T.TextureLoader().load(new URL('./textures/guardians.webp', import.meta.url).href, map => {
    // The low-frequency depth shapes the silhouettes. Fine chisel marks are
    // shaded by the bump map, so there is no need for per-pixel triangles.
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(map.image, 0, 0, canvas.width, canvas.height);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    for (const panel of Object.values(geometries)) {
      const {position, uv} = panel.attributes;
      for (let i = 0; i < position.count; i++) {
        const x = Math.floor(uv.getX(i) * (canvas.width - 1));
        const y = Math.round((1 - uv.getY(i)) * (canvas.height - 1));
        const value = data[4 * (x + y * canvas.width) + 1] / 255;
        const side = 1 - 2 * Math.abs(position.getX(i));
        const end = 1 - 2 * Math.abs(position.getY(i));
        const edge = T.MathUtils.smoothstep(Math.min(side, end), 0, .16);
        position.setZ(i, edge * (.105 * side + .11 * value));
      }
      position.needsUpdate = true;
      panel.computeVertexNormals();
      panel.computeBoundingSphere();
    }
  });
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.anisotropy = 4;
  const material = new T.MeshStandardMaterial({
    map: atlas, bumpMap: atlas, bumpScale: .014, roughness: .93
  });
  return {material, geometries};
}
