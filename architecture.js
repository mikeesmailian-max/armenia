// Wall geometry in game.js is batched by material. Each six vertices describe
// a single directed edge of a real footprint, with an outward wall normal.
(() => {
  "use strict";
  const WALL = 0, SHOP = 1, PANEL = 2, GLASS = 3, ARCH = 4;
  const blockSize = 64;
  const key = (x, z) => x * 4096 + z;
  const frac = n => n - Math.floor(n);
  const hash = n => frac(Math.sin(n * 63.173 + 4.2) * 43591.23);
  const grid = new Map();
  let detail, lastX = Infinity, lastZ = Infinity, mounted = false;

  function signs(T) {
    const names = ["ՀԱՑԱՏՈՒՆ", "ԳԻՆԻ", "ԾԱՂԻԿՆԵՐ", "ՍՐՃԱՐԱՆ", "ԳՈՐԳԵՐ", "ՄԻՐԳ"];
    const canvas = document.createElement("canvas");
    canvas.width = 768; canvas.height = 128 * names.length;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = 'bold 64px "Sylfaen", "Noto Serif Armenian", serif';
    names.forEach((name, i) => {
      const y = 128 * i + 64;
      ctx.fillText(name, 384, y, 522);
      for (const x of [84, 684]) {
        ctx.fillRect(x - 34, y, 68, 2);
        ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      }
    });
    const texture = new T.CanvasTex(canvas);
    texture.anisotropy = 4;
    return texture;
  }

  // Find whole bays, including on angled walls. Preserve the UV scale of the
  // legacy arched, glass and concrete texture sets (four bays per repeat).
  function registerWall(mesh, kind) {
    const { position: p, uv, normal } = mesh.geometry.attributes;
    const cols = kind === SHOP ? 1 : kind === WALL ? 3 : 4;
    for (let i = 0; i < p.count; i += 6) {
      const x = p.getX(i), z = p.getZ(i), base = p.getY(i), top = p.getY(i + 1);
      const dx = p.getX(i + 1) - x, dz = p.getZ(i + 1) - z;
      const length = Math.hypot(dx, dz);
      const seed = Math.floor(hash(x * 3.4 + z * 1.3 + top) * 8192);
      const bays = Math.max(1, Math.round(length / (kind === SHOP ? 4.35 : 3.4)));
      const rows = kind === SHOP ? 1 : Math.max(1, Math.round((top - base) / 3.2));
      const narrow = length < (kind === SHOP ? 2.45 : 1.65);
      if (kind === SHOP || kind === WALL || !narrow) {
        // Shops are seen from outside looking opposite the mesh tangent.
        const start = kind === SHOP ? seed % 36 : seed % cols;
        const end = start + (kind === SHOP ? -bays : bays);
        const left = narrow && kind <= SHOP ? 0.003 : start / cols;
        const right = narrow && kind <= SHOP ? 0.025 : end / cols;
        for (let j = 0; j < 6; j++) {
          const isEnd = j === 1 || j === 2 || j === 5;
          const isTop = j === 1 || j === 4 || j === 5;
          uv.setXY(i + j, isEnd ? right : left, isTop ? rows / cols : 0);
        }
      }
      if (narrow) continue;
      const wall = { x, z, base, top, length, rows, bays, seed, kind,
        nx: normal.getX(i), nz: normal.getZ(i), tx: dx / length, tz: dz / length };
      for (let j = 0; j <= Math.ceil(length / 30); j++) {
        const f = j / Math.ceil(length / 30);
        const k = key(Math.floor((x + dx * f) / blockSize), Math.floor((z + dz * f) / blockSize));
        if (!grid.has(k)) grid.set(k, new Set());
        grid.get(k).add(wall);
      }
    }
    uv.needsUpdate = true;
    lastX = Infinity;
  }

  function surface(material, map, shop, letters) {
    material.map = map;
    material.normalMap = material.metalnessMap = material.roughnessMap = material.emissiveMap = null;
    material.envMapIntensity = 1.15;
    material.customProgramCacheKey = () => shop ? "shop-bays-2" : "tuff-bays-2";
    material.onBeforeCompile = sh => {
      if (shop) sh.uniforms.signSheet = { value: letters };
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", `
          #include <common>
          ${shop ? "uniform sampler2D signSheet;" : ""}
          float bayRand(vec2 cell) {
            vec3 p = fract(vec3(cell.xyx) * vec3(0.1031, 0.1030, 0.0973));
            p += dot(p, p.yzx + 33.33);
            return fract((p.x + p.y) * p.z);
          }
          float pane(vec2 p, vec2 lo, vec2 hi) {
            vec2 e = min(p - lo, hi - p);
            return smoothstep(0.0, 0.008, min(e.x, e.y));
          }`)
        .replace("#include <map_fragment>", shop ? `
          vec2 pBay = fract(vMapUv);
          float cell = floor(vMapUv.x);
          // Shuffle the six displays in groups, preserving a stable street
          // address as the player moves and the level of detail changes.
          float id = mod(cell * 5.0 + floor(cell / 6.0) * 2.0, 6.0);
          vec2 tile = vec2(mod(id, 3.0), 1.0 - floor(id / 3.0));
          vec2 scale = vec2(1.0/3.0, 0.5);
          vec2 tc = (tile + clamp(pBay, 0.006, 0.994)) * scale;
          // Shift the recessed display with the viewing angle while the window
          // frames and sign stay fixed to the street wall.
          vec2 du = dFdx(vMapUv), dv = dFdy(vMapUv);
          vec3 dp = dFdx(vViewPosition), dq = dFdy(vViewPosition);
          vec3 view = normalize(vViewPosition);
          vec3 tangent = (dp*dv.y - dq*du.y) * sign(du.x*dv.y - dv.x*du.y);
          float side = dot(view,tangent) * inversesqrt(max(1e-14,dot(tangent,tangent)));
          float recess = pane(pBay,vec2(0.09,0.2),vec2(0.605,0.764));
          recess *= smoothstep(0.0,0.06,min(0.605-pBay.x,pBay.x-0.09));
          tc.x += side * recess * 0.013;
          vec3 albedo = textureGrad(map, tc, du * scale, dv * scale).rgb;
          float lettering = texture2D(signSheet, vec2(pBay.x, (5.0-id+clamp((pBay.y-0.811)*6.08,0.015,0.985))/6.0)).a;
          albedo = mix(albedo, vec3(0.90, 0.70, 0.40), lettering);
          float glass = pane(pBay, vec2(0.063,0.17), vec2(0.64,0.797))
                      + pane(pBay, vec2(0.694,0.19), vec2(0.903,0.772));
          float lum = dot(albedo, vec3(0.28, 0.58, 0.14));
          float inside = glass * smoothstep(0.025,0.30,lum);
          vec3 lit = albedo * (inside * 0.85 + glass * 0.13 + lettering * 0.36);
          // Indirect illumination from display cases and pendant lights.
          vec3 lamp = albedo * inside * smoothstep(0.16, 0.82, lum) * 0.8;
          diffuseColor.rgb *= albedo * mix(0.58, 1.05, smoothstep(0.0,0.18,pBay.y));
        ` : `
          vec2 pBay = fract(vMapUv * 3.0);
          float occupancy = bayRand(floor(vMapUv * 3.0) + floor(vColor.rg * 49.0));
          vec3 stone = texture2D(map,vMapUv).rgb;
          float glass = pane(pBay,vec2(0.339,0.18),vec2(0.72,0.842));
          glass *= smoothstep(0.008,0.029,abs(pBay.x-0.528)) * smoothstep(0.007,0.021,abs(pBay.y-0.665));
          float light = smoothstep(0.65,0.74,occupancy);
          vec3 lit = vec3(1.0,0.58,0.24) * glass * (stone.r + 0.045) * light * 1.4;
          vec3 lamp = vec3(0.0);
          float luma = dot(stone,vec3(0.30,0.59,0.11));
          stone = mix(vec3(luma), stone, 0.58);
          stone *= mix(1.0, 0.35 + 0.50 * occupancy, glass);
          float weathering = bayRand(floor(vMapUv*vec2(6.,12.))+floor(vColor.gb*19.0));
          stone *= mix(0.94,1.055,weathering);
          stone *= 1.0 - 0.11*smoothstep(0.91,1.0,pBay.y);
          diffuseColor.rgb *= stone;
        `)
        .replace("#include <color_fragment>", `
          diffuseColor.rgb *= mix(vec3(1.0),vColor.rgb,${shop ? "0.16" : "0.45"});
        `)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(0.88, 0.24, glass);")
        .replace("#include <metalnessmap_fragment>", "float metalnessFactor = 0.08 * glass;")
        .replace("#include <opaque_fragment>", `
          vec3 faceView = normalize(vViewPosition);
          float graze = 1.0 - clamp(dot(faceView,normal),0.0,1.0);
          vec3 reflected = inverseTransformDirection(reflect(-faceView,normal),viewMatrix);
          float sky = smoothstep(0.025,0.37,reflected.y);
          vec3 ambientGlass = mix(vec3(0.12,0.092,0.075),vec3(0.5,0.68,0.89),sky);
          float sheen = (0.065 + graze*graze*0.42)*glass;
          outgoingLight = mix(outgoingLight, ambientGlass * min(vec3(1.3),irradiance), sheen);
          #include <opaque_fragment>
        `)
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance = totalEmissiveRadiance * lit + lamp;");
    };
    material.needsUpdate = true;
  }

  // Draw nearby stonework, joinery and railings in a single instanced batch.
  // The same walls remain textured at all distances, including aerial views.
  function createDetail(T, scene) {
    const capacity = 8500;
    const mesh = new T.Instanced(new T.Box(1, 1, 1),
      new T.StdMat({ roughness: 0.79, metalness: 0.045 }), capacity);
    const matrix = new T.Mat4(), tint = new T.Color();
    mesh.name = "Yerevan architectural relief";
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);

    function addWall(w, cx, cz) {
      const { x, z, nx, nz, tx, tz, length, rows, bays, top, base, kind, seed } = w;
      const bay = length / bays, step = (top - base) / rows;
      const stone = kind === ARCH ? 0xc08e77 : kind === GLASS ? 0x89919a
        : [0xb89b88, 0xccac96, 0xc9b69f, 0xb09783][seed % 4];
      const iron = 0x343434;
      function box(u, y, out, width, height, depth, color, tilt = 0) {
        if (mesh.count >= capacity) return;
        const c = Math.cos(tilt), s = Math.sin(tilt);
        // Local +X is viewer right, +Z faces the street.
        matrix.set(-tx * width, nx * s * height, nx * c * depth, x + tx * u + nx * out,
          0, c * height, -s * depth, y,
          -tz * width, nz * s * height, nz * c * depth, z + tz * u + nz * out,
          0, 0, 0, 1);
        mesh.setMatrixAt(mesh.count, matrix);
        mesh.setColorAt(mesh.count++, tint.setHex(color));
      }
      if (kind === SHOP) {
        box(length / 2, top - 0.03, 0.08, length, 0.066, 0.22, stone);
      } else {
        box(length / 2, top - 0.09, 0.102, length + 0.12, 0.19, 0.25, stone);
        box(length / 2, top - 0.23, 0.051, length, 0.09, 0.134, stone);
      }
      if (kind === GLASS || kind === ARCH || kind === PANEL) {
        for (let row = 1; row < rows; row++) {
          box(length / 2, base + row * step, 0.042, length, kind === ARCH ? 0.17 : 0.086, 0.14, stone);
        }
      }
      for (let i = 0; i < bays && mesh.count < capacity; i++) {
        const u = (i + 0.5) * bay;
        const range = Math.hypot(x + tx * u - cx, z + tz * u - cz);
        if (range > 84) continue;
        if (kind === SHOP) {
          const trim = [0x493226, 0x213331, 0x534638, 0x342b28][(seed+i)%4];
          box(u - bay * 0.474, 2.05, 0.075, bay * 0.062, 4.05, 0.16, stone);
          box(u, 0.105, 0.11, bay, 0.14, 0.245, 0x706052);
          box(u, 3.416, 0.057, bay * 0.94, 0.078, 0.132, trim);
          box(u + 0.145 * bay, 0.725, 0.075, bay * 0.60, 0.065, 0.18, trim);
          box(u - 0.157 * bay, 1.82, 0.033, 0.062, 3.23, 0.081, trim);
          const r = hash(seed + i * 3.8);
          if (r > 0.52 && range < 62) {
            const col = [0x6e302d, 0x284a3c, 0x273443, 0xa16a45, 0x40574f][(seed+i)%5];
            const stripes = r > 0.83 ? 11 : 1;
            const width = bay * 0.91 / stripes;
            for (let j = 0; j < stripes; j++) {
              const along = u + (j - (stripes - 1) * 0.5) * width;
              const fabric = j % 2 === 0 ? col : 0xe6d6b6;
              box(along, 3.098, 0.69, width + 0.001, 0.044, 1.51, fabric, 0.39);
              box(along, 2.73, 1.376, width + 0.001, 0.176, 0.039, fabric);
            }
            for (const side of [-1, 1]) {
              box(u + side * bay * 0.433, 2.68, 0.67, 0.028, 0.029, 1.366, iron, -0.15);
            }
          }
          continue;
        }
        if (kind === GLASS) {
          box(u - bay / 2, base + (top-base)/2, 0.04, 0.065, top-base, 0.10, iron);
          continue;
        }
        if (kind === PANEL) continue;
        if (kind === ARCH) {
          box(u - bay * 0.397, base + (top-base) / 2, 0.047, bay * 0.09, top-base, 0.11, stone);
        }
        for (let row = 0; row < rows; row++) {
          const y = base + (row + (kind === ARCH ? 0.14 : 0.15)) * step;
          if (y > 32 || range > 67) break;
          const wid = bay * (kind === ARCH ? 0.59 : 0.56);
          const ctr = u + (kind === ARCH ? 0 : 0.029 * bay);
          box(ctr, y, 0.09, wid, 0.093, 0.208, stone);
          if (kind === ARCH || range > 49 || y < 3.5 || y > 23) continue;
          // Some stacks of windows share projecting iron balconies.
          if (hash(seed * 3 + i) < 0.30 && row % 4 !== 3) {
            const span = wid + 0.29;
            box(ctr, y - 0.096, 0.46, span, 0.153, 0.96, stone);
            for (const h of [0.085, 0.874]) {
              box(ctr, y+h, 0.898, span, 0.048, 0.048, iron);
              for (const side of [-1,1]) box(ctr+side*span*0.488, y+h, 0.45, 0.042, 0.042, 0.90, iron);
            }
            const posts = Math.max(6, Math.round(span / 0.158));
            for (let j = 0; j <= posts; j++) {
              box(ctr + (j / posts - 0.5) * span * 0.977, y+0.433, 0.898, 0.024, 0.89, 0.024, iron);
            }
          }
        }
      }
    }

    return (cx, cz, show) => {
      mesh.visible = show;
      if (!show || Math.hypot(cx - lastX, cz - lastZ) < 7) return;
      lastX = cx; lastZ = cz;
      const walls = new Set();
      const a = Math.floor(cx / blockSize), b = Math.floor(cz / blockSize);
      for (let i = a-2; i <= a+2; i++) for (let j = b-2; j <= b+2; j++) {
        const cell = grid.get(key(i, j));
        if (cell) for (const w of cell) walls.add(w);
      }
      const near = [];
      for (const w of walls) {
        const dx = cx - w.x, dz = cz - w.z;
        const u = Math.min(w.length, Math.max(0, dx * w.tx + dz * w.tz));
        w.range = Math.hypot(dx - u*w.tx, dz - u*w.tz);
        if (w.range < 91 && dx*w.nx + dz*w.nz > -12) near.push(w);
      }
      near.sort((a, b) => a.range - b.range);
      mesh.count = 0;
      for (const w of near) {
        addWall(w, cx, cz);
        if (mesh.count >= capacity) break;
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };
  }

  function mount(E) {
    const { THREE: T, scene, nightObj, ups } = E;
    const mats = [nightObj.up, nightObj.gf, ...ups];
    const walls = scene.children.filter(m => m.isMesh && mats.includes(m.material));
    if (!walls.length) return;
    mounted = true;
    detail = createDetail(T, scene);
    const loader = T.TexLoader;
    const letters = signs(T);
    for (const mesh of walls) {
      const kind = mats.indexOf(mesh.material);
      if (kind > SHOP) {
        registerWall(mesh, kind);
        continue;
      }
      // Keep the original maps and coordinates intact if an image fails.
      loader.load(kind === SHOP ? "real/storefronts.png" : "real/tuff-windows.png", map => {
        map.wrapS = map.wrapT = E.world.Repeat;
        map.colorSpace = T.SRGB;
        map.anisotropy = Math.min(8, window.__render.maxAniso);
        surface(mesh.material, map, kind === SHOP, letters);
        registerWall(mesh, kind);
      }, undefined, () => console.warn("Using the original facade", kind));
    }
  }

  window.__architectureTick = () => {
    const G = window.__game;
    if (!mounted && G._ext.ups && G._ext.nightObj.gf) mount(G._ext);
    const p = G.camera.position;
    if (detail) detail(p.x, p.z, !G.INT.on && p.y < 100 && !window.__worldFX?.getActiveVenue());
  };
})();
