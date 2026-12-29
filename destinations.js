// Walk Armenia — Pillar 3: Playable 3D Destination Hubs for the Top 10 Armenia Tours (Khor Virap, Garni Temple, Lake Sevan)
(() => {
  "use strict";

  function bootDestinations() {
    const G = window.__game;
    const H = window.__hyper;
    if (!G || !G._ext || !H) { setTimeout(bootDestinations, 85); return; }

    const E = G._ext;
    const T = E.THREE;
    const { scene } = E;
    const P = G.player;
    const UI = E.ui;

    const HUBS = {
      khor_virap: {
        id: "khor_virap",
        name: "Khor Virap Monastery & Mt. Ararat",
        hy: "Խոր Վիրապ և Արարատ լեռ",
        ox: 8000, oz: 8000,
        spawnDX: 0, spawnDZ: 15, spawnYaw: Math.PI,
        busDX: 12, busDZ: 22,
        actDX: 0, actDZ: -2,
        actPrompt: "[E] Ring Monastery Bell & Snap Mt. Ararat Passport Photo (+40 Respect & Clout)",
        actTitle: "🔔 Khor Virap & Mount Ararat",
        actHy: "Խոր Վիրապ · Արարատի ստորոտին",
        actMsg: "The bronze monastery bell rings out across the Ararat Valley as snow-capped Mount Ararat glows above the ancient red-tuff dome! (+40 Respect, +40 Clout)"
      },
      garni: {
        id: "garni",
        name: "Garni Pagan Temple & Basalt Gorge",
        hy: "Գառնու տաճար և Քարերի սիմֆոնիա",
        ox: 8400, oz: 8000,
        spawnDX: 0, spawnDZ: 22, spawnYaw: Math.PI,
        busDX: -12, busDZ: 22,
        actDX: 0, actDZ: -3,
        actPrompt: "[E] Step Into 1st-Century Sun Temple Sanctuary (+45 Respect & Clout)",
        actTitle: "🏛️ Temple of Garni (77 AD)",
        actHy: "Գառնու Հեթանոսական Տաճար",
        actMsg: "Cool basalt echoes resonate through the 24 Ionic columns perched high above the Symphony of Stones gorge! (+45 Respect, +45 Clout)"
      },
      sevan: {
        id: "sevan",
        name: "Lake Sevan & Sevanavank Peninsula",
        hy: "Սևանա լիճ և Սևանավանք",
        ox: 8800, oz: 8000,
        spawnDX: 0, spawnDZ: 21, spawnYaw: Math.PI,
        busDX: 12, busDZ: 21,
        actDX: -5, actDZ: 6,
        actPrompt: "[E] Taste Grilled Lake Sevan Ishkhan & Admire Sevanavank (+50 Energy & 40 Respect)",
        actTitle: "🌊 Lake Sevan — Jewel of Armenia",
        actHy: "Սևանավանք · 1,900մ բարձրության վրա",
        actMsg: "Crisp 1,900m alpine air, turquoise waves lapping the black-tuff peninsula, and fresh lakeside Sevan trout! (+50 Energy, +40 Respect)"
      }
    };

    const builtGroups = {};
    const animBoats = [];
    let sevanWater = null;
    let activeHub = null;
    let savedYerevan = null;

    const courtyard = [[-24, -4, 1.8, 42], [24, -4, 1.8, 42], [0, -24, 50, 1.8], [-17, 17, 16, 1.8], [17, 17, 16, 1.8]];
    const obstacles = {};
    function solid(id, x, z, width, depth, h, angle = 0) {
      (obstacles[id] ||= []).push({ x, z, w: width/2, d: depth/2, h, c: Math.cos(angle), s: Math.sin(angle) });
    }

    // Use the same footprints for the follow camera and the player's feet.
    function obstacle(x, z, r) {
      const h = activeHub;
      if (!h) return null;
      for (const b of obstacles[h.id]) {
        const dx = x - h.ox - b.x, dz = z - h.oz - b.z;
        if (Math.abs(dx*b.c - dz*b.s) < b.w+r && Math.abs(dx*b.s + dz*b.c) < b.d+r) return b;
      }
      return null;
    }

    function groundHeight(x, z) {
      if (activeHub?.id !== "garni") return 0;
      x = Math.abs(x - activeHub.ox);
      z -= activeHub.oz;
      if (x <= 6.1 && z >= -14.2 && z <= 2.2) return 2.4;
      if (x <= 4.7 && z > 2.2 && z <= 5.475) return 0.34 * (1 + Math.floor((5.475-z)/0.48));
      return 0;
    }

    function blocked(x, z, r = 0) {
      if (!activeHub) return false;
      const dx = x - activeHub.ox, dz = z - activeHub.oz;
      if (Math.abs(dx) > 28 || dz < -21 || dz > 28) return true;
      if (activeHub.id === "sevan" && Math.hypot(dx,dz) > 33) return true;
      if (Math.abs(groundHeight(x, z) - groundHeight(P.x, P.z)) > 0.4) return true;
      for (const person of visitors) {
        if (Math.hypot(x-person.x, z-person.z) < r+0.3) return true;
      }
      return !!obstacle(x, z, r);
    }

    function buildTourBus(x, z, ry) {
      const bus = new T.Group();
      const bodyMat = new T.StdMat({ color: 0xf6efe6, roughness: 0.28, metalness: 0.22 });
      const stripeMat = new T.StdMat({ color: 0xd9431e, roughness: 0.35 });
      const glassMat = new T.StdMat({ color: 0x1a2c3d, roughness: 0.08, metalness: 0.7 });
      const tireMat = new T.StdMat({ color: 0x161618, roughness: 0.85 });

      const body = new T.Mesh(new T.Box(2.6, 2.7, 9.2), bodyMat);
      body.position.y = 1.95; body.castShadow = body.receiveShadow = true; bus.add(body);
      const stripe = new T.Mesh(new T.Box(2.64, 0.36, 9.22), stripeMat);
      stripe.position.y = 1.35; bus.add(stripe);
      const win = new T.Mesh(new T.Box(2.64, 1.05, 8.2), glassMat);
      win.position.y = 2.45; bus.add(win);
      for (const wx of [-1.25, 1.25]) {
        for (const wz of [-2.9, 2.9]) {
          const w = new T.Mesh(new T.Cyl(0.55, 0.55, 0.32, 12).rotateZ(Math.PI / 2), tireMat);
          w.position.set(wx, 0.55, wz); bus.add(w);
        }
      }
      bus.position.set(x, 0, z);
      bus.rotation.y = ry;
      return bus;
    }

    const maps = new Map();
    function tiledMap(url, x, y, color = false) {
      // Different scales share one decoded image and one GPU texture.
      if (!maps.has(url)) {
        const copies = [];
        const tex = T.TexLoader.load(url, () => {
          for (const copy of copies) copy.needsUpdate = true;
          copies.length = 0;
        });
        if (color) tex.colorSpace = T.SRGB;
        tex.wrapS = tex.wrapT = 1000;
        tex.anisotropy = window.__lightGraphics ? 2 : 8;
        maps.set(url, { tex, copies });
      }
      const { tex, copies } = maps.get(url);
      const copy = tex.clone();
      if (!tex.image) {
        copy.version = 0;
        copies.push(copy);
      }
      copy.repeat.set(x, y);
      return copy;
    }

    function loadPBR(prefix, repX, repY, rough = 0.84, tintHex = 0xffffff, normScale = 1.75) {
      const ld = T.TexLoader;
      if (!ld) return new T.StdMat({ color: tintHex, roughness: rough });
      const map = tiledMap(prefix + "_c.jpg", repX, repY, true);
      const nrm = tiledMap(prefix + "_n.jpg", repX, repY);
      return new T.StdMat({
        color: tintHex, map, normalMap: nrm, normalScale: new T.Vec2(normScale, normScale),
        roughness: rough, metalness: 0.04
      });
    }

    // Batch repeated pieces of stonework by geometry and material within each site.
    function detail(parent, geom, material, x, y, z) {
      const part = new T.Mesh(geom, material);
      part.position.set(x, y, z);
      part.castShadow = part.receiveShadow = true;
      parent.add(part);
      return part;
    }
    const cube = new T.Box(1, 1, 1);
    const arch = new T.Cyl(1, 1, 1, 28, 1, false, -Math.PI/2, Math.PI).rotateX(-Math.PI/2);
    const collar = new T.Cyl(1, 1, 1, 24);
    function trim(parent, mat, x, y, z, w, h, d) {
      const m = detail(parent, cube, mat, x, y, z);
      m.scale.set(w,h,d);
      return m;
    }
    function batchTrim(root) {
      root.updateMatrixWorld(true);
      const inverse = root.matrixWorld.clone().invert();
      const pieces = new Map();
      root.traverse(m => {
        if (m.geometry !== cube && m.geometry !== arch && m.geometry !== collar) return;
        const k = m.geometry.id + ":" + m.material.id;
        if (!pieces.has(k)) pieces.set(k, []);
        pieces.get(k).push(m);
      });
      for (const set of pieces.values()) {
        if (set.length < 2) continue;
        const m = new T.Instanced(set[0].geometry, set[0].material, set.length);
        set.forEach((child,i) => {
          m.setMatrixAt(i, child.matrixWorld.clone().premultiply(inverse));
          child.removeFromParent();
        });
        m.castShadow = m.receiveShadow = true;
        root.add(m);
      }
    }

    function gable(parent, stone, roof, width, length, y, rise, z, turn = 0) {
      const frame = new T.Group();
      parent.add(frame);
      frame.position.set(0,y,z);
      frame.rotation.y = turn;
      const w = width/2, run = Math.hypot(w, rise);
      const face = new T.BufGeo();
      face.setAttribute("position",new T.F32Attr([-w,0,0, w,0,0, 0,rise,0],3));
      face.setAttribute("uv",new T.F32Attr([0,0, 1,0, 0.5,0.27],2));
      face.computeVertexNormals();
      trim(frame, stone, 0, -0.045, 0, width+0.2, 0.22, length+0.24);
      for (const sign of [-1,1]) {
        detail(frame, face, stone, 0, 0, sign*length/2).rotation.y = sign < 0 ? Math.PI : 0;
        trim(frame, roof, sign*w/2, rise/2+0.09, 0, run+0.46, 0.19, length+0.52)
          .rotation.z = -sign*Math.atan2(rise,w);
      }
    }

    function buildArmenianChurch(pbrPrefix, roofColor, scale = 1) {
      const g = new T.Group();
      const stone = loadPBR(pbrPrefix, 3, 2, 0.84, 0xffffff, 1.9);
      const roof = loadPBR(pbrPrefix, 2, 2, 0.72, roofColor, 1.5);
      const gold = new T.StdMat({ color: 0xdfb254, roughness: 0.22, metalness: 0.88 });

      // Cruciform nave with stepped stone plinth & cornice
      const plinth = new T.Mesh(new T.Box(12.8, 0.65, 12.8), stone);
      plinth.position.y = 0.32; g.add(plinth);
      const naveA = new T.Mesh(new T.Box(8.5, 6.2, 12.2), stone);
      naveA.position.y = 3.4; naveA.castShadow = naveA.receiveShadow = true; g.add(naveA);
      const naveB = new T.Mesh(new T.Box(12.2, 5.6, 7.2), stone);
      naveB.position.y = 3.1; naveB.castShadow = naveB.receiveShadow = true; g.add(naveB);

      // Polygonal drum with stone cornice ring + iconic Armenian conical umbrella dome!
      const drum = new T.Mesh(new T.Cyl(2.65, 2.75, 4.4, 12), stone);
      drum.position.y = 8.4; drum.castShadow = true; g.add(drum);
      const drumRim = new T.Mesh(new T.Cyl(2.92, 2.86, 0.35, 12), stone);
      drumRim.position.y = 10.6; g.add(drumRim);
      const cone = new T.Mesh(new T.Cyl(0.18, 3.12, 4.3, 12), roof);
      cone.position.y = 12.7; cone.castShadow = true; g.add(cone);

      // Gilded Armenian cross atop dome
      const cV = new T.Mesh(new T.Box(0.16, 1.45, 0.16), gold); cV.position.y = 15.4; g.add(cV);
      const cH = new T.Mesh(new T.Box(0.85, 0.16, 0.16), gold); cH.position.y = 15.65; g.add(cH);

      const reveal = new T.StdMat({ color: 0x1a1412, roughness: 0.9 });
      const molding = loadPBR(pbrPrefix, 0.78, 0.61, 0.8, 0xe8d8bf, 0.84);
      const walnut = loadPBR("real/wood", 1, 2, 0.57, 0x835139, 0.85);
      gable(g, stone, roof, 8.65, 12.42, 6.5, 1.48, 0);
      gable(g, stone, roof, 7.44, 12.4, 5.9, 1.52, 0, Math.PI/2);
      trim(g, stone, 0, 0.12, 0, 13.25, 0.24, 13.25);
      trim(g, stone, 0, 0.31, 0, 13.05, 0.19, 13.05);
      function aperture(x, y, z, a, r, height, door = false) {
        const group = new T.Group();
        group.position.set(x, y, z);
        group.rotation.y = a;
        g.add(group);
        const depth = door ? 0.29 : 0.1;
        for (const [radius,offset,mat] of [[r*1.34,0,molding],[r*1.13,0.04,stone],[r,0.075,reveal]]) {
          trim(group, mat, 0,height/2,offset,2*radius,height,depth);
          detail(group,arch,mat,0,height,offset).scale.set(radius,radius,depth);
        }
        if (door) {
          for(let i = -5; i < 5; i++) trim(group, walnut,(i+0.5)*r/5,height/2,0.24,r/5-0.012,height-0.04,0.055);
          for(const side of [-1,1]) {
            for(const dy of [0.32,1.95]) trim(group, reveal,side*0.63,dy,0.28,0.76,0.08,0.04);
            detail(group,new T.Sph(0.067,16,10),gold,side*0.17,1.13,0.32);
          }
          trim(group, gold,0,height+0.41,0.24,0.065,0.64,0.05);
          trim(group, gold,0,height+0.49,0.24,0.39,0.065,0.05);
        } else {
          trim(group, molding,0,-0.042,0,3.12*r,0.115,0.4);
          trim(group, molding,0,height/2,0.135,0.036,height,0.03);
          trim(group, molding,0,height*0.63,0.135,r*2,0.033,0.03);
        }
      }
      aperture(0, 0.64, 6.12, 0, 1.03, 2.37, true);
      for (const side of [-1,1]) {
        aperture(side*2.94, 2.56, 6.11, 0, 0.31, 2.06);
        for (const dz of [-1.68,1.68]) aperture(side*6.11, 2.46, dz, side*Math.PI/2, 0.33, 1.97);
      }
      for (let i=0; i<12; i++) {
        const angle = (i+0.5)*Math.PI/6;
        aperture(2.62*Math.sin(angle),8.12,2.62*Math.cos(angle),angle,0.195,1.63);
      }
      const ring = new T.Cyl(2.78, 2.81, 0.13, 12);
      for (const y of [8,10.27]) detail(g,ring,molding,0,y,0);

      g.scale.set(scale, scale, scale);
      return g;
    }

    // Organic vertex-displaced alpine mountain peak (pointed snow-crested ridge, never a flat cylinder!)
    function makeAlpinePeak(radius, height, rockHex, snowThreshold, seed) {
      const n = window.__lightGraphics ? 44 : 86;
      const geo = new T.Plane(radius * 2, radius * 2, n, n).rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      const colors = new Float32Array(pos.count * 3);
      const rockC = new T.Color(rockHex);
      const snowC = new T.Color(0xf6f8ff);
      const c = new T.Color();
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i), vz = pos.getZ(i);
        const r = Math.hypot(vx, vz) / radius;
        const ang = Math.atan2(vz, vx);
        const ridge = 1 + 0.16 * Math.sin(ang * 5 + seed) + 0.09 * Math.cos(ang * 9 - seed * 1.7);
        const falloff = Math.max(0, 1 - r * ridge);
        const h = Math.pow(falloff, 1.55) * height + (falloff > 0.05 ? Math.sin(vx * 0.06 + seed) * Math.cos(vz * 0.06) * height * 0.05 : 0);
        const stria = Math.sin(ang*32 + 2*Math.cos(ang*13+seed) + r*5);
        const crag = Math.sin(vx*1.3 + vz*0.3) * Math.sin(vz*0.77);
        const ridgeNoise = (stria*0.045 + crag*0.019) * Math.min(r*4,1);
        pos.setY(i, h + height*ridgeNoise*falloff);
        const snowMix = Math.max(0, Math.min(1, (h / height - snowThreshold - stria*0.066 + crag*0.043) * 7));
        c.copy(rockC).lerp(snowC, snowMix).multiplyScalar(0.85 + 0.12*stria + 0.11*crag);
        colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
      }
      geo.setAttribute("color", new T.F32Attr(colors, 3));
      geo.computeVertexNormals();
      return new T.Mesh(geo, new T.StdMat({ vertexColors: true, roughness: 0.92,
        normalMap: tiledMap("real_4k/basalt_garni_n.jpg", 8, 8), normalScale: new T.Vec2(1.7,1.7) }));
    }

    function makeCypress(x, z, sc = 1) {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.Cyl(0.12, 0.18, 1.6, 6), new T.StdMat({ color: 0x4d3624, roughness: 0.9 }));
      trunk.position.y = 0.8; g.add(trunk);
      const needles = new T.Sph(1, 21, 28);
      const pos = needles.attributes.position;
      for (let i=0; i<pos.count; i++) {
        const y = pos.getY(i);
        const s = (0.8 - 0.38*y) * (1 + 0.11*Math.cos(i*47+x) + 0.16*Math.sin(19*i+z));
        pos.setXYZ(i, pos.getX(i)*s, 2.86*y + Math.cos(i*11)*0.072, pos.getZ(i)*s);
      }
      needles.computeVertexNormals();
      const fol = detail(g, needles, new T.StdMat({color: 0x32502b, roughness: 0.94}),0,3.75,0);
      fol.rotation.z = 0.035*Math.sin(x);
      g.position.set(x, 0, z);
      g.scale.setScalar(sc);
      return g;
    }

    function buildHub(id) {
      if (builtGroups[id]) return builtGroups[id];
      const h = HUBS[id];
      const grp = new T.Group();
      grp.position.set(h.ox, 0, h.oz);

      if (id === "khor_virap") {
        // Real photo-derived Armenian travertine courtyard & vast Ararat Valley
        const court = new T.Mesh(new T.Plane(76, 76).rotateX(-Math.PI / 2), loadPBR("real_4k/travertine", 14, 14, 0.84, 0xffffff, 1.8));
        court.receiveShadow = true; grp.add(court);
        const valley = new T.Mesh(new T.Plane(2600, 2600).rotateX(-Math.PI / 2), new T.StdMat({ color: 0x7b8055, roughness: 0.94 }));
        valley.position.y = -4.5; grp.add(valley);
        const hillSkirt = new T.Mesh(new T.Cyl(44, 72, 4.8, 24), loadPBR("real_4k/tuff_pink", 12, 2, 0.92, 0xb8a38c, 1.4));
        hillSkirt.position.y = -2.42; grp.add(hillSkirt);

        // Fortified Khor Virap pink-tuff monastery courtyard walls (wide open gateway at z=+17!) + cypress trees
        const wallMat = loadPBR("real_4k/tuff_pink", 6, 2, 0.86, 0xffffff, 2.0);
        for (const [wx, wz, sx, sz] of courtyard) {
          solid(id, wx, wz, sx, sz, 4.8);
          const w = new T.Mesh(new T.Box(sx, 4.8, sz), wallMat);
          w.position.set(wx, 2.4, wz); w.castShadow = w.receiveShadow = true; grp.add(w);
        }
        for (const [cx, cz, sc] of [[-18, 8, 1.1], [19, 6, 1.0], [-19, -15, 1.2], [18, -16, 1.15]]) grp.add(makeCypress(cx, cz, sc));

        // Iconic Khor Virap Red-Tuff Church in center of courtyard
        const church = buildArmenianChurch("real_4k/tuff_pink", 0x995846, 1.08);
        church.position.set(0, 0, -7);
        grp.add(church);
        solid(id, 0, -7, 14, 14, 7);

        // Colossal Sculpted Snow-Capped Mount Ararat (Greater & Lesser Ararat!) towering right behind the monastery!
        const bigArarat = makeAlpinePeak(240, 165, 0x6a6478, 0.42, 1.2);
        bigArarat.position.set(-55, -5, -310); grp.add(bigArarat);
        const lilArarat = makeAlpinePeak(155, 112, 0x736b7c, 0.56, 3.8);
        lilArarat.position.set(125, -5, -285); grp.add(lilArarat);

        // Monastery bell pavilion
        const bell = new T.Mesh(new T.Cyl(0.22, 0.36, 0.55, 10), new T.StdMat({ color: 0xc8993b, metalness: 0.85, roughness: 0.25 }));
        bell.position.set(0, 2.5, -2); grp.add(bell);

      } else if (id === "garni") {
        // Volcanic basalt cliff promontory & vast Azat River Canyon below
        const plateau = new T.Mesh(new T.Plane(64, 68).rotateX(-Math.PI / 2), loadPBR("real_4k/travertine", 14, 14, 0.86, 0xd4cbc0, 1.8));
        plateau.receiveShadow = true; grp.add(plateau);
        const cliffBase = new T.Mesh(new T.Box(64, 24, 68), loadPBR("real_4k/basalt_garni", 10, 4, 0.90, 0x99938e, 2.0));
        cliffBase.position.y = -12.05; grp.add(cliffBase);
        const gorgeFloor = new T.Mesh(new T.Plane(2600, 2600).rotateX(-Math.PI / 2), new T.StdMat({ color: 0x546144, roughness: 0.95 }));
        gorgeFloor.position.y = -24; grp.add(gorgeFloor);
        const azatRiver = new T.Mesh(new T.Plane(28, 1200).rotateX(-Math.PI / 2), new T.StdMat({ color: 0x26758f, roughness: 0.12, metalness: 0.2 }));
        azatRiver.position.set(-70, -23.7, -90); azatRiver.rotation.y = 0.65; grp.add(azatRiver);

        // Surrounding Gegham Mountain Canyon Ridges!
        for (const [mx, mz, r, h, s] of [[-190, -210, 180, 95, 0.7], [160, -220, 190, 105, 2.4], [0, -340, 220, 120, 4.1]]) {
          const pk = makeAlpinePeak(r, h, 0x7a7066, 0.82, s);
          pk.position.set(mx, -24, mz); grp.add(pk);
        }

        // Symphony of Stones hexagonal basalt cliff columns around the promontory!
        const basaltMat = loadPBR("real_4k/basalt_garni", 2, 6, 0.84, 0xb8b2ac, 2.2);
        for (let i = -9; i <= 9; i++) {
          const col = new T.Mesh(new T.Cyl(1.4, 1.5, 28 + (Math.abs(i) % 3) * 3, 6), basaltMat);
          col.position.set(i * 3.2, -13, -34 - Math.abs(i) * 0.4);
          grp.add(col);
        }
        for (const [cx, cz] of [[-19, 14], [19, 12], [-21, -8], [21, -10]]) grp.add(makeCypress(cx, cz, 1.0));

        // Authentic 1st-Century Greco-Armenian Temple of Garni (Normal-Mapped Carved Basalt + Ionic Capitals & Bases!)
        const templeStone = loadPBR("real_4k/basalt_garni", 4, 3, 0.78, 0xdad5cf, 2.1);
        const colStone = loadPBR("real_4k/basalt_garni", 2, 4, 0.74, 0xe2ddd6, 2.0);
        const podium = new T.Mesh(new T.Box(12.2, 2.4, 16.4), templeStone);
        podium.position.set(0, 1.2, -6); podium.castShadow = podium.receiveShadow = true; grp.add(podium);
        for (let s = 0; s < 7; s++) {
          const st = new T.Mesh(new T.Box(9.4, 0.34, 0.55), templeStone);
          st.position.set(0, 0.17 + s * 0.34, 5.2 - s * 0.48);
          grp.add(st);
        }
        const colGeo = new T.Cyl(0.32, 0.37, 6.4, 16);
        const capGeo = new T.Box(0.95, 0.28, 0.95);
        const colPositions = [];
        for (let i = 0; i < 6; i++) {
          const cx = -4.8 + i * 1.92;
          colPositions.push([cx, 1.4], [cx, -13.4]);
        }
        for (let j = 1; j < 7; j++) {
          const cz = 1.4 - j * (14.8 / 7);
          colPositions.push([-4.8, cz], [4.8, cz]);
        }
        for (const [cx, cz] of colPositions) {
          solid(id, cx, cz, 0.87, 0.87, 9);
          const col = new T.Mesh(colGeo, colStone);
          col.position.set(cx, 5.7, cz); col.castShadow = true; grp.add(col);
          const base = new T.Mesh(capGeo, templeStone);
          base.position.set(cx, 2.54, cz); grp.add(base);
          const cap = new T.Mesh(capGeo, templeStone);
          cap.position.set(cx, 8.84, cz); grp.add(cap);
        }
        // Recess the sanctuary behind the portico, leaving a walkable central aisle.
        const cella = loadPBR("real_4k/basalt_garni",3,2,0.85,0xbbb6ad,1.3);
        for (const [x,z,w,d] of [[-3.1,-6,0.6,10.6],[3.1,-6,0.6,10.6],[0,-11,6.8,0.6],[-2.3,-1,2.2,0.6],[2.3,-1,2.2,0.6]]) {
          trim(grp,cella,x,5.6,z,w,6.4,d);
          solid(id,x,z,w,d,9);
        }
        trim(grp,templeStone,0,8.22,-1,2.44,1.6,0.66);
        const altar = loadPBR("real_4k/travertine",1,1,0.64,0xe8d7b8,0.6);
        trim(grp,altar,0,2.96,-8.8,1.62,1.12,0.94);
        trim(grp,altar,0,3.56,-8.8,1.92,0.14,1.11);
        solid(id,0,-8.8,1.92,1.11,3.62);
        const bounce = new T.PointLight(0xffcc8e,10,9,1.6);
        bounce.position.set(0,5.3,-6.7); grp.add(bounce);
        const architrave = new T.Mesh(new T.Box(12.8, 1.35, 17.0), templeStone);
        architrave.position.set(0, 9.6, -6); architrave.castShadow = true; grp.add(architrave);
        const relief = loadPBR("real_4k/basalt_garni",1,1,0.8,0xfff2dd,0.8);
        for (const [cx, cz] of colPositions) {
          for (const [y, radius] of [[2.74,0.46],[2.9,0.41],[8.42,0.37],[8.58,0.46]]) {
            detail(grp,collar,relief,cx,y,cz).scale.set(radius,0.125,radius);
          }
          for (const side of [-1,1]) {
            const scroll = detail(grp,collar,relief,cx+side*0.38,8.67,cz);
            scroll.scale.set(0.174,0.91,0.174);
            scroll.rotation.x = Math.PI*0.5;
          }
        }
        trim(grp,relief,0,9.27,-6,13,0.14,17.2);
        trim(grp,relief,0,9.92,-6,13.12,0.16,17.3);
        for (const end of [-1,1]) {
          for(let i=-15;i<=15;i++) trim(grp,relief,i*0.415,10.08,-6+8.56*end,0.22,0.19,0.22);
        }
        gable(grp,templeStone,relief,13.1,17.47,10.24,2.54,-6);
        trim(grp,relief,0,7.63,-0.61,3.16,0.26,0.26);
        for (const side of [-1,1]) trim(grp,relief,side*1.36,4.98,-0.61,0.32,5.16,0.26);

      } else if (id === "sevan") {
        // Vast shimmering normal-mapped turquoise Lake Sevan + emerald grassy Sevanavank peninsula!
        const wNorm = T.TexLoader ? T.TexLoader.load("real_4k/water_ripples_n.jpg") : null;
        if (wNorm) { wNorm.wrapS = wNorm.wrapT = 1000; wNorm.repeat.set(90, 90); wNorm.anisotropy = 16; }
        const waterMat = new T.StdMat({
          color: 0x16809e, normalMap: wNorm, normalScale: new T.Vec2(0.55, 0.55),
          roughness: 0.06, metalness: 0.30, envMapIntensity: 3.0
        });
        sevanWater = new T.Mesh(new T.Plane(2400, 2400).rotateX(-Math.PI / 2), waterMat);
        sevanWater.position.y = -2.2; grp.add(sevanWater);

        const hill = new T.Mesh(new T.Cyl(34, 52, 3.2, 28), new T.StdMat({ color: 0x5c7c48, roughness: 0.92 }));
        hill.position.y = -1.6; hill.receiveShadow = true; grp.add(hill);
        const path = new T.Mesh(new T.Plane(10, 42).rotateX(-Math.PI / 2), loadPBR("real_4k/travertine", 3, 12, 0.85, 0xdcd5ca, 1.8));
        path.position.set(0, 0.04, 4); path.receiveShadow = true; grp.add(path);

        // Twin 9th-Century Black-Tuff Sevanavank Churches with real normal-mapped volcanic basalt!
        const c1 = buildArmenianChurch("real_4k/tuff_black", 0x3b363c, 0.85);
        c1.position.set(-7.5, 0, -9); c1.rotation.y = 0.22; grp.add(c1);
        const c2 = buildArmenianChurch("real_4k/tuff_black", 0x454045, 0.74);
        c2.position.set(8.2, 0, -5); c2.rotation.y = -0.18; grp.add(c2);
        solid(id, -7.5, -9, 11, 11, 5.6, 0.22);
        solid(id, 8.2, -5, 9.6, 9.6, 4.9, -0.18);
        for (const [cx, cz] of [[-16, 4], [17, 2], [-18, -12], [16, -13]]) grp.add(makeCypress(cx, cz, 0.95));

        // Lakeside Ishkhan (Sevan Trout) Grill Stall
        const stall = new T.Mesh(new T.Box(3.4, 1.1, 1.6), new T.StdMat({ color: 0x6e4326, roughness: 0.75 }));
        stall.position.set(-5.2, 0.55, 6.2); grp.add(stall);
        solid(id, -5.2, 6.2, 3.4, 1.6, 1.1);

        // Bobbing white sailboats on Lake Sevan + sculpted alpine Sevan mountain ring!
        const sailMat = new T.StdMat({ color: 0xfbfaf5, roughness: 0.5, side: T.DoubleSide });
        const hullMat = new T.StdMat({ color: 0xd9e3eb, roughness: 0.35 });
        for (let i = 0; i < 6; i++) {
          const ang = -2.2 + i * 0.55;
          const dist = 75 + (i % 3) * 32;
          const b = new T.Group();
          const hull = new T.Mesh(new T.Box(1.8, 0.7, 4.6), hullMat);
          const mast = new T.Mesh(new T.Cyl(0.06, 0.08, 5.2, 6), hullMat); mast.position.y = 2.6;
          const canvas = new T.BufGeo();
          canvas.setAttribute("position",new T.F32Attr([0,0.72,-2.1, 0,0.87,0, 0,5,0, 0,1,0.12, 0,1,1.6, 0,4.6,0.12],3));
          canvas.computeVertexNormals();
          const sail = new T.Mesh(canvas, sailMat);
          b.add(hull, mast, sail);
          b.position.set(Math.sin(ang) * dist, -1.9, Math.cos(ang) * dist - 40);
          b.rotation.y = ang + 1.2;
          grp.add(b);
          animBoats.push({ mesh: b, ph: i * 1.1 });
        }
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          const pk = makeAlpinePeak(175, 76 + (i % 3) * 28, 0x64758a, 0.68, i * 1.3);
          pk.position.set(Math.sin(a) * 390, -2.5, Math.cos(a) * 390);
          grp.add(pk);
        }
      }

      // Gleaming Walk Armenia Tour Bus waiting to drive you back to Yerevan!
      grp.add(buildTourBus(h.busDX, h.busDZ, -0.32));
      solid(id, h.busDX, h.busDZ, 2.7, 9.2, 3.4, -0.32);

      batchTrim(grp);
      grp.visible = false;
      scene.add(grp);
      builtGroups[id] = grp;
      return grp;
    }

    // Floating "Back to Yerevan" Banner Pill while exploring a 3D Tour Hub
    let backPill = document.getElementById("destBackPill");
    if (!backPill) {
      backPill = document.createElement("button");
      backPill.id = "destBackPill";
      backPill.style.cssText = "display:none;position:fixed;top:12px;right:12px;z-index:26;background:linear-gradient(135deg,#f3b267,#df7d41);color:#23120c;border:0;padding:10px 20px;border-radius:999px;font:700 13.5px system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 28px rgba(0,0,0,.45)";
      backPill.addEventListener("click", () => exitToYerevan(false));
      document.body.appendChild(backPill);
    }

    function arrive({x, z, a, cy, cp, zoom}) {
      Object.assign(P, { x, z, a, cy, cp, v: 0 });
      G.focus.x = x; G.focus.z = z;
      G.zoom(zoom);
      if (P.actor?.g) {
        P.actor.g.position.set(x, 0, z);
        P.actor.g.rotation.y = a;
      }
    }

    function enterHub(id) {
      const h = HUBS[id];
      if (!h) return;
      if (window.__worldFX && window.__worldFX.getActiveVenue()) window.__worldFX.exitVenue(true);
      if (G.INT.on) G.exitInterior();
      if (P.car && G.leaveCar) G.leaveCar();
      if (G.ui.open) UI._e();

      if (!activeHub) {
        savedYerevan = { x: P.x, z: P.z, a: P.a, cy: P.cy, cp: P.cp, zoom: E.cam.xr };
      } else {
        builtGroups[activeHub.id].visible = false;
      }

      const grp = buildHub(id);
      activeHub = h;
      grp.visible = true;
      arrive({ x: h.ox + h.spawnDX, z: h.oz + h.spawnDZ, a: h.spawnYaw, cy: h.spawnYaw, cp: -0.13, zoom: 5.5 });
      UI.fe("toast").classList.remove("on");
      placeVisitors(h);
      document.body.classList.add("onTour");
      backPill.textContent = h.name.split("&")[0].trim() + "   ·   ← Yerevan (Esc)";
      backPill.style.display = "block";
    }

    function exitToYerevan(quiet) {
      if (!activeHub) return;
      if (builtGroups[activeHub.id]) builtGroups[activeHub.id].visible = false;
      activeHub = null;
      if (G.ui.speaker && G.ui.speaker === visitors[0]) UI._e();
      for (const v of visitors) v.actor.g.visible = false;
      arrive(savedYerevan);
      savedYerevan = null;
      document.body.classList.remove("onTour");
      backPill.style.display = "none";
      if (!quiet) UI.de("Welcome Back to Yerevan!", "Բարի վերադարձ Երևան", "Your tour bus dropped you back in central Yerevan.");
    }

    // A small group shares the city's character rigs and clothing. Keep these
    // actors out of the street pathfinder when the bus is outside Yerevan.
    const visitors = [];
    function placeVisitors(h) {
      if (!visitors.length) {
        const type = id => G.ROSTER.find(a => a.id === id)?.M;
        const choices = [type("af"),type("am"),type("af"),type("am")];
        const outfits = new Set();
        if (!choices[0] && !choices[1]) return;
        for (let i = 0; i < (window.__lightGraphics ? 2 : 4); i++) {
          const model = choices[i] || choices[i ^ 1];
          let clothing;
          for (const w of G.walkers) {
            if (w.actor?.M !== model) continue;
            w.actor.inner.traverse(o => {
              if (o.isSkinnedMesh && o.material?.isMeshStandardMaterial && !outfits.has(o.material.map)) {
                clothing = o.material;
                outfits.add(clothing.map);
              }
            });
            if (clothing) break;
          }
          const actor = E.visitor(model, [1,1.025,0.96,0.98][i],clothing);
          visitors.push({ actor, male: model === type("am"), a: 0, state: "idle", v: 0 });
        }
      }
      const places = [[-2.15,h.spawnDZ-2.35,0.68], [4.4,h.spawnDZ-6,0],
        [6.47,h.spawnDZ-7.2,0.8], [7.65,h.spawnDZ-6.2,-2.27]];
      visitors.forEach((v,i) => {
        const [x,z,a] = places[i];
        Object.assign(v, { x: h.ox+x, z: h.oz+z, a, phase: 0 });
        v.actor.set(v.x,v.z,a);
        v.actor.g.visible = true;
      });
    }
    function tickVisitors(clock, dt) {
      const h = activeHub;
      visitors.forEach((v,i) => {
        const a = v.actor;
        if (G.ui.speaker === v) {
          a.anim(G.ui.listening ? "idle" : "talk",0.91);
          return; // The conversation camera advances this mixer.
        }
        let clip = "idle", pace = 1;
        if (i === 0) {
          const yaw = Math.hypot(P.x-v.x,P.z-v.z) < 6 ? Math.atan2(P.x-v.x,P.z-v.z) : 0.68;
          v.a += Math.atan2(Math.sin(yaw-v.a),Math.cos(yaw-v.a))*(1-Math.exp(-dt*4));
        } else if (i === 1) {
          // Walk a loop, slowing near the other visitors.
          const t = v.phase + dt*0.25;
          const x = h.ox+4.4*Math.cos(t), z = h.oz+h.spawnDZ-6+2.3*Math.sin(t);
          if (Math.hypot(P.x-x,P.z-z) > 0.82) {
            v.phase = t;
            v.x = x; v.z = z;
            v.a = Math.atan2(-4.4*Math.sin(t),2.3*Math.cos(t));
            clip = "walk";
            pace = 0.25*Math.hypot(4.4*Math.sin(t),2.3*Math.cos(t))/1.52;
          }
        } else if ((clock%8 < 4) === (i===2)) {
          clip = "talk";
          pace = i===2 ? 0.95 : 0.83;
        }
        v.state = clip;
        a.set(v.x,v.z,v.a);
        a.anim(clip,pace);
        a.mixer.update(dt);
      });
    }
    function nearGuide() {
      const guide = visitors[0];
      return guide && Math.hypot(guide.x-P.x,guide.z-P.z) < 3.5;
    }
    function askGuide(index = 0) {
      const stop = window.__tours.TOP10.find(it => it.id === activeHub.id);
      const line = stop.slides[index], guide = visitors[0];
      guide.endVoice?.();
      G.ui.speaker = guide;
      UI.$e("Զբոսավար", "Local guide · " + stop.en, null, [line.hy, "", line.en], [
        {en: index ? "Back to the introduction" : "Tell me more", fn: () => askGuide(1-index)},
        {en: "Thank you", hy: "Շնորհակալություն", tr: "Shnorhakalutyun", fn: () => UI._e()}
      ]);
      if (H.state.muted || !window.speechSynthesis || !G.SND.on) return;
      const speech = new SpeechSynthesisUtterance(line.en);
      speech.lang = "en-US";
      speech.rate = 0.97;
      speech.volume = (H.state.volVoice ?? 85)/100;
      guide.endVoice = () => {
        speech.onstart = speech.onend = speech.onerror = null;
        guide.speaking = undefined;
        guide.endVoice = null;
        speechSynthesis.cancel();
      };
      speech.onstart = () => { guide.speaking = true; };
      speech.onend = speech.onerror = () => { guide.speaking = false; };
      speechSynthesis.speak(speech);
    }

    function nearBus() {
      return Math.hypot(P.x - activeHub.ox - activeHub.busDX, P.z - activeHub.oz - activeHub.busDZ) < 6.5;
    }
    function nearLandmark() {
      const h = activeHub;
      return Math.hypot(P.x - h.ox - h.actDX, P.z - h.oz - h.actDZ) < (h.id === "sevan" ? 3.8 : 7);
    }
    function prompt(items) {
      items.length = 0;
      if (nearGuide()) items.push(["E", "Talk to the local guide"]);
      else if (nearBus()) items.push(["E", "Take the coach back to Yerevan"]);
      else if (nearLandmark()) items.push(["E", visited.has(activeHub.id) ? "About this landmark" : activeHub.actPrompt.slice(4)]);
      else items.push(["W", activeHub.id === "sevan" ? "Walk to the grill left of the path" :
        activeHub.id === "garni" ? "Climb the temple steps" : "Walk to the church entrance"]);
    }

    const visited = new Set();
    const prevActE = window.__hyperActE;
    window.__hyperActE = function () {
      if (activeHub) {
        if (nearGuide()) { askGuide(); return true; }
        if (nearBus()) { exitToYerevan(false); return true; }
        if (nearLandmark()) {
          const id = activeHub.id;
          if (visited.has(id)) {
            UI.de(activeHub.actTitle, activeHub.actHy, activeHub.actMsg.split(" (+")[0]);
            return true;
          }
          visited.add(id);
          if (id === "sevan") P.energy = Math.min(100, P.energy + 50);
          H.addRespect(id === "garni" ? 45 : 40);
          if (id !== "sevan") H.addClout(id === "garni" ? 45 : 40);
          UI.gt(); UI.at();
          UI.de(activeHub.actTitle, activeHub.actHy, activeHub.actMsg);
          return true;
        }
        return false;
      }
      return prevActE ? prevActE() : false;
    };

    window.addEventListener("keydown", (e) => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (!e.defaultPrevented && !e.repeat && e.code === "Escape" && activeHub && !G.ui.open) exitToYerevan(false);
    });

    // Per-frame hub boundary clamp & Lake Sevan boat bobbing
    window.__destTick = function (clock, dt) {
      if (!activeHub) return;
      tickVisitors(clock, dt);
      P.x = Math.max(activeHub.ox - 28, Math.min(activeHub.ox + 28, P.x));
      P.z = Math.max(activeHub.oz - 21, Math.min(activeHub.oz + 28, P.z));
      if (P.actor && P.actor.g) P.actor.g.position.set(P.x, groundHeight(P.x, P.z), P.z);

      if (activeHub.id === "sevan") {
        sevanWater.material.normalMap?.offset.set(clock * 0.009, clock * 0.015);
        for (const b of animBoats) {
          b.mesh.position.y = -1.9 + Math.sin(clock * 1.6 + b.ph) * 0.14;
          b.mesh.rotation.z = Math.sin(clock * 1.2 + b.ph) * 0.05;
        }
      }
    };

    window.__dest = {
      HUBS, visitors, blocked, groundHeight, obstacle, prompt,
      hasHub: (id) => !!HUBS[id],
      enterHub,
      exitToYerevan,
      isActive: () => !!activeHub,
      getActiveHub: () => activeHub
    };
  }

  bootDestinations();
})();
